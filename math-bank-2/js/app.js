/* =========================================================
   js/app.js · 초등 2학년 수학 — 초단순 3탭 구조
   1) 📘 단원 학습   (아이 중심: 차시별 개념 + 문제 풀기)
   2) ⚡ 연산 드릴   (순수 계산식 20문항만: 곱셈구구 + 2-1 덧셈·뺄셈)
   3) 🖨️ 학습지 만들기 (부모님 중심: 단원·난이도별 문항 수 자유 설정 → A4 컬러 PDF/인앱)
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

  const appRoot = document.getElementById('app-root');

  // Top-level navigation: 'learn' | 'drill' | 'sheet' | 'unit' | 'lesson' | 'quiz' | 'wrong'
  let currentView = 'learn';
  let activeSemester = '2-2';
  let activeUnitId = '2-2-u1';
  let activeLessonId = '';
  let activeQuizOpts = null;

  // 차시별 웹앱 풀이 상태: 'mission'(오늘미션) | 'challenge'(도전문제) | 'levels'(단계별 풀기) | 'wrong'(오답노트)
  let lessonBankState = {
    mode: 'mission',
    stepLevel: 1,
    stepCount: 5,
    autoRead: false,
    lastFps: {}
  };

  // Tab 2: 1·2·3학년 세분화 순수 연산 드릴 상태
  let drillState = {
    activeGrade: 2,
    topicIds: ['g2-mul-2', 'g2-mul-3', 'g2-mul-4', 'g2-mul-5'],
    count: 10,
    styleMode: 'mix', // 'mix' | 'horiz' | 'vert'
    roundsCount: 1,
    includeAnswers: true,
    seed: MathBank.prng.makeCode('DR')
  };

  // Tab 3: 학습지 만들기 상태 (시중 문제집형 전용)
  let sheetState = {
    semester: '2-2',
    unitIds: ['2-2-u1'],
    lessonId: 'all',
    counts: { 1: 6, 2: 8, 3: 4, 4: 2 },
    includeConcept: true,
    includeAnswers: true,
    roundsCount: 1,
    seed: MathBank.prng.makeCode('WB')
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

  /* 공용 맞춤 출제 설정 모달 (단원 문제 풀기 · 오늘미션 · 도전문제) */
  function openCountsConfigModal(opts) {
    const existing = document.getElementById('counts-config-modal');
    if (existing) existing.remove();

    const draft = Object.assign({ 1: 0, 2: 0, 3: 0, 4: 0 }, opts.counts || {});
    const remembered = { 1: draft[1] || 3, 2: draft[2] || 3, 3: draft[3] || 2, 4: draft[4] || 2 };
    const presets = opts.presets || [];
    const LEVEL_INFO = [
      { id: 1, icon: '🌱', name: '개념문제', desc: '교과서 기본', color: '#10B981', soft: '#ECFDF5', dark: '#047857' },
      { id: 2, icon: '📘', name: '유형문제', desc: '익힘책 핵심', color: '#3B82F6', soft: '#EFF6FF', dark: '#1D4ED8' },
      { id: 3, icon: '🔥', name: '응용문제', desc: '2단계 문장제', color: '#F59E0B', soft: '#FEF3C7', dark: '#B45309' },
      { id: 4, icon: '🏆', name: '★심화문제', desc: '사고력 도전', color: '#EC4899', soft: '#FDF2F8', dark: '#BE185D' }
    ];

    const modal = document.createElement('div');
    modal.id = 'counts-config-modal';
    modal.className = 'modal-backdrop';

    function renderModalBody() {
      const total = sumCounts(draft);
      const presetsHTML = presets.length
        ? '<div class="cm-presets">' +
            presets.map(function (p, i) {
              const active = p.counts[1] === draft[1] && p.counts[2] === draft[2] && p.counts[3] === draft[3] && p.counts[4] === draft[4];
              return '<button class="simple-chip sm' + (active ? ' active' : '') + '" data-cm-preset="' + i + '">' + esc(p.label) + '</button>';
            }).join('') +
          '</div>'
        : '';

      const rowsHTML = LEVEL_INFO.map(function (lv) {
        const val = Number(draft[lv.id] || 0);
        const on = val > 0;
        return (
          '<div class="cm-lvl-row' + (on ? ' on' : '') + '" style="--l-main:' + lv.color + ';--l-soft:' + lv.soft + ';--l-dark:' + lv.dark + ';">' +
            '<label class="cm-lvl-check">' +
              '<input type="checkbox" data-cm-chk="' + lv.id + '"' + (on ? ' checked' : '') + '/>' +
              '<span class="cm-lvl-ico">' + lv.icon + '</span>' +
              '<span><b>' + lv.name + '</b><small>' + lv.desc + '</small></span>' +
            '</label>' +
            '<div class="cs-step-btns">' +
              '<button class="s-btn" data-cm-step="' + lv.id + '" data-cm-d="-1">−</button>' +
              '<input type="number" min="0" max="30" class="s-inp" data-cm-inp="' + lv.id + '" value="' + val + '"/>' +
              '<button class="s-btn" data-cm-step="' + lv.id + '" data-cm-d="1">+</button>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      modal.innerHTML =
        '<div class="modal-card">' +
          '<div class="modal-head">' +
            '<h2>' + esc(opts.title || '문제 설정') + '</h2>' +
            '<span class="total-badge' + (total === 0 ? ' zero' : '') + '">총 ' + total + '문제</span>' +
            '<button class="icon-btn" id="cm-close">✕</button>' +
          '</div>' +
          '<div class="modal-body">' +
            (opts.subtitle ? '<p class="m-note">' + esc(opts.subtitle) + '</p>' : '') +
            presetsHTML +
            '<div class="cm-lvl-list">' + rowsHTML + '</div>' +
          '</div>' +
          '<div class="modal-foot cm-foot">' +
            (opts.onPDF ? '<button class="btn btn-gold" id="cm-pdf" ' + (total === 0 ? 'disabled' : '') + '>🖨️ PDF</button>' : '') +
            '<button class="btn btn-primary cm-apply" id="cm-apply" ' + (total === 0 ? 'disabled' : '') + '>' + esc(opts.applyLabel || '✓ 저장하고 풀기') + '</button>' +
          '</div>' +
        '</div>';

      modal.querySelector('#cm-close').addEventListener('click', function () { modal.remove(); });
      modal.querySelectorAll('[data-cm-preset]').forEach(function (b) {
        b.addEventListener('click', function () {
          MathBank.sound.playTap();
          const p = presets[Number(b.getAttribute('data-cm-preset'))];
          if (p) {
            [1, 2, 3, 4].forEach(function (k) {
              draft[k] = p.counts[k] || 0;
              if (draft[k] > 0) remembered[k] = draft[k];
            });
            renderModalBody();
          }
        });
      });
      modal.querySelectorAll('[data-cm-chk]').forEach(function (chk) {
        chk.addEventListener('change', function () {
          MathBank.sound.playPop();
          const k = Number(chk.getAttribute('data-cm-chk'));
          if (chk.checked) {
            draft[k] = Math.max(1, remembered[k] || 2);
          } else {
            if (draft[k] > 0) remembered[k] = draft[k];
            draft[k] = 0;
          }
          renderModalBody();
        });
      });
      modal.querySelectorAll('[data-cm-step]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          MathBank.sound.playPop();
          const k = Number(btn.getAttribute('data-cm-step'));
          const d = Number(btn.getAttribute('data-cm-d'));
          draft[k] = Math.max(0, Math.min(30, (Number(draft[k]) || 0) + d));
          if (draft[k] > 0) remembered[k] = draft[k];
          renderModalBody();
        });
      });
      modal.querySelectorAll('[data-cm-inp]').forEach(function (inp) {
        inp.addEventListener('change', function () {
          const k = Number(inp.getAttribute('data-cm-inp'));
          draft[k] = Math.max(0, Math.min(30, Math.floor(Number(inp.value) || 0)));
          if (draft[k] > 0) remembered[k] = draft[k];
          renderModalBody();
        });
      });
      const pdfBtn = modal.querySelector('#cm-pdf');
      if (pdfBtn && opts.onPDF) {
        pdfBtn.addEventListener('click', function () {
          if (sumCounts(draft) <= 0) return;
          MathBank.sound.playTap();
          modal.remove();
          opts.onPDF(Object.assign({}, draft));
        });
      }
      modal.querySelector('#cm-apply').addEventListener('click', function () {
        if (sumCounts(draft) <= 0) return;
        MathBank.sound.playCorrect();
        modal.remove();
        if (opts.onApply) opts.onApply(Object.assign({}, draft));
      });
    }

    modal.addEventListener('click', function (e) { if (e.target === modal) modal.remove(); });
    document.body.appendChild(modal);
    renderModalBody();
  }

  function activeTabKey() {
    if (currentView === 'drill') return 'drill';
    if (currentView === 'sheet') return 'sheet';
    if (currentView === 'wrong') return 'wrong';
    return 'learn';
  }

  /* ===================== 공용 3탭 상단 네비게이션 ===================== */
  function renderTopNav() {
    const st = MathBank.state.get();
    const tab = activeTabKey();
    const wrongCnt = st.wrongNotes.length;

    return (
      '<header class="app-nav">' +
        '<div class="nav-inner">' +
          '<button class="user-pill" id="btn-open-profile" title="이름·학교·음성 설정">' +
            '<span class="user-avatar">' + esc(st.profile.avatar) + '</span>' +
            '<span class="user-name">' + esc(st.profile.name) + '</span>' +
            '<span class="user-gear">⚙️</span>' +
          '</button>' +

          '<nav class="main-tabs" aria-label="주요 메뉴">' +
            '<button class="main-tab' + (tab === 'learn' ? ' active' : '') + '" id="tab-learn">📘 단원 학습</button>' +
            '<button class="main-tab' + (tab === 'drill' ? ' active' : '') + '" id="tab-drill">⚡ 연산 드릴</button>' +
            '<button class="main-tab' + (tab === 'sheet' ? ' active' : '') + '" id="tab-sheet">🖨️ 학습지 만들기</button>' +
          '</nav>' +

          '<div class="nav-right">' +
            '<span class="stat-pill" id="nav-star-pill" title="모은 별">⭐ ' + st.stars + '</span>' +
            '<button class="wrong-pill' + (tab === 'wrong' ? ' active' : '') + (wrongCnt > 0 ? ' has-items' : '') + '" id="tab-wrong">📝 오답 ' + wrongCnt + '</button>' +
          '</div>' +
        '</div>' +
      '</header>'
    );
  }

  function bindTopNav() {
    document.getElementById('btn-open-profile').addEventListener('click', function () {
      MathBank.sound.playTap();
      openSettingsModal();
    });
    document.getElementById('tab-learn').addEventListener('click', function () {
      MathBank.speech.stop();
      MathBank.sound.playTap();
      currentView = 'learn';
      render();
    });
    document.getElementById('tab-drill').addEventListener('click', function () {
      MathBank.speech.stop();
      MathBank.sound.playTap();
      currentView = 'drill';
      render();
    });
    document.getElementById('tab-sheet').addEventListener('click', function () {
      MathBank.speech.stop();
      MathBank.sound.playTap();
      currentView = 'sheet';
      render();
    });
    document.getElementById('tab-wrong').addEventListener('click', function () {
      MathBank.speech.stop();
      MathBank.sound.playTap();
      currentView = 'wrong';
      render();
    });
  }

  /* ===================== TAB 1. 📘 단원 학습 (초단순 홈) ===================== */
  function renderLearnHome() {
    const st = MathBank.state.get();
    const units = MathBank.curriculum.getUnitsBySemester(activeSemester);

    const cardsHTML = units.map(function (u) {
      const done = (u.lessons || []).filter(function (l) {
        return st.lessonProgress[l.id] && st.lessonProgress[l.id].completed;
      }).length;
      const total = (u.lessons || []).length;
      const pct = total ? Math.round((done / total) * 100) : 0;

      if (!u.ready) {
        return (
          '<div class="simple-unit-card locked">' +
            '<div class="suc-emoji">' + u.emoji + '</div>' +
            '<div class="suc-title">' + esc(u.shortTitle) + '</div>' +
            '<div class="suc-soon">준비 중</div>' +
          '</div>'
        );
      }

      return (
        '<button class="simple-unit-card ready" data-open-unit="' + u.id + '" style="--u-main:' + u.theme.main + ';--u-dark:' + u.theme.dark + ';--u-soft:' + u.theme.soft + ';--u-border:' + u.theme.border + ';">' +
          '<div class="suc-head">' +
            '<span class="suc-emoji">' + u.emoji + '</span>' +
            '<div class="suc-titles">' +
              '<div class="suc-title">' + esc(u.shortTitle) + '</div>' +
              '<div class="suc-sub">' + esc(u.summary) + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="suc-foot">' +
            '<div class="suc-prog">' +
              '<div class="suc-bar"><span style="width:' + pct + '%"></span></div>' +
              '<span class="suc-pct">' + done + ' / ' + total + ' 차시</span>' +
            '</div>' +
            '<span class="suc-go">시작하기 ➜</span>' +
          '</div>' +
        '</button>'
      );
    }).join('');

    appRoot.innerHTML =
      '<div class="amber-world">' +
        renderTopNav() +
        '<main class="simple-main">' +
          '<div class="learn-bar">' +
            '<h1>어느 단원을 공부할까요?</h1>' +
            '<div class="sem-switch">' +
              '<button class="sem-btn' + (activeSemester === '2-2' ? ' active' : '') + '" data-sem="2-2">2학년 2학기</button>' +
              '<button class="sem-btn' + (activeSemester === '2-1' ? ' active' : '') + '" data-sem="2-1">2학년 1학기</button>' +
            '</div>' +
          '</div>' +
          '<div class="simple-unit-grid">' + cardsHTML + '</div>' +
        '</main>' +
      '</div>';

    bindTopNav();

    appRoot.querySelectorAll('[data-sem]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        activeSemester = btn.getAttribute('data-sem');
        renderLearnHome();
      });
    });

    appRoot.querySelectorAll('[data-open-unit]').forEach(function (card) {
      card.addEventListener('click', function () {
        MathBank.sound.playTap();
        activeUnitId = card.getAttribute('data-open-unit');
        currentView = 'unit';
        render();
      });
    });
  }

  /* ===================== 단원 내부: 차시 목록 ===================== */
  function renderUnit() {
    const u = MathBank.curriculum.getUnit(activeUnitId);
    const st = MathBank.state.get();

    const lessonItems = (u.lessons || []).map(function (l) {
      const done = st.lessonProgress[l.id] && st.lessonProgress[l.id].completed;
      return (
        '<button class="clean-lesson-row' + (done ? ' done' : '') + '" data-open-lesson="' + l.id + '">' +
          '<span class="clr-num">' + (done ? '✓' : l.order) + '</span>' +
          '<div class="clr-info">' +
            '<div class="clr-title">' + esc(l.title) + '</div>' +
            '<div class="clr-sub">' + esc(l.summary) + '</div>' +
          '</div>' +
        '</button>'
      );
    }).join('');

    appRoot.innerHTML =
      '<div class="page-shell" style="--u-main:' + u.theme.main + ';--u-dark:' + u.theme.dark + ';--u-soft:' + u.theme.soft + ';--u-border:' + u.theme.border + ';">' +
        renderTopNav() +
        '<main class="simple-main narrow">' +
          '<div class="back-row">' +
            '<button class="btn btn-outline btn-sm" id="btn-back-learn">← 단원 목록</button>' +
          '</div>' +

          '<div class="clean-unit-banner">' +
            '<div class="cub-left">' +
              '<span class="cub-emoji">' + u.emoji + '</span>' +
              '<div>' +
                '<div class="cub-sem">' + esc(u.semesterLabel) + '</div>' +
                '<h1>' + esc(u.shortTitle) + '</h1>' +
              '</div>' +
            '</div>' +
            '<div class="cub-actions">' +
              '<button class="btn btn-primary" id="btn-unit-quiz20">✏️ 단원 문제 풀기</button>' +
              '<button class="btn btn-gold" id="btn-unit-pdf">🖨️ 학습지 PDF</button>' +
            '</div>' +
          '</div>' +

          '<section class="clean-panel">' +
            '<h2 class="clean-panel-title">교과서 순서대로 차시 목록</h2>' +
            '<div class="clean-lesson-list">' + lessonItems + '</div>' +
          '</section>' +
        '</main>' +
      '</div>';

    bindTopNav();

    document.getElementById('btn-back-learn').addEventListener('click', function () {
      MathBank.sound.playTap();
      currentView = 'learn';
      render();
    });

    function launchUnitQuiz(countsObj) {
      const counts = Object.assign({ 1: 6, 2: 8, 3: 4, 4: 2 }, countsObj || {});
      const set = MathBank.engine.buildCustomSet({
        seed: MathBank.prng.makeCode('U'),
        unitIds: [u.id],
        counts: counts,
        layout: 'workbook',
        includeConcept: false
      });
      startQuiz({
        roundSet: set,
        mode: 'bank',
        doneLabel: '단원으로 돌아가기 ➜',
        onStateChange: syncNavStats,
        onReroll: function () { launchUnitQuiz(counts); },
        onComplete: function () { currentView = 'unit'; render(); },
        onExit: function () { currentView = 'unit'; render(); },
        onOpenPDF: function (rs) { openSheetWith(rs); }
      });
    }

    document.getElementById('btn-unit-quiz20').addEventListener('click', function () {
      MathBank.sound.playTap();
      const curCounts = MathBank.state.get().unitQuizCounts;
      openCountsConfigModal({
        title: '✏️ ' + u.shortTitle + ' · 단원 문제 설정',
        subtitle: '원하는 문제 종류(개념·유형·응용·심화)와 문항 수를 자유롭게 조절하세요.',
        counts: curCounts,
        applyLabel: '🚀 바로 풀기',
        presets: [
          { label: '🐣 8문제 (예비초1)', counts: { 1: 4, 2: 3, 3: 1, 4: 0 } },
          { label: '📅 12문제 (데일리)', counts: { 1: 4, 2: 5, 3: 2, 4: 1 } },
          { label: '📘 20문제 (단원평가)', counts: { 1: 6, 2: 8, 3: 4, 4: 2 } }
        ],
        onApply: function (nextCounts) {
          MathBank.state.updateUnitQuizCounts(nextCounts);
          launchUnitQuiz(nextCounts);
        },
        onPDF: function (nextCounts) {
          MathBank.state.updateUnitQuizCounts(nextCounts);
          sheetState.unitIds = [u.id];
          sheetState.lessonId = 'all';
          sheetState.counts = nextCounts;
          sheetState.includeConcept = false;
          sheetState.roundsCount = 1;
          sheetState.seed = MathBank.prng.makeCode('WB');
          currentView = 'sheet';
          render();
        }
      });
    });

    document.getElementById('btn-unit-pdf').addEventListener('click', function () {
      MathBank.sound.playTap();
      sheetState.unitIds = [u.id];
      sheetState.lessonId = 'all';
      sheetState.counts = Object.assign({}, MathBank.state.get().unitQuizCounts);
      sheetState.includeConcept = true;
      sheetState.roundsCount = 1;
      sheetState.seed = MathBank.prng.makeCode('WB');
      currentView = 'sheet';
      render();
    });

    appRoot.querySelectorAll('[data-open-lesson]').forEach(function (row) {
      row.addEventListener('click', function () {
        MathBank.sound.playTap();
        activeLessonId = row.getAttribute('data-open-lesson');
        lessonBankState.mode = 'mission';
        lessonBankState.lastFps = {};
        currentView = 'lesson';
        render();
      });
    });
  }

  /* ===================== 차시별 문제은행 웹앱 풀이 (오늘미션 · 도전문제 · 단계별 풀기 · 오답노트) ===================== */
  function renderLesson() {
    const u = MathBank.curriculum.getUnit(activeUnitId);
    const l = MathBank.curriculum.getLesson(activeUnitId, activeLessonId);
    if (!l) { currentView = 'unit'; render(); return; }

    const STEP_LEVELS = [
      { id: 1, icon: '🌱', label: '개념', main: '#10B981', soft: '#ECFDF5', dark: '#047857' },
      { id: 2, icon: '📘', label: '유형', main: '#3B82F6', soft: '#EFF6FF', dark: '#1D4ED8' },
      { id: 3, icon: '🔥', label: '응용', main: '#F59E0B', soft: '#FEF3C7', dark: '#B45309' },
      { id: 4, icon: '🏆', label: '심화', main: '#EC4899', soft: '#FDF2F8', dark: '#BE185D' }
    ];

    function getScopedWrongNotes() {
      const all = MathBank.state.get().wrongNotes || [];
      const byLesson = all.filter(function (w) { return w.lessonId === l.id; });
      if (byLesson.length > 0) return { list: byLesson, scope: 'lesson' };
      const byUnit = all.filter(function (w) { return w.unitId === u.id; });
      return { list: byUnit, scope: 'unit' };
    }

    function getModeButtonsMeta() {
      const st = MathBank.state.get();
      const wn = getScopedWrongNotes();
      return [
        { id: 'mission', icon: '🎯', label: '오늘미션', shortLabel: '오늘미션', badge: '', main: '#10B981', soft: '#ECFDF5', dark: '#047857' },
        { id: 'challenge', icon: '🔥', label: '도전문제', shortLabel: '도전문제', badge: '', main: '#F59E0B', soft: '#FEF3C7', dark: '#B45309' },
        { id: 'levels', icon: '📚', label: '단계별 풀기', shortLabel: '단계별', badge: '', main: '#3B82F6', soft: '#EFF6FF', dark: '#1D4ED8' },
        { id: 'wrong', icon: '📝', label: '오답노트', shortLabel: '오답노트', badge: wn.list.length ? String(wn.list.length) : '', main: '#F43F5E', soft: '#FFF1F2', dark: '#BE123C' }
      ];
    }

    const modeButtonsHTML = getModeButtonsMeta().map(function (b) {
      const active = lessonBankState.mode === b.id;
      return (
        '<button class="lpb-mode-tab' + (active ? ' active' : '') + '" data-lpb-mode="' + b.id + '" style="--lb-main:' + b.main + ';--lb-soft:' + b.soft + ';--lb-dark:' + b.dark + ';">' +
          '<span class="lpb-mt-ico">' + b.icon + '</span>' +
          '<span class="lpb-mt-full">' + b.label + '</span>' +
          '<span class="lpb-mt-short">' + b.shortLabel + '</span>' +
          '<span class="lpb-mt-badge" data-mode-badge="' + b.id + '"' + (b.badge ? '' : ' style="display:none;"') + '>' + esc(b.badge) + '</span>' +
        '</button>'
      );
    }).join('');

    const stepSubBarHTML =
      '<div class="lpb-step-bar" id="lpb-step-bar">' +
        '<div class="lpb-step-pills">' +
          STEP_LEVELS.map(function (lv) {
            return '<button class="lpb-step-pill' + (lessonBankState.stepLevel === lv.id ? ' active' : '') + '" data-step-lvl="' + lv.id + '" style="--lb-main:' + lv.main + ';--lb-soft:' + lv.soft + ';--lb-dark:' + lv.dark + ';">' + lv.icon + ' ' + lv.label + '</button>';
          }).join('') +
        '</div>' +
        '<div class="lpb-count-seg" role="group" aria-label="문항 수">' +
          [5, 8, 10].map(function (c) {
            return '<button class="lpb-cnt-btn' + (lessonBankState.stepCount === c ? ' active' : '') + '" data-step-cnt="' + c + '">' + c + '문제</button>';
          }).join('') +
        '</div>' +
      '</div>';

    appRoot.innerHTML =
      '<div class="page-shell focus-mode" style="--u-main:' + u.theme.main + ';--u-dark:' + u.theme.dark + ';--u-soft:' + u.theme.soft + ';--u-border:' + u.theme.border + ';">' +
        '<header class="focus-bar">' +
          '<div class="focus-bar-inner">' +
            '<button class="fb-back" id="btn-back-unit" title="' + esc(u.shortTitle) + ' 차시 목록으로" aria-label="뒤로 가기">←</button>' +
            '<div class="fb-title-group">' +
              '<span class="fb-order">' + l.order + '차시</span>' +
              '<h1 class="fb-title">' + esc(l.title) + '</h1>' +
            '</div>' +
            '<div class="fb-tools">' +
              '<button class="fb-tool" id="btn-lesson-config" title="문제 수·난이도 설정"><span>⚙️</span><span class="fb-tool-lbl">설정</span></button>' +
              '<button class="fb-tool is-blue" id="btn-lesson-random" title="새로운 랜덤 문제"><span>🎲</span><span class="fb-tool-lbl">새 문제</span></button>' +
              '<button class="fb-tool is-gold" id="btn-lesson-pdf" title="A4 PDF 학습지"><span>🖨️</span><span class="fb-tool-lbl">PDF</span></button>' +
            '</div>' +
          '</div>' +
        '</header>' +

        '<main class="simple-main lesson-bank-main">' +
          '<div class="lpb-mode-strip" role="tablist" aria-label="학습 모드 선택">' +
            modeButtonsHTML +
          '</div>' +

          stepSubBarHTML +

          '<div id="lesson-quiz-mount" class="lpb-quiz-mount"></div>' +
        '</main>' +
      '</div>';

    function syncLessonChrome() {
      syncNavStats();
      const metas = getModeButtonsMeta();
      metas.forEach(function (m) {
        const bEl = appRoot.querySelector('[data-mode-badge="' + m.id + '"]');
        if (bEl) {
          bEl.textContent = m.badge;
          bEl.style.display = m.badge ? 'inline-flex' : 'none';
        }
      });
      appRoot.querySelectorAll('[data-lpb-mode]').forEach(function (btn) {
        btn.classList.toggle('active', btn.getAttribute('data-lpb-mode') === lessonBankState.mode);
      });
      const stepBar = document.getElementById('lpb-step-bar');
      if (stepBar) stepBar.style.display = lessonBankState.mode === 'levels' ? 'flex' : 'none';
      const cfgBtn = document.getElementById('btn-lesson-config');
      if (cfgBtn) cfgBtn.style.display = (lessonBankState.mode === 'mission' || lessonBankState.mode === 'challenge') ? 'inline-flex' : 'none';
      appRoot.querySelectorAll('[data-step-lvl]').forEach(function (btn) {
        btn.classList.toggle('active', Number(btn.getAttribute('data-step-lvl')) === lessonBankState.stepLevel);
      });
      appRoot.querySelectorAll('[data-step-cnt]').forEach(function (btn) {
        btn.classList.toggle('active', Number(btn.getAttribute('data-step-cnt')) === lessonBankState.stepCount);
      });
    }

    function openLessonModeConfig() {
      const st = MathBank.state.get();
      if (lessonBankState.mode === 'mission') {
        openCountsConfigModal({
          title: '🎯 오늘미션 문제 설정',
          subtitle: '차시에 들어오면 바로 나오는 오늘미션의 문제 수와 난이도를 조절해요.',
          counts: st.missionCounts,
          applyLabel: '✓ 저장하고 바로 풀기',
          presets: [
            { label: '🎯 기본 8문제 (개념5·유형3)', counts: { 1: 5, 2: 3, 3: 0, 4: 0 } },
            { label: '🐣 가볍게 5문제 (개념3·유형2)', counts: { 1: 3, 2: 2, 3: 0, 4: 0 } },
            { label: '📘 탄탄 10문제 (개념5·유형4·응용1)', counts: { 1: 5, 2: 4, 3: 1, 4: 0 } }
          ],
          onApply: function (nextCounts) {
            MathBank.state.updateMissionCounts(nextCounts);
            lessonBankState.lastFps = {};
            loadLessonSet();
          }
        });
      } else if (lessonBankState.mode === 'challenge') {
        openCountsConfigModal({
          title: '🔥 도전문제 설정',
          subtitle: '도전문제의 문제 수와 난이도 구성을 자유롭게 바꿀 수 있어요.',
          counts: st.challengeCounts,
          applyLabel: '✓ 저장하고 바로 풀기',
          presets: [
            { label: '🔥 기본 5문제 (응용3·심화2)', counts: { 1: 0, 2: 0, 3: 3, 4: 2 } },
            { label: '🐣 가볍게 3문제 (응용2·심화1)', counts: { 1: 0, 2: 0, 3: 2, 4: 1 } },
            { label: '🏆 심화 6문제 (응용2·심화4)', counts: { 1: 0, 2: 0, 3: 2, 4: 4 } }
          ],
          onApply: function (nextCounts) {
            MathBank.state.updateChallengeCounts(nextCounts);
            lessonBankState.lastFps = {};
            loadLessonSet();
          }
        });
      }
    }

    function loadLessonSet() {
      MathBank.speech.stop();
      syncLessonChrome();
      const mountEl = document.getElementById('lesson-quiz-mount');
      if (!mountEl) return;

      const st = MathBank.state.get();
      let set = null;
      let quizMode = 'lesson';
      let onNextLevel = null;
      let nextLevelLabel = '';
      let pdfCounts = { 1: 5, 2: 3, 3: 0, 4: 0 };

      if (lessonBankState.mode === 'mission') {
        pdfCounts = Object.assign({}, st.missionCounts);
        set = MathBank.engine.buildMixedLessonSet({
          unitId: u.id,
          lessonId: l.id,
          counts: st.missionCounts,
          title: l.title + ' · 오늘미션',
          avoidFps: lessonBankState.lastFps
        });
        onNextLevel = function () {
          lessonBankState.mode = 'challenge';
          lessonBankState.lastFps = {};
          loadLessonSet();
        };
        nextLevelLabel = '🔥 도전문제 풀기 ➜';
      } else if (lessonBankState.mode === 'challenge') {
        pdfCounts = Object.assign({}, st.challengeCounts);
        set = MathBank.engine.buildMixedLessonSet({
          unitId: u.id,
          lessonId: l.id,
          counts: st.challengeCounts,
          title: l.title + ' · 도전문제',
          avoidFps: lessonBankState.lastFps
        });
        const wnCheck = getScopedWrongNotes();
        if (wnCheck.list.length > 0) {
          onNextLevel = function () {
            lessonBankState.mode = 'wrong';
            lessonBankState.lastFps = {};
            loadLessonSet();
          };
          nextLevelLabel = '📝 오답노트 복습 ➜';
        }
      } else if (lessonBankState.mode === 'levels') {
        const lvl = lessonBankState.stepLevel;
        pdfCounts = { 1: 0, 2: 0, 3: 0, 4: 0 };
        pdfCounts[lvl] = 12;
        set = MathBank.engine.buildLevelPracticeSet({
          unitId: u.id,
          lessonId: l.id,
          level: lvl,
          count: lessonBankState.stepCount,
          avoidFps: lessonBankState.lastFps
        });
        const nextLv = STEP_LEVELS.find(function (x) { return x.id === lvl + 1; });
        if (nextLv) {
          onNextLevel = function () {
            lessonBankState.stepLevel = nextLv.id;
            lessonBankState.lastFps = {};
            loadLessonSet();
          };
          nextLevelLabel = nextLv.icon + ' ' + nextLv.label + ' 도전 ➜';
        }
      } else {
        // 📝 오답노트 (같은 유형, 다른 숫자로 즉시 변형 풀이!)
        quizMode = 'wrong';
        const wn = getScopedWrongNotes();
        if (!wn.list.length) {
          if (MathBank.quizUI && MathBank.quizUI.detach) MathBank.quizUI.detach();
          mountEl.innerHTML =
            '<div class="empty-card">' +
              '<div class="ec-ico">🎉</div>' +
              '<h3>틀린 문제가 없어요!</h3>' +
              '<p>문제를 풀다가 틀리면 이곳에 자동으로 모여 <b>같은 유형의 다른 숫자</b>로 다시 풀 수 있어요.</p>' +
              '<div style="margin-top:16px;"><button class="btn btn-primary" id="btn-empty-go-mission">🎯 오늘미션 풀기</button></div>' +
            '</div>';
          mountEl.querySelector('#btn-empty-go-mission').addEventListener('click', function () {
            MathBank.sound.playTap();
            lessonBankState.mode = 'mission';
            loadLessonSet();
          });
          return;
        }
        set = MathBank.engine.buildWrongNoteVariantQuiz(wn.list, {
          title: (wn.scope === 'lesson' ? l.title : u.shortTitle) + ' · 오답 다른 숫자 복습'
        });
      }

      const nextFps = {};
      (set.questions || []).forEach(function (q) { if (q.fp) nextFps[q.fp] = true; });
      lessonBankState.lastFps = nextFps;

      MathBank.quizUI.mount(mountEl, {
        roundSet: set,
        mode: quizMode,
        lessonId: l.id,
        embedded: true,
        autoRead: lessonBankState.autoRead,
        onAutoReadChange: function (val) { lessonBankState.autoRead = val; },
        onStateChange: syncLessonChrome,
        onReroll: function () { loadLessonSet(); },
        onNextLevel: onNextLevel,
        nextLevelLabel: nextLevelLabel,
        doneLabel: '차시 목록으로',
        onComplete: function () { currentView = 'unit'; render(); },
        onExit: function () { currentView = 'unit'; render(); },
        onOpenPDF: function () {
          if (lessonBankState.mode === 'wrong') {
            const wn = getScopedWrongNotes();
            if (wn.list.length) {
              const rev = MathBank.engine.buildWrongNoteReviewSet(wn.list, Math.min(20, Math.max(8, wn.list.length * 2)));
              MathBank.pdfSheet.triggerPrint([rev], st.profile, {
                includeConcept: false, includeAnswers: true, explainMode: 'all', showLevelBadge: true
              });
            }
            return;
          }
          sheetState.unitIds = [u.id];
          sheetState.lessonId = l.id;
          sheetState.counts = pdfCounts;
          sheetState.includeConcept = false;
          sheetState.roundsCount = 1;
          sheetState.seed = MathBank.prng.makeCode('LSN');
          currentView = 'sheet';
          render();
        }
      });
    }

    document.getElementById('btn-back-unit').addEventListener('click', function () {
      MathBank.speech.stop();
      MathBank.sound.playTap();
      currentView = 'unit';
      render();
    });

    appRoot.querySelectorAll('[data-lpb-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        const nextMode = btn.getAttribute('data-lpb-mode');
        if (nextMode !== lessonBankState.mode) {
          lessonBankState.mode = nextMode;
          lessonBankState.lastFps = {};
        }
        loadLessonSet();
      });
    });

    appRoot.querySelectorAll('[data-step-lvl]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        lessonBankState.stepLevel = Number(btn.getAttribute('data-step-lvl')) || 1;
        lessonBankState.lastFps = {};
        loadLessonSet();
      });
    });

    appRoot.querySelectorAll('[data-step-cnt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        lessonBankState.stepCount = Number(btn.getAttribute('data-step-cnt')) || 5;
        loadLessonSet();
      });
    });

    document.getElementById('btn-lesson-config').addEventListener('click', function () {
      MathBank.sound.playTap();
      openLessonModeConfig();
    });

    document.getElementById('btn-lesson-random').addEventListener('click', function () {
      MathBank.sound.playPop();
      loadLessonSet();
    });

    document.getElementById('btn-lesson-pdf').addEventListener('click', function () {
      MathBank.speech.stop();
      MathBank.sound.playTap();
      const st = MathBank.state.get();
      sheetState.unitIds = [u.id];
      sheetState.lessonId = l.id;
      if (lessonBankState.mode === 'mission') {
        sheetState.counts = Object.assign({}, st.missionCounts);
      } else if (lessonBankState.mode === 'challenge') {
        sheetState.counts = Object.assign({}, st.challengeCounts);
      } else {
        sheetState.counts = { 1: 5, 2: 3, 3: 2, 4: 0 };
      }
      sheetState.includeConcept = false;
      sheetState.roundsCount = 1;
      sheetState.seed = MathBank.prng.makeCode('LSN');
      currentView = 'sheet';
      render();
    });

    loadLessonSet();
  }

  /* ===================== TAB 2. ⚡ 순수 연산 드릴 (1·2·3학년 세분화 + 혼합 출제) ===================== */
  function renderDrill() {
    const st = MathBank.state.get();
    if (!drillState.topicIds.length) drillState.topicIds = ['g2-mul-2'];

    const rounds = MathBank.drillBank.buildBatch({
      topicIds: drillState.topicIds,
      styleMode: drillState.styleMode,
      count: drillState.count,
      roundsCount: drillState.roundsCount,
      seed: drillState.seed
    });

    const activeTopics = MathBank.drillBank.getTopicsByGrade(drillState.activeGrade);
    // 카테고리별 그룹핑
    const categories = [];
    const catMap = {};
    activeTopics.forEach(function (t) {
      if (!catMap[t.category]) {
        catMap[t.category] = [];
        categories.push(t.category);
      }
      catMap[t.category].push(t);
    });

    const selectedObjs = drillState.topicIds.map(MathBank.drillBank.getTopic);
    const selectedStripHTML =
      '<div class="dr-selected-box">' +
        '<div class="dr-sel-head">' +
          '<span>선택됨 <b>' + selectedObjs.length + '개</b>' + (selectedObjs.length > 1 ? ' · 혼합 출제' : ' · 집중 출제') + '</span>' +
          (selectedObjs.length > 1 ? '<button class="dr-clear-btn" id="dr-keep-first">1개만 남기기</button>' : '') +
        '</div>' +
        '<div class="dr-sel-pills">' +
          selectedObjs.map(function (t) {
            return '<button class="dr-sel-pill" data-remove-topic="' + t.id + '" title="클릭하여 제거">' +
              '<span class="dr-g-dot g' + t.grade + '">' + t.grade + '</span>' + esc(t.shortLabel) +
              (selectedObjs.length > 1 ? ' <span class="dr-x">✕</span>' : '') +
            '</button>';
          }).join('') +
        '</div>' +
      '</div>';

    const categoriesHTML = categories.map(function (cat) {
      const items = catMap[cat];
      const isDanGrid = drillState.activeGrade === 2 && cat === '곱셈구구';
      const quickHelpers = isDanGrid
        ? '<div class="dr-quick-row">' +
            '<button class="dr-q-btn" data-dan-pack="2345">2~5단</button>' +
            '<button class="dr-q-btn" data-dan-pack="6789">6~9단</button>' +
            '<button class="dr-q-btn" data-dan-pack="all">2~9단 전체</button>' +
          '</div>'
        : '';

      return (
        '<div class="dr-cat-block">' +
          '<div class="dr-cat-head">' +
            '<span class="cs-label">' + esc(cat) + '</span>' +
            quickHelpers +
          '</div>' +
          '<div class="' + (isDanGrid ? 'dr-dan-grid' : 'simple-chip-wrap') + '">' +
            items.map(function (t) {
              const on = drillState.topicIds.indexOf(t.id) !== -1;
              return '<button class="simple-chip' + (isDanGrid ? ' dan' : ' sm') + (on ? ' active' : '') + '" data-drill-topic="' + t.id + '">' + esc(t.label) + '</button>';
            }).join('') +
          '</div>' +
        '</div>'
      );
    }).join('');

    const anyVertSupported = drillState.topicIds.some(function (id) {
      return MathBank.drillBank.getTopic(id).supportsVert;
    });

    const previewHTML = MathBank.pdfSheet.renderBatchHTML(rounds, st.profile, {
      includeConcept: false,
      includeAnswers: drillState.includeAnswers,
      explainMode: 'hard',
      showLevelBadge: false
    });
    const totalSheets = (previewHTML.match(/class="a4-sheet /g) || []).length;

    appRoot.innerHTML =
      '<div class="page-shell">' +
        renderTopNav() +
        '<div class="clean-studio-grid">' +
          '<aside class="clean-sidebar">' +
            '<div class="cs-head">' +
              '<h1>⚡ 순수 연산 드릴</h1>' +
              '<p>원하는 연산을 1개만 집중하거나, 여러 개 골라 섞어 출제해요.</p>' +
            '</div>' +

            '<div class="seg3 dr-grade-tabs">' +
              [1, 2, 3].map(function (g) {
                const cntInG = selectedObjs.filter(function (t) { return t.grade === g; }).length;
                return '<button class="seg-btn' + (drillState.activeGrade === g ? ' active' : '') + '" data-dr-grade="' + g + '">' +
                  g + '학년' + (cntInG > 0 ? ' (' + cntInG + ')' : '') +
                '</button>';
              }).join('') +
            '</div>' +

            selectedStripHTML +

            '<div class="dr-topics-scroll">' + categoriesHTML + '</div>' +

            '<div class="cs-block">' +
              '<div class="cs-label">문항 수 (1쪽 기준)</div>' +
              '<div class="seg5">' +
                [8, 10, 12, 16, 20].map(function (n) {
                  return '<button class="seg-btn' + (drillState.count === n ? ' active' : '') + '" data-dr-cnt="' + n + '">' + n + '</button>';
                }).join('') +
              '</div>' +
            '</div>' +

            (anyVertSupported
              ? '<div class="cs-block">' +
                  '<div class="cs-label">문제 모양</div>' +
                  '<div class="seg3">' +
                    '<button class="seg-btn' + (drillState.styleMode === 'mix' ? ' active' : '') + '" data-dstyle="mix">가로+세로</button>' +
                    '<button class="seg-btn' + (drillState.styleMode === 'horiz' ? ' active' : '') + '" data-dstyle="horiz">가로셈만</button>' +
                    '<button class="seg-btn' + (drillState.styleMode === 'vert' ? ' active' : '') + '" data-dstyle="vert">세로셈만</button>' +
                  '</div>' +
                '</div>'
              : '') +

            '<div class="cs-block cs-inline-opts">' +
              '<label class="inline-sel"><span>회차</span>' +
                '<select id="dr-rounds">' +
                  [1, 2, 3, 4, 5, 6, 7].map(function (n) {
                    return '<option value="' + n + '"' + (drillState.roundsCount === n ? ' selected' : '') + '>' + n + '회 (' + n + '쪽)</option>';
                  }).join('') +
                '</select>' +
              '</label>' +
              '<label class="chk-inline"><input type="checkbox" id="dr-ans"' + (drillState.includeAnswers ? ' checked' : '') + '/> 정답지</label>' +
              '<button class="btn btn-soft btn-sm" id="dr-reroll">🎲 새 숫자</button>' +
            '</div>' +

            '<div class="cs-cta">' +
              '<button class="btn btn-primary btn-lg btn-block" id="dr-print">🖨️ A4 PDF 인쇄 (' + totalSheets + '쪽)</button>' +
              '<button class="btn btn-success btn-lg btn-block" id="dr-play">📱 인앱에서 바로 풀기</button>' +
            '</div>' +
          '</aside>' +

          '<section class="studio-preview-pane">' +
            '<div class="preview-toolbar">' +
              '<span><b>📄 1쪽 ' + drillState.count + '문항 연산 드릴 미리보기</b> · 총 ' + totalSheets + '쪽</span>' +
              '<span class="ptb-tip">인쇄 시 [PDF로 저장] · [배경 그래픽 켜기]</span>' +
            '</div>' +
            '<div class="preview-paper-stream" id="preview-stream">' + previewHTML + '</div>' +
          '</section>' +
        '</div>' +
      '</div>';

    bindTopNav();

    appRoot.querySelectorAll('[data-dr-grade]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        drillState.activeGrade = Number(btn.getAttribute('data-dr-grade')) || 2;
        renderDrill();
      });
    });

    appRoot.querySelectorAll('[data-drill-topic]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        const tid = btn.getAttribute('data-drill-topic');
        const idx = drillState.topicIds.indexOf(tid);
        if (idx >= 0) {
          if (drillState.topicIds.length > 1) drillState.topicIds.splice(idx, 1);
        } else {
          drillState.topicIds.push(tid);
        }
        renderDrill();
      });
    });

    appRoot.querySelectorAll('[data-remove-topic]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (drillState.topicIds.length <= 1) return;
        MathBank.sound.playTap();
        const tid = btn.getAttribute('data-remove-topic');
        drillState.topicIds = drillState.topicIds.filter(function (x) { return x !== tid; });
        renderDrill();
      });
    });

    const keepBtn = document.getElementById('dr-keep-first');
    if (keepBtn) {
      keepBtn.addEventListener('click', function () {
        MathBank.sound.playTap();
        drillState.topicIds = [drillState.topicIds[0]];
        renderDrill();
      });
    }

    appRoot.querySelectorAll('[data-dan-pack]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        const pack = btn.getAttribute('data-dan-pack');
        const list = pack === '2345'
          ? ['g2-mul-2', 'g2-mul-3', 'g2-mul-4', 'g2-mul-5']
          : pack === '6789'
            ? ['g2-mul-6', 'g2-mul-7', 'g2-mul-8', 'g2-mul-9']
            : ['g2-mul-2', 'g2-mul-3', 'g2-mul-4', 'g2-mul-5', 'g2-mul-6', 'g2-mul-7', 'g2-mul-8', 'g2-mul-9'];
        drillState.topicIds = list.slice();
        renderDrill();
      });
    });

    appRoot.querySelectorAll('[data-dr-cnt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        drillState.count = Number(btn.getAttribute('data-dr-cnt')) || 10;
        renderDrill();
      });
    });

    appRoot.querySelectorAll('[data-dstyle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        drillState.styleMode = btn.getAttribute('data-dstyle');
        renderDrill();
      });
    });

    document.getElementById('dr-rounds').addEventListener('change', function (e) {
      drillState.roundsCount = Number(e.target.value) || 1;
      renderDrill();
    });

    document.getElementById('dr-ans').addEventListener('change', function (e) {
      drillState.includeAnswers = e.target.checked;
      renderDrill();
    });

    document.getElementById('dr-reroll').addEventListener('click', function () {
      MathBank.sound.playPop();
      drillState.seed = MathBank.prng.makeCode('DR');
      renderDrill();
    });

    document.getElementById('dr-print').addEventListener('click', function () {
      MathBank.sound.playTap();
      MathBank.pdfSheet.triggerPrint(rounds, st.profile, {
        includeConcept: false,
        includeAnswers: drillState.includeAnswers,
        explainMode: 'hard',
        showLevelBadge: false
      });
    });

    function launchDrillQuiz() {
      const fresh = MathBank.drillBank.buildRound({
        topicIds: drillState.topicIds,
        styleMode: drillState.styleMode,
        count: drillState.count,
        seed: MathBank.prng.makeCode('DR')
      });
      startQuiz({
        roundSet: fresh,
        mode: 'bank',
        doneLabel: '연산 드릴로 돌아가기 ➜',
        onStateChange: syncNavStats,
        onReroll: function () { launchDrillQuiz(); },
        onComplete: function () { currentView = 'drill'; render(); },
        onExit: function () { currentView = 'drill'; render(); }
      });
    }

    document.getElementById('dr-play').addEventListener('click', function () {
      MathBank.sound.playTap();
      launchDrillQuiz();
    });
  }

  /* ===================== TAB 3. 🖨️ 학습지 만들기 (초단순 3단계) ===================== */
  function renderSheetBuilder() {
    const st = MathBank.state.get();
    const firstUnitObj = sheetState.unitIds.length ? MathBank.curriculum.getUnit(sheetState.unitIds[0]) : null;
    const hasInCurrentSem = sheetState.unitIds.some(function (uid) {
      const u = MathBank.curriculum.getUnit(uid);
      return u && u.semester === sheetState.semester;
    });
    if (firstUnitObj && !hasInCurrentSem) {
      sheetState.semester = firstUnitObj.semester;
    }
    const readyUnits = MathBank.curriculum.getReadyUnits(sheetState.semester);
    const totalQ = sumCounts(sheetState.counts);

    const singleUnit = sheetState.unitIds.length === 1
      ? MathBank.curriculum.getUnit(sheetState.unitIds[0])
      : null;

    const lessonIds = (singleUnit && sheetState.lessonId && sheetState.lessonId !== 'all')
      ? [sheetState.lessonId]
      : null;

    const rounds = totalQ > 0
      ? MathBank.engine.buildMultiRoundBatch({
          seed: sheetState.seed,
          unitIds: sheetState.unitIds,
          lessonIds: lessonIds,
          counts: Object.assign({}, sheetState.counts),
          layout: 'workbook',
          includeConcept: sheetState.includeConcept
        }, sheetState.roundsCount)
      : [];

    const previewHTML = rounds.length
      ? MathBank.pdfSheet.renderBatchHTML(rounds, st.profile, {
          includeConcept: sheetState.includeConcept,
          includeAnswers: sheetState.includeAnswers,
          explainMode: 'hard',
          showLevelBadge: true
        })
      : '<div class="empty-preview">난이도별 문항 수를 1개 이상 선택해 주세요.</div>';
    const totalSheets = (previewHTML.match(/class="a4-sheet /g) || []).length;

    const unitChips = readyUnits.map(function (u) {
      const on = sheetState.unitIds.indexOf(u.id) !== -1;
      return '<button class="simple-chip' + (on ? ' active' : '') + '" data-sh-unit="' + u.id + '">' + u.emoji + ' ' + esc(u.shortTitle) + '</button>';
    }).join('');

    const lessonSel = singleUnit && singleUnit.lessons && singleUnit.lessons.length
      ? '<select class="clean-select" id="sh-lesson">' +
          '<option value="all"' + (sheetState.lessonId === 'all' ? ' selected' : '') + '>단원 전체</option>' +
          singleUnit.lessons.map(function (l) {
            return '<option value="' + l.id + '"' + (sheetState.lessonId === l.id ? ' selected' : '') + '>' + l.order + '차시. ' + esc(l.title) + '</option>';
          }).join('') +
        '</select>'
      : '';

    const presetRow = MathBank.curriculum.PRESETS.map(function (p) {
      const active = p.counts[1] === sheetState.counts[1] &&
        p.counts[2] === sheetState.counts[2] &&
        p.counts[3] === sheetState.counts[3] &&
        p.counts[4] === sheetState.counts[4];
      return '<button class="simple-chip sm' + (active ? ' active' : '') + '" data-sh-preset="' + p.id + '">' + p.emoji + ' ' + esc(p.name) + '</button>';
    }).join('');

    const steppers = MathBank.curriculum.LEVELS.map(function (lvl) {
      const v = Number(sheetState.counts[lvl.id] || 0);
      return (
        '<div class="clean-stepper" style="--l-main:' + lvl.color + ';--l-soft:' + lvl.soft + ';--l-dark:' + lvl.dark + ';">' +
          '<span class="cs-lvl-name">' + (lvl.id === 4 ? '★심화' : lvl.name) + '</span>' +
          '<div class="cs-step-btns">' +
            '<button class="s-btn" data-s-lvl="' + lvl.id + '" data-s-d="-1">−</button>' +
            '<input type="number" min="0" max="30" class="s-inp" data-s-inp="' + lvl.id + '" value="' + v + '"/>' +
            '<button class="s-btn" data-s-lvl="' + lvl.id + '" data-s-d="1">+</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    appRoot.innerHTML =
      '<div class="page-shell">' +
        renderTopNav() +
        '<div class="clean-studio-grid">' +
          '<aside class="clean-sidebar">' +
            '<div class="cs-head">' +
              '<h1>🖨️ 학습지 만들기</h1>' +
              '<p>단원과 난이도별 문항 수만 고르면 문제집 PDF가 완성돼요.</p>' +
            '</div>' +

            '<div class="cs-block">' +
              '<div class="cs-label">1. 학기 · 단원 고르기</div>' +
              '<div class="seg2">' +
                '<button class="seg-btn' + (sheetState.semester === '2-1' ? ' active' : '') + '" data-sh-sem="2-1">2학년 1학기</button>' +
                '<button class="seg-btn' + (sheetState.semester === '2-2' ? ' active' : '') + '" data-sh-sem="2-2">2학년 2학기</button>' +
              '</div>' +
              '<div class="simple-chip-wrap">' + unitChips + '</div>' +
              lessonSel +
            '</div>' +

            '<div class="cs-block">' +
              '<div class="cs-label-row">' +
                '<span class="cs-label">2. 난이도별 문항 수</span>' +
                '<span class="total-badge' + (totalQ === 0 ? ' zero' : '') + '">총 ' + totalQ + '문항</span>' +
              '</div>' +
              '<div class="simple-chip-wrap">' + presetRow + '</div>' +
              '<div class="clean-stepper-grid">' + steppers + '</div>' +
            '</div>' +

            '<div class="cs-block cs-inline-opts">' +
              '<label class="inline-sel"><span>회차</span>' +
                '<select id="sh-rounds">' +
                  [1, 2, 3, 4, 5, 6, 7].map(function (n) {
                    return '<option value="' + n + '"' + (sheetState.roundsCount === n ? ' selected' : '') + '>' + n + '회</option>';
                  }).join('') +
                '</select>' +
              '</label>' +
              '<label class="chk-inline"><input type="checkbox" id="sh-concept"' + (sheetState.includeConcept ? ' checked' : '') + '/> 개념박스</label>' +
              '<label class="chk-inline"><input type="checkbox" id="sh-ans"' + (sheetState.includeAnswers ? ' checked' : '') + '/> 정답지</label>' +
              '<button class="btn btn-soft btn-sm" id="sh-reroll">🎲 새 숫자</button>' +
            '</div>' +

            '<div class="cs-cta">' +
              '<button class="btn btn-primary btn-lg btn-block" id="sh-print" ' + (totalQ === 0 ? 'disabled' : '') + '>🖨️ A4 컬러 PDF 저장 (' + totalSheets + '쪽)</button>' +
              '<button class="btn btn-success btn-lg btn-block" id="sh-play" ' + (totalQ === 0 ? 'disabled' : '') + '>📱 인앱에서 바로 풀기</button>' +
            '</div>' +
          '</aside>' +

          '<section class="studio-preview-pane">' +
            '<div class="preview-toolbar">' +
              '<span><b>📄 A4 컬러 학습지 미리보기</b> · 총 ' + totalSheets + '쪽</span>' +
              '<span class="ptb-tip">인쇄 시 [PDF로 저장] · [배경 그래픽 켜기]</span>' +
            '</div>' +
            '<div class="preview-paper-stream" id="preview-stream">' + previewHTML + '</div>' +
          '</section>' +
        '</div>' +
      '</div>';

    bindTopNav();

    appRoot.querySelectorAll('[data-sh-sem]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const sem = btn.getAttribute('data-sh-sem');
        if (sem === sheetState.semester) return;
        MathBank.sound.playTap();
        sheetState.semester = sem;
        const list = MathBank.curriculum.getReadyUnits(sem);
        sheetState.unitIds = list.length ? [list[0].id] : ['2-2-u1'];
        sheetState.lessonId = 'all';
        renderSheetBuilder();
      });
    });

    appRoot.querySelectorAll('[data-sh-unit]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        const uid = btn.getAttribute('data-sh-unit');
        const idx = sheetState.unitIds.indexOf(uid);
        if (idx >= 0) {
          if (sheetState.unitIds.length > 1) sheetState.unitIds.splice(idx, 1);
        } else {
          sheetState.unitIds.push(uid);
        }
        sheetState.lessonId = 'all';
        renderSheetBuilder();
      });
    });

    const lEl = document.getElementById('sh-lesson');
    if (lEl) {
      lEl.addEventListener('change', function () {
        sheetState.lessonId = lEl.value;
        renderSheetBuilder();
      });
    }

    appRoot.querySelectorAll('[data-sh-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        const p = MathBank.curriculum.PRESETS.find(function (x) { return x.id === btn.getAttribute('data-sh-preset'); });
        if (p) {
          sheetState.counts = Object.assign({}, p.counts);
          sheetState.includeConcept = p.includeConcept;
          renderSheetBuilder();
        }
      });
    });

    appRoot.querySelectorAll('[data-s-lvl]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playPop();
        const lvl = Number(btn.getAttribute('data-s-lvl'));
        const d = Number(btn.getAttribute('data-s-d'));
        sheetState.counts[lvl] = Math.max(0, Math.min(30, (Number(sheetState.counts[lvl]) || 0) + d));
        renderSheetBuilder();
      });
    });

    appRoot.querySelectorAll('[data-s-inp]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        const lvl = Number(inp.getAttribute('data-s-inp'));
        sheetState.counts[lvl] = Math.max(0, Math.min(30, Math.floor(Number(inp.value) || 0)));
        renderSheetBuilder();
      });
    });

    document.getElementById('sh-rounds').addEventListener('change', function (e) {
      sheetState.roundsCount = Number(e.target.value) || 1;
      renderSheetBuilder();
    });
    document.getElementById('sh-concept').addEventListener('change', function (e) {
      sheetState.includeConcept = e.target.checked;
      renderSheetBuilder();
    });
    document.getElementById('sh-ans').addEventListener('change', function (e) {
      sheetState.includeAnswers = e.target.checked;
      renderSheetBuilder();
    });
    document.getElementById('sh-reroll').addEventListener('click', function () {
      MathBank.sound.playPop();
      sheetState.seed = MathBank.prng.makeCode('WB');
      renderSheetBuilder();
    });

    document.getElementById('sh-print').addEventListener('click', function () {
      if (!rounds.length) return;
      MathBank.sound.playTap();
      MathBank.pdfSheet.triggerPrint(rounds, st.profile, {
        includeConcept: sheetState.includeConcept,
        includeAnswers: sheetState.includeAnswers,
        explainMode: 'hard',
        showLevelBadge: true
      });
    });

    document.getElementById('sh-play').addEventListener('click', function () {
      if (!rounds.length) return;
      MathBank.sound.playTap();
      startQuiz({
        roundSet: rounds[0],
        mode: 'bank',
        doneLabel: '학습지 만들기로 ➜',
        onStateChange: syncNavStats,
        onComplete: function () { currentView = 'sheet'; render(); },
        onExit: function () { currentView = 'sheet'; render(); },
        onOpenPDF: function () { currentView = 'sheet'; render(); }
      });
    });
  }

  /* ===================== 인앱 풀이 화면 (집중 모드) ===================== */
  function renderQuiz() {
    appRoot.innerHTML = '<div class="page-shell focus-mode"><main class="quiz-main focus-quiz-main" id="quiz-mount"></main></div>';
    MathBank.quizUI.mount(document.getElementById('quiz-mount'), activeQuizOpts);
  }

  /* ===================== 오답 노트 (같은 유형 · 다른 숫자 변형 복습) ===================== */
  function renderWrong() {
    const st = MathBank.state.get();
    const list = st.wrongNotes || [];

    const cardsHTML = list.length
      ? list.map(function (w) {
          const u = (w.unitId && MathBank.curriculum.getUnit(w.unitId)) || {
            shortTitle: (w.question && w.question.gradeLabel) || '순수 연산 드릴',
            theme: { soft: '#EFF6FF', dark: '#1D4ED8' }
          };
          const lvl = MathBank.curriculum.getLevel(w.level || 1);
          return (
            '<div class="wn-card">' +
              '<div class="wn-meta">' +
                '<span class="lvl-pill" style="background:' + lvl.soft + ';color:' + lvl.dark + ';border-color:' + lvl.color + ';">' + lvl.name + '</span>' +
                '<span class="q-unit-pill" style="background:' + u.theme.soft + ';color:' + u.theme.dark + ';">' + esc(u.shortTitle) + '</span>' +
                '<button class="wn-del" data-del-wn="' + esc(w.id) + '" title="삭제">✕</button>' +
              '</div>' +
              '<div class="wn-prompt">' + w.prompt + '</div>' +
              '<div class="wn-ans">원래 정답: <b>' + esc(w.answer) + esc(w.answerUnit || '') + '</b> · ' + (w.explanation || '') + '</div>' +
            '</div>'
          );
        }).join('')
      : '<div class="empty-card"><div class="ec-ico">🎉</div><h3>틀린 문제가 아직 없어요!</h3><p>문제를 풀다 틀리면 이곳에 자동으로 모여 <b>같은 유형의 다른 숫자</b>로 다시 풀 수 있어요.</p></div>';

    appRoot.innerHTML =
      '<div class="page-shell">' +
        renderTopNav() +
        '<main class="simple-main narrow">' +
          '<div class="clean-unit-banner wrong-banner">' +
            '<div class="cub-left">' +
              '<span class="cub-emoji">📝</span>' +
              '<div>' +
                '<div class="cub-sem">같은 유형 · 다른 숫자로 완전 정복</div>' +
                '<h1>오답 노트 (' + list.length + '문제)</h1>' +
              '</div>' +
            '</div>' +
            '<div class="cub-actions">' +
              '<button class="btn btn-success" id="wn-play" ' + (!list.length ? 'disabled' : '') + '>🔄 다른 숫자로 다시 풀기</button>' +
              '<button class="btn btn-gold" id="wn-pdf" ' + (!list.length ? 'disabled' : '') + '>🖨️ 변형 복습지 PDF</button>' +
            '</div>' +
          '</div>' +
          '<div class="wn-list">' + cardsHTML + '</div>' +
        '</main>' +
      '</div>';

    bindTopNav();

    appRoot.querySelectorAll('[data-del-wn]').forEach(function (b) {
      b.addEventListener('click', function () {
        MathBank.sound.playTap();
        MathBank.state.removeWrongNote(b.getAttribute('data-del-wn'));
        renderWrong();
      });
    });

    function launchWrongVariantQuiz() {
      const latestList = MathBank.state.get().wrongNotes || [];
      if (!latestList.length) { currentView = 'wrong'; render(); return; }
      const variantSet = MathBank.engine.buildWrongNoteVariantQuiz(latestList, {
        title: '오답노트 · 다른 숫자 변형 복습'
      });
      startQuiz({
        roundSet: variantSet,
        mode: 'wrong',
        doneLabel: '오답 노트로 ➜',
        onStateChange: syncNavStats,
        onReroll: function () { launchWrongVariantQuiz(); },
        onComplete: function () { currentView = 'wrong'; render(); },
        onExit: function () { currentView = 'wrong'; render(); }
      });
    }

    const pBtn = document.getElementById('wn-play');
    if (pBtn) {
      pBtn.addEventListener('click', function () {
        if (!list.length) return;
        MathBank.sound.playTap();
        launchWrongVariantQuiz();
      });
    }

    const pdfBtn = document.getElementById('wn-pdf');
    if (pdfBtn) {
      pdfBtn.addEventListener('click', function () {
        if (!list.length) return;
        MathBank.sound.playTap();
        const rev = MathBank.engine.buildWrongNoteReviewSet(list, Math.min(20, Math.max(8, list.length * 2)));
        MathBank.pdfSheet.triggerPrint([rev], st.profile, {
          includeConcept: false, includeAnswers: true, explainMode: 'all', showLevelBadge: true
        });
      });
    }
  }

  /* ===================== 설정 & TTS 모달 ===================== */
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
        '<div class="modal-head"><h2>⚙️ 이름 · 음성(TTS) 설정</h2><button class="icon-btn" id="m-close">✕</button></div>' +
        '<div class="modal-body">' +
          '<div class="m-section">' +
            '<h3>👤 학습자 정보 (PDF 상단에 자동 인쇄)</h3>' +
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
            '<h3>🔊 문제 읽어주기 (TTS)</h3>' +
            '<p class="m-note">' + (liveCfg.sharedKey ? '✅ 기존 앱의 Gemini 음성 키가 자동 연동되었어요.' : '기본 한국어 음성으로 바로 동작하며, Gemini API 키를 넣으면 선생님 목소리로 읽어줘요.') + '</p>' +
            '<div class="m-grid2">' +
              '<label><span>음성 엔진</span><select id="m-tts-engine"><option value="auto"' + (liveCfg.engine === 'auto' ? ' selected' : '') + '>자동 (Gemini Live)</option><option value="device"' + (liveCfg.engine === 'device' ? ' selected' : '') + '>기기 기본 음성</option></select></label>' +
              '<label><span>목소리</span><select id="m-tts-voice"><option value="Aoede"' + (liveCfg.voice === 'Aoede' ? ' selected' : '') + '>👩 여자 선생님</option><option value="Puck"' + (liveCfg.voice === 'Puck' ? ' selected' : '') + '>👨 남자 선생님</option></select></label>' +
            '</div>' +
            '<label class="m-full"><span>Gemini API 키 (선택)</span><input type="password" id="m-apikey" placeholder="' + (liveCfg.sharedKey ? '공유 키 사용 중' : 'AIza...') + '" value="' + esc(liveCfg.apiKey) + '"/></label>' +
            '<button class="btn btn-soft btn-sm" id="m-test-tts">🔊 음성 테스트</button>' +
          '</div>' +
        '</div>' +
        '<div class="modal-foot"><button class="btn btn-primary btn-block" id="m-save">✓ 저장하기</button></div>' +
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
    modal.querySelector('#m-close').addEventListener('click', function () { modal.remove(); });
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.remove(); });
    modal.querySelector('#m-test-tts').addEventListener('click', function () {
      MathBank.speech.setLiveConfig({
        apiKey: modal.querySelector('#m-apikey').value.trim(),
        voice: modal.querySelector('#m-tts-voice').value,
        engine: modal.querySelector('#m-tts-engine').value
      });
      MathBank.speech.speak('안녕하세요! 초등학교 2학년 수학 문제은행이에요.', true);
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
      modal.remove();
      render();
    });
  }

  function openSheetWith(rs) {
    sheetState.unitIds = (rs.unitIds && rs.unitIds.length) ? rs.unitIds.slice() : ['2-2-u1'];
    sheetState.lessonId = (rs.lessonIds && rs.lessonIds.length === 1) ? rs.lessonIds[0] : 'all';
    if (rs.counts) sheetState.counts = Object.assign({}, rs.counts);
    sheetState.seed = rs.seed || MathBank.prng.makeCode('WB');
    sheetState.roundsCount = 1;
    currentView = 'sheet';
    render();
  }

  function startQuiz(opts) {
    activeQuizOpts = opts;
    currentView = 'quiz';
    render();
  }

  function render() {
    if (MathBank.quizUI && MathBank.quizUI.detach) MathBank.quizUI.detach();
    global.scrollTo(0, 0);
    if (currentView === 'learn') renderLearnHome();
    else if (currentView === 'unit') renderUnit();
    else if (currentView === 'lesson') renderLesson();
    else if (currentView === 'drill') renderDrill();
    else if (currentView === 'sheet') renderSheetBuilder();
    else if (currentView === 'quiz') renderQuiz();
    else if (currentView === 'wrong') renderWrong();
  }

  MathBank.app = { init: render };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', render);
  } else {
    render();
  }
})(window);
