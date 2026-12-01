/* =========================================================
   js/app.js · 초등 2학년 수학 문제은행 & 일일학습지 PDF 메인 앱 라우터
   - 트랙 A: 처음 배우는 단원 (차시별 개념 카드 + 스몰 스텝 인앱 + 차시 집중 PDF)
   - 트랙 B: 자유 커스텀 문제은행 & A4 컬러 PDF 출제실 (기본/유형/응용/심화 자유 조합)
   - 오답 클리닉: 오답 자동 수집 + 오답 유형 숫자 변형 복습지(인앱/PDF)
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

  const appRoot = document.getElementById('app-root');

  let currentView = 'home'; // 'home' | 'unit' | 'lesson' | 'studio' | 'quiz' | 'wrong'
  let activeSemester = '2-2';
  let activeUnitId = '2-2-u1';
  let activeLessonId = '';
  let activeQuizOpts = null;

  // 자유 출제실 상태
  let studioState = {
    unitIds: ['2-2-u1'],
    lessonId: 'all', // 'all' 또는 특정 lessonId
    counts: { 1: 6, 2: 8, 3: 4, 4: 2 },
    layout: 'workbook', // 'workbook' | 'drill'
    includeConcept: true,
    includeAnswers: true,
    explainMode: 'hard',
    showLevelBadge: true,
    roundsCount: 1,
    seed: MathBank.prng.makeCode('MB22'),
    cachedRounds: null
  };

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

  function rebuildStudioBatch() {
    if (!studioState.unitIds.length) studioState.unitIds = ['2-2-u1'];
    const total = sumCounts(studioState.counts);
    if (total === 0) {
      studioState.cachedRounds = [];
      return [];
    }
    const lessonIds = (studioState.unitIds.length === 1 && studioState.lessonId && studioState.lessonId !== 'all')
      ? [studioState.lessonId]
      : null;

    const rounds = MathBank.engine.buildMultiRoundBatch({
      seed: studioState.seed,
      unitIds: studioState.unitIds,
      lessonIds: lessonIds,
      counts: Object.assign({}, studioState.counts),
      layout: studioState.layout,
      includeConcept: studioState.includeConcept
    }, studioState.roundsCount);

    studioState.cachedRounds = rounds;
    return rounds;
  }

  /* ===================== 공용 상단바 ===================== */
  function renderTopBar(isHome) {
    const st = MathBank.state.get();
    const ttsSt = MathBank.speech.getStatus();
    const wrongCnt = st.wrongNotes.length;
    return (
      '<header class="topbar' + (isHome ? ' is-home' : '') + '">' +
        '<div class="topbar-left">' +
          (!isHome
            ? '<button class="btn btn-outline btn-sm" id="nav-home">🏠 홈</button>'
            : '') +
          '<button class="user-pill" id="btn-open-profile" title="이름·학교·음성 설정">' +
            '<span class="user-avatar">' + esc(st.profile.avatar) + '</span>' +
            '<span>' + esc(st.profile.name) + '</span>' +
          '</button>' +
        '</div>' +
        '<div class="topbar-right">' +
          '<span class="stat-pill" title="모은 별">⭐ ' + st.stars + '</span>' +
          '<button class="btn btn-sm ' + (wrongCnt > 0 ? 'btn-rose' : 'btn-outline') + '" id="nav-wrong">📝 오답 ' + wrongCnt + '</button>' +
          '<button class="btn btn-outline btn-sm" id="nav-settings">' +
            (ttsSt.mode === 'live' ? '🎙️ Live 음성' : '🔊 음성·설정') +
          '</button>' +
        '</div>' +
      '</header>'
    );
  }

  function bindTopBar() {
    const nh = document.getElementById('nav-home');
    if (nh) nh.addEventListener('click', function () { MathBank.speech.stop(); MathBank.sound.playTap(); goHome(); });
    const nw = document.getElementById('nav-wrong');
    if (nw) nw.addEventListener('click', function () { MathBank.speech.stop(); MathBank.sound.playTap(); goWrong(); });
    const ns = document.getElementById('nav-settings');
    if (ns) ns.addEventListener('click', function () { MathBank.sound.playTap(); openSettingsModal(); });
    const prof = document.getElementById('btn-open-profile');
    if (prof) prof.addEventListener('click', function () { MathBank.sound.playTap(); openSettingsModal(); });
  }

  /* ===================== 1. 홈 화면 (밝은 2D 플랫 벤토) ===================== */
  function renderHome() {
    const st = MathBank.state.get();
    const units = MathBank.curriculum.getUnitsBySemester(activeSemester);
    const readyUnits = MathBank.curriculum.getReadyUnits('2-2');
    const totalTemplates = MathBank.engine.getStats(readyUnits.map(function (u) { return u.id; })).total;

    const unitCardsHTML = units.map(function (u) {
      const doneLessons = (u.lessons || []).filter(function (l) {
        return st.lessonProgress[l.id] && st.lessonProgress[l.id].completed;
      }).length;
      const totalLessons = (u.lessons || []).length;
      const pct = totalLessons ? Math.round((doneLessons / totalLessons) * 100) : 0;
      const tplStats = u.ready ? MathBank.engine.getStats([u.id]) : null;

      return (
        '<div class="unit-card' + (u.ready ? ' ready' : ' locked') + '" style="--u-main:' + u.theme.main + ';--u-dark:' + u.theme.dark + ';--u-soft:' + u.theme.soft + ';--u-border:' + u.theme.border + ';">' +
          '<div class="uc-top">' +
            '<span class="uc-emoji">' + u.emoji + '</span>' +
            '<div class="uc-titles">' +
              '<div class="uc-badge-row">' +
                '<span class="uc-num-tag">' + u.semesterLabel + '</span>' +
                (u.ready
                  ? '<span class="uc-status-tag ok">출제 가능 · ' + tplStats.total + '유형</span>'
                  : '<span class="uc-status-tag soon">Phase ' + u.phase + ' 예정</span>') +
              '</div>' +
              '<h3>' + esc(u.shortTitle) + '</h3>' +
              '<div class="uc-pages">' + esc(u.pages) + '</div>' +
            '</div>' +
          '</div>' +
          '<p class="uc-summary">' + esc(u.summary) + '</p>' +
          (u.ready
            ? '<div class="uc-progress">' +
                '<div class="uc-prog-bar"><span style="width:' + pct + '%"></span></div>' +
                '<span class="uc-prog-txt">차시 ' + doneLessons + '/' + totalLessons + '</span>' +
              '</div>' +
              '<div class="uc-level-chips">' +
                '<span>기본 ' + tplStats[1] + '종</span>' +
                '<span>유형 ' + tplStats[2] + '종</span>' +
                '<span>응용 ' + tplStats[3] + '종</span>' +
                '<span>★심화 ' + tplStats[4] + '종</span>' +
              '</div>' +
              '<div class="uc-actions">' +
                '<button class="btn btn-soft btn-sm" data-open-unit="' + u.id + '">🌱 차시별 배우기</button>' +
                '<button class="btn btn-primary btn-sm" data-open-studio="' + u.id + '">📘 문제은행 · PDF</button>' +
              '</div>'
            : '<div class="uc-soon-note">설계 확정 완료 · 순차 오픈 예정</div>') +
        '</div>'
      );
    }).join('');

    appRoot.innerHTML =
      '<div class="amber-world">' +
        renderTopBar(true) +
        '<main class="home-container">' +
          '<section class="hero-bento">' +
            '<div class="hero-main-card">' +
              '<div class="hero-kicker">2022 개정 초등 2학년 수학 · 인앱 풀이 & A4 컬러 일일학습지</div>' +
              '<h1>교과서 순서대로<br>기본부터 ★심화까지!</h1>' +
              '<p class="hero-desc">처음 배우는 단원은 <b>차시별 개념·스몰 스텝</b>으로 쉽게 익히고, 원하는 <b>난이도·문항 수</b>대로 섞어 태블릿으로 풀거나 시중 문제집급 <b>A4 컬러 PDF</b>로 뽑으세요.</p>' +
              '<div class="hero-cta-row">' +
                '<button class="btn btn-primary btn-lg" id="hero-open-studio">🖨️ 자유 문제은행 · PDF 만들기</button>' +
                '<button class="btn btn-gold btn-lg" id="hero-first-unit">🌱 2-2 1단원 처음 배우기</button>' +
              '</div>' +
            '</div>' +

            '<div class="hero-side-stack">' +
              '<div class="quick-card q-mix" id="quick-adv20">' +
                '<div class="qc-icon">🔥</div>' +
                '<div>' +
                  '<div class="qc-title">심화만 20문항 / 기본만 20문항</div>' +
                  '<div class="qc-desc">현재 2-2 1·2단원 ' + totalTemplates + '종 무한 변형 템플릿 탑재!</div>' +
                '</div>' +
                '<span class="qc-arrow">➜</span>' +
              '</div>' +
              '<div class="quick-card q-drill" id="quick-drill20">' +
                '<div class="qc-icon">⚡</div>' +
                '<div>' +
                  '<div class="qc-title">곱셈구구 1쪽 20문항 드릴 PDF</div>' +
                  '<div class="qc-desc">1~7회차 한 번에 뽑아 일주일 연산 루틴 완성</div>' +
                '</div>' +
                '<span class="qc-arrow">➜</span>' +
              '</div>' +
              '<div class="quick-card q-wrong" id="quick-wrong">' +
                '<div class="qc-icon">📝</div>' +
                '<div>' +
                  '<div class="qc-title">오답 변형 맞춤 복습지 (' + st.wrongNotes.length + '문제)</div>' +
                  '<div class="qc-desc">인앱에서 틀린 유형만 숫자를 바꿔 PDF로 재출제</div>' +
                '</div>' +
                '<span class="qc-arrow">➜</span>' +
              '</div>' +
            '</div>' +
          '</section>' +

          '<section class="units-section">' +
            '<div class="section-head">' +
              '<h2>📚 초등 2학년 12개 단원 지도</h2>' +
              '<div class="sem-tabs">' +
                '<button class="sem-tab' + (activeSemester === '2-2' ? ' active' : '') + '" data-sem="2-2">2학년 2학기 (우선 오픈)</button>' +
                '<button class="sem-tab' + (activeSemester === '2-1' ? ' active' : '') + '" data-sem="2-1">2학년 1학기 (확장 예정)</button>' +
              '</div>' +
            '</div>' +
            '<div class="unit-grid">' + unitCardsHTML + '</div>' +
          '</section>' +
        '</main>' +
      '</div>';

    bindTopBar();

    document.getElementById('hero-open-studio').addEventListener('click', function () {
      MathBank.sound.playTap();
      openStudioFor(['2-2-u1'], 'standard');
    });
    document.getElementById('hero-first-unit').addEventListener('click', function () {
      MathBank.sound.playTap();
      goUnit('2-2-u1');
    });
    document.getElementById('quick-adv20').addEventListener('click', function () {
      MathBank.sound.playTap();
      openStudioFor(['2-2-u1', '2-2-u2'], 'advanced20');
    });
    document.getElementById('quick-drill20').addEventListener('click', function () {
      MathBank.sound.playTap();
      openStudioFor(['2-2-u2'], 'drill20');
    });
    document.getElementById('quick-wrong').addEventListener('click', function () {
      MathBank.sound.playTap();
      goWrong();
    });

    appRoot.querySelectorAll('[data-sem]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        activeSemester = btn.getAttribute('data-sem');
        renderHome();
      });
    });
    appRoot.querySelectorAll('[data-open-unit]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        goUnit(btn.getAttribute('data-open-unit'));
      });
    });
    appRoot.querySelectorAll('[data-open-studio]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        openStudioFor([btn.getAttribute('data-open-studio')], 'standard');
      });
    });
  }

  /* ===================== 2. 단원 상세 (트랙 A 차시별 + 트랙 B 빠른 프리셋) ===================== */
  function renderUnit() {
    const u = MathBank.curriculum.getUnit(activeUnitId);
    const st = MathBank.state.get();

    const lessonRows = (u.lessons || []).map(function (l) {
      const prog = st.lessonProgress[l.id];
      const done = prog && prog.completed;
      return (
        '<div class="lesson-row' + (done ? ' done' : '') + '">' +
          '<div class="lr-num">' + (done ? '✓' : l.order) + '</div>' +
          '<div class="lr-info">' +
            '<div class="lr-title">' + esc(l.title) + ' <span class="lr-pages">' + esc(l.pages) + '</span></div>' +
            '<div class="lr-desc">' + esc(l.summary) + '</div>' +
          '</div>' +
          '<div class="lr-actions">' +
            '<button class="btn btn-primary btn-sm" data-start-lesson="' + l.id + '">🌱 개념+풀이</button>' +
            '<button class="btn btn-gold btn-sm" data-pdf-lesson="' + l.id + '">🖨️ 20문항 PDF</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    const presetBtns = MathBank.curriculum.PRESETS.map(function (p) {
      return (
        '<button class="preset-tile" data-unit-preset="' + p.id + '">' +
          '<span class="pt-emoji">' + p.emoji + '</span>' +
          '<div><div class="pt-name">' + esc(p.name) + '</div><div class="pt-desc">' + esc(p.desc) + '</div></div>' +
        '</button>'
      );
    }).join('');

    appRoot.innerHTML =
      '<div class="page-shell" style="--u-main:' + u.theme.main + ';--u-dark:' + u.theme.dark + ';--u-soft:' + u.theme.soft + ';--u-border:' + u.theme.border + ';">' +
        renderTopBar(false) +
        '<main class="page-main">' +
          '<div class="unit-hero-banner">' +
            '<div class="uhb-left">' +
              '<span class="uhb-emoji">' + u.emoji + '</span>' +
              '<div>' +
                '<div class="uhb-sub">' + esc(u.semesterLabel) + ' · ' + esc(u.pages) + '</div>' +
                '<h1>' + esc(u.shortTitle) + '</h1>' +
                '<p>' + esc(u.summary) + '</p>' +
              '</div>' +
            '</div>' +
            '<button class="btn btn-gold btn-lg" id="unit-open-custom">🎛️ 자유 난이도 조합 · PDF</button>' +
          '</div>' +

          '<div class="unit-two-col">' +
            '<section class="panel-card">' +
              '<div class="panel-head">' +
                '<h2>🌱 트랙 A · 처음 배우기 (교과서 차시 순서)</h2>' +
                '<p>처음 배우는 단원은 차시마다 <b>핵심 개념 → 예시 → 스몰 스텝 7문항</b> 순으로 차근차근 익혀요.</p>' +
              '</div>' +
              '<div class="lesson-list">' + lessonRows + '</div>' +
            '</section>' +

            '<section class="panel-card">' +
              '<div class="panel-head">' +
                '<h2>📘 트랙 B · 단원 문제은행 바로 출제</h2>' +
                '<p>원하는 프리셋을 누르면 <b>인앱 풀이</b>와 <b>A4 컬러 PDF 출력</b>을 바로 할 수 있어요.</p>' +
              '</div>' +
              '<div class="preset-grid">' + presetBtns + '</div>' +
              '<div class="forbidden-note">🛡️ <b>2022 개정 선행 방지 자동 적용:</b> ' + esc(u.forbidden) + '</div>' +
            '</section>' +
          '</div>' +
        '</main>' +
      '</div>';

    bindTopBar();

    document.getElementById('unit-open-custom').addEventListener('click', function () {
      MathBank.sound.playTap();
      openStudioFor([u.id], 'standard');
    });

    appRoot.querySelectorAll('[data-start-lesson]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        goLesson(u.id, btn.getAttribute('data-start-lesson'));
      });
    });

    appRoot.querySelectorAll('[data-pdf-lesson]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        const lid = btn.getAttribute('data-pdf-lesson');
        studioState.unitIds = [u.id];
        studioState.lessonId = lid;
        studioState.counts = { 1: 10, 2: 8, 3: 2, 4: 0 };
        studioState.layout = 'workbook';
        studioState.includeConcept = true;
        studioState.roundsCount = 1;
        studioState.seed = MathBank.prng.makeCode('LSN');
        goStudio();
      });
    });

    appRoot.querySelectorAll('[data-unit-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        openStudioFor([u.id], btn.getAttribute('data-unit-preset'));
      });
    });
  }

  /* ===================== 3. 차시 처음 배우기 (개념 카드 + 예시 + TTS → 7문항 인앱 / 20문항 PDF) ===================== */
  function renderLesson() {
    const u = MathBank.curriculum.getUnit(activeUnitId);
    const l = MathBank.curriculum.getLesson(activeUnitId, activeLessonId);
    if (!l) { goUnit(activeUnitId); return; }

    const conceptSpoken = l.title + '. ' +
      l.concept.bullets.map(function (b) { return b.replace(/<[^>]+>/g, ''); }).join(' ') +
      ' 예시 문제! ' + l.concept.exampleQ + ' ' + l.concept.exampleSteps.join(' ') + ' 정답은 ' + l.concept.exampleA + '이에요.';

    appRoot.innerHTML =
      '<div class="page-shell" style="--u-main:' + u.theme.main + ';--u-dark:' + u.theme.dark + ';--u-soft:' + u.theme.soft + ';--u-border:' + u.theme.border + ';">' +
        renderTopBar(false) +
        '<main class="page-main narrow">' +
          '<div class="crumb-bar">' +
            '<button class="btn btn-soft btn-sm" id="btn-back-unit">← ' + esc(u.shortTitle) + ' 차시 목록</button>' +
            '<span class="crumb-tag">' + esc(l.pages) + '</span>' +
          '</div>' +

          '<section class="concept-hero-card">' +
            '<div class="chc-top">' +
              '<div>' +
                '<span class="chc-step-pill">🌱 처음 배우기 · ' + l.order + '차시</span>' +
                '<h1>' + esc(l.title) + '</h1>' +
              '</div>' +
              '<button class="btn btn-primary" id="btn-speak-concept">🔊 선생님 설명 듣기</button>' +
            '</div>' +

            '<div class="chc-bullets">' +
              l.concept.bullets.map(function (b, idx) {
                return '<div class="chc-bullet"><span class="chc-bnum">' + (idx + 1) + '</span><div>' + b + '</div></div>';
              }).join('') +
            '</div>' +

            '<div class="chc-example">' +
              '<div class="chc-ex-head">✨ 예시 함께 따라 풀기</div>' +
              '<div class="chc-ex-q">' + l.concept.exampleQ + '</div>' +
              '<div class="chc-ex-steps">' +
                l.concept.exampleSteps.map(function (s, i) {
                  return '<div class="chc-ex-step"><b>Step ' + (i + 1) + '.</b> ' + s + '</div>';
                }).join('') +
              '</div>' +
              '<div class="chc-ex-ans">정답: <span>' + esc(l.concept.exampleA) + '</span></div>' +
            '</div>' +

            '<div class="chc-actions">' +
              '<button class="btn btn-success btn-lg" id="btn-start-starter">🚀 스몰 스텝 7문제 풀기 (인앱)</button>' +
              '<button class="btn btn-gold btn-lg" id="btn-lesson-pdf20">🖨️ 이 차시 20문항 학습지 PDF</button>' +
            '</div>' +
          '</section>' +
        '</main>' +
      '</div>';

    bindTopBar();

    document.getElementById('btn-back-unit').addEventListener('click', function () {
      MathBank.speech.stop();
      MathBank.sound.playTap();
      goUnit(u.id);
    });
    document.getElementById('btn-speak-concept').addEventListener('click', function () {
      MathBank.sound.playTap();
      MathBank.speech.speak(conceptSpoken, true);
    });
    document.getElementById('btn-start-starter').addEventListener('click', function () {
      MathBank.speech.stop();
      MathBank.sound.playTap();
      const set = MathBank.engine.buildLessonStarterSet(u.id, l.id);
      startQuiz({
        roundSet: set,
        mode: 'lesson',
        lessonId: l.id,
        doneLabel: '차시 목록으로 돌아가기 ➜',
        onComplete: function () { goUnit(u.id); },
        onExit: function () { goLesson(u.id, l.id); },
        onOpenPDF: function (rs) {
          studioState.unitIds = [u.id];
          studioState.lessonId = l.id;
          studioState.counts = Object.assign({}, rs.counts);
          studioState.seed = rs.seed;
          studioState.roundsCount = 1;
          studioState.includeConcept = true;
          studioState.layout = 'workbook';
          goStudio();
        }
      });
    });
    document.getElementById('btn-lesson-pdf20').addEventListener('click', function () {
      MathBank.speech.stop();
      MathBank.sound.playTap();
      studioState.unitIds = [u.id];
      studioState.lessonId = l.id;
      studioState.counts = { 1: 10, 2: 8, 3: 2, 4: 0 };
      studioState.layout = 'workbook';
      studioState.includeConcept = true;
      studioState.roundsCount = 1;
      studioState.seed = MathBank.prng.makeCode('LSN');
      goStudio();
    });
  }

  /* ===================== 4. 자유 문제은행 & A4 컬러 PDF 출제실 ===================== */
  function renderStudio() {
    const st = MathBank.state.get();
    const readyUnits = MathBank.curriculum.getReadyUnits();
    const totalQ = sumCounts(studioState.counts);
    const rounds = rebuildStudioBatch();

    const singleUnit = studioState.unitIds.length === 1
      ? MathBank.curriculum.getUnit(studioState.unitIds[0])
      : null;

    const unitTogglesHTML = readyUnits.map(function (u) {
      const on = studioState.unitIds.indexOf(u.id) !== -1;
      return (
        '<button class="chip-toggle' + (on ? ' active' : '') + '" data-toggle-unit="' + u.id + '" style="--c-main:' + u.theme.main + ';--c-soft:' + u.theme.soft + ';">' +
          u.emoji + ' ' + esc(u.shortTitle) +
        '</button>'
      );
    }).join('');

    const lessonSelectHTML = singleUnit && singleUnit.lessons && singleUnit.lessons.length
      ? '<div class="ctrl-group">' +
          '<label class="ctrl-label">차시 범위 선택</label>' +
          '<select class="ctrl-select" id="st-lesson-sel">' +
            '<option value="all"' + (studioState.lessonId === 'all' ? ' selected' : '') + '>📚 단원 전체 차시 골고루</option>' +
            singleUnit.lessons.map(function (l) {
              return '<option value="' + l.id + '"' + (studioState.lessonId === l.id ? ' selected' : '') + '>' + l.order + '차시. ' + esc(l.title) + '</option>';
            }).join('') +
          '</select>' +
        '</div>'
      : '';

    const presetChipsHTML = MathBank.curriculum.PRESETS.map(function (p) {
      const isMatch = p.counts[1] === studioState.counts[1] &&
        p.counts[2] === studioState.counts[2] &&
        p.counts[3] === studioState.counts[3] &&
        p.counts[4] === studioState.counts[4] &&
        p.layout === studioState.layout;
      return '<button class="preset-chip' + (isMatch ? ' active' : '') + '" data-st-preset="' + p.id + '" title="' + esc(p.desc) + '">' + p.emoji + ' ' + esc(p.name) + '</button>';
    }).join('');

    const steppersHTML = MathBank.curriculum.LEVELS.map(function (lvl) {
      const val = Number(studioState.counts[lvl.id] || 0);
      return (
        '<div class="stepper-row" style="--l-main:' + lvl.color + ';--l-soft:' + lvl.soft + ';--l-dark:' + lvl.dark + ';">' +
          '<div class="sr-info">' +
            '<span class="sr-badge">' + esc(lvl.badge) + '</span>' +
            '<span class="sr-desc">' + esc(lvl.desc) + '</span>' +
          '</div>' +
          '<div class="sr-ctrl">' +
            '<button class="step-btn" data-step="' + lvl.id + '" data-delta="-5" title="-5">-5</button>' +
            '<button class="step-btn" data-step="' + lvl.id + '" data-delta="-1" title="-1">−</button>' +
            '<input type="number" class="step-input" min="0" max="30" data-step-input="' + lvl.id + '" value="' + val + '"/>' +
            '<button class="step-btn" data-step="' + lvl.id + '" data-delta="1" title="+1">+</button>' +
            '<button class="step-btn" data-step="' + lvl.id + '" data-delta="5" title="+5">+5</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    const previewHTML = rounds.length
      ? MathBank.pdfSheet.renderBatchHTML(rounds, st.profile, {
          includeConcept: studioState.includeConcept,
          includeAnswers: studioState.includeAnswers,
          explainMode: studioState.explainMode,
          showLevelBadge: studioState.showLevelBadge
        })
      : '<div class="empty-preview">왼쪽에서 난이도별 문항 수를 1개 이상 선택해 주세요!</div>';

    // 미리보기 쪽수 계산
    const sheetCountMatch = previewHTML.match(/class="a4-sheet /g);
    const totalSheets = sheetCountMatch ? sheetCountMatch.length : 0;

    appRoot.innerHTML =
      '<div class="page-shell studio-shell">' +
        renderTopBar(false) +
        '<div class="studio-layout">' +
          '<aside class="studio-sidebar">' +
            '<div class="sb-header">' +
              '<h1>🎛️ 문제은행 · PDF 출제실</h1>' +
              '<p>원하는 난이도·문항 수를 자유롭게 섞어 인앱으로 풀거나 A4 컬러 학습지로 뽑으세요.</p>' +
            '</div>' +

            '<div class="ctrl-group">' +
              '<label class="ctrl-label">1. 단원 선택 <small>(복수 선택 시 누적 종합)</small></label>' +
              '<div class="chip-wrap">' + unitTogglesHTML + '</div>' +
            '</div>' +

            lessonSelectHTML +

            '<div class="ctrl-group">' +
              '<label class="ctrl-label">2. 원클릭 추천 프리셋</label>' +
              '<div class="preset-chip-grid">' + presetChipsHTML + '</div>' +
            '</div>' +

            '<div class="ctrl-group">' +
              '<div class="ctrl-label-row">' +
                '<label class="ctrl-label">3. 난이도별 문항 수 자유 설정</label>' +
                '<span class="total-q-pill' + (totalQ === 0 ? ' zero' : '') + '">총 ' + totalQ + '문항</span>' +
              '</div>' +
              '<div class="stepper-list">' + steppersHTML + '</div>' +
              '<div class="quick-fill-row">' +
                '<button class="mini-link-btn" data-only-lvl="1">기본만 20</button>' +
                '<button class="mini-link-btn" data-only-lvl="2">유형만 20</button>' +
                '<button class="mini-link-btn" data-only-lvl="3">응용만 20</button>' +
                '<button class="mini-link-btn" data-only-lvl="4">★심화만 20</button>' +
                '<button class="mini-link-btn" id="btn-clear-counts">모두 0</button>' +
              '</div>' +
            '</div>' +

            '<div class="ctrl-group">' +
              '<label class="ctrl-label">4. A4 컬러 PDF 조판 설정</label>' +
              '<div class="layout-toggle-row">' +
                '<button class="seg-btn' + (studioState.layout === 'workbook' ? ' active' : '') + '" data-layout="workbook">📘 시중 문제집형</button>' +
                '<button class="seg-btn' + (studioState.layout === 'drill' ? ' active' : '') + '" data-layout="drill">⚡ 연산 1쪽 드릴</button>' +
              '</div>' +
              '<div class="opt-row">' +
                '<span>연속 회차 생성</span>' +
                '<select class="ctrl-select sm" id="st-rounds">' +
                  [1, 2, 3, 4, 5, 6, 7].map(function (n) {
                    return '<option value="' + n + '"' + (studioState.roundsCount === n ? ' selected' : '') + '>' + n + '회차' + (n > 1 ? ' 일괄' : '') + '</option>';
                  }).join('') +
                '</select>' +
              '</div>' +
              '<label class="chk-row"><input type="checkbox" id="chk-concept"' + (studioState.includeConcept ? ' checked' : '') + '/> 1쪽 상단 [핵심 개념 + 예시] 박스 포함</label>' +
              '<label class="chk-row"><input type="checkbox" id="chk-lvlbadge"' + (studioState.showLevelBadge ? ' checked' : '') + '/> 문항별 난이도 배지(기본/유형/★심화) 표시</label>' +
              '<label class="chk-row"><input type="checkbox" id="chk-answers"' + (studioState.includeAnswers ? ' checked' : '') + '/> 마지막 장 [정답 및 엄마표 해설지] 포함</label>' +
              (studioState.includeAnswers
                ? '<div class="opt-row sub"><span>해설 범위</span>' +
                    '<select class="ctrl-select sm" id="st-explain">' +
                      '<option value="hard"' + (studioState.explainMode === 'hard' ? ' selected' : '') + '>응용·심화 집중 해설</option>' +
                      '<option value="all"' + (studioState.explainMode === 'all' ? ' selected' : '') + '>전체 문항 해설</option>' +
                    '</select>' +
                  '</div>'
                : '') +
            '</div>' +

            '<div class="studio-seed-bar">' +
              '<span>회차 코드: <b>' + esc(studioState.seed) + '</b></span>' +
              '<button class="btn btn-soft btn-sm" id="btn-reroll">🎲 새 숫자로 다시 뽑기</button>' +
            '</div>' +

            '<div class="studio-cta-stack">' +
              '<button class="btn btn-primary btn-lg btn-block" id="btn-print-pdf" ' + (totalQ === 0 ? 'disabled' : '') + '>🖨️ A4 컬러 PDF 저장 / 인쇄 (' + totalSheets + '쪽)</button>' +
              '<button class="btn btn-success btn-lg btn-block" id="btn-play-inapp" ' + (totalQ === 0 ? 'disabled' : '') + '>📱 이 문제 그대로 인앱에서 풀기</button>' +
            '</div>' +
          '</aside>' +

          '<section class="studio-preview-pane">' +
            '<div class="preview-toolbar">' +
              '<div class="ptb-left"><b>📄 A4 컬러 학습지 실시간 미리보기</b> · 총 <b>' + totalSheets + '쪽</b> (문제 + 정답·해설)</div>' +
              '<div class="ptb-right">※ 인쇄 대화상자에서 <b>[PDF로 저장]</b> + <b>[배경 그래픽 켜기]</b> 권장</div>' +
            '</div>' +
            '<div class="preview-paper-stream" id="preview-stream">' + previewHTML + '</div>' +
          '</section>' +
        '</div>' +
      '</div>';

    bindTopBar();

    // Unit toggles
    appRoot.querySelectorAll('[data-toggle-unit]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        const uid = btn.getAttribute('data-toggle-unit');
        const idx = studioState.unitIds.indexOf(uid);
        if (idx >= 0) {
          if (studioState.unitIds.length > 1) studioState.unitIds.splice(idx, 1);
        } else {
          studioState.unitIds.push(uid);
        }
        studioState.lessonId = 'all';
        renderStudio();
      });
    });

    const lSel = document.getElementById('st-lesson-sel');
    if (lSel) {
      lSel.addEventListener('change', function () {
        studioState.lessonId = lSel.value;
        renderStudio();
      });
    }

    // Presets
    appRoot.querySelectorAll('[data-st-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        const pid = btn.getAttribute('data-st-preset');
        const p = MathBank.curriculum.PRESETS.find(function (x) { return x.id === pid; });
        if (p) {
          studioState.counts = Object.assign({}, p.counts);
          studioState.layout = p.layout;
          studioState.includeConcept = p.includeConcept;
          renderStudio();
        }
      });
    });

    // Steppers
    appRoot.querySelectorAll('[data-step]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playPop();
        const lvl = Number(btn.getAttribute('data-step'));
        const delta = Number(btn.getAttribute('data-delta'));
        studioState.counts[lvl] = Math.max(0, Math.min(30, (Number(studioState.counts[lvl]) || 0) + delta));
        renderStudio();
      });
    });
    appRoot.querySelectorAll('[data-step-input]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        const lvl = Number(inp.getAttribute('data-step-input'));
        studioState.counts[lvl] = Math.max(0, Math.min(30, Math.floor(Number(inp.value) || 0)));
        renderStudio();
      });
    });

    appRoot.querySelectorAll('[data-only-lvl]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        const lvl = Number(btn.getAttribute('data-only-lvl'));
        studioState.counts = { 1: 0, 2: 0, 3: 0, 4: 0 };
        studioState.counts[lvl] = 20;
        studioState.layout = 'workbook';
        renderStudio();
      });
    });

    document.getElementById('btn-clear-counts').addEventListener('click', function () {
      MathBank.sound.playTap();
      studioState.counts = { 1: 0, 2: 0, 3: 0, 4: 0 };
      renderStudio();
    });

    appRoot.querySelectorAll('[data-layout]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        studioState.layout = btn.getAttribute('data-layout');
        renderStudio();
      });
    });

    document.getElementById('st-rounds').addEventListener('change', function (e) {
      studioState.roundsCount = Number(e.target.value) || 1;
      renderStudio();
    });
    document.getElementById('chk-concept').addEventListener('change', function (e) {
      studioState.includeConcept = e.target.checked;
      renderStudio();
    });
    document.getElementById('chk-lvlbadge').addEventListener('change', function (e) {
      studioState.showLevelBadge = e.target.checked;
      renderStudio();
    });
    document.getElementById('chk-answers').addEventListener('change', function (e) {
      studioState.includeAnswers = e.target.checked;
      renderStudio();
    });
    const expSel = document.getElementById('st-explain');
    if (expSel) {
      expSel.addEventListener('change', function (e) {
        studioState.explainMode = e.target.value;
        renderStudio();
      });
    }

    document.getElementById('btn-reroll').addEventListener('click', function () {
      MathBank.sound.playPop();
      studioState.seed = MathBank.prng.makeCode('MB22');
      renderStudio();
    });

    document.getElementById('btn-print-pdf').addEventListener('click', function () {
      if (!rounds.length) return;
      MathBank.sound.playTap();
      MathBank.state.addRecentRound({
        title: rounds[0].title,
        seed: studioState.seed,
        unitIds: studioState.unitIds.slice(),
        counts: Object.assign({}, studioState.counts)
      });
      MathBank.pdfSheet.triggerPrint(rounds, st.profile, {
        includeConcept: studioState.includeConcept,
        includeAnswers: studioState.includeAnswers,
        explainMode: studioState.explainMode,
        showLevelBadge: studioState.showLevelBadge
      });
    });

    document.getElementById('btn-play-inapp').addEventListener('click', function () {
      if (!rounds.length) return;
      MathBank.sound.playTap();
      startQuiz({
        roundSet: rounds[0],
        mode: 'bank',
        doneLabel: '출제실로 돌아가기 ➜',
        onComplete: function () { goStudio(); },
        onExit: function () { goStudio(); },
        onOpenPDF: function () { goStudio(); }
      });
    });
  }

  /* ===================== 5. 인앱 풀이 화면 ===================== */
  function renderQuiz() {
    appRoot.innerHTML = '<div class="page-shell quiz-page">' + renderTopBar(false) + '<main class="quiz-main" id="quiz-mount"></main></div>';
    bindTopBar();
    const mountEl = document.getElementById('quiz-mount');
    MathBank.quizUI.mount(mountEl, activeQuizOpts);
  }

  /* ===================== 6. 오답 클리닉 (인앱 복습 + 오답 변형 PDF) ===================== */
  function renderWrong() {
    const st = MathBank.state.get();
    const list = st.wrongNotes || [];

    const cardsHTML = list.length
      ? list.map(function (w) {
          const u = MathBank.curriculum.getUnit(w.unitId);
          const lvl = MathBank.curriculum.getLevel(w.level);
          return (
            '<div class="wn-card">' +
              '<div class="wn-meta">' +
                '<span class="lvl-pill" style="background:' + lvl.soft + ';color:' + lvl.dark + ';border-color:' + lvl.color + ';">' + lvl.badge + '</span>' +
                '<span class="q-unit-pill" style="background:' + u.theme.soft + ';color:' + u.theme.dark + ';">' + esc(u.shortTitle) + '</span>' +
                '<button class="wn-del" data-del-wn="' + esc(w.id) + '" title="오답에서 제거">✕</button>' +
              '</div>' +
              '<div class="wn-prompt">' + w.prompt + '</div>' +
              '<div class="wn-ans">정답: <b>' + esc(w.answer) + esc(w.answerUnit || '') + '</b> · ' + (w.explanation || '') + '</div>' +
            '</div>'
          );
        }).join('')
      : '<div class="empty-card big"><div class="ec-ico">🎉</div><h3>지금은 틀린 문제가 하나도 없어요!</h3><p>인앱에서 문제를 풀다 틀리면 이곳에 자동으로 모여요. 모인 오답들은 숫자를 바꿔 새 복습지 PDF로 출력할 수 있어요!</p></div>';

    appRoot.innerHTML =
      '<div class="page-shell">' +
        renderTopBar(false) +
        '<main class="page-main narrow">' +
          '<div class="unit-hero-banner wrong-banner">' +
            '<div class="uhb-left">' +
              '<span class="uhb-emoji">📝</span>' +
              '<div>' +
                '<div class="uhb-sub">약점 집중 공략 · 숫자 변형 유사문제 자동 생성</div>' +
                '<h1>오답 클리닉 (' + list.length + '문항)</h1>' +
              '</div>' +
            '</div>' +
            '<div class="wn-hero-btns">' +
              '<button class="btn btn-success" id="wn-play-orig" ' + (!list.length ? 'disabled' : '') + '>📱 오답 다시 풀기</button>' +
              '<button class="btn btn-gold" id="wn-print-var" ' + (!list.length ? 'disabled' : '') + '>🖨️ 오답 변형 20문항 PDF</button>' +
            '</div>' +
          '</div>' +
          '<div class="wn-list">' + cardsHTML + '</div>' +
        '</main>' +
      '</div>';

    bindTopBar();

    appRoot.querySelectorAll('[data-del-wn]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        MathBank.state.removeWrongNote(btn.getAttribute('data-del-wn'));
        renderWrong();
      });
    });

    const playOrig = document.getElementById('wn-play-orig');
    if (playOrig) {
      playOrig.addEventListener('click', function () {
        if (!list.length) return;
        MathBank.sound.playTap();
        const qs = list.map(function (w, i) {
          const q = Object.assign({}, w.question);
          q.num = i + 1;
          q.originWrongKey = w.id;
          return q;
        });
        startQuiz({
          roundSet: {
            seed: 'WRONG-RETRY',
            roundNo: 1,
            title: '오답 노트 다시 풀기',
            subtitle: '틀렸던 ' + qs.length + '문항 정복!',
            unitIds: ['2-2-u1'],
            questions: qs
          },
          mode: 'wrong',
          doneLabel: '오답 클리닉으로 돌아가기 ➜',
          onComplete: function () { goWrong(); },
          onExit: function () { goWrong(); }
        });
      });
    }

    const printVar = document.getElementById('wn-print-var');
    if (printVar) {
      printVar.addEventListener('click', function () {
        if (!list.length) return;
        MathBank.sound.playTap();
        const reviewSet = MathBank.engine.buildWrongNoteReviewSet(list, 20);
        MathBank.pdfSheet.triggerPrint([reviewSet], st.profile, {
          includeConcept: false,
          includeAnswers: true,
          explainMode: 'all',
          showLevelBadge: true
        });
      });
    }
  }

  /* ===================== 7. 설정 & TTS 모달 ===================== */
  function openSettingsModal() {
    const existing = document.getElementById('settings-modal');
    if (existing) existing.remove();

    const st = MathBank.state.get();
    const liveCfg = MathBank.speech.getLiveConfig();
    const avatars = ['🦁', '🐰', '🐼', '🦊', '🐧', '🦖', '🦄', '🐱'];

    const modal = document.createElement('div');
    modal.id = 'settings-modal';
    modal.className = 'modal-backdrop';
    modal.innerHTML =
      '<div class="modal-card">' +
        '<div class="modal-head"><h2>⚙️ 학습자 정보 & 음성(TTS) 설정</h2><button class="icon-btn" id="m-close">✕</button></div>' +
        '<div class="modal-body">' +
          '<div class="m-section">' +
            '<h3>👤 학습자 정보 (PDF 상단 헤더에 자동 표시)</h3>' +
            '<div class="m-grid2">' +
              '<label><span>이름</span><input type="text" id="m-name" value="' + esc(st.profile.name) + '"/></label>' +
              '<label><span>소속 / 학년</span><input type="text" id="m-school" value="' + esc(st.profile.school) + '"/></label>' +
            '</div>' +
            '<div class="avatar-row">' +
              avatars.map(function (av) {
                return '<button class="av-btn' + (st.profile.avatar === av ? ' active' : '') + '" data-av="' + av + '">' + av + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +

          '<div class="m-section">' +
            '<h3>🔊 문제 읽어주기 (TTS) 엔진</h3>' +
            '<p class="m-note">' +
              (liveCfg.sharedKey
                ? '✅ 같은 도메인(개념탐험 2-1 / 영어 앱)의 Gemini API 키를 자동으로 연동했어요!'
                : 'API 키가 없어도 브라우저 기본 한국어 음성으로 바로 읽어 줍니다. 더 자연스러운 선생님 음성을 원하시면 Gemini API 키를 입력하세요.') +
            '</p>' +
            '<div class="m-grid2">' +
              '<label><span>음성 엔진</span>' +
                '<select id="m-tts-engine">' +
                  '<option value="auto"' + (liveCfg.engine === 'auto' ? ' selected' : '') + '>자동 (Gemini Live → 기기 폴백)</option>' +
                  '<option value="device"' + (liveCfg.engine === 'device' ? ' selected' : '') + '>기기 기본 음성만 사용</option>' +
                '</select>' +
              '</label>' +
              '<label><span>선생님 목소리</span>' +
                '<select id="m-tts-voice">' +
                  '<option value="Aoede"' + (liveCfg.voice === 'Aoede' ? ' selected' : '') + '>👩 여자 선생님 (Aoede)</option>' +
                  '<option value="Puck"' + (liveCfg.voice === 'Puck' ? ' selected' : '') + '>👨 남자 선생님 (Puck)</option>' +
                '</select>' +
              '</label>' +
            '</div>' +
            '<label class="m-full"><span>Gemini API 키 (선택 · 브라우저 로컬 저장)</span>' +
              '<input type="password" id="m-apikey" placeholder="' + (liveCfg.sharedKey ? '공유 키 자동 사용 중 (별도 입력 시 덮어씀)' : 'AIza...') + '" value="' + esc(liveCfg.apiKey) + '"/>' +
            '</label>' +
            '<div class="m-inline-btns">' +
              '<button class="btn btn-soft btn-sm" id="m-test-tts">🔊 음성 테스트 듣기</button>' +
              '<button class="btn btn-soft btn-sm" id="m-export-json">💾 학습기록 백업(.json)</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="modal-foot">' +
          '<button class="btn btn-primary btn-block" id="m-save">✓ 저장하기</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(modal);

    let chosenAvatar = st.profile.avatar;
    modal.querySelectorAll('[data-av]').forEach(function (b) {
      b.addEventListener('click', function () {
        chosenAvatar = b.getAttribute('data-av');
        modal.querySelectorAll('[data-av]').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
      });
    });

    function closeModal() { modal.remove(); }
    modal.querySelector('#m-close').addEventListener('click', closeModal);
    modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });

    modal.querySelector('#m-test-tts').addEventListener('click', function () {
      MathBank.speech.setLiveConfig({
        apiKey: modal.querySelector('#m-apikey').value.trim(),
        voice: modal.querySelector('#m-tts-voice').value,
        engine: modal.querySelector('#m-tts-engine').value
      });
      MathBank.speech.speak('안녕하세요! 초등학교 2학년 수학 문제은행이에요. 오늘도 즐겁게 풀어 볼까요?', true);
    });

    modal.querySelector('#m-export-json').addEventListener('click', function () {
      const blob = new Blob([MathBank.state.exportJSON()], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'mathbank2_backup_' + new Date().toISOString().slice(0, 10) + '.json';
      a.click();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    });

    modal.querySelector('#m-save').addEventListener('click', function () {
      MathBank.sound.playCorrect();
      MathBank.state.updateProfile({
        name: modal.querySelector('#m-name').value.trim() || '이시율',
        school: modal.querySelector('#m-school').value.trim() || '초등 2학년',
        avatar: chosenAvatar
      });
      MathBank.speech.setLiveConfig({
        apiKey: modal.querySelector('#m-apikey').value.trim(),
        voice: modal.querySelector('#m-tts-voice').value,
        engine: modal.querySelector('#m-tts-engine').value
      });
      closeModal();
      render();
    });
  }

  /* ===================== 네비게이션 ===================== */
  function openStudioFor(unitIds, presetId) {
    studioState.unitIds = unitIds.slice();
    studioState.lessonId = 'all';
    const p = MathBank.curriculum.PRESETS.find(function (x) { return x.id === presetId; }) || MathBank.curriculum.PRESETS[0];
    studioState.counts = Object.assign({}, p.counts);
    studioState.layout = p.layout;
    studioState.includeConcept = p.includeConcept;
    studioState.roundsCount = 1;
    studioState.seed = MathBank.prng.makeCode('MB22');
    goStudio();
  }

  function goHome() { currentView = 'home'; render(); }
  function goUnit(uid) { activeUnitId = uid; currentView = 'unit'; render(); }
  function goLesson(uid, lid) { activeUnitId = uid; activeLessonId = lid; currentView = 'lesson'; render(); }
  function goStudio() { currentView = 'studio'; render(); }
  function goWrong() { currentView = 'wrong'; render(); }
  function startQuiz(opts) { activeQuizOpts = opts; currentView = 'quiz'; render(); }

  function render() {
    global.scrollTo(0, 0);
    if (currentView === 'home') renderHome();
    else if (currentView === 'unit') renderUnit();
    else if (currentView === 'lesson') renderLesson();
    else if (currentView === 'studio') renderStudio();
    else if (currentView === 'quiz') renderQuiz();
    else if (currentView === 'wrong') renderWrong();
  }

  MathBank.app = {
    init: function () { render(); },
    goHome: goHome,
    goUnit: goUnit,
    goStudio: goStudio
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', render);
  } else {
    render();
  }
})(window);
