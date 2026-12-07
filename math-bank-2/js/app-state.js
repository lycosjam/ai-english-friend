/* js/app-state.js · 앱 공유 상태 & 유틸리티 */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  MathBank._app = {
    appRoot: document.getElementById('app-root'),
    state: {
      currentView: 'learn',
      activeSemester: '2-2',
      activeUnitId: '2-2-u1',
      activeLessonId: '',
      activeQuizOpts: null,

  // 차시별 웹앱 풀이 상태: 'mission'(오늘미션) | 'challenge'(도전문제) | 'levels'(단계별 풀기) | 'wrong'(오답노트)
      lessonBankState: {
    mode: 'mission',
    missionDay: 1,
    stepLevel: 1,
    stepCount: 5,
    autoRead: false,
    lastFps: {}
  },

  // Tab 2: 1·2·3학년 세분화 순수 연산 드릴 상태
      drillState: {
    activeGrade: 2,
    topicIds: ['g2-mul-2', 'g2-mul-3', 'g2-mul-4', 'g2-mul-5'],
    count: 10,
    styleMode: 'mix', // 'mix' | 'horiz' | 'vert'
    roundsCount: 1,
    includeAnswers: true,
    seed: MathBank.prng.makeCode('DR')
  },

  // Tab 3: 학습지 만들기 상태 (단원별 문제집형 + 오답노트 유형 맞춤 복습지)
      sheetState: {
    source: 'curriculum', // 'curriculum' | 'wrong'
    semester: '2-2',
    unitIds: ['2-2-u1'],
    lessonId: 'all',
    counts: { 1: 6, 2: 8, 3: 4, 4: 2 },
    wrongScope: 'all',    // 'all' | 'drill' | unitId | 'lesson:<lessonId>'
    wrongCountMode: 8,    // 'exact' | 8 | 10 | 12 | 16 | 20
    wrongExplainAll: true,
    includeConcept: true,
    includeAnswers: true,
    roundsCount: 1,
    seed: MathBank.prng.makeCode('WB')
  },
      activeBackExitHandler: null
    }
  };
  const A = MathBank._app;
  const S = A.state;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function sumCounts(c) {
    return (Number(c[1]) || 0) + (Number(c[2]) || 0) + (Number(c[3]) || 0) + (Number(c[4]) || 0);
  }

  function formatCountsBrief(c) {
    const parts = [];
    if (c[1]) parts.push('개념' + c[1]);
    if (c[2]) parts.push('유형' + c[2]);
    if (c[3]) parts.push('응용' + c[3]);
    if (c[4]) parts.push('심화' + c[4]);
    return sumCounts(c) + '문제' + (parts.length ? ' · ' + parts.join('/') : '');
  }

  function syncNavStats() {
    const st = MathBank.state.get();
    const starEl = document.getElementById('nav-star-pill');
    if (starEl) starEl.textContent = '⭐ ' + st.stars;
    const wrongEl = document.getElementById('tab-wrong');
    if (wrongEl) {
      const cnt = st.wrongNotes.length;
      wrongEl.textContent = '📝 오답 ' + cnt;
      wrongEl.classList.toggle('has-items', cnt > 0);
    }
  }


  A.esc = esc;
  A.sumCounts = sumCounts;
  A.formatCountsBrief = formatCountsBrief;
  A.syncNavStats = syncNavStats;
})(window);
