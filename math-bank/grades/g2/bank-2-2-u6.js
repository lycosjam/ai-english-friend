/* =========================================================
   grades/g2/bank-2-2-u6.js · 2학년 2학기 6단원 [규칙 찾기] 정석 Lv.1~2 (30종)
   - 2022 개정 동아출판 2-2 교과서(128~147쪽) & 수학익힘(83~96쪽) 7개 전 차시 원형
   - 구조화 분리: 정석 Lv.3~4는 bank-2-2-u6-lv34.js, 변형·오개념·PDF전용은 variants/2-2-u6-*.js
   - 선행·표현 금지: 수열 공식·수열/등차/등비 용어, 문자식(n, x, y), ÷ 기호, UI 버튼 문구 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;

  function fmtClock(h, m) {
    return m === 0 ? (h + '시') : (h + '시 ' + m + '분');
  }

  function makePermAccepts(arr, sep) {
    const out = [];
    const sp = sep != null ? sep : ' ';
    function perm(curr, rest) {
      if (rest.length === 0) {
        const j = curr.join(sp);
        if (out.indexOf(j) === -1) out.push(j);
        return;
      }
      for (let i = 0; i < rest.length; i++) {
        perm(curr.concat([rest[i]]), rest.slice(0, i).concat(rest.slice(i + 1)));
      }
    }
    perm([], arr.slice());
    return out;
  }

  const SHAPES = [
    { shape: 'circle', color: '#EF4444', name: '빨강 ●' },
    { shape: 'triangle', color: '#3B82F6', name: '파랑 ▲' },
    { shape: 'square', color: '#10B981', name: '초록 ■' },
    { shape: 'star', color: '#F59E0B', name: '노랑 ★' },
    { shape: 'diamond', color: '#8B5CF6', name: '보라 ◆' },
    { shape: 'heart', color: '#EC4899', name: '분홍 ♥' }
  ];

  function uniqueChoices(rng, correct, candidates) {
    const set = [String(correct)];
    (candidates || []).forEach(function (c) {
      const s = String(c == null ? '' : c).trim();
      if (s && set.indexOf(s) === -1 && set.length < 4) set.push(s);
    });
    return rng.shuffle(set);
  }

  function makeStairBlocks(n) {
    const arr = [];
    for (let c = 0; c < n; c++) {
      for (let r = 0; r <= c; r++) arr.push([c, r]);
    }
    return arr;
  }

  function makeRowBlocks(cols, rows) {
    const arr = [];
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) arr.push([c, r]);
    }
    return arr;
  }

  function makeLBlocks(n) {
    const arr = [[0, 0]];
    for (let k = 1; k < n; k++) {
      arr.push([k, 0]);
      arr.push([0, k]);
    }
    return arr;
  }

  const templates = [
    /* ======================== LV.1 기본·개념 (12종) ======================== */
    {
      id: 'u22_6_lv1_pattern_next',
      lessonIds: ['2-2-u6-l1', '2-2-u6-l7'],
      level: 1,
      family: 'f_pat_1d',
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const picked = rng.shuffle(SHAPES).slice(0, 4);
        const unitLen = rng.pick([2, 3]);
        const unit = picked.slice(0, unitLen);
        const totalShow = unitLen === 2 ? 7 : 8;
        const items = [];
        for (let i = 0; i < totalShow; i++) items.push(unit[i % unitLen]);
        const ansObj = unit[totalShow % unitLen];
        items.push({ blank: true, mark: '?' });
        return {
          fp: 'u22_6_p1_' + unit.map(function (u) { return u.shape; }).join('-') + '_' + totalShow,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l1',
          sourceTag: '교과서 132쪽 · 한 줄 무늬 규칙',
          prompt: '무늬의 규칙을 찾아 <b>?</b>에 알맞은 모양을 고르세요.',
          visual: { type: 'pattern-strip', items: items },
          inputType: 'choice',
          choices: uniqueChoices(rng, ansObj.name, picked.map(function (p) { return p.name; })),
          answer: ansObj.name,
          answerDisplay: ansObj.name,
          hints: [
            '처음부터 모양이 ' + unitLen + '개씩 되풀이되고 있어요.',
            '한 묶음은 (' + unit.map(function (u) { return u.name; }).join(' → ') + ')이므로 다음은 ' + ansObj.name + '이에요.'
          ],
          explanation: '(' + unit.map(function (u) { return u.name; }).join(', ') + ') 모양이 ' + unitLen + '개씩 반복되므로 ?에는 ' + ansObj.name + ' 모양이 들어갑니다.',
          parentTip: '반복되는 한 묶음 아래에 괄호를 그려 주면 규칙이 한눈에 보입니다.'
        };
      }
    },
    {
      id: 'u22_6_lv1_pattern_to_numbers',
      lessonIds: ['2-2-u6-l1'],
      level: 1,
      family: 'f_pat_num',
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const picked = rng.shuffle(SHAPES).slice(0, 3);
        const mode = rng.pick(['12', '123', '112']);
        let unit, numStr, wrongs;
        if (mode === '12') {
          unit = [picked[0], picked[1]];
          numStr = '1, 2, 1, 2, 1, 2';
          wrongs = ['1, 2, 3, 1, 2, 3', '1, 1, 2, 1, 1, 2', '1, 2, 2, 1, 2, 2'];
        } else if (mode === '123') {
          unit = [picked[0], picked[1], picked[2]];
          numStr = '1, 2, 3, 1, 2, 3';
          wrongs = ['1, 2, 1, 2, 1, 2', '1, 1, 2, 3, 1, 1', '1, 3, 2, 1, 3, 2'];
        } else {
          unit = [picked[0], picked[0], picked[1]];
          numStr = '1, 1, 2, 1, 1, 2';
          wrongs = ['1, 2, 1, 2, 1, 2', '1, 2, 2, 1, 2, 2', '1, 2, 3, 1, 2, 3'];
        }
        const items = [];
        for (let i = 0; i < 6; i++) items.push(unit[i % unit.length]);
        return {
          fp: 'u22_6_p2n_' + mode + '_' + picked[0].shape,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l1',
          sourceTag: '교과서 133쪽·익힘 85쪽 · 숫자로 바꾸기',
          prompt: '무늬의 규칙을 찾아 <b>숫자(1, 2, 3…)</b>로 바꾸어 바르게 나타낸 것을 고르세요.',
          visual: { type: 'pattern-strip', items: items },
          inputType: 'choice',
          choices: uniqueChoices(rng, numStr, wrongs),
          answer: numStr,
          answerDisplay: numStr,
          hints: [
            '같은 모양에는 같은 숫자를, 다른 모양에는 다른 숫자를 차례대로 붙여 보세요.'
          ],
          explanation: '모양을 순서대로 1, 2, 3…으로 바꾸면 ' + numStr + '입니다.',
          parentTip: '교과서 133쪽·익힘 85쪽 3번처럼 무늬를 숫자로 바꾸어 표현하는 기본 원리입니다.'
        };
      }
    },
    {
      id: 'u22_6_lv1_pattern_2blanks_slot',
      lessonIds: ['2-2-u6-l1', '2-2-u6-l7'],
      level: 1,
      family: 'f_pat_num',
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const patterns = [
          { key: 'sym1232', seq: [1, 2, 3, 2, 1, 2, 3, 2], hides: [5, 7], desc: '1, 2, 3, 2가 되풀이됩니다.' },
          { key: 'act441', seq: [4, 4, 1, 4, 4, 1, 4, 4], hides: [4, 5], desc: '4, 4, 1이 되풀이됩니다.' },
          { key: 'act133', seq: [1, 3, 3, 1, 3, 3, 1, 3], hides: [4, 6], desc: '1, 3, 3이 되풀이됩니다.' },
          { key: 'alt25', seq: [2, 5, 2, 5, 2, 5], hides: [3, 5], desc: '2, 5가 되풀이됩니다.' }
        ];
        const pat = rng.pick(patterns);
        const v1 = pat.seq[pat.hides[0]];
        const v2 = pat.seq[pat.hides[1]];
        return {
          fp: 'u22_6_p2bs_' + pat.key,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l1',
          sourceTag: '교과서 133·146쪽 원형 · 숫자 두 빈칸',
          prompt: '숫자 규칙을 찾아 <b>①</b>과 <b>②</b>에 알맞은 수를 차례로 써넣으세요.',
          visual: {
            type: 'skip-train',
            items: pat.seq.map(function (v, i) {
              if (i === pat.hides[0]) return { val: '①', blank: true };
              if (i === pat.hides[1]) return { val: '②', blank: true };
              return { val: String(v) };
            })
          },
          inputType: 'multi-slot',
          slots: [
            { id: 's1', label: '①', maxLen: 2 },
            { id: 's2', label: '②', maxLen: 2 }
          ],
          answer: [String(v1), String(v2)],
          answerDisplay: '①=' + v1 + ', ②=' + v2,
          hints: ['처음부터 되풀이되는 한 묶음을 찾아보세요.', pat.desc],
          explanation: pat.desc + ' 따라서 ① = ' + v1 + ', ② = ' + v2 + '입니다.',
          parentTip: '대칭형(1, 2, 3, 2)이나 동작형(4, 4, 1) 숫자 규칙에서 빠진 두 자리를 채우는 연습입니다.'
        };
      }
    },
    {
      id: 'u22_6_lv1_grid_diag_same',
      lessonIds: ['2-2-u6-l2'],
      level: 1,
      family: 'f_grid_2d',
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const unit = rng.shuffle(SHAPES).slice(0, 2);
        const other = SHAPES.filter(function (s) { return unit.indexOf(s) === -1; }).slice(0, 2);
        const br = rng.int(1, 2), bc = rng.int(1, 2);
        const grid = [];
        for (let r = 0; r < 3; r++) {
          const row = [];
          for (let c = 0; c < 3; c++) {
            if (r === br && c === bc) row.push({ blank: true, mark: '?' });
            else row.push(unit[(r + c) % 2]);
          }
          grid.push(row);
        }
        const ansObj = unit[(br + bc) % 2];
        return {
          fp: 'u22_6_gchk_' + unit[0].shape + '_' + br + '_' + bc,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l2',
          sourceTag: '익힘 86쪽 개념 · 바둑판 무늬',
          prompt: '바둑판처럼 2가지 모양이 번갈아 놓인 무늬판입니다. <b>?</b>에 알맞은 모양을 고르세요.',
          visual: { type: 'pattern-grid', grid: grid },
          inputType: 'choice',
          choices: uniqueChoices(rng, ansObj.name, [unit[0].name, unit[1].name, other[0].name, other[1].name]),
          answer: ansObj.name,
          answerDisplay: ansObj.name,
          hints: [
            '가로줄과 세로줄 모두 2가지 모양이 번갈아 나와요.',
            '?의 왼쪽이나 위쪽 칸과 다른 모양인 ' + ansObj.name + ' 모양이 들어가야 해요.'
          ],
          explanation: '가로·세로로 두 모양이 번갈아 나타나므로 ?에는 ' + ansObj.name + ' 모양이 들어갑니다.',
          parentTip: '2차원 무늬판에서 가로·세로 규칙을 함께 확인하는 2차시 도입 문항입니다.'
        };
      }
    },
    {
      id: 'u22_6_lv1_bracelet_ring_next',
      lessonIds: ['2-2-u6-l2'],
      level: 1,
      family: 'f_bracelet',
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const picked = rng.shuffle(SHAPES).slice(0, 4);
        const unitLen = rng.pick([2, 3]);
        const unit = picked.slice(0, unitLen);
        const total = unitLen === 2 ? 8 : 9;
        const blankIdx = rng.pick([total - 2, total - 1]);
        const items = [];
        for (let i = 0; i < total; i++) {
          items.push(i === blankIdx ? { blank: true, mark: '?' } : unit[i % unitLen]);
        }
        const ansObj = unit[blankIdx % unitLen];
        return {
          fp: 'u22_6_brac1_' + unitLen + '_' + blankIdx + '_' + unit[0].shape,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l2',
          sourceTag: '교과서 134쪽 원형 · 원형 팔찌 무늬',
          prompt: '맨 위(12시)부터 시계 방향으로 규칙에 따라 구슬을 꿴 팔찌입니다. <b>?</b>에 알맞은 구슬 모양을 고르세요.',
          visual: {
            type: 'pattern-bracelet-spiral',
            mode: 'bracelet',
            title: '종이 팔찌 무늬 규칙',
            items: items
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ansObj.name, picked.map(function (p) { return p.name; })),
          answer: ansObj.name,
          answerDisplay: ansObj.name,
          hints: [
            '맨 위(12시)부터 시계 방향으로 ' + unitLen + '개씩(' + unit.map(function (u) { return u.name; }).join(' → ') + ') 반복돼요.'
          ],
          explanation: '시계 방향으로 ' + unitLen + '개씩 반복되므로 ? 자리는 ' + ansObj.name + '입니다.',
          parentTip: '교과서 134쪽 1번(종이 팔찌 무늬) 원형입니다. 둥근 원에서도 시작점과 방향을 따라 마디를 찾게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_6_lv1_blocks_linear',
      lessonIds: ['2-2-u6-l3', '2-2-u6-l7'],
      level: 1,
      family: 'f_blocks_grow',
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const mode = rng.pick(['col2', 'col3', 'add1']);
        let steps, counts, stepDiff, ans;
        if (mode === 'col2') {
          steps = [
            { label: '첫째 (2개)', blocks: makeRowBlocks(1, 2) },
            { label: '둘째 (4개)', blocks: makeRowBlocks(2, 2) },
            { label: '셋째 (6개)', blocks: makeRowBlocks(3, 2) }
          ];
          counts = [2, 4, 6]; stepDiff = 2; ans = 8;
        } else if (mode === 'col3') {
          steps = [
            { label: '첫째 (3개)', blocks: makeRowBlocks(1, 3) },
            { label: '둘째 (6개)', blocks: makeRowBlocks(2, 3) },
            { label: '셋째 (9개)', blocks: makeRowBlocks(3, 3) }
          ];
          counts = [3, 6, 9]; stepDiff = 3; ans = 12;
        } else {
          steps = [
            { label: '첫째 (2개)', blocks: makeRowBlocks(2, 1) },
            { label: '둘째 (3개)', blocks: makeRowBlocks(3, 1) },
            { label: '셋째 (4개)', blocks: makeRowBlocks(4, 1) }
          ];
          counts = [2, 3, 4]; stepDiff = 1; ans = 5;
        }
        return {
          fp: 'u22_6_bl1_' + mode,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l3',
          sourceTag: '교과서 137쪽 · 일정 증가 쌓기나무',
          prompt: '쌓기나무를 규칙에 따라 쌓았습니다. <b>넷째</b>에 필요한 쌓기나무는 몇 개인가요?',
          visual: { type: 'block-steps', steps: steps },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ans),
          answerDisplay: ans + '개',
          hints: [
            '개수가 ' + counts.join(' → ') + '로 단계마다 ' + stepDiff + '개씩 늘어나요.',
            '셋째 ' + counts[2] + '개 + ' + stepDiff + '개 = ' + ans + '개예요.'
          ],
          explanation: '단계마다 ' + stepDiff + '개씩 늘어나므로 넷째는 ' + counts[2] + ' + ' + stepDiff + ' = ' + ans + '개입니다.',
          parentTip: '그림 아래에 개수를 숫자로 적으면 규칙이 바로 보입니다.'
        };
      }
    },
    {
      id: 'u22_6_lv1_blocks_repeat_rule',
      lessonIds: ['2-2-u6-l3'],
      level: 1,
      family: 'f_blocks_rep',
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const mode = rng.pick(['floor', 'alt23']);
        if (mode === 'floor') {
          const steps = [
            { label: '1째 (1층)', blocks: makeRowBlocks(1, 1) },
            { label: '2째 (2층)', blocks: makeRowBlocks(1, 2) },
            { label: '3째 (3층)', blocks: makeRowBlocks(1, 3) },
            { label: '4째 (1층)', blocks: makeRowBlocks(1, 1) },
            { label: '5째 (2층)', blocks: makeRowBlocks(1, 2) }
          ];
          return {
            fp: 'u22_6_blrep_floor',
            lessonId: (ctx && ctx.lessonId) || '2-2-u6-l3',
            sourceTag: '익힘 88쪽 개념 · 반복 쌓기나무',
            prompt: '쌓기나무를 왼쪽부터 <b>1층, 2층, 3층</b>이 되풀이되게 쌓았습니다. <b>여섯째</b> 자리에는 몇 층으로 쌓아야 할까요?',
            visual: { type: 'block-steps', fullWidth: true, steps: steps },
            inputType: 'keypad',
            answerUnit: '층',
            answer: '3',
            answerDisplay: '3층',
            hints: ['1층 → 2층 → 3층이 반복되므로 다섯째(2층) 다음은 3층이에요.'],
            explanation: '1층, 2층, 3층이 되풀이되므로 여섯째는 3층입니다.',
            parentTip: '익힘 88쪽 1번(1층, 2층, 3층 반복) 원형입니다.'
          };
        }
        const steps = [
          { label: '1째 (2개)', blocks: makeRowBlocks(1, 2) },
          { label: '2째 (3개)', blocks: makeRowBlocks(1, 3) },
          { label: '3째 (2개)', blocks: makeRowBlocks(1, 2) },
          { label: '4째 (3개)', blocks: makeRowBlocks(1, 3) }
        ];
        const ans = '왼쪽에서 오른쪽으로 2개, 3개씩 반복됩니다.';
        return {
          fp: 'u22_6_blrep_23',
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l3',
          sourceTag: '익힘 89쪽 개념 · 반복 규칙 설명',
          prompt: '규칙에 따라 쌓은 쌓기나무를 보고, 규칙을 <b>바르게 설명한 것</b>을 고르세요.',
          visual: { type: 'block-steps', fullWidth: true, steps: steps },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            '2개, 3개, 2개씩 반복됩니다.',
            '오른쪽으로 갈수록 1개씩 계속 늘어납니다.',
            '모두 3개씩 똑같이 쌓았습니다.'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['개수가 2, 3, 2, 3이므로 (2개, 3개)가 되풀이되는 규칙이에요.'],
          explanation: '2개, 3개, 2개, 3개 순서이므로 (2개, 3개)씩 반복됩니다.',
          parentTip: '익힘 89쪽 3번 원형입니다.'
        };
      }
    },
    {
      id: 'u22_6_lv1_blocks_pos_rule_chip',
      lessonIds: ['2-2-u6-l3'],
      level: 1,
      family: 'f_blocks_dir',
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const pairs = [['오른쪽', '위쪽'], ['앞쪽', '위쪽'], ['왼쪽', '앞쪽'], ['오른쪽', '뒤쪽']];
        const pair = rng.pick(pairs);
        const d1 = pair[0], d2 = pair[1];
        const ans = d1 + ' ' + d2;
        return {
          fp: 'u22_6_bpos_' + d1 + '_' + d2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l3',
          sourceTag: '교과서 136쪽 · 쌓기 방향 규칙',
          prompt: '쌓기나무를 쌓은 규칙을 보고, 번갈아 가며 놓이는 <b>두 방향</b>을 모두 고르세요.',
          visual: {
            type: 'clue-box',
            title: '쌓기나무를 놓은 순서',
            clues: [
              '첫째: 기준 쌓기나무 1개 놓기',
              '둘째: 바로 앞 쌓기나무의 <b>' + d1 + '</b>에 1개 놓기',
              '셋째: 바로 앞 쌓기나무의 <b>' + d2 + '</b>에 1개 놓기',
              '넷째: <b>' + d1 + '</b>에 1개 → 다섯째: <b>' + d2 + '</b>에 1개'
            ]
          },
          inputType: 'chip-pad',
          chips: ['왼쪽', '오른쪽', '앞쪽', '뒤쪽', '위쪽'],
          chipSeparator: ' ',
          answer: ans,
          acceptAnswers: makePermAccepts([d1, d2], ' '),
          answerDisplay: d1 + ', ' + d2,
          hints: ['둘째·넷째와 셋째·다섯째에서 반복되는 두 방향은 ' + ko.w(d1, '과/와') + ' ' + d2 + '이에요.'],
          explanation: '기준 쌓기나무에서 ' + ko.w(d1, '과/와') + ' ' + d2 + ' 방향으로 번갈아 놓는 규칙입니다.',
          parentTip: '교과서 136쪽 1번처럼 개수뿐 아니라 놓이는 방향 규칙을 찾는 활동입니다.'
        };
      }
    },
    {
      id: 'u22_6_lv1_add_table_cell',
      lessonIds: ['2-2-u6-l4', '2-2-u6-l7'],
      level: 1,
      family: 'f_add_tbl',
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const rStart = rng.int(1, 6);
        const cStart = rng.int(1, 6);
        const rows = [rStart, rStart + 1, rStart + 2];
        const cols = [cStart, cStart + 1, cStart + 2, cStart + 3];
        const hr = rng.int(0, 2);
        const hc = rng.int(0, 3);
        const ans = rows[hr] + cols[hc];
        return {
          fp: 'u22_6_at1_' + rStart + '_' + cStart + '_' + hr + '_' + hc,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l4',
          sourceTag: '교과서 138쪽 · 덧셈표 빈칸',
          prompt: '덧셈표의 규칙을 보고 <b>★</b>에 알맞은 수를 구해 보세요.',
          visual: { type: 'add-mul-table', op: '+', rows: rows, cols: cols, hideList: [{ r: hr, c: hc, mark: '★' }] },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '덧셈표는 오른쪽·아래로 1씩 커지고, 왼쪽 수와 위쪽 수를 더한 값이에요.',
            rows[hr] + ' + ' + cols[hc] + ' = ' + ans + '이에요.'
          ],
          explanation: '덧셈표에서 ' + rows[hr] + ' + ' + cols[hc] + ' = ' + ans + '입니다.',
          parentTip: '덧셈표에서 오른쪽으로 +1, 아래로 +1 되는 규칙을 덧셈 결과와 함께 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_6_lv1_mul_table_cell',
      lessonIds: ['2-2-u6-l5', '2-2-u6-l7'],
      level: 1,
      family: 'f_mul_tbl',
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const rStart = rng.int(2, 6);
        const cStart = rng.int(2, 6);
        const rows = [rStart, rStart + 1, rStart + 2];
        const cols = [cStart, cStart + 1, cStart + 2, cStart + 3];
        const hr = rng.int(0, 2);
        const hc = rng.int(0, 3);
        const ans = rows[hr] * cols[hc];
        return {
          fp: 'u22_6_mt1_' + rStart + '_' + cStart + '_' + hr + '_' + hc,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l5',
          sourceTag: '교과서 140쪽 · 곱셈표 빈칸',
          prompt: '곱셈표의 규칙을 보고 <b>★</b>에 알맞은 수를 구해 보세요.',
          visual: { type: 'add-mul-table', op: '×', rows: rows, cols: cols, hideList: [{ r: hr, c: hc, mark: '★' }] },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            rows[hr] + '단 가로줄은 오른쪽으로 갈 때마다 ' + rows[hr] + '씩 커져요.',
            rows[hr] + ' × ' + cols[hc] + ' = ' + ans + '이에요.'
          ],
          explanation: rows[hr] + ' × ' + cols[hc] + ' = ' + ans + '입니다.',
          parentTip: '곱셈표에서 가로줄은 그 단의 수만큼씩 커진다는 규칙을 꼭 짚어 주세요.'
        };
      }
    },
    {
      id: 'u22_6_lv1_life_skip',
      lessonIds: ['2-2-u6-l6', '2-2-u6-l7'],
      level: 1,
      family: 'f_life_skip',
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const start = rng.int(2, 25);
        const step = rng.pick([2, 3, 4, 5, 6, 10]);
        const nums = [0, 1, 2, 3, 4].map(function (i) { return start + i * step; });
        const blankIdx = rng.pick([3, 4]);
        const ans = nums[blankIdx];
        return {
          fp: 'u22_6_lskip_' + start + '_' + step + '_' + blankIdx,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l6',
          sourceTag: '교과서 개념 · 자리 번호 규칙',
          prompt: '자리 번호의 규칙을 찾아 <b>□</b> 안에 알맞은 수를 구해 보세요.',
          visual: {
            type: 'skip-train',
            items: nums.map(function (n, i) { return i === blankIdx ? { val: '□', blank: true } : { val: String(n) }; })
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            nums[1] + ' − ' + nums[0] + ' = ' + step + '이므로 ' + step + '씩 커지는 규칙이에요.',
            nums[blankIdx - 1] + ' + ' + step + ' = ' + ans + '이에요.'
          ],
          explanation: step + '씩 커지는 규칙이므로 ' + nums[blankIdx - 1] + ' + ' + step + ' = ' + ans + '입니다.',
          parentTip: '이웃한 두 수의 차이를 화살표 위에 +숫자로 써 보면 규칙이 바로 보입니다.'
        };
      }
    },
    {
      id: 'u22_6_lv1_hundred_chart_down',
      lessonIds: ['2-2-u6-l6'],
      level: 1,
      family: 'f_life_grid',
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const base = rng.int(12, 56);
        const dir = rng.pick(['down', 'diag']);
        const ans = dir === 'down' ? base + 10 : base + 11;
        const grid = [
          [base, base + 1],
          [dir === 'down' ? '★' : base + 10, dir === 'diag' ? '★' : base + 11]
        ];
        return {
          fp: 'u22_6_100c_' + base + '_' + dir,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l6',
          sourceTag: '익힘 94쪽 원형 · 신발장 번호표',
          prompt: '한 줄에 10칸씩 놓인 신발장 번호표의 일부분입니다. 규칙을 찾아 <b>★</b>에 알맞은 번호를 구해 보세요.',
          visual: { type: 'skip-grid-2d', hintRow: '오른쪽 +1', hintCol: '아래쪽 +10', grid: grid },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '한 줄에 10칸씩이므로 오른쪽으로 1씩, 아래로 10씩 커져요.',
            '따라서 ★ = ' + ans + '이에요.'
          ],
          explanation: '오른쪽 +1, 아래 +10 규칙에 따라 ★ = ' + ans + '입니다.',
          parentTip: '익힘 94쪽 2번(신발장 번호표)과 1~100 수 배열표 규칙은 같습니다.'
        };
      }
    },

    /* ======================== LV.2 핵심 유형 (18종) ======================== */
    {
      id: 'u22_6_lv2_pattern_count_in_strip',
      lessonIds: ['2-2-u6-l1', '2-2-u6-l7'],
      level: 2,
      family: 'f_pat_count',
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const picked = rng.shuffle(SHAPES).slice(0, 3);
        const target = picked[0];
        const repeats = rng.int(3, 5);
        const total = repeats * 3;
        const items = [];
        for (let i = 0; i < 6; i++) items.push(picked[i % 3]);
        return {
          fp: 'u22_6_pcnt_' + target.shape + '_' + repeats,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l1',
          sourceTag: '익힘 핵심유형 · 전체 속 모양 개수',
          prompt: '그림과 같은 규칙으로 모양을 모두 <b>' + total + '개</b> 늘어놓았습니다. 이 중에 <b>' + target.name + '</b> 모양은 모두 몇 개 들어 있나요?',
          visual: { type: 'pattern-strip', items: items },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(repeats),
          answerDisplay: repeats + '개',
          hints: [
            '3개씩 한 묶음이므로 3 × ' + repeats + ' = ' + total + ' → 모두 ' + repeats + '묶음이에요.',
            '한 묶음마다 ' + target.name + ' 모양이 1개씩 있으므로 모두 ' + repeats + '개예요.'
          ],
          explanation: '3개씩 ' + repeats + '묶음(3 × ' + repeats + ' = ' + total + ')이므로 ' + target.name + ' 모양은 모두 ' + repeats + '개입니다.',
          parentTip: '나눗셈 대신 ‘3개씩 몇 묶음이면 ' + total + '개가 될까?(3단 곱셈구구)’로 생각하게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_6_lv2_pattern_grid_2d',
      lessonIds: ['2-2-u6-l2', '2-2-u6-l7'],
      level: 2,
      family: 'f_grid_2d',
      layoutWidth: 'half',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const unit = rng.shuffle(SHAPES).slice(0, 3);
        const extraChoice = SHAPES.find(function (s) { return unit.indexOf(s) === -1; });
        const br = rng.int(1, 2);
        const bc = rng.int(1, 3);
        const grid = [];
        for (let r = 0; r < 3; r++) {
          const row = [];
          for (let c = 0; c < 4; c++) {
            if (r === br && c === bc) row.push({ blank: true, mark: '★' });
            else row.push(unit[(r + c) % 3]);
          }
          grid.push(row);
        }
        const ansObj = unit[(br + bc) % 3];
        return {
          fp: 'u22_6_pg2d_' + unit.map(function (u) { return u.shape; }).join('-') + '_' + br + '_' + bc,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l2',
          sourceTag: '익힘 핵심유형 · 2차원 밀림 무늬',
          prompt: '타일 무늬판의 규칙을 찾아 <b>★</b> 칸에 알맞은 모양을 고르세요.',
          visual: { type: 'pattern-grid', grid: grid },
          inputType: 'choice',
          choices: uniqueChoices(rng, ansObj.name, unit.map(function (u) { return u.name; }).concat([extraChoice.name])),
          answer: ansObj.name,
          answerDisplay: ansObj.name,
          hints: [
            '대각선(↙) 방향을 보면 똑같은 모양이 나란히 놓여 있어요!',
            '★ 칸에 들어갈 모양은 ' + ansObj.name + '이에요.'
          ],
          explanation: '가로·세로로 한 칸씩 밀리며 반복되므로 ★은 ' + ansObj.name + ' 모양입니다.',
          parentTip: '2차원 무늬판에서는 가로줄 규칙과 대각선(↙) 규칙 두 가지로 교차 확인하면 정확합니다.'
        };
      }
    },
    {
      id: 'u22_6_lv2_pattern_grid_2x2_tile',
      lessonIds: ['2-2-u6-l2'],
      level: 2,
      family: 'f_grid_2x2',
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const picked = rng.shuffle(SHAPES).slice(0, 4);
        const A = picked[0], B = picked[1], C = picked[2], D = picked[3];
        const br = rng.int(1, 2), bc = rng.int(2, 3);
        const base2x2 = [[A, B], [C, D]];
        const grid = [];
        for (let r = 0; r < 3; r++) {
          const row = [];
          for (let c = 0; c < 4; c++) {
            if (r === br && c === bc) row.push({ blank: true, mark: '?' });
            else row.push(base2x2[r % 2][c % 2]);
          }
          grid.push(row);
        }
        const ansObj = base2x2[br % 2][bc % 2];
        return {
          fp: 'u22_6_p2x2_' + A.shape + '_' + br + '_' + bc,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l2',
          sourceTag: '익힘 87쪽 원형 · 2×2 포장지 무늬',
          prompt: '포장지 무늬판에서 2줄씩 되풀이되는 규칙을 찾아 <b>?</b>에 알맞은 모양을 고르세요.',
          visual: { type: 'pattern-grid', grid: grid },
          inputType: 'choice',
          choices: uniqueChoices(rng, ansObj.name, [A.name, B.name, C.name, D.name]),
          answer: ansObj.name,
          answerDisplay: ansObj.name,
          hints: [
            '첫째 줄은 (' + A.name + ', ' + B.name + '), 둘째 줄은 (' + C.name + ', ' + D.name + ')가 반복되고 셋째 줄은 첫째 줄과 같아요.'
          ],
          explanation: '각 가로줄에서 2개씩, 세로로도 2줄씩 반복되므로 ?는 ' + ansObj.name + ' 모양입니다.',
          parentTip: '익힘 87쪽 포장지 무늬 원형입니다. 2×2 큰 타일이 반복된다고 보면 쉽습니다.'
        };
      }
    },
    {
      id: 'u22_6_lv2_spiral_mobile_next',
      lessonIds: ['2-2-u6-l2', '2-2-u6-l7'],
      level: 2,
      family: 'f_spiral',
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const picked = rng.shuffle(SHAPES).slice(0, 4);
        const unitLen = rng.pick([3, 4]);
        const unit = picked.slice(0, unitLen);
        const total = 9;
        const blankIdx = rng.pick([6, 7, 8]);
        const items = [];
        for (let i = 0; i < total; i++) {
          items.push(i === blankIdx ? { blank: true, mark: '?' } : unit[i % unitLen]);
        }
        const ansObj = unit[blankIdx % unitLen];
        return {
          fp: 'u22_6_spir_' + unitLen + '_' + blankIdx + '_' + unit[0].shape,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l2',
          sourceTag: '교과서 135쪽 원형 · 회오리 모빌 무늬',
          prompt: '바깥쪽 ‘시작 ▶’부터 안쪽으로 회오리 길을 따라 모양을 붙인 모빌입니다. <b>?</b>에 알맞은 모양을 고르세요.',
          visual: {
            type: 'pattern-bracelet-spiral',
            mode: 'spiral',
            title: '회오리 모빌 무늬 규칙',
            items: items
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ansObj.name, picked.map(function (p) { return p.name; })),
          answer: ansObj.name,
          answerDisplay: ansObj.name,
          hints: [
            '‘시작 ▶’부터 회오리 선을 따라 ' + unitLen + '개씩(' + unit.map(function (u) { return u.name; }).join(' → ') + ') 반복돼요.'
          ],
          explanation: '회오리 선을 따라 ' + unitLen + '개씩 반복되므로 ? 자리는 ' + ansObj.name + '입니다.',
          parentTip: '교과서 135쪽 3번(회오리 모빌 규칙) 원형입니다. 구부러진 길에서도 순서를 놓치지 않게 따라가 보세요.'
        };
      }
    },
    {
      id: 'u22_6_lv2_blocks_stair',
      lessonIds: ['2-2-u6-l3', '2-2-u6-l7'],
      level: 2,
      family: 'f_blocks_stair',
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const mode = rng.pick(['stair', 'Lshape']);
        if (mode === 'stair') {
          const steps = [
            { label: '첫째 (1개)', blocks: makeStairBlocks(1) },
            { label: '둘째 (3개)', blocks: makeStairBlocks(2) },
            { label: '셋째 (6개)', blocks: makeStairBlocks(3) }
          ];
          return {
            fp: 'u22_6_bstair_4',
            lessonId: (ctx && ctx.lessonId) || '2-2-u6-l3',
            sourceTag: '익힘 핵심유형 · 계단 모양 쌓기',
            prompt: '계단 모양으로 쌓기나무를 쌓았습니다. 규칙에 따라 <b>넷째</b> 모양을 쌓으려면 쌓기나무가 모두 몇 개 필요한가요?',
            visual: { type: 'block-steps', steps: steps },
            inputType: 'keypad',
            answerUnit: '개',
            answer: '10',
            answerDisplay: '10개',
            hints: [
              '1개 → (+2) 3개 → (+3) 6개처럼 늘어나는 개수가 1씩 커져요!',
              '넷째는 6 + 4 = 10개예요.'
            ],
            explanation: '1 → (+2) 3 → (+3) 6 → (+4) 10이므로 넷째 모양에는 10개가 필요합니다.',
            parentTip: '계단 모양은 매번 바닥에 2개, 3개, 4개씩 추가되는 규칙으로 이해하면 쉽습니다.'
          };
        }
        const steps = [
          { label: '첫째 (1개)', blocks: makeLBlocks(1) },
          { label: '둘째 (3개)', blocks: makeLBlocks(2) },
          { label: '셋째 (5개)', blocks: makeLBlocks(3) },
          { label: '넷째 (7개)', blocks: makeLBlocks(4) }
        ];
        return {
          fp: 'u22_6_bL_5',
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l3',
          sourceTag: '익힘 핵심유형 · ㄴ자 모양 쌓기',
          prompt: 'ㄴ자 모양으로 쌓기나무를 쌓았습니다. 규칙에 따라 <b>다섯째</b> 모양을 만들려면 쌓기나무가 모두 몇 개 필요한가요?',
          visual: { type: 'block-steps', steps: steps },
          inputType: 'keypad',
          answerUnit: '개',
          answer: '9',
          answerDisplay: '9개',
          hints: [
            '오른쪽으로 1개, 위쪽으로 1개씩 늘어나서 매번 2개씩 커져요!',
            '7 + 2 = 9개예요.'
          ],
          explanation: '단계마다 2개씩 늘어나므로 다섯째는 7 + 2 = 9개입니다.',
          parentTip: '가로 1개 + 세로 1개 = 매 단계 +2개씩 늘어나는 시각적 변화를 함께 세어 보세요.'
        };
      }
    },
    {
      id: 'u22_6_lv2_blocks_top_grow',
      lessonIds: ['2-2-u6-l3'],
      level: 2,
      family: 'f_blocks_grow',
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const base = rng.pick([3, 4]);
        const addEach = rng.pick([1, 2]);
        const c1 = base + addEach;
        const c2 = c1 + addEach;
        const c3 = c2 + addEach;
        const c4 = c3 + addEach;
        function makeTopStep(stepNo) {
          const blks = [];
          for (let c = 0; c < base; c++) blks.push([c, 0]);
          for (let r = 1; r <= stepNo * addEach; r++) blks.push([0, r]);
          return blks;
        }
        return {
          fp: 'u22_6_btop_' + base + '_' + addEach,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l3',
          sourceTag: '익힘 89쪽 원형 · 위쪽 추가 쌓기',
          prompt: '그림과 같은 규칙으로 쌓기나무를 쌓을 때, <b>넷째</b> 모양의 쌓기나무는 모두 몇 개인가요?',
          visual: {
            type: 'block-steps',
            fullWidth: true,
            steps: [
              { label: '첫째', blocks: makeTopStep(1) },
              { label: '둘째', blocks: makeTopStep(2) },
              { label: '셋째', blocks: makeTopStep(3) }
            ]
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(c4),
          answerDisplay: c4 + '개',
          hints: [
            '단계마다 맨 왼쪽 위에 ' + addEach + '개씩 늘어나요: ' + c1 + ' → ' + c2 + ' → ' + c3,
            c3 + ' + ' + addEach + ' = ' + c4 + '개예요.'
          ],
          explanation: addEach + '개씩 늘어나므로 넷째 모양은 ' + c3 + ' + ' + addEach + ' = ' + c4 + '개입니다.',
          parentTip: '익힘 89쪽 4번 원형입니다.'
        };
      }
    },
    {
      id: 'u22_6_lv2_add_table_diag',
      lessonIds: ['2-2-u6-l4', '2-2-u6-l7'],
      level: 2,
      family: 'f_add_diag',
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const r0 = rng.int(1, 5), c0 = rng.int(1, 5);
        const rows = [r0, r0 + 1, r0 + 2, r0 + 3];
        const cols = [c0, c0 + 1, c0 + 2, c0 + 3];
        const isSe = rng.bool();
        if (isSe) {
          const ans = rows[3] + cols[3];
          return {
            fp: 'u22_6_atd_se_' + r0 + '_' + c0,
            lessonId: (ctx && ctx.lessonId) || '2-2-u6-l4',
            sourceTag: '교과서 138쪽 원형 · 덧셈표 ↘ 대각선',
            prompt: '색칠된 <b>오른쪽 아래(↘) 대각선</b>의 규칙을 찾아 <b>★</b>에 알맞은 수를 구해 보세요.',
            visual: {
              type: 'rule-table-custom',
              op: '+',
              rows: rows,
              cols: cols,
              highlightCells: [
                { r: 0, c: 0, color: '#FEF08A' },
                { r: 1, c: 1, color: '#FEF08A' },
                { r: 2, c: 2, color: '#FEF08A' }
              ],
              hideList: [{ r: 3, c: 3, mark: '★' }]
            },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: String(ans),
            hints: [
              '노란 대각선(↘)은 2씩 커져요! ' + (rows[2] + cols[2]) + ' + 2 = ' + ans + '이에요.'
            ],
            explanation: '덧셈표의 ↘ 대각선은 2씩 커지므로 ★ = ' + (rows[2] + cols[2]) + ' + 2 = ' + ans + '입니다.',
            parentTip: '교과서 138쪽 색칠된 대각선 규칙 원형입니다.'
          };
        }
        const ans = rows[3] + cols[0];
        return {
          fp: 'u22_6_atd_sw_' + r0 + '_' + c0,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l4',
          sourceTag: '교과서 138쪽 원형 · 덧셈표 ↙ 대각선',
          prompt: '색칠된 <b>왼쪽 아래(↙) 대각선</b>의 규칙을 찾아 <b>★</b>에 알맞은 수를 구해 보세요.',
          visual: {
            type: 'rule-table-custom',
            op: '+',
            rows: rows,
            cols: cols,
            highlightCells: [
              { r: 0, c: 3, color: '#BFDBFE' },
              { r: 1, c: 2, color: '#BFDBFE' },
              { r: 2, c: 1, color: '#BFDBFE' }
            ],
            hideList: [{ r: 3, c: 0, mark: '★' }]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['파란 대각선(↙)은 왼쪽으로 −1, 아래로 +1이라 합이 모두 ' + ko.w(ans, '으로/로') + ' 같아요!'],
          explanation: '덧셈표의 ↙ 대각선은 합이 항상 같으므로 ★ = ' + ans + '입니다.',
          parentTip: '교과서 138쪽 ↙ 대각선(같은 합) 규칙 원형입니다.'
        };
      }
    },
    {
      id: 'u22_6_lv2_odd_add_table',
      lessonIds: ['2-2-u6-l4'],
      level: 2,
      family: 'f_add_odd',
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const rows = [1, 3, 5, 7];
        const cols = [1, 3, 5, 7];
        const hr = rng.int(1, 3);
        const hc = rng.int(1, 3);
        const ans = rows[hr] + cols[hc];
        return {
          fp: 'u22_6_oddat_' + hr + '_' + hc,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l4',
          sourceTag: '교과서 139쪽·익힘 91쪽 · 홀수 덧셈표',
          prompt: '홀수(1, 3, 5, 7)로 만든 덧셈표입니다. 규칙을 찾아 <b>★</b>에 알맞은 수를 구해 보세요.',
          visual: { type: 'add-mul-table', op: '+', rows: rows, cols: cols, hideList: [{ r: hr, c: hc, mark: '★' }] },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '가로와 세로가 2씩 커지므로 표 안의 수도 오른쪽·아래로 2씩 커져요.',
            rows[hr] + ' + ' + cols[hc] + ' = ' + ans + '이에요.'
          ],
          explanation: '홀수 덧셈표에서 ' + rows[hr] + ' + ' + cols[hc] + ' = ' + ans + '입니다.',
          parentTip: '교과서 139쪽 2번·익힘 91쪽 2번(홀수 덧셈표) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_6_lv2_add_table_2blanks_slot',
      lessonIds: ['2-2-u6-l4', '2-2-u6-l7'],
      level: 2,
      family: 'f_add_tbl',
      layoutWidth: 'half',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const kind = rng.pick(['norm', 'odd', 'even']);
        let rows, cols, label;
        if (kind === 'odd') {
          rows = [1, 3, 5, 7]; cols = [1, 3, 5, 7]; label = '홀수 덧셈표';
        } else if (kind === 'even') {
          rows = [2, 4, 6, 8]; cols = [2, 4, 6, 8]; label = '짝수 덧셈표';
        } else {
          const r0 = rng.int(1, 5), c0 = rng.int(1, 5);
          rows = [r0, r0 + 1, r0 + 2, r0 + 3];
          cols = [c0, c0 + 1, c0 + 2, c0 + 3];
          label = '덧셈표';
        }
        const vA = rows[1] + cols[2];
        const vB = rows[3] + cols[1];
        return {
          fp: 'u22_6_at2s_' + kind + '_' + rows[0] + '_' + cols[0],
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l4',
          sourceTag: '교과서 138쪽 원형 · 덧셈표 두 빈칸',
          prompt: label + '의 규칙을 찾아 <b>㉠</b>과 <b>㉡</b>에 알맞은 수를 차례로 써넣으세요.',
          visual: {
            type: 'add-mul-table',
            op: '+',
            rows: rows,
            cols: cols,
            hideList: [{ r: 1, c: 2, mark: '㉠' }, { r: 3, c: 1, mark: '㉡' }]
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠', maxLen: 2 },
            { id: 'b', label: '㉡', maxLen: 2 }
          ],
          answer: [String(vA), String(vB)],
          answerDisplay: '㉠=' + vA + ', ㉡=' + vB,
          hints: ['㉠ = ' + rows[1] + ' + ' + cols[2] + ' = ' + vA + ', ㉡ = ' + rows[3] + ' + ' + cols[1] + ' = ' + vB],
          explanation: '㉠ = ' + vA + ', ㉡ = ' + vB + '입니다.',
          parentTip: '일반·홀수·짝수 덧셈표에서 두 빈칸을 규칙과 덧셈으로 함께 검산해 보세요.'
        };
      }
    },
    {
      id: 'u22_6_lv2_mul_table_rule',
      lessonIds: ['2-2-u6-l5', '2-2-u6-l7'],
      level: 2,
      family: 'f_mul_rule',
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const dan = rng.int(3, 9);
        const startC = rng.int(2, 5);
        const vals = [0, 1, 2, 3].map(function (i) { return dan * (startC + i); });
        const hideIdx = rng.pick([2, 3]);
        const ans = vals[hideIdx];
        return {
          fp: 'u22_6_mtr_' + dan + '_' + startC + '_' + hideIdx,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l5',
          sourceTag: '익힘 핵심유형 · 곱셈표 한 줄 규칙',
          prompt: '곱셈표의 어느 한 줄에서 이어진 수들입니다. 규칙을 찾아 <b>□</b> 안에 알맞은 수를 구해 보세요.',
          visual: {
            type: 'skip-train',
            items: vals.map(function (v, i) { return i === hideIdx ? { val: '□', blank: true } : { val: String(v) }; })
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            vals[1] + ' − ' + vals[0] + ' = ' + dan + '이므로 ' + dan + '씩 커지는 ' + dan + '단 줄이에요.',
            vals[hideIdx - 1] + ' + ' + dan + ' = ' + ans + '이에요.'
          ],
          explanation: dan + '씩 커지는 ' + dan + '단 줄이므로 ' + vals[hideIdx - 1] + ' + ' + dan + ' = ' + ans + '입니다.',
          parentTip: '곱셈표 줄의 규칙을 찾을 때는 이웃한 두 수의 차로 몇 단인지 먼저 찾게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_6_lv2_even_mul_table',
      lessonIds: ['2-2-u6-l5'],
      level: 2,
      family: 'f_mul_even',
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const useOdd = rng.bool();
        const rows = useOdd ? [1, 3, 5, 7] : [2, 4, 6, 8];
        const cols = useOdd ? [1, 3, 5, 7] : [2, 4, 6, 8];
        const hr = rng.int(1, 3);
        const hc = rng.int(1, 3);
        const ans = rows[hr] * cols[hc];
        return {
          fp: 'u22_6_evmt_' + (useOdd ? 'o_' : 'e_') + hr + '_' + hc,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l5',
          sourceTag: '교과서 141쪽·익힘 93쪽 · 홀·짝 곱셈표',
          prompt: (useOdd ? '홀수(1, 3, 5, 7)' : '짝수(2, 4, 6, 8)') + '로 만든 곱셈표입니다. 규칙을 찾아 <b>★</b>에 알맞은 수를 구해 보세요.',
          visual: { type: 'add-mul-table', op: '×', rows: rows, cols: cols, hideList: [{ r: hr, c: hc, mark: '★' }] },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '가로로 한 칸 갈 때마다 ' + (rows[hr] * 2) + '씩 커져요!',
            rows[hr] + ' × ' + cols[hc] + ' = ' + ans + '이에요.'
          ],
          explanation: rows[hr] + ' × ' + cols[hc] + ' = ' + ans + '입니다.',
          parentTip: '교과서 141쪽 2번·익힘 93쪽 2번(홀수·짝수 곱셈표) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_6_lv2_mul_table_2blanks_slot',
      lessonIds: ['2-2-u6-l5', '2-2-u6-l7'],
      level: 2,
      family: 'f_mul_tbl',
      layoutWidth: 'half',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const kind = rng.pick(['norm', 'odd', 'even']);
        let rows, cols, label;
        if (kind === 'odd') {
          rows = [1, 3, 5, 7]; cols = [1, 3, 5, 7]; label = '홀수 곱셈표';
        } else if (kind === 'even') {
          rows = [2, 4, 6, 8]; cols = [2, 4, 6, 8]; label = '짝수 곱셈표';
        } else {
          const r0 = rng.int(2, 5), c0 = rng.int(2, 5);
          rows = [r0, r0 + 1, r0 + 2, r0 + 3];
          cols = [c0, c0 + 1, c0 + 2, c0 + 3];
          label = '곱셈표';
        }
        const vA = rows[1] * cols[3];
        const vB = rows[2] * cols[2];
        return {
          fp: 'u22_6_mt2s_' + kind + '_' + rows[0] + '_' + cols[0],
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l5',
          sourceTag: '교과서 140쪽 원형 · 곱셈표 두 빈칸',
          prompt: label + '의 규칙을 찾아 <b>㉠</b>과 <b>㉡</b>에 알맞은 수를 차례로 써넣으세요.',
          visual: {
            type: 'add-mul-table',
            op: '×',
            rows: rows,
            cols: cols,
            hideList: [{ r: 1, c: 3, mark: '㉠' }, { r: 2, c: 2, mark: '㉡' }]
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠', maxLen: 2 },
            { id: 'b', label: '㉡', maxLen: 2 }
          ],
          answer: [String(vA), String(vB)],
          answerDisplay: '㉠=' + vA + ', ㉡=' + vB,
          hints: ['㉠ = ' + rows[1] + ' × ' + cols[3] + ' = ' + vA + ', ㉡ = ' + rows[2] + ' × ' + cols[2] + ' = ' + vB],
          explanation: '㉠ = ' + vA + ', ㉡ = ' + vB + '입니다.',
          parentTip: '곱셈표에서 각 가로줄은 그 단만큼씩 커진다는 규칙으로 빈칸 2개를 검산해 보세요.'
        };
      }
    },
    {
      id: 'u22_6_lv2_mul_table_explain_rule',
      lessonIds: ['2-2-u6-l5'],
      level: 2,
      family: 'f_mul_rule',
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const r0 = rng.int(2, 5), c0 = rng.int(2, 5);
        const rows = [r0, r0 + 1, r0 + 2, r0 + 3];
        const cols = [c0, c0 + 1, c0 + 2, c0 + 3];
        const pickR = rng.int(0, 3);
        const dan = rows[pickR];
        const ans = dan + '단 가로줄은 오른쪽으로 갈 때마다 ' + dan + '씩 커진다';
        return {
          fp: 'u22_6_mtexp_' + r0 + '_' + c0 + '_' + dan,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l5',
          sourceTag: '익힘 원형 · 곱셈표 규칙 설명',
          prompt: '곱셈표를 보고 규칙을 <b>바르게 설명한 것</b>을 고르세요.',
          visual: { type: 'add-mul-table', op: '×', rows: rows, cols: cols, hideList: [] },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            dan + '단 가로줄은 오른쪽으로 갈 때마다 1씩 커진다',
            dan + '단 가로줄은 오른쪽으로 갈 때마다 ' + (dan + 2) + '씩 커진다',
            '곱셈표의 모든 가로줄은 똑같은 수씩 커진다'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            dan + '단 가로줄에서 이웃한 두 수의 차이를 구하면 ' + dan + '이에요.'
          ],
          explanation: '곱셈표의 ' + dan + '단 가로줄은 오른쪽으로 한 칸 갈 때마다 ' + dan + '씩 커집니다.',
          parentTip: '곱셈표의 규칙을 말로 설명하는 활동은 곱셈구구 원리 이해에 큰 도움이 됩니다.'
        };
      }
    },
    {
      id: 'u22_6_lv2_cal_pattern',
      lessonIds: ['2-2-u6-l6'],
      level: 2,
      family: 'f_cal_rule',
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const base = rng.int(3, 14);
        const dir = rng.pick(['se', 'sw']);
        const ans = dir === 'se' ? base + 8 : base + 6;
        const grid = [
          [base, base + 1],
          [dir === 'sw' ? '★' : base + 7, dir === 'se' ? '★' : base + 8]
        ];
        if (dir === 'sw') {
          grid[0] = [base - 1, base];
          grid[1] = ['★', base + 7];
        }
        return {
          fp: 'u22_6_calp_' + base + '_' + dir,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l6',
          sourceTag: '교과서 143쪽 원형 · 달력 대각선 규칙',
          prompt: '달력의 일부분입니다. 달력 날짜의 규칙을 찾아 <b>★</b>에 알맞은 날짜를 구해 보세요.',
          visual: { type: 'skip-grid-2d', hintRow: '오른쪽 +1일', hintCol: '아래쪽 +7일', grid: grid },
          inputType: 'keypad',
          answerUnit: '일',
          answer: String(ans),
          answerDisplay: ans + '일',
          hints: [
            '달력은 오른쪽으로 +1, 아래쪽으로 +7씩 커져요.',
            dir === 'se' ? (base + ' + 8 = ' + ans + '일이에요.') : (base + ' + 6 = ' + ans + '일이에요.')
          ],
          explanation: '달력의 가로 +1, 세로 +7 규칙에 따라 ★ = ' + ans + '일입니다.',
          parentTip: '달력은 1주일이 7일이므로 세로 +7, ↘ 대각선 +8, ↙ 대각선 +6 규칙이 성립합니다.'
        };
      }
    },
    {
      id: 'u22_6_lv2_theater_seat_locate',
      lessonIds: ['2-2-u6-l6', '2-2-u6-l7'],
      level: 2,
      family: 'f_seat_rule',
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const perRow = rng.pick([4, 5]);
        const rowNum = rng.int(3, 5);
        const colNum = rng.int(1, perRow);
        const seatNo = (rowNum - 1) * perRow + colNum;
        const ans = rowNum + '번째 줄, 왼쪽에서 ' + colNum + '번째 자리';
        const r1 = [], r2 = [];
        for (let k = 1; k <= perRow; k++) { r1.push(k); r2.push(perRow + k); }
        return {
          fp: 'u22_6_tloc_' + perRow + '_' + seatNo,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l6',
          sourceTag: '익힘 95쪽 원형 · 공연장 자리 찾기',
          prompt: '공연장 의자가 한 줄에 <b>' + perRow + '개씩</b> 1번부터 차례대로 놓여 있습니다. 의자 번호가 <b>' + seatNo + '번</b>인 자리는 어디일까요?',
          visual: { type: 'skip-grid-2d', hintRow: '오른쪽 +1', hintCol: '아래줄 +' + perRow, grid: [r1, r2] },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            (rowNum - 1) + '번째 줄, 왼쪽에서 ' + colNum + '번째 자리',
            rowNum + '번째 줄, 왼쪽에서 ' + (colNum === perRow ? colNum - 1 : colNum + 1) + '번째 자리',
            (rowNum + 1) + '번째 줄, 왼쪽에서 ' + colNum + '번째 자리'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            rowNum + '번째 줄은 ' + ((rowNum - 1) * perRow + 1) + '번부터 ' + (rowNum * perRow) + '번까지예요.',
            seatNo + '번은 왼쪽에서 ' + colNum + '번째 자리예요.'
          ],
          explanation: '한 줄에 ' + perRow + '개씩이므로 ' + seatNo + '번은 ' + ans + '입니다.',
          parentTip: '익힘 95쪽 3번(공연장 다 구역 자리 찾아가기) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_6_lv2_locker_elevator_2slots',
      lessonIds: ['2-2-u6-l6'],
      level: 2,
      family: 'f_life_grid',
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const mode = rng.int(0, 1);
        if (mode === 0) {
          const b = rng.int(12, 46);
          const grid = [
            [b, b + 1, b + 2],
            [b + 10, '㉠', b + 12],
            [b + 20, b + 21, '㉡']
          ];
          const vA = b + 11, vB = b + 22;
          return {
            fp: 'u22_6_lck2s_' + b,
            lessonId: (ctx && ctx.lessonId) || '2-2-u6-l6',
            sourceTag: '익힘 94쪽 원형 · 신발장 두 빈칸',
            prompt: '한 줄에 10칸씩 놓인 신발장 번호표의 일부분입니다. <b>㉠</b>과 <b>㉡</b>에 알맞은 번호를 차례로 써넣으세요.',
            visual: { type: 'skip-grid-2d', hintRow: '오른쪽 +1', hintCol: '아래쪽 +10', grid: grid },
            inputType: 'multi-slot',
            slots: [{ id: 'a', label: '㉠', maxLen: 2 }, { id: 'b', label: '㉡', maxLen: 2 }],
            answer: [String(vA), String(vB)],
            answerDisplay: '㉠=' + vA + ', ㉡=' + vB,
            hints: ['㉠ = ' + (b + 1) + ' + 10 = ' + vA + ', ㉡ = ' + (b + 21) + ' + 1 = ' + vB],
            explanation: '오른쪽 +1, 아래쪽 +10 규칙이므로 ㉠ = ' + vA + ', ㉡ = ' + vB + '입니다.',
            parentTip: '신발장 번호표에서 가로·세로 규칙을 동시에 적용해 두 빈칸을 채워 보세요.'
          };
        }
        const topStart = rng.pick([5, 7, 9, 11]);
        const grid = [
          [topStart, '㉠'],
          [topStart - 2, topStart - 1],
          ['㉡', topStart - 3]
        ];
        const vA = topStart + 1, vB = topStart - 4;
        return {
          fp: 'u22_6_elv2s_' + topStart,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l6',
          sourceTag: '교과서 143쪽·익힘 94쪽 · 승강기 단추',
          prompt: '승강기 층수 단추의 배열 규칙을 찾아 <b>㉠</b>과 <b>㉡</b>에 알맞은 층수를 차례로 써넣으세요.',
          visual: { type: 'skip-grid-2d', hintRow: '오른쪽 +1', hintCol: '아래쪽 −2', grid: grid },
          inputType: 'multi-slot',
          slots: [{ id: 'a', label: '㉠', maxLen: 2 }, { id: 'b', label: '㉡', maxLen: 2 }],
          answer: [String(vA), String(vB)],
          answerDisplay: '㉠=' + vA + ', ㉡=' + vB,
          hints: ['오른쪽으로 +1, 아래쪽으로 −2 규칙이에요: ㉠ = ' + vA + ', ㉡ = ' + vB],
          explanation: '㉠ = ' + vA + ', ㉡ = ' + vB + '입니다.',
          parentTip: '승강기 단추처럼 아래로 갈수록 작아지는 생활 속 배열 규칙도 익혀 주세요.'
        };
      }
    },
    {
      id: 'u22_6_lv2_cal_weekday_2slots',
      lessonIds: ['2-2-u6-l6', '2-2-u6-l7'],
      level: 2,
      family: 'f_cal_rule',
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const month = rng.pick([3, 5, 7, 8, 10]);
        const startDow = rng.int(0, 6);
        const d1 = rng.int(2, 6);
        const d2 = d1 + 7;
        const d3 = d1 + 14;
        const d4 = d1 + 21;
        return {
          fp: 'u22_6_cw2s_' + month + '_' + startDow + '_' + d1,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l6',
          sourceTag: '교과서 143쪽 원형 · 찢어진 달력 +7',
          prompt: '아래 부분이 찢어진 ' + month + '월 달력입니다. 표시된 날짜와 <b>같은 요일</b>로 이어지는 <b>셋째 날짜(㉠)</b>와 <b>넷째 날짜(㉡)</b>를 차례로 써넣으세요.',
          visual: {
            type: 'mini-calendar',
            month: month, startDow: startDow, daysInMonth: 14,
            highlights: [{ day: d1, tag: '1째' }, { day: d2, tag: '2째' }]
          },
          inputType: 'multi-slot',
          slots: [{ id: 'a', label: '㉠(일)', maxLen: 2 }, { id: 'b', label: '㉡(일)', maxLen: 2 }],
          answer: [String(d3), String(d4)],
          answerDisplay: '㉠=' + d3 + '일, ㉡=' + d4 + '일',
          hints: ['같은 요일은 7일씩 커지므로 ㉠ = ' + d2 + ' + 7 = ' + d3 + '일, ㉡ = ' + d3 + ' + 7 = ' + d4 + '일이에요.'],
          explanation: '같은 요일은 7씩 커지므로 ㉠ = ' + d3 + '일, ㉡ = ' + d4 + '일입니다.',
          parentTip: '찢어진 달력에서도 +7일 규칙만으로 다음 날짜들을 찾아내는 연습입니다.'
        };
      }
    },
    {
      id: 'u22_6_lv2_bus_timetable_basic',
      lessonIds: ['2-2-u6-l6', '2-2-u6-l7'],
      level: 2,
      family: 'f_bus_time',
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const isWeekday = rng.bool();
        const hr = rng.pick([8, 9, 10]);
        if (isWeekday) {
          const ans = hr + '시 45분';
          return {
            fp: 'u22_6_bus1_wd_' + hr,
            lessonId: (ctx && ctx.lessonId) || '2-2-u6-l6',
            sourceTag: '익힘 95쪽 원형 · 평일 버스 시간표',
            prompt: '서울에서 부산까지 가는 평일 버스 출발 시각표입니다. 규칙을 찾아 <b>?</b>에 알맞은 출발 시각을 고르세요.',
            visual: {
              type: 'skip-train',
              items: [{ val: hr + ':00' }, { val: hr + ':15' }, { val: hr + ':30' }, { val: '?', blank: true }]
            },
            inputType: 'choice',
            choices: uniqueChoices(rng, ans, [hr + '시 40분', hr + '시 50분', (hr + 1) + '시']),
            answer: ans,
            answerDisplay: ans,
            hints: ['0분 → 15분 → 30분으로 15분 간격이므로 30분 + 15분 = ' + ans + '이에요.'],
            explanation: '평일 버스는 15분 간격으로 출발하므로 ' + hr + ':30 다음은 ' + ans + '입니다.',
            parentTip: '익힘 95쪽 4번(평일 15분, 주말 20분 버스 시간표) 원형입니다.'
          };
        }
        const ans = (hr + 1) + '시';
        return {
          fp: 'u22_6_bus1_we_' + hr,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l6',
          sourceTag: '익힘 95쪽 원형 · 주말 버스 시간표',
          prompt: '서울에서 부산까지 가는 주말 버스 출발 시각표입니다. 규칙을 찾아 <b>?</b>에 알맞은 출발 시각을 고르세요.',
          visual: {
            type: 'skip-train',
            items: [{ val: hr + ':00' }, { val: hr + ':20' }, { val: hr + ':40' }, { val: '?', blank: true }]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [hr + '시 50분', hr + '시 55분', (hr + 1) + '시 20분']),
          answer: ans,
          answerDisplay: ans,
          hints: ['20분 간격이므로 40분 + 20분 = 60분(= 1시간) → ' + ans + '예요.'],
          explanation: '주말 버스는 20분 간격으로 출발하므로 ' + hr + ':40 다음은 ' + ans + '입니다.',
          parentTip: '4단원 시각(60분 = 1시간)과 6단원 규칙 찾기를 자연스럽게 연결한 문항입니다.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-2-u6', templates);
})(window);
