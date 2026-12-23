/* =========================================================
   grades/g2/bank-2-2-u2-lv34.js · 2학년 2학기 2단원 [곱셈구구] 정석 Lv.3~4 (27종)
   - 구조화 분리 모듈: Lv.3 응용 17종 + Lv.4 ★심화 10종 (1~10차시 전 구간 풍부하게 커버)
   - 선행 금지: 나눗셈(÷), 두 자리 수 × 한 자리 수, UI 버튼 문구 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;

  const NAMES = ['지아', '수찬', '민준', '서연', '하윤', '도윤', '재이', '시우', '연우', '세미', '혜린'];
  const DAN_LESSONS = ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6'];

  function isDanLesson(lid) {
    return DAN_LESSONS.indexOf(lid) !== -1;
  }

  function getDansForLesson(lid) {
    if (lid === '2-2-u2-l1') return [2];
    if (lid === '2-2-u2-l2') return [5];
    if (lid === '2-2-u2-l3') return [3, 6];
    if (lid === '2-2-u2-l4') return [4, 8];
    if (lid === '2-2-u2-l5') return [7];
    if (lid === '2-2-u2-l6') return [9];
    return [2, 3, 4, 5, 6, 7, 8, 9];
  }

  function pickTwoNames(rng) {
    const arr = rng.shuffle(NAMES.slice());
    return [arr[0], arr[1]];
  }

  function uniqueChoices(rng, correct, candidates) {
    const set = [String(correct)];
    (candidates || []).forEach(function (c) {
      const s = String(c == null ? '' : c).trim();
      if (s && set.indexOf(s) === -1 && set.length < 4) set.push(s);
    });
    return rng.shuffle(set);
  }

  function makePermAccepts(arr, sep) {
    const out = [];
    const sepStr = sep != null ? sep : ' ';
    function perm(prefix, rest) {
      if (!rest.length) { out.push(prefix.join(sepStr)); return; }
      for (let i = 0; i < rest.length; i++) {
        perm(prefix.concat([rest[i]]), rest.slice(0, i).concat(rest.slice(i + 1)));
      }
    }
    if (arr.length <= 4) perm([], arr);
    else { out.push(arr.join(sepStr)); out.push(arr.slice().reverse().join(sepStr)); }
    return out;
  }

  const templates = [
    /* ======================== LV.3 응용 (17종) ======================== */
    {
      id: 'u22_2_lv3_mul_plus',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6', '2-2-u2-l9', '2-2-u2-l10'],
      level: 3,
      family: 'f_2step_add',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const name = rng.pick(NAMES);
        const a = isDanLesson(lid) ? rng.pick(getDansForLesson(lid)) : rng.int(4, 9);
        const b = rng.int(3, 8);
        const extra = rng.int(3, 15);
        const ans = a * b + extra;
        const topics = [
          { pack: '봉지', unit: '개', p: ko.w(name, '은/는') + ' 한 봉지에 <b>' + a + '개씩</b> 들어 있는 사탕을 <b>' + b + '봉지</b> 샀습니다. 집에 있던 <b>' + extra + '개</b>와 합하면 모두 몇 개인가요?' },
          { pack: '상자', unit: '개', p: '상자 하나에 구슬이 <b>' + a + '개씩</b> 들어 있습니다. 상자 <b>' + b + '개</b>와 낱개 <b>' + extra + '개</b>가 있으면 모두 몇 개인가요?' },
          { pack: '칸', unit: '권', p: '책장에 동화책이 한 칸에 <b>' + a + '권씩 ' + b + '칸</b> 꽂혀 있고, 책상 위에 <b>' + extra + '권</b>이 더 있습니다. 모두 몇 권인가요?' }
        ];
        const tp = rng.pick(topics);
        return {
          fp: 'u22_2_mp_' + a + 'x' + b + '+' + extra,
          lessonId: lid || '2-2-u2-l9',
          sourceTag: '응용 · 곱셈 후 덧셈',
          prompt: tp.p,
          visual: { type: 'info-table', headers: ['1' + tp.pack + '당', tp.pack + ' 수', '더 있는 수', '전체'], rows: [[a + tp.unit, b + tp.pack, extra + tp.unit, '?']] },
          inputType: 'keypad',
          answerUnit: tp.unit,
          answer: String(ans),
          answerDisplay: ans + tp.unit,
          hints: ['먼저 묶음의 수를 곱셈으로 구해요: ' + a + ' × ' + b + ' = ' + (a * b) + tp.unit, (a * b) + ' + ' + extra + ' = ' + ans + tp.unit + '이에요.'],
          explanation: a + ' × ' + b + ' = ' + (a * b) + ', ' + (a * b) + ' + ' + extra + ' = ' + ans + '(' + tp.unit + ')입니다.',
          parentTip: '① 곱셈 → ② 덧셈 순서로 끊어 적는 2단계 문장제 연습입니다.'
        };
      }
    },
    {
      id: 'u22_2_lv3_mul_minus',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6', '2-2-u2-l9', '2-2-u2-l10'],
      level: 3,
      family: 'f_2step_sub',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const name = rng.pick(NAMES);
        const a = isDanLesson(lid) ? rng.pick(getDansForLesson(lid)) : rng.int(4, 9);
        const b = rng.int(4, 9);
        const total = a * b;
        const sub = rng.int(2, Math.min(20, total - 3));
        const ans = total - sub;
        const topics = [
          { unit: '개', pack: '상자', usedLbl: '먹은 수', p: ko.w(name, '은/는') + ' 쿠키 <b>' + a + '개씩 ' + b + '상자</b> 중에서 친구들과 <b>' + sub + '개</b>를 먹었습니다. 남은 쿠키는 몇 개인가요?' },
          { unit: '개', pack: '줄', usedLbl: '붙인 수', p: '스티커가 한 줄에 <b>' + a + '개씩 ' + b + '줄</b> 있습니다. <b>' + sub + '개</b>를 공책에 붙였다면 남은 스티커는 몇 개인가요?' },
          { unit: '자루', pack: '묶음', usedLbl: '준 수', p: '연필이 한 묶음에 <b>' + a + '자루씩 ' + b + '묶음</b> 있습니다. 동생에게 <b>' + sub + '자루</b>를 주면 몇 자루가 남나요?' }
        ];
        const tp = rng.pick(topics);
        return {
          fp: 'u22_2_mm_' + a + 'x' + b + '-' + sub,
          lessonId: lid || '2-2-u2-l9',
          sourceTag: '응용 · 곱셈 후 뺄셈',
          prompt: tp.p,
          visual: { type: 'info-table', headers: ['1' + tp.pack + '당', tp.pack + ' 수', tp.usedLbl, '남은 수'], rows: [[a + tp.unit, b + tp.pack, sub + tp.unit, '?']] },
          inputType: 'keypad',
          answerUnit: tp.unit,
          answer: String(ans),
          answerDisplay: ans + tp.unit,
          hints: ['처음 전체 개수: ' + a + ' × ' + b + ' = ' + total + tp.unit, total + ' − ' + sub + ' = ' + ans + tp.unit + '이 남아요.'],
          explanation: '처음 ' + a + ' × ' + b + ' = ' + total + '에서 ' + sub + '을 빼면 ' + ans + '(' + tp.unit + ')입니다.',
          parentTip: '곱셈으로 전체를 구한 뒤 덜어 낸 수를 빼는 2단계 문장제입니다.'
        };
      }
    },
    {
      id: 'u22_2_lv3_group_sum_diff_mul',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6', '2-2-u2-l9', '2-2-u2-l10'],
      level: 3,
      family: 'f_group_op_mul',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const name = rng.pick(NAMES);
        const isAdd = rng.bool();
        const per = isDanLesson(lid) ? rng.pick(getDansForLesson(lid)) : rng.int(4, 9);
        let x, y, grp, ans, prompt, visual;
        if (isAdd) {
          x = rng.int(2, 5);
          y = rng.int(2, 9 - x);
          grp = x + y;
          ans = per * grp;
          prompt = ko.w(name, '은/는') + ' 어제 스티커 <b>' + x + '묶음</b>, 오늘 <b>' + y + '묶음</b>을 받았습니다. 한 묶음에 <b>' + per + '장씩</b> 들어 있다면 받은 스티커는 모두 몇 장인가요?';
          visual = { type: 'info-table', headers: ['어제', '오늘', '1묶음당', '전체'], rows: [[x + '묶음', y + '묶음', per + '장', '?']] };
        } else {
          x = rng.int(6, 9);
          y = rng.int(2, x - 3);
          grp = x - y;
          ans = per * grp;
          prompt = '사탕 <b>' + x + '봉지</b> 중에서 <b>' + y + '봉지</b>를 친구에게 주었습니다. 남은 봉지마다 <b>' + per + '개씩</b> 들어 있다면 남은 사탕은 모두 몇 개인가요?';
          visual = { type: 'info-table', headers: ['처음', '준 봉지', '1봉지당', '남은 수'], rows: [[x + '봉지', y + '봉지', per + '개', '?']] };
        }
        const unit = isAdd ? '장' : '개';
        return {
          fp: 'u22_2_gdm_' + (isAdd ? 'a_' : 's_') + x + '_' + y + '_' + per,
          lessonId: lid || '2-2-u2-l9',
          sourceTag: '응용 · 묶음 수 계산 후 곱셈',
          prompt: prompt,
          visual: visual,
          inputType: 'keypad',
          answerUnit: unit,
          answer: String(ans),
          answerDisplay: ans + unit,
          hints: ['먼저 묶음 수부터 구해요: ' + x + (isAdd ? ' + ' : ' − ') + y + ' = ' + grp + '묶음', per + ' × ' + grp + ' = ' + ans + unit + '이에요.'],
          explanation: '① 묶음 수: ' + grp + ' / ② 전체: ' + per + ' × ' + grp + ' = ' + ans + '(' + unit + ')입니다.',
          parentTip: '묶음 개수를 먼저 합치거나 뺀 뒤 한 묶음 수와 곱하는 핵심 사고력 유형입니다.'
        };
      }
    },
    {
      id: 'u22_2_lv3_valid_ways_chip',
      lessonIds: ['2-2-u2-l3', '2-2-u2-l5', '2-2-u2-l6', '2-2-u2-l10'],
      level: 3,
      family: 'f_mul_ways_chip',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const lid = (ctx && ctx.lessonId) || '2-2-u2-l5';
        const a = lid === '2-2-u2-l3' ? rng.pick([3, 6]) : (lid === '2-2-u2-l6' ? 9 : 7);
        const b = rng.int(4, 7);
        const marks = ['㉠', '㉡', '㉢', '㉣'];
        const items = rng.shuffle([
          { text: a + ' × ' + (b - 1) + '에 ' + ko.w(a, '을/를') + ' 더해 구한다.', ok: true },
          { text: a + ' × ' + (b + 1) + '에서 ' + ko.w(a, '을/를') + ' 빼서 구한다.', ok: true },
          { text: a + ' × ' + (b - 1) + '에 1을 더해 구한다.', ok: false },
          { text: a + ' + ' + ko.w(b, '을/를') + ' 계산해서 구한다.', ok: false }
        ]);
        const hits = [];
        const clues = items.map(function (it, i) {
          if (it.ok) hits.push(marks[i]);
          return '<b>' + marks[i] + '</b> ' + it.text;
        });
        return {
          fp: 'u22_2_vwc_' + a + '_' + b + '_' + hits.join(''),
          lessonId: lid,
          sourceTag: '익힘 원형 · 바른 방법 모두 찾기',
          prompt: '<b>' + a + ' × ' + b + '</b>의 값을 구하는 <b>바른 방법</b>의 기호를 <b>모두</b> 써 보세요.',
          visual: { type: 'clue-box', title: '네 가지 계산 방법', clues: clues },
          inputType: 'chip-pad',
          chips: marks.slice(),
          chipSeparator: ' ',
          answer: hits.join(' '),
          acceptAnswers: makePermAccepts(hits, ' '),
          answerDisplay: hits.join(', '),
          hints: [a + '단은 곱하는 수가 1 커질 때마다 ' + a + '씩 커져요.', '직접 계산해 값이 ' + (a * b) + '이 되는 방법 2개를 찾아보세요.'],
          explanation: a + ' × ' + b + ' = ' + (a * b) + '을 바르게 구하는 방법은 ' + hits.join(', ') + '입니다.',
          parentTip: '익힘 25쪽 4번 원형입니다. 앞뒤 식(+a, −a)을 유연하게 연결해 구하는 연습입니다.'
        };
      }
    },
    {
      id: 'u22_2_lv3_dan5_block_len',
      lessonIds: ['2-2-u2-l2', '2-2-u2-l9'],
      level: 3,
      family: 'f_dan5_len',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cntA = rng.int(5, 8);
        const cntB = rng.int(3, cntA - 2);
        const lenA = 5 * cntA;
        const lenB = 5 * cntB;
        const diff = lenA - lenB;
        return {
          fp: 'u22_2_d5l_' + cntA + '_' + cntB,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l2',
          sourceTag: '익힘 원형 · 5 cm 블록 길이',
          prompt: '길이 <b>5 cm</b>인 블록을 이어 붙여 두 줄을 만들었습니다. <b>가 줄</b>은 <b>나 줄</b>보다 몇 cm 더 긴가요?',
          visual: {
            type: 'mul-bar-ratio',
            title: '5 cm 블록 이어 붙이기',
            baseUnits: 1,
            showUnitTicks: false,
            bars: [
              { label: '가 (' + cntA + '개)', units: cntA, fill: '#93C5FD', stroke: '#2563EB', showCells: true, text: '? cm' },
              { label: '나 (' + cntB + '개)', units: cntB, fill: '#FDBA74', stroke: '#EA580C', showCells: true, text: '? cm' }
            ],
            caption: '작은 칸 1개의 길이 = 5 cm'
          },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(diff),
          answerDisplay: diff + ' cm (' + lenA + ' − ' + lenB + ')',
          hints: ['가는 5 × ' + cntA + ' = ' + lenA + ' cm, 나는 5 × ' + cntB + ' = ' + lenB + ' cm예요.', '차이는 ' + lenA + ' − ' + lenB + ' = ' + diff + ' cm예요. (또는 ' + (cntA - cntB) + '칸 × 5 cm)'],
          explanation: '가(' + lenA + ' cm) − 나(' + lenB + ' cm) = ' + diff + ' cm 더 깁니다.',
          parentTip: '익힘 23쪽 4번(5cm 블록)을 길이 비교 2단계 응용으로 확장했습니다.'
        };
      }
    },
    {
      id: 'u22_2_lv3_dan36_stationery',
      lessonIds: ['2-2-u2-l3', '2-2-u2-l9'],
      level: 3,
      family: 'f_shop_36',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const q3 = rng.int(4, 7);
        const q6 = rng.int(2, 5);
        const ans = 3 * q3 + 6 * q6;
        return {
          fp: 'u22_2_s36_' + q3 + '_' + q6,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l3',
          sourceTag: '익힘 원형 · 문구점 할인 묶음',
          prompt: '문구점 묶음표입니다. <b>공책 ' + q3 + '묶음</b>과 <b>연필 ' + q6 + '묶음</b>을 샀습니다. 공책과 연필을 합치면 모두 몇 개(권·자루)인가요?',
          visual: {
            type: 'info-table',
            headers: ['학용품', '1묶음 개수', '산 묶음 수'],
            rows: [
              ['공책', '3권씩', q3 + '묶음'],
              ['연필', '6자루씩', q6 + '묶음'],
              ['지우개', '3개씩', '0묶음']
            ]
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ans),
          answerDisplay: ans + ' (공책 ' + (3 * q3) + ' + 연필 ' + (6 * q6) + ')',
          hints: ['공책: 3 × ' + q3 + ' = ' + (3 * q3) + '권, 연필: 6 × ' + q6 + ' = ' + (6 * q6) + '자루예요.', (3 * q3) + ' + ' + (6 * q6) + ' = ' + ans + '이에요.'],
          explanation: '공책 ' + (3 * q3) + ' + 연필 ' + (6 * q6) + ' = ' + ans + '입니다.',
          parentTip: '익힘 25쪽 5번(3권·6개 묶음 학용품 할인 행사) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_2_lv3_dan48_split_twice',
      lessonIds: ['2-2-u2-l4'],
      level: 3,
      family: 'f_dan8_split',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const k = rng.pick([2, 3, 4]);
        const dan = 8;
        const halfProd = dan * k;
        const total = halfProd + halfProd;
        return {
          fp: 'u22_2_d8sp_' + k,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l4',
          sourceTag: '교과서 원형 · 같은 묶음 두 번 더하기',
          prompt: '<b>8 × ' + (k * 2) + '</b>을 그림처럼 똑같이 둘로 나누어 구하려고 합니다. <b>㉠(한 묶음)</b>과 <b>㉡(전체)</b>에 알맞은 수를 써넣으세요.',
          visual: {
            type: 'mul-grid-array',
            mode: 'grid',
            rows: k * 2,
            cols: dan,
            kind: 'cookie',
            splitAtRow: k,
            splitLabelA: '8×' + k,
            splitLabelB: '8×' + k,
            title: '8 × ' + (k * 2) + ' = (8 × ' + k + ') + (8 × ' + k + ')'
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'h', label: '㉠ 8×' + k, maxLen: 2 },
            { id: 't', label: '㉡ 전체', maxLen: 2 }
          ],
          answer: [String(halfProd), String(total)],
          answerDisplay: '㉠ ' + halfProd + ', ㉡ ' + total,
          hints: ['위 파란 묶음은 8 × ' + k + ' = ' + halfProd + '개예요.', halfProd + ' + ' + halfProd + ' = ' + total + '개예요.'],
          explanation: '8 × ' + k + ' = ' + halfProd + '이므로 전체는 ' + halfProd + ' + ' + halfProd + ' = ' + total + '입니다.',
          parentTip: '교과서 46쪽(“8×6은 8×3을 두 번 더해서 구할 수 있어”) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_2_lv3_dan7_grid_missing',
      lessonIds: ['2-2-u2-l5', '2-2-u2-l8'],
      level: 3,
      family: 'f_dan7_grid',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const rows = [
          [7, 14, '㉠', 28, 35],
          [14, 21, 28, '㉡', 42],
          [21, 28, 35, 42, 49]
        ];
        // 위 표는 가로·세로 모두 7씩 커지는 7단 배열표
        const r = rng.bool();
        if (r) {
          return {
            fp: 'u22_2_d7g_a',
            lessonId: (ctx && ctx.lessonId) || '2-2-u2-l5',
            sourceTag: '익힘 변형 · 7단 수 배열표',
            prompt: '오른쪽과 아래쪽으로 모두 <b>7씩 커지는</b> 7단 수 배열표입니다. <b>㉠, ㉡</b>에 알맞은 수를 써넣으세요.',
            visual: { type: 'number-grid-chart', title: '7단 규칙 배열표', cols: 5, rows: rows },
            inputType: 'multi-slot',
            slots: [{ id: 'a', label: '㉠', maxLen: 2 }, { id: 'b', label: '㉡', maxLen: 2 }],
            answer: ['21', '35'],
            answerDisplay: '㉠ 21, ㉡ 35',
            hints: ['㉠은 14보다 7 큰 수, ㉡은 28보다 7 큰 수예요.', '㉠ = 21, ㉡ = 35예요.'],
            explanation: '7 × 3 = 21(㉠), 7 × 5 = 35(㉡)입니다.',
            parentTip: '익힘 29쪽 4번(7단 배열표)을 확장한 빈칸 추론 문항입니다.'
          };
        }
        const rows2 = [
          [28, 35, '㉠', 49],
          [35, 42, 49, '㉡'],
          [42, 49, 56, 63]
        ];
        return {
          fp: 'u22_2_d7g_b',
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l5',
          sourceTag: '익힘 변형 · 7단 수 배열표',
          prompt: '오른쪽과 아래쪽으로 모두 <b>7씩 커지는</b> 7단 수 배열표입니다. <b>㉠, ㉡</b>에 알맞은 수를 써넣으세요.',
          visual: { type: 'number-grid-chart', title: '7단 규칙 배열표', cols: 4, rows: rows2 },
          inputType: 'multi-slot',
          slots: [{ id: 'a', label: '㉠', maxLen: 2 }, { id: 'b', label: '㉡', maxLen: 2 }],
          answer: ['42', '56'],
          answerDisplay: '㉠ 42, ㉡ 56',
          hints: ['㉠은 35보다 7 큰 수, ㉡은 49보다 7 큰 수예요.', '㉠ = 42, ㉡ = 56이에요.'],
          explanation: '7 × 6 = 42(㉠), 7 × 8 = 56(㉡)입니다.',
          parentTip: '가로·세로 두 방향 모두 +7씩 커짐을 확인하며 검산해 보세요.'
        };
      }
    },
    {
      id: 'u22_2_lv3_dan9_card_slot',
      lessonIds: ['2-2-u2-l6', '2-2-u2-l10'],
      level: 3,
      family: 'f_dan9_card',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const k = rng.pick([2, 3, 4, 6, 7, 8, 9]);
        const prod = 9 * k;
        const tens = Math.floor(prod / 10);
        const ones = prod % 10;
        const cards = rng.shuffle([k, tens, ones]).map(String);
        return {
          fp: 'u22_2_d9c_' + k,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l6',
          sourceTag: '익힘 원형 · 9단 수 카드',
          prompt: '수 카드 3장을 한 번씩만 모두 사용하여 <b>9 × ㉠ = ㉡</b>을 완성하세요. (㉡은 두 자리 수)',
          visual: { type: 'digit-cards', cards: cards },
          inputType: 'multi-slot',
          slots: [
            { id: 'k', label: '㉠ 곱하는 수', maxLen: 1 },
            { id: 'p', label: '㉡ 곱(두 자리)', maxLen: 2 }
          ],
          answer: [String(k), String(prod)],
          answerDisplay: '9 × ' + k + ' = ' + prod,
          hints: ['합이 9가 되는 카드 2장(' + tens + ', ' + ones + ')으로 ㉡을 만들고, 남은 카드가 ㉠이에요.'],
          explanation: '9 × ' + k + ' = ' + prod + '이므로 ㉠ = ' + k + ', ㉡ = ' + prod + '입니다.',
          parentTip: '익힘 31쪽 4번 원형입니다. 자릿수 합=9 규칙을 활용해 보세요.'
        };
      }
    },
    {
      id: 'u22_2_lv3_target_score_0123',
      lessonIds: ['2-2-u2-l7'],
      level: 3,
      family: 'f_score_target',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const h0 = rng.int(1, 3), h1 = rng.int(1, 4), h2 = rng.int(1, 4), h3 = rng.int(0, 3);
        const total = 0 * h0 + 1 * h1 + 2 * h2 + 3 * h3;
        return {
          fp: 'u22_2_tgt_' + h0 + '_' + h1 + '_' + h2 + '_' + h3,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l7',
          sourceTag: '교과서 원형 · 과녁 점수',
          prompt: '공을 던져 과녁에 맞힌 결과입니다. 빨간 점이 맞힌 공일 때, <b>얻은 점수는 모두 몇 점</b>인가요?',
          visual: {
            type: 'mul-score-target',
            mode: 'target',
            title: '점수 과녁 (0·1·2·3점)',
            rings: [
              { label: '0점', hits: h0, fill: '#F1F5F9', tx: '#475569' },
              { label: '1점', hits: h1, fill: '#DBEAFE', tx: '#1E3A8A' },
              { label: '2점', hits: h2, fill: '#FEF08A', tx: '#854D0E' },
              { label: '3점', hits: h3, fill: '#FCA5A5', tx: '#7F1D1D' }
            ]
          },
          inputType: 'keypad',
          answerUnit: '점',
          answer: String(total),
          answerDisplay: total + '점',
          hints: [
            '0점 ' + h0 + '개(0점), 1점 ' + h1 + '개(' + h1 + '점), 2점 ' + h2 + '개(' + (2 * h2) + '점), 3점 ' + h3 + '개(' + (3 * h3) + '점)예요.',
            '모두 더하면 ' + total + '점이에요.'
          ],
          explanation: '0×' + h0 + ' + 1×' + h1 + ' + 2×' + h2 + ' + 3×' + h3 + ' = ' + total + '점입니다.',
          parentTip: '교과서 53쪽 3번 원형입니다. 0점 구역에 맞혀도 0×개수=0점임을 자연스럽게 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_2_lv3_spinner_score',
      lessonIds: ['2-2-u2-l7', '2-2-u2-l8'],
      level: 3,
      family: 'f_score_spinner',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const pts = [0, 3, 6, 9];
        const hits = [rng.int(1, 3), rng.int(0, 3), rng.int(1, 4), rng.int(1, 4)];
        const total = pts[0] * hits[0] + pts[1] * hits[1] + pts[2] * hits[2] + pts[3] * hits[3];
        return {
          fp: 'u22_2_spin_' + hits.join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l7',
          sourceTag: '익힘 원형 · 원판 돌리기 점수',
          prompt: ko.w(name, '이/가') + ' 원판 돌리기 놀이를 했습니다. 표를 보고 얻은 점수는 <b>모두 몇 점</b>인지 구해 보세요.',
          visual: {
            type: 'composite-pair',
            layout: 'col',
            items: [
              { label: '점수 원판', visual: { type: 'mul-score-target', mode: 'spinner' } },
              {
                label: '멈춘 횟수 기록표',
                visual: {
                  type: 'info-table',
                  headers: ['원판 점수', '0점', '3점', '6점', '9점'],
                  rows: [['멈춘 횟수', hits[0] + '번', hits[1] + '번', hits[2] + '번', hits[3] + '번']]
                }
              }
            ]
          },
          inputType: 'keypad',
          answerUnit: '점',
          answer: String(total),
          answerDisplay: total + '점',
          hints: [
            '0×' + hits[0] + '=0, 3×' + hits[1] + '=' + (3 * hits[1]) + ', 6×' + hits[2] + '=' + (6 * hits[2]) + ', 9×' + hits[3] + '=' + (9 * hits[3]) + '점이에요.',
            '모두 더하면 ' + total + '점이에요.'
          ],
          explanation: '각 칸의 점수를 모두 더하면 0 + ' + (3 * hits[1]) + ' + ' + (6 * hits[2]) + ' + ' + (9 * hits[3]) + ' = ' + total + '점입니다.',
          parentTip: '익힘 33쪽 4번 원형입니다. 0점 칸과 멈춘 횟수 0번 칸 모두 0점임을 짚어 주세요.'
        };
      }
    },
    {
      id: 'u22_2_lv3_ring_toss_bonus',
      lessonIds: ['2-2-u2-l7'],
      level: 3,
      family: 'f_ring_toss',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const hit1 = rng.int(4, 9);
        const hit0 = rng.int(2, 7);
        const bonus = rng.int(2, 6);
        const ans = hit1 + bonus;
        return {
          fp: 'u22_2_rtb_' + hit1 + '_' + hit0 + '_' + bonus,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l7',
          sourceTag: '익힘 원형 · 고리 던지기',
          prompt: ko.w(name, '이/가') + ' 고리 던지기에서 <b>1점 구역 ' + hit1 + '번</b>, <b>0점 구역 ' + hit0 + '번</b>에 걸고 보너스로 <b>' + bonus + '점</b>을 받았습니다. 모두 몇 점인가요?',
          visual: { type: 'info-table', headers: ['1점 구역', '0점 구역', '보너스'], rows: [[hit1 + '번', hit0 + '번', bonus + '점']] },
          inputType: 'keypad',
          answerUnit: '점',
          answer: String(ans),
          answerDisplay: ans + '점',
          hints: ['1×' + hit1 + '=' + hit1 + '점, 0×' + hit0 + '=0점이에요.', hit1 + ' + 0 + ' + bonus + ' = ' + ans + '점이에요.'],
          explanation: '1×' + hit1 + ' + 0×' + hit0 + ' + ' + bonus + ' = ' + ans + '점입니다.',
          parentTip: '익힘 33쪽 5번 원형입니다.'
        };
      }
    },
    {
      id: 'u22_2_lv3_square_step_diff',
      lessonIds: ['2-2-u2-l8', '2-2-u2-l10'],
      level: 3,
      family: 'f_sq_step',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const n = rng.pick([3, 4, 5, 6]);
        const prev = n - 1;
        const diff = n * n - prev * prev;
        const grid = [];
        for (let r = 0; r < n; r++) {
          const row = [];
          for (let c = 0; c < n; c++) {
            row.push((r < prev && c < prev) ? 1 : 2);
          }
          grid.push(row);
        }
        return {
          fp: 'u22_2_sqsd_' + n,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l8',
          sourceTag: '익힘 원형 · 정사각 곱셈 차이 규칙',
          prompt: '곱셈표의 대각선 수 규칙을 그림으로 나타냈습니다. <b>' + n + ' × ' + n + '</b>은 <b>' + prev + ' × ' + prev + '</b>보다 <b>얼마만큼 더 큰가요</b>?',
          visual: {
            type: 'mul-block-shape',
            title: prev + '×' + prev + ' → ' + n + '×' + n,
            grid: grid,
            legend: [
              { group: 1, label: prev + '×' + prev + ' (' + (prev * prev) + ')' },
              { group: 2, label: '늘어난 칸(?)' }
            ]
          },
          inputType: 'keypad',
          answer: String(diff),
          answerDisplay: diff + ' (' + (n * n) + ' − ' + (prev * prev) + ')',
          hints: ['주황색으로 늘어난 칸 개수를 세거나 ' + (n * n) + ' − ' + (prev * prev) + '을 계산해 보세요.', '정답은 ' + diff + '이에요.'],
          explanation: n + '×' + n + ' = ' + (n * n) + ', ' + prev + '×' + prev + ' = ' + (prev * prev) + '이므로 ' + diff + '만큼 더 큽니다.',
          parentTip: '익힘 35쪽 5번(3×3−2×2=5, 5×5−4×4=9)의 기하학적 규칙 원리입니다.'
        };
      }
    },
    {
      id: 'u22_2_lv3_mystery_dan_cond',
      lessonIds: ['2-2-u2-l8', '2-2-u2-l10'],
      level: 3,
      family: 'f_mystery_num',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const cases = [
          { dan: 7, parity: '짝수', cond2: '9 × 3보다 크고 6 × 6보다 작음', ans: 28 },
          { dan: 7, parity: '홀수', cond2: '6 × 4보다 크고 8 × 5보다 작음', ans: 35 },
          { dan: 5, parity: '홀수', cond2: '십의 자리 숫자가 40을 나타냄', ans: 45 },
          { dan: 9, parity: '짝수', cond2: '6 × 4보다 크고 8 × 6보다 작음', ans: 36 },
          { dan: 9, parity: '홀수', cond2: '5 × 4보다 크고 8 × 5보다 작음', ans: 27 },
          { dan: 3, parity: '짝수', cond2: '4 × 4보다 크고 4 × 6보다 작음', ans: 18 }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u22_2_mys_' + sc.dan + '_' + sc.ans,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l8',
          sourceTag: '교과서·익힘 통합 · 비밀 수',
          prompt: '다음 세 조건을 모두 만족하는 어떤 수를 구해 보세요.',
          visual: {
            type: 'clue-box',
            title: '곱셈표 비밀 수 찾기',
            clues: [
              '<b>' + sc.dan + '단</b> 곱셈구구에 있는 수입니다.',
              '<b>' + sc.parity + '</b>입니다.',
              '<b>' + sc.cond2 + '</b>입니다.'
            ]
          },
          inputType: 'keypad',
          answer: String(sc.ans),
          answerDisplay: String(sc.ans),
          hints: [sc.dan + '단 수 중에서 ‘' + sc.cond2 + '’에 맞는 수들을 찾아보세요.', '그중 ' + sc.parity + '인 수는 ' + sc.ans + '이에요.'],
          explanation: '세 조건을 모두 만족하는 수는 ' + sc.ans + '입니다.',
          parentTip: '교과서 58쪽 3번·익힘 35쪽 4번 통합형입니다. 조건을 하나씩 지우며 찾게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_2_lv3_block_rect_minus',
      lessonIds: ['2-2-u2-l9', '2-2-u2-l10'],
      level: 3,
      family: 'f_block_minus',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          {
            fp: '4x4m1', r: 4, c: 4, miss: 1, ans: 15,
            grid: [[1,1,1,1],[1,1,1,1],[1,1,1,1],[1,1,1,0]]
          },
          {
            fp: '4x5m2', r: 4, c: 5, miss: 2, ans: 18,
            grid: [[1,1,1,1,1],[1,1,1,1,1],[1,1,1,1,1],[1,1,1,0,0]]
          },
          {
            fp: '5x5m3', r: 5, c: 5, miss: 3, ans: 22,
            grid: [[1,1,1,1,1],[1,1,1,1,1],[1,1,1,1,1],[1,1,1,1,0],[1,1,1,0,0]]
          },
          {
            fp: '4x6m3', r: 4, c: 6, miss: 3, ans: 21,
            grid: [[1,1,1,1,1,1],[1,1,1,1,1,1],[1,1,1,1,1,1],[1,1,1,0,0,0]]
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u22_2_brm_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l9',
          sourceTag: '교과서 원형 · 꽉 찬 모형 − 빈칸',
          prompt: '점선 빈칸까지 꽉 찼다고 생각한 뒤, 빈칸을 빼서 <b>파란 연결 모형의 개수</b>를 구해 보세요.',
          visual: {
            type: 'mul-block-shape',
            title: '가로 ' + sc.c + '칸 × 세로 ' + sc.r + '줄에서 빈칸 빼기',
            grid: sc.grid,
            showEmptySlots: true
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(sc.ans),
          answerDisplay: sc.ans + '개 (' + sc.c + '×' + sc.r + ' − ' + sc.miss + ')',
          hints: ['꽉 찼으면 ' + sc.c + ' × ' + sc.r + ' = ' + (sc.c * sc.r) + '개예요.', '점선 빈칸 ' + sc.miss + '개를 빼면 ' + sc.ans + '개예요.'],
          explanation: sc.c + ' × ' + sc.r + ' = ' + (sc.c * sc.r) + '개에서 빈칸 ' + sc.miss + '개를 빼면 ' + sc.ans + '개입니다.',
          parentTip: '교과서 57쪽 3번·익힘 37쪽 4번(‘꽉 채운 뒤 빈칸 빼기’) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_2_lv3_two_bundles_sum',
      lessonIds: ['2-2-u2-l9', '2-2-u2-l10'],
      level: 3,
      family: 'f_two_bundles',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a1 = rng.int(3, 8), b1 = rng.int(3, 7);
        const a2 = rng.int(3, 8), b2 = rng.int(2, 7);
        const p1 = a1 * b1, p2 = a2 * b2;
        const ans = p1 + p2;
        return {
          fp: 'u22_2_2b_' + a1 + 'x' + b1 + '_' + a2 + 'x' + b2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l9',
          sourceTag: '응용 · 두 묶음 합계',
          prompt: '사과를 <b>' + a1 + '개씩 ' + b1 + '봉지</b>, 귤을 <b>' + a2 + '개씩 ' + b2 + '봉지</b> 샀습니다. 산 과일은 모두 몇 개인가요?',
          visual: { type: 'info-table', headers: ['과일', '1봉지당', '봉지 수'], rows: [['사과', a1 + '개', b1 + '봉지'], ['귤', a2 + '개', b2 + '봉지']] },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ans),
          answerDisplay: ans + '개',
          hints: ['사과: ' + p1 + '개, 귤: ' + p2 + '개예요.', p1 + ' + ' + p2 + ' = ' + ans + '개예요.'],
          explanation: p1 + ' + ' + p2 + ' = ' + ans + '개입니다.',
          parentTip: '두 곱셈을 각각 구한 뒤 더하는 2단계 종합 문제입니다.'
        };
      }
    },
    {
      id: 'u22_2_lv3_age_times',
      lessonIds: ['2-2-u2-l9', '2-2-u2-l10'],
      level: 3,
      family: 'f_age_times',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const childAge = rng.int(6, 9);
        const mult = rng.int(4, 6);
        const parentAge = childAge * mult;
        const delta = rng.int(2, 5);
        const future = rng.bool();
        const ans = future ? (parentAge + delta) : (parentAge - delta);
        return {
          fp: 'u22_2_age_' + childAge + '_' + mult + '_' + delta + '_' + (future ? 'f' : 'p'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l9',
          sourceTag: '응용 · 나이 배수 문장제',
          prompt: ko.w(name, '은/는') + ' 올해 <b>' + childAge + '살</b>이고, 어머니 나이는 ' + name + ' 나이의 <b>' + mult + '배</b>입니다. <b>' + delta + '년 ' + (future ? '후' : '전') + '</b> 어머니의 나이는 몇 살일까요?',
          visual: {
            type: 'info-table',
            headers: ['구분', '나이 조건'],
            rows: [
              [name + ' (올해)', childAge + '살'],
              ['어머니 (올해)', name + ' 나이의 ' + mult + '배'],
              [delta + '년 ' + (future ? '후' : '전') + ' 어머니', '?살']
            ]
          },
          inputType: 'keypad',
          answerUnit: '살',
          answer: String(ans),
          answerDisplay: ans + '살',
          hints: ['올해 어머니 나이: ' + childAge + ' × ' + mult + ' = ' + parentAge + '살이에요.', delta + '년 ' + (future ? '후' : '전') + '은 ' + parentAge + (future ? ' + ' : ' − ') + delta + ' = ' + ans + '살이에요.'],
          explanation: parentAge + (future ? ' + ' : ' − ') + delta + ' = ' + ans + '살입니다.',
          parentTip: '‘몇 년 전/후’ 조건을 빼먹고 올해 나이에서 멈추지 않게 끝까지 읽혀 주세요.'
        };
      }
    },

    /* ======================== LV.4 ★심화 (10종) ======================== */
    {
      id: 'u22_2_lv4_wrong_op',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6', '2-2-u2-l9', '2-2-u2-l10'],
      level: 4,
      family: 'f_wrong_op',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const k = isDanLesson(lid) ? rng.pick(getDansForLesson(lid)) : rng.int(3, 9);
        const secret = rng.int(3, 9);
        const usePlus = k > 6 ? true : rng.chance(0.6);
        if (usePlus) {
          const wrongRes = secret + k;
          const ans = secret * k;
          return {
            fp: 'u22_2_wop_p_' + secret + '_' + k,
            lessonId: lid || '2-2-u2-l9',
            sourceTag: '★심화 · 잘못 계산한 식',
            prompt: '어떤 수에 <b>' + k + '</b>' + ko.j(k, '을/를') + ' 곱해야 할 것을 잘못하여 <b>더했더니 ' + wrongRes + '</b>이 되었습니다. <b>바르게 계산한 답</b>은 얼마인가요?',
            visual: { type: 'formula-card', html: '잘못: □ + ' + k + ' = <b>' + wrongRes + '</b> ➜ 바름: □ × ' + k + ' = ?' },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: String(ans) + ' (□=' + secret + ')',
            hints: ['어떤 수 □ = ' + wrongRes + ' − ' + k + ' = ' + secret + '이에요.', '바른 계산: ' + secret + ' × ' + k + ' = ' + ans + '이에요.'],
            explanation: '□ = ' + secret + '이므로 바른 답은 ' + secret + ' × ' + k + ' = ' + ans + '입니다.',
            parentTip: '어떤 수(' + secret + ')에서 멈추지 않고 끝까지 바르게 곱하게 해 주세요.'
          };
        }
        const s = rng.int(k + 2, 9);
        const wrongRes = s - k;
        const ans = s * k;
        return {
          fp: 'u22_2_wop_m_' + s + '_' + k,
          lessonId: lid || '2-2-u2-l9',
          sourceTag: '★심화 · 잘못 계산한 식',
          prompt: '어떤 수에 <b>' + k + '</b>' + ko.j(k, '을/를') + ' 곱해야 할 것을 잘못하여 <b>뺐더니 ' + wrongRes + '</b>이 되었습니다. <b>바르게 계산한 답</b>은 얼마인가요?',
          visual: { type: 'formula-card', html: '잘못: □ − ' + k + ' = <b>' + wrongRes + '</b> ➜ 바름: □ × ' + k + ' = ?' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans) + ' (□=' + s + ')',
          hints: ['어떤 수 □ = ' + wrongRes + ' + ' + k + ' = ' + s + '이에요.', '바른 계산: ' + s + ' × ' + k + ' = ' + ans + '이에요.'],
          explanation: '□ = ' + s + '이므로 바른 답은 ' + s + ' × ' + k + ' = ' + ans + '입니다.',
          parentTip: '① 어떤 수 구하기 → ② 바르게 계산하기 2단계를 지켜 풀게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_2_lv4_interval_trees',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6', '2-2-u2-l9', '2-2-u2-l10'],
      level: 4,
      family: 'f_interval',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const trees = rng.int(5, 9);
        const gap = isDanLesson(lid) ? rng.pick(getDansForLesson(lid)) : rng.int(3, 9);
        const intervals = trees - 1;
        const ans = intervals * gap;
        return {
          fp: 'u22_2_tree_' + trees + '_' + gap,
          lessonId: lid || '2-2-u2-l9',
          sourceTag: '★심화 · 간격 수(식목산)',
          prompt: '곧은 줄 위에 색 깃발 <b>' + trees + '개</b>를 똑같이 <b>' + gap + ' cm 간격</b>으로 꽂았습니다. 첫 번째 깃발부터 마지막 깃발까지의 거리는 모두 몇 cm인가요?',
          visual: { type: 'interval-line', count: trees, gapLabel: gap + ' cm' },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(ans),
          answerDisplay: ans + ' cm (간격 ' + intervals + '군데)',
          hints: ['깃발 ' + trees + '개 사이의 간격은 ' + trees + ' − 1 = ' + intervals + '군데예요.', gap + ' × ' + intervals + ' = ' + ans + ' cm예요.'],
          explanation: '간격 수는 ' + intervals + '군데이므로 ' + gap + ' × ' + intervals + ' = ' + ans + ' cm입니다.',
          parentTip: '‘간격 수 = 깃발 수 − 1’을 손가락 사이 간격으로 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_2_lv4_stairs_floor',
      lessonIds: ['2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6', '2-2-u2-l9', '2-2-u2-l10'],
      level: 4,
      family: 'f_stairs',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const startFloor = rng.pick([1, 2]);
        const endFloor = startFloor + rng.int(4, 7);
        const per = isDanLesson(lid) ? rng.pick(getDansForLesson(lid)) : rng.int(6, 9);
        const climbs = endFloor - startFloor;
        const ans = climbs * per;
        const name = rng.pick(NAMES);
        return {
          fp: 'u22_2_str_' + startFloor + '_' + endFloor + '_' + per,
          lessonId: lid || '2-2-u2-l9',
          sourceTag: '★심화 · 계단 층 수',
          prompt: '한 층을 올라갈 때마다 계단이 <b>' + per + '개</b>씩 있습니다. ' + ko.w(name, '이/가') + ' <b>' + startFloor + '층에서 ' + endFloor + '층</b>까지 올라가려면 계단을 모두 몇 개 올라가야 하나요?',
          visual: { type: 'info-table', headers: ['출발 층', '도착 층', '1개 층 계단'], rows: [[startFloor + '층', endFloor + '층', per + '개']] },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ans),
          answerDisplay: ans + '개 (' + climbs + '개 층)',
          hints: ['올라가는 층 수는 ' + endFloor + ' − ' + startFloor + ' = ' + climbs + '번이에요.', per + ' × ' + climbs + ' = ' + ans + '개예요.'],
          explanation: climbs + '개 층을 올라가므로 ' + per + ' × ' + climbs + ' = ' + ans + '개입니다.',
          parentTip: '1층에서 5층은 5번이 아니라 4번(5−1) 올라감을 꼭 짚어 주세요.'
        };
      }
    },
    {
      id: 'u22_2_lv4_compare_two_friends',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6', '2-2-u2-l9', '2-2-u2-l10'],
      level: 4,
      family: 'f_friend_cmp',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const pair = pickTwoNames(rng);
        const dans = isDanLesson(lid) ? getDansForLesson(lid) : null;
        const a1 = dans ? rng.pick(dans) : rng.int(5, 9);
        const b1 = rng.int(4, 9);
        const a2 = dans ? rng.pick(dans) : rng.int(4, 8);
        const b2 = rng.int(3, 8);
        let ex2 = rng.int(2, 9);
        const t1 = a1 * b1;
        let t2 = a2 * b2 + ex2;
        if (t1 === t2) { ex2 += 3; t2 += 3; }
        const diff = Math.abs(t1 - t2);
        const winner = t1 > t2 ? pair[0] : pair[1];
        return {
          fp: 'u22_2_frd_' + a1 + 'x' + b1 + '_' + a2 + 'x' + b2 + '+' + ex2,
          lessonId: lid || '2-2-u2-l9',
          sourceTag: '★심화 · 3단계 두 친구 비교',
          prompt: ko.w(pair[0], '은/는') + ' 구슬 <b>' + a1 + '개씩 ' + b1 + '봉지</b>, ' + ko.w(pair[1], '은/는') + ' <b>' + a2 + '개씩 ' + b2 + '봉지와 낱개 ' + ex2 + '개</b>를 가지고 있습니다. 더 많이 가진 친구는 몇 개 더 많나요?',
          visual: { type: 'info-table', headers: ['이름', '가진 구슬'], rows: [[pair[0], a1 + '개씩 ' + b1 + '봉지'], [pair[1], a2 + '개씩 ' + b2 + '봉지와 낱개 ' + ex2 + '개']] },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(diff),
          answerDisplay: diff + '개 (' + winner + ')',
          hints: [pair[0] + ': ' + t1 + '개, ' + pair[1] + ': ' + t2 + '개예요.', Math.max(t1, t2) + ' − ' + Math.min(t1, t2) + ' = ' + diff + '개 더 많아요.'],
          explanation: pair[0] + ' ' + t1 + '개, ' + pair[1] + ' ' + t2 + '개이므로 ' + winner + '가 ' + diff + '개 더 많습니다.',
          parentTip: '곱셈, 곱셈+덧셈, 뺄셈 3단계를 차례대로 정리해 풀게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_2_lv4_zero_one_trap_chain',
      lessonIds: ['2-2-u2-l7'],
      level: 4,
      family: 'f_zero_one_trap',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const a = rng.int(3, 9), b = rng.int(2, 9), c = rng.int(4, 9), d = rng.int(2, 9);
        const ans = b + d;
        return {
          fp: 'u22_2_zotc_' + a + '_' + b + '_' + c + '_' + d,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l7',
          sourceTag: '★심화 · 0·1 혼합 점수 합계',
          prompt: '네 번의 놀이 점수를 모두 더하려고 합니다. <b>0의 곱과 1의 곱 규칙</b>에 주의해 전체 점수를 구해 보세요.',
          visual: {
            type: 'info-table',
            headers: ['차례', '가', '나', '다', '라'],
            rows: [['계산식', a + ' × 0', '1 × ' + b, '0 × ' + c, d + ' × 1']]
          },
          inputType: 'keypad',
          answerUnit: '점',
          answer: String(ans),
          answerDisplay: ans + '점 (0+' + b + '+0+' + d + ')',
          hints: ['가는 0, 나는 ' + b + ', 다는 0, 라는 ' + d + '점이에요.', '0 + ' + b + ' + 0 + ' + d + ' = ' + ans + '점이에요.'],
          explanation: a + '×0=0, 1×' + b + '=' + b + ', 0×' + c + '=0, ' + d + '×1=' + d + '이므로 합계는 ' + ans + '점입니다.',
          parentTip: '0이 들어간 곱셈식을 함정에 빠지지 않고 0으로 처리하는 집중력 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u22_2_lv4_sum_and_prod',
      lessonIds: ['2-2-u2-l8', '2-2-u2-l10'],
      level: 4,
      family: 'f_sum_prod',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a = rng.int(2, 8);
        const b = rng.int(a + 1, 9);
        const sum = a + b, prod = a * b;
        const askBig = rng.bool();
        const ans = askBig ? b : (b - a);
        return {
          fp: 'u22_2_sp_' + a + '_' + b + '_' + (askBig ? 'b' : 'd'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l8',
          sourceTag: '★심화 · 합과 곱 추론',
          prompt: '두 한 자리 수 <b>○</b>와 <b>△</b>가 다음 조건을 모두 만족합니다. ' + (askBig ? '<b>더 큰 수</b>는 얼마인가요?' : '두 수의 <b>차</b>는 얼마인가요?'),
          visual: { type: 'formula-card', html: '<b>○ + △ = ' + sum + '</b> &nbsp;,&nbsp; <b>○ × △ = ' + prod + '</b>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + ' (두 수: ' + a + ', ' + b + ')',
          hints: ['곱해서 ' + prod + '이 되는 짝꿍 중에서 더해서 ' + sum + '인 짝은 ' + a + '와 ' + b + '예요.'],
          explanation: a + ' × ' + b + ' = ' + prod + ', ' + a + ' + ' + b + ' = ' + sum + '이므로 정답은 ' + ans + '입니다.',
          parentTip: '합보다 곱이 ' + prod + '인 짝꿍부터 찾으면 훨씬 빠르게 풀립니다.'
        };
      }
    },
    {
      id: 'u22_2_lv4_cards_max_min_diff',
      lessonIds: ['2-2-u2-l8', '2-2-u2-l10'],
      level: 4,
      family: 'f_card_prod',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const cards = rng.shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4).sort(function (a, b) { return a - b; });
        const maxProd = cards[3] * cards[2];
        const minProd = cards[0] * cards[1];
        const diff = maxProd - minProd;
        return {
          fp: 'u22_2_cmmd_' + cards.join(''),
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l8',
          sourceTag: '★심화 · 수 카드 최대·최소 곱',
          prompt: '4장의 수 카드 중 <b>2장</b>을 골라 곱할 때, 만들 수 있는 <b>가장 큰 곱</b>과 <b>가장 작은 곱</b>의 차는 얼마인가요?',
          visual: { type: 'digit-cards', cards: rng.shuffle(cards.slice()).map(String) },
          inputType: 'keypad',
          answer: String(diff),
          answerDisplay: diff + ' (' + maxProd + ' − ' + minProd + ')',
          hints: ['가장 큰 곱 = ' + cards[3] + ' × ' + cards[2] + ' = ' + maxProd, '가장 작은 곱 = ' + cards[0] + ' × ' + cards[1] + ' = ' + minProd],
          explanation: maxProd + ' − ' + minProd + ' = ' + diff + '입니다.',
          parentTip: '가장 큰 두 수와 가장 작은 두 수를 골라 각각 곱한 뒤 차를 구하는 종합 추론입니다.'
        };
      }
    },
    {
      id: 'u22_2_lv4_common_dan_range',
      lessonIds: ['2-2-u2-l8', '2-2-u2-l10'],
      level: 4,
      family: 'f_common_dan',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const cases = [
          { d1: 3, d2: 4, lo: 20, hi: 30, ans: 24, list: '12, 24' },
          { d1: 4, d2: 6, lo: 20, hi: 30, ans: 24, list: '12, 24, 36' },
          { d1: 4, d2: 6, lo: 30, hi: 40, ans: 36, list: '12, 24, 36' },
          { d1: 4, d2: 8, lo: 20, hi: 30, ans: 24, list: '8, 16, 24, 32' },
          { d1: 6, d2: 9, lo: 30, hi: 40, ans: 36, list: '18, 36, 54' },
          { d1: 6, d2: 8, lo: 40, hi: 50, ans: 48, list: '24, 48' }
        ];
        const c = rng.pick(cases);
        return {
          fp: 'u22_2_cdan_' + c.d1 + '_' + c.d2 + '_' + c.ans,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l8',
          sourceTag: '★심화 · 두 단 공통 수',
          prompt: '다음 세 조건을 모두 만족하는 수를 구해 보세요.',
          visual: {
            type: 'clue-box',
            title: '두 단에 모두 있는 수',
            clues: ['<b>' + c.d1 + '단</b>과 <b>' + c.d2 + '단</b>에 모두 있는 수입니다.', '<b>' + c.lo + '</b>보다 크고 <b>' + c.hi + '</b>보다 작습니다.']
          },
          inputType: 'keypad',
          answer: String(c.ans),
          answerDisplay: String(c.ans),
          hints: ['두 단에 공통으로 나오는 수는 ' + c.list + '이에요.', c.lo + '과 ' + c.hi + ' 사이의 수는 ' + c.ans + '이에요.'],
          explanation: '공통 수(' + c.list + ') 중 조건에 맞는 수는 ' + c.ans + '입니다.',
          parentTip: '공배수 용어 없이 두 단의 값을 나란히 적어 공통 수를 찾는 추론 문항입니다.'
        };
      }
    },
    {
      id: 'u22_2_lv4_block_L_split',
      lessonIds: ['2-2-u2-l9', '2-2-u2-l10'],
      level: 4,
      family: 'f_block_split',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          {
            fp: 'L1', aLabel: '2×5 (파랑)', bLabel: '4×2 (주황)', ans: 18,
            grid: [[1,1,1,1,1],[1,1,1,1,1],[2,2,0,0,0],[2,2,0,0,0]]
          },
          {
            fp: 'L2', aLabel: '3×4 (파랑)', bLabel: '2×3 (주황)', ans: 18,
            grid: [[1,1,1,1,0,0],[1,1,1,1,0,0],[1,1,1,1,2,2],[0,0,0,0,2,2],[0,0,0,0,2,2]]
          },
          {
            fp: 'L3', aLabel: '4×3 (파랑)', bLabel: '3×3 (주황)', ans: 21,
            grid: [[1,1,1,2,2,2],[1,1,1,2,2,2],[1,1,1,2,2,2],[1,1,1,0,0,0]]
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u22_2_bls_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l9',
          sourceTag: '★심화 · ㄱ자 연결 모형 분할',
          prompt: '모양을 파랑과 주황 <b>두 묶음</b>으로 나누었습니다. 연결 모형은 <b>모두 몇 개</b>인가요?',
          visual: {
            type: 'mul-block-shape',
            title: '두 묶음으로 나누어 세기',
            grid: sc.grid,
            legend: [{ group: 1, label: '파랑 묶음' }, { group: 2, label: '주황 묶음' }]
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(sc.ans),
          answerDisplay: sc.ans + '개 (' + sc.aLabel + ' + ' + sc.bLabel + ')',
          hints: ['파란 묶음과 주황 묶음의 개수를 각각 곱셈구구로 구해 더해 보세요.', '모두 ' + sc.ans + '개예요.'],
          explanation: sc.aLabel + ' + ' + sc.bLabel + ' = ' + sc.ans + '개입니다.',
          parentTip: '교과서 57쪽 3번·59쪽 5번 원형입니다. 복잡한 모양을 직사각형 묶음으로 나누면 쉽습니다.'
        };
      }
    },
    {
      id: 'u22_2_lv4_circle_pat_steps',
      lessonIds: ['2-2-u2-l10'],
      level: 4,
      family: 'f_circle_pat_adv',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          { dan: 2, steps: 5, seq: '0→2→4→6→8→0' },
          { dan: 4, steps: 5, seq: '0→4→8→2→6→0' },
          { dan: 5, steps: 2, seq: '0→5→0' },
          { dan: 6, steps: 5, seq: '0→6→2→8→4→0' },
          { dan: 8, steps: 5, seq: '0→8→6→4→2→0' }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u22_2_cps_' + sc.dan,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l10',
          sourceTag: '★심화 · 곱셈구구 무늬 주기',
          prompt: '0에서 시작해 <b>' + sc.dan + '단</b> 곱셈구구의 일의 자리를 차례대로 선으로 이었습니다. <b>처음으로 다시 0</b>으로 돌아오려면 <b>선을 모두 몇 번</b> 그어야 하나요?',
          visual: {
            type: 'mul-circle-pattern',
            dan: sc.dan,
            blank: true,
            title: sc.dan + '단 원판 (0에서 출발)',
            caption: sc.dan + '씩 뛰어 세며 일의 자리 숫자를 따라가 보세요.'
          },
          inputType: 'keypad',
          answerUnit: '번',
          answer: String(sc.steps),
          answerDisplay: sc.steps + '번 (' + sc.seq + ')',
          hints: [sc.dan + '단의 곱을 차례로 적어 보며 처음으로 일의 자리가 0이 되는 때를 찾아요.', sc.seq + '이므로 모두 ' + sc.steps + '번이에요.'],
          explanation: sc.seq + ' 순서로 이어지므로 처음으로 0에 돌아오기까지 ' + sc.steps + '번 선을 긋습니다.',
          parentTip: '교과서 60~61쪽 곱셈구구 무늬의 수학적 규칙(다시 0으로 돌아오는 횟수)을 탐구합니다.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-2-u2', templates);
})(window);
