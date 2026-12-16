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
          id: 'partial-vcalc',
          label: '자리별 두 줄 세로셈',
          guide: '일의 자리 합과 십의 자리 합을 두 줄로 써서 합치기!',
          robotTip: '일끼리 한 줄, 십끼리 한 줄!\n두 줄을 모으면 끝나요!'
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
      label: '곱셈구구 6~9단 (5의 묶음 분배)',
      shortLabel: '곱셈구구 쪼개기',
      theme: THEME_MUL,
      strategies: [
        {
          id: 'array-split',
          label: '5의 묶음으로 쪼개기',
          guide: '쉬운 5줄과 나머지 줄로 나누어 곱한 뒤 모으기!',
          robotTip: '어려운 단은 쉬운 5단과\n나머지로 쪼개면 쉬워요!'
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
          id: 'round-adjust-3d',
          label: '몇백으로 바꾸어 더하기',
          guide: '가까운 몇백으로 먼저 더하고, 더해준 만큼 빼기!',
          robotTip: '200, 300 같은 몇백으로\n쉽게 더하고 보탠 만큼 빼요!'
        },
        {
          id: 'partial-vcalc-3d',
          label: '자리별 세 줄 세로셈',
          guide: '일·십·백 자리 합을 세 줄로 써서 한꺼번에 모으기!',
          robotTip: '일·십·백을 한 줄씩 써서\n모으면 받아올림이 쉬워요!'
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
      label: '두 자리 × 한 자리 (자릿값 분배)',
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
          guide: '일의 자리 곱과 십의 자리 곱을 두 줄로 써서 모으기!',
          robotTip: '일 곱하기 한 줄, 십 곱하기 한 줄!\n두 줄을 더하면 정답!'
        }
      ]
    },
    {
      id: 'p3-div-basic',
      grade: 3,
      label: '나눗셈 기초 (묶음·곱셈 관계)',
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
          id: 'fact-tri',
          label: '곱셈·나눗셈 관계 삼각형',
          guide: '곱셈구구를 거꾸로 떠올려 나눗셈의 몫 바로 찾기!',
          robotTip: '곱셈구구를 거꾸로 생각하면\n나눗셈 몫이 바로 나와요!'
        }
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

  function getStrategyMeta(topicId, stratId) {
    const topic = getTopic(topicId);
    const found = (topic.strategies || []).find(function (s) { return s.id === stratId; });
    return found || (topic.strategies && topic.strategies[0]) || { id: stratId, label: stratId, guide: '', robotTip: '' };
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
    const b = rng.int(2, 6);
    const q = rng.int(2, 8);
    return { a: b * q, b: b, op: '÷', ans: q };
  }

  function buildStrategyView(topicId, stratId, nums, solved, scaffold) {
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

      if (stratId === 'partial-vcalc') {
        const sumO = aO + bO, sumT = aT + bT;
        const steps = [
          mkStep({
            label: '일의 자리 합',
            prompt: '첫 번째 줄에 일의 자리 합 ' + aO + ' + ' + w(bO, '을/를') + ' 써 볼까요?',
            shortPrompt: '일의 자리 ' + aO + ' + ' + w(bO, '은/는') + '?',
            speech: '세로셈 첫 번째 줄에는 일의 자리끼리 더해요. ' + aO + ' 더하기 ' + w(bO, '은/는') + ' 얼마인가요?',
            shortSpeech: '일의 자리 ' + aO + ' 더하기 ' + w(bO, '은/는') + '?',
            answer: sumO,
            hint: '일의 자리 ' + aO + ' 더하기 ' + w(bO, '을/를') + ' 계산해 보세요.',
            praise: '좋아요! 일의 자리 합은 ' + sumO + '이에요.'
          }),
          mkStep({
            label: '십의 자리 합',
            prompt: '두 번째 줄에 십의 자리 합 ' + aT + ' + ' + w(bT, '을/를') + ' 써 볼까요?',
            shortPrompt: '십의 자리 ' + aT + ' + ' + w(bT, '은/는') + '?',
            speech: '두 번째 줄에는 십의 자리끼리 더해요. ' + aT + ' 더하기 ' + w(bT, '은/는') + ' 얼마인가요?',
            shortSpeech: '십의 자리 ' + aT + ' 더하기 ' + w(bT, '은/는') + '?',
            answer: sumT,
            hint: (aT / 10) + ' 더하기 ' + (bT / 10) + '에 0을 붙여 보세요.',
            praise: '잘했어요! 십의 자리 합은 ' + sumT + '이에요.'
          }),
          mkStep({
            label: '전체 합',
            prompt: '이제 두 줄 ' + sumO + ' + ' + w(sumT, '을/를') + ' 합치면 얼마일까요?',
            shortPrompt: sumO + ' + ' + w(sumT, '은/는') + '?',
            speech: '이제 두 줄을 모두 더해요. ' + sumO + ' 더하기 ' + w(sumT, '은/는') + ' 얼마일까요?',
            shortSpeech: sumO + ' 더하기 ' + w(sumT, '은/는') + ' 얼마일까요?',
            answer: ans,
            hint: sumT + '에 ' + w(sumO, '을/를') + ' 더해 보세요.',
            praise: '정답이에요!'
          })
        ];
        return {
          stratId: stratId,
          stratLabel: meta.label,
          guideLine: meta.guide,
          robotTip: meta.robotTip,
          conceptIntro: '받아올림을 따로 적지 않고, 일의 자리 합과 십의 자리 합을 두 줄로 써서 합치는 세로셈이에요.',
          visual: { type: 'partial-sum-vcalc', op: '+', a: a, b: b, onesSum: sumO, tensSum: sumT, ans: ans, solved: solved, scaffold: scaf },
          exampleLead: a + ' + ' + b + '\n세로로 두 줄 쓰기',
          exampleCards: [
            { tone: 'orange', title: '① 일의 자리 합', body: aO + ' + ' + bO + ' = [' + sumO + ']', note: '첫 번째 줄에 쓰기' },
            { tone: 'blue', title: '② 십의 자리 합', body: aT + ' + ' + bT + ' = [' + sumT + ']', note: '두 번째 줄에 쓰기' },
            { tone: 'green', title: '③ 두 줄 모으기', body: sumO + ' + ' + sumT + ' = [' + ans + ']' }
          ],
          steps: steps,
          guideStep: steps[0],
          explain: '일의 자리 합 ' + sumO + ' + 십의 자리 합 ' + sumT + ' = ' + ans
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

      if (stratId === 'partial-vcalc-3d') {
        const sO = aO + bO, sT = aT + bT, sH = aH + bH;
        const steps = [
          mkStep({
            label: '일의 자리',
            prompt: '첫 번째 줄! 일의 자리 ' + aO + ' + ' + w(bO, '은/는') + ' 얼마인가요?',
            shortPrompt: '일의 자리 ' + aO + ' + ' + w(bO, '은/는') + '?',
            speech: '첫 번째 줄 일의 자리 합을 구해요. ' + aO + ' 더하기 ' + w(bO, '은/는') + ' 얼마인가요?',
            shortSpeech: '일의 자리 ' + aO + ' 더하기 ' + w(bO, '은/는') + '?',
            answer: sO,
            hint: aO + ' 더하기 ' + w(bO, '을/를') + ' 계산해 보세요.',
            praise: '좋아요! 일의 자리 합은 ' + sO + '이에요.'
          }),
          mkStep({
            label: '십의 자리',
            prompt: '두 번째 줄! 십의 자리 ' + aT + ' + ' + w(bT, '은/는') + ' 얼마인가요?',
            shortPrompt: '십의 자리 ' + aT + ' + ' + w(bT, '은/는') + '?',
            speech: '두 번째 줄 십의 자리 합을 구해요. ' + aT + ' 더하기 ' + w(bT, '은/는') + ' 얼마인가요?',
            shortSpeech: '십의 자리 ' + aT + ' 더하기 ' + w(bT, '은/는') + '?',
            answer: sT,
            hint: (aT / 10) + ' 더하기 ' + (bT / 10) + '에 0을 하나 붙이세요.',
            praise: '잘했어요! 십의 자리 합은 ' + sT + '이에요.'
          }),
          mkStep({
            label: '백의 자리',
            prompt: '세 번째 줄! 백의 자리 ' + aH + ' + ' + w(bH, '은/는') + ' 얼마인가요?',
            shortPrompt: '백의 자리 ' + aH + ' + ' + w(bH, '은/는') + '?',
            speech: '세 번째 줄 백의 자리 합을 구해요. ' + aH + ' 더하기 ' + w(bH, '은/는') + ' 얼마인가요?',
            shortSpeech: '백의 자리 ' + aH + ' 더하기 ' + w(bH, '은/는') + '?',
            answer: sH,
            hint: (aH / 100) + ' 더하기 ' + (bH / 100) + '에 00을 붙이세요.',
            praise: '맞아요! 백의 자리 합은 ' + sH + '이에요.'
          }),
          mkStep({
            label: '전체 합',
            prompt: '세 줄을 모두 합치면 ' + sH + ' + ' + sT + ' + ' + w(sO, '은/는') + ' 얼마일까요?',
            shortPrompt: sH + ' + ' + sT + ' + ' + w(sO, '은/는') + '?',
            speech: '이제 세 줄을 모두 합쳐요. ' + sH + ' 더하기 ' + sT + ' 더하기 ' + w(sO, '은/는') + ' 얼마일까요?',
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
          conceptIntro: '일, 십, 백의 자리 합을 각각 한 줄씩 써 놓고 마지막에 한 번에 더하는 방법이에요.',
          visual: {
            type: 'partial-sum-vcalc', op: '+', a: a, b: b, ans: ans, solved: solved, scaffold: scaf,
            rows: [
              { val: sO, note: '← 일끼리 (' + aO + '+' + bO + ')' },
              { val: sT, note: '← 십끼리 (' + aT + '+' + bT + ')' },
              { val: sH, note: '← 백끼리 (' + aH + '+' + bH + ')' }
            ]
          },
          exampleLead: a + ' + ' + b + '\n세 줄로 나누어 쓰기',
          exampleCards: [
            { tone: 'orange', title: '① 일의 자리', body: aO + ' + ' + bO + ' = [' + sO + ']' },
            { tone: 'blue', title: '② 십의 자리', body: aT + ' + ' + bT + ' = [' + sT + ']' },
            { tone: 'purple', title: '③ 백의 자리', body: aH + ' + ' + bH + ' = [' + sH + ']' },
            { tone: 'green', title: '④ 세 줄 합치기', body: sH + '+' + sT + '+' + sO + ' = [' + ans + ']' }
          ],
          steps: steps,
          guideStep: steps[0],
          explain: '일의 자리 ' + sO + ' + 십의 자리 ' + sT + ' + 백의 자리 ' + sH + ' = ' + ans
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
          conceptIntro: '일의 자리 곱과 십의 자리 곱을 두 줄로 나누어 구한 뒤 합치는 곱셈 세로셈이에요.',
          visual: {
            type: 'partial-sum-vcalc', op: '×', a: a, b: b, ans: ans, solved: solved, scaffold: scaf,
            rows: [
              { val: pO, note: '← ' + aO + ' × ' + b },
              { val: pT, note: '← ' + aT + ' × ' + b }
            ]
          },
          exampleLead: a + ' × ' + b + '\n두 줄 세로셈',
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
    const nums = pickNumbers(rng, topic.id, activeStrats);
    const expr = nums.a + ' ' + (nums.op === '-' ? '−' : nums.op) + ' ' + nums.b;
    const exprSpk = exprSpoken(nums) + josa(nums.b, '을/를');
    const scaf = scaffold || 'guide';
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
    let stratIds = rawStrat ? rawStrat.split('+').filter(function (id) { return validIds.indexOf(id) !== -1; }) : [];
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
    let stratIds = (opts.strategyIds || []).filter(function (id) { return validIds.indexOf(id) !== -1; });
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
