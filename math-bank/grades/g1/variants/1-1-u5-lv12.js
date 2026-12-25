/* =========================================================
   grades/g1/variants/1-1-u5-lv12.js · 1학년 1학기 5단원 [50까지의 수] 변형·징검다리·PDF전용 Lv.1~2 (16종)
   - 공용 7종(Lv.1 2 + Lv.2 5, 차시별 징검다리·표현 전환) + PDF전용(paperOnly) 9종(Lv.1 6 + Lv.2 3)
   - 전 문항 family 동기화 · PDF전용 9종 동일 family 모바일 폴백 & scoringCriteria 100% 완비
   - 선행 금지: 50 초과 수, >, <, 부등호, 수직선, 십의 자리·일의 자리, 한자어·고유어, 두 자리 덧뺄셈식, ×·÷ 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  const TENS_KO = ['', '열', '스물', '서른', '마흔', '쉰'];
  const ONES_KO = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉'];

  MathBank.helpers.registerVariants('1-1-u5', [
    /* ==================== Lv.1 공용 변형 (2종) ==================== */
    {
      id: 'u11_5_v1_l2_tenframe20',
      lessonIds: ['1-1-u5-l2'],
      level: 1,
      family: 'f_teen_tf20',
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const it = H.pickItem(rng, rng.pick(['fruit', 'snack', 'toy']));
        const n = rng.int(11, 19);
        const o = n - 10;
        const rev = o * 10 + 1;
        const cands = [n - 1, Math.min(19, n + 1)];
        if (rev <= 50 && rev !== n) cands.unshift(rev);
        else cands.unshift(o);
        const choices = H.buildNumChoices(rng, n, cands, { min: 1, max: 50 });
        return {
          fp: 'u11_5_v1_tf20_' + it.kind + '_' + n,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l2',
          sourceTag: '표현 전환 · 10칸 틀 두 개',
          prompt: '10칸 틀 두 개에 놓인 ' + it.name + '의 수를 보고 알맞은 수를 고르세요.',
          visual: { type: 'ten-frame', total: 20, filled: n, kind: it.kind },
          inputType: 'choice',
          choices: choices,
          answer: String(n),
          answerDisplay: String(n),
          hints: [
            '왼쪽 10칸 틀이 가득 차 있으므로 10' + it.unit + ko.j(it.unit, '이에요/예요') + '.',
            '오른쪽 틀의 낱개 ' + o + it.unit + '까지 이어 세면 ' + ko.w(n, '이에요/예요') + '.'
          ],
          explanation: '10개씩 묶음 1개와 낱개 ' + o + '개이므로 ' + n + '입니다.',
          parentTip: '왼쪽 10칸이 가득 차 있으면 1부터 다시 세지 않고 10부터 이어 세게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_v1_l6_chart_plus',
      lessonIds: ['1-1-u5-l6'],
      level: 1,
      family: 'f_ord_plus',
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
          sourceTag: '표현 전환 · 50 배열표 십자 조각',
          prompt: '1부터 50까지의 수 배열표 조각입니다. <b>?</b>에 알맞은 수는 얼마인가요?',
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
            c + '의 바로 ' + (askDown ? '아래' : '위') + ' 칸이므로 10만큼 더 ' + (askDown ? '큰' : '작은') + ' 수 ' + ko.w(ans, '이에요/예요') + '.'
          ],
          explanation: c + '보다 10만큼 더 ' + (askDown ? '큰' : '작은') + ' 수는 ' + ans + '입니다.',
          parentTip: '수 배열표에서 위아래로 이동하면 1이 아니라 10씩 변한다는 규칙을 확인해 주세요.'
        };
      }
    },

    /* ==================== Lv.2 공용 징검다리·변형 (5종) ==================== */
    {
      id: 'u11_5_v2_l1_tenframe_fill_bridge',
      lessonIds: ['1-1-u5-l1'],
      level: 2,
      family: 'f_fill10',
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a = rng.int(1, 9);
        const b = 10 - a;
        const ans = ko.w(a, '과/와') + ' ' + b;
        const choices = H.buildConceptChoices(rng, ans, [
          ko.w(a, '과/와') + ' ' + (b === 9 ? 8 : b + 1),
          ko.w(a, '과/와') + ' ' + (b === 1 ? 2 : b - 1),
          ko.w(a === 5 ? 4 : a + 1, '과/와') + ' ' + b
        ]);
        return {
          fp: 'u11_5_v2_tfb_' + a,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l1',
          sourceTag: '징검다리 · 10칸 두 색 가르기',
          prompt: '10칸 띠를 파란색과 노란색 두 가지 색으로 나누어 칠했습니다. 10을 바르게 가르기 한 것은 어느 것인가요?',
          visual: { type: 'ten-strip-color', mode: 'split10', a: a, b: b, caption: '파란색 칸과 노란색 칸을 각각 세어 보세요.' },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '왼쪽 파란색은 ' + a + '칸, 오른쪽 노란색은 ' + b + '칸이에요.',
            '10은 ' + ko.w(a, '과/와') + ' ' + ko.w(b, '으로/로') + ' 가를 수 있어요.'
          ],
          explanation: '파란색 ' + a + '칸과 노란색 ' + b + '칸으로 나뉘어 있으므로 10은 ' + ko.w(a, '과/와') + ' ' + ko.w(b, '으로/로') + ' 가르기 했습니다.',
          parentTip: '익힘 69쪽 6번 원형입니다. 10칸 띠의 색깔 분할을 10 가르기와 바로 연결해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_v2_l3_same_sum_pair',
      lessonIds: ['1-1-u5-l3'],
      level: 2,
      family: 'f_teen_pair',
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const target = rng.int(12, 16);
        const a = rng.int(Math.max(4, target - 9), Math.min(8, target - 4));
        const b = target - a;
        const ans = ko.w(a, '과/와') + ' ' + b;
        const w1 = ko.w(a, '과/와') + ' ' + (b === 9 ? 8 : b + 1);
        const w2 = ko.w(a, '과/와') + ' ' + (b === 1 ? 2 : b - 1);
        const w3 = ko.w(a === 9 ? 8 : a + 1, '과/와') + ' ' + (b === 9 ? 7 : b + 1);
        return {
          fp: 'u11_5_v2_ssp_' + target + '_' + a,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l3',
          sourceTag: '교과서 원형 · 모아 같은 십몇',
          prompt: '두 수를 모으기 하여 <b>' + target + '</b>' + ko.j(target, '이/가') + ' 되는 짝은 어느 것인가요?',
          visual: { type: 'clue-box', title: '모으기 목표 수', clues: ['두 수를 모으면 <b>' + target + '</b>' + ko.j(target, '이/가') + ' 되어야 해요.'] },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [w1, w2, w3]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '보기의 두 수를 큰 수부터 이어 세어 모아 보세요.',
            ans + ko.j(b, '을/를') + ' 모으면 ' + ko.w(target, '이에요/예요') + '.'
          ],
          explanation: ans + ko.j(b, '을/를') + ' 모으기 하면 ' + ko.w(target, '이/가') + ' 됩니다.',
          parentTip: '교과서 133쪽 4번 원형입니다. 여러 쌍 중 목표 십몇이 되는 짝을 골라내게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_v2_l5_odd_one_out',
      lessonIds: ['1-1-u5-l5'],
      level: 2,
      family: 'f_50_repr',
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
        return {
          fp: 'u11_5_v2_ooo_' + n,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l5',
          sourceTag: '징검다리 · 다른 수 표현 찾기',
          prompt: '수 <b>' + n + '</b>' + ko.j(n, '을/를') + ' 나타낸 것 중에서 <b>다른 수</b>를 나타내는 것은 어느 것인가요?',
          visual: { type: 'tens-ones', tens: t, ones: o, labels: true },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, bad, [ok1, ok2, ok3]),
          answer: bad,
          answerDisplay: bad,
          hints: [
            ko.w(n, '은/는') + ' 10개씩 묶음 ' + t + '개와 낱개 ' + o + '개예요.',
            '10개씩 묶음 ' + (t - 1) + '개와 낱개 ' + (o + 10) + '개도 낱개 10개를 묶으면 ' + ko.w(n, '이/가') + ' 돼요.'
          ],
          explanation: '‘' + bad + '’' + ko.j(bad, '은/는') + ' ' + ko.w(o * 10 + t, '을/를') + ' 나타내므로 ' + ko.w(n, '과/와') + ' 다릅니다.',
          parentTip: '재묶음 표현까지 포함해 같은 수의 여러 표현을 구별하는 5차시 징검다리입니다.'
        };
      }
    },
    {
      id: 'u11_5_v2_l6_locker_find',
      lessonIds: ['1-1-u5-l6'],
      level: 2,
      family: 'f_ord_locker',
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const startCol = rng.pick([2, 3, 4]);
        const targetCol = startCol + rng.int(2, 4);
        const targetRow = rng.int(1, 3);
        const targetNum = targetCol * 5 + targetRow + 1;
        const askPrev = rng.bool();
        const ans = askPrev ? (targetNum - 1) : (targetNum + 1);
        const markMap = {};
        markMap[targetNum] = '★';
        return {
          fp: 'u11_5_v2_lkf_' + startCol + '_' + targetNum + '_' + (askPrev ? 'P' : 'N'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l6',
          sourceTag: '익힘 원형 · 5칸 세로 보관함',
          prompt: '보관함 번호가 위에서 아래로 5칸씩 차례대로 적혀 있습니다. <b>★</b> 칸의 수보다 1만큼 더 <b>' + (askPrev ? '작은' : '큰') + ' 수</b>는 얼마인가요?',
          visual: {
            type: 'locker-grid-50',
            cols: 6,
            startCol: startCol,
            blanks: [targetNum],
            markMap: markMap,
            title: '보관함 번호표',
            caption: '세로로 1씩 커지고, 오른쪽 줄로 가면 5씩 커져요.'
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans) + ' (★ = ' + targetNum + ')',
          hints: [
            '★ 칸 바로 위 칸(' + (targetNum - 1) + ')과 아래 칸(' + (targetNum + 1) + ')을 보면 ★는 ' + ko.w(targetNum, '이에요/예요') + '.',
            targetNum + '보다 1만큼 더 ' + (askPrev ? '작은' : '큰') + ' 수는 ' + ko.w(ans, '이에요/예요') + '.'
          ],
          explanation: '★ 칸의 수는 ' + targetNum + '이고, 이보다 1만큼 더 ' + (askPrev ? '작은' : '큰') + ' 수는 ' + ans + '입니다.',
          parentTip: '익힘 78쪽 1번 보관함 원형입니다. 세로로 1씩 커지는 번호 규칙을 익혀 보세요.'
        };
      }
    },
    {
      id: 'u11_5_v2_l8_flow_board_step',
      lessonIds: ['1-1-u5-l8'],
      level: 2,
      family: 'f_u8_flow',
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const pool = [];
        for (let i = 12; i <= 49; i++) pool.push(i);
        const pair = rng.sample(pool, 2);
        const big = Math.max(pair[0], pair[1]);
        const small = Math.min(pair[0], pair[1]);
        return {
          fp: 'u11_5_v2_fbs_' + pair.join('-'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l8',
          sourceTag: '징검다리 · 화살표 놀이판 1단계',
          prompt: '크기 비교 화살표 규칙에 따라 <b>㉠</b>과 <b>㉡</b>에 들어갈 수를 각각 써넣으세요.',
          visual: {
            type: 'compare-flow-board',
            top: [pair[0], pair[1]],
            mid: ['㉠', '㉡'],
            caption: '왼쪽은 더 큰 수, 오른쪽은 더 작은 수가 내려가요.'
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠', maxLen: 2 },
            { id: 'b', label: '㉡', maxLen: 2 }
          ],
          answer: [String(big), String(small)],
          answerDisplay: '㉠ ' + big + ', ㉡ ' + small,
          hints: [
            ko.w(pair[0], '과/와') + ' ' + ko.w(pair[1], '을/를') + ' 비교하면 더 큰 수는 ' + big + ', 더 작은 수는 ' + ko.w(small, '이에요/예요') + '.',
            '왼쪽 ㉠에 ' + big + ', 오른쪽 ㉡에 ' + ko.w(small, '을/를') + ' 써요.'
          ],
          explanation: '더 큰 수 ' + ko.w(big, '은/는') + ' 왼쪽 ㉠으로, 더 작은 수 ' + ko.w(small, '은/는') + ' 오른쪽 ㉡으로 내려갑니다.',
          parentTip: '교과서 135쪽 화살표 놀이판의 1단계 규칙을 익히는 징검다리 문항입니다.'
        };
      }
    },

    /* ==================== PDF 전용 (paperOnly, 9종 · 동일 family 모바일 폴백 100%) ==================== */
    {
      id: 'u11_5_p1_l1_draw10_dots',
      lessonIds: ['1-1-u5-l1'],
      level: 1,
      family: 'f_cnt10',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const it = H.pickItem(rng, rng.pick(['fruit', 'snack', 'toy']));
        return {
          fp: 'u11_5_p1_d10_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l1',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 10만큼 그리기',
          prompt: '그림의 ' + it.name + ' 수만큼 빈칸에 ○를 모두 그리고, 수를 써 보세요.',
          visual: { type: 'ten-frame', filled: 10, total: 10, kind: it.kind },
          inputType: 'paper-draw',
          needsAnswerBox: true,
          answerUnit: it.unit,
          drawGuide: '※ 윗줄 5개, 아랫줄 5개씩 모두 ○ 10개를 그리고 답 칸에 10을 써 보세요.',
          answer: '10',
          answerDisplay: '○ 10개 그리기, 답: 10' + it.unit,
          hints: ['9보다 1만큼 더 큰 수는 10이에요.', '하나씩 세며 ○를 10개 그려요.'],
          explanation: it.name + '의 수는 10' + it.unit + '이므로 ○를 10개 그리고 10이라고 씁니다.',
          scoringCriteria: '○ 10개 정확히 표시 및 답 칸에 10 기재 시 정답',
          parentTip: '익힘 66쪽 1번 원형입니다. 10을 직접 그려 보며 9보다 1 큰 수 감각을 익혀 보세요.'
        };
      }
    },
    {
      id: 'u11_5_p2_l1_color10_split',
      lessonIds: ['1-1-u5-l1'],
      level: 2,
      family: 'f_split10',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a = rng.int(2, 8);
        const b = 10 - a;
        return {
          fp: 'u11_5_p2_c10s_' + a,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l1',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 10칸 두 색 칠하기',
          prompt: '10칸 띠에서 왼쪽 <b>' + a + '칸</b>은 파란색, 나머지 칸은 노란색으로 색칠하고, 10을 가르기 한 두 수를 써 보세요.',
          visual: { type: 'ten-strip-color', mode: 'split10', blank: true, caption: '두 가지 색으로 10칸을 모두 칠해 보세요.' },
          inputType: 'paper-draw',
          needsAnswerBox: true,
          answerUnit: '칸',
          drawGuide: '※ 왼쪽 ' + a + '칸을 칠한 뒤 남은 노란색 칸 수를 세어 답 칸에 써 보세요.',
          answer: String(b),
          answerDisplay: '파란색 ' + a + '칸, 노란색 ' + b + '칸 (10 → ' + a + ', ' + b + ')',
          hints: ['전체 10칸에서 ' + a + '칸을 칠하면 ' + b + '칸이 남아요.'],
          explanation: '10은 ' + ko.w(a, '과/와') + ' ' + ko.w(b, '으로/로') + ' 가르기 할 수 있으므로 노란색은 ' + b + '칸입니다.',
          scoringCriteria: '파란색 ' + a + '칸·노란색 ' + b + '칸 색칠 및 남은 칸 수 ' + b + ' 기재 시 정답',
          parentTip: '익힘 69쪽 6번 원형입니다. 두 가지 색으로 직접 칠하며 10의 짝꿍을 손으로 익혀 보세요.'
        };
      }
    },
    {
      id: 'u11_5_p1_l2_match_teen_read',
      lessonIds: ['1-1-u5-l2'],
      level: 1,
      family: 'f_teen_read',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const picked = rng.sample([11, 13, 14, 15, 17, 19], 3);
        const pairs = picked.map(function (n) {
          return { left: String(n), right: ko.readNumber(n) + ' (' + ko.native(n) + ')' };
        });
        const leftList = pairs.map(function (p) { return p.left; });
        let rightList = rng.shuffle(pairs.map(function (p) { return p.right; }));
        if (rightList.every(function (r, idx) { return r === pairs[idx].right; })) {
          rightList = [rightList[1], rightList[2], rightList[0]];
        }
        return {
          fp: 'u11_5_p1_mtr_' + picked.join('-'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l2',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 십몇 읽기 선 잇기',
          prompt: '수와 알맞은 읽기 말을 찾아 선으로 이어 보세요.',
          inputType: 'paper-match',
          matchLeft: leftList,
          matchRight: rightList,
          matchGuide: '※ 숫자와 두 가지 읽기 말을 선으로 바르게 이어 보세요.',
          answer: pairs.map(function (p) { return p.left + '↔' + p.right; }).join(', '),
          answerDisplay: pairs.map(function (p) { return p.left + ' ↔ ' + p.right; }).join(' / '),
          hints: ['10개씩 묶음 1개와 낱개 수를 보고 알맞은 읽기를 찾아요.'],
          explanation: pairs.map(function (p) { return ko.w(p.left, '은/는') + ' ' + p.right; }).join(', ') + '입니다.',
          scoringCriteria: '3쌍의 수와 읽기 말을 모두 정확히 선으로 연결 시 정답',
          parentTip: '익힘 70쪽 2번 원형입니다. 숫자와 두 가지 읽기 말을 선으로 이으며 소리 내어 읽어 보세요.'
        };
      }
    },
    {
      id: 'u11_5_p1_l3_split_two_ways',
      lessonIds: ['1-1-u5-l3'],
      level: 1,
      family: 'f_teen_decomp',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const whole = rng.pick([13, 14, 15, 16]);
        const ex1a = Math.floor(whole / 2);
        const ex1b = whole - ex1a;
        const ex2a = ex1a - 1;
        const ex2b = whole - ex2a;
        return {
          fp: 'u11_5_p1_s2w_' + whole,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l3',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 두 가지 가르기',
          prompt: '<b>' + whole + '</b>' + ko.j(whole, '을/를') + ' 서로 다른 <b>두 가지 방법</b>으로 가르기 해 보세요.',
          visual: { type: 'part-whole', whole: whole, a: null, b: null },
          inputType: 'paper-write',
          writeLines: 2,
          writeLabel: '서로 다른 두 가지 가르기 (예: ○와 ○)',
          answer: '(' + ex1a + ', ' + ex1b + '), (' + ex2a + ', ' + ex2b + ')',
          answerDisplay: '예시: (' + ko.w(ex1a, '과/와') + ' ' + ex1b + '), (' + ko.w(ex2a, '과/와') + ' ' + ex2b + ') 등 합이 ' + whole + '인 서로 다른 2쌍',
          hints: ['두 수를 모았을 때 ' + ko.w(whole, '이/가') + ' 되는 짝을 두 가지 찾아보세요.'],
          explanation: ko.w(whole, '은/는') + ' (' + ex1a + ', ' + ex1b + '), (' + ex2a + ', ' + ex2b + ') 등 여러 가지로 가를 수 있습니다.',
          scoringCriteria: '모아서 ' + ko.w(whole, '이/가') + ' 되는 서로 다른 두 쌍을 모두 바르게 적으면 정답',
          parentTip: '교과서 133쪽 5번·익힘 73쪽 4번 원형입니다. 아이가 스스로 두 가지 가르기를 떠올리게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_p1_l4_bundle10_draw',
      lessonIds: ['1-1-u5-l4'],
      level: 1,
      family: 'f_tens_val',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const it = H.pickItem(rng, rng.pick(['fruit', 'snack']));
        const t = rng.pick([2, 3]);
        const total = t * 10;
        return {
          fp: 'u11_5_p1_b10d_' + total + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l4',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 10개씩 묶고 쓰기',
          prompt: ko.w(it.name, '을/를') + ' 연필로 <b>10' + it.unit + '씩 동그랗게 묶어 보고</b>, 모두 몇 ' + it.unit + '인지 써 보세요.',
          visual: { type: 'count-objects', kind: it.kind, count: total, perRow: 10, size: 'sm' },
          inputType: 'paper-draw',
          needsAnswerBox: true,
          answerUnit: it.unit,
          drawGuide: '※ 한 줄(10' + it.unit + ')씩 동그랗게 묶고 전체 개수를 답 칸에 써 보세요.',
          answer: String(total),
          answerDisplay: '10' + it.unit + '씩 ' + t + '묶음 = ' + total + it.unit,
          hints: ['한 줄에 10' + it.unit + '씩 있으므로 ' + t + '묶음이 돼요.'],
          explanation: '10' + it.unit + '씩 ' + t + '묶음이므로 모두 ' + total + it.unit + '입니다.',
          scoringCriteria: '10개씩 ' + t + '묶음 표시 및 답 칸에 ' + total + ' 기재 시 정답',
          parentTip: '익힘 74쪽 1번 원형입니다. 직접 10개씩 동그라미로 묶으며 몇십을 체감하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_p1_l5_bundle_and_read',
      lessonIds: ['1-1-u5-l5'],
      level: 1,
      family: 'f_50_read',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const t = rng.int(2, 4);
        const o = rng.int(1, 9);
        const n = t * 10 + o;
        const r1 = ko.readNumber(n);
        const r2 = ko.native(n);
        return {
          fp: 'u11_5_p1_bar_' + n,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l5',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 쓰고 두 가지 읽기',
          prompt: '모형이 나타내는 수를 숫자로 쓰고, <b>두 가지 방법</b>으로 읽어 써 보세요.',
          visual: { type: 'tens-ones', tens: t, ones: o, labels: true },
          inputType: 'paper-write',
          needsAnswerBox: true,
          answerPrefix: '수:',
          writeLines: 1,
          writeLabel: '두 가지 읽기',
          answer: n + ' (' + r1 + ', ' + r2 + ')',
          answerDisplay: n + ' — ' + r1 + ', ' + r2,
          hints: ['10개씩 묶음 ' + t + '개와 낱개 ' + o + '개이므로 ' + ko.w(n, '이에요/예요') + '.'],
          explanation: ko.w(n, '은/는') + ' ‘' + r1 + '’ 또는 ‘' + r2 + '’' + ko.j(r2, '이라고/라고') + ' 읽습니다.',
          scoringCriteria: '숫자 ' + n + ' 및 두 가지 읽기(' + r1 + ', ' + r2 + ') 모두 기재 시 정답',
          parentTip: '익힘 77쪽 2번 원형입니다. 숫자와 두 가지 한글 읽기를 직접 적어 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_p2_l6_locker_fill',
      lessonIds: ['1-1-u5-l6'],
      level: 2,
      family: 'f_ord_locker',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const startCol = rng.pick([3, 4]);
        const c1 = (startCol + 3) * 5 + 3;
        const c2 = (startCol + 4) * 5 + 4;
        const c3 = (startCol + 5) * 5 + 5;
        return {
          fp: 'u11_5_p2_lkfl_' + startCol,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l6',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 보관함 빈칸 채우기',
          prompt: '보관함 번호표의 비어 있는 세 칸에 알맞은 수를 직접 써넣어 보세요.',
          visual: {
            type: 'locker-grid-50',
            cols: 6,
            startCol: startCol,
            blanks: [c1, c2, c3],
            pdfBlank: true,
            title: '보관함 번호표',
            caption: '세로로 1씩 커지는 순서에 맞게 빈칸을 채우세요.'
          },
          inputType: 'paper-draw',
          drawGuide: '※ 빈칸 3곳에 알맞은 보관함 번호를 연필로 직접 써넣어 보세요.',
          answer: c1 + ', ' + c2 + ', ' + c3,
          answerDisplay: '빈칸: ' + c1 + ', ' + c2 + ', ' + c3,
          hints: ['위 칸보다 1만큼 더 큰 수, 아래 칸보다 1만큼 더 작은 수를 적어요.'],
          explanation: '세로 순서대로 채우면 빈칸은 차례대로 ' + c1 + ', ' + c2 + ', ' + c3 + '입니다.',
          scoringCriteria: '빈칸 3곳에 ' + c1 + ', ' + c2 + ', ' + c3 + ' 모두 정확히 기입 시 정답',
          parentTip: '익힘 78쪽 1번 원형입니다. 5칸 세로 번호표의 규칙을 직접 채우며 확인해 보세요.'
        };
      }
    },
    {
      id: 'u11_5_p2_l7_fork_maze_draw',
      lessonIds: ['1-1-u5-l7'],
      level: 2,
      family: 'f_cmp_maze',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const pool = [];
        for (let i = 12; i <= 49; i++) pool.push(i);
        const pick = rng.sample(pool, 6);
        const s1 = [pick[0], pick[1]];
        const s2 = [pick[2], pick[3], pick[4], pick[5]];
        const goals = ['가', '나', '다', '라'];
        const firstIdx = s1[0] > s1[1] ? 0 : 1;
        const secondOff = firstIdx * 2;
        const secondIdx = s2[secondOff] > s2[secondOff + 1] ? secondOff : secondOff + 1;
        const ans = goals[secondIdx];
        return {
          fp: 'u11_5_p2_fmd_' + pick.join('-'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l7',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 더 큰 수 길 그리기',
          prompt: '출발에서 시작하여 갈림길마다 <b>더 큰 수</b>를 따라 연필로 길을 그리고, 도착한 곳에 ○를 하세요.',
          visual: {
            type: 'compare-fork-maze',
            rule: 'bigger',
            s1: s1,
            s2: s2,
            goals: goals,
            caption: '더 큰 수를 따라 선을 그어 보세요.'
          },
          inputType: 'paper-draw',
          needsAnswerBox: true,
          drawGuide: '※ 연필로 이동 경로를 따라 그리고 도착한 곳 기호를 답 칸에 써 보세요.',
          answer: ans,
          answerDisplay: s1[firstIdx] + ' → ' + s2[secondIdx] + ' → 도착: ' + ans,
          hints: ['첫째 갈림길은 ' + s1[firstIdx] + ', 둘째 갈림길은 ' + s2[secondIdx] + ' 쪽으로 가요.'],
          explanation: s1[firstIdx] + ' → ' + s2[secondIdx] + ' 순서로 따라가면 ' + ans + '에 도착합니다.',
          scoringCriteria: '경로(' + s1[firstIdx] + '→' + s2[secondIdx] + ') 표시 및 도착지 ' + ans + ' 기재 시 정답',
          parentTip: '익힘 81쪽 3번 원형입니다. 아이가 연필로 직접 길을 그리며 크기 비교를 즐기게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_p1_l8_range_color',
      lessonIds: ['1-1-u5-l8'],
      level: 1,
      family: 'f_u8_range',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const bands = [
          { label: '21~30', min: 21, max: 30, ok: [23, 27], bad: [14, 38] },
          { label: '31~50', min: 31, max: 50, ok: [35, 46], bad: [18, 29] },
          { label: '1~20', min: 1, max: 20, ok: [12, 19], bad: [24, 41] }
        ];
        const sc = rng.pick(bands);
        const cards = rng.shuffle(sc.ok.concat(sc.bad)).map(String);
        return {
          fp: 'u11_5_p1_rc_' + sc.min,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l8',
          paperOnly: true,
          sourceTag: '교과서 원형 · PDF 구간 수 색칠',
          prompt: '다음 수 카드 중에서 <b>' + sc.label + '</b> 사이에 들어가는 수를 모두 찾아 색칠해 보세요.',
          visual: { type: 'digit-cards', cards: cards },
          inputType: 'paper-draw',
          drawGuide: '※ ' + sc.label + ' 사이에 들어가는 수 카드 2장을 색연필로 칠해 보세요.',
          answer: sc.ok.join(', '),
          answerDisplay: sc.ok.join(', ') + ' 색칠',
          hints: [sc.min + '부터 ' + sc.max + '까지의 수 2장을 찾아요.'],
          explanation: sc.label + ' 사이에 들어가는 수는 ' + sc.ok.join(', ') + '입니다.',
          scoringCriteria: sc.ok.join(', ') + ' 카드 2장만 정확히 색칠 시 정답',
          parentTip: '교과서 134쪽 숨은 수 색칠 활동 원형입니다.'
        };
      }
    }
  ]);
})(window);
