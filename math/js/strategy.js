/* =========================================================
   js/strategy.js · 가로셈 다중 풀이 전략 & 세로셈 받아올림/내림 계산기
   교과서 2-1 3단원(p.64~81)의 모든 풀이 방법을 단계별 빈칸으로 분해
   ========================================================= */
(function (global) {
  'use strict';
  const SemApp = (global.SemApp = global.SemApp || {});

  /**
   * 세로셈 자릿수 및 받아올림/받아내림 보조칸 정답 산출
   * @param {number} a - 첫 번째 수 (10..99)
   * @param {number} b - 두 번째 수 (1..99)
   * @param {'+'|'-'} op
   */
  function buildVerticalMeta(a, b, op) {
    const aT = Math.floor(a / 10);
    const aO = a % 10;
    const bT = Math.floor(b / 10);
    const bO = b % 10;

    if (op === '+') {
      const sum = a + b;
      const onesSum = aO + bO;
      const carryToTens = onesSum >= 10 ? 1 : 0;
      const tensSum = aT + bT + carryToTens;
      const carryToHundreds = tensSum >= 10 ? 1 : 0;

      const ansH = Math.floor(sum / 100);
      const ansT = Math.floor((sum % 100) / 10);
      const ansO = sum % 10;

      return {
        op: '+',
        a: a, b: b, answer: sum,
        aT: aT, aO: aO, bT: bT, bO: bO,
        needsCarryTens: carryToTens === 1,
        needsCarryHundreds: carryToHundreds === 1,
        carryTens: carryToTens,
        carryHundreds: carryToHundreds,
        ansH: ansH, ansT: ansT, ansO: ansO,
        hasHundreds: sum >= 100
      };
    } else {
      const diff = a - b;
      const needsBorrow = aO < bO;
      const newTens = needsBorrow ? aT - 1 : aT;
      const borrowedOnes = needsBorrow ? 10 : 0;
      const ansT = Math.floor(diff / 10);
      const ansO = diff % 10;

      return {
        op: '-',
        a: a, b: b, answer: diff,
        aT: aT, aO: aO, bT: bT, bO: bO,
        needsBorrow: needsBorrow,
        newTens: newTens,
        borrowedOnes: borrowedOnes,
        ansH: 0, ansT: ansT, ansO: ansO,
        hasHundreds: false
      };
    }
  }

  /**
   * 가로셈 다중 전략 생성 (같은 문제에 대해 2~3가지 풀이 방법을 단계별로 제공)
   */
  function buildHorizontalStrategies(a, b, op) {
    const strategies = [];

    if (op === '+') {
      const ans = a + b;
      const aO = a % 10;
      const aT = Math.floor(a / 10) * 10;
      const bO = b % 10;
      const bT = Math.floor(b / 10) * 10;

      // 전략 1: 몇십(10) 만들어 더하기 (가르기/모으기 · 교과서 p.65, 67 구슬 수판)
      const ko = SemApp.ko;
      const needForTen = aO === 0 ? 0 : (10 - aO);
      if (needForTen > 0 && b >= needForTen) {
        const nextTen = a + needForTen;
        const remain = b - needForTen;
        strategies.push({
          id: 'make10',
          label: '몇십 만들기 (가르기)',
          desc: a + '에 ' + ko.w(needForTen, '을/를') + ' 먼저 더해 몇십을 만든 뒤, 남은 수를 더해 보세요.',
          steps: [
            { text: ko.w(b, '을/를') + ' ' + ko.w(needForTen, '과/와'), blank: remain, suffix: ko.j(remain, '으로/로') + ' 가르기' },
            { text: a + ' + ' + needForTen + ' =', blank: nextTen, suffix: '' },
            { text: '위 결과 + 남은 수 =', blank: ans, suffix: '' }
          ]
        });
      }

      // 전략 2: 가까운 몇십을 더하고 빼기 (어림수 보정 · 교과서 p.67 수 배열표)
      if (b >= 11 && bO >= 5) {
        const roundB = Math.ceil(b / 10) * 10;
        const over = roundB - b;
        const mid = a + roundB;
        strategies.push({
          id: 'roundAdjust',
          label: roundB + ' 더하고 ' + over + ' 빼기',
          desc: b + ' 대신 가까운 ' + ko.w(roundB, '을/를') + ' 먼저 더한 뒤, 더 많이 더한 ' + ko.w(over, '을/를') + ' 빼 보세요.',
          steps: [
            { text: a + ' + ' + roundB + ' =', blank: mid, suffix: '' },
            { text: '1단계 결과 - ' + over + ' =', blank: ans, suffix: '' }
          ]
        });
      } else if (a >= 11 && aO >= 5) {
        const roundA = Math.ceil(a / 10) * 10;
        const over = roundA - a;
        const mid = roundA + b;
        strategies.push({
          id: 'roundAdjust',
          label: ko.w(roundA, '으로/로') + ' 바꾸어 더하기',
          desc: a + ' 대신 가까운 ' + ko.w(roundA, '을/를') + ' 먼저 더한 뒤, 더 많이 더한 ' + ko.w(over, '을/를') + ' 빼 보세요.',
          steps: [
            { text: roundA + ' + ' + b + ' =', blank: mid, suffix: '' },
            { text: '1단계 결과 - ' + over + ' =', blank: ans, suffix: '' }
          ]
        });
      }

      // 전략 3: 앞자리(십의 자리)와 일의 자리 따로 더하기 (교과서 p.65, 69 수 모형)
      if (a >= 10) {
        const tensSum = aT + bT;
        const onesSum = aO + bO;
        strategies.push({
          id: 'placeSplit',
          label: '십·일의 자리 따로',
          desc: '십의 자리끼리(' + aT + '+' + bT + '), 일의 자리끼리(' + aO + '+' + bO + ') 따로 더해 합쳐 보세요.',
          steps: [
            { text: aT + ' + ' + bT + ' =', blank: tensSum, suffix: '' },
            { text: aO + ' + ' + bO + ' =', blank: onesSum, suffix: '' },
            { text: '두 결과 합치기 =', blank: ans, suffix: '' }
          ]
        });
      }
    } else {
      // 뺄셈 가로셈 전략 (교과서 p.75, 81)
      const ko = SemApp.ko;
      const ans = a - b;
      const aO = a % 10;
      const bO = b % 10;
      const bT = Math.floor(b / 10) * 10;

      // 전략 1: 가까운 몇십을 먼저 빼고 더하기 (교과서 p.75 선택2 수 배열표)
      if (b >= 11 && bO >= 5) {
        const roundB = Math.ceil(b / 10) * 10;
        const extra = roundB - b;
        const mid = a - roundB;
        if (mid >= 0) {
          strategies.push({
            id: 'roundAdjustSub',
            label: roundB + ' 빼고 ' + extra + ' 더하기',
            desc: a + '에서 가까운 ' + ko.w(roundB, '을/를') + ' 먼저 뺀 뒤, 더 많이 뺀 ' + ko.w(extra, '을/를') + ' 더해 보세요.',
            steps: [
              { text: a + ' - ' + roundB + ' =', blank: mid, suffix: '' },
              { text: '1단계 결과 + ' + extra + ' =', blank: ans, suffix: '' }
            ]
          });
        }
      }

      // 전략 2: 펭귄 막대 밀기 (같은 수 더해 몇십 빼기 · 교과서 p.75 선택3)
      if (bO > 0) {
        const shift = 10 - bO;
        const shiftedA = a + shift;
        const shiftedB = b + shift;
        strategies.push({
          id: 'slideBar',
          label: shift + '씩 밀어서 빼기',
          desc: '두 수에 똑같이 ' + ko.w(shift, '을/를') + ' 더해 몇십을 빼는 쉬운 식으로 바꾸어 계산해 보세요.',
          steps: [
            { text: a + ' + ' + shift + ' =', blank: shiftedA, suffix: ',  ' + b + ' + ' + shift + ' = ' + shiftedB },
            { text: '1단계 결과 - ' + shiftedB + ' =', blank: ans, suffix: '' }
          ]
        });
      }

      // 전략 3: 쪼개어 차례로 빼기 (십의 자리 빼고 → 일의 자리 빼기)
      if (b >= 10 && bO > 0) {
        const mid = a - bT;
        strategies.push({
          id: 'splitSub',
          label: '차례로 쪼개 빼기',
          desc: ko.w(bT, '을/를') + ' 먼저 빼고, 이어서 ' + ko.w(bO, '을/를') + ' 마저 빼 보세요.',
          steps: [
            { text: a + ' - ' + bT + ' =', blank: mid, suffix: '' },
            { text: '1단계 결과 - ' + bO + ' =', blank: ans, suffix: '' }
          ]
        });
      } else if (b < 10 && aO < b) {
        const firstPart = aO;
        const secondPart = b - aO;
        const mid = a - firstPart;
        if (firstPart > 0) {
          strategies.push({
            id: 'splitSub',
            label: '갈라서 빼기',
            desc: ko.w(b, '을/를') + ' ' + ko.w(firstPart, '과/와') + ' ' + ko.w(secondPart, '으로/로') + ' 갈라 몇십을 만든 뒤 빼 보세요.',
            steps: [
              { text: a + ' - ' + firstPart + ' =', blank: mid, suffix: '' },
              { text: '1단계 결과 - ' + secondPart + ' =', blank: ans, suffix: '' }
            ]
          });
        }
      }
    }

    return strategies;
  }

  SemApp.strategy = {
    buildVerticalMeta: buildVerticalMeta,
    buildHorizontalStrategies: buildHorizontalStrategies
  };
})(window);
