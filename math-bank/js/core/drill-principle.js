/* =========================================================
   js/drill-principle.js · 원리·전략 연산 드릴 엔진 (1·2·3학년 통합 완성판)
   - 기존 drill-bank.js(순수 연산)와 완전 분리된 독립 모듈
   - 수 범위(주제) × 풀이 전략 2축 선택 / 같은 식 2가지 방법 비교 모드 / 상단 예시
   - 인앱 2단계 가이드(guideStep) & 오답노트 변형 출제(makeVariant) 지원
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

  const THEME_P1 = { main: '#10B981', dark: '#047857', soft: '#ECFDF5', border: '#6EE7B7' };
  const THEME_P2 = { main: '#4F46E5', dark: '#3730A3', soft: '#EEF2FF', border: '#A5B4FC' };
  const THEME_MUL = { main: '#8B5CF6', dark: '#6D28D9', soft: '#F5F3FF', border: '#C4B5FD' };
  const THEME_P3_AS = { main: '#2563EB', dark: '#1D4ED8', soft: '#EFF6FF', border: '#93C5FD' };
  const THEME_P3_MD = { main: '#D97706', dark: '#B45309', soft: '#FFFBEB', border: '#FCD34D' };

  const TOPICS = [
    /* 1학년 */
    {
      id: 'p1-add-carry',
      grade: 1,
      label: '한 자리 + 한 자리 (받아올림)',
      shortLabel: '10만들기 덧셈',
      theme: THEME_P1,
      strategies: [
        { id: 'double-ten', label: '더블 10프레임' },
        { id: 'front-ten', label: '앞수 10 만들기' },
        { id: 'back-ten', label: '뒷수 10 만들기' },
        { id: 'jump-line', label: '수직선 10 점프' }
      ]
    },
    {
      id: 'p1-sub-borrow',
      grade: 1,
      label: '십몇 − 한 자리 (받아내림)',
      shortLabel: '받아내림 뺄셈',
      theme: THEME_P1,
      strategies: [
        { id: 'double-ten-sub', label: '더블 10프레임' },
        { id: 'ten-first', label: '10에서 먼저 빼기' },
        { id: 'bridge-ten', label: '10 만들고 빼기' },
        { id: 'jump-line-sub', label: '수직선 거꾸로 점프' }
      ]
    },
    /* 2학년 */
    {
      id: 'p2-add-2d',
      grade: 2,
      label: '두 자리 + 두 자리 (여러 방법)',
      shortLabel: '두자리 덧셈 원리',
      theme: THEME_P2,
      strategies: [
        { id: 'place-split', label: '자릿값 가르기' },
        { id: 'jump-line', label: '수직선 이어 더하기' },
        { id: 'round-adjust', label: '어림수 보정하기' },
        { id: 'partial-vcalc', label: '부분합 세로셈' },
        { id: 'hundred-win', label: '100수표 길 찾기' }
      ]
    },
    {
      id: 'p2-sub-2d',
      grade: 2,
      label: '두 자리 − 두 자리 (여러 방법)',
      shortLabel: '두자리 뺄셈 원리',
      theme: THEME_P2,
      strategies: [
        { id: 'jump-line-sub', label: '수직선 이어 빼기' },
        { id: 'round-adjust-sub', label: '어림수 빼고 돌려주기' },
        { id: 'place-split-sub', label: '십 빌려 가르기' },
        { id: 'hundred-win-sub', label: '100수표 거꾸로 찾기' }
      ]
    },
    {
      id: 'p2-mul-split',
      grade: 2,
      label: '곱셈구구 6~9단 (5의 묶음 분배)',
      shortLabel: '곱셈 배열 쪼개기',
      theme: THEME_MUL,
      strategies: [
        { id: 'array-split', label: '5의 묶음 쪼개기' }
      ]
    },
    /* 3학년 */
    {
      id: 'p3-add-3d',
      grade: 3,
      label: '세 자리 + 세 자리 (여러 방법)',
      shortLabel: '세자리 덧셈 원리',
      theme: THEME_P3_AS,
      strategies: [
        { id: 'place-split-3d', label: '백·십·일 가르기' },
        { id: 'round-adjust-3d', label: '어림수(몇백) 보정' },
        { id: 'partial-vcalc-3d', label: '3줄 부분합 세로셈' },
        { id: 'jump-line-3d', label: '수직선 이어 더하기' }
      ]
    },
    {
      id: 'p3-sub-3d',
      grade: 3,
      label: '세 자리 − 세 자리 (여러 방법)',
      shortLabel: '세자리 뺄셈 원리',
      theme: THEME_P3_AS,
      strategies: [
        { id: 'jump-line-3d-sub', label: '수직선 이어 빼기' },
        { id: 'round-adjust-3d-sub', label: '어림수 빼고 돌려주기' },
        { id: 'place-split-3d-sub', label: '백·십 빌려 가르기' }
      ]
    },
    {
      id: 'p3-mul-2d1d',
      grade: 3,
      label: '두 자리 × 한 자리 (자릿값 분배)',
      shortLabel: '두자리×한자리 분배',
      theme: THEME_P3_MD,
      strategies: [
        { id: 'area-mul', label: '넓이 모델 분배' },
        { id: 'partial-mul', label: '부분곱 세로셈' }
      ]
    },
    {
      id: 'p3-div-basic',
      grade: 3,
      label: '나눗셈 기초 (묶음·곱셈 관계)',
      shortLabel: '나눗셈 원리',
      theme: THEME_P3_MD,
      strategies: [
        { id: 'div-tray', label: '똑같이 묶어 나누기' },
        { id: 'fact-tri', label: '곱셈·나눗셈 관계 삼각형' }
      ]
    }
  ];

  function hasTopic(id) {
    return TOPICS.some(function (t) { return t.id === id; });
  }

  function getTopic(id) {
    return TOPICS.find(function (t) { return t.id === id; }) || TOPICS[0];
  }

  function getTopicsByGrade(grade) {
    return TOPICS.filter(function (t) { return t.grade === Number(grade); });
  }

  function pickNumbers(rng, topicId, stratIds) {
    const has = function (sid) { return stratIds.indexOf(sid) !== -1; };

    if (topicId === 'p1-add-carry') {
      const a = rng.int(6, 9);
      const minB = Math.max(2, 11 - a);
      const b = rng.int(minB, 9);
      return { a: a, b: b, op: '+', ans: a + b };
    }
    if (topicId === 'p1-sub-borrow') {
      const a = rng.int(11, 18);
      const ones = a - 10;
      const b = rng.int(ones + 1, Math.min(9, a - 2));
      return { a: a, b: b, op: '-', ans: a - b };
    }
    if (topicId === 'p2-add-2d') {
      for (let t = 0; t < 40; t++) {
        const aT = rng.int(1, 5) * 10;
        const aO = has('round-adjust') ? rng.pick([7, 8, 9]) : rng.int(4, 9);
        const a = aT + aO;
        const bT = rng.int(1, 3) * 10;
        const bO = rng.int(2, 9);
        const b = bT + bO;
        if (a + b <= 98 && aO + bO >= 10) {
          const rDiff = Math.floor((a + b - 1) / 10) - Math.floor((a - 1) / 10);
          if (!has('hundred-win') || rDiff <= 3) return { a: a, b: b, op: '+', ans: a + b };
        }
      }
      return { a: 38, b: 25, op: '+', ans: 63 };
    }
    if (topicId === 'p2-sub-2d') {
      for (let t = 0; t < 40; t++) {
        const bT = rng.int(1, 3) * 10;
        const bO = has('round-adjust-sub') ? rng.pick([7, 8, 9]) : rng.int(5, 9);
        const b = bT + bO;
        const aT = rng.int(Math.floor(b / 10) + 2, 8) * 10;
        const aO = rng.int(1, bO - 1);
        const a = aT + aO;
        if (a <= 95 && a - b >= 11) {
          const rDiff = Math.floor((a - 1) / 10) - Math.floor((a - b - 1) / 10);
          if (!has('hundred-win-sub') || rDiff <= 3) return { a: a, b: b, op: '-', ans: a - b };
        }
      }
      return { a: 53, b: 19, op: '-', ans: 34 };
    }
    if (topicId === 'p2-mul-split') {
      const a = rng.int(6, 9);
      const b = rng.int(3, 9);
      return { a: a, b: b, op: '×', ans: a * b };
    }
    if (topicId === 'p3-add-3d') {
      for (let t = 0; t < 40; t++) {
        const aH = rng.int(1, 5) * 100;
        const aT = has('round-adjust-3d') ? 90 : rng.int(2, 8) * 10;
        const aO = has('round-adjust-3d') ? rng.pick([7, 8, 9]) : rng.int(3, 9);
        const a = aH + aT + aO;
        const bH = rng.int(1, 3) * 100;
        const bT = rng.int(1, 7) * 10;
        const bO = rng.int(2, 9);
        const b = bH + bT + bO;
        if (a + b <= 989) return { a: a, b: b, op: '+', ans: a + b };
      }
      return { a: 298, b: 145, op: '+', ans: 443 };
    }
    if (topicId === 'p3-sub-3d') {
      for (let t = 0; t < 40; t++) {
        const bH = rng.int(1, 3) * 100;
        const bT = has('round-adjust-3d-sub') ? 90 : rng.int(2, 8) * 10;
        const bO = has('round-adjust-3d-sub') ? rng.pick([7, 8, 9]) : rng.int(4, 9);
        const b = bH + bT + bO;
        const aH = rng.int(Math.floor(b / 100) + 2, 8) * 100;
        const aT = rng.int(1, 5) * 10;
        const aO = rng.int(1, Math.min(8, bO - 1));
        const a = aH + aT + aO;
        if (a <= 945 && a - b >= 111) return { a: a, b: b, op: '-', ans: a - b };
      }
      return { a: 523, b: 198, op: '-', ans: 325 };
    }
    if (topicId === 'p3-mul-2d1d') {
      const aT = rng.int(1, 4) * 10;
      const aO = rng.int(2, 9);
      const b = rng.int(2, 6);
      return { a: aT + aO, b: b, op: '×', ans: (aT + aO) * b };
    }
    // p3-div-basic
    const b = rng.int(2, 6);
    const q = rng.int(2, 8);
    return { a: b * q, b: b, op: '÷', ans: q };
  }

  function buildStrategyView(topicId, stratId, nums, solved) {
    const a = nums.a;
    const b = nums.b;
    const ans = nums.ans;

    /* 1학년 덧셈 */
    if (topicId === 'p1-add-carry') {
      const needA = 10 - a, restB = b - needA;
      const needB = 10 - b, restA = a - needB;

      if (stratId === 'double-ten') {
        return {
          stratLabel: '더블 10프레임',
          visual: { type: 'double-ten-frame-move', op: '+', a: a, b: b, solved: solved },
          guideStep: { prompt: a + '이 10이 되려면 오른쪽에서 몇 개를 옮겨야 할까요?', answer: String(needA), hint: '왼쪽 10칸 중 비어 있는 칸을 세어 보세요.' },
          explain: a + '에 ' + needA + '을 옮겨 10을 만든 뒤 남은 ' + restB + '을 더해 ' + ans + '입니다.'
        };
      }
      if (stratId === 'front-ten') {
        return {
          stratLabel: '앞수 10 만들기',
          visual: { type: 'ten-split-bridge', mode: 'add-front', a: a, b: b, splitA: needA, splitB: restB, midVal: 10, ans: ans, solved: solved },
          guideStep: { prompt: a + '과 더해 10을 만들려면 ' + b + '에서 얼마를 갈라야 할까요?', answer: String(needA), hint: a + ' + □ = 10이 되는 수를 찾아요.' },
          explain: b + '를 ' + needA + '과 ' + restB + '로 갈라 (' + a + '+' + needA + ')+' + restB + ' = 10+' + restB + ' = ' + ans
        };
      }
      if (stratId === 'back-ten') {
        return {
          stratLabel: '뒷수 10 만들기',
          visual: { type: 'ten-split-bridge', mode: 'add-back', a: a, b: b, splitA: restA, splitB: needB, midVal: 10, ans: ans, solved: solved },
          guideStep: { prompt: b + '와 더해 10을 만들려면 ' + a + '에서 얼마를 갈라야 할까요?', answer: String(needB), hint: '□ + ' + b + ' = 10이 되는 수를 찾아요.' },
          explain: a + '를 ' + restA + '과 ' + needB + '로 갈라 ' + restA + '+(' + needB + '+' + b + ') = ' + restA + '+10 = ' + ans
        };
      }
      return {
        stratLabel: '수직선 10 점프',
        visual: {
          type: 'jump-number-line', start: a, solved: solved,
          jumps: [
            { label: '+' + needA, land: 10, hideDelta: true, hideLand: false },
            { label: '+' + restB, land: ans, hideDelta: true, hideLand: true }
          ]
        },
        guideStep: { prompt: a + '에서 10까지 가려면 몇 칸 점프해야 할까요?', answer: String(needA), hint: '10이 되려면 ' + a + '에 얼마를 더해야 할까요?' },
        explain: a + '에서 +' + needA + ' 점프해 10, 다시 +' + restB + ' 점프해 ' + ans
      };
    }

    /* 1학년 뺄셈 */
    if (topicId === 'p1-sub-borrow') {
      const ones = a - 10, midTen = 10 - b, rest = b - ones;

      if (stratId === 'double-ten-sub') {
        return {
          stratLabel: '더블 10프레임',
          visual: { type: 'double-ten-frame-move', op: '-', mode: 'ten-first', a: a, b: b, solved: solved },
          guideStep: { prompt: '왼쪽 10개에서 ' + b + '개를 빼면 몇 개 남을까요?', answer: String(midTen), hint: '10 − ' + b + '을 먼저 계산해 보세요.' },
          explain: '10에서 ' + b + '를 먼저 빼면 ' + midTen + ', 원래 ' + ones + '을 더해 ' + ans
        };
      }
      if (stratId === 'ten-first') {
        return {
          stratLabel: '10에서 먼저 빼기',
          visual: { type: 'ten-split-bridge', mode: 'sub-ten', a: a, b: b, splitA: 10, splitB: ones, midVal: midTen, ans: ans, solved: solved },
          guideStep: { prompt: '10에서 ' + b + '를 먼저 빼면 얼마인가요?', answer: String(midTen), hint: '10 − ' + b + '의 값을 구해 보세요.' },
          explain: a + '를 10과 ' + ones + '로 갈라 (10−' + b + ')+' + ones + ' = ' + midTen + '+' + ones + ' = ' + ans
        };
      }
      if (stratId === 'bridge-ten') {
        return {
          stratLabel: '10 만들고 빼기',
          visual: { type: 'ten-split-bridge', mode: 'sub-bridge', a: a, b: b, splitA: ones, splitB: rest, midVal: 10, ans: ans, solved: solved },
          guideStep: { prompt: a + '에서 먼저 ' + ones + '을 빼 10을 만들면, 앞으로 얼마를 더 빼야 할까요?', answer: String(rest), hint: b + '를 ' + ones + '과 □로 가르기 해 보세요.' },
          explain: b + '를 ' + ones + '과 ' + rest + '로 갈라 (' + a + '−' + ones + ')−' + rest + ' = 10−' + rest + ' = ' + ans
        };
      }
      return {
        stratLabel: '수직선 거꾸로 점프',
        visual: {
          type: 'jump-number-line', backward: true, start: a, solved: solved,
          jumps: [
            { label: '−' + ones, land: 10, hideDelta: true, hideLand: false },
            { label: '−' + rest, land: ans, hideDelta: true, hideLand: true }
          ]
        },
        guideStep: { prompt: a + '에서 10까지 거꾸로 몇 칸 점프할까요?', answer: String(ones), hint: a + '의 일의 자리만큼 먼저 빼요.' },
        explain: a + '에서 −' + ones + ' 점프해 10, 다시 −' + rest + ' 점프해 ' + ans
      };
    }

    /* 2학년 두 자리 덧셈 */
    if (topicId === 'p2-add-2d') {
      const aT = Math.floor(a / 10) * 10, aO = a % 10;
      const bT = Math.floor(b / 10) * 10, bO = b % 10;

      if (stratId === 'place-split') {
        return {
          stratLabel: '자릿값 가르기',
          visual: { type: 'place-split-tree', op: '+', a: a, b: b, aT: aT, aO: aO, bT: bT, bO: bO, sumT: aT + bT, sumO: aO + bO, ans: ans, solved: solved },
          guideStep: { prompt: '십의 자리끼리 더한 값(' + aT + ' + ' + bT + ')은 얼마인가요?', answer: String(aT + bT), hint: '파란색 십의 자리끼리 먼저 더해 보세요.' },
          explain: '(' + aT + '+' + bT + ')+(' + aO + '+' + bO + ') = ' + (aT + bT) + '+' + (aO + bO) + ' = ' + ans
        };
      }
      if (stratId === 'round-adjust') {
        const adj = 10 - aO, roundNum = a + adj, step1Val = roundNum + b;
        return {
          stratLabel: '어림수 보정하기',
          visual: { type: 'round-adjust-flow', op: '+', a: a, b: b, roundNum: roundNum, adjust: adj, step1Val: step1Val, ans: ans, solved: solved },
          guideStep: { prompt: roundNum + ' + ' + b + '은 얼마인가요?', answer: String(step1Val), hint: a + '을 ' + roundNum + '으로 먼저 더해 보세요.' },
          explain: a + '을 ' + roundNum + '(+' + adj + ')으로 바꿔 ' + roundNum + '+' + b + '=' + step1Val + ', ' + step1Val + '−' + adj + '=' + ans
        };
      }
      if (stratId === 'partial-vcalc') {
        return {
          stratLabel: '부분합 세로셈',
          visual: { type: 'partial-sum-vcalc', a: a, b: b, onesSum: aO + bO, tensSum: aT + bT, ans: ans, solved: solved },
          guideStep: { prompt: '일의 자리 합(' + aO + ' + ' + bO + ')은 얼마인가요?', answer: String(aO + bO), hint: '일의 자리 두 수를 먼저 더해 첫 줄에 써요.' },
          explain: '일의 자리 합 ' + (aO + bO) + ' + 십의 자리 합 ' + (aT + bT) + ' = ' + ans
        };
      }
      if (stratId === 'hundred-win') {
        const startRow = Math.floor((a - 1) / 10) + 1;
        const endRow = Math.floor((ans - 1) / 10) + 1;
        const rows = Math.max(3, Math.min(4, endRow - startRow + 1));
        const midVal = a + bT;
        return {
          stratLabel: '100수표 길 찾기',
          visual: { type: 'hundred-chart-window', op: '+', start: a, midVal: midVal, end: ans, stepRows: bT / 10, stepCols: bO, startRow: startRow, rows: rows, solved: solved },
          guideStep: { prompt: a + '에서 아래로 ' + (bT / 10) + '칸 내려가면 어떤 수인가요?', answer: String(midVal), hint: '노란색으로 표시된 중간 도착 수(' + a + ' + ' + bT + ')를 확인해 보세요.' },
          explain: a + '에서 아래로 ' + (bT / 10) + '칸(' + midVal + '), 오른쪽으로 ' + bO + '칸 이동하면 ' + ans
        };
      }
      return {
        stratLabel: '수직선 이어 더하기',
        visual: {
          type: 'jump-number-line', start: a, solved: solved,
          jumps: [
            { label: '+' + bT, land: a + bT, hideDelta: false, hideLand: true },
            { label: '+' + bO, land: ans, hideDelta: false, hideLand: true }
          ]
        },
        guideStep: { prompt: a + '에서 +' + bT + ' 점프하면 얼마인가요?', answer: String(a + bT), hint: '십의 자리만 ' + (bT / 10) + ' 커져요.' },
        explain: a + '에서 +' + bT + ' → ' + (a + bT) + ', 다시 +' + bO + ' → ' + ans
      };
    }

    /* 2학년 두 자리 뺄셈 */
    if (topicId === 'p2-sub-2d') {
      const aT = Math.floor(a / 10) * 10, aO = a % 10;
      const bT = Math.floor(b / 10) * 10, bO = b % 10;

      if (stratId === 'round-adjust-sub') {
        const adj = 10 - bO, roundNum = b + adj, step1Val = a - roundNum;
        return {
          stratLabel: '어림수 빼고 돌려주기',
          visual: { type: 'round-adjust-flow', op: '-', a: a, b: b, roundNum: roundNum, adjust: adj, step1Val: step1Val, ans: ans, solved: solved },
          guideStep: { prompt: a + ' − ' + roundNum + '은 얼마인가요?', answer: String(step1Val), hint: roundNum + '을 먼저 뺀 뒤 나중에 ' + adj + '을 돌려줘요.' },
          explain: b + '을 ' + roundNum + '(+' + adj + ')으로 바꿔 ' + a + '−' + roundNum + '=' + step1Val + ', ' + step1Val + '+' + adj + '=' + ans
        };
      }
      if (stratId === 'place-split-sub') {
        const decT = aT - 10, incO = aO + 10;
        return {
          stratLabel: '십 빌려 가르기',
          visual: { type: 'place-split-tree', op: '-', a: a, b: b, aT: decT, aO: incO, bT: bT, bO: bO, sumT: decT - bT, sumO: incO - bO, ans: ans, solved: solved },
          guideStep: { prompt: '십을 빌려 준 뒤 일의 자리 차(' + incO + ' − ' + bO + ')는 얼마인가요?', answer: String(incO - bO), hint: '주황색 ' + incO + '에서 ' + bO + '를 먼저 빼 보세요.' },
          explain: a + '을 ' + decT + '과 ' + incO + '로 갈라 (' + decT + '−' + bT + ')+(' + incO + '−' + bO + ') = ' + (decT - bT) + '+' + (incO - bO) + ' = ' + ans
        };
      }
      if (stratId === 'hundred-win-sub') {
        const endRow = Math.floor((ans - 1) / 10) + 1;
        const startRow = Math.floor((a - 1) / 10) + 1;
        const rows = Math.max(3, Math.min(4, startRow - endRow + 1));
        const midVal = a - bT;
        return {
          stratLabel: '100수표 거꾸로 찾기',
          visual: { type: 'hundred-chart-window', op: '-', start: a, midVal: midVal, end: ans, stepRows: bT / 10, stepCols: -bO, startRow: endRow, rows: rows, solved: solved },
          guideStep: { prompt: a + '에서 위로 ' + (bT / 10) + '칸 올라가면 어떤 수인가요?', answer: String(midVal), hint: '노란색 칸의 수(' + a + ' − ' + bT + ')를 확인해 보세요.' },
          explain: a + '에서 위로 ' + (bT / 10) + '칸(' + midVal + '), 왼쪽으로 ' + bO + '칸 이동하면 ' + ans
        };
      }
      return {
        stratLabel: '수직선 이어 빼기',
        visual: {
          type: 'jump-number-line', backward: true, start: a, solved: solved,
          jumps: [
            { label: '−' + bT, land: a - bT, hideDelta: false, hideLand: true },
            { label: '−' + bO, land: ans, hideDelta: false, hideLand: true }
          ]
        },
        guideStep: { prompt: a + '에서 −' + bT + ' 점프하면 얼마인가요?', answer: String(a - bT), hint: '십의 자리에서 먼저 빼 보세요.' },
        explain: a + '에서 −' + bT + ' → ' + (a - bT) + ', 다시 −' + bO + ' → ' + ans
      };
    }

    /* 2학년 곱셈구구 배열 분배 */
    if (topicId === 'p2-mul-split') {
      const s1 = 5, s2 = a - 5;
      return {
        stratLabel: '5의 묶음 쪼개기',
        visual: { type: 'array-split-grid', a: a, b: b, split1: s1, split2: s2, prod1: s1 * b, prod2: s2 * b, ans: ans, solved: solved },
        guideStep: { prompt: '파란색 영역 5 × ' + b + '은 얼마인가요?', answer: String(s1 * b), hint: '5단 구구단으로 윗부분을 먼저 구해 보세요.' },
        explain: a + '×' + b + ' = (5×' + b + ')+(' + s2 + '×' + b + ') = ' + (s1 * b) + '+' + (s2 * b) + ' = ' + ans
      };
    }

    /* 3학년 세 자리 덧셈 */
    if (topicId === 'p3-add-3d') {
      const aH = Math.floor(a / 100) * 100, aT = Math.floor((a % 100) / 10) * 10, aO = a % 10;
      const bH = Math.floor(b / 100) * 100, bT = Math.floor((b % 100) / 10) * 10, bO = b % 10;

      if (stratId === 'round-adjust-3d') {
        const roundNum = Math.ceil(a / 100) * 100, adj = roundNum - a, step1Val = roundNum + b;
        return {
          stratLabel: '어림수(몇백) 보정',
          visual: { type: 'round-adjust-flow', op: '+', a: a, b: b, roundNum: roundNum, adjust: adj, step1Val: step1Val, ans: ans, solved: solved },
          guideStep: { prompt: roundNum + ' + ' + b + '의 값은 얼마인가요?', answer: String(step1Val), hint: a + '을 ' + roundNum + '으로 먼저 더해 보세요.' },
          explain: a + '을 ' + roundNum + '(+' + adj + ')으로 바꿔 ' + roundNum + '+' + b + '=' + step1Val + ', ' + step1Val + '−' + adj + '=' + ans
        };
      }
      if (stratId === 'partial-vcalc-3d') {
        return {
          stratLabel: '3줄 부분합 세로셈',
          visual: {
            type: 'partial-sum-vcalc', op: '+', a: a, b: b, ans: ans, solved: solved,
            rows: [
              { val: aO + bO, note: '← 일의 자리 합' },
              { val: aT + bT, note: '← 십의 자리 합' },
              { val: aH + bH, note: '← 백의 자리 합' }
            ]
          },
          guideStep: { prompt: '백의 자리 합(' + aH + ' + ' + bH + ')은 얼마인가요?', answer: String(aH + bH), hint: '백의 자리끼리 먼저 더해 보세요.' },
          explain: '일의 자리 ' + (aO + bO) + ' + 십의 자리 ' + (aT + bT) + ' + 백의 자리 ' + (aH + bH) + ' = ' + ans
        };
      }
      if (stratId === 'jump-line-3d') {
        return {
          stratLabel: '수직선 이어 더하기',
          visual: {
            type: 'jump-number-line', start: a, solved: solved,
            jumps: [
              { label: '+' + bH, land: a + bH, hideDelta: false, hideLand: true },
              { label: '+' + bT, land: a + bH + bT, hideDelta: false, hideLand: true },
              { label: '+' + bO, land: ans, hideDelta: false, hideLand: true }
            ]
          },
          guideStep: { prompt: a + '에서 +' + bH + ' 점프하면 얼마인가요?', answer: String(a + bH), hint: '백의 자리만 ' + (bH / 100) + ' 커져요.' },
          explain: a + ' →(+' + bH + ') ' + (a + bH) + ' →(+' + bT + ') ' + (a + bH + bT) + ' →(+' + bO + ') ' + ans
        };
      }
      return {
        stratLabel: '백·십·일 가르기',
        visual: { type: 'place-split-tree', op: '+', a: a, b: b, aH: aH, aT: aT, aO: aO, bH: bH, bT: bT, bO: bO, sumH: aH + bH, sumT: aT + bT, sumO: aO + bO, ans: ans, solved: solved },
        guideStep: { prompt: '십의 자리 합(' + aT + ' + ' + bT + ')은 얼마인가요?', answer: String(aT + bT), hint: '십의 자리끼리 따로 모아 더해 보세요.' },
        explain: '(' + aH + '+' + bH + ')+(' + aT + '+' + bT + ')+(' + aO + '+' + bO + ') = ' + ans
      };
    }

    /* 3학년 세 자리 뺄셈 */
    if (topicId === 'p3-sub-3d') {
      const aH = Math.floor(a / 100) * 100, aT = Math.floor((a % 100) / 10) * 10, aO = a % 10;
      const bH = Math.floor(b / 100) * 100, bT = Math.floor((b % 100) / 10) * 10, bO = b % 10;

      if (stratId === 'round-adjust-3d-sub') {
        const roundNum = Math.ceil(b / 100) * 100, adj = roundNum - b, step1Val = a - roundNum;
        return {
          stratLabel: '어림수 빼고 돌려주기',
          visual: { type: 'round-adjust-flow', op: '-', a: a, b: b, roundNum: roundNum, adjust: adj, step1Val: step1Val, ans: ans, solved: solved },
          guideStep: { prompt: a + ' − ' + roundNum + '은 얼마인가요?', answer: String(step1Val), hint: roundNum + '을 먼저 뺀 뒤 ' + adj + '을 돌려줘요.' },
          explain: b + '을 ' + roundNum + '으로 바꿔 ' + a + '−' + roundNum + '=' + step1Val + ', ' + step1Val + '+' + adj + '=' + ans
        };
      }
      if (stratId === 'place-split-3d-sub') {
        let dH = aH, dT = aT, dO = aO;
        if (dO < bO) { dT -= 10; dO += 10; }
        if (dT < bT) { dH -= 100; dT += 100; }
        return {
          stratLabel: '백·십 빌려 가르기',
          visual: { type: 'place-split-tree', op: '-', a: a, b: b, aH: dH, aT: dT, aO: dO, bH: bH, bT: bT, bO: bO, sumH: dH - bH, sumT: dT - bT, sumO: dO - bO, ans: ans, solved: solved },
          guideStep: { prompt: '빌려 온 뒤 백의 자리 차(' + dH + ' − ' + bH + ')는 얼마인가요?', answer: String(dH - bH), hint: '받아내림 후 남은 백의 자리에서 빼 보세요.' },
          explain: a + '을 ' + dH + ', ' + dT + ', ' + dO + '로 갈라 자리별로 빼면 ' + ans
        };
      }
      return {
        stratLabel: '수직선 이어 빼기',
        visual: {
          type: 'jump-number-line', backward: true, start: a, solved: solved,
          jumps: [
            { label: '−' + bH, land: a - bH, hideDelta: false, hideLand: true },
            { label: '−' + bT, land: a - bH - bT, hideDelta: false, hideLand: true },
            { label: '−' + bO, land: ans, hideDelta: false, hideLand: true }
          ]
        },
        guideStep: { prompt: a + '에서 −' + bH + ' 점프하면 얼마인가요?', answer: String(a - bH), hint: '백의 자리에서 먼저 빼 보세요.' },
        explain: a + ' →(−' + bH + ') ' + (a - bH) + ' →(−' + bT + ') ' + (a - bH - bT) + ' →(−' + bO + ') ' + ans
      };
    }

    /* 3학년 두 자리 × 한 자리 */
    if (topicId === 'p3-mul-2d1d') {
      const aT = Math.floor(a / 10) * 10, aO = a % 10;
      if (stratId === 'partial-mul') {
        return {
          stratLabel: '부분곱 세로셈',
          visual: {
            type: 'partial-sum-vcalc', op: '×', a: a, b: b, ans: ans, solved: solved,
            rows: [
              { val: aO * b, note: '← ' + aO + ' × ' + b },
              { val: aT * b, note: '← ' + aT + ' × ' + b }
            ]
          },
          guideStep: { prompt: aT + ' × ' + b + '은 얼마인가요?', answer: String(aT * b), hint: (aT / 10) + ' × ' + b + '에 0을 하나 붙여 보세요.' },
          explain: '(' + aO + '×' + b + ')=' + (aO * b) + ', (' + aT + '×' + b + ')=' + (aT * b) + ' → 합 ' + ans
        };
      }
      return {
        stratLabel: '넓이 모델 분배',
        visual: { type: 'area-mul-box', aT: aT, aO: aO, b: b, solved: solved },
        guideStep: { prompt: '왼쪽 칸 ' + aT + ' × ' + b + '은 얼마인가요?', answer: String(aT * b), hint: '십의 자리 ' + aT + '에 ' + b + '을 먼저 곱해요.' },
        explain: '(' + aT + '×' + b + ')+(' + aO + '×' + b + ') = ' + (aT * b) + '+' + (aO * b) + ' = ' + ans
      };
    }

    /* 3학년 나눗셈 */
    if (stratId === 'fact-tri') {
      return {
        stratLabel: '곱셈·나눗셈 관계 삼각형',
        visual: { type: 'fact-triangle', top: a, left: b, right: ans, hide: 'right', solved: solved },
        guideStep: { prompt: b + '에 얼마를 곱하면 ' + a + '가 되나요?', answer: String(ans), hint: b + '단 곱셈구구를 떠올려 보세요.' },
        explain: b + ' × ' + ans + ' = ' + a + ' 이므로 ' + a + ' ÷ ' + b + ' = ' + ans
      };
    }
    return {
      stratLabel: '똑같이 묶어 나누기',
      visual: { type: 'div-group-tray', total: a, groups: b, perGroup: ans, solved: solved },
      guideStep: { prompt: '한 묶음(접시 1개)에 점이 몇 개 들어있나요?', answer: String(ans), hint: '초록 상자 한 칸 안의 점을 세어 보세요.' },
      explain: a + '개를 ' + b + '묶음으로 똑같이 나누면 한 묶음에 ' + ans + '개입니다.'
    };
  }

  function makeQuestion(rng, topic, stratIds, compareMode, solved) {
    const usePair = compareMode && stratIds.length >= 2;
    const activeStrats = usePair ? stratIds.slice(0, 2) : [rng.pick(stratIds)];
    const nums = pickNumbers(rng, topic.id, activeStrats);
    const expr = nums.a + ' ' + (nums.op === '-' ? '−' : nums.op) + ' ' + nums.b;
    const primary = buildStrategyView(topic.id, activeStrats[0], nums, !!solved);
    const secondary = usePair ? buildStrategyView(topic.id, activeStrats[1], nums, !!solved) : null;

    return {
      fp: 'pd:' + topic.id + ':' + activeStrats.join('+') + ':' + nums.a + nums.op + nums.b,
      gradeLabel: topic.grade + '학년 원리 연산',
      drillTopicId: topic.id,
      principleStrategy: activeStrats.join('+'),
      isPrincipleDrill: true,
      sourceTag: '원리 · ' + primary.stratLabel,
      level: 2,
      expr: expr,
      stratLabel: usePair ? (primary.stratLabel + ' vs ' + secondary.stratLabel) : primary.stratLabel,
      compareMode: usePair,
      primaryView: primary,
      secondaryView: secondary,
      guideStep: primary.guideStep || null,
      prompt: '<b>' + expr + '</b>을 <b>[' + primary.stratLabel + ']</b> 방법으로 계산해 보세요.',
      speechText: expr + '을 ' + primary.stratLabel + ' 방법으로 계산해 보세요.',
      visual: primary.visual,
      inputType: 'keypad',
      answer: String(nums.ans),
      answerDisplay: String(nums.ans),
      hints: [
        (primary.guideStep && primary.guideStep.hint) || '그림 속 빈칸을 차례대로 채우며 계산해 보세요.',
        primary.explain
      ],
      explanation: usePair
        ? ('[방법1] ' + primary.explain + ' / [방법2] ' + secondary.explain)
        : primary.explain,
      parentTip: '정답을 빨리 맞히는 것보다 빈칸의 중간 과정을 소리 내어 설명하도록 도와주세요.'
    };
  }

  function makeVariant(wrongItem, rng, usedFps) {
    const tid = (wrongItem && (wrongItem.drillTopicId || (wrongItem.question && wrongItem.question.drillTopicId))) || '';
    if (!hasTopic(tid)) return null;
    const topic = getTopic(tid);
    const rawStrat = (wrongItem && (wrongItem.principleStrategy || (wrongItem.question && wrongItem.question.principleStrategy))) || '';
    const validIds = topic.strategies.map(function (s) { return s.id; });
    let stratIds = rawStrat ? rawStrat.split('+').filter(function (id) { return validIds.indexOf(id) !== -1; }) : [];
    if (!stratIds.length) stratIds = [validIds[0]];
    const useCompare = stratIds.length >= 2;

    let chosen = null;
    for (let attempt = 0; attempt < 24; attempt++) {
      chosen = makeQuestion(rng, topic, stratIds, useCompare, false);
      if (!usedFps || !usedFps[chosen.fp]) {
        if (usedFps) usedFps[chosen.fp] = true;
        break;
      }
    }
    return chosen;
  }

  function buildRound(opts) {
    opts = opts || {};
    const topic = getTopic(opts.topicId || 'p1-add-carry');
    const validIds = topic.strategies.map(function (s) { return s.id; });
    let stratIds = (opts.strategyIds || []).filter(function (id) { return validIds.indexOf(id) !== -1; });
    if (!stratIds.length) stratIds = [validIds[0]];

    const compareMode = !!opts.compareMode && stratIds.length >= 2;
    const count = Math.max(2, Math.min(12, Number(opts.count || (compareMode ? 3 : 6))));
    const seed = opts.seed || MathBank.prng.makeCode('PR');
    const rng = MathBank.prng.create(seed);
    const usedFps = opts.sharedUsedFps || {};

    const exampleQ = opts.showExample !== false
      ? makeQuestion(rng, topic, stratIds, compareMode, true)
      : null;
    if (exampleQ) usedFps[exampleQ.fp] = true;

    const questions = [];
    for (let i = 0; i < count; i++) {
      const targetStrats = compareMode ? stratIds.slice(0, 2) : [stratIds[i % stratIds.length]];
      let q = null;
      for (let attempt = 0; attempt < 24; attempt++) {
        q = makeQuestion(rng, topic, targetStrats, compareMode, false);
        if (!usedFps[q.fp]) {
          usedFps[q.fp] = true;
          break;
        }
      }
      q.num = i + 1;
      questions.push(q);
    }

    const stratNames = stratIds.map(function (id) {
      const s = topic.strategies.find(function (x) { return x.id === id; });
      return s ? s.label : id;
    });

    return {
      seed: seed,
      roundNo: opts.roundNo || 1,
      title: topic.shortLabel + (compareMode ? ' · 2가지 방법 비교' : ''),
      ribbonLabel: '초등 ' + topic.grade + '학년 · 원리·전략 연산 드릴',
      subtitle: stratNames.join(' · ') + ' (' + count + '문항)',
      unitIds: [],
      isPrincipleDrill: true,
      compareMode: compareMode,
      exampleQuestion: exampleQ,
      layout: 'principle-drill',
      includeConcept: false,
      theme: topic.theme,
      questions: questions
    };
  }

  function buildBatch(opts) {
    const n = Math.max(1, Math.min(7, Number(opts.roundsCount || 1)));
    const baseSeed = opts.seed || MathBank.prng.makeCode('PR');
    const sharedUsedFps = {};
    const rounds = [];
    for (let r = 1; r <= n; r++) {
      rounds.push(buildRound(Object.assign({}, opts, {
        seed: n === 1 ? baseSeed : (baseSeed + '-R' + r),
        roundNo: r,
        sharedUsedFps: sharedUsedFps
      })));
    }
    return rounds;
  }

  MathBank.principleDrill = {
    TOPICS: TOPICS,
    hasTopic: hasTopic,
    getTopic: getTopic,
    getTopicsByGrade: getTopicsByGrade,
    makeVariant: makeVariant,
    buildRound: buildRound,
    buildBatch: buildBatch
  };
})(window);
