/* =========================================================
   js/curriculum.js · 2022 개정 초등 수학 2-1 전 6개 단원 구조
   교과서(198쪽) + 수학익힘(132쪽) 1:1 매칭 아키텍처
   ========================================================= */
(function (global) {
  'use strict';
  const MathApp = (global.MathApp = global.MathApp || {});

  const CHAPTERS = [
    {
      id: 'ch1',
      num: 1,
      title: '세 자리 수',
      emoji: '🧱',
      color: 'green',
      ready: true,
      textbookPages: '교과서 12~31쪽',
      workbookPages: '익힘 5~18쪽',
      summary: '백·십·일 수모형과 자릿값 카드로 세 자리 수를 이해하고 비교해요.',
      manipulatives: ['수모형 합체기', '자릿값 카드', '뛰어 세기 수직선', '자릿값 비교 저울'],
      plannedLessons: [
        '1. 백을 알아볼까요',
        '2. 몇백을 알아볼까요',
        '3. 세 자리 수를 알아볼까요',
        '4. 각 자리의 숫자는 얼마를 나타낼까요',
        '5. 뛰어 세어 볼까요',
        '6. 수의 크기를 비교해 볼까요',
        '단원 마무리 · 수학이랑 확인해요'
      ]
    },
    {
      id: 'ch2',
      num: 2,
      title: '여러 가지 도형',
      emoji: '🔺',
      color: 'blue',
      ready: true,
      textbookPages: '교과서 32~59쪽',
      workbookPages: '익힘 19~32쪽',
      summary: '삼각형·사각형·원을 찾고 칠교판과 쌓기나무로 모양을 만들어요.',
      manipulatives: ['점판 도형 그리기', '원 탐험기', '칠교판 퍼즐', '3D 쌓기나무 빌더'],
      plannedLessons: [
        '1. 삼각형을 알아보고 찾아볼까요',
        '2. 사각형을 알아보고 찾아볼까요',
        '3. 원을 알아보고 찾아볼까요',
        '4. 칠교판으로 모양을 만들어 볼까요',
        '5. 쌓은 모양을 알아볼까요',
        '6. 여러 가지 모양으로 쌓아 볼까요',
        '단원 마무리 · 수학이랑 확인해요'
      ]
    },
    {
      id: 'ch3',
      num: 3,
      title: '덧셈과 뺄셈',
      emoji: '➕',
      color: 'pink',
      ready: true,
      textbookPages: '교과서 60~89쪽',
      workbookPages: '익힘 33~52쪽',
      summary: '받아올림·받아내림을 수모형으로 체험하고 □의 값을 구해요.',
      manipulatives: ['받아올림 수모형', '받아내림 풀기', '세 수 순서판', '띠 그림 · □ 구하기'],
      plannedLessons: [
        '1. 여러 가지 방법으로 덧셈을 해 볼까요(1)',
        '2. 여러 가지 방법으로 덧셈을 해 볼까요(2)',
        '3. 덧셈을 해 볼까요',
        '4. 여러 가지 방법으로 뺄셈을 해 볼까요(1)',
        '5. 여러 가지 방법으로 뺄셈을 해 볼까요(2)',
        '6. 뺄셈을 해 볼까요',
        '7. 세 수의 계산을 해 볼까요',
        '8. 덧셈과 뺄셈의 관계를 식으로 나타내 볼까요',
        '9. □가 사용된 식을 만들고 □의 값을 구해 볼까요',
        '단원 마무리 · 수학이랑 확인해요'
      ]
    },
    {
      id: 'ch4',
      num: 4,
      title: '길이 재기',
      emoji: '📏',
      color: 'gold',
      ready: false,
      textbookPages: '교과서 90~115쪽',
      workbookPages: '익힘 53~66쪽',
      summary: '1 cm를 알고 가상 자를 물건에 대어 길이를 재고 어림해요.',
      manipulatives: ['여러 단위 비교기', '드래그 가상 자(cm)', '어림 맞추기'],
      plannedLessons: [
        '1. 길이를 비교하는 방법을 알아볼까요',
        '2. 여러 가지 단위로 길이를 재어 볼까요',
        '3. 1 cm를 알아볼까요',
        '4. 자로 길이를 재는 방법을 알아볼까요',
        '5. 자로 길이를 재어 볼까요',
        '6. 길이를 어림하고 말해 볼까요'
      ]
    },
    {
      id: 'ch5',
      num: 5,
      title: '분류하기',
      emoji: '🧺',
      color: 'teal',
      ready: false,
      textbookPages: '교과서 116~135쪽',
      workbookPages: '익힘 67~76쪽',
      summary: '모양·색깔 등 기준을 정해 분류하고 개수를 세어 말해요.',
      manipulatives: ['드래그 분류 바구니', '기준 바꾸기 보드'],
      plannedLessons: [
        '1. 기준에 따라 분류해 볼까요',
        '2. 분류하고 세어 볼까요',
        '3. 분류한 결과를 말해 볼까요'
      ]
    },
    {
      id: 'ch6',
      num: 6,
      title: '곱셈',
      emoji: '✖️',
      color: 'purple',
      ready: false,
      textbookPages: '교과서 136~155쪽',
      workbookPages: '익힘 77~90쪽',
      summary: '똑같이 묶어 세며 몇의 몇 배를 알고 × 곱셈식으로 나타내요.',
      manipulatives: ['묶어 세기 체험판', '몇 배 비교 막대', '곱셈식 변환기'],
      plannedLessons: [
        '1. 여러 가지 방법으로 세어 볼까요',
        '2. 묶어 세어 볼까요',
        '3. 몇의 몇 배를 알아볼까요',
        '4. 몇의 몇 배로 나타내 볼까요',
        '5. 곱셈을 알아볼까요',
        '6. 곱셈식으로 나타내 볼까요'
      ]
    }
  ];

  const lessonRegistry = [];

  function registerLessons(list) {
    list.forEach(function (l) { lessonRegistry.push(l); });
  }

  function getChapter(chId) {
    return CHAPTERS.find(function (c) { return c.id === chId; }) || CHAPTERS[0];
  }

  function getLessonsByChapter(chId) {
    return lessonRegistry.filter(function (l) { return l.chapterId === chId; });
  }

  function getLesson(lessonId) {
    return lessonRegistry.find(function (l) { return l.id === lessonId; }) || lessonRegistry[0];
  }

  function getAllLessons() {
    return lessonRegistry.slice();
  }

  function getChapterProgress(chId) {
    const lessons = getLessonsByChapter(chId);
    if (!lessons.length) return { doneSteps: 0, totalSteps: 0, pct: 0, completedLessons: 0, totalLessons: 0 };
    let doneSteps = 0;
    let totalSteps = 0;
    let completedLessons = 0;
    lessons.forEach(function (l) {
      const prog = MathApp.state.getLessonProgress(l.id);
      if (l.isReview) {
        totalSteps += 1;
        if (prog.apply) { doneSteps += 1; completedLessons += 1; }
      } else {
        totalSteps += 4;
        if (prog.concept) doneSteps += 1;
        if (prog.lab) doneSteps += 1;
        if (prog.check) doneSteps += 1;
        if (prog.apply) doneSteps += 1;
        if (prog.concept && prog.lab && prog.check && prog.apply) completedLessons += 1;
      }
    });
    return {
      doneSteps: doneSteps,
      totalSteps: totalSteps,
      pct: totalSteps ? Math.round((doneSteps / totalSteps) * 100) : 0,
      completedLessons: completedLessons,
      totalLessons: lessons.length
    };
  }

  MathApp.curriculum = {
    CHAPTERS: CHAPTERS,
    registerLessons: registerLessons,
    getChapter: getChapter,
    getLessonsByChapter: getLessonsByChapter,
    getLesson: getLesson,
    getAllLessons: getAllLessons,
    getChapterProgress: getChapterProgress
  };
})(window);
