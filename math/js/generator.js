/* =========================================================
   js/generator.js · 2-1 교과서·익힘책 기반 10단원 × 8유형 문제 생성기
   ========================================================= */
(function (global) {
  'use strict';
  const SemApp = (global.SemApp = global.SemApp || {});

  function rand(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  const KOR_DIGIT = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
  function numberToKorean(n) {
    if (n === 1000) return '천';
    const h = Math.floor(n / 100);
    const t = Math.floor((n % 100) / 10);
    const o = n % 10;
    let s = '';
    if (h > 0) s += (h === 1 ? '' : KOR_DIGIT[h]) + '백';
    if (t > 0) s += (t === 1 ? '' : KOR_DIGIT[t]) + '십';
    if (o > 0) s += KOR_DIGIT[o];
    return s || '영';
  }

  /* ---------- 단원별 기본 연산 숫자 페어 생성 ---------- */
  function pairU3_1() {
    // 받아올림 있는 (두 자리)+(한 자리)
    const aT = rand(1, 8);
    const aO = rand(3, 9);
    const b = rand(10 - aO, 9);
    return { a: aT * 10 + aO, b: b, op: '+' };
  }

  function pairU3_2(over100) {
    // 받아올림 있는 (두 자리)+(두 자리), 합 100 초과 포함
    if (over100) {
      const aT = rand(4, 8);
      const bT = rand(Math.max(2, 10 - aT), 9);
      const aO = rand(2, 9);
      const bO = rand(1, 9);
      return { a: aT * 10 + aO, b: bT * 10 + bO, op: '+' };
    }
    const aT = rand(1, 6);
    const bT = rand(1, 8 - aT);
    const aO = rand(3, 9);
    const bO = rand(10 - aO, 9);
    return { a: aT * 10 + aO, b: bT * 10 + bO, op: '+' };
  }

  function pairU3_3() {
    // 받아내림 있는 (두 자리)-(한 자리) 또는 (몇십)-(두 자리)
    if (Math.random() < 0.5) {
      const aT = rand(3, 9);
      const bT = rand(1, aT - 1);
      const bO = rand(2, 9);
      return { a: aT * 10, b: bT * 10 + bO, op: '-' };
    }
    const aT = rand(2, 9);
    const aO = rand(0, 7);
    const b = rand(aO + 1, 9);
    return { a: aT * 10 + aO, b: b, op: '-' };
  }

  function pairU3_4() {
    // 받아내림 있는 (두 자리)-(두 자리)
    const aT = rand(3, 9);
    const bT = rand(1, aT - 1);
    const aO = rand(0, 7);
    const bO = rand(aO + 1, 9);
    return { a: aT * 10 + aO, b: bT * 10 + bO, op: '-' };
  }

  /* ---------- 개별 유형 문제 빌더 ---------- */

  function makeHorizontalProblem(unitId, pair) {
    const strategies = SemApp.strategy.buildHorizontalStrategies(pair.a, pair.b, pair.op);
    const ans = pair.op === '+' ? pair.a + pair.b : pair.a - pair.b;
    return {
      unitId: unitId,
      type: 'horizontal-strategy',
      typeLabel: '가로셈 여러 방법',
      prompt: '마음에 드는 풀이 방법을 골라 단계별로 계산해 보세요.',
      a: pair.a, b: pair.b, op: pair.op,
      expr: pair.a + ' ' + pair.op + ' ' + pair.b,
      strategies: strategies,
      answer: ans,
      hint: strategies[0] ? strategies[0].desc : '자릿값을 생각하며 차근차근 계산해 보세요.',
      signature: unitId + '_h_' + pair.a + pair.op + pair.b
    };
  }

  function makeVerticalProblem(unitId, pair) {
    const meta = SemApp.strategy.buildVerticalMeta(pair.a, pair.b, pair.op);
    return {
      unitId: unitId,
      type: 'vertical-calc',
      typeLabel: '세로셈 받아올림·내림',
      prompt: pair.op === '+'
        ? '받아올림이 있으면 작은 칸에 1을 쓰고 세로셈을 완성해 보세요.'
        : '일의 자리에서 뺄 수 없으면 십의 자리에서 받아내림해 세로셈을 완성해 보세요.',
      a: pair.a, b: pair.b, op: pair.op,
      expr: pair.a + ' ' + pair.op + ' ' + pair.b,
      vertical: meta,
      answer: meta.answer,
      hint: pair.op === '+'
        ? '일의 자리(' + meta.aO + '+' + meta.bO + ')부터 계산하고 10이 넘으면 십의 자리로 1 올려요.'
        : '일의 자리가 부족하면 십의 자리에서 1을 빌려와 10을 더해 계산해요.',
      signature: unitId + '_v_' + pair.a + pair.op + pair.b
    };
  }

  // 익힘 p.39, 47 과녁(화살) 합·차 맞히기
  function makeDartProblem(unitId, op) {
    const ko = SemApp.ko;
    const pair = op === '+' ? pairU3_1() : pairU3_3();
    const target = op === '+' ? (pair.a + pair.b) : (pair.a - pair.b);
    const nums = [pair.a, pair.b];
    let guard = 0;
    while (nums.length < 6 && guard < 100) {
      guard++;
      const cand = rand(4, 89);
      if (nums.indexOf(cand) !== -1) continue;
      const clashes = nums.some(function (n) {
        return op === '+' ? (n + cand === target) : (Math.abs(n - cand) === target);
      });
      if (!clashes) nums.push(cand);
    }
    const slices = shuffle(nums);
    return {
      unitId: unitId,
      type: op === '+' ? 'dart-sum' : 'dart-diff',
      typeLabel: '익힘 · 과녁 맞히기',
      prompt: op === '+'
        ? '과녁에서 두 수를 골라 합이 가운데 ' + ko.w(target, '이/가') + ' 되게 하세요.'
        : '과녁에서 두 수를 골라 차가 가운데 ' + ko.w(target, '이/가') + ' 되게 하세요.',
      op: op,
      target: target,
      slices: slices,
      answerPair: [pair.a, pair.b],
      answer: target,
      expr: '과녁 ' + (op === '+' ? '합 ' : '차 ') + target,
      hint: op === '+'
        ? '일의 자리끼리 더했을 때 끝자리가 ' + ko.w(target % 10, '이/가') + ' 되는 두 수를 찾아보세요.'
        : '큰 수에서 작은 수를 뺐을 때 ' + ko.w(target, '이/가') + ' 되는 두 수를 찾아보세요.',
      signature: unitId + '_dart_' + op + '_' + target
    };
  }

  // 익힘 p.39, 47 수 카드 5장 중 2장으로 목표 합/차 만들기
  function makeCardTargetProblem(unitId, op) {
    const ko = SemApp.ko;
    const pair = op === '+' ? pairU3_1() : pairU3_3();
    const target = op === '+' ? (pair.a + pair.b) : (pair.a - pair.b);
    const cards = [pair.a, pair.b];
    let guard = 0;
    while (cards.length < 5 && guard < 80) {
      guard++;
      const c = rand(5, 85);
      if (cards.indexOf(c) === -1) cards.push(c);
    }
    cards.sort(function (x, y) { return x - y; });
    return {
      unitId: unitId,
      type: 'card-target',
      typeLabel: '익힘 · 수 카드 목표 식',
      prompt: '수 카드 중에서 2장을 골라 ' + (op === '+' ? '합이 ' : '차가 ') + ko.w(target, '이/가') + ' 되는 식을 만들어 보세요.',
      op: op,
      target: target,
      cards: cards,
      answerPair: [pair.a, pair.b],
      answer: target,
      expr: '□ ' + op + ' □ = ' + target,
      hint: '카드를 2장 골라 식을 만들어 보세요. (' + pair.a + ' ' + op + ' ' + pair.b + ' = ' + target + ')',
      signature: unitId + '_cardt_' + op + '_' + target
    };
  }

  // 익힘 p.43, 51 연결 피라미드 (연속 합/차)
  function makePyramidProblem(unitId, op) {
    const ko = SemApp.ko;
    if (op === '+') {
      const p1 = pairU3_2(false);
      const mid1 = p1.a + p1.b;
      const side = rand(15, 59);
      const bottom = mid1 + side;
      return {
        unitId: unitId,
        type: 'pyramid',
        typeLabel: '익힘 · 연결 피라미드',
        prompt: '선으로 연결된 두 수의 합을 빈칸에 써넣으세요.',
        op: '+',
        topA: p1.a, topB: p1.b, sideC: side,
        midAnswer: mid1,
        answer: bottom,
        expr: '(' + p1.a + '+' + p1.b + ')+' + side,
        hint: '먼저 위 두 수 ' + p1.a + ' + ' + p1.b + ' = ' + ko.w(mid1, '을/를') + ' 구한 뒤, ' + ko.w(side, '과/와') + ' 더해요.',
        signature: unitId + '_pyr+_' + p1.a + '_' + p1.b + '_' + side
      };
    } else {
      const p1 = pairU3_4();
      const mid1 = p1.a - p1.b;
      const side = mid1 < 35 ? rand(mid1 + 12, 65) : rand(11, mid1 - 5);
      const bottom = Math.abs(mid1 - side);
      return {
        unitId: unitId,
        type: 'pyramid',
        typeLabel: '익힘 · 연결 피라미드',
        prompt: '선으로 연결된 두 수의 차를 빈칸에 써넣으세요.',
        op: '-',
        topA: p1.a, topB: p1.b, sideC: side,
        midAnswer: mid1,
        answer: bottom,
        expr: '|(' + p1.a + '-' + p1.b + ')-' + side + '|',
        hint: '먼저 ' + p1.a + ' - ' + p1.b + ' = ' + ko.w(mid1, '을/를') + ' 구한 뒤, ' + ko.w(side, '과/와') + '의 차를 구해요.',
        signature: unitId + '_pyr-_' + p1.a + '_' + p1.b + '_' + side
      };
    }
  }

  // 익힘 p.43, 51 세로셈 수 카드 추론 (5□ + □9 = 123 / 6□ - □8 = 29)
  function makeVerticalCardsProblem(unitId, op) {
    const ko = SemApp.ko;
    let pair, dTopO, dBotT;
    let guard = 0;
    do {
      guard++;
      pair = op === '+' ? pairU3_2(true) : pairU3_4();
      dTopO = pair.a % 10;
      dBotT = Math.floor(pair.b / 10);
    } while ((dTopO === dBotT || dBotT === 0) && guard < 40);

    let distractor = rand(1, 9);
    while (distractor === dTopO || distractor === dBotT) distractor = (distractor % 9) + 1;
    const cards = shuffle([dTopO, dBotT, distractor]);
    const ans = op === '+' ? pair.a + pair.b : pair.a - pair.b;

    return {
      unitId: unitId,
      type: 'vertical-cards',
      typeLabel: '익힘 · 세로셈 추론',
      prompt: '수 카드 중에서 2장을 골라 계산 결과가 나오도록 완성해 보세요.',
      op: op,
      topT: Math.floor(pair.a / 10),
      botO: pair.b % 10,
      result: ans,
      cards: cards,
      expectedTopO: dTopO,
      expectedBotT: dBotT,
      answer: dTopO + ',' + dBotT,
      expr: Math.floor(pair.a / 10) + '□ ' + op + ' □' + (pair.b % 10) + ' = ' + ans,
      hint: '일의 자리부터 맞춰 보세요. ' + (op === '+'
        ? '□ + ' + (pair.b % 10) + '의 끝자리가 ' + ko.w(ans % 10, '이/가') + ' 되려면 위 빈칸은 ' + ko.w(dTopO, '이에요/예요') + '.'
        : '받아내림을 생각하면 위 일의 자리 빈칸은 ' + ko.w(dTopO, '이에요/예요') + '.'),
      signature: unitId + '_vc_' + op + '_' + pair.a + '_' + pair.b
    };
  }

  // 익힘 p.39, 47 잘못된 계산 찾아 고치기
  function makeFindErrorProblem(unitId, op) {
    const pair = op === '+' ? pairU3_1() : pairU3_3();
    const correctAns = op === '+' ? pair.a + pair.b : pair.a - pair.b;
    let wrongAns, reasonIdx, choices;

    if (op === '+') {
      // 받아올림 1을 빠뜨린 전형적 실수 (예: 86 + 9 = 85)
      wrongAns = Math.floor(pair.a / 10) * 10 + ((pair.a + pair.b) % 10);
      reasonIdx = 0;
      choices = [
        '일의 자리에서 받아올림한 1을 십의 자리에 안 더했어요.',
        '덧셈인데 뺄셈으로 계산했어요.',
        '일의 자리를 거꾸로 뺐어요.'
      ];
    } else {
      // 받아내림 안 하고 큰 숫자에서 작은 숫자를 거꾸로 뺌 (예: 74 - 6 = 72)
      const aT = Math.floor(pair.a / 10);
      const bT = Math.floor(pair.b / 10);
      wrongAns = (aT - bT) * 10 + Math.abs((pair.a % 10) - (pair.b % 10));
      if (wrongAns === correctAns) wrongAns = correctAns + 10;
      reasonIdx = 0;
      choices = [
        '십의 자리에서 받아내림하지 않고 계산했어요.',
        '뺄셈인데 덧셈으로 계산했어요.',
        '일의 자리를 0으로 썼어요.'
      ];
    }

    return {
      unitId: unitId,
      type: 'find-error',
      typeLabel: '익힘 · 틀린 곳 고치기',
      prompt: '친구가 푼 계산에서 잘못된 이유를 고르고, 옳은 답을 구해 보세요.',
      op: op,
      a: pair.a, b: pair.b,
      wrongAns: wrongAns,
      choices: choices,
      correctReasonIndex: reasonIdx,
      answer: correctAns,
      expr: pair.a + ' ' + op + ' ' + pair.b + ' (오답: ' + wrongAns + ')',
      hint: choices[0],
      signature: unitId + '_err_' + op + '_' + pair.a + '_' + pair.b
    };
  }

  // 익힘 p.43, 51 수 카드 3장으로 가장 큰 합 / 가장 작은 차 만들기
  function makeCardMaxMinProblem(unitId, mode) {
    // mode: 'max-3digit' | 'max-add' | 'min-sub'
    const pool = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3).sort(function (a, b) { return a - b; });
    if (mode === 'max-3digit') {
      const isMax = Math.random() < 0.5;
      const ans = isMax
        ? (pool[2] * 100 + pool[1] * 10 + pool[0])
        : (pool[0] * 100 + pool[1] * 10 + pool[2]);
      return {
        unitId: unitId,
        type: 'card-maxmin',
        typeLabel: '익힘 · 수 카드 최대·최소',
        prompt: '수 카드 [' + pool.join(', ') + '] 세 장을 한 번씩 사용하여 ' + (isMax ? '가장 큰' : '가장 작은') + ' 세 자리 수를 만들어 보세요.',
        cards: pool,
        mode: mode,
        isMax: isMax,
        fixedNum: null,
        answer: ans,
        expr: '카드 ' + pool.join(',') + ' → ' + (isMax ? '최대' : '최소'),
        hint: isMax ? '가장 큰 숫자를 백의 자리에 놓아요!' : '가장 작은 숫자를 백의 자리에 놓아요!',
        signature: unitId + '_cmm3_' + pool.join('') + '_' + isMax
      };
    }
    const ko = SemApp.ko;
    if (mode === 'max-add') {
      const fixed = rand(25, 49);
      const bestTwo = pool[2] * 10 + pool[1];
      const ans = bestTwo + fixed;
      return {
        unitId: unitId,
        type: 'card-maxmin',
        typeLabel: '익힘 · 가장 큰 합 만들기',
        prompt: '수 카드 [' + pool.join(', ') + '] 중 2장으로 두 자리 수를 만들어 ' + ko.w(fixed, '과/와') + ' 더할 때, 가장 큰 계산 결과를 구해 보세요.',
        cards: pool,
        mode: mode,
        fixedNum: fixed,
        bestTwo: bestTwo,
        answer: ans,
        expr: '□ + ' + fixed + ' (가장 큰 합)',
        hint: '가장 큰 두 자리 수 ' + ko.w(bestTwo, '을/를') + ' 만들어 ' + ko.w(fixed, '과/와') + ' 더해요.',
        signature: unitId + '_cmma_' + pool.join('') + '_' + fixed
      };
    } else {
      const subPool = shuffle([1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 3).sort(function (a, b) { return a - b; });
      const bestTwo = subPool[2] * 10 + subPool[1];
      const fixed = rand(Math.min(98, bestTwo + 5), 99);
      const ans = fixed - bestTwo;
      return {
        unitId: unitId,
        type: 'card-maxmin',
        typeLabel: '익힘 · 가장 작은 차 만들기',
        prompt: '수 카드 [' + subPool.join(', ') + '] 중 2장으로 두 자리 수를 만들어 ' + fixed + '에서 뺄 때, 가장 작은 계산 결과를 구해 보세요.',
        cards: subPool,
        mode: mode,
        fixedNum: fixed,
        bestTwo: bestTwo,
        answer: ans,
        expr: fixed + ' - □ (가장 작은 차)',
        hint: '결과가 가장 작으려면 가장 큰 두 자리 수 ' + ko.w(bestTwo, '을/를') + ' 빼야 해요.',
        signature: unitId + '_cmms_' + subPool.join('') + '_' + fixed
      };
    }
  }

  // 단원별 종합 문제 생성기
  function generateProblem(unitId, preferredType) {
    const ko = SemApp.ko;
    const unit = SemApp.curriculum.getUnit(unitId);
    const type = preferredType || pick(unit.problemTypes);

    // ----- 1단원: 세 자리 수 -----
    if (unitId === 'u1-1') {
      if (type === 'read-write') {
        const h = rand(1, 9);
        const t = Math.random() < 0.35 ? 0 : rand(1, 9);
        const o = Math.random() < 0.35 ? 0 : rand(1, 9);
        const num = h * 100 + t * 10 + o;
        return {
          unitId: unitId, type: 'simple-input', typeLabel: '세 자리 수 쓰기',
          prompt: '다음 수를 숫자로 써넣으세요.',
          visualText: '「 ' + numberToKorean(num) + ' 」',
          answer: num,
          expr: '「 ' + numberToKorean(num) + ' 」' + ko.j(numberToKorean(num), '을/를') + ' 숫자로 쓰면?',
          hint: '백의 자리 ' + h + ', 십의 자리 ' + t + ', 일의 자리 ' + ko.w(o, '을/를') + ' 차례로 써요.',
          signature: 'u1-1_rw_' + num
        };
      }
      if (type === 'ox-concept') {
        const h = rand(2, 9);
        const isTrue = Math.random() < 0.5;
        const shown = isTrue ? h * 100 : h * 10;
        return {
          unitId: unitId, type: 'choice', typeLabel: '익힘 · ○/× 개념 확인',
          prompt: '옳은 것에 ○, 틀린 것에 ×를 고르세요.',
          visualText: '“100이 ' + h + '개이면 ' + shown + '입니다.”',
          choices: ['○ (맞아요)', '× (틀려요)'],
          answer: isTrue ? 0 : 1,
          expr: '100이 ' + h + '개이면 ' + shown + '?',
          hint: '100이 ' + h + '개이면 ' + (h * 100) + '입니다.',
          signature: 'u1-1_ox_' + h + '_' + shown
        };
      }
      if (type === 'word-problem') {
        const h = rand(2, 6);
        const t = rand(1, 7);
        const o = rand(1, 8);
        const ans = h * 100 + t * 10 + o;
        return {
          unitId: unitId, type: 'simple-input', typeLabel: '생활 문장제',
          prompt: '연필이 100자루 상자 ' + h + '개, 10자루 묶음 ' + t + '개, 낱개 ' + o + '자루 있습니다. 연필은 모두 몇 자루일까요?',
          visualBlocks: { h: h, t: t, o: o },
          answer: ans,
          expr: (h * 100) + ' + ' + (t * 10) + ' + ' + o,
          hint: (h * 100) + ' + ' + (t * 10) + ' + ' + ko.w(o, '을/를') + ' 모두 더해 보세요.',
          signature: 'u1-1_wp_' + ans
        };
      }
      // place-value (교과서 p.18: 같은 숫자가 겹치지 않게 h !== t !== o 보장!)
      const digits = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3);
      const h = digits[0], t = digits[1], o = digits[2];
      const num = h * 100 + t * 10 + o;
      const askPlace = pick(['h', 't']);
      const askDigit = askPlace === 'h' ? h : t;
      const ans = askPlace === 'h' ? h * 100 : t * 10;
      return {
        unitId: unitId, type: 'simple-input', typeLabel: '각 자리의 숫자 값',
        prompt: '세 자리 수 ' + num + '에서 숫자 ' + ko.w(askDigit, '이/가') + ' 나타내는 값은 얼마일까요?',
        visualBlocks: { h: h, t: t, o: o },
        answer: ans,
        expr: num + '에서 숫자 ' + ko.w(askDigit, '이/가') + ' 나타내는 값은?',
        hint: askPlace === 'h' ? '백의 자리 숫자이므로 100이 ' + h + '개인 수예요.' : '십의 자리 숫자이므로 10이 ' + t + '개인 수예요.',
        signature: 'u1-1_pv_' + num + '_' + askPlace
      };
    }

    if (unitId === 'u1-2') {
      if (type === 'compare') {
        const a = rand(120, 980);
        const b = Math.random() < 0.5 ? a + pick([-100, 100, -10, 10, -3, 3]) : rand(120, 980);
        const clampedB = Math.max(100, Math.min(999, b === a ? a + 10 : b));
        return {
          unitId: unitId, type: 'compare', typeLabel: '크기 비교',
          prompt: '두 세 자리 수의 크기를 비교해 알맞은 기호(<, =, >)를 고르세요.',
          leftExpr: String(a), rightExpr: String(clampedB),
          leftVal: a, rightVal: clampedB,
          answer: a > clampedB ? '>' : (a < clampedB ? '<' : '='),
          expr: a + ' ○ ' + clampedB,
          hint: '백의 자리부터 비교하고, 같으면 십의 자리, 일의 자리 순으로 비교해요.',
          signature: 'u1-2_cmp_' + a + '_' + clampedB
        };
      }
      if (type === 'card-maxmin') return makeCardMaxMinProblem(unitId, 'max-3digit');
      if (type === 'word-problem') {
        const base = rand(2, 8) * 100 + rand(1, 5) * 10;
        const step = pick([10, 100]);
        const times = rand(2, 3);
        const ans = Math.min(999, base + step * times);
        const realTimes = Math.floor((ans - base) / step);
        return {
          unitId: unitId, type: 'simple-input', typeLabel: '생활 문장제',
          prompt: '🚂 기차 번호가 ' + base + '부터 ' + step + '씩 커집니다. ' + realTimes + '번 뛰어 센 수는 얼마일까요?',
          visualText: base + ' → (+' + step + '씩 ' + realTimes + '번)',
          answer: base + step * realTimes,
          expr: base + '+' + step + '×' + realTimes,
          hint: base + '에서 ' + step + '씩 ' + realTimes + '번 더해 보세요.',
          signature: 'u1-2_wp_' + base + '_' + step + '_' + realTimes
        };
      }
      // skip-train (교과서 p.25 기차 뛰어 세기)
      const step = pick([100, 10, 1]);
      const start = step === 100 ? rand(1, 4) * 100 : (step === 10 ? rand(2, 7) * 100 + rand(4, 7) * 10 : rand(200, 985));
      const seq = [start, start + step, start + step * 2, start + step * 3, start + step * 4];
      const blankIdx = pick([2, 3]);
      return {
        unitId: unitId, type: 'skip-train', typeLabel: '교과서 · 기차 뛰어 세기',
        prompt: '규칙을 찾아 기차의 빈칸(□)에 알맞은 수를 써넣으세요.',
        seq: seq, blankIdx: blankIdx, step: step,
        answer: seq[blankIdx],
        expr: '뛰어 세기 (+' + step + ')',
        hint: '옆 칸과 비교해 보면 ' + step + '씩 커지고 있어요!',
        signature: 'u1-2_tr_' + start + '_' + step + '_' + blankIdx
      };
    }

    // ----- 3단원: 덧셈과 뺄셈 -----
    if (unitId === 'u3-1') {
      const pair = pairU3_1();
      if (type === 'horizontal-strategy') return makeHorizontalProblem(unitId, pair);
      if (type === 'vertical-calc') return makeVerticalProblem(unitId, pair);
      if (type === 'dart-sum') return makeDartProblem(unitId, '+');
      if (type === 'card-target') return makeCardTargetProblem(unitId, '+');
      if (type === 'find-error') return makeFindErrorProblem(unitId, '+');
      return {
        unitId: unitId, type: 'simple-input', typeLabel: '생활 문장제',
        prompt: '지아가 물고기 ' + pair.a + '마리를 잡았고, 동생이 ' + pair.b + '마리를 더 잡았습니다. 모두 몇 마리일까요?',
        visualText: '🐟 ' + pair.a + '마리  +  🐠 ' + pair.b + '마리',
        answer: pair.a + pair.b,
        expr: pair.a + ' + ' + pair.b,
        hint: pair.a + '에 ' + ko.w(10 - (pair.a % 10), '을/를') + ' 먼저 더해 몇십을 만든 뒤 나머지를 더해 보세요.',
        signature: 'u3-1_wp_' + pair.a + '_' + pair.b
      };
    }

    if (unitId === 'u3-2') {
      const over100 = Math.random() < 0.45;
      const pair = pairU3_2(over100);
      if (type === 'horizontal-strategy') return makeHorizontalProblem(unitId, pair);
      if (type === 'vertical-calc') return makeVerticalProblem(unitId, pair);
      if (type === 'pyramid') return makePyramidProblem(unitId, '+');
      if (type === 'vertical-cards') return makeVerticalCardsProblem(unitId, '+');
      if (type === 'card-maxmin') return makeCardMaxMinProblem(unitId, 'max-add');
      return {
        unitId: unitId, type: 'simple-input', typeLabel: '생활 문장제',
        prompt: '♻️ 2학년 1반은 페트병 ' + pair.a + '개, 2반은 ' + pair.b + '개를 모았습니다. 두 반이 모은 페트병은 모두 몇 개일까요?',
        visualText: '🧴 ' + pair.a + '개  +  🧴 ' + pair.b + '개',
        answer: pair.a + pair.b,
        expr: pair.a + ' + ' + pair.b,
        hint: '십의 자리끼리 더하고 일의 자리끼리 더해 합쳐 보세요.',
        signature: 'u3-2_wp_' + pair.a + '_' + pair.b
      };
    }

    if (unitId === 'u3-3') {
      const pair = pairU3_3();
      if (type === 'horizontal-strategy') return makeHorizontalProblem(unitId, pair);
      if (type === 'vertical-calc') return makeVerticalProblem(unitId, pair);
      if (type === 'dart-diff') return makeDartProblem(unitId, '-');
      if (type === 'card-target') return makeCardTargetProblem(unitId, '-');
      if (type === 'find-error') return makeFindErrorProblem(unitId, '-');
      return {
        unitId: unitId, type: 'simple-input', typeLabel: '생활 문장제',
        prompt: '🐧 빙하 위에 펭귄 ' + pair.a + '마리가 있었는데 ' + pair.b + '마리가 바다로 들어갔습니다. 남은 펭귄은 몇 마리일까요?',
        visualText: '🐧 ' + pair.a + '마리  -  🌊 ' + pair.b + '마리',
        answer: pair.a - pair.b,
        expr: pair.a + ' - ' + pair.b,
        hint: '십 모형 1개를 일 모형 10개로 풀어 생각하거나 가까운 몇십을 빼고 돌려줘 보세요.',
        signature: 'u3-3_wp_' + pair.a + '_' + pair.b
      };
    }

    if (unitId === 'u3-4') {
      const pair = pairU3_4();
      if (type === 'horizontal-strategy') return makeHorizontalProblem(unitId, pair);
      if (type === 'vertical-calc') return makeVerticalProblem(unitId, pair);
      if (type === 'pyramid') return makePyramidProblem(unitId, '-');
      if (type === 'vertical-cards') return makeVerticalCardsProblem(unitId, '-');
      if (type === 'card-maxmin') return makeCardMaxMinProblem(unitId, 'min-sub');
      return {
        unitId: unitId, type: 'simple-input', typeLabel: '생활 문장제',
        prompt: '📦 스티커 ' + pair.a + '장 중 친구에게 ' + pair.b + '장을 나누어 주었습니다. 남은 스티커는 몇 장일까요?',
        visualText: '⭐ ' + pair.a + '장  -  🎁 ' + pair.b + '장',
        answer: pair.a - pair.b,
        expr: pair.a + ' - ' + pair.b,
        hint: pair.a + '에서 가까운 몇십을 뺀 뒤 더 많이 뺀 만큼 다시 더해 보세요!',
        signature: 'u3-4_wp_' + pair.a + '_' + pair.b
      };
    }

    if (unitId === 'u3-5') {
      const partA = rand(12, 48);
      const partB = rand(11, 45);
      const total = partA + partB;
      if (type === 'tape-blank') {
        const askAdd = Math.random() < 0.5;
        return {
          unitId: unitId, type: 'tape-blank', typeLabel: '교과서 · 띠 그림 □ 구하기',
          prompt: '띠 그림을 보고 □ 안에 알맞은 수를 써넣으세요.',
          total: total, partA: partA, partB: partB,
          eqText: askAdd ? (partA + ' + □ = ' + total) : (total + ' - □ = ' + partA),
          answer: partB,
          expr: askAdd ? (partA + ' + □ = ' + total) : (total + ' - □ = ' + partA),
          hint: '전체 ' + total + '에서 알고 있는 부분 ' + ko.w(partA, '을/를') + ' 빼면 □의 값이 나와요.',
          signature: 'u3-5_tape_' + total + '_' + partA
        };
      }
      if (type === 'triangle-relation') {
        const askMode = Math.random() < 0.5 ? 'add' : 'sub';
        return {
          unitId: unitId, type: 'triangle-relation', typeLabel: '익힘 · 세 수 삼각형',
          prompt: '세 수를 보고 □ 안에 알맞은 수를 써넣으세요.',
          total: total, partA: partA, partB: partB,
          eqPrefix: askMode === 'add' ? (partA + ' + □ = ' + total) : (total + ' - ' + partB + ' = □'),
          answer: askMode === 'add' ? partB : partA,
          expr: askMode === 'add' ? (partA + ' + □ = ' + total) : (total + ' - ' + partB + ' = □'),
          hint: '세 수 ' + total + ', ' + partA + ', ' + ko.w(partB, '은/는') + ' 서로 덧셈과 뺄셈 관계예요.',
          signature: 'u3-5_tri_' + total + '_' + partA + '_' + askMode
        };
      }
      if (type === 'fill-blank') {
        const subForm = Math.random() < 0.5;
        return {
          unitId: unitId, type: 'simple-input', typeLabel: '□의 값 구하기',
          prompt: '덧셈과 뺄셈의 관계를 이용해 □ 안에 알맞은 수를 써넣으세요.',
          visualText: subForm ? (total + ' - □ = ' + partA) : ('□ + ' + partA + ' = ' + total),
          answer: partB,
          expr: subForm ? (total + ' - □ = ' + partA) : ('□ + ' + partA + ' = ' + total),
          hint: total + ' - ' + ko.w(partA, '을/를') + ' 계산하면 □의 값을 구할 수 있어요.',
          signature: 'u3-5_fb_' + total + '_' + partA
        };
      }
      return {
        unitId: unitId, type: 'simple-input', typeLabel: '생활 문장제',
        prompt: '🦐 처음에 새우가 ' + total + '마리 있었는데 몇 마리가 없어져 이제 ' + partA + '마리만 남았습니다. 없어진 새우는 몇 마리일까요?',
        visualText: total + ' - □ = ' + partA,
        answer: partB,
        expr: total + '-□=' + partA,
        hint: '처음 새우 ' + total + '마리에서 남은 ' + partA + '마리를 빼 보세요.',
        signature: 'u3-5_wp_' + total + '_' + partA
      };
    }

    if (unitId === 'u3-6') {
      // 세 수의 계산 (교과서 p.86: 27+19-16, 45-27+13)
      const pattern = Math.random() < 0.5 ? '+-' : '-+';
      let a, b, c, mid, ans;
      if (pattern === '+-') {
        a = rand(18, 49);
        b = rand(12, 38);
        mid = a + b;
        c = rand(11, mid - 8);
        ans = mid - c;
      } else {
        a = rand(35, 79);
        b = rand(14, a - 12);
        mid = a - b;
        c = rand(11, 35);
        ans = mid + c;
      }
      const op1 = pattern[0], op2 = pattern[1];
      if (type === 'compare') {
        const right = ans + pick([-4, -2, 0, 2, 5]);
        return {
          unitId: unitId, type: 'compare', typeLabel: '세 수 크기 비교',
          prompt: '왼쪽 세 수의 계산 결과와 오른쪽 수를 비교해 <, =, >를 고르세요.',
          leftExpr: a + ' ' + op1 + ' ' + b + ' ' + op2 + ' ' + c,
          rightExpr: String(right),
          leftVal: ans, rightVal: right,
          answer: ans > right ? '>' : (ans < right ? '<' : '='),
          expr: a + op1 + b + op2 + c + ' ○ ' + right,
          hint: '앞 두 수 먼저: ' + a + ' ' + op1 + ' ' + b + ' = ' + mid + ', 이어서 ' + mid + ' ' + op2 + ' ' + c + ' = ' + ans,
          signature: 'u3-6_cmp_' + a + op1 + b + op2 + c + '_' + right
        };
      }
      if (type === 'word-problem') {
        return {
          unitId: unitId, type: 'simple-input', typeLabel: '생활 문장제',
          prompt: pattern === '+-'
            ? '버스에 ' + a + '명이 타고 있었는데 ' + b + '명이 더 타고, ' + c + '명이 내렸습니다. 지금 버스에 몇 명이 있을까요?'
            : '버스에 ' + a + '명이 타고 있었는데 ' + b + '명이 내리고, ' + c + '명이 새로 탔습니다. 지금 버스에 몇 명이 있을까요?',
          visualText: a + ' ' + op1 + ' ' + b + ' ' + op2 + ' ' + c,
          answer: ans,
          expr: a + ' ' + op1 + ' ' + b + ' ' + op2 + ' ' + c,
          hint: '앞에서부터 차례대로 계산해요. 먼저 ' + a + ' ' + op1 + ' ' + b + ' = ' + ko.w(mid, '을/를') + ' 구해요.',
          signature: 'u3-6_wp_' + a + op1 + b + op2 + c
        };
      }
      return {
        unitId: unitId, type: 'three-calc', typeLabel: '교과서 · 세 수의 계산',
        prompt: '앞에서부터 차례대로 세 수의 계산을 해 보세요.',
        a: a, b: b, c: c, op1: op1, op2: op2,
        midAnswer: mid,
        answer: ans,
        expr: a + ' ' + op1 + ' ' + b + ' ' + op2 + ' ' + c,
        hint: '1단계: ' + a + ' ' + op1 + ' ' + b + ' = ' + mid + ', 2단계: ' + mid + ' ' + op2 + ' ' + c + ' = ' + ans,
        signature: 'u3-6_tc_' + a + op1 + b + op2 + c
      };
    }

    // ----- 6단원: 곱셈 -----
    if (unitId === 'u6-1') {
      const per = rand(2, 6);
      const grp = rand(2, 5);
      const tot = per * grp;
      const obj = pick([
        { emoji: '🪴', name: '화분' },
        { emoji: '🥛', name: '우유' },
        { emoji: '🍎', name: '사과' },
        { emoji: '🧁', name: '컵케이크' }
      ]);
      if (type === 'times-compare') {
        return {
          unitId: unitId, type: 'group-visual', typeLabel: '익힘 · 몇 배인지 알기',
          prompt: obj.name + '의 수는 기준 묶음(' + per + '개)의 몇 배일까요?',
          per: per, grp: grp, emoji: obj.emoji, showCompare: true,
          answer: grp,
          expr: ko.w(tot, '은/는') + ' ' + per + '의 몇 배일까요?',
          hint: per + '개씩 묶어 보면 모두 ' + grp + '묶음이므로 ' + grp + '배예요.',
          signature: 'u6-1_tc_' + per + '_' + grp
        };
      }
      if (type === 'repeated-add') {
        const addStr = Array(grp).fill(per).join(' + ');
        return {
          unitId: unitId, type: 'simple-input', typeLabel: '같은 수 여러 번 더하기',
          prompt: per + '씩 ' + grp + '묶음은 ' + per + '의 ' + grp + '배입니다. 모두 얼마일까요?',
          visualText: addStr + ' = □',
          answer: tot,
          expr: addStr,
          hint: per + '씩 ' + grp + '번 뛰어 세어 보세요.',
          signature: 'u6-1_ra_' + per + '_' + grp
        };
      }
      if (type === 'word-problem') {
        return {
          unitId: unitId, type: 'simple-input', typeLabel: '생활 문장제',
          prompt: '축구공이 ' + per + '개 있습니다. 배구공의 수는 축구공의 수의 ' + grp + '배입니다. 배구공은 모두 몇 개일까요?',
          visualText: '축구공 ' + per + '개의 ' + grp + '배',
          answer: tot,
          expr: per + '의 ' + grp + '배',
          hint: ko.w(per, '을/를') + ' ' + grp + '번 더하면 ' + ko.w(tot, '이에요/예요') + '.',
          signature: 'u6-1_wp_' + per + '_' + grp
        };
      }
      return {
        unitId: unitId, type: 'group-visual', typeLabel: '교과서 · 묶어 세기',
        prompt: ko.w(obj.name, '이/가') + ' ' + per + '개씩 ' + grp + '묶음 있습니다. 모두 몇 개일까요?',
        per: per, grp: grp, emoji: obj.emoji, showCompare: false,
        answer: tot,
        expr: per + '씩 ' + grp + '묶음은 모두 몇 개?',
        hint: per + '씩 ' + grp + '묶음은 ' + Array(grp).fill(per).join(' + ') + ' = ' + tot + '개예요.',
        signature: 'u6-1_gb_' + per + '_' + grp
      };
    }

    // u6-2: 곱셈식 알기와 나타내기
    const per = rand(2, 8);
    const grp = rand(2, 6);
    const tot = per * grp;
    const emoji = pick(['🥤', '🍓', '🍩', '🌼', '🎈']);

    if (type === 'repeated-to-mul') {
      const addStr = Array(grp).fill(per).join(' + ');
      const choices = shuffle([
        per + ' × ' + grp,
        per + ' + ' + grp,
        (per + 1) + ' × ' + grp,
        per + ' × ' + (grp + 1)
      ]);
      return {
        unitId: unitId, type: 'choice', typeLabel: '덧셈식 → 곱셈식',
        prompt: '다음 덧셈식을 곱셈식으로 바르게 나타낸 것을 고르세요.',
        visualText: addStr,
        choices: choices,
        answer: choices.indexOf(per + ' × ' + grp),
        expr: addStr + ' → 곱셈식',
        hint: ko.w(per, '을/를') + ' ' + grp + '번 더했으므로 ' + per + '의 ' + grp + '배, 즉 ' + per + ' × ' + ko.w(grp, '이에요/예요') + '.',
        signature: 'u6-2_r2m_' + per + '_' + grp
      };
    }
    if (type === 'compare') {
      const p2 = rand(2, 7), g2 = rand(2, 6);
      const v2 = p2 * g2;
      return {
        unitId: unitId, type: 'compare', typeLabel: '곱셈 크기 비교',
        prompt: '두 곱셈식의 크기를 비교해 알맞은 기호(<, =, >)를 고르세요.',
        leftExpr: per + ' × ' + grp,
        rightExpr: p2 + ' × ' + g2,
        leftVal: tot, rightVal: v2,
        answer: tot > v2 ? '>' : (tot < v2 ? '<' : '='),
        expr: per + '×' + grp + ' ○ ' + p2 + '×' + g2,
        hint: per + ' × ' + grp + ' = ' + tot + ',  ' + p2 + ' × ' + g2 + ' = ' + ko.w(v2, '이에요/예요') + '.',
        signature: 'u6-2_cmp_' + per + 'x' + grp + '_' + p2 + 'x' + g2
      };
    }
    if (type === 'word-problem') {
      return {
        unitId: unitId, type: 'simple-input', typeLabel: '생활 문장제',
        prompt: '한 상자에 컵케이크가 ' + per + '개씩 들어 있습니다. ' + grp + '상자에는 컵케이크가 모두 몇 개 들어 있을까요?',
        visualText: per + ' × ' + grp + ' = □',
        answer: tot,
        expr: per + ' × ' + grp,
        hint: per + '씩 ' + grp + '묶음은 ' + per + ' × ' + grp + ' = ' + tot + '개예요.',
        signature: 'u6-2_wp_' + per + '_' + grp
      };
    }
    return {
      unitId: unitId, type: 'group-visual', typeLabel: '교과서 · 곱셈식 구하기',
      prompt: '그림을 보고 곱셈식 ' + per + ' × ' + grp + '의 값을 구해 보세요.',
      per: per, grp: grp, emoji: emoji, showCompare: false, showMulHint: true,
      answer: tot,
      expr: per + ' × ' + grp + ' = ?',
      hint: per + '의 ' + grp + '배는 ' + per + ' × ' + grp + ' = ' + ko.w(tot, '이에요/예요') + '.',
      signature: 'u6-2_me_' + per + '_' + grp
    };
  }

  /**
   * 단원 연습 세션 (기본 혼합 또는 부모 설정 특정 유형의 서로 다른 문제들 생성)
   */
  function generateSession(unitId, count, forcedType) {
    const unit = SemApp.curriculum.getUnit(unitId);
    const total = count || 6;
    const useForced = forcedType && forcedType !== 'mixed' && unit.problemTypes.indexOf(forcedType) !== -1;
    const list = [];
    const seen = {};
    for (let i = 0; i < total; i++) {
      const prefType = useForced ? forcedType : unit.problemTypes[i % unit.problemTypes.length];
      let prob = generateProblem(unitId, prefType);
      let tries = 0;
      while (seen[prob.signature] && tries < 15) {
        prob = generateProblem(unitId, prefType);
        tries++;
      }
      seen[prob.signature] = true;
      list.push(prob);
    }
    return list;
  }

  /**
   * 몬스터 배틀용 빠르고 명쾌한 문제 생성기
   * scope: 'all' | 'ch1' | 'ch3-add' | 'ch3-sub' | 'ch6'
   */
  function generateBattleQuestion(scope) {
    let pickMode = scope;
    if (!scope || scope === 'all') {
      pickMode = pick(['ch1', 'ch3-add', 'ch3-sub', 'ch6']);
    }
    if (pickMode === 'ch1') {
      const h = rand(1, 8), t = rand(1, 8), o = rand(0, 9);
      const step = pick([10, 100]);
      const base = h * 100 + t * 10 + o;
      return {
        unitId: 'u1-2',
        prompt: step + '만큼 더 큰 수는?',
        expr: base + ' + ' + step,
        answer: base + step
      };
    }
    if (pickMode === 'ch3-add') {
      const p = Math.random() < 0.45 ? pairU3_1() : pairU3_2(Math.random() < 0.35);
      return {
        unitId: p.b < 10 ? 'u3-1' : 'u3-2',
        prompt: '받아올림에 주의해서 더해요!',
        expr: p.a + ' + ' + p.b,
        answer: p.a + p.b
      };
    }
    if (pickMode === 'ch3-sub') {
      const p = Math.random() < 0.45 ? pairU3_3() : pairU3_4();
      return {
        unitId: (p.b < 10 || p.a % 10 === 0) ? 'u3-3' : 'u3-4',
        prompt: '받아내림에 주의해서 빼요!',
        expr: p.a + ' - ' + p.b,
        answer: p.a - p.b
      };
    }
    // ch6
    const a = rand(2, 8);
    const b = rand(2, 6);
    return {
      unitId: 'u6-2',
      prompt: a + '의 ' + b + '배는?',
      expr: a + ' × ' + b,
      answer: a * b
    };
  }

  /**
   * 2단계 전용: 미취학·초등 저학년용 그림/교구 + 대형 4지선다 카드 문제 생성
   */
  function generateStage2Choices(unitId, count) {
    const ko = SemApp.ko;
    const total = count || 4;
    const list = [];
    for (let i = 0; i < total; i++) {
      let base;
      if (unitId === 'u1-1') base = generateProblem(unitId, 'place-value');
      else if (unitId === 'u1-2') base = generateProblem(unitId, 'skip-train');
      else if (unitId === 'u3-1') {
        const p = pairU3_1();
        base = {
          unitId: unitId, type: 'stage2-choice', typeLabel: '2단계 · 보고 고르기',
          prompt: p.a + ' 더하기 ' + ko.w(p.b, '은/는') + ' 얼마일까요?',
          expr: p.a + ' + ' + p.b + ' = ?',
          visualBlocks: { h: 0, t: Math.floor(p.a / 10), o: p.a % 10, t2: 0, o2: p.b },
          answer: p.a + p.b,
          hint: p.a + '에 ' + ko.w(10 - (p.a % 10), '을/를') + ' 먼저 더해 몇십을 만들어 보세요.'
        };
      } else if (unitId === 'u3-2') {
        const p = pairU3_2(i % 2 === 1);
        base = {
          unitId: unitId, type: 'stage2-choice', typeLabel: '2단계 · 보고 고르기',
          prompt: p.a + ' 더하기 ' + ko.w(p.b, '은/는') + ' 얼마일까요?',
          expr: p.a + ' + ' + p.b + ' = ?',
          visualBlocks: { h: 0, t: Math.floor(p.a / 10), o: p.a % 10, t2: Math.floor(p.b / 10), o2: p.b % 10 },
          answer: p.a + p.b,
          hint: '십 모형끼리, 일 모형끼리 모아서 세어 보세요.'
        };
      } else if (unitId === 'u3-3' || unitId === 'u3-4') {
        const p = unitId === 'u3-3' ? pairU3_3() : pairU3_4();
        base = {
          unitId: unitId, type: 'stage2-choice', typeLabel: '2단계 · 보고 고르기',
          prompt: p.a + ' 빼기 ' + ko.w(p.b, '은/는') + ' 얼마일까요?',
          expr: p.a + ' - ' + p.b + ' = ?',
          visualBlocks: { h: 0, t: Math.floor(p.a / 10), o: p.a % 10 },
          answer: p.a - p.b,
          hint: p.a + '에서 가까운 몇십을 뺀 뒤 더해 보세요.'
        };
      } else if (unitId === 'u3-5') base = generateProblem(unitId, 'tape-blank');
      else if (unitId === 'u3-6') base = generateProblem(unitId, 'word-problem');
      else if (unitId === 'u6-1') base = generateProblem(unitId, 'group-bundle');
      else base = generateProblem(unitId, 'multiply-expr');

      const ans = Number(base.answer);
      const distractors = [ans];
      const offsets = unitId === 'u1-1' || unitId === 'u1-2'
        ? [-100, 100, -10, 10, -1, 1, 20, -20]
        : [-10, 10, -2, 2, -1, 1, 5, -5, 3, -3];
      for (let k = 0; k < offsets.length && distractors.length < 4; k++) {
        const cand = ans + offsets[k];
        if (cand > 0 && distractors.indexOf(cand) === -1) distractors.push(cand);
      }
      while (distractors.length < 4) {
        const cand = ans + distractors.length + 1;
        if (distractors.indexOf(cand) === -1) distractors.push(cand);
      }

      list.push(Object.assign({}, base, {
        type: 'stage2-choice',
        typeLabel: '2단계 · 그림 보고 고르기',
        choiceOptions: shuffle(distractors),
        answer: ans,
        signature: unitId + '_s2_' + i + '_' + ans
      }));
    }
    return list;
  }

  /**
   * 3단계 전용: 동일한 1개 문제를 2~3가지 서로 다른 전략(가로셈 A · 가로셈 B · 세로셈)으로 비교 체험!
   */
  function generateStage3Compare(unitId) {
    let pair;
    if (unitId === 'u3-1') pair = pairU3_1();
    else if (unitId === 'u3-2') pair = pairU3_2(Math.random() < 0.4);
    else if (unitId === 'u3-3') pair = pairU3_3();
    else if (unitId === 'u3-4') pair = pairU3_4();
    else {
      // 1단원·3-5·3-6·6단원은 해당 단원의 서로 다른 대표 표현 3가지를 차례로 체험!
      const u = SemApp.curriculum.getUnit(unitId);
      const items = [];
      for (let i = 0; i < 3; i++) {
        items.push(generateProblem(unitId, u.problemTypes[i % u.problemTypes.length]));
      }
      return {
        isSameExprCompare: false,
        unitId: unitId,
        exprTitle: u.title,
        steps: items
      };
    }

    const strats = SemApp.strategy.buildHorizontalStrategies(pair.a, pair.b, pair.op);
    const vProb = makeVerticalProblem(unitId, pair);
    const steps = [];

    if (strats[0]) {
      steps.push({
        unitId: unitId,
        type: 'horizontal-strategy',
        typeLabel: '방법 1 · ' + strats[0].label,
        methodName: strats[0].label,
        prompt: '방법 1로 풀어 볼까요? (' + strats[0].label + ')',
        a: pair.a, b: pair.b, op: pair.op,
        expr: pair.a + ' ' + pair.op + ' ' + pair.b,
        strategies: [strats[0]],
        answer: vProb.answer,
        hint: strats[0].desc,
        signature: unitId + '_s3_m1_' + pair.a + pair.op + pair.b
      });
    }
    if (strats[1]) {
      steps.push({
        unitId: unitId,
        type: 'horizontal-strategy',
        typeLabel: '방법 2 · ' + strats[1].label,
        methodName: strats[1].label,
        prompt: '같은 문제를 방법 2로도 풀어 봐요! (' + strats[1].label + ')',
        a: pair.a, b: pair.b, op: pair.op,
        expr: pair.a + ' ' + pair.op + ' ' + pair.b,
        strategies: [strats[1]],
        answer: vProb.answer,
        hint: strats[1].desc,
        signature: unitId + '_s3_m2_' + pair.a + pair.op + pair.b
      });
    }
    steps.push(Object.assign({}, vProb, {
      typeLabel: '방법 ' + (steps.length + 1) + ' · 세로셈',
      methodName: '세로셈 (올림·내림칸)',
      prompt: '마지막으로 같은 문제를 세로셈으로 풀어 봐요!'
    }));

    return {
      isSameExprCompare: true,
      unitId: unitId,
      a: pair.a, b: pair.b, op: pair.op,
      answer: vProb.answer,
      exprTitle: pair.a + ' ' + pair.op + ' ' + pair.b,
      steps: steps
    };
  }

  SemApp.generator = {
    numberToKorean: numberToKorean,
    generateProblem: generateProblem,
    generateSession: generateSession,
    generateStage2Choices: generateStage2Choices,
    generateStage3Compare: generateStage3Compare,
    generateBattleQuestion: generateBattleQuestion
  };
})(window);
