/* =========================================================
   js/curriculum.js · 2022 개정 초등 수학 2-1 커리큘럼 정의
   교과서 1단원(세 자리 수), 3단원(덧셈과 뺄셈), 6단원(곱셈)
   ========================================================= */
(function (global) {
  'use strict';
  const SemApp = (global.SemApp = global.SemApp || {});

  const CHAPTERS = [
    { id: 'all', title: '전체 보기', emoji: '📚', color: 'blue' },
    { id: 'ch1', title: '1. 세 자리 수', emoji: '🧱', color: 'green' },
    { id: 'ch3', title: '3. 덧셈과 뺄셈', emoji: '➕', color: 'pink' },
    { id: 'ch6', title: '6. 곱셈', emoji: '✖️', color: 'purple' }
  ];

  const UNITS = [
    {
      id: 'u1-1',
      chapterId: 'ch1',
      chapterName: '1. 세 자리 수',
      order: 1,
      title: '몇백과 세 자리 수 알기',
      textbookPages: '교과서 12~21쪽 · 익힘 6~13쪽',
      summary: '백·십·일 모형으로 세 자리 수의 자릿값과 읽기를 이해해요.',
      labType: 'baseten-place',
      labTitle: '백·십·일 모형 자릿값 탐험',
      strategies: ['place'],
      problemTypes: ['place-value', 'read-write', 'ox-concept', 'word-problem'],
      color: 'green',
      sampleLab: { h: 3, t: 4, o: 6 }
    },
    {
      id: 'u1-2',
      chapterId: 'ch1',
      chapterName: '1. 세 자리 수',
      order: 2,
      title: '뛰어 세기와 크기 비교',
      textbookPages: '교과서 22~29쪽 · 익힘 14~19쪽',
      summary: '100씩·10씩·1씩 뛰어 세고 세 자리 수 크기를 비교해요.',
      labType: 'skip-count',
      labTitle: '100·10·1 뛰어 세기 수직선',
      strategies: ['skip'],
      problemTypes: ['skip-train', 'compare', 'card-maxmin', 'word-problem'],
      color: 'green',
      sampleLab: { start: 380, step: 10 }
    },
    {
      id: 'u3-1',
      chapterId: 'ch3',
      chapterName: '3. 덧셈과 뺄셈',
      order: 3,
      title: '받아올림 있는 (두 자리)+(한 자리)',
      textbookPages: '교과서 64~65쪽 · 익힘 38~39쪽',
      summary: '10프레임 가르기·수 모형으로 받아올림 덧셈을 배워요.',
      labType: 'tenframe-add',
      labTitle: '10프레임 가르기 & 수 모형',
      strategies: ['make10', 'vertical'],
      problemTypes: ['horizontal-strategy', 'vertical-calc', 'dart-sum', 'card-target', 'find-error', 'word-problem'],
      color: 'pink',
      sampleLab: { a: 17, b: 6 }
    },
    {
      id: 'u3-2',
      chapterId: 'ch3',
      chapterName: '3. 덧셈과 뺄셈',
      order: 4,
      title: '받아올림 있는 두 자리 덧셈 (합 100 초과 포함)',
      textbookPages: '교과서 66~71쪽 · 익힘 40~45쪽',
      summary: '수 배열표·구슬 수판·수 모형으로 여러 가지 덧셈 방법을 익혀요.',
      labType: 'add-multi',
      labTitle: '수 배열표 · 구슬 수판 · 백 모형 합체',
      strategies: ['roundAdjust', 'make10', 'placeSplit', 'vertical'],
      problemTypes: ['horizontal-strategy', 'vertical-calc', 'pyramid', 'vertical-cards', 'card-maxmin', 'word-problem'],
      color: 'pink',
      sampleLab: { a: 28, b: 19, aOver: 62, bOver: 53 }
    },
    {
      id: 'u3-3',
      chapterId: 'ch3',
      chapterName: '3. 덧셈과 뺄셈',
      order: 5,
      title: '받아내림 있는 뺄셈 & (몇십)-(두 자리)',
      textbookPages: '교과서 72~77쪽 · 익힘 46~49쪽',
      summary: '펭귄 막대 밀기와 십 모형 풀기로 받아내림 원리를 깨쳐요.',
      labType: 'sub-penguin',
      labTitle: '펭귄 막대 밀기 & 십 모형 분해',
      strategies: ['roundAdjustSub', 'slideBar', 'vertical'],
      problemTypes: ['horizontal-strategy', 'vertical-calc', 'dart-diff', 'card-target', 'find-error', 'word-problem'],
      color: 'blue',
      sampleLab: { a: 40, b: 18, aTen: 30, bTen: 13 }
    },
    {
      id: 'u3-4',
      chapterId: 'ch3',
      chapterName: '3. 덧셈과 뺄셈',
      order: 6,
      title: '받아내림 있는 (두 자리)-(두 자리)',
      textbookPages: '교과서 78~81쪽 · 익힘 50~53쪽',
      summary: '같은 뺄셈을 가로셈 여러 방법과 세로셈으로 자유롭게 풀어요.',
      labType: 'baseten-sub',
      labTitle: '십·일 모형 분해 & 세로셈 연결',
      strategies: ['roundAdjustSub', 'slideBar', 'splitSub', 'vertical'],
      problemTypes: ['horizontal-strategy', 'vertical-calc', 'pyramid', 'vertical-cards', 'card-maxmin', 'word-problem'],
      color: 'blue',
      sampleLab: { a: 54, b: 26 }
    },
    {
      id: 'u3-5',
      chapterId: 'ch3',
      chapterName: '3. 덧셈과 뺄셈',
      order: 7,
      title: '덧셈·뺄셈의 관계와 □의 값 구하기',
      textbookPages: '교과서 82~85쪽 · 익힘 54~57쪽',
      summary: '띠 그림과 세 수 삼각형으로 덧셈↔뺄셈과 □를 구해요.',
      labType: 'tape-relation',
      labTitle: '띠 그림(테이프) & 세 수 삼각형',
      strategies: ['relation'],
      problemTypes: ['tape-blank', 'triangle-relation', 'fill-blank', 'word-problem'],
      color: 'gold',
      sampleLab: { total: 24, partA: 16, partB: 8 }
    },
    {
      id: 'u3-6',
      chapterId: 'ch3',
      chapterName: '3. 덧셈과 뺄셈',
      order: 8,
      title: '세 수의 계산',
      textbookPages: '교과서 86~87쪽 · 익힘 58~59쪽',
      summary: '세 수의 덧셈과 뺄셈을 앞에서부터 2단계로 정확히 풀어요.',
      labType: 'three-step',
      labTitle: '세 수 2단계 계산 흐름도',
      strategies: ['threeStep'],
      problemTypes: ['three-calc', 'compare', 'word-problem'],
      color: 'gold',
      sampleLab: { a: 27, op1: '+', b: 19, op2: '-', c: 16 }
    },
    {
      id: 'u6-1',
      chapterId: 'ch6',
      chapterName: '6. 곱셈',
      order: 9,
      title: '묶어 세기와 몇의 몇 배',
      textbookPages: '교과서 140~147쪽 · 익힘 78~85쪽',
      summary: '같은 수씩 묶어 세며 ‘몇의 몇 배’ 개념을 익혀요.',
      labType: 'group-count',
      labTitle: '똑같이 묶어 세기 체험판',
      strategies: ['grouping'],
      problemTypes: ['group-bundle', 'times-compare', 'repeated-add', 'word-problem'],
      color: 'purple',
      sampleLab: { total: 12, defaultGroup: 3 }
    },
    {
      id: 'u6-2',
      chapterId: 'ch6',
      chapterName: '6. 곱셈',
      order: 10,
      title: '곱셈식 알기와 나타내기',
      textbookPages: '교과서 148~155쪽 · 익힘 86~89쪽',
      summary: '묶음과 덧셈식을 × 기호로 된 곱셈식으로 나타내요.',
      labType: 'multiply-bridge',
      labTitle: '묶음 → 몇 배 → 곱셈식 변환기',
      strategies: ['multiply'],
      problemTypes: ['multiply-expr', 'repeated-to-mul', 'compare', 'word-problem'],
      color: 'purple',
      sampleLab: { perGroup: 3, groups: 6 }
    }
  ];

  const STAGE_DEFS = [
    { idx: 0, key: 'stage1-lab', icon: '🖐️', name: '만지며 원리 보기', short: '원리 놀이', desc: '직접 누르고 밀어보며 원리를 깨쳐요' },
    { idx: 1, key: 'stage2-choice', icon: '🎯', name: '보면서 답 고르기', short: '쉬운 고르기', desc: '그림을 보고 큰 숫자 카드 1개를 골라요' },
    { idx: 2, key: 'stage3-compare', icon: '🔀', name: '같은 문제, 여러 방법!', short: '방법 비교', desc: '가로셈과 세로셈 여러 방법을 체험해요' },
    { idx: 3, key: 'stage4-workbook', icon: '🧩', name: '익힘책 놀이 탐험', short: '놀이 문제', desc: '과녁·수 카드·피라미드 놀이를 풀어요' },
    { idx: 4, key: 'stage5-battle', icon: '🐉', name: '단원 보스 배틀', short: '보스 배틀', desc: '배운 연산으로 3D 드래곤을 물리쳐요!' }
  ];

  function getBattleScopeForUnit(unitId) {
    if (unitId === 'u1-1' || unitId === 'u1-2') return 'ch1';
    if (unitId === 'u3-1' || unitId === 'u3-2') return 'ch3-add';
    if (unitId === 'u3-3' || unitId === 'u3-4') return 'ch3-sub';
    if (unitId === 'u6-1' || unitId === 'u6-2') return 'ch6';
    return 'all';
  }

  SemApp.curriculum = {
    CHAPTERS: CHAPTERS,
    UNITS: UNITS,
    STAGE_DEFS: STAGE_DEFS,
    getBattleScopeForUnit: getBattleScopeForUnit,
    getUnit: function (id) {
      return UNITS.find(function (u) { return u.id === id; }) || UNITS[0];
    },
    getUnitsByChapter: function (chId) {
      if (!chId || chId === 'all') return UNITS;
      return UNITS.filter(function (u) { return u.chapterId === chId; });
    }
  };
})(window);
