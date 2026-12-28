/* =========================================================
   js/core/drill-principle.js · 원리·전략 연산 드릴 엔진 (1·2·3학년 통합 개편판)
   - 기존 drill-bank.js(순수 연산)와 완전 분리된 독립 모듈
   - 1·2·3학년 9주제 · 25전략 전체: 아이 눈높이 전략명 · 한 줄 가이드 · 로봇 코칭 대사
   - 전 전략 가로 3~4단계 예시 카드(exampleCards) + 6문항 3단계 점진적 자립(따라하기→스스로→도전)
   - 복수 전략 선택 시 전략별 예시(exampleMap) 자동 생성으로 1쪽 1전략 집중 인쇄 지원
   - 25개 전략 전체 다단계 빈칸 릴레이(steps[]) + 개념 설명 코칭(conceptIntro) + 오답 변형(makeVariant) 완전 호환
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

  const THEME_P1 = { main: '#10B981', dark: '#047857', soft: '#ECFDF5', border: '#6EE7B7' };
  const THEME_P2 = { main: '#4F46E5', dark: '#3730A3', soft: '#EEF2FF', border: '#A5B4FC' };
  const THEME_MUL = { main: '#8B5CF6', dark: '#6D28D9', soft: '#F5F3FF', border: '#C4B5FD' };
  const THEME_P3_AS = { main: '#2563EB', dark: '#1D4ED8', soft: '#EFF6FF', border: '#93C5FD' };
  const THEME_P3_MD = { main: '#D97706', dark: '#B45309', soft: '#FFFBEB', border: '#FCD34D' };

  function josa(val, pair) {
    if (MathBank.ko && typeof MathBank.ko.j === 'function') {
      return MathBank.ko.j(val, pair);
    }
    const n = Math.abs(Math.floor(Number(val)));
    let hasB = false;
    let isR = false;
    if (!isNaN(n)) {
      const last = n % 10;
      if (last === 0 || last === 3 || last === 6) hasB = true;
      else if (last === 1 || last === 7 || last === 8) { hasB = true; isR = true; }
    }
    const parts = String(pair || '').split('/');
    if (pair === '으로/로') return (hasB && !isR) ? '으로' : '로';
    return hasB ? (parts[0] || '') : (parts[1] || parts[0] || '');
  }

  function w(val, pair) {
    return String(val) + josa(val, pair);
  }

  function opWord(op) {
    if (op === '+') return '더하기';
    if (op === '-' || op === '−') return '빼기';
    if (op === '×') return '곱하기';
    if (op === '÷') return '나누기';
    return '';
  }

  function exprSpoken(nums) {
    return nums.a + ' ' + opWord(nums.op) + ' ' + nums.b;
  }

  function mkStep(cfg) {
    return {
      label: cfg.label || '단계',
      prompt: cfg.prompt || '',
      shortPrompt: cfg.shortPrompt || cfg.prompt || '',
      speech: cfg.speech || cfg.prompt || '',
      shortSpeech: cfg.shortSpeech || cfg.speech || cfg.shortPrompt || cfg.prompt || '',
      answer: String(cfg.answer),
      hint: cfg.hint || '',
      hintSpeech: cfg.hintSpeech || cfg.hint || '',
      praise: cfg.praise || ''
    };
  }

  const TOPICS = [
    /* 1학년 */
    {
      id: 'p1-add-carry',
      grade: 1,
      label: '한 자리 + 한 자리 (받아올림)',
      shortLabel: '한 자리 덧셈',
      theme: THEME_P1,
      strategies: [
        {
          id: 'double-ten',
          label: '10칸 판으로 10 만들기',
          guide: '오른쪽에서 빈칸만큼 옮겨 10을 채우고 남은 수 더하기!',
          robotTip: '10칸 판을 꽉 채우면\n10 + 몇이 되어 쉬워요!'
        },
        {
          id: 'front-ten',
          label: '앞수 10 만들기',
          guide: '뒤에 있는 수를 갈라서 앞수를 먼저 10으로 만들기!',
          robotTip: '앞수에 10 짝꿍을 더해\n먼저 10을 만들어요!'
        },
        {
          id: 'back-ten',
          label: '뒷수 10 만들기',
          guide: '앞에 있는 수를 갈라서 뒷수를 먼저 10으로 만들기!',
          robotTip: '뒷수에 10 짝꿍을 더해\n먼저 10을 만들어요!'
        },
        {
          id: 'jump-line',
          label: '수직선 10 점프',
          guide: '10에 잠깐 쉬었다가 남은 칸을 이어서 점프하기!',
          robotTip: '10까지 먼저 점프하고\n남은 칸을 마저 뛰어요!'
        }
      ]
    },
    {
      id: 'p1-sub-borrow',
      grade: 1,
      label: '십몇 − 한 자리 (받아내림)',
      shortLabel: '받아내림 뺄셈',
      theme: THEME_P1,
      strategies: [
        {
          id: 'double-ten-sub',
          label: '10칸 판에서 먼저 빼기',
          guide: '왼쪽 10개에서 먼저 빼고, 오른쪽 낱개와 합치기!',
          robotTip: '10에서 먼저 빼고\n원래 낱개를 합쳐요!'
        },
        {
          id: 'ten-first',
          label: '10에서 먼저 빼기',
          guide: '10과 낱개로 가른 뒤, 10에서 먼저 빼고 낱개 더하기!',
          robotTip: '10에서 먼저 빼고\n남겨 둔 낱개를 더해요!'
        },
        {
          id: 'bridge-ten',
          label: '10 만들고 더 빼기',
          guide: '낱개만큼 먼저 빼서 10을 만든 뒤 나머지 더 빼기!',
          robotTip: '먼저 10을 만든 다음\n남은 만큼 더 빼요!'
        },
        {
          id: 'jump-line-sub',
          label: '수직선 거꾸로 10 점프',
          guide: '거꾸로 10까지 먼저 점프하고 남은 칸 더 뒤로 가기!',
          robotTip: '10까지 뒤로 점프하고\n남은 칸을 마저 빼요!'
        }
      ]
    },
    /* 2학년 */
    {
      id: 'p2-add-2d',
      grade: 2,
      label: '두 자리 + 두 자리 (여러 방법)',
      shortLabel: '두 자리 수 덧셈',
      theme: THEME_P2,
      strategies: [
        {
          id: 'place-split',
          label: '십끼리 · 일끼리 더하기',
          guide: '십은 십끼리, 일은 일끼리 따로 더하고 모으기!',
          robotTip: '십은 십끼리! 일은 일끼리!\n따로 더해서 합쳐봐요!'
        },
        {
          id: 'carry-vcalc',
          label: '받아올림 세로셈',
          guide: '일의 자리부터 더하고, 10이 넘으면 십의 자리 위에 1 올려 쓰기!',
          robotTip: '일의 자리 합이 10이 넘으면\n십의 자리에 1을 올려요!'
        },
        {
          id: 'jump-line',
          label: '수직선 이어 더하기',
          guide: '십의 자리만큼 크게 점프하고, 일의 자리 이어 뛰기!',
          robotTip: '몇십만큼 크게 점프하고\n낱개만큼 마저 뛰어요!'
        },
        {
          id: 'round-adjust',
          label: '몇십으로 바꾸어 더하기',
          guide: '가까운 몇십으로 먼저 더하고, 더해준 만큼 빼기!',
          robotTip: '30, 40 같은 몇십으로\n쉽게 더하고 보탠 만큼 빼요!'
        },
        {
          id: 'hundred-win',
          label: '100수표 길 찾기',
          guide: '아래로 10씩 내려가고, 오른쪽으로 1씩 이동하기!',
          robotTip: '아래 한 칸은 +10,\n오른쪽 한 칸은 +1이에요!'
        }
      ]
    },
    {
      id: 'p2-sub-2d',
      grade: 2,
      label: '두 자리 − 두 자리 (여러 방법)',
      shortLabel: '두 자리 수 뺄셈',
      theme: THEME_P2,
      strategies: [
        {
          id: 'borrow-vcalc',
          label: '받아내림 세로셈',
          guide: '일의 자리에서 못 빼면 십의 자리에서 10을 빌려와 계산하기!',
          robotTip: '십의 자리에 빗금 긋고 1 줄인 뒤,\n일의 자리에 10을 빌려와요!'
        },
        {
          id: 'jump-line-sub',
          label: '수직선 이어 빼기',
          guide: '십의 자리만큼 크게 뒤로 가고, 일의 자리 마저 빼기!',
          robotTip: '몇십만큼 크게 뒤로 가고\n낱개만큼 마저 빼요!'
        },
        {
          id: 'round-adjust-sub',
          label: '몇십으로 크게 빼고 돌려주기',
          guide: '가까운 몇십으로 먼저 빼고, 더 뺀 만큼 돌려주기!',
          robotTip: '몇십으로 쉽게 뺀 뒤\n더 뺀 만큼 꼭 돌려줘요!'
        },
        {
          id: 'place-split-sub',
          label: '십 하나 빌려와 빼기',
          guide: '십에서 10을 일의 자리에 빌려준 뒤 자리별로 빼고 합치기!',
          robotTip: '십에서 10을 빌려오면\n자리별로 쏙쏙 빠져요!'
        },
        {
          id: 'hundred-win-sub',
          label: '100수표 거꾸로 찾기',
          guide: '위로 10씩 올라가고, 왼쪽으로 1씩 이동하기!',
          robotTip: '위 한 칸은 −10,\n왼쪽 한 칸은 −1이에요!'
        }
      ]
    },
    {
      id: 'p2-mul-split',
      grade: 2,
      label: '곱셈구구 6~9단 (묶음 분배)',
      shortLabel: '곱셈구구 쪼개기',
      theme: THEME_MUL,
      strategies: [
        {
          id: 'array-split',
          label: '5의 묶음으로 쪼개기',
          guide: '쉬운 5줄과 나머지 줄로 나누어 곱한 뒤 모으기!',
          robotTip: '어려운 단은 쉬운 5단과\n나머지로 쪼개면 쉬워요!'
        },
        {
          id: 'ten-minus-split',
          label: '10의 묶음에서 빼기',
          guide: '쉬운 10줄에서 남는 줄만큼 빼서 8·9단 빠르게 구하기!',
          robotTip: '8단·9단은 쉬운 10단에서\n몇 줄만 빼면 금방 나와요!'
        }
      ]
    },
    /* 3학년 */
    {
      id: 'p3-add-3d',
      grade: 3,
      label: '세 자리 + 세 자리 (여러 방법)',
      shortLabel: '세 자리 수 덧셈',
      theme: THEME_P3_AS,
      strategies: [
        {
          id: 'place-split-3d',
          label: '백·십·일 끼리 더하기',
          guide: '백은 백끼리, 십은 십끼리, 일은 일끼리 따로 더하고 모으기!',
          robotTip: '백, 십, 일 따로 더하고\n마지막에 하나로 모아요!'
        },
        {
          id: 'carry-vcalc-3d-1',
          label: '받아올림 세로셈 (1번)',
          guide: '일 또는 십의 자리 중 받아올림이 한 번 있는 세로셈 차근차근 익히기!',
          robotTip: '10이 넘는 자리가 딱 한 곳!\n어디서 1이 올라가는지 찾아봐요!'
        },
        {
          id: 'carry-vcalc-3d-2',
          label: '받아올림 세로셈 (2번)',
          guide: '일의 자리와 십의 자리 모두 받아올림이 있는 세로셈 완성하기!',
          robotTip: '일에서도 올림, 십에서도 올림!\n올라온 1을 두 번 다 꼭 더해요!'
        },
        {
          id: 'round-adjust-3d',
          label: '몇백으로 바꾸어 더하기',
          guide: '가까운 몇백으로 먼저 더하고, 더해준 만큼 빼기!',
          robotTip: '200, 300 같은 몇백으로\n쉽게 더하고 보탠 만큼 빼요!'
        },
        {
          id: 'jump-line-3d',
          label: '수직선 이어 더하기',
          guide: '백 → 십 → 일 순서로 큰 자리부터 차례대로 점프하기!',
          robotTip: '백, 십, 일 순서대로\n큰 점프부터 뛰어봐요!'
        }
      ]
    },
    {
      id: 'p3-sub-3d',
      grade: 3,
      label: '세 자리 − 세 자리 (여러 방법)',
      shortLabel: '세 자리 수 뺄셈',
      theme: THEME_P3_AS,
      strategies: [
        {
          id: 'borrow-vcalc-3d-1',
          label: '받아내림 세로셈 (1번)',
          guide: '일 또는 십의 자리 중 받아내림이 한 번 있는 세로셈 차근차근 익히기!',
          robotTip: '못 빼는 자리가 딱 한 곳!\n윗자리에 빗금 긋고 10을 빌려와요!'
        },
        {
          id: 'borrow-vcalc-3d-2',
          label: '받아내림 세로셈 (2번)',
          guide: '일·십의 자리 모두 받아내림(0 포함)이 있는 세로셈 완성하기!',
          robotTip: '두 번 받아내림도 차근차근!\n십의 자리가 0이면 백에서 빌려와요!'
        },
        {
          id: 'jump-line-3d-sub',
          label: '수직선 이어 빼기',
          guide: '백 → 십 → 일 순서로 큰 자리부터 거꾸로 점프하기!',
          robotTip: '백, 십, 일 순서대로\n큰 점프부터 뒤로 가요!'
        },
        {
          id: 'round-adjust-3d-sub',
          label: '몇백으로 크게 빼고 돌려주기',
          guide: '가까운 몇백으로 먼저 빼고, 더 뺀 만큼 돌려주기!',
          robotTip: '몇백으로 쉽게 뺀 뒤\n더 뺀 만큼 꼭 돌려줘요!'
        },
        {
          id: 'place-split-3d-sub',
          label: '백·십 빌려와 빼기',
          guide: '모자라는 자리에 미리 빌려온 뒤 자리별로 빼고 합치기!',
          robotTip: '모자라는 자리에 빌려오면\n백·십·일이 쏙쏙 빠져요!'
        }
      ]
    },
    {
      id: 'p3-mul-2d1d',
      grade: 3,
      label: '두 자리 × 한 자리 (자릿값 분배·세로셈)',
      shortLabel: '두 자리 × 한 자리',
      theme: THEME_P3_MD,
      strategies: [
        {
          id: 'area-mul',
          label: '십·일 나누어 곱하기',
          guide: '십의 자리와 일의 자리로 나누어 곱한 뒤 모으기!',
          robotTip: '십의 자리 곱과 일의 자리 곱을\n따로 구해서 합쳐요!'
        },
        {
          id: 'partial-mul',
          label: '두 줄 부분곱 세로셈',
          guide: '일의 자리 곱과 십의 자리 곱을 자리 맞춰 두 줄로 써서 모으기!',
          robotTip: '일 곱하기 한 줄, 십 곱하기 한 줄!\n자리를 맞춰 더하면 정답!'
        },
        {
          id: 'carry-mul',
          label: '받아올림 세로셈',
          guide: '일의 자리부터 곱하고, 올라온 수는 십의 자리를 곱한 뒤 더하기!',
          robotTip: '십의 자리를 먼저 곱하고,\n올라온 수를 나중에 더해요!'
        }
      ]
    },
    {
      id: 'p3-div-basic',
      grade: 3,
      label: '나눗셈 기초 (묶음·덜어내기·곱셈 관계)',
      shortLabel: '나눗셈 기초 원리',
      theme: THEME_P3_MD,
      strategies: [
        {
          id: 'div-tray',
          label: '똑같이 묶어 나누기',
          guide: '전체를 똑같이 나누어 담고 곱셈식으로 몫 확인하기!',
          robotTip: '한 접시에 몇 개씩 들어갈지\n곱셈구구로 확인해 봐요!'
        },
        {
          id: 'div-sub',
          label: '똑같이 덜어내기',
          guide: '0이 될 때까지 같은 수씩 몇 번 덜어낼 수 있는지 세어 몫 찾기!',
          robotTip: '0이 될 때까지 똑같이\n몇 번 뺐는지 세어봐요!'
        },
        {
          id: 'fact-tri',
          label: '곱셈·나눗셈 관계 삼각형',
          guide: '곱셈구구를 거꾸로 떠올려 나눗셈의 몫 바로 찾기!',
          robotTip: '곱셈구구를 거꾸로 생각하면\n나눗셈 몫이 바로 나와요!'
        }
      ]
    }
  ];

  const LEGACY_STRAT_MAP = {
    'partial-vcalc': 'carry-vcalc',
    'partial-vcalc-3d': 'carry-vcalc-3d-1',
    'carry-vcalc-3d': 'carry-vcalc-3d-1',
    'borrow-vcalc-3d': 'borrow-vcalc-3d-1'
  };

  function normalizeStratId(id) {
    return LEGACY_STRAT_MAP[id] || id;
  }

  function hasTopic(id) {
    return TOPICS.some(function (t) { return t.id === id; });
  }

  function getTopic(id) {
    return TOPICS.find(function (t) { return t.id === id; }) || TOPICS[0];
  }

  function getTopicsByGrade(grade) {
    return TOPICS.filter(function (t) { return t.grade === Number(grade); });
  }

  function getStrategyMeta(topicId, stratId) {
    const sid = normalizeStratId(stratId);
    const topic = getTopic(topicId);
    const found = (topic.strategies || []).find(function (s) { return s.id === sid; });
    return found || (topic.strategies && topic.strategies[0]) || { id: sid, label: sid, guide: '', robotTip: '' };
  }

  function pickNumbers(rng, topicId, stratIds, scaffold) {
    const has = function (sid) { return stratIds.indexOf(sid) !== -1; };

    if (topicId === 'p1-add-carry') {
      if (has('back-ten') && !has('front-ten')) {
        const b = rng.int(7, 9);
        const minA = Math.max(3, 11 - b);
        const maxA = Math.max(minA, b - 1);
        const a = rng.int(minA, maxA);
        return { a: a, b: b, op: '+', ans: a + b };
      }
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
      const a = (has('ten-minus-split') && !has('array-split'))
        ? rng.pick([8, 8, 9, 9, 7])
        : rng.int(6, 9);
      const b = rng.int(3, 9);
      return { a: a, b: b, op: '×', ans: a * b };
    }
    if (topicId === 'p3-add-3d') {
      // 받아올림 1번/2번 전략은 각각 해당 횟수 엄격 보장, 그 외 전략은 스캐폴딩 연동
      let targetCarries;
      if (has('round-adjust-3d')) {
        targetCarries = 0;
      } else if (has('carry-vcalc-3d-1') && !has('carry-vcalc-3d-2')) {
        targetCarries = 1;
      } else if (has('carry-vcalc-3d-2') && !has('carry-vcalc-3d-1')) {
        targetCarries = 2;
      } else {
        targetCarries = scaffold === 'guide' ? 1 : (scaffold === 'challenge' ? 2 : rng.pick([1, 2]));
      }
      const singleMode = targetCarries === 1 ? rng.pick(['ones', 'tens']) : '';

      for (let t = 0; t < 60; t++) {
        const aH = rng.int(1, 5) * 100;
        const bH = rng.int(1, 3) * 100;
        let aT, bT, aO, bO;
        if (has('round-adjust-3d')) {
          aT = 90;
          aO = rng.pick([7, 8, 9]);
          bT = rng.int(1, 7) * 10;
          bO = rng.int(2, 9);
        } else if (targetCarries === 1 && singleMode === 'ones') {
          // 일의 자리만 받아올림 (십의 자리 합 + 1 < 10)
          aO = rng.int(4, 9);
          bO = rng.int(Math.max(2, 10 - aO), 9);
          aT = rng.int(1, 6) * 10;
          bT = rng.int(1, Math.max(1, 8 - aT / 10)) * 10;
        } else if (targetCarries === 1 && singleMode === 'tens') {
          // 십의 자리만 받아올림 (일의 자리 합 < 10, 십의 자리 합 >= 10)
          aO = rng.int(1, 7);
          bO = rng.int(1, Math.max(1, 9 - aO));
          aT = rng.int(4, 8) * 10;
          bT = rng.int(Math.max(2, 10 - aT / 10), 8) * 10;
        } else {
          // 2번 받아올림 (일·십 모두 받아올림)
          aO = rng.int(4, 9);
          bO = rng.int(Math.max(2, 10 - aO), 9);
          aT = rng.int(4, 8) * 10;
          bT = rng.int(Math.max(2, 9 - aT / 10), 8) * 10;
        }
        const a = aH + aT + aO;
        const b = bH + bT + bO;
        const c1 = (aO + bO >= 10) ? 1 : 0;
        const c2 = (aT + bT + c1 * 10 >= 100) ? 1 : 0;
        const carryOk = targetCarries === 0 ? (c1 + c2 >= 1) : (c1 + c2 === targetCarries);
        if (a + b <= 989 && carryOk) return { a: a, b: b, op: '+', ans: a + b };
      }
      return targetCarries === 1
        ? { a: 328, b: 245, op: '+', ans: 573 }
        : { a: 298, b: 145, op: '+', ans: 443 };
    }
    if (topicId === 'p3-sub-3d') {
      // 받아내림 1번/2번 전략은 각각 해당 횟수 엄격 보장, 2번 전략의 도전(및 일부 스스로)에는 0 포함 받아내림 혼합
      let targetBorrows;
      if (has('round-adjust-3d-sub')) {
        targetBorrows = 0;
      } else if (has('borrow-vcalc-3d-1') && !has('borrow-vcalc-3d-2')) {
        targetBorrows = 1;
      } else if (has('borrow-vcalc-3d-2') && !has('borrow-vcalc-3d-1')) {
        targetBorrows = 2;
      } else {
        targetBorrows = scaffold === 'guide' ? 1 : (scaffold === 'challenge' ? 2 : rng.pick([1, 2]));
      }

      const wantZeroTen = !has('round-adjust-3d-sub') && targetBorrows === 2 && (
        (scaffold === 'challenge' && rng.int(0, 1) === 1) ||
        (has('borrow-vcalc-3d-2') && scaffold === 'practice' && rng.int(0, 2) === 0)
      );
      if (wantZeroTen) {
        for (let t = 0; t < 40; t++) {
          const aH = rng.int(4, 8) * 100;
          const aO = rng.int(1, 6);
          const a = aH + aO;
          const bH = rng.int(1, Math.floor(aH / 100) - 2) * 100;
          const bT = rng.int(2, 8) * 10;
          const bO = rng.int(aO + 1, 9);
          const b = bH + bT + bO;
          if (a - b >= 111) return { a: a, b: b, op: '-', ans: a - b };
        }
        return { a: 503, b: 168, op: '-', ans: 335 };
      }

      const singleSubMode = targetBorrows === 1 ? rng.pick(['ones', 'tens']) : '';
      for (let t = 0; t < 60; t++) {
        let aH, aT, aO, bH, bT, bO;
        if (has('round-adjust-3d-sub')) {
          bH = rng.int(1, 3) * 100;
          bT = 90;
          bO = rng.pick([7, 8, 9]);
          aH = rng.int(bH / 100 + 2, 8) * 100;
          aT = rng.int(1, 5) * 10;
          aO = rng.int(1, Math.min(8, bO - 1));
        } else if (targetBorrows === 1 && singleSubMode === 'ones') {
          // 일의 자리만 받아내림 (aO < bO, aT - 10 >= bT)
          bO = rng.int(4, 9);
          aO = rng.int(1, bO - 1);
          bT = rng.int(1, 5) * 10;
          aT = rng.int(bT / 10 + 1, 8) * 10;
          bH = rng.int(1, 4) * 100;
          aH = rng.int(bH / 100 + 1, 8) * 100;
        } else if (targetBorrows === 1 && singleSubMode === 'tens') {
          // 십의 자리만 받아내림 (aO >= bO, aT < bT)
          bO = rng.int(1, 7);
          aO = rng.int(bO, 9);
          bT = rng.int(4, 8) * 10;
          aT = rng.int(1, bT / 10 - 1) * 10;
          bH = rng.int(1, 3) * 100;
          aH = rng.int(bH / 100 + 2, 8) * 100;
        } else {
          // 2번 받아내림 (일·십 모두 받아내림)
          bO = rng.int(4, 9);
          aO = rng.int(1, bO - 1);
          bT = rng.int(4, 8) * 10;
          aT = rng.int(1, bT / 10) * 10;
          bH = rng.int(1, 3) * 100;
          aH = rng.int(bH / 100 + 2, 8) * 100;
        }
        const a = aH + aT + aO;
        const b = bH + bT + bO;
        const b1 = aO < bO ? 1 : 0;
        const b2 = (aT - b1 * 10 < bT) ? 1 : 0;
        const borrowOk = targetBorrows === 0 ? (b1 + b2 >= 1) : (b1 + b2 === targetBorrows);
        if (a <= 949 && a - b >= 111 && borrowOk) return { a: a, b: b, op: '-', ans: a - b };
      }
      return targetBorrows === 1
        ? { a: 563, b: 228, op: '-', ans: 335 }
        : { a: 523, b: 198, op: '-', ans: 325 };
    }
    if (topicId === 'p3-mul-2d1d') {
      for (let t = 0; t < 30; t++) {
        const aT = rng.int(1, 4) * 10;
        const aO = has('carry-mul') ? rng.int(3, 9) : rng.int(2, 9);
        const b = has('carry-mul') ? rng.int(3, 6) : rng.int(2, 6);
        if (!has('carry-mul') || aO * b >= 10) {
          return { a: aT + aO, b: b, op: '×', ans: (aT + aO) * b };
        }
      }
      return { a: 27, b: 3, op: '×', ans: 81 };
    }
    const b = rng.int(2, 6);
    const q = has('div-sub') ? rng.int(2, 6) : rng.int(2, 8);
    return { a: b * q, b: b, op: '÷', ans: q };
  }

  function buildStrategyView(topicId, stratId, nums, solved, scaffold) {
    stratId = normalizeStratId(stratId);
    const a = nums.a;
    const b = nums.b;
    const ans = nums.ans;
    const scaf = scaffold || 'guide';
    const meta = getStrategyMeta(topicId, stratId);

    /* ==================== 1학년 받아올림 덧셈 ==================== */
    if (topicId === 'p1-add-carry') {
      const needA = 10 - a, restB = b - needA;
      const needB = 10 - b, restA = a - needB;

      if (stratId === 'double-ten') {
        const steps = [
          mkStep({
            label: '10 만들기',
            prompt: w(a, '이/가') + ' 10이 되려면 오른쪽에서 몇 개를 옮겨야 할까요?',
            shortPrompt: w(a, '을/를') + ' 10으로 만들려면 몇 개 옮길까요?',
            speech: w(a, '이/가') + ' 10이 되려면 오른쪽에서 몇 개를 옮겨야 할까요?',
            shortSpeech: w(a, '을/를') + ' 10으로 만들려면 몇 개 옮길까요?',
            answer: needA,
            hint: '왼쪽 10칸 판에서 점선으로 비어 있는 칸 수를 세어 보세요.',
            praise: '잘했어요! ' + needA + '개를 옮겨서 10을 채웠어요.'
          }),
          mkStep({
            label: '남은 수',
            prompt: b + '개에서 ' + needA + '개를 옮기면 오른쪽에 몇 개가 남을까요?',
            shortPrompt: b + '에서 ' + needA + ' 옮기면 남은 수는?',
            speech: b + '개에서 ' + needA + '개를 옮기면 오른쪽에 몇 개가 남을까요?',
            shortSpeech: b + '에서 ' + needA + ' 옮기면 몇 개가 남을까요?',
            answer: restB,
            hint: '오른쪽 판에 진한 주황색 동그라미가 몇 개 남았는지 세어 보세요.',
            praise: '맞아요! ' + restB + '개가 남았어요.'
          }),
          mkStep({
            label: '최종 답',
            prompt: '이제 10 + ' + w(restB, '은/는') + ' 얼마일까요?',
            shortPrompt: '10 + ' + w(restB, '은/는') + '?',
            speech: '이제 10 더하기 ' + w(restB, '은/는') + ' 얼마일까요?',
            shortSpeech: '10 더하기 ' + w(restB, '은/는') + ' 얼마일까요?',
            answer: ans,
            hint: '10에 ' + w(restB, '을/를') + ' 더하면 십몇이 돼요.',
            praise: '정답이에요!'
          })
        ];
        return {
          stratId: stratId,
          stratLabel: meta.label,
          guideLine: meta.guide,
          robotTip: meta.robotTip,
          conceptIntro: '10을 먼저 채우면 덧셈이 아주 쉬워져요. ' + a + ' 더하기 ' + w(b, '을/를') + ' 10판으로 해 볼게요.',
          visual: { type: 'double-ten-frame-move', op: '+', a: a, b: b, solved: solved, scaffold: scaf },
          exampleLead: a + '에 ' + needA + '개만 채우면\n딱 10이 돼요!',
          exampleCards: [
            { tone: 'blue', title: '① 10 채우기', body: a + ' + [' + needA + '] = 10', note: '오른쪽에서 ' + needA + '개 이동' },
            { tone: 'orange', title: '② 남은 수 확인', body: b + ' − ' + needA + ' = [' + restB + ']', note: '오른쪽에 ' + restB + '개 남음' },
            { tone: 'green', title: '③ 10과 합치기', body: '10 + ' + restB + ' = [' + ans + ']', note: a + ' + ' + b + ' = ' + ans }
          ],
          steps: steps,
          guideStep: steps[0],
          explain: a + '에 ' + w(needA, '을/를') + ' 옮겨 10을 만든 뒤 남은 ' + w(restB, '을/를') + ' 더해 ' + ans + '입니다.'
        };
      }

      if (stratId === 'front-ten') {
        const steps = [
          mkStep({
            label: '10 짝꿍',
            prompt: w(a, '과/와') + ' 더해 10을 만들려면 ' + b + '에서 얼마를 갈라야 할까요?',
            shortPrompt: w(a, '과/와') + ' 더해 10이 되는 수는?',
            speech: w(a, '과/와') + ' 더해 10을 만들려면 ' + b + '에서 얼마를 갈라야 할까요?',
            shortSpeech: w(a, '과/와') + ' 더해 10이 되는 수는 얼마일까요?',
            answer: needA,
            hint: a + '에 얼마를 더하면 딱 10이 될까요? 10의 짝꿍 수를 떠올려 보세요.',
            praise: '좋아요! ' + a + ' 더하기 ' + w(needA, '은/는') + ' 10이에요.'
          }),
          mkStep({
            label: '나머지 수',
            prompt: w(b, '을/를') + ' ' + w(needA, '과/와') + ' 얼마로 가를 수 있나요?',
            shortPrompt: w(b, '을/를') + ' ' + w(needA, '과/와') + ' 얼마로 가를까요?',
            speech: w(b, '을/를') + ' ' + w(needA, '과/와') + ' 얼마로 가를 수 있나요?',
            shortSpeech: b + '에서 ' + w(needA, '을/를') + ' 빼면 얼마가 남을까요?',
            answer: restB,
            hint: b + ' 빼기 ' + w(needA, '을/를') + ' 생각해 보세요.',
            praise: '잘했어요! ' + w(restB, '이/가') + ' 남았어요.'
          }),
          mkStep({
            label: '최종 답',
            prompt: '이제 10 + ' + w(restB, '은/는') + ' 얼마일까요?',
            shortPrompt: '10 + ' + w(restB, '은/는') + '?',
            speech: '이제 10 더하기 ' + w(restB, '은/는') + ' 얼마일까요?',
            shortSpeech: '10 더하기 ' + w(restB, '은/는') + ' 얼마일까요?',
            answer: ans,
            hint: '10과 ' + w(restB, '을/를') + ' 모으면 얼마가 될까요?',
            praise: '정답이에요!'
          })
        ];
        return {
          stratId: stratId,
          stratLabel: meta.label,
          guideLine: meta.guide,
          robotTip: meta.robotTip,
          conceptIntro: '뒤에 있는 수를 둘로 갈라서 앞의 수 ' + w(a, '을/를') + ' 먼저 10으로 만들어요.',
          visual: { type: 'ten-split-bridge', mode: 'add-front', a: a, b: b, splitA: needA, splitB: restB, midVal: 10, ans: ans, solved: solved, scaffold: scaf },
          exampleLead: a + '의 10 짝꿍은 ' + needA + '!\n' + b + '을 갈라줘요',
          exampleCards: [
            { tone: 'purple', title: '① 뒷수 가르기', body: b + ' → [' + needA + '] , [' + restB + ']' },
            { tone: 'blue', title: '② 10 만들기', body: a + ' + ' + needA + ' = [10]' },
            { tone: 'green', title: '③ 남은 수 더하기', body: '10 + ' + restB + ' = [' + ans + ']' }
          ],
          steps: steps,
          guideStep: steps[0],
          explain: w(b, '을/를') + ' ' + w(needA, '과/와') + ' ' + w(restB, '으로/로') + ' 갈라 (' + a + '+' + needA + ')+' + restB + ' = 10+' + restB + ' = ' + ans
        };
      }

      if (stratId === 'back-ten') {
        const steps = [
          mkStep({
            label: '10 짝꿍',
            prompt: w(b, '과/와') + ' 더해 10을 만들려면 ' + a + '에서 얼마를 갈라야 할까요?',
            shortPrompt: w(b, '과/와') + ' 더해 10이 되는 수는?',
            speech: w(b, '과/와') + ' 더해 10을 만들려면 ' + a + '에서 얼마를 갈라야 할까요?',
            shortSpeech: w(b, '과/와') + ' 더해 10이 되는 수는 얼마일까요?',
            answer: needB,
            hint: b + '에 얼마를 더하면 10이 되는지 생각해 보세요.',
            praise: '맞아요! ' + needB + ' 더하기 ' + w(b, '은/는') + ' 10이에요.'
          }),
          mkStep({
            label: '나머지 수',
            prompt: w(a, '을/를') + ' 얼마와 ' + w(needB, '으로/로') + ' 가를 수 있나요?',
            shortPrompt: a + '에서 ' + w(needB, '을/를') + ' 빼면 얼마가 남나요?',
            speech: w(a, '을/를') + ' 얼마와 ' + w(needB, '으로/로') + ' 가를 수 있나요?',
            shortSpeech: a + '에서 ' + w(needB, '을/를') + ' 빼면 얼마가 남을까요?',
            answer: restA,
            hint: a + ' 빼기 ' + w(needB, '을/를') + ' 계산해 보세요.',
            praise: '좋아요! ' + w(restA, '이/가') + ' 남았어요.'
          }),
          mkStep({
            label: '최종 답',
            prompt: '이제 ' + restA + ' + 10은 얼마일까요?',
            shortPrompt: restA + ' + 10은?',
            speech: '이제 ' + restA + ' 더하기 10은 얼마일까요?',
            shortSpeech: restA + ' 더하기 10은 얼마일까요?',
            answer: ans,
            hint: restA + '에 10을 더하면 십몇이 돼요.',
            praise: '정답이에요!'
          })
        ];
        return {
          stratId: stratId,
          stratLabel: meta.label,
          guideLine: meta.guide,
          robotTip: meta.robotTip,
          conceptIntro: '앞의 수를 둘로 갈라서 뒤의 수 ' + w(b, '을/를') + ' 먼저 10으로 만들어 볼게요.',
          visual: { type: 'ten-split-bridge', mode: 'add-back', a: a, b: b, splitA: restA, splitB: needB, midVal: 10, ans: ans, solved: solved, scaffold: scaf },
          exampleLead: b + '의 10 짝꿍은 ' + needB + '!\n' + a + '을 갈라줘요',
          exampleCards: [
            { tone: 'purple', title: '① 앞수 가르기', body: a + ' → [' + restA + '] , [' + needB + ']' },
            { tone: 'blue', title: '② 10 만들기', body: needB + ' + ' + b + ' = [10]' },
            { tone: 'green', title: '③ 남은 수 더하기', body: restA + ' + 10 = [' + ans + ']' }
          ],
          steps: steps,
          guideStep: steps[0],
          explain: w(a, '을/를') + ' ' + w(restA, '과/와') + ' ' + w(needB, '으로/로') + ' 갈라 ' + restA + '+(' + needB + '+' + b + ') = ' + restA + '+10 = ' + ans
        };
      }

      const steps = [
        mkStep({
          label: '10까지 점프',
          prompt: a + '에서 10까지 가려면 몇 칸 점프해야 할까요?',
          shortPrompt: a + '에서 10까지 몇 칸 점프?',
          speech: a + '에서 10까지 가려면 몇 칸 점프해야 할까요?',
          shortSpeech: a + '에서 10까지 몇 칸 점프할까요?',
          answer: needA,
          hint: a + '에 얼마를 더하면 10에 도착할까요?',
          praise: '잘했어요! ' + needA + '칸 점프해서 10에 도착했어요.'
        }),
        mkStep({
          label: '남은 점프',
          prompt: '모두 ' + b + '칸 가야 해요. ' + needA + '칸 갔으니 몇 칸 더 점프할까요?',
          shortPrompt: b + '칸 중 ' + needA + '칸 갔으니 남은 점프는?',
          speech: '모두 ' + b + '칸 가야 해요. ' + needA + '칸 갔으니 몇 칸 더 점프할까요?',
          shortSpeech: b + '칸 중에서 몇 칸 더 점프할까요?',
          answer: restB,
          hint: b + ' 빼기 ' + w(needA, '을/를') + ' 구해 보세요.',
          praise: '맞아요! ' + restB + '칸 더 점프해요.'
        }),
        mkStep({
          label: '도착 수',
          prompt: '10에서 ' + restB + '칸 더 점프하면 어떤 수에 도착할까요?',
          shortPrompt: '10에서 ' + restB + '칸 더 가면?',
          speech: '10에서 ' + restB + '칸 더 점프하면 어떤 수에 도착할까요?',
          shortSpeech: '10에서 ' + restB + '칸 더 가면 얼마일까요?',
          answer: ans,
          hint: '10 더하기 ' + w(restB, '을/를') + ' 계산해 보세요.',
          praise: '정답이에요!'
        })
      ];
      return {
        stratId: stratId,
        stratLabel: meta.label,
        guideLine: meta.guide,
        robotTip: meta.robotTip,
        conceptIntro: '수직선에서 ' + b + '칸을 한 번에 뛰지 않고, 10에 잠깐 쉬었다가 두 번 나누어 점프해요.',
        visual: {
          type: 'jump-number-line', op: '+', a: a, b: b, ans: ans, start: a, solved: solved, scaffold: scaf,
          jumps: [
            { label: '+' + needA, land: 10, hideDelta: true, hideLand: false },
            { label: '+' + restB, land: ans, hideDelta: true, hideLand: true }
          ]
        },
        exampleLead: a + '에서 10에 들렀다\n두 번 점프해요!',
        exampleCards: [
          { tone: 'blue', title: '① 10까지 점프', body: a + ' →(+' + needA + ') [10]' },
          { tone: 'orange', title: '② 남은 칸 점프', body: '10 →(+' + restB + ') [' + ans + ']', note: b + ' = ' + needA + ' + ' + restB },
          { tone: 'green', title: '③ 최종 답', body: a + ' + ' + b + ' = [' + ans + ']' }
        ],
        steps: steps,
        guideStep: steps[0],
        explain: a + '에서 +' + needA + ' 점프해 10, 다시 +' + restB + ' 점프해 ' + ans
      };
    }

    /* ==================== 1학년 받아내림 뺄셈 ==================== */
    if (topicId === 'p1-sub-borrow') {
      const ones = a - 10, midTen = 10 - b, rest = b - ones;

      if (stratId === 'double-ten-sub') {
        const steps = [
          mkStep({
            label: '10에서 빼기',
            prompt: '왼쪽 10개에서 ' + b + '개를 빼면 몇 개가 남을까요?',
            shortPrompt: '10 − ' + w(b, '은/는') + '?',
            speech: '왼쪽 10개에서 ' + b + '개를 빼면 몇 개가 남을까요?',
            shortSpeech: '10 빼기 ' + w(b, '은/는') + ' 얼마일까요?',
            answer: midTen,
            hint: '왼쪽 10칸 판에서 X 표시가 안 된 파란 점을 세어 보세요.',
            praise: '잘했어요! ' + midTen + '개가 남았어요.'
          }),
          mkStep({
            label: '최종 답',
            prompt: '남은 ' + midTen + '개와 오른쪽 ' + ones + '개를 합치면 얼마일까요?',
            shortPrompt: midTen + ' + ' + w(ones, '은/는') + '?',
            speech: '남은 ' + midTen + '개와 오른쪽 ' + ones + '개를 합치면 얼마일까요?',
            shortSpeech: midTen + ' 더하기 ' + w(ones, '은/는') + ' 얼마일까요?',
            answer: ans,
            hint: midTen + ' 더하기 ' + w(ones, '을/를') + ' 계산해 보세요.',
            praise: '정답이에요!'
          })
        ];
        return {
          stratId: stratId,
          stratLabel: meta.label,
          guideLine: meta.guide,
          robotTip: meta.robotTip,
          conceptIntro: '일의 자리에서 바로 못 뺄 때는 왼쪽 10개 묶음에서 먼저 빼고 남은 걸 더해 줘요.',
          visual: { type: 'double-ten-frame-move', op: '-', mode: 'ten-first', a: a, b: b, solved: solved, scaffold: scaf },
          exampleLead: ones + '에서 ' + b + '을 못 빼니\n10에서 먼저 빼요!',
          exampleCards: [
            { tone: 'blue', title: '① 10에서 먼저 빼기', body: '10 − ' + b + ' = [' + midTen + ']' },
            { tone: 'orange', title: '② 남은 수 합치기', body: midTen + ' + ' + ones + ' = [' + ans + ']', note: '원래 낱개 ' + ones + ' 더하기' },
            { tone: 'green', title: '③ 최종 답', body: a + ' − ' + b + ' = [' + ans + ']' }
          ],
          steps: steps,
          guideStep: steps[0],
          explain: '10에서 ' + w(b, '을/를') + ' 먼저 빼면 ' + midTen + ', 원래 ' + w(ones, '을/를') + ' 더해 ' + ans
        };
      }

      if (stratId === 'ten-first') {
        const steps = [
          mkStep({
            label: '10에서 빼기',
            prompt: w(a, '을/를') + ' 10과 ' + w(ones, '으로/로') + ' 갈랐어요. 먼저 10 − ' + w(b, '은/는') + ' 얼마인가요?',
            shortPrompt: '먼저 10 − ' + w(b, '은/는') + '?',
            speech: w(a, '을/를') + ' 10과 ' + w(ones, '으로/로') + ' 갈랐어요. 먼저 10 빼기 ' + w(b, '은/는') + ' 얼마인가요?',
            shortSpeech: '먼저 10 빼기 ' + w(b, '은/는') + ' 얼마인가요?',
            answer: midTen,
            hint: '10에서 ' + w(b, '을/를') + ' 빼면 10의 짝꿍 수가 남아요.',
            praise: '맞아요! 10 빼기 ' + w(b, '은/는') + ' ' + midTen + '이에요.'
          }),
          mkStep({
            label: '최종 답',
            prompt: '이제 ' + midTen + ' + ' + w(ones, '은/는') + ' 얼마일까요?',
            shortPrompt: midTen + ' + ' + w(ones, '은/는') + '?',
            speech: '이제 ' + midTen + ' 더하기 ' + w(ones, '은/는') + ' 얼마일까요?',
            shortSpeech: midTen + ' 더하기 ' + w(ones, '은/는') + ' 얼마일까요?',
            answer: ans,
            hint: '아까 남겨 둔 ' + w(ones, '을/를') + ' ' + midTen + '에 더해 주세요.',
            praise: '정답이에요!'
          })
        ];
        return {
          stratId: stratId,
          stratLabel: meta.label,
          guideLine: meta.guide,
          robotTip: meta.robotTip,
          conceptIntro: w(a, '을/를') + ' 10과 ' + w(ones, '으로/로') + ' 가른 뒤, 10에서 ' + w(b, '을/를') + ' 먼저 빼고 ' + w(ones, '을/를') + ' 더해 줘요.',
          visual: { type: 'ten-split-bridge', mode: 'sub-ten', a: a, b: b, splitA: 10, splitB: ones, midVal: midTen, ans: ans, solved: solved, scaffold: scaf },
          exampleLead: a + '을 10과 ' + ones + '으로\n갈라 계산해요!',
          exampleCards: [
            { tone: 'purple', title: '① 10과 낱개 가르기', body: a + ' → [10] , [' + ones + ']' },
            { tone: 'blue', title: '② 10에서 먼저 빼기', body: '10 − ' + b + ' = [' + midTen + ']' },
            { tone: 'green', title: '③ 남은 낱개 합치기', body: midTen + ' + ' + ones + ' = [' + ans + ']' }
          ],
          steps: steps,
          guideStep: steps[0],
          explain: w(a, '을/를') + ' 10과 ' + w(ones, '으로/로') + ' 갈라 (10−' + b + ')+' + ones + ' = ' + midTen + '+' + ones + ' = ' + ans
        };
      }

      if (stratId === 'bridge-ten') {
        const steps = [
          mkStep({
            label: '10 만들기',
            prompt: a + '에서 먼저 얼마를 빼면 딱 10이 될까요?',
            shortPrompt: a + '에서 얼마를 빼면 10?',
            speech: a + '에서 먼저 얼마를 빼면 딱 10이 될까요?',
            shortSpeech: a + '에서 얼마를 빼면 10이 될까요?',
            answer: ones,
            hint: a + '의 일의 자리 숫자만큼 먼저 빼면 10이 돼요.',
            praise: '잘했어요! ' + w(ones, '을/를') + ' 먼저 빼서 10을 만들었어요.'
          }),
          mkStep({
            label: '더 뺄 수',
            prompt: '모두 ' + w(b, '을/를') + ' 빼야 해요. ' + w(ones, '을/를') + ' 뺐으니 얼마를 더 빼야 할까요?',
            shortPrompt: w(b, '을/를') + ' ' + w(ones, '과/와') + ' 얼마로 가를까요?',
            speech: '모두 ' + w(b, '을/를') + ' 빼야 해요. ' + w(ones, '을/를') + ' 뺐으니 얼마를 더 빼야 할까요?',
            shortSpeech: b + '에서 ' + w(ones, '을/를') + ' 빼면 얼마가 남나요?',
            answer: rest,
            hint: b + ' 빼기 ' + w(ones, '을/를') + ' 생각해 보세요.',
            praise: '맞아요! ' + w(rest, '을/를') + ' 더 빼면 돼요.'
          }),
          mkStep({
            label: '최종 답',
            prompt: '이제 10 − ' + w(rest, '은/는') + ' 얼마일까요?',
            shortPrompt: '10 − ' + w(rest, '은/는') + '?',
            speech: '이제 10 빼기 ' + w(rest, '은/는') + ' 얼마일까요?',
            shortSpeech: '10 빼기 ' + w(rest, '은/는') + ' 얼마일까요?',
            answer: ans,
            hint: '10에서 ' + w(rest, '을/를') + ' 빼면 얼마가 남을까요?',
            praise: '정답이에요!'
          })
        ];
        return {
          stratId: stratId,
          stratLabel: meta.label,
          guideLine: meta.guide,
          robotTip: meta.robotTip,
          conceptIntro: '빼는 수 ' + w(b, '을/를') + ' 둘로 갈라서 먼저 10을 만든 뒤 나머지를 빼는 방법이에요.',
          visual: { type: 'ten-split-bridge', mode: 'sub-bridge', a: a, b: b, splitA: ones, splitB: rest, midVal: 10, ans: ans, solved: solved, scaffold: scaf },
          exampleLead: a + '에서 ' + ones + '을 빼면\n딱 10이 돼요!',
          exampleCards: [
            { tone: 'purple', title: '① 빼는 수 가르기', body: b + ' → [' + ones + '] , [' + rest + ']' },
            { tone: 'blue', title: '② 먼저 10 만들기', body: a + ' − ' + ones + ' = [10]' },
            { tone: 'green', title: '③ 나머지 더 빼기', body: '10 − ' + rest + ' = [' + ans + ']' }
          ],
          steps: steps,
          guideStep: steps[0],
          explain: w(b, '을/를') + ' ' + w(ones, '과/와') + ' ' + w(rest, '으로/로') + ' 갈라 (' + a + '−' + ones + ')−' + rest + ' = 10−' + rest + ' = ' + ans
        };
      }

      const steps = [
        mkStep({
          label: '10까지 점프',
          prompt: a + '에서 10까지 거꾸로 몇 칸 점프해야 할까요?',
          shortPrompt: a + '에서 10까지 거꾸로 몇 칸?',
          speech: a + '에서 10까지 거꾸로 몇 칸 점프해야 할까요?',
          shortSpeech: a + '에서 10까지 거꾸로 몇 칸 갈까요?',
          answer: ones,
          hint: a + '의 일의 자리만큼 먼저 뒤로 점프해요.',
          praise: '잘했어요! ' + ones + '칸 뒤로 가서 10에 도착했어요.'
        }),
        mkStep({
          label: '남은 점프',
          prompt: '모두 ' + b + '칸 뒤로 가야 해요. ' + ones + '칸 갔으니 몇 칸 더 뒤로 갈까요?',
          shortPrompt: b + '칸 중 ' + ones + '칸 갔으니 몇 칸 더?',
          speech: '모두 ' + b + '칸 뒤로 가야 해요. ' + ones + '칸 갔으니 몇 칸 더 뒤로 갈까요?',
          shortSpeech: b + '칸 중에서 몇 칸 더 뒤로 갈까요?',
          answer: rest,
          hint: b + ' 빼기 ' + w(ones, '을/를') + ' 구해 보세요.',
          praise: '맞아요! ' + rest + '칸 더 뒤로 가요.'
        }),
        mkStep({
          label: '도착 수',
          prompt: '10에서 거꾸로 ' + rest + '칸 더 가면 어떤 수에 도착할까요?',
          shortPrompt: '10에서 ' + rest + '칸 뒤로 가면?',
          speech: '10에서 거꾸로 ' + rest + '칸 더 가면 어떤 수에 도착할까요?',
          shortSpeech: '10에서 ' + rest + '칸 뒤로 가면 얼마일까요?',
          answer: ans,
          hint: '10 빼기 ' + w(rest, '을/를') + ' 계산해 보세요.',
          praise: '정답이에요!'
        })
      ];
      return {
        stratId: stratId,
        stratLabel: meta.label,
        guideLine: meta.guide,
        robotTip: meta.robotTip,
        conceptIntro: '수직선에서 뒤로 점프할 때도 10에 먼저 들렀다가 남은 칸을 점프하면 쉬워요.',
        visual: {
          type: 'jump-number-line', op: '-', a: a, b: b, ans: ans, backward: true, start: a, solved: solved, scaffold: scaf,
          jumps: [
            { label: '−' + ones, land: 10, hideDelta: true, hideLand: false },
            { label: '−' + rest, land: ans, hideDelta: true, hideLand: true }
          ]
        },
        exampleLead: a + '에서 10에 들렀다\n뒤로 두 번 점프해요!',
        exampleCards: [
          { tone: 'blue', title: '① 10까지 뒤로', body: a + ' →(−' + ones + ') [10]' },
          { tone: 'orange', title: '② 남은 칸 뒤로', body: '10 →(−' + rest + ') [' + ans + ']', note: b + ' = ' + ones + ' + ' + rest },
          { tone: 'green', title: '③ 최종 답', body: a + ' − ' + b + ' = [' + ans + ']' }
        ],
        steps: steps,
        guideStep: steps[0],
        explain: a + '에서 −' + ones + ' 점프해 10, 다시 −' + rest + ' 점프해 ' + ans
      };
    }

    /* ==================== 2학년 두 자리 덧셈 ==================== */
    if (topicId === 'p2-add-2d') {
      const aT = Math.floor(a / 10) * 10, aO = a % 10;
      const bT = Math.floor(b / 10) * 10, bO = b % 10;

      if (stratId === 'place-split') {
        const sumT = aT + bT, sumO = aO + bO;
        const steps = [
          mkStep({
            label: '십의 자리',
            prompt: '먼저 십의 자리끼리! ' + aT + ' + ' + w(bT, '은/는') + ' 얼마인가요?',
            shortPrompt: '십의 자리 ' + aT + ' + ' + w(bT, '은/는') + '?',
            speech: '먼저 십의 자리끼리 더해 볼게요. ' + aT + ' 더하기 ' + w(bT, '은/는') + ' 얼마인가요?',
            shortSpeech: '먼저 십의 자리! ' + aT + ' 더하기 ' + w(bT, '은/는') + '?',
            answer: sumT,
            hint: (aT / 10) + ' + ' + (bT / 10) + '을 구한 뒤 0을 붙이면 돼요.',
            hintSpeech: (aT / 10) + ' 더하기 ' + w(bT / 10, '을/를') + ' 구한 뒤 0을 붙이면 돼요.',
            praise: '잘했어요! 십의 자리는 ' + sumT + '이에요.'
          }),
          mkStep({
            label: '일의 자리',
            prompt: '이제 일의 자리끼리! ' + aO + ' + ' + w(bO, '은/는') + ' 얼마인가요?',
            shortPrompt: '일의 자리 ' + aO + ' + ' + w(bO, '은/는') + '?',
            speech: '이제 일의 자리끼리 더해 볼까요? ' + aO + ' 더하기 ' + w(bO, '은/는') + ' 얼마인가요?',
            shortSpeech: '일의 자리 ' + aO + ' 더하기 ' + w(bO, '은/는') + '?',
            answer: sumO,
            hint: '주황색 일의 자리 ' + w(aO, '과/와') + ' ' + w(bO, '을/를') + ' 더해 보세요.',
            hintSpeech: '주황색 일의 자리 ' + w(aO, '과/와') + ' ' + w(bO, '을/를') + ' 더해 보세요.',
            praise: '좋아요! 일의 자리는 ' + sumO + '이에요.'
          }),
          mkStep({
            label: '합치기',
            prompt: '마지막으로 ' + sumT + ' + ' + w(sumO, '은/는') + ' 얼마일까요?',
            shortPrompt: sumT + ' + ' + w(sumO, '은/는') + '?',
            speech: '거의 다 왔어요! 아까 구한 ' + sumT + ' 더하기 ' + w(sumO, '은/는') + ' 얼마일까요?',
            shortSpeech: sumT + ' 더하기 ' + w(sumO, '은/는') + ' 얼마일까요?',
            answer: ans,
            hint: sumT + '에 10을 먼저 더하고 남은 일의 자리를 붙여 보세요.',
            praise: '정답이에요!'
          })
        ];
        return {
          stratId: stratId,
          stratLabel: meta.label,
          guideLine: meta.guide,
          robotTip: meta.robotTip,
          conceptIntro: '두 자리 덧셈은 십의 자리끼리, 일의 자리끼리 따로 더한 뒤 합치면 쉬워요.',
          visual: { type: 'place-split-tree', op: '+', a: a, b: b, aT: aT, aO: aO, bT: bT, bO: bO, sumT: sumT, sumO: sumO, ans: ans, solved: solved, scaffold: scaf },
          exampleLead: a + ' + ' + b,
          exampleCards: [
            { tone: 'purple', title: '① 가르기', body: a + '→(' + aT + ',' + aO + ')', note: b + '→(' + bT + ',' + bO + ')' },
            { tone: 'blue', title: '② 십끼리 더하기', body: aT + ' + ' + bT + ' = [' + sumT + ']' },
            { tone: 'orange', title: '③ 일끼리 더하기', body: aO + ' + ' + bO + ' = [' + sumO + ']' },
            { tone: 'green', title: '④ 모아서 더하기', body: sumT + ' + ' + sumO + ' = [' + ans + ']' }
          ],
          steps: steps,
          guideStep: steps[0],
          explain: '(' + aT + '+' + bT + ')+(' + aO + '+' + bO + ') = ' + sumT + '+' + sumO + ' = ' + ans
        };
      }

      if (stratId === 'round-adjust') {
        const adj = 10 - aO, roundNum = a + adj, step1Val = roundNum + b;
        const steps = [
          mkStep({
            label: '어림수 더하기',
            prompt: w(a, '을/를') + ' ' + w(roundNum, '으로/로') + ' 바꿨어요. ' + roundNum + ' + ' + w(b, '은/는') + ' 얼마인가요?',
            shortPrompt: roundNum + ' + ' + w(b, '은/는') + '?',
            speech: w(a, '을/를') + ' 계산하기 쉬운 ' + w(roundNum, '으로/로') + ' 바꿨어요. ' + roundNum + ' 더하기 ' + w(b, '은/는') + ' 얼마인가요?',
            shortSpeech: roundNum + ' 더하기 ' + w(b, '은/는') + ' 얼마인가요?',
            answer: step1Val,
            hint: '십의 자리끼리 더하고 일의 자리 ' + w(bO, '을/를') + ' 그대로 붙여 보세요.',
            praise: '잘했어요! ' + step1Val + '이에요.'
          }),
          mkStep({
            label: '보정하기',
            prompt: '아까 ' + w(adj, '을/를') + ' 더 더했으니 빼 줘야 해요. ' + step1Val + ' − ' + w(adj, '은/는') + ' 얼마일까요?',
            shortPrompt: step1Val + ' − ' + w(adj, '은/는') + '?',
            speech: '아까 ' + w(adj, '을/를') + ' 더 더했으니 빼 줘야 해요. ' + step1Val + ' 빼기 ' + w(adj, '은/는') + ' 얼마일까요?',
            shortSpeech: step1Val + ' 빼기 ' + w(adj, '은/는') + ' 얼마일까요?',
            answer: ans,
            hint: step1Val + '에서 거꾸로 ' + adj + '만큼 세어 내려가 보세요.',
            praise: '정답이에요!'
          })
        ];
        return {
          stratId: stratId,
          stratLabel: meta.label,
          guideLine: meta.guide,
          robotTip: meta.robotTip,
          conceptIntro: w(a, '을/를') + ' 가까운 몇십인 ' + w(roundNum, '으로/로') + ' 먼저 더한 뒤, 더 보탠 ' + w(adj, '을/를') + ' 나중에 빼는 방법이에요.',
          visual: { type: 'round-adjust-flow', op: '+', a: a, b: b, roundNum: roundNum, adjust: adj, step1Val: step1Val, ans: ans, solved: solved, scaffold: scaf },
          exampleLead: w(a, '은/는') + ' ' + roundNum + '에 가까워요!\n(' + adj + ' 더해 ' + roundNum + ' 만들기)',
          exampleCards: [
            { tone: 'purple', title: '① 몇십 만들기', body: a + ' →(+' + adj + ') [' + roundNum + ']' },
            { tone: 'blue', title: '② 먼저 더하기', body: roundNum + ' + ' + b + ' = [' + step1Val + ']' },
            { tone: 'orange', title: '③ 더해준 ' + adj + ' 빼기', body: step1Val + ' − ' + adj + ' = [' + ans + ']', note: adj + ' 더했으니 ' + adj + ' 빼기' },
            { tone: 'green', title: '④ 최종 답', body: a + ' + ' + b + ' = [' + ans + ']' }
          ],
          steps: steps,
          guideStep: steps[0],
          explain: w(a, '을/를') + ' ' + roundNum + '(+' + adj + ')으로 바꿔 ' + roundNum + '+' + b + '=' + step1Val + ', ' + step1Val + '−' + adj + '=' + ans
        };
      }

      if (stratId === 'carry-vcalc') {
        const sumO = aO + bO;
        const carry1 = Math.floor(sumO / 10);
        const ansO = sumO % 10;
        const aTDig = aT / 10, bTDig = bT / 10;
        const ansTDig = Math.floor(ans / 10);
        const steps = [
          mkStep({
            label: '일의 자리',
            prompt: '일의 자리부터! ' + aO + ' + ' + bO + ' = ' + sumO + '이에요. 일의 자리에 쓸 숫자는?',
            shortPrompt: '일의 자리 ' + aO + ' + ' + bO + ' → 일의 자리 수는?',
            speech: '세로셈은 일의 자리부터 더해요. ' + aO + ' 더하기 ' + w(bO, '은/는') + ' ' + sumO + '이에요. 일의 자리에 어떤 숫자를 써야 할까요?',
            shortSpeech: aO + ' 더하기 ' + bO + '에서 일의 자리에 쓸 숫자는?',
            answer: ansO,
            hint: sumO + '에서 일의 자리 숫자 ' + w(ansO, '을/를') + ' 아래에 쓰고, 10은 십의 자리 위에 1로 올려요.',
            praise: '잘했어요! ' + w(ansO, '을/를') + ' 쓰고, 십의 자리 위에 1을 올려요.'
          }),
          mkStep({
            label: '십의 자리',
            prompt: (carry1 ? '올라온 1 + ' : '') + aTDig + ' + ' + w(bTDig, '은/는') + ' 얼마인가요?',
            shortPrompt: (carry1 ? '1 + ' : '') + aTDig + ' + ' + w(bTDig, '은/는') + '?',
            speech: '이제 십의 자리를 더해요. ' + (carry1 ? '받아올림한 1과 ' : '') + aTDig + ' 더하기 ' + w(bTDig, '은/는') + ' 얼마인가요?',
            shortSpeech: (carry1 ? '올라온 1 더하기 ' : '') + aTDig + ' 더하기 ' + w(bTDig, '은/는') + '?',
            answer: ansTDig,
            hint: (carry1 ? '받아올림한 1을 잊지 말고 ' : '') + aTDig + ' + ' + bTDig + (carry1 ? ' + 1' : '') + '을 더해 보세요.',
            praise: '정답이에요! ' + a + ' + ' + b + ' = ' + ans + '이에요.'
          })
        ];
        return {
          stratId: stratId,
          stratLabel: meta.label,
          guideLine: meta.guide,
          robotTip: meta.robotTip,
          conceptIntro: '표준 세로셈은 일의 자리부터 더해요. 일의 자리 합이 10이 넘으면 10을 십의 자리 위에 1로 받아올림해요.',
          visual: {
            type: 'std-vcalc', op: '+', a: a, b: b, ans: ans, cols: 2, solved: solved, scaffold: scaf,
            carries: carry1 ? [{ col: 0, val: carry1, revealStep: 0 }] : [],
            ansSteps: [
              { col: 1, val: String(ansO), stepIdx: 0 },
              { col: 0, val: String(ansTDig), stepIdx: 1, isFinal: true }
            ],
            guideNote: '일의 자리부터! 10이 넘으면 십의 자리에 1 올려요'
          },
          exampleLead: a + ' + ' + b + '\n일의 자리부터 받아올림!',
          exampleCards: [
            { tone: 'orange', title: '① 일의 자리 더하기', body: aO + ' + ' + bO + ' = ' + sumO, note: ansO + ' 쓰고 십에 ' + carry1 + ' 올림' },
            { tone: 'blue', title: '② 십의 자리 더하기', body: (carry1 ? '1 + ' : '') + aTDig + ' + ' + bTDig + ' = [' + ansTDig + ']', note: '올라온 1 꼭 더하기!' },
            { tone: 'green', title: '③ 최종 답', body: a + ' + ' + b + ' = [' + ans + ']' }
          ],
          steps: steps,
          guideStep: steps[0],
          explain: '일의 자리 ' + aO + '+' + bO + '=' + sumO + '(' + ansO + ' 쓰고 ' + carry1 + ' 올림), 십의 자리 ' + (carry1 ? '1+' : '') + aTDig + '+' + bTDig + '=' + ansTDig + ' → ' + ans
        };
      }

      if (stratId === 'hundred-win') {
        const startRow = Math.floor((a - 1) / 10) + 1;
        const endRow = Math.floor((ans - 1) / 10) + 1;
        const rows = Math.max(3, Math.min(4, endRow - startRow + 1));
        const midVal = a + bT;
        const stepRows = bT / 10;
        const steps = [
          mkStep({
            label: '아래로 이동',
            prompt: a + '에서 아래로 ' + stepRows + '칸 내려가면 노란 칸은 어떤 수인가요?',
            shortPrompt: a + '에서 아래로 ' + stepRows + '칸 내려가면?',
            speech: a + '에서 아래로 ' + stepRows + '칸 내려가면 노란 칸은 어떤 수인가요?',
            shortSpeech: a + '에서 아래로 ' + stepRows + '칸 내려가면 얼마일까요?',
            answer: midVal,
            hint: '100수표에서 아래로 1칸 내려갈 때마다 10씩 커져요. ' + a + ' 더하기 ' + w(bT, '을/를') + ' 생각해 보세요.',
            praise: '잘했어요! 노란 칸은 ' + midVal + '이에요.'
          }),
          mkStep({
            label: '오른쪽 이동',
            prompt: midVal + '에서 오른쪽으로 ' + bO + '칸 더 가면 초록 칸은 얼마일까요?',
            shortPrompt: midVal + '에서 오른쪽으로 ' + bO + '칸 더 가면?',
            speech: midVal + '에서 오른쪽으로 ' + bO + '칸 더 가면 초록 칸은 얼마일까요?',
            shortSpeech: midVal + '에서 오른쪽으로 ' + bO + '칸 가면 얼마일까요?',
            answer: ans,
            hint: '오른쪽으로 1칸 갈 때마다 1씩 커져요. ' + midVal + ' 더하기 ' + w(bO, '을/를') + ' 계산해 보세요.',
            praise: '정답이에요!'
          })
        ];
        return {
          stratId: stratId,
          stratLabel: meta.label,
          guideLine: meta.guide,
          robotTip: meta.robotTip,
          conceptIntro: '100수표에서는 아래로 한 칸 가면 10 커지고, 오른쪽으로 한 칸 가면 1 커져요.',
          visual: { type: 'hundred-chart-window', op: '+', a: a, b: b, start: a, midVal: midVal, end: ans, stepRows: stepRows, stepCols: bO, startRow: startRow, rows: rows, solved: solved, scaffold: scaf },
          exampleLead: a + '에서 출발해\n길을 찾아가요!',
          exampleCards: [
            { tone: 'blue', title: '① 아래로 ' + stepRows + '칸', body: a + ' + ' + bT + ' = [' + midVal + ']', note: '1칸마다 +10' },
            { tone: 'orange', title: '② 오른쪽 ' + bO + '칸', body: midVal + ' + ' + bO + ' = [' + ans + ']', note: '1칸마다 +1' },
            { tone: 'green', title: '③ 도착한 수', body: a + ' + ' + b + ' = [' + ans + ']' }
          ],
          steps: steps,
          guideStep: steps[0],
          explain: a + '에서 아래로 ' + stepRows + '칸(' + midVal + '), 오른쪽으로 ' + bO + '칸 이동하면 ' + ans
        };
      }

      const midAdd = a + bT;
      const steps = [
        mkStep({
          label: '십만큼 점프',
          prompt: a + '에서 먼저 ' + bT + '만큼 크게 점프하면 어디에 도착할까요?',
          shortPrompt: a + '에서 ' + bT + ' 점프하면?',
          speech: a + '에서 먼저 ' + bT + '만큼 크게 점프하면 어디에 도착할까요?',
          shortSpeech: a + '에서 ' + bT + '만큼 점프하면 얼마일까요?',
          answer: midAdd,
          hint: '십의 자리만 ' + (bT / 10) + ' 커지고 일의 자리 ' + w(aO, '은/는') + ' 그대로예요.',
          praise: '잘했어요! ' + midAdd + '에 도착했어요.'
        }),
        mkStep({
          label: '일만큼 점프',
          prompt: midAdd + '에서 남은 ' + bO + '만큼 더 점프하면 얼마일까요?',
          shortPrompt: midAdd + '에서 ' + bO + ' 더 점프하면?',
          speech: midAdd + '에서 남은 ' + bO + '만큼 더 점프하면 얼마일까요?',
          shortSpeech: midAdd + '에서 ' + bO + ' 더 가면 얼마일까요?',
          answer: ans,
          hint: midAdd + ' 더하기 ' + w(bO, '을/를') + ' 이어 세어 보세요.',
          praise: '정답이에요!'
        })
      ];
      return {
        stratId: stratId,
        stratLabel: meta.label,
        guideLine: meta.guide,
        robotTip: meta.robotTip,
        conceptIntro: '수직선에서는 십의 자리만큼 먼저 크게 점프하고, 남은 일의 자리를 이어서 점프해요.',
        visual: {
          type: 'jump-number-line', op: '+', a: a, b: b, ans: ans, start: a, solved: solved, scaffold: scaf,
          jumps: [
            { label: '+' + bT, land: midAdd, hideDelta: false, hideLand: true },
            { label: '+' + bO, land: ans, hideDelta: false, hideLand: true }
          ]
        },
        exampleLead: b + '을 ' + bT + '과 ' + bO + '으로\n나누어 점프해요!',
        exampleCards: [
          { tone: 'blue', title: '① 크게 점프 (+' + bT + ')', body: a + ' + ' + bT + ' = [' + midAdd + ']' },
          { tone: 'orange', title: '② 작게 점프 (+' + bO + ')', body: midAdd + ' + ' + bO + ' = [' + ans + ']' },
          { tone: 'green', title: '③ 최종 답', body: a + ' + ' + b + ' = [' + ans + ']' }
        ],
        steps: steps,
        guideStep: steps[0],
        explain: a + '에서 +' + bT + ' → ' + midAdd + ', 다시 +' + bO + ' → ' + ans
      };
    }

    /* ==================== 2학년 두 자리 뺄셈 ==================== */
    if (topicId === 'p2-sub-2d') {
      const aT = Math.floor(a / 10) * 10, aO = a % 10;
      const bT = Math.floor(b / 10) * 10, bO = b % 10;

      if (stratId === 'borrow-vcalc') {
        const aTDig = aT / 10, bTDig = bT / 10;
        const needBorrow = aO < bO;
        const newTDig = needBorrow ? (aTDig - 1) : aTDig;
        const effO = needBorrow ? (aO + 10) : aO;
        const ansO = effO - bO;
        const ansTDig = newTDig - bTDig;
        const steps = [
          mkStep({
            label: '일의 자리',
            prompt: needBorrow
              ? (aO + '에서 ' + w(bO, '을/를') + ' 못 빼요! 십의 자리에서 10을 빌려오면 ' + effO + ' − ' + w(bO, '은/는') + ' 얼마인가요?')
              : ('일의 자리부터! ' + aO + ' − ' + w(bO, '은/는') + ' 얼마인가요?'),
            shortPrompt: '일의 자리 ' + effO + ' − ' + w(bO, '은/는') + '?',
            speech: needBorrow
              ? (aO + '에서 ' + w(bO, '을/를') + ' 바로 뺄 수 없어요. 십의 자리에서 10을 빌려오면 ' + effO + ' 빼기 ' + w(bO, '은/는') + ' 얼마인가요?')
              : ('일의 자리 ' + aO + ' 빼기 ' + w(bO, '은/는') + ' 얼마인가요?'),
            shortSpeech: '일의 자리 ' + effO + ' 빼기 ' + w(bO, '은/는') + '?',
            answer: ansO,
            hint: needBorrow
              ? ('10에서 ' + w(bO, '을/를') + ' 먼저 뺀 뒤 원래 있던 ' + w(aO, '을/를') + ' 더해 보세요.')
              : (aO + ' 빼기 ' + w(bO, '을/를') + ' 계산해 보세요.'),
            praise: '잘했어요! 일의 자리는 ' + ansO + '이에요.'
          }),
          mkStep({
            label: '십의 자리',
            prompt: needBorrow
              ? ('십의 자리 ' + aTDig + '에서 1을 빌려줬으니 ' + newTDig + '이 남았어요. ' + newTDig + ' − ' + w(bTDig, '은/는') + ' 얼마인가요?')
              : ('십의 자리 ' + aTDig + ' − ' + w(bTDig, '은/는') + ' 얼마인가요?'),
            shortPrompt: '십의 자리 ' + newTDig + ' − ' + w(bTDig, '은/는') + '?',
            speech: needBorrow
              ? ('십의 자리 ' + aTDig + '에서 1을 빌려줬으니 ' + newTDig + '이 남았어요. ' + newTDig + ' 빼기 ' + w(bTDig, '은/는') + ' 얼마인가요?')
              : ('십의 자리 ' + aTDig + ' 빼기 ' + w(bTDig, '은/는') + ' 얼마인가요?'),
            shortSpeech: '십의 자리 ' + newTDig + ' 빼기 ' + w(bTDig, '은/는') + '?',
            answer: ansTDig,
            hint: '빗금 그은 ' + aTDig + ' 위의 ' + newTDig + '에서 ' + w(bTDig, '을/를') + ' 빼 보세요.',
            praise: '정답이에요! ' + a + ' − ' + b + ' = ' + ans + '이에요.'
          })
        ];
        return {
          stratId: stratId,
          stratLabel: meta.label,
          guideLine: meta.guide,
          robotTip: meta.robotTip,
          conceptIntro: '표준 뺄셈 세로셈은 일의 자리부터 빼요. 못 빼면 십의 자리에 빗금을 긋고 1 줄인 뒤, 일의 자리에 10을 빌려와요.',
          visual: {
            type: 'std-vcalc', op: '-', a: a, b: b, ans: ans, cols: 2, solved: solved, scaffold: scaf,
            borrows: needBorrow ? [
              { col: 0, slashed: true, top: String(newTDig), revealStep: 0 },
              { col: 1, top: '10', isTen: true, revealStep: 0 }
            ] : [],
            ansSteps: [
              { col: 1, val: String(ansO), stepIdx: 0 },
              { col: 0, val: String(ansTDig), stepIdx: 1, isFinal: true }
            ],
            guideNote: '십에 빗금 긋고 1 줄인 뒤, 일의 자리에 10 빌려와요'
          },
          exampleLead: aO + '에서 ' + bO + '을 못 빼니\n십에서 10을 빌려와요!',
          exampleCards: [
            { tone: 'purple', title: '① 10 빌려오기', body: aTDig + '→' + newTDig + ' , ' + aO + '→' + effO, note: '십에 빗금, 일에 10' },
            { tone: 'orange', title: '② 일의 자리 빼기', body: effO + ' − ' + bO + ' = [' + ansO + ']' },
            { tone: 'blue', title: '③ 십의 자리 빼기', body: newTDig + ' − ' + bTDig + ' = [' + ansTDig + ']' },
            { tone: 'green', title: '④ 최종 답', body: a + ' − ' + b + ' = [' + ans + ']' }
          ],
          steps: steps,
          guideStep: steps[0],
          explain: '십에서 10 빌려와 일의 자리 ' + effO + '−' + bO + '=' + ansO + ', 십의 자리 ' + newTDig + '−' + bTDig + '=' + ansTDig + ' → ' + ans
        };
      }

      if (stratId === 'round-adjust-sub') {
        const adj = 10 - bO, roundNum = b + adj, step1Val = a - roundNum;
        const steps = [
          mkStep({
            label: '어림수 빼기',
            prompt: w(b, '을/를') + ' ' + w(roundNum, '으로/로') + ' 바꿨어요. 먼저 ' + a + ' − ' + w(roundNum, '은/는') + ' 얼마인가요?',
            shortPrompt: a + ' − ' + w(roundNum, '은/는') + '?',
            speech: w(b, '을/를') + ' 빼기 쉬운 ' + w(roundNum, '으로/로') + ' 바꿨어요. 먼저 ' + a + ' 빼기 ' + w(roundNum, '은/는') + ' 얼마인가요?',
            shortSpeech: a + ' 빼기 ' + w(roundNum, '은/는') + ' 얼마인가요?',
            answer: step1Val,
            hint: '십의 자리에서 ' + (roundNum / 10) + '만 빼고 일의 자리 ' + w(aO, '은/는') + ' 그대로 두세요.',
            praise: '잘했어요! ' + step1Val + '이에요.'
          }),
          mkStep({
            label: '돌려주기',
            prompt: w(adj, '을/를') + ' 더 뺐으니 돌려줘야 해요. ' + step1Val + ' + ' + w(adj, '은/는') + ' 얼마일까요?',
            shortPrompt: step1Val + ' + ' + w(adj, '은/는') + '?',
            speech: w(adj, '을/를') + ' 더 뺐으니 다시 돌려줘야 해요. ' + step1Val + ' 더하기 ' + w(adj, '은/는') + ' 얼마일까요?',
            shortSpeech: step1Val + ' 더하기 ' + w(adj, '은/는') + ' 얼마일까요?',
            answer: ans,
            hint: step1Val + '에 ' + w(adj, '을/를') + ' 더해 보세요.',
            praise: '정답이에요!'
          })
        ];
        return {
          stratId: stratId,
          stratLabel: meta.label,
          guideLine: meta.guide,
          robotTip: meta.robotTip,
          conceptIntro: '빼는 수 ' + w(b, '을/를') + ' 가까운 몇십인 ' + w(roundNum, '으로/로') + ' 먼저 뺀 뒤, 더 뺀 ' + w(adj, '을/를') + ' 돌려주는 방법이에요.',
          visual: { type: 'round-adjust-flow', op: '-', a: a, b: b, roundNum: roundNum, adjust: adj, step1Val: step1Val, ans: ans, solved: solved, scaffold: scaf },
          exampleLead: w(b, '은/는') + ' ' + roundNum + '에 가까워요!\n(' + adj + ' 더 빼고 돌려주기)',
          exampleCards: [
            { tone: 'purple', title: '① 몇십 만들기', body: b + ' →(+' + adj + ') [' + roundNum + ']' },
            { tone: 'blue', title: '② 먼저 빼기', body: a + ' − ' + roundNum + ' = [' + step1Val + ']' },
            { tone: 'orange', title: '③ ' + adj + ' 돌려주기', body: step1Val + ' + ' + adj + ' = [' + ans + ']', note: adj + ' 더 뺐으니 돌려주기' },
            { tone: 'green', title: '④ 최종 답', body: a + ' − ' + b + ' = [' + ans + ']' }
          ],
          steps: steps,
          guideStep: steps[0],
          explain: w(b, '을/를') + ' ' + roundNum + '(+' + adj + ')으로 바꿔 ' + a + '−' + roundNum + '=' + step1Val + ', ' + step1Val + '+' + adj + '=' + ans
        };
      }

      if (stratId === 'place-split-sub') {
        const decT = aT - 10, incO = aO + 10;
        const diffT = decT - bT, diffO = incO - bO;
        const steps = [
          mkStep({
            label: '십의 자리',
            prompt: '십을 하나 빌려줬어요. 십의 자리 ' + decT + ' − ' + w(bT, '은/는') + ' 얼마인가요?',
            shortPrompt: '십의 자리 ' + decT + ' − ' + w(bT, '은/는') + '?',
            speech: '일의 자리에 10을 하나 빌려줬어요. 먼저 십의 자리 ' + decT + ' 빼기 ' + w(bT, '은/는') + ' 얼마인가요?',
            shortSpeech: '십의 자리 ' + decT + ' 빼기 ' + w(bT, '은/는') + '?',
            answer: diffT,
            hint: (decT / 10) + ' 빼기 ' + (bT / 10) + '에 0을 붙이면 돼요.',
            praise: '잘했어요! 십의 자리는 ' + diffT + '이에요.'
          }),
          mkStep({
            label: '일의 자리',
            prompt: '이제 일의 자리 ' + incO + ' − ' + w(bO, '은/는') + ' 얼마인가요?',
            shortPrompt: '일의 자리 ' + incO + ' − ' + w(bO, '은/는') + '?',
            speech: '이제 일의 자리 ' + incO + ' 빼기 ' + w(bO, '은/는') + ' 얼마인가요?',
            shortSpeech: '일의 자리 ' + incO + ' 빼기 ' + w(bO, '은/는') + '?',
            answer: diffO,
            hint: '10에서 ' + w(bO, '을/를') + ' 먼저 뺀 뒤 ' + w(aO, '을/를') + ' 더해 보세요.',
            praise: '좋아요! 일의 자리는 ' + diffO + '이에요.'
          }),
          mkStep({
            label: '합치기',
            prompt: '남은 ' + diffT + ' + ' + w(diffO, '은/는') + ' 얼마일까요?',
            shortPrompt: diffT + ' + ' + w(diffO, '은/는') + '?',
            speech: '마지막으로 남은 ' + diffT + ' 더하기 ' + w(diffO, '은/는') + ' 얼마일까요?',
            shortSpeech: diffT + ' 더하기 ' + w(diffO, '은/는') + ' 얼마일까요?',
            answer: ans,
            hint: w(diffT, '과/와') + ' ' + w(diffO, '을/를') + ' 하나로 합쳐 보세요.',
            praise: '정답이에요!'
          })
        ];
        return {
          stratId: stratId,
          stratLabel: meta.label,
          guideLine: meta.guide,
          robotTip: meta.robotTip,
          conceptIntro: aO + '에서 ' + w(bO, '을/를') + ' 바로 뺄 수 없어서 ' + w(a, '을/를') + ' ' + decT + '과 ' + w(incO, '으로/로') + ' 갈라 계산해요.',
          visual: {
            type: 'place-split-tree', op: '-', a: a, b: b,
            origAT: aT, origAO: aO,
            aT: decT, aO: incO, bT: bT, bO: bO, sumT: diffT, sumO: diffO, ans: ans, solved: solved, scaffold: scaf
          },
          exampleLead: aO + '에서 ' + bO + '을 못 빼니\n10을 빌려와요!',
          exampleCards: [
            { tone: 'purple', title: '① 10 빌려 가르기', body: a + ' → (' + decT + ',' + incO + ')', note: aT + '→' + decT + ', ' + aO + '→' + incO },
            { tone: 'blue', title: '② 십끼리 빼기', body: decT + ' − ' + bT + ' = [' + diffT + ']' },
            { tone: 'orange', title: '③ 일끼리 빼기', body: incO + ' − ' + bO + ' = [' + diffO + ']' },
            { tone: 'green', title: '④ 남은 수 합치기', body: diffT + ' + ' + diffO + ' = [' + ans + ']' }
          ],
          steps: steps,
          guideStep: steps[0],
          explain: w(a, '을/를') + ' ' + decT + '과 ' + w(incO, '으로/로') + ' 갈라 (' + decT + '−' + bT + ')+(' + incO + '−' + bO + ') = ' + diffT + '+' + diffO + ' = ' + ans
        };
      }

      if (stratId === 'hundred-win-sub') {
        const endRow = Math.floor((ans - 1) / 10) + 1;
        const startRow = Math.floor((a - 1) / 10) + 1;
        const rows = Math.max(3, Math.min(4, startRow - endRow + 1));
        const midVal = a - bT;
        const stepRows = bT / 10;
        const steps = [
          mkStep({
            label: '위로 이동',
            prompt: a + '에서 위로 ' + stepRows + '칸 올라가면 노란 칸은 어떤 수인가요?',
            shortPrompt: a + '에서 위로 ' + stepRows + '칸 올라가면?',
            speech: a + '에서 위로 ' + stepRows + '칸 올라가면 노란 칸은 어떤 수인가요?',
            shortSpeech: a + '에서 위로 ' + stepRows + '칸 올라가면 얼마일까요?',
            answer: midVal,
            hint: '100수표에서 위로 1칸 올라갈 때마다 10씩 작아져요. ' + a + ' 빼기 ' + w(bT, '을/를') + ' 생각해 보세요.',
            praise: '잘했어요! 노란 칸은 ' + midVal + '이에요.'
          }),
          mkStep({
            label: '왼쪽 이동',
            prompt: midVal + '에서 왼쪽으로 ' + bO + '칸 더 가면 초록 칸은 얼마일까요?',
            shortPrompt: midVal + '에서 왼쪽으로 ' + bO + '칸 가면?',
            speech: midVal + '에서 왼쪽으로 ' + bO + '칸 더 가면 초록 칸은 얼마일까요?',
            shortSpeech: midVal + '에서 왼쪽으로 ' + bO + '칸 가면 얼마일까요?',
            answer: ans,
            hint: '왼쪽으로 1칸 갈 때마다 1씩 작아져요. ' + midVal + ' 빼기 ' + w(bO, '을/를') + ' 계산해 보세요.',
            praise: '정답이에요!'
          })
        ];
        return {
          stratId: stratId,
          stratLabel: meta.label,
          guideLine: meta.guide,
          robotTip: meta.robotTip,
          conceptIntro: '100수표에서 뺄셈은 위로 한 칸 갈 때마다 10 작아지고, 왼쪽으로 한 칸 갈 때마다 1 작아져요.',
          visual: { type: 'hundred-chart-window', op: '-', a: a, b: b, start: a, midVal: midVal, end: ans, stepRows: stepRows, stepCols: -bO, startRow: endRow, rows: rows, solved: solved, scaffold: scaf },
          exampleLead: a + '에서 거꾸로\n길을 찾아가요!',
          exampleCards: [
            { tone: 'blue', title: '① 위로 ' + stepRows + '칸', body: a + ' − ' + bT + ' = [' + midVal + ']', note: '1칸마다 −10' },
            { tone: 'orange', title: '② 왼쪽 ' + bO + '칸', body: midVal + ' − ' + bO + ' = [' + ans + ']', note: '1칸마다 −1' },
            { tone: 'green', title: '③ 도착한 수', body: a + ' − ' + b + ' = [' + ans + ']' }
          ],
          steps: steps,
          guideStep: steps[0],
          explain: a + '에서 위로 ' + stepRows + '칸(' + midVal + '), 왼쪽으로 ' + bO + '칸 이동하면 ' + ans
        };
      }

      const midSub = a - bT;
      const steps = [
        mkStep({
          label: '십만큼 빼기',
          prompt: a + '에서 거꾸로 ' + bT + '만큼 먼저 점프하면 얼마인가요?',
          shortPrompt: a + '에서 거꾸로 ' + bT + ' 점프하면?',
          speech: a + '에서 거꾸로 ' + bT + '만큼 먼저 점프하면 어디에 도착할까요?',
          shortSpeech: a + '에서 ' + bT + '만큼 뒤로 점프하면 얼마일까요?',
          answer: midSub,
          hint: '십의 자리에서 ' + (bT / 10) + '만 빼고 일의 자리 ' + w(aO, '은/는') + ' 그대로예요.',
          praise: '잘했어요! ' + midSub + '에 도착했어요.'
        }),
        mkStep({
          label: '일만큼 빼기',
          prompt: midSub + '에서 거꾸로 ' + bO + '만큼 더 점프하면 얼마일까요?',
          shortPrompt: midSub + '에서 ' + bO + ' 더 뒤로 가면?',
          speech: midSub + '에서 거꾸로 ' + bO + '만큼 더 점프하면 얼마일까요?',
          shortSpeech: midSub + '에서 ' + bO + ' 더 빼면 얼마일까요?',
          answer: ans,
          hint: midSub + ' 빼기 ' + w(bO, '을/를') + ' 계산해 보세요.',
          praise: '정답이에요!'
        })
      ];
      return {
        stratId: stratId,
        stratLabel: meta.label,
        guideLine: meta.guide,
        robotTip: meta.robotTip,
        conceptIntro: '수직선에서 십의 자리만큼 먼저 크게 뒤로 점프하고, 남은 일의 자리를 이어서 빼요.',
        visual: {
          type: 'jump-number-line', op: '-', a: a, b: b, ans: ans, backward: true, start: a, solved: solved, scaffold: scaf,
          jumps: [
            { label: '−' + bT, land: midSub, hideDelta: false, hideLand: true },
            { label: '−' + bO, land: ans, hideDelta: false, hideLand: true }
          ]
        },
        exampleLead: b + '을 ' + bT + '과 ' + bO + '으로\n나누어 뒤로 뛰어요!',
        exampleCards: [
          { tone: 'blue', title: '① 크게 뒤로 (−' + bT + ')', body: a + ' − ' + bT + ' = [' + midSub + ']' },
          { tone: 'orange', title: '② 작게 뒤로 (−' + bO + ')', body: midSub + ' − ' + bO + ' = [' + ans + ']' },
          { tone: 'green', title: '③ 최종 답', body: a + ' − ' + b + ' = [' + ans + ']' }
        ],
        steps: steps,
        guideStep: steps[0],
        explain: a + '에서 −' + bT + ' → ' + midSub + ', 다시 −' + bO + ' → ' + ans
      };
    }

    /* ==================== 2학년 곱셈구구 배열 분배 ==================== */
    if (topicId === 'p2-mul-split') {
      if (stratId === 'ten-minus-split') {
        const rem = 10 - a;
        const p10 = 10 * b, pRem = rem * b;
        const steps = [
          mkStep({
            label: '10의 묶음',
            prompt: '먼저 쉬운 10줄! 10 × ' + w(b, '은/는') + ' 얼마인가요?',
            shortPrompt: '10 × ' + w(b, '은/는') + '?',
            speech: '먼저 쉬운 10단부터 구해요. 10 곱하기 ' + w(b, '은/는') + ' 얼마인가요?',
            shortSpeech: '10 곱하기 ' + w(b, '은/는') + ' 얼마인가요?',
            answer: p10,
            hint: b + '에 0을 하나 붙이면 10 × ' + b + '가 돼요.',
            praise: '잘했어요! 10줄은 ' + p10 + '개예요.'
          }),
          mkStep({
            label: '뺄 묶음',
            prompt: '10줄보다 ' + rem + '줄 많아요. 뺄 부분 ' + rem + ' × ' + w(b, '은/는') + ' 얼마인가요?',
            shortPrompt: '뺄 부분 ' + rem + ' × ' + w(b, '은/는') + '?',
            speech: '10줄에서 ' + rem + '줄을 빼야 해요. ' + rem + ' 곱하기 ' + w(b, '은/는') + ' 얼마인가요?',
            shortSpeech: rem + ' 곱하기 ' + w(b, '은/는') + ' 얼마인가요?',
            answer: pRem,
            hint: rem + '단 구구단으로 ' + rem + ' 곱하기 ' + w(b, '을/를') + ' 구해 보세요.',
            praise: '좋아요! ' + pRem + '개를 빼면 돼요.'
          }),
          mkStep({
            label: '빼서 구하기',
            prompt: '이제 10줄에서 빼면 ' + p10 + ' − ' + w(pRem, '은/는') + ' 얼마일까요?',
            shortPrompt: p10 + ' − ' + w(pRem, '은/는') + '?',
            speech: '이제 ' + p10 + ' 빼기 ' + w(pRem, '은/는') + ' 얼마일까요?',
            shortSpeech: p10 + ' 빼기 ' + w(pRem, '은/는') + ' 얼마일까요?',
            answer: ans,
            hint: p10 + '에서 ' + w(pRem, '을/를') + ' 빼 보세요.',
            praise: '정답이에요!'
          })
        ];
        return {
          stratId: stratId,
          stratLabel: meta.label,
          guideLine: meta.guide,
          robotTip: meta.robotTip,
          conceptIntro: a + '단은 10에 아주 가까워요. 쉬운 10줄(' + p10 + ')에서 남는 ' + rem + '줄(' + pRem + ')을 빼면 금방 구할 수 있어요.',
          visual: { type: 'array-split-grid', mode: 'sub-from-ten', a: a, b: b, ans: ans, solved: solved, scaffold: scaf },
          exampleLead: a + '줄은 10줄에서\n' + rem + '줄만 빼면 돼요!',
          exampleCards: [
            { tone: 'blue', title: '① 10줄 먼저 곱하기', body: '10 × ' + b + ' = [' + p10 + ']' },
            { tone: 'orange', title: '② 뺄 ' + rem + '줄 곱하기', body: rem + ' × ' + b + ' = [' + pRem + ']' },
            { tone: 'green', title: '③ 빼서 답 구하기', body: p10 + ' − ' + pRem + ' = [' + ans + ']' }
          ],
          steps: steps,
          guideStep: steps[0],
          explain: a + '×' + b + ' = (10×' + b + ')−(' + rem + '×' + b + ') = ' + p10 + '−' + pRem + ' = ' + ans
        };
      }

      const s1 = 5, s2 = a - 5;
      const p1 = s1 * b, p2 = s2 * b;
      const steps = [
        mkStep({
          label: '5의 묶음',
          prompt: '먼저 쉬운 파란색 5줄! 5 × ' + w(b, '은/는') + ' 얼마인가요?',
          shortPrompt: '파란색 5 × ' + w(b, '은/는') + '?',
          speech: '먼저 쉬운 5단부터 구해요. 5 곱하기 ' + w(b, '은/는') + ' 얼마인가요?',
          shortSpeech: '5 곱하기 ' + w(b, '은/는') + ' 얼마인가요?',
          answer: p1,
          hint: '5단 구구단을 떠올려 5 곱하기 ' + w(b, '을/를') + ' 구해 보세요.',
          praise: '잘했어요! 윗부분은 ' + p1 + '개예요.'
        }),
        mkStep({
          label: '나머지 묶음',
          prompt: '이제 아래 주황색 ' + s2 + '줄! ' + s2 + ' × ' + w(b, '은/는') + ' 얼마인가요?',
          shortPrompt: '주황색 ' + s2 + ' × ' + w(b, '은/는') + '?',
          speech: '이제 아래 주황색 ' + s2 + '줄을 구해요. ' + s2 + ' 곱하기 ' + w(b, '은/는') + ' 얼마인가요?',
          shortSpeech: s2 + ' 곱하기 ' + w(b, '은/는') + ' 얼마인가요?',
          answer: p2,
          hint: s2 + '단 구구단으로 ' + s2 + ' 곱하기 ' + w(b, '을/를') + ' 구해 보세요.',
          praise: '좋아요! 아랫부분은 ' + p2 + '개예요.'
        }),
        mkStep({
          label: '합치기',
          prompt: '두 부분을 합치면 ' + p1 + ' + ' + w(p2, '은/는') + ' 얼마일까요?',
          shortPrompt: p1 + ' + ' + w(p2, '은/는') + '?',
          speech: '이제 두 부분을 합쳐요. ' + p1 + ' 더하기 ' + w(p2, '은/는') + ' 얼마일까요?',
          shortSpeech: p1 + ' 더하기 ' + w(p2, '은/는') + ' 얼마일까요?',
          answer: ans,
          hint: p1 + '에 ' + w(p2, '을/를') + ' 더해 보세요.',
          praise: '정답이에요!'
        })
      ];
      return {
        stratId: stratId,
        stratLabel: meta.label,
        guideLine: meta.guide,
        robotTip: meta.robotTip,
        conceptIntro: '어려운 ' + a + '단은 쉬운 5줄과 나머지 ' + s2 + '줄로 쪼개서 더하면 금방 구할 수 있어요.',
        visual: { type: 'array-split-grid', a: a, b: b, split1: s1, split2: s2, prod1: p1, prod2: p2, ans: ans, solved: solved, scaffold: scaf },
        exampleLead: a + '줄을 쉬운 5줄과\n' + s2 + '줄로 쪼개요!',
        exampleCards: [
          { tone: 'blue', title: '① 5줄 먼저 곱하기', body: '5 × ' + b + ' = [' + p1 + ']' },
          { tone: 'orange', title: '② 남은 ' + s2 + '줄 곱하기', body: s2 + ' × ' + b + ' = [' + p2 + ']' },
          { tone: 'green', title: '③ 모아서 더하기', body: p1 + ' + ' + p2 + ' = [' + ans + ']' }
        ],
        steps: steps,
        guideStep: steps[0],
        explain: a + '×' + b + ' = (5×' + b + ')+(' + s2 + '×' + b + ') = ' + p1 + '+' + p2 + ' = ' + ans
      };
    }

    /* ==================== 3학년 세 자리 덧셈 ==================== */
    if (topicId === 'p3-add-3d') {
      const aH = Math.floor(a / 100) * 100, aT = Math.floor((a % 100) / 10) * 10, aO = a % 10;
      const bH = Math.floor(b / 100) * 100, bT = Math.floor((b % 100) / 10) * 10, bO = b % 10;

      if (stratId === 'round-adjust-3d') {
        const roundNum = Math.ceil(a / 100) * 100, adj = roundNum - a, step1Val = roundNum + b;
        const steps = [
          mkStep({
            label: '몇백 더하기',
            prompt: w(a, '을/를') + ' ' + w(roundNum, '으로/로') + ' 바꿨어요. ' + roundNum + ' + ' + w(b, '은/는') + ' 얼마인가요?',
            shortPrompt: roundNum + ' + ' + w(b, '은/는') + '?',
            speech: w(a, '을/를') + ' 가까운 몇백인 ' + w(roundNum, '으로/로') + ' 바꿨어요. ' + roundNum + ' 더하기 ' + w(b, '은/는') + ' 얼마인가요?',
            shortSpeech: roundNum + ' 더하기 ' + w(b, '은/는') + ' 얼마인가요?',
            answer: step1Val,
            hint: '백의 자리만 ' + (roundNum / 100) + ' 커지면 돼요.',
            praise: '잘했어요! ' + step1Val + '이에요.'
          }),
          mkStep({
            label: '보정하기',
            prompt: w(adj, '을/를') + ' 더 더했으니 빼야 해요. ' + step1Val + ' − ' + w(adj, '은/는') + ' 얼마일까요?',
            shortPrompt: step1Val + ' − ' + w(adj, '은/는') + '?',
            speech: w(adj, '을/를') + ' 더 더했으니 빼 줘야 해요. ' + step1Val + ' 빼기 ' + w(adj, '은/는') + ' 얼마일까요?',
            shortSpeech: step1Val + ' 빼기 ' + w(adj, '은/는') + ' 얼마일까요?',
            answer: ans,
            hint: step1Val + '에서 ' + w(adj, '을/를') + ' 빼 보세요.',
            praise: '정답이에요!'
          })
        ];
        return {
          stratId: stratId,
          stratLabel: meta.label,
          guideLine: meta.guide,
          robotTip: meta.robotTip,
          conceptIntro: w(a, '을/를') + ' 가까운 몇백인 ' + w(roundNum, '으로/로') + ' 먼저 더한 뒤, 더 보탠 ' + w(adj, '을/를') + ' 빼 주는 방법이에요.',
          visual: { type: 'round-adjust-flow', op: '+', a: a, b: b, roundNum: roundNum, adjust: adj, step1Val: step1Val, ans: ans, solved: solved, scaffold: scaf },
          exampleLead: w(a, '은/는') + ' ' + roundNum + '에 가까워요!\n(' + adj + ' 더해 ' + roundNum + ' 만들기)',
          exampleCards: [
            { tone: 'purple', title: '① 몇백 만들기', body: a + ' →(+' + adj + ') [' + roundNum + ']' },
            { tone: 'blue', title: '② 먼저 더하기', body: roundNum + ' + ' + b + ' = [' + step1Val + ']' },
            { tone: 'orange', title: '③ 더해준 ' + adj + ' 빼기', body: step1Val + ' − ' + adj + ' = [' + ans + ']', note: adj + ' 더했으니 ' + adj + ' 빼기' },
            { tone: 'green', title: '④ 최종 답', body: a + ' + ' + b + ' = [' + ans + ']' }
          ],
          steps: steps,
          guideStep: steps[0],
          explain: w(a, '을/를') + ' ' + roundNum + '(+' + adj + ')으로 바꿔 ' + roundNum + '+' + b + '=' + step1Val + ', ' + step1Val + '−' + adj + '=' + ans
        };
      }

      if (stratId === 'carry-vcalc-3d-1' || stratId === 'carry-vcalc-3d-2') {
        const isTwoCarry = stratId === 'carry-vcalc-3d-2';
        const aTDig = aT / 10, bTDig = bT / 10;
        const aHDig = aH / 100, bHDig = bH / 100;
        const sumO = aO + bO;
        const carry1 = Math.floor(sumO / 10);
        const ansO = sumO % 10;
        const sumT = aTDig + bTDig + carry1;
        const carry2 = Math.floor(sumT / 10);
        const ansTDig = sumT % 10;
        const ansHDig = aHDig + bHDig + carry2;
        const carries = [];
        if (carry1) carries.push({ col: 1, val: carry1, revealStep: 0 });
        if (carry2) carries.push({ col: 0, val: carry2, revealStep: 1 });

        const steps = [
          mkStep({
            label: '일의 자리',
            prompt: '일의 자리부터! ' + aO + ' + ' + bO + ' = ' + sumO + '이에요. 일의 자리에 쓸 숫자는?',
            shortPrompt: '일의 자리 ' + aO + ' + ' + bO + ' → 쓸 숫자는?',
            speech: '일의 자리부터 더해요. ' + aO + ' 더하기 ' + w(bO, '은/는') + ' ' + sumO + '이에요. 일의 자리에 쓸 숫자는 얼마인가요?',
            shortSpeech: '일의 자리 ' + aO + ' 더하기 ' + bO + '에서 쓸 숫자는?',
            answer: ansO,
            hint: carry1
              ? (sumO + '에서 일의 자리 ' + w(ansO, '을/를') + ' 쓰고, 십의 자리 위에 1을 올려요.')
              : (aO + ' 더하기 ' + w(bO, '을/를') + ' 그대로 써요.'),
            praise: carry1
              ? ('잘했어요! ' + w(ansO, '을/를') + ' 쓰고 십의 자리 위에 1을 올려요.')
              : ('좋아요! 일의 자리는 ' + ansO + '이에요.')
          }),
          mkStep({
            label: '십의 자리',
            prompt: '십의 자리! ' + (carry1 ? '올라온 1 + ' : '') + aTDig + ' + ' + bTDig + ' = ' + sumT + '이에요. 십의 자리에 쓸 숫자는?',
            shortPrompt: '십의 자리 ' + (carry1 ? '1 + ' : '') + aTDig + ' + ' + bTDig + ' → 쓸 숫자는?',
            speech: '이제 십의 자리를 더해요. ' + (carry1 ? '올라온 1과 ' : '') + aTDig + ' 더하기 ' + w(bTDig, '은/는') + ' ' + sumT + '이에요. 십의 자리에 쓸 숫자는?',
            shortSpeech: '십의 자리 ' + (carry1 ? '1 더하기 ' : '') + aTDig + ' 더하기 ' + w(bTDig, '은/는') + '?',
            answer: ansTDig,
            hint: carry2
              ? (sumT + '에서 ' + w(ansTDig, '을/를') + ' 쓰고, 백의 자리 위에 1을 올려요.')
              : ((carry1 ? '올라온 1을 잊지 말고 ' : '') + aTDig + ' + ' + bTDig + (carry1 ? ' + 1' : '') + '을 구해 보세요.'),
            praise: carry2
              ? ('잘했어요! ' + w(ansTDig, '을/를') + ' 쓰고 백의 자리 위에 1을 올려요.')
              : ('좋아요! 십의 자리는 ' + ansTDig + '이에요.')
          }),
          mkStep({
            label: '백의 자리',
            prompt: '백의 자리! ' + (carry2 ? '올라온 1 + ' : '') + aHDig + ' + ' + w(bHDig, '은/는') + ' 얼마인가요?',
            shortPrompt: '백의 자리 ' + (carry2 ? '1 + ' : '') + aHDig + ' + ' + w(bHDig, '은/는') + '?',
            speech: '마지막 백의 자리예요. ' + (carry2 ? '올라온 1과 ' : '') + aHDig + ' 더하기 ' + w(bHDig, '은/는') + ' 얼마인가요?',
            shortSpeech: '백의 자리 ' + (carry2 ? '1 더하기 ' : '') + aHDig + ' 더하기 ' + w(bHDig, '은/는') + '?',
            answer: ansHDig,
            hint: (carry2 ? '백의 자리에 올라온 1을 꼭 더해 ' : '') + aHDig + ' + ' + bHDig + (carry2 ? ' + 1' : '') + '을 계산하세요.',
            praise: '정답이에요! ' + a + ' + ' + b + ' = ' + ans + '이에요.'
          })
        ];
        return {
          stratId: stratId,
          stratLabel: meta.label,
          guideLine: meta.guide,
          robotTip: meta.robotTip,
          conceptIntro: isTwoCarry
            ? '일의 자리와 십의 자리에서 받아올림이 두 번 일어나는 세로셈이에요. 올라온 1을 빠뜨리지 않고 차례대로 더해요.'
            : '일 또는 십의 자리 중 받아올림이 한 번만 일어나는 세로셈이에요. 10이 넘는 자리에서 윗자리에 1을 올려 적어요.',
          visual: {
            type: 'std-vcalc', op: '+', a: a, b: b, ans: ans, cols: 3, solved: solved, scaffold: scaf,
            carries: carries,
            ansSteps: [
              { col: 2, val: String(ansO), stepIdx: 0 },
              { col: 1, val: String(ansTDig), stepIdx: 1 },
              { col: 0, val: String(ansHDig), stepIdx: 2, isFinal: true }
            ],
            guideNote: isTwoCarry
              ? '받아올림이 두 번! 일·십에서 올라온 1을 꼭 더해요'
              : '받아올림이 한 번! 10이 넘는 자리에서만 1을 올려요'
          },
          exampleLead: a + ' + ' + b + (isTwoCarry ? '\n받아올림 두 번!' : '\n받아올림 한 번!'),
          exampleCards: [
            { tone: 'orange', title: '① 일의 자리', body: aO + ' + ' + bO + ' = ' + sumO, note: carry1 ? (ansO + ' 쓰고 십에 1 올림') : (ansO + ' 쓰기') },
            { tone: 'blue', title: '② 십의 자리', body: (carry1 ? '1+' : '') + aTDig + '+' + bTDig + ' = ' + sumT, note: carry2 ? (ansTDig + ' 쓰고 백에 1 올림') : (ansTDig + ' 쓰기') },
            { tone: 'purple', title: '③ 백의 자리', body: (carry2 ? '1+' : '') + aHDig + '+' + bHDig + ' = [' + ansHDig + ']' },
            { tone: 'green', title: '④ 최종 답', body: a + ' + ' + b + ' = [' + ans + ']' }
          ],
          steps: steps,
          guideStep: steps[0],
          explain: '일(' + ansO + (carry1 ? ', 올림1' : '') + ') → 십(' + ansTDig + (carry2 ? ', 올림1' : '') + ') → 백(' + ansHDig + ') = ' + ans
        };
      }

      if (stratId === 'jump-line-3d') {
        const m1 = a + bH, m2 = a + bH + bT;
        const steps = [
          mkStep({
            label: '백 점프',
            prompt: a + '에서 먼저 ' + bH + '만큼 크게 점프하면 얼마인가요?',
            shortPrompt: a + '에서 ' + bH + ' 점프하면?',
            speech: a + '에서 먼저 ' + bH + '만큼 크게 점프하면 얼마인가요?',
            shortSpeech: a + '에서 ' + bH + ' 점프하면 얼마인가요?',
            answer: m1,
            hint: '백의 자리만 ' + (bH / 100) + ' 커져요.',
            praise: '잘했어요! ' + m1 + '에 도착했어요.'
          }),
          mkStep({
            label: '십 점프',
            prompt: m1 + '에서 ' + bT + '만큼 더 점프하면 얼마인가요?',
            shortPrompt: m1 + '에서 ' + bT + ' 더 점프하면?',
            speech: m1 + '에서 ' + bT + '만큼 더 점프하면 얼마인가요?',
            shortSpeech: m1 + '에서 ' + bT + ' 더 가면 얼마인가요?',
            answer: m2,
            hint: m1 + '에 ' + w(bT, '을/를') + ' 더해 보세요.',
            praise: '좋아요! ' + m2 + '에 도착했어요.'
          }),
          mkStep({
            label: '일 점프',
            prompt: m2 + '에서 남은 ' + bO + '만큼 더 점프하면 얼마일까요?',
            shortPrompt: m2 + '에서 ' + bO + ' 더 가면?',
            speech: m2 + '에서 남은 ' + bO + '만큼 더 점프하면 얼마일까요?',
            shortSpeech: m2 + '에서 ' + bO + ' 더 가면 얼마일까요?',
            answer: ans,
            hint: m2 + ' 더하기 ' + w(bO, '을/를') + ' 계산해 보세요.',
            praise: '정답이에요!'
          })
        ];
        return {
          stratId: stratId,
          stratLabel: meta.label,
          guideLine: meta.guide,
          robotTip: meta.robotTip,
          conceptIntro: '세 자리 수직선에서는 백, 십, 일 순서로 큰 자리부터 세 번 나누어 점프해요.',
          visual: {
            type: 'jump-number-line', op: '+', a: a, b: b, ans: ans, start: a, solved: solved, scaffold: scaf,
            jumps: [
              { label: '+' + bH, land: m1, hideDelta: false, hideLand: true },
              { label: '+' + bT, land: m2, hideDelta: false, hideLand: true },
              { label: '+' + bO, land: ans, hideDelta: false, hideLand: true }
            ]
          },
          exampleLead: b + '을 백·십·일로\n세 번 점프해요!',
          exampleCards: [
            { tone: 'purple', title: '① 백 점프 (+' + bH + ')', body: a + ' → [' + m1 + ']' },
            { tone: 'blue', title: '② 십 점프 (+' + bT + ')', body: m1 + ' → [' + m2 + ']' },
            { tone: 'orange', title: '③ 일 점프 (+' + bO + ')', body: m2 + ' → [' + ans + ']' },
            { tone: 'green', title: '④ 최종 답', body: a + ' + ' + b + ' = [' + ans + ']' }
          ],
          steps: steps,
          guideStep: steps[0],
          explain: a + ' →(+' + bH + ') ' + m1 + ' →(+' + bT + ') ' + m2 + ' →(+' + bO + ') ' + ans
        };
      }

      const sH = aH + bH, sT = aT + bT, sO = aO + bO;
      const steps = [
        mkStep({
          label: '백의 자리',
          prompt: '먼저 백의 자리끼리! ' + aH + ' + ' + w(bH, '은/는') + ' 얼마인가요?',
          shortPrompt: '백의 자리 ' + aH + ' + ' + w(bH, '은/는') + '?',
          speech: '먼저 백의 자리끼리 더해요. ' + aH + ' 더하기 ' + w(bH, '은/는') + ' 얼마인가요?',
          shortSpeech: '백의 자리 ' + aH + ' 더하기 ' + w(bH, '은/는') + '?',
          answer: sH,
          hint: (aH / 100) + ' 더하기 ' + (bH / 100) + '에 00을 붙이세요.',
          praise: '잘했어요! 백의 자리는 ' + sH + '이에요.'
        }),
        mkStep({
          label: '십의 자리',
          prompt: '이제 십의 자리끼리! ' + aT + ' + ' + w(bT, '은/는') + ' 얼마인가요?',
          shortPrompt: '십의 자리 ' + aT + ' + ' + w(bT, '은/는') + '?',
          speech: '이제 십의 자리끼리 더해요. ' + aT + ' 더하기 ' + w(bT, '은/는') + ' 얼마인가요?',
          shortSpeech: '십의 자리 ' + aT + ' 더하기 ' + w(bT, '은/는') + '?',
          answer: sT,
          hint: (aT / 10) + ' 더하기 ' + (bT / 10) + '에 0을 하나 붙이세요.',
          praise: '좋아요! 십의 자리는 ' + sT + '이에요.'
        }),
        mkStep({
          label: '일의 자리',
          prompt: '이제 일의 자리끼리! ' + aO + ' + ' + w(bO, '은/는') + ' 얼마인가요?',
          shortPrompt: '일의 자리 ' + aO + ' + ' + w(bO, '은/는') + '?',
          speech: '이제 일의 자리끼리 더해요. ' + aO + ' 더하기 ' + w(bO, '은/는') + ' 얼마인가요?',
          shortSpeech: '일의 자리 ' + aO + ' 더하기 ' + w(bO, '은/는') + '?',
          answer: sO,
          hint: aO + ' 더하기 ' + w(bO, '을/를') + ' 계산해 보세요.',
          praise: '맞아요! 일의 자리는 ' + sO + '이에요.'
        }),
        mkStep({
          label: '합치기',
          prompt: '마지막으로 ' + sH + ' + ' + sT + ' + ' + w(sO, '은/는') + ' 얼마일까요?',
          shortPrompt: sH + ' + ' + sT + ' + ' + w(sO, '은/는') + '?',
          speech: '마지막으로 ' + sH + ' 더하기 ' + sT + ' 더하기 ' + w(sO, '은/는') + ' 얼마일까요?',
          shortSpeech: sH + ' 더하기 ' + sT + ' 더하기 ' + w(sO, '은/는') + '?',
          answer: ans,
          hint: (sH + sT) + '에 ' + w(sO, '을/를') + ' 더해 보세요.',
          praise: '정답이에요!'
        })
      ];
      return {
        stratId: stratId,
        stratLabel: meta.label,
        guideLine: meta.guide,
        robotTip: meta.robotTip,
        conceptIntro: '세 자리 덧셈도 백, 십, 일 자리끼리 따로 모아서 더한 뒤 합치면 쉬워요.',
        visual: { type: 'place-split-tree', op: '+', a: a, b: b, aH: aH, aT: aT, aO: aO, bH: bH, bT: bT, bO: bO, sumH: sH, sumT: sT, sumO: sO, ans: ans, solved: solved, scaffold: scaf },
        exampleLead: a + ' + ' + b,
        exampleCards: [
          { tone: 'purple', title: '① 백끼리 더하기', body: aH + ' + ' + bH + ' = [' + sH + ']' },
          { tone: 'blue', title: '② 십끼리 더하기', body: aT + ' + ' + bT + ' = [' + sT + ']' },
          { tone: 'orange', title: '③ 일끼리 더하기', body: aO + ' + ' + bO + ' = [' + sO + ']' },
          { tone: 'green', title: '④ 모아서 더하기', body: sH + '+' + sT + '+' + sO + ' = [' + ans + ']' }
        ],
        steps: steps,
        guideStep: steps[0],
        explain: '(' + aH + '+' + bH + ')+(' + aT + '+' + bT + ')+(' + aO + '+' + bO + ') = ' + ans
      };
    }

    /* ==================== 3학년 세 자리 뺄셈 ==================== */
    if (topicId === 'p3-sub-3d') {
      const aH = Math.floor(a / 100) * 100, aT = Math.floor((a % 100) / 10) * 10, aO = a % 10;
      const bH = Math.floor(b / 100) * 100, bT = Math.floor((b % 100) / 10) * 10, bO = b % 10;

      if (stratId === 'borrow-vcalc-3d-1' || stratId === 'borrow-vcalc-3d-2') {
        const isTwoBorrow = stratId === 'borrow-vcalc-3d-2';
        const aHDig = aH / 100, aTDig = aT / 10;
        const bHDig = bH / 100, bTDig = bT / 10;
        const b1 = aO < bO;
        const isZeroTen = b1 && aTDig === 0;
        const tAfterB1 = b1 ? (isZeroTen ? 9 : aTDig - 1) : aTDig;
        const b2 = isZeroTen || (tAfterB1 < bTDig);
        const effO = b1 ? (aO + 10) : aO;
        const effT = isZeroTen ? 9 : (b2 ? (tAfterB1 + 10) : tAfterB1);
        const effH = b2 ? (aHDig - 1) : aHDig;
        const ansO = effO - bO;
        const ansTDig = effT - bTDig;
        const ansHDig = effH - bHDig;

        const borrows = [];
        if (isZeroTen) {
          borrows.push({ col: 0, slashed: true, top: String(effH), revealStep: 0 });
          borrows.push({ col: 1, slashed: true, subTop: '10', top: '9', revealStep: 0 });
          borrows.push({ col: 2, top: '10', isTen: true, revealStep: 0 });
        } else if (b1 && b2) {
          borrows.push({ col: 0, slashed: true, top: String(effH), revealStep: 1 });
          borrows.push({ col: 1, slashed: true, subTop: String(tAfterB1), top: String(effT), revealStep: 0 });
          borrows.push({ col: 2, top: '10', isTen: true, revealStep: 0 });
        } else if (b1) {
          borrows.push({ col: 1, slashed: true, top: String(tAfterB1), revealStep: 0 });
          borrows.push({ col: 2, top: '10', isTen: true, revealStep: 0 });
        } else if (b2) {
          borrows.push({ col: 0, slashed: true, top: String(effH), revealStep: 1 });
          borrows.push({ col: 1, top: '10', isTen: true, revealStep: 1 });
        }

        const steps = [
          mkStep({
            label: '일의 자리',
            prompt: isZeroTen
              ? ('십의 자리가 0이에요! 백에서 빌려 십을 9로, 일을 ' + effO + '으로 만들어요. ' + effO + ' − ' + w(bO, '은/는') + '?')
              : (b1 ? (aO + '에서 ' + w(bO, '을/를') + ' 못 빼요! 십에서 10을 빌려 ' + effO + ' − ' + w(bO, '은/는') + '?') : ('일의 자리 ' + aO + ' − ' + w(bO, '은/는') + '?')),
            shortPrompt: '일의 자리 ' + effO + ' − ' + w(bO, '은/는') + '?',
            speech: isZeroTen
              ? ('십의 자리가 0이라 백의 자리에서 빌려와 십의 자리는 9, 일의 자리는 ' + effO + '이 돼요. ' + effO + ' 빼기 ' + w(bO, '은/는') + ' 얼마인가요?')
              : (b1 ? ('일의 자리 ' + aO + '에서 ' + w(bO, '을/를') + ' 못 빼니 십의 자리에서 10을 빌려와요. ' + effO + ' 빼기 ' + w(bO, '은/는') + ' 얼마인가요?') : ('일의 자리 ' + aO + ' 빼기 ' + w(bO, '은/는') + ' 얼마인가요?')),
            shortSpeech: '일의 자리 ' + effO + ' 빼기 ' + w(bO, '은/는') + '?',
            answer: ansO,
            hint: isZeroTen
              ? ('백의 자리에서 10을 빌려 십을 10으로 만든 뒤, 1을 일에 빌려주어 십은 9, 일은 ' + effO + '이 돼요.')
              : (b1 ? ('10에서 ' + w(bO, '을/를') + ' 먼저 빼고 ' + w(aO, '을/를') + ' 더해 보세요.') : (aO + ' 빼기 ' + w(bO, '을/를') + ' 그대로 계산해 보세요.')),
            praise: '잘했어요! 일의 자리는 ' + ansO + '이에요.'
          }),
          mkStep({
            label: '십의 자리',
            prompt: isZeroTen
              ? ('십의 자리는 9가 되었어요! 9 − ' + w(bTDig, '은/는') + ' 얼마인가요?')
              : (b2 ? ('십의 자리 ' + tAfterB1 + '에서 ' + w(bTDig, '을/를') + ' 못 빼니 백에서 10을 빌려와요. ' + effT + ' − ' + w(bTDig, '은/는') + '?') : ('십의 자리 ' + effT + ' − ' + w(bTDig, '은/는') + ' 얼마인가요?')),
            shortPrompt: '십의 자리 ' + effT + ' − ' + w(bTDig, '은/는') + '?',
            speech: isZeroTen
              ? ('십의 자리는 9가 되었어요. 9 빼기 ' + w(bTDig, '은/는') + ' 얼마인가요?')
              : ('이제 십의 자리 ' + effT + ' 빼기 ' + w(bTDig, '은/는') + ' 얼마인가요?'),
            shortSpeech: '십의 자리 ' + effT + ' 빼기 ' + w(bTDig, '은/는') + '?',
            answer: ansTDig,
            hint: isZeroTen
              ? ('십의 자리 0이 백에서 10을 빌려온 뒤 일에 1을 빌려주어 9가 되었어요. 9 − ' + w(bTDig, '을/를') + ' 계산하세요.')
              : ('십의 자리 ' + effT + '에서 ' + w(bTDig, '을/를') + ' 빼 보세요.'),
            praise: '좋아요! 십의 자리는 ' + ansTDig + '이에요.'
          }),
          mkStep({
            label: '백의 자리',
            prompt: '백의 자리! ' + (b2 ? ('1 빌려주고 남은 ' + effH) : String(effH)) + ' − ' + w(bHDig, '은/는') + ' 얼마인가요?',
            shortPrompt: '백의 자리 ' + effH + ' − ' + w(bHDig, '은/는') + '?',
            speech: '마지막 백의 자리예요. ' + (b2 ? ('1을 빌려주고 남은 ' + effH) : String(effH)) + ' 빼기 ' + w(bHDig, '은/는') + ' 얼마인가요?',
            shortSpeech: '백의 자리 ' + effH + ' 빼기 ' + w(bHDig, '은/는') + '?',
            answer: ansHDig,
            hint: effH + ' 빼기 ' + w(bHDig, '을/를') + ' 계산해 보세요.',
            praise: '정답이에요! ' + a + ' − ' + b + ' = ' + ans + '이에요.'
          })
        ];
        return {
          stratId: stratId,
          stratLabel: meta.label,
          guideLine: meta.guide,
          robotTip: meta.robotTip,
          conceptIntro: isZeroTen
            ? '십의 자리가 0일 때는 백의 자리에서 10을 빌려와 10을 만든 뒤, 1을 일의 자리에 빌려주어 십의 자리가 9가 돼요.'
            : (isTwoBorrow
              ? '일의 자리와 십의 자리에서 받아내림이 두 번 일어나는 세로셈이에요. 빌려준 자리마다 빗금과 남은 수를 꼭 적어요.'
              : '일 또는 십의 자리 중 받아내림이 한 번만 일어나는 세로셈이에요. 못 빼는 자리에서 윗자리 10을 빌려와요.'),
          visual: {
            type: 'std-vcalc', op: '-', a: a, b: b, ans: ans, cols: 3, solved: solved, scaffold: scaf,
            borrows: borrows,
            ansSteps: [
              { col: 2, val: String(ansO), stepIdx: 0 },
              { col: 1, val: String(ansTDig), stepIdx: 1 },
              { col: 0, val: String(ansHDig), stepIdx: 2, isFinal: true }
            ],
            guideNote: isZeroTen
              ? '0일 땐 백에서 빌려와 십은 9, 일은 10으로 만들어요!'
              : (isTwoBorrow
                ? '받아내림이 두 번! 빗금 긋고 남은 수를 차례대로 적어요'
                : '받아내림이 한 번! 못 빼는 자리에서만 10을 빌려와요')
          },
          exampleLead: isZeroTen
            ? (a + '의 십의 자리가 0!\n백에서 빌려 십은 9로!')
            : (a + ' − ' + b + (isTwoBorrow ? '\n받아내림 두 번!' : '\n받아내림 한 번!')),
          exampleCards: [
            { tone: 'orange', title: '① 일의 자리', body: effO + ' − ' + bO + ' = [' + ansO + ']', note: isZeroTen ? '백→십(9)→일(10)' : (b1 ? '십에서 10 빌림' : '') },
            { tone: 'blue', title: '② 십의 자리', body: effT + ' − ' + bTDig + ' = [' + ansTDig + ']', note: (!isZeroTen && b2) ? '백에서 10 빌림' : '' },
            { tone: 'purple', title: '③ 백의 자리', body: effH + ' − ' + bHDig + ' = [' + ansHDig + ']' },
            { tone: 'green', title: '④ 최종 답', body: a + ' − ' + b + ' = [' + ans + ']' }
          ],
          steps: steps,
          guideStep: steps[0],
          explain: '일(' + effO + '−' + bO + '=' + ansO + ') → 십(' + effT + '−' + bTDig + '=' + ansTDig + ') → 백(' + effH + '−' + bHDig + '=' + ansHDig + ') = ' + ans
        };
      }

      if (stratId === 'round-adjust-3d-sub') {
        const roundNum = Math.ceil(b / 100) * 100, adj = roundNum - b, step1Val = a - roundNum;
        const steps = [
          mkStep({
            label: '몇백 빼기',
            prompt: w(b, '을/를') + ' ' + w(roundNum, '으로/로') + ' 바꿨어요. ' + a + ' − ' + w(roundNum, '은/는') + ' 얼마인가요?',
            shortPrompt: a + ' − ' + w(roundNum, '은/는') + '?',
            speech: w(b, '을/를') + ' 가까운 몇백인 ' + w(roundNum, '으로/로') + ' 바꿨어요. ' + a + ' 빼기 ' + w(roundNum, '은/는') + ' 얼마인가요?',
            shortSpeech: a + ' 빼기 ' + w(roundNum, '은/는') + ' 얼마인가요?',
            answer: step1Val,
            hint: '백의 자리에서 ' + (roundNum / 100) + '만 빼 보세요.',
            praise: '잘했어요! ' + step1Val + '이에요.'
          }),
          mkStep({
            label: '돌려주기',
            prompt: w(adj, '을/를') + ' 더 뺐으니 돌려줘요. ' + step1Val + ' + ' + w(adj, '은/는') + ' 얼마일까요?',
            shortPrompt: step1Val + ' + ' + w(adj, '은/는') + '?',
            speech: w(adj, '을/를') + ' 더 뺐으니 다시 돌려줘요. ' + step1Val + ' 더하기 ' + w(adj, '은/는') + ' 얼마일까요?',
            shortSpeech: step1Val + ' 더하기 ' + w(adj, '은/는') + ' 얼마일까요?',
            answer: ans,
            hint: step1Val + '에 ' + w(adj, '을/를') + ' 더해 보세요.',
            praise: '정답이에요!'
          })
        ];
        return {
          stratId: stratId,
          stratLabel: meta.label,
          guideLine: meta.guide,
          robotTip: meta.robotTip,
          conceptIntro: '빼는 수 ' + w(b, '을/를') + ' 가까운 몇백인 ' + w(roundNum, '으로/로') + ' 먼저 뺀 뒤, 더 뺀 ' + w(adj, '을/를') + ' 돌려주는 방법이에요.',
          visual: { type: 'round-adjust-flow', op: '-', a: a, b: b, roundNum: roundNum, adjust: adj, step1Val: step1Val, ans: ans, solved: solved, scaffold: scaf },
          exampleLead: w(b, '은/는') + ' ' + roundNum + '에 가까워요!\n(' + adj + ' 더 빼고 돌려주기)',
          exampleCards: [
            { tone: 'purple', title: '① 몇백 만들기', body: b + ' →(+' + adj + ') [' + roundNum + ']' },
            { tone: 'blue', title: '② 먼저 빼기', body: a + ' − ' + roundNum + ' = [' + step1Val + ']' },
            { tone: 'orange', title: '③ ' + adj + ' 돌려주기', body: step1Val + ' + ' + adj + ' = [' + ans + ']', note: adj + ' 더 뺐으니 돌려주기' },
            { tone: 'green', title: '④ 최종 답', body: a + ' − ' + b + ' = [' + ans + ']' }
          ],
          steps: steps,
          guideStep: steps[0],
          explain: w(b, '을/를') + ' ' + w(roundNum, '으로/로') + ' 바꿔 ' + a + '−' + roundNum + '=' + step1Val + ', ' + step1Val + '+' + adj + '=' + ans
        };
      }

      if (stratId === 'place-split-3d-sub') {
        let dH = aH, dT = aT, dO = aO;
        if (dO < bO) { dT -= 10; dO += 10; }
        if (dT < bT) { dH -= 100; dT += 100; }
        const rH = dH - bH, rT = dT - bT, rO = dO - bO;
        const steps = [
          mkStep({
            label: '백의 자리',
            prompt: '받아내림 후 백의 자리 ' + dH + ' − ' + w(bH, '은/는') + ' 얼마인가요?',
            shortPrompt: '백의 자리 ' + dH + ' − ' + w(bH, '은/는') + '?',
            speech: '필요한 만큼 빌려 준 뒤 백의 자리부터 빼요. ' + dH + ' 빼기 ' + w(bH, '은/는') + ' 얼마인가요?',
            shortSpeech: '백의 자리 ' + dH + ' 빼기 ' + w(bH, '은/는') + '?',
            answer: rH,
            hint: (dH / 100) + ' 빼기 ' + (bH / 100) + '에 00을 붙이세요.',
            praise: '잘했어요! 백의 자리는 ' + rH + '이에요.'
          }),
          mkStep({
            label: '십의 자리',
            prompt: '이제 십의 자리 ' + dT + ' − ' + w(bT, '은/는') + ' 얼마인가요?',
            shortPrompt: '십의 자리 ' + dT + ' − ' + w(bT, '은/는') + '?',
            speech: '이제 십의 자리 ' + dT + ' 빼기 ' + w(bT, '은/는') + ' 얼마인가요?',
            shortSpeech: '십의 자리 ' + dT + ' 빼기 ' + w(bT, '은/는') + '?',
            answer: rT,
            hint: (dT / 10) + ' 빼기 ' + (bT / 10) + '에 0을 붙이세요.',
            praise: '좋아요! 십의 자리는 ' + rT + '이에요.'
          }),
          mkStep({
            label: '일의 자리',
            prompt: '이제 일의 자리 ' + dO + ' − ' + w(bO, '은/는') + ' 얼마인가요?',
            shortPrompt: '일의 자리 ' + dO + ' − ' + w(bO, '은/는') + '?',
            speech: '이제 일의 자리 ' + dO + ' 빼기 ' + w(bO, '은/는') + ' 얼마인가요?',
            shortSpeech: '일의 자리 ' + dO + ' 빼기 ' + w(bO, '은/는') + '?',
            answer: rO,
            hint: dO + ' 빼기 ' + w(bO, '을/를') + ' 계산해 보세요.',
            praise: '맞아요! 일의 자리는 ' + rO + '이에요.'
          }),
          mkStep({
            label: '합치기',
            prompt: '남은 ' + rH + ' + ' + rT + ' + ' + w(rO, '은/는') + ' 얼마일까요?',
            shortPrompt: rH + ' + ' + rT + ' + ' + w(rO, '은/는') + '?',
            speech: '마지막으로 ' + rH + ' 더하기 ' + rT + ' 더하기 ' + w(rO, '은/는') + ' 얼마일까요?',
            shortSpeech: rH + ' 더하기 ' + rT + ' 더하기 ' + w(rO, '은/는') + '?',
            answer: ans,
            hint: (rH + rT) + '에 ' + w(rO, '을/를') + ' 더해 보세요.',
            praise: '정답이에요!'
          })
        ];
        return {
          stratId: stratId,
          stratLabel: meta.label,
          guideLine: meta.guide,
          robotTip: meta.robotTip,
          conceptIntro: '모자라는 자리에 미리 빌려 ' + w(a, '을/를') + ' ' + dH + ', ' + dT + ', ' + w(dO, '으로/로') + ' 갈라 자리별로 빼요.',
          visual: {
            type: 'place-split-tree', op: '-', a: a, b: b,
            origAH: aH, origAT: aT, origAO: aO,
            aH: dH, aT: dT, aO: dO, bH: bH, bT: bT, bO: bO, sumH: rH, sumT: rT, sumO: rO, ans: ans, solved: solved, scaffold: scaf
          },
          exampleLead: a + '에서 미리 빌려\n(' + dH + ',' + dT + ',' + dO + ')로!',
          exampleCards: [
            { tone: 'purple', title: '① 백끼리 빼기', body: dH + ' − ' + bH + ' = [' + rH + ']' },
            { tone: 'blue', title: '② 십끼리 빼기', body: dT + ' − ' + bT + ' = [' + rT + ']' },
            { tone: 'orange', title: '③ 일끼리 빼기', body: dO + ' − ' + bO + ' = [' + rO + ']' },
            { tone: 'green', title: '④ 남은 수 합치기', body: rH + '+' + rT + '+' + rO + ' = [' + ans + ']' }
          ],
          steps: steps,
          guideStep: steps[0],
          explain: w(a, '을/를') + ' ' + dH + ', ' + dT + ', ' + w(dO, '으로/로') + ' 갈라 자리별로 빼면 ' + ans
        };
      }

      const m1 = a - bH, m2 = a - bH - bT;
      const steps = [
        mkStep({
          label: '백 빼기',
          prompt: a + '에서 거꾸로 ' + bH + '만큼 먼저 점프하면 얼마인가요?',
          shortPrompt: a + '에서 거꾸로 ' + bH + ' 점프하면?',
          speech: a + '에서 거꾸로 ' + bH + '만큼 먼저 점프하면 얼마인가요?',
          shortSpeech: a + '에서 ' + bH + ' 빼면 얼마인가요?',
          answer: m1,
          hint: '백의 자리에서 ' + (bH / 100) + '만 빼 보세요.',
          praise: '잘했어요! ' + m1 + '에 도착했어요.'
        }),
        mkStep({
          label: '십 빼기',
          prompt: m1 + '에서 거꾸로 ' + bT + '만큼 더 점프하면 얼마인가요?',
          shortPrompt: m1 + '에서 거꾸로 ' + bT + ' 점프하면?',
          speech: m1 + '에서 거꾸로 ' + bT + '만큼 더 점프하면 얼마인가요?',
          shortSpeech: m1 + '에서 ' + bT + ' 더 빼면 얼마인가요?',
          answer: m2,
          hint: m1 + '에서 ' + w(bT, '을/를') + ' 빼 보세요.',
          praise: '좋아요! ' + m2 + '에 도착했어요.'
        }),
        mkStep({
          label: '일 빼기',
          prompt: m2 + '에서 남은 ' + bO + '만큼 더 뒤로 가면 얼마일까요?',
          shortPrompt: m2 + '에서 ' + bO + ' 더 빼면?',
          speech: m2 + '에서 남은 ' + bO + '만큼 더 뒤로 가면 얼마일까요?',
          shortSpeech: m2 + '에서 ' + bO + ' 더 빼면 얼마일까요?',
          answer: ans,
          hint: m2 + ' 빼기 ' + w(bO, '을/를') + ' 계산해 보세요.',
          praise: '정답이에요!'
        })
      ];
      return {
        stratId: stratId,
        stratLabel: meta.label,
        guideLine: meta.guide,
        robotTip: meta.robotTip,
        conceptIntro: '세 자리 뺄셈 수직선에서는 백, 십, 일 순서로 큰 자리부터 거꾸로 세 번 점프해요.',
        visual: {
          type: 'jump-number-line', op: '-', a: a, b: b, ans: ans, backward: true, start: a, solved: solved, scaffold: scaf,
          jumps: [
            { label: '−' + bH, land: m1, hideDelta: false, hideLand: true },
            { label: '−' + bT, land: m2, hideDelta: false, hideLand: true },
            { label: '−' + bO, land: ans, hideDelta: false, hideLand: true }
          ]
        },
        exampleLead: b + '을 백·십·일로\n뒤로 세 번 뛰어요!',
        exampleCards: [
          { tone: 'purple', title: '① 백 빼기 (−' + bH + ')', body: a + ' → [' + m1 + ']' },
          { tone: 'blue', title: '② 십 빼기 (−' + bT + ')', body: m1 + ' → [' + m2 + ']' },
          { tone: 'orange', title: '③ 일 빼기 (−' + bO + ')', body: m2 + ' → [' + ans + ']' },
          { tone: 'green', title: '④ 최종 답', body: a + ' − ' + b + ' = [' + ans + ']' }
        ],
        steps: steps,
        guideStep: steps[0],
        explain: a + ' →(−' + bH + ') ' + m1 + ' →(−' + bT + ') ' + m2 + ' →(−' + bO + ') ' + ans
      };
    }

    /* ==================== 3학년 두 자리 × 한 자리 ==================== */
    if (topicId === 'p3-mul-2d1d') {
      const aT = Math.floor(a / 10) * 10, aO = a % 10;
      const pT = aT * b, pO = aO * b;

      if (stratId === 'carry-mul') {
        const aTDig = aT / 10;
        const onesDig = pO % 10;
        const carry = Math.floor(pO / 10);
        const tensRaw = aTDig * b;
        const tensTotal = tensRaw + carry;
        const ansCols = ans >= 100 ? 3 : 2;
        const tensSpan = tensTotal >= 10 ? 2 : 1;
        const carryCol = ansCols - 2; // 십의 자리 열
        const steps = [
          mkStep({
            label: '일의 자리 곱',
            prompt: '일의 자리부터! ' + aO + ' × ' + b + ' = ' + pO + '이에요. 일의 자리에 쓸 숫자는?',
            shortPrompt: aO + ' × ' + b + ' → 일의 자리 수는?',
            speech: '세로셈 곱셈은 일의 자리부터 곱해요. ' + aO + ' 곱하기 ' + w(b, '은/는') + ' ' + pO + '이에요. 일의 자리에 어떤 숫자를 쓸까요?',
            shortSpeech: aO + ' 곱하기 ' + b + '에서 일의 자리에 쓸 숫자는?',
            answer: onesDig,
            hint: carry
              ? (pO + '에서 일의 자리 ' + w(onesDig, '을/를') + ' 쓰고, 십의 자리 위에 ' + w(carry, '을/를') + ' 올려요.')
              : (aO + ' 곱하기 ' + w(b, '을/를') + ' 그대로 써요.'),
            praise: carry
              ? ('잘했어요! ' + w(onesDig, '을/를') + ' 쓰고, 십의 자리 위에 ' + w(carry, '을/를') + ' 올려요.')
              : ('좋아요! 일의 자리는 ' + onesDig + '이에요.')
          }),
          mkStep({
            label: '십의 자리 곱',
            prompt: carry
              ? ('먼저 ' + aTDig + ' × ' + b + ' = ' + tensRaw + '을 구하고, 올라온 ' + w(carry, '을/를') + ' 더하면 얼마일까요?')
              : ('이제 십의 자리 ' + aTDig + ' × ' + w(b, '은/는') + ' 얼마인가요?'),
            shortPrompt: carry ? (aTDig + ' × ' + b + ' + ' + carry + '은?') : (aTDig + ' × ' + w(b, '은/는') + '?'),
            speech: carry
              ? ('이제 십의 자리를 먼저 곱해요! ' + aTDig + ' 곱하기 ' + w(b, '은/는') + ' ' + tensRaw + '이에요. 여기에 올라온 ' + w(carry, '을/를') + ' 더하면 얼마일까요?')
              : ('이제 십의 자리 ' + aTDig + ' 곱하기 ' + w(b, '은/는') + ' 얼마인가요?'),
            shortSpeech: carry ? (aTDig + ' 곱하기 ' + b + '에 올라온 ' + w(carry, '을/를') + ' 더하면?') : (aTDig + ' 곱하기 ' + w(b, '은/는') + '?'),
            answer: tensTotal,
            hint: carry
              ? ('올라온 ' + w(carry, '을/를') + ' 먼저 더하지 말고, ' + aTDig + ' × ' + b + ' = ' + tensRaw + '을 먼저 곱한 뒤 ' + w(carry, '을/를') + ' 더하세요!')
              : (aTDig + ' 곱하기 ' + w(b, '을/를') + ' 구구단으로 구해 보세요.'),
            praise: '정답이에요! ' + a + ' × ' + b + ' = ' + ans + '이에요.'
          })
        ];
        return {
          stratId: stratId,
          stratLabel: meta.label,
          guideLine: meta.guide,
          robotTip: meta.robotTip,
          conceptIntro: '한 줄 곱셈 세로셈은 일의 자리를 곱해 올림수를 적어 두고, 십의 자리를 먼저 곱한 뒤 올라온 수를 더해요.',
          visual: {
            type: 'std-vcalc', op: '×', a: a, b: b, ans: ans, cols: ansCols, solved: solved, scaffold: scaf,
            carries: carry ? [{ col: carryCol, val: carry, revealStep: 0 }] : [],
            ansSteps: [
              { col: ansCols - 1, val: String(onesDig), stepIdx: 0 },
              { col: 0, span: tensSpan, val: String(tensTotal), stepIdx: 1, isFinal: true }
            ],
            guideNote: carry ? ('주의! ' + aTDig + '×' + b + ' 먼저 곱하고, 올라온 ' + carry + ' 나중에 더해요!') : '일의 자리부터 차례대로 곱해요!'
          },
          exampleLead: a + ' × ' + b + '\n곱하고 나중에 올림 더하기!',
          exampleCards: [
            { tone: 'orange', title: '① 일의 자리 곱', body: aO + ' × ' + b + ' = ' + pO, note: carry ? (onesDig + ' 쓰고 ' + carry + ' 올림') : (onesDig + ' 쓰기') },
            { tone: 'blue', title: '② 십의 자리 먼저 곱', body: aTDig + ' × ' + b + ' = [' + tensRaw + ']', note: carry ? ('올림 ' + carry + '은 나중에!') : '' },
            { tone: 'purple', title: '③ 올림수 더하기', body: carry ? (tensRaw + ' + ' + carry + ' = [' + tensTotal + ']') : ('[' + tensTotal + '] 쓰기') },
            { tone: 'green', title: '④ 최종 답', body: a + ' × ' + b + ' = [' + ans + ']' }
          ],
          steps: steps,
          guideStep: steps[0],
          explain: aO + '×' + b + '=' + pO + '(' + onesDig + ' 쓰고 ' + carry + ' 올림), ' + aTDig + '×' + b + (carry ? ('+' + carry) : '') + '=' + tensTotal + ' → ' + ans
        };
      }

      if (stratId === 'partial-mul') {
        const steps = [
          mkStep({
            label: '일의 자리 곱',
            prompt: '첫 번째 줄! 일의 자리 ' + aO + ' × ' + w(b, '은/는') + ' 얼마인가요?',
            shortPrompt: aO + ' × ' + w(b, '은/는') + '?',
            speech: '세로셈 첫 번째 줄에는 일의 자리를 곱해요. ' + aO + ' 곱하기 ' + w(b, '은/는') + ' 얼마인가요?',
            shortSpeech: aO + ' 곱하기 ' + w(b, '은/는') + '?',
            answer: pO,
            hint: aO + '단 구구단으로 ' + aO + ' 곱하기 ' + w(b, '을/를') + ' 구해 보세요.',
            praise: '잘했어요! 첫 번째 줄은 ' + pO + '이에요.'
          }),
          mkStep({
            label: '십의 자리 곱',
            prompt: '두 번째 줄! 십의 자리 ' + aT + ' × ' + w(b, '은/는') + ' 얼마인가요?',
            shortPrompt: aT + ' × ' + w(b, '은/는') + '?',
            speech: '두 번째 줄에는 십의 자리를 곱해요. ' + aT + ' 곱하기 ' + w(b, '은/는') + ' 얼마인가요?',
            shortSpeech: aT + ' 곱하기 ' + w(b, '은/는') + '?',
            answer: pT,
            hint: (aT / 10) + ' 곱하기 ' + b + '에 0을 하나 붙이면 돼요.',
            praise: '좋아요! 두 번째 줄은 ' + pT + '이에요.'
          }),
          mkStep({
            label: '전체 합',
            prompt: '두 부분곱을 합치면 ' + pO + ' + ' + w(pT, '은/는') + ' 얼마일까요?',
            shortPrompt: pO + ' + ' + w(pT, '은/는') + '?',
            speech: '이제 두 줄을 더해요. ' + pO + ' 더하기 ' + w(pT, '은/는') + ' 얼마일까요?',
            shortSpeech: pO + ' 더하기 ' + w(pT, '은/는') + ' 얼마일까요?',
            answer: ans,
            hint: pT + '에 ' + w(pO, '을/를') + ' 더해 보세요.',
            praise: '정답이에요!'
          })
        ];
        return {
          stratId: stratId,
          stratLabel: meta.label,
          guideLine: meta.guide,
          robotTip: meta.robotTip,
          conceptIntro: '일의 자리 곱과 십의 자리 곱을 자리를 맞춰 두 줄로 구한 뒤 합치는 곱셈 세로셈이에요.',
          visual: {
            type: 'partial-sum-vcalc', op: '×', a: a, b: b, ans: ans, solved: solved, scaffold: scaf,
            rows: [
              { val: pO, note: '← ' + aO + ' × ' + b, shortNote: '← 일의 자리 곱' },
              { val: pT, note: '← ' + aT + ' × ' + b, shortNote: '← 십의 자리 곱' }
            ]
          },
          exampleLead: a + ' × ' + b + '\n자리 맞춰 두 줄 세로셈',
          exampleCards: [
            { tone: 'orange', title: '① 일의 자리 곱', body: aO + ' × ' + b + ' = [' + pO + ']' },
            { tone: 'blue', title: '② 십의 자리 곱', body: aT + ' × ' + b + ' = [' + pT + ']' },
            { tone: 'green', title: '③ 두 줄 모으기', body: pO + ' + ' + pT + ' = [' + ans + ']' }
          ],
          steps: steps,
          guideStep: steps[0],
          explain: '(' + aO + '×' + b + ')=' + pO + ', (' + aT + '×' + b + ')=' + pT + ' → 합 ' + ans
        };
      }

      const steps = [
        mkStep({
          label: '십의 자리 칸',
          prompt: '먼저 왼쪽 파란 칸! ' + aT + ' × ' + w(b, '은/는') + ' 얼마인가요?',
          shortPrompt: '파란 칸 ' + aT + ' × ' + w(b, '은/는') + '?',
          speech: '먼저 왼쪽 파란 칸을 구해요. ' + aT + ' 곱하기 ' + w(b, '은/는') + ' 얼마인가요?',
          shortSpeech: aT + ' 곱하기 ' + w(b, '은/는') + '?',
          answer: pT,
          hint: (aT / 10) + ' 곱하기 ' + b + '에 0을 하나 붙이면 돼요.',
          praise: '잘했어요! 파란 칸은 ' + pT + '이에요.'
        }),
        mkStep({
          label: '일의 자리 칸',
          prompt: '이제 오른쪽 주황 칸! ' + aO + ' × ' + w(b, '은/는') + ' 얼마인가요?',
          shortPrompt: '주황 칸 ' + aO + ' × ' + w(b, '은/는') + '?',
          speech: '이제 오른쪽 주황 칸을 구해요. ' + aO + ' 곱하기 ' + w(b, '은/는') + ' 얼마인가요?',
          shortSpeech: aO + ' 곱하기 ' + w(b, '은/는') + '?',
          answer: pO,
          hint: aO + ' 곱하기 ' + w(b, '을/를') + ' 구구단으로 구해 보세요.',
          praise: '좋아요! 주황 칸은 ' + pO + '이에요.'
        }),
        mkStep({
          label: '합치기',
          prompt: '두 칸을 합치면 ' + pT + ' + ' + w(pO, '은/는') + ' 얼마일까요?',
          shortPrompt: pT + ' + ' + w(pO, '은/는') + '?',
          speech: '이제 두 칸을 합쳐요. ' + pT + ' 더하기 ' + w(pO, '은/는') + ' 얼마일까요?',
          shortSpeech: pT + ' 더하기 ' + w(pO, '은/는') + ' 얼마일까요?',
          answer: ans,
          hint: pT + '에 ' + w(pO, '을/를') + ' 더해 보세요.',
          praise: '정답이에요!'
        })
      ];
      return {
        stratId: stratId,
        stratLabel: meta.label,
        guideLine: meta.guide,
        robotTip: meta.robotTip,
        conceptIntro: w(a, '을/를') + ' ' + aT + '과 ' + w(aO, '으로/로') + ' 나누어 각각 ' + w(b, '을/를') + ' 곱한 뒤 합치는 넓이 모델이에요.',
        visual: { type: 'area-mul-box', a: a, aT: aT, aO: aO, b: b, solved: solved, scaffold: scaf },
        exampleLead: a + '을 ' + aT + '과 ' + aO + '으로\n나누어 곱해요!',
        exampleCards: [
          { tone: 'purple', title: '① 십·일 가르기', body: a + ' → [' + aT + '] + [' + aO + ']' },
          { tone: 'blue', title: '② 십의 자리 곱', body: aT + ' × ' + b + ' = [' + pT + ']' },
          { tone: 'orange', title: '③ 일의 자리 곱', body: aO + ' × ' + b + ' = [' + pO + ']' },
          { tone: 'green', title: '④ 모아서 더하기', body: pT + ' + ' + pO + ' = [' + ans + ']' }
        ],
        steps: steps,
        guideStep: steps[0],
        explain: '(' + aT + '×' + b + ')+(' + aO + '×' + b + ') = ' + pT + '+' + pO + ' = ' + ans
      };
    }

    /* ==================== 3학년 나눗셈 기초 ==================== */
    if (stratId === 'div-sub') {
      const steps = [
        mkStep({
          label: '덜어낸 횟수',
          prompt: a + '에서 ' + b + '씩 똑같이 덜어내면 몇 번 만에 0이 될까요?',
          shortPrompt: a + '에서 ' + b + '씩 몇 번 뺄 수 있나요?',
          speech: a + '에서 ' + b + '씩 똑같이 덜어내면 모두 몇 번 뺄 수 있을까요?',
          shortSpeech: a + '에서 ' + b + '씩 몇 번 덜어내면 0이 될까요?',
          answer: ans,
          hint: '수직선 위에서 −' + b + ' 화살표가 몇 번 점프했는지 세어 보거나, ' + b + '단 곱셈구구를 떠올려 보세요.',
          praise: '정답이에요! ' + ans + '번 덜어내면 0이 돼요.'
        })
      ];
      return {
        stratId: stratId,
        stratLabel: meta.label,
        guideLine: meta.guide,
        robotTip: meta.robotTip,
        conceptIntro: '나눗셈은 ' + a + '에서 ' + b + '씩 0이 될 때까지 똑같이 몇 번 덜어낼 수 있는지 찾는 계산이기도 해요.',
        visual: { type: 'div-sub-line', total: a, stepVal: b, count: ans, solved: solved, scaffold: scaf },
        exampleLead: a + '에서 ' + b + '씩 0까지\n몇 번 빼는지 세어요!',
        exampleCards: [
          { tone: 'orange', title: '① 똑같이 빼기', body: a + ' →(−' + b + ') → … → 0' },
          { tone: 'blue', title: '② 뺀 횟수 세기', body: b + '씩 [' + ans + ']번 덜어냄' },
          { tone: 'green', title: '③ 나눗셈 답', body: a + ' ÷ ' + b + ' = [' + ans + ']' }
        ],
        steps: steps,
        guideStep: steps[0],
        explain: a + '에서 ' + b + '씩 ' + ans + '번 덜어내면 0이므로 ' + a + ' ÷ ' + b + ' = ' + ans
      };
    }

    if (stratId === 'fact-tri') {
      const steps = [
        mkStep({
          label: '몫 찾기',
          prompt: b + '에 얼마를 곱하면 ' + w(a, '이/가') + ' 될까요?',
          shortPrompt: b + ' × □ = ' + a + ' (몫은?)',
          speech: b + '에 얼마를 곱하면 ' + w(a, '이/가') + ' 될까요?',
          shortSpeech: b + '에 얼마를 곱하면 ' + w(a, '이/가') + ' 될까요?',
          answer: ans,
          hint: b + '단 곱셈구구에서 답이 ' + w(a, '이/가') + ' 되는 수를 찾아보세요.',
          praise: '정답이에요!'
        })
      ];
      return {
        stratId: stratId,
        stratLabel: meta.label,
        guideLine: meta.guide,
        robotTip: meta.robotTip,
        conceptIntro: '나눗셈의 몫은 곱셈구구를 거꾸로 떠올리면 바로 찾을 수 있어요.',
        visual: { type: 'fact-triangle', top: a, left: b, right: ans, hide: 'right', solved: solved, scaffold: scaf },
        exampleLead: b + '단 곱셈구구를\n거꾸로 떠올려요!',
        exampleCards: [
          { tone: 'blue', title: '① 곱셈식 만들기', body: b + ' × [' + ans + '] = ' + a },
          { tone: 'orange', title: '② 몫 확인하기', body: b + '단에서 ' + a + ' → [' + ans + ']' },
          { tone: 'green', title: '③ 나눗셈 답', body: a + ' ÷ ' + b + ' = [' + ans + ']' }
        ],
        steps: steps,
        guideStep: steps[0],
        explain: b + ' × ' + ans + ' = ' + a + ' 이므로 ' + a + ' ÷ ' + b + ' = ' + ans
      };
    }

    const steps = [
      mkStep({
        label: '한 묶음 수',
        prompt: a + '개를 ' + b + '묶음으로 똑같이 나누면 한 접시에 몇 개씩 들어갈까요?',
        shortPrompt: '접시 1개에 몇 개씩 들어갈까요?',
        speech: a + '개를 ' + b + '묶음으로 똑같이 나누면 한 접시에 몇 개씩 들어갈까요?',
        shortSpeech: '한 접시에 점이 몇 개 들어있나요?',
        answer: ans,
        hint: '초록 상자 한 칸 안에 들어 있는 초록 점을 세어 보세요.',
        praise: '정답이에요!'
      })
    ];
    return {
      stratId: stratId,
      stratLabel: meta.label,
      guideLine: meta.guide,
      robotTip: meta.robotTip,
      conceptIntro: '나눗셈은 전체 ' + a + '개를 ' + b + '접시에 똑같이 나누어 담았을 때 한 접시에 몇 개인지 찾는 거예요.',
      visual: { type: 'div-group-tray', total: a, groups: b, perGroup: ans, solved: solved, scaffold: scaf },
      exampleLead: a + '개를 ' + b + '접시에\n똑같이 담아요!',
      exampleCards: [
        { tone: 'blue', title: '① 한 접시 세기', body: b + '접시에 [' + ans + ']개씩' },
        { tone: 'orange', title: '② 곱셈으로 확인', body: b + ' × [' + ans + '] = ' + a },
        { tone: 'green', title: '③ 나눗셈 답', body: a + ' ÷ ' + b + ' = [' + ans + ']' }
      ],
      steps: steps,
      guideStep: steps[0],
      explain: a + '개를 ' + b + '묶음으로 똑같이 나누면 한 묶음에 ' + ans + '개입니다.'
    };
  }

  function resolveScaffold(idx, total) {
    if (total <= 1) return 'guide';
    if (total === 2) return idx === 0 ? 'guide' : 'practice';
    if (total === 3) return idx === 0 ? 'guide' : (idx === 1 ? 'practice' : 'challenge');
    if (idx < 2) return 'guide';
    if (idx < 4) return 'practice';
    return 'challenge';
  }

  const SCAFFOLD_LABELS = {
    guide: '따라하기 (가이드)',
    practice: '스스로 풀기',
    challenge: '자신 있게 도전!'
  };

  function makeQuestion(rng, topic, stratIds, compareMode, solved, scaffold) {
    const usePair = compareMode && stratIds.length >= 2;
    const activeStrats = usePair ? stratIds.slice(0, 2) : [rng.pick(stratIds)];
    const scaf = scaffold || 'guide';
    const nums = pickNumbers(rng, topic.id, activeStrats, scaf);
    const expr = nums.a + ' ' + (nums.op === '-' ? '−' : nums.op) + ' ' + nums.b;
    const exprSpk = exprSpoken(nums) + josa(nums.b, '을/를');
    const primary = buildStrategyView(topic.id, activeStrats[0], nums, !!solved, scaf);
    const secondary = usePair ? buildStrategyView(topic.id, activeStrats[1], nums, !!solved, scaf) : null;

    const promptHTML = usePair
      ? ('<b>' + expr + '</b>' + josa(nums.b, '을/를') + ' <b>[' + primary.stratLabel + ']</b>' + josa(primary.stratLabel, '과/와') + ' <b>[' + secondary.stratLabel + ']</b> 두 가지 방법으로 계산해 보세요.')
      : ('<b>' + expr + '</b>' + josa(nums.b, '을/를') + ' <b>[' + primary.stratLabel + ']</b> 방법으로 계산해 보세요.');

    const speechTxt = usePair
      ? (exprSpk + ' ' + primary.stratLabel + josa(primary.stratLabel, '과/와') + ' ' + secondary.stratLabel + ' 두 가지 방법으로 계산해 보세요.')
      : (exprSpk + ' ' + primary.stratLabel + ' 방법으로 계산해 보세요.');

    return {
      fp: 'pd:' + topic.id + ':' + activeStrats.join('+') + ':' + nums.a + nums.op + nums.b,
      grade: topic.grade,
      gradeLabel: topic.grade + '학년 원리 연산',
      drillTopicId: topic.id,
      principleStrategy: activeStrats.join('+'),
      primaryStrategyId: activeStrats[0],
      isPrincipleDrill: true,
      sourceTag: '원리 · ' + primary.stratLabel,
      level: 2,
      scaffold: scaf,
      scaffoldLabel: SCAFFOLD_LABELS[scaf] || '',
      expr: expr,
      exprSpoken: exprSpoken(nums),
      stratLabel: usePair ? (primary.stratLabel + ' vs ' + secondary.stratLabel) : primary.stratLabel,
      guideLine: primary.guideLine || '',
      robotTip: primary.robotTip || '',
      compareMode: usePair,
      conceptIntro: primary.conceptIntro || '',
      steps: primary.steps || [],
      primaryView: primary,
      secondaryView: secondary,
      guideStep: primary.guideStep || null,
      prompt: promptHTML,
      speechText: speechTxt,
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
    let stratIds = rawStrat ? rawStrat.split('+').map(normalizeStratId).filter(function (id) { return validIds.indexOf(id) !== -1; }) : [];
    if (!stratIds.length) stratIds = [validIds[0]];
    const useCompare = stratIds.length >= 2;

    let chosen = null;
    for (let attempt = 0; attempt < 24; attempt++) {
      chosen = makeQuestion(rng, topic, stratIds, useCompare, false, 'guide');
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
    let stratIds = (opts.strategyIds || []).map(normalizeStratId).filter(function (id) { return validIds.indexOf(id) !== -1; });
    if (!stratIds.length) stratIds = [validIds[0]];

    const compareMode = !!opts.compareMode && stratIds.length >= 2;
    const count = Math.max(2, Math.min(12, Number(opts.count || (compareMode ? 3 : 6))));
    const seed = opts.seed || MathBank.prng.makeCode('PR');
    const rng = MathBank.prng.create(seed);
    const usedFps = opts.sharedUsedFps || {};

    const showEx = opts.showExample !== false;
    const exampleMap = {};
    let exampleQ = null;

    if (showEx) {
      if (compareMode) {
        exampleQ = makeQuestion(rng, topic, stratIds.slice(0, 2), true, true, 'guide');
        if (exampleQ) usedFps[exampleQ.fp] = true;
      } else {
        stratIds.forEach(function (sid, idx) {
          const ex = makeQuestion(rng, topic, [sid], false, true, 'guide');
          if (ex) {
            usedFps[ex.fp] = true;
            exampleMap[sid] = ex;
            if (idx === 0) exampleQ = ex;
          }
        });
      }
    }

    const questions = [];
    if (compareMode) {
      for (let i = 0; i < count; i++) {
        const scaf = resolveScaffold(i, count);
        let q = null;
        for (let attempt = 0; attempt < 24; attempt++) {
          q = makeQuestion(rng, topic, stratIds.slice(0, 2), true, false, scaf);
          if (!usedFps[q.fp]) {
            usedFps[q.fp] = true;
            break;
          }
        }
        q.num = i + 1;
        questions.push(q);
      }
    } else {
      // 전략별 집중 묶음 배치 (1페이지 1전략 보장)
      const perStrat = Math.floor(count / stratIds.length);
      let rem = count % stratIds.length;
      let qNum = 1;
      stratIds.forEach(function (sid) {
        const nForThis = perStrat + (rem > 0 ? 1 : 0);
        if (rem > 0) rem--;
        for (let j = 0; j < nForThis; j++) {
          const scaf = resolveScaffold(j, nForThis);
          let q = null;
          for (let attempt = 0; attempt < 24; attempt++) {
            q = makeQuestion(rng, topic, [sid], false, false, scaf);
            if (!usedFps[q.fp]) {
              usedFps[q.fp] = true;
              break;
            }
          }
          q.num = qNum++;
          questions.push(q);
        }
      });
    }

    const stratMetas = stratIds.map(function (id) { return getStrategyMeta(topic.id, id); });
    const stratNames = stratMetas.map(function (s) { return s.label; });
    const firstMeta = stratMetas[0] || { label: '', guide: '', robotTip: '' };
    const singleStrat = !compareMode && stratIds.length === 1;

    return {
      seed: seed,
      grade: topic.grade,
      roundNo: opts.roundNo || 1,
      title: singleStrat
        ? ('[원리연산] ' + topic.shortLabel + ' (' + firstMeta.label + ')')
        : ('[원리연산] ' + topic.shortLabel + (compareMode ? ' · 2가지 방법 비교' : '')),
      ribbonLabel: '초등 ' + topic.grade + '학년 · 원리·전략 집중 드릴',
      subtitle: stratNames.join(' · ') + ' (' + count + '문항)',
      strategyGuide: singleStrat ? firstMeta.guide : (compareMode ? '같은 식을 두 가지 방법으로 풀어보며 원리를 비교해 보세요!' : firstMeta.guide),
      robotTip: firstMeta.robotTip || '차근차근 빈칸을 채우며\n원리를 익혀봐요!',
      unitIds: [],
      isPrincipleDrill: true,
      compareMode: compareMode,
      exampleQuestion: exampleQ,
      exampleMap: exampleMap,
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
    getStrategyMeta: getStrategyMeta,
    makeVariant: makeVariant,
    buildRound: buildRound,
    buildBatch: buildBatch
  };
})(window);
