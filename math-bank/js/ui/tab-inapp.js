/* =========================================================
   js/ui/tab-inapp.js · 2탭: 인앱풀기 (출제 탭 설정 즉시 전체화면 연동 · 세로/가로 반응형 · 중도 저장)
   - 출제 탭의 상단 학습 프리셋 및 중단 펼침메뉴(연산·단원·차시·오답) 설정을 그대로 반영
   - 하단 '인앱풀기' 탭 클릭 시 즉시 꽉 찬 전체화면(세로모드/가로모드 자동 최적화)으로 문제풀이 시작
   - 매 실행마다 새로운 랜덤 시드로 문항 생성 (학습지 PDF 출제와 동일 엔진)
   - 완료 또는 중도 종료 시 지금까지 제출·채점한 문항만 오답노트와 통계 표에 자동 기록
   - [개선] 세로 나눗셈·두×두 기본 입력은 '바로 답 입력 + 연습장', 필요 시에만 '🧩 단계 빈칸' 토글(세션 내 유지)
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const UI = (MathBank.ui = MathBank.ui || {});

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function stripHtml(s) {
    return String(s || '').replace(/<br\s*\/?>|<\/(?:p|div|li)>/gi, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  }

  const CIRCLED_NUMS = ['①', '②', '③', '④', '⑤'];

  const UNIT_RATIOS = {
    concept: { concept: 0.70, basic: 0.30, repr: 0, misc: 0, word: 0, adv: 0 },
    review: { concept: 0.10, basic: 0.40, repr: 0.30, misc: 0.20, word: 0, adv: 0 },
    apply: { concept: 0, basic: 0.15, repr: 0.20, misc: 0.15, word: 0.35, adv: 0.15 },
    unitTest: { concept: 0.05, basic: 0.30, repr: 0.15, misc: 0.15, word: 0.15, adv: 0.20 },
    miscTrap: { concept: 0, basic: 0.10, repr: 0.10, misc: 0.40, word: 0.10, adv: 0.30 }
  };

  let scopeByChild = null;
  let loadingUnitGrade = null;
  const attemptedUnitGrades = {};
  let pendingScrollY = null;

  function getFullscreenEl() {
    return document.fullscreenElement || document.webkitFullscreenElement || null;
  }

  function canUseBrowserFullscreen() {
    const el = document.documentElement;
    return !!(
      (document.fullscreenEnabled || document.webkitFullscreenEnabled) &&
      el &&
      (typeof el.requestFullscreen === 'function' || typeof el.webkitRequestFullscreen === 'function')
    );
  }

  function enterBrowserFullscreen() {
    try {
      const el = document.documentElement;
      if (!el || getFullscreenEl()) return false;
      if (typeof el.requestFullscreen === 'function') {
        try {
          const p = el.requestFullscreen({ navigationUI: 'hide' });
          if (p && typeof p.catch === 'function') p.catch(function () {});
        } catch (_) {
          const p2 = el.requestFullscreen();
          if (p2 && typeof p2.catch === 'function') p2.catch(function () {});
        }
        return true;
      }
      if (typeof el.webkitRequestFullscreen === 'function') {
        el.webkitRequestFullscreen();
        return true;
      }
    } catch (_) {}
    return false;
  }

  function exitBrowserFullscreen() {
    try {
      if (!getFullscreenEl()) return;
      if (typeof document.exitFullscreen === 'function') {
        const p = document.exitFullscreen();
        if (p && typeof p.catch === 'function') p.catch(function () {});
      } else if (typeof document.webkitExitFullscreen === 'function') {
        document.webkitExitFullscreen();
      }
    } catch (_) {}
  }

  function captureScrollLock() {
    const y = global.scrollY || (document.documentElement && document.documentElement.scrollTop) || 0;
    pendingScrollY = y;
    try {
      const h = Math.max(
        document.body ? document.body.scrollHeight : 0,
        document.documentElement ? document.documentElement.scrollHeight : 0
      );
      if (h > 0 && document.body) document.body.style.minHeight = h + 'px';
    } catch (_) {}
  }

  function restoreScrollLock() {
    const y = pendingScrollY;
    pendingScrollY = null;
    try { if (document.body) document.body.style.minHeight = ''; } catch (_) {}
    if (y != null && y > 0 && global.scrollTo) {
      global.scrollTo(0, y);
      if (typeof global.requestAnimationFrame === 'function') {
        global.requestAnimationFrame(function () { global.scrollTo(0, y); });
      }
    }
  }

  function ensureScopeStore() {
    if (!scopeByChild) {
      const saved = (MathBank.state && MathBank.state.loadUIState)
        ? MathBank.state.loadUIState('inappScopeByChild', null)
        : null;
      scopeByChild = (saved && typeof saved === 'object') ? saved : {};
    }
    return scopeByChild;
  }

  function persistScopeStore() {
    if (scopeByChild && MathBank.state && MathBank.state.saveUIState) {
      MathBank.state.saveUIState('inappScopeByChild', scopeByChild);
    }
  }

  function getScope(child) {
    const store = ensureScopeStore();
    const cid = String((child && child.id) || 'p1');
    const cGrade = Math.max(1, Math.min(3, Number((child && child.grade) || 1)));

    if (!store[cid] || typeof store[cid] !== 'object') {
      const calcTopics = MathBank.drillBank ? MathBank.drillBank.getTopicsByGrade(cGrade) : [];
      const units = MathBank.curriculum ? MathBank.curriculum.getReadyUnitsByGrade(cGrade) : [];
      store[cid] = {
        lastChildGrade: cGrade,
        unitGrade: cGrade,
        unitSemester: units.length ? units[0].semester : (cGrade + '-1'),
        unitIds: units.length ? [units[0].id] : [],
        unitLessonMap: {},
        calcTopicIds: calcTopics.length ? [calcTopics[0].id] : [],
        calcStyle: 'mix',
        openCalcPanel: false
      };
    }

    const sc = store[cid];
    if (sc.lastChildGrade !== cGrade) {
      const calcTopics = MathBank.drillBank ? MathBank.drillBank.getTopicsByGrade(cGrade) : [];
      const units = MathBank.curriculum ? MathBank.curriculum.getReadyUnitsByGrade(cGrade) : [];
      sc.lastChildGrade = cGrade;
      sc.unitGrade = cGrade;
      sc.unitSemester = units.length ? units[0].semester : (cGrade + '-1');
      sc.unitIds = units.length ? [units[0].id] : [];
      sc.unitLessonMap = {};
      sc.calcTopicIds = calcTopics.length ? [calcTopics[0].id] : [];
      persistScopeStore();
    }

    if (!sc.unitGrade) sc.unitGrade = cGrade;
    if (!sc.unitSemester || !String(sc.unitSemester).startsWith(sc.unitGrade + '-')) {
      sc.unitSemester = sc.unitGrade + '-1';
    }
    if (!Array.isArray(sc.unitIds)) sc.unitIds = [];
    if (!sc.unitLessonMap || typeof sc.unitLessonMap !== 'object') sc.unitLessonMap = {};
    if (!Array.isArray(sc.calcTopicIds)) sc.calcTopicIds = [];
    if (!sc.calcStyle) sc.calcStyle = 'mix';

    const readyUnits = MathBank.curriculum ? MathBank.curriculum.getReadyUnitsByGrade(sc.unitGrade) : [];
    if (!sc.unitIds.length && readyUnits.length) {
      sc.unitIds = [readyUnits[0].id];
      sc.unitSemester = readyUnits[0].semester;
    }
    if (!sc.calcTopicIds.length && MathBank.drillBank) {
      const ct = MathBank.drillBank.getTopicsByGrade(cGrade);
      if (ct.length) sc.calcTopicIds = [ct[0].id];
    }
    return sc;
  }

  function buildPatternCounts(mode, total) {
    const ratios = UNIT_RATIOS[mode] || UNIT_RATIOS.review;
    const keys = ['concept', 'basic', 'repr', 'misc', 'word', 'adv'];
    const out = { concept: 0, basic: 0, repr: 0, misc: 0, word: 0, adv: 0 };
    let assigned = 0;
    keys.forEach(function (k) {
      const v = Math.floor(total * (ratios[k] || 0));
      out[k] = v;
      assigned += v;
    });
    const order = keys.slice().sort(function (a, b) { return (ratios[b] || 0) - (ratios[a] || 0); });
    let idx = 0;
    while (assigned < total) {
      out[order[idx % order.length]] += 1;
      assigned++;
      idx++;
    }
    return out;
  }

  function buildCleanUnitLessonMap(unitIds, rawMap) {
    const clean = {};
    let hasAny = false;
    (unitIds || []).forEach(function (uid) {
      const arr = rawMap && Array.isArray(rawMap[uid]) ? rawMap[uid] : [];
      if (arr.length > 0) {
        clean[uid] = arr.slice();
        hasAny = true;
      }
    });
    return hasAny ? clean : null;
  }

  function makeFreshRandomSeed() {
    let randPart = '';
    try {
      if (global.crypto && global.crypto.getRandomValues) {
        const arr = new Uint32Array(2);
        global.crypto.getRandomValues(arr);
        randPart = arr[0].toString(36) + arr[1].toString(36);
      }
    } catch (_) {}
    if (!randPart) randPart = Math.random().toString(36).slice(2) + Math.floor(Math.random() * 99999);
    return 'INAPP-' + Date.now().toString(36) + '-' + randPart;
  }

  function getRecipes() {
    if (MathBank.state && typeof MathBank.state.getRecipes === 'function') {
      return MathBank.state.getRecipes();
    }
    return [
      { id: 'preset_unit', ico: '📘', name: '단원', desc: '단원 8', calc: 0, calcStyle: 'mix', unit: 8, unitMode: 'review', includeConcept: false, wrong: 0, wrongMode: 'variant' }
    ];
  }

  function buildInAppRoundForPreset(child, scope, recipe) {
    const grade = Number(child.grade || 1);
    const unitGrade = Number(scope.unitGrade || grade);
    const calcCount = Number(recipe.calc || 0);
    const unitCount = Number(recipe.unit || 0);
    const wrongCount = Number(recipe.wrong || 0);
    const notes = MathBank.state.getWrongNotesForChild(child.id, { grade: grade, status: 'all' });
    const effWrong = Math.min(wrongCount, notes.length);
    const seed = makeFreshRandomSeed();
    const cleanLessonMap = buildCleanUnitLessonMap(scope.unitIds, scope.unitLessonMap);

    let calcTopicIds = scope.calcTopicIds.slice();
    if (calcCount > 0 && !calcTopicIds.length && MathBank.drillBank) {
      const ct = MathBank.drillBank.getTopicsByGrade(grade);
      if (ct.length) calcTopicIds = [ct[0].id];
    }

    const round = MathBank.engine.buildUnifiedSheetRound({
      grade: calcCount > 0 && unitCount === 0 ? grade : unitGrade,
      roundNo: 1,
      seed: seed,
      sharedUsedFps: {},
      includeConcept: !!recipe.includeConcept,
      calc: calcCount > 0 && calcTopicIds.length
        ? { topicIds: calcTopicIds, count: calcCount, styleMode: recipe.calcStyle || scope.calcStyle || 'mix' }
        : null,
      unit: unitCount > 0 && scope.unitIds.length
        ? (function () {
            const stageMode = recipe.unitMode || 'review';
            const stageProf = (MathBank.curriculum && typeof MathBank.curriculum.getStageProfile === 'function')
              ? MathBank.curriculum.getStageProfile(stageMode)
              : null;
            const lvCounts = (recipe.levelCounts && typeof recipe.levelCounts === 'object')
              ? ((MathBank.curriculum && typeof MathBank.curriculum.rescaleLevelCounts === 'function')
                  ? MathBank.curriculum.rescaleLevelCounts(recipe.levelCounts, unitCount, stageMode)
                  : Object.assign({ 1: 0, 2: 0, 3: 0, 4: 0 }, recipe.levelCounts))
              : ((MathBank.curriculum && typeof MathBank.curriculum.allocateStageLevelCounts === 'function')
                  ? MathBank.curriculum.allocateStageLevelCounts(stageMode, unitCount)
                  : { 1: 0, 2: unitCount, 3: 0, 4: 0 });
            const arrMode = (stageProf && stageProf.arrangeMode) ? stageProf.arrangeMode : ((stageMode === 'unitTest' || stageMode === 'miscTrap') ? 'zigzag' : 'warmup');
            return {
              unitIds: scope.unitIds.slice(),
              unitLessonMap: cleanLessonMap,
              counts: lvCounts,
              stageMode: stageMode,
              miscRatio: recipe.miscRatio != null ? Number(recipe.miscRatio) : (stageProf ? stageProf.miscRatio : 0.20),
              channel: 'inapp',
              includePaperOnly: false,
              arrangeMode: arrMode,
              orderMode: arrMode === 'zigzag' ? 'mixed' : 'level'
            };
          })()
        : null,
      wrong: effWrong > 0
        ? { count: effWrong, mode: recipe.wrongMode || 'variant', notes: notes }
        : null
    });

    const unitNames = scope.unitIds.map(function (uid) {
      const u = MathBank.curriculum && MathBank.curriculum.getUnit(uid);
      return u ? u.shortTitle : '';
    }).filter(Boolean);

    const titleBase = recipe.name || '인앱 문제 풀기';
    const scopeSuffix = unitCount > 0 && unitNames.length
      ? (' · ' + unitNames[0] + (unitNames.length > 1 ? (' 외 ' + (unitNames.length - 1)) : ''))
      : '';

    return {
      seed: seed,
      grade: calcCount > 0 && unitCount === 0 ? grade : unitGrade,
      title: titleBase + scopeSuffix,
      includeConcept: !!recipe.includeConcept,
      unitIds: scope.unitIds.slice(),
      unitLessonMap: cleanLessonMap,
      questions: (round && Array.isArray(round.questions)) ? round.questions : []
    };
  }

  function buildConceptHTML(session, currentQ) {
    if (!session || !session.includeConcept || !MathBank.curriculum) return '';
    if (currentQ && currentQ.unitId && currentQ.lessonId && typeof MathBank.curriculum.getLesson === 'function') {
      const qLesson = MathBank.curriculum.getLesson(currentQ.unitId, currentQ.lessonId);
      if (qLesson && qLesson.concept) {
        const orderLbl = qLesson.order ? (qLesson.order + '차시 핵심 개념 · ') : '핵심 개념 · ';
        return (
          '<div class="ia-concept-box">' +
            '<b>💡 ' + esc(orderLbl + qLesson.title) + '</b>' +
            '<ul>' + (qLesson.concept.bullets || []).map(function (b) { return '<li>' + b + '</li>'; }).join('') + '</ul>' +
          '</div>'
        );
      }
    }
    if (!session.unitIds || session.unitIds.length !== 1) return '';
    const unit = MathBank.curriculum.getUnit(session.unitIds[0]);
    if (!unit) return '';
    const pickedLessons = session.unitLessonMap && session.unitLessonMap[unit.id];
    if (Array.isArray(pickedLessons) && pickedLessons.length === 1 && MathBank.curriculum.getLesson) {
      const lesson = MathBank.curriculum.getLesson(unit.id, pickedLessons[0]);
      if (lesson && lesson.concept) {
        return (
          '<div class="ia-concept-box">' +
            '<b>💡 핵심 개념 · ' + esc(lesson.title) + '</b>' +
            '<ul>' + (lesson.concept.bullets || []).map(function (b) { return '<li>' + b + '</li>'; }).join('') + '</ul>' +
          '</div>'
        );
      }
    }
    if (unit.unitConcept) {
      return (
        '<div class="ia-concept-box">' +
          '<b>💡 ' + esc(unit.unitConcept.title || unit.shortTitle) + '</b>' +
          '<ul>' + (unit.unitConcept.points || []).map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul>' +
        '</div>'
      );
    }
    return '';
  }

  function normalizeAns(s) {
    return String(s == null ? '' : s).replace(/\s+/g, '').trim();
  }

  function isCorrectAnswer(userAns, q) {
    if (MathBank.problemCard && typeof MathBank.problemCard.isCorrectAnswer === 'function') {
      return MathBank.problemCard.isCorrectAnswer(userAns, q);
    }
    if (!q) return false;
    const u = normalizeAns(userAns);
    if (!u) return false;
    const a1 = normalizeAns(q.answer);
    const a2 = normalizeAns(q.answerDisplay);
    if (u === a1 || (a2 && u === a2)) return true;
    const unit = normalizeAns(q.answerUnit || q.unit || '');
    if (unit) {
      if (u + unit === a1 || u + unit === a2) return true;
      if (u.endsWith(unit) && u.slice(0, -unit.length) === a1) return true;
    }
    if (/^-?\d+$/.test(u) && /^-?\d+$/.test(a1) && Number(u) === Number(a1)) return true;
    return false;
  }

  function formatRecordItem(q, outcome, defaultGrade, idx) {
    const isCalc = !!(q.isPureDrill || q.drillTopicId || q.kind === 'calc' || q.isPrincipleDrill);
    return {
      kind: isCalc ? (q.isPrincipleDrill ? 'principle' : 'calc') : 'unit',
      grade: Number(q.grade || defaultGrade || 1),
      drillTopicId: q.drillTopicId || null,
      drillStyle: q.drillStyle || null,
      isPrincipleDrill: !!q.isPrincipleDrill,
      principleStrategy: q.principleStrategy || null,
      unitId: q.unitId || null,
      lessonId: q.lessonId || null,
      templateId: q.templateId || null,
      level: q.level != null ? Number(q.level) : 1,
      misconception: !!q.misconception,
      patternType: q.patternType || '',
      fp: q.fp || ('inapp_q_' + idx),
      result: outcome,
      firstTry: outcome === 'correct',
      prompt: q.prompt || '',
      answer: q.answerDisplay != null ? String(q.answerDisplay) : String(q.answer != null ? q.answer : ''),
      answerUnit: q.answerUnit || q.unit || '',
      explanation: q.explanation || '',
      rawQuestion: q
    };
  }

  function openInAppSolveModal(opts) {
    opts = opts || {};
    const root = document.getElementById('modal-root');
    if (!root) return;
    const child = opts.child;
    const session = opts.session;
    const qs = (session && Array.isArray(session.questions)) ? session.questions : [];
    if (!qs.length) {
      if (UI.showToast) UI.showToast('출제할 문제가 없습니다. 출제 탭에서 프리셋이나 문항 수를 확인해 주세요.');
      return;
    }

    const sessionId = 'INAPP-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
    const playedAt = new Date().toISOString();
    const solvedRecords = [];
    let flushedCount = 0;
    let qIdx = 0;
    let closed = false;
    let showConcept = false;
    let stepBlankMode = false;
    let onKeyDownRef = null;
    let stepAdvanceTimer = null;
    let activeScratch = null;
    let requestedBrowserFs = false;

    if (opts.tryFullscreen !== false && canUseBrowserFullscreen() && !getFullscreenEl()) {
      requestedBrowserFs = enterBrowserFullscreen();
    }

    try {
      document.documentElement.classList.add('ia-fs-open');
    } catch (_) {}

    const AUTO_READ_STORE_KEY = 'mathbank_inapp_autoread_v1';
    let autoReadEnabled = true;
    try {
      const savedAr = global.localStorage.getItem(AUTO_READ_STORE_KEY);
      if (savedAr === '0' || savedAr === 'false') autoReadEnabled = false;
    } catch (_) {}
    let autoReadTimer = null;

    function setAutoReadEnabled(v) {
      autoReadEnabled = !!v;
      try { global.localStorage.setItem(AUTO_READ_STORE_KEY, autoReadEnabled ? '1' : '0'); } catch (_) {}
      if (!autoReadEnabled) stopSpeech();
    }

    let activeSpeechRole = '';

    function isSpeechActive() {
      return !!(MathBank.speech && typeof MathBank.speech.isSpeaking === 'function' && MathBank.speech.isSpeaking());
    }

    function isPromptSpeaking() {
      return (activeSpeechRole === 'prompt' && isSpeechActive()) || !!autoReadTimer;
    }

    function clearAutoReadTimer() {
      if (autoReadTimer) {
        clearTimeout(autoReadTimer);
        autoReadTimer = null;
      }
    }

    function stopSpeech() {
      clearAutoReadTimer();
      activeSpeechRole = '';
      try { if (MathBank.speech && MathBank.speech.stop) MathBank.speech.stop(); } catch (_) {}
    }

    function speakText(text, role) {
      clearAutoReadTimer();
      if (!text || !MathBank.speech || typeof MathBank.speech.speak !== 'function') return;
      activeSpeechRole = role || 'prompt';
      MathBank.speech.speak(text, true);
    }

    function bindTouchableSpeech(el, getTextFn, opts) {
      if (!el) return;
      const ignoreWhileSpeaking = !!(opts && opts.ignoreWhileSpeaking);
      const role = (opts && opts.role) || 'prompt';
      const trigger = function () {
        if (ignoreWhileSpeaking && isSpeechActive()) return;
        const txt = getTextFn();
        if (txt) speakText(txt, role);
      };
      el.addEventListener('click', trigger);
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          trigger();
        }
      });
    }

    function syncFsButtonUI() {
      const btn = document.getElementById('ia-fs-toggle');
      if (!btn) return;
      const isFs = !!getFullscreenEl();
      btn.textContent = isFs ? '🗗' : '⛶';
      btn.setAttribute('aria-label', isFs ? '전체화면 해제' : '브라우저 전체화면');
      btn.title = isFs ? '전체화면 해제' : '브라우저 전체화면';
    }

    function onFsChange() {
      syncFsButtonUI();
    }
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);

    function flushSolvedRecords(silent) {
      if (!solvedRecords.length || solvedRecords.length <= flushedCount) return 0;
      const countNow = solvedRecords.length;
      const isPartial = countNow < qs.length;
      const saveTitle = isPartial
        ? (session.title + ' (중도 ' + countNow + '/' + qs.length + '문)')
        : session.title;
      if (MathBank.state && typeof MathBank.state.recordInAppSolveEvent === 'function') {
        MathBank.state.recordInAppSolveEvent({
          childId: child.id,
          sessionId: sessionId,
          title: saveTitle,
          playedAt: playedAt,
          grade: session.grade,
          items: solvedRecords
        });
      }
      flushedCount = countNow;
      if (!silent && isPartial && UI.showToast) {
        UI.showToast('지금까지 푼 ' + countNow + '문제를 오답노트·통계에 저장했어요!');
      }
      return countNow;
    }

    function onPageHide() {
      flushSolvedRecords(true);
    }
    global.addEventListener('pagehide', onPageHide);

    function detachKeyListener() {
      if (activeScratch) {
        try { activeScratch.destroy(); } catch (_) {}
        activeScratch = null;
      }
      if (stepAdvanceTimer) {
        clearTimeout(stepAdvanceTimer);
        stepAdvanceTimer = null;
      }
      if (onKeyDownRef) {
        global.removeEventListener('keydown', onKeyDownRef);
        onKeyDownRef = null;
      }
    }

    function close(fromPopState, keepBrowserFs) {
      if (closed) return;
      closed = true;
      stopSpeech();
      detachKeyListener();
      global.removeEventListener('pagehide', onPageHide);
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
      flushSolvedRecords(false);
      root.innerHTML = '';
      try {
        document.documentElement.classList.remove('ia-fs-open');
      } catch (_) {}
      if (!keepBrowserFs && (requestedBrowserFs || getFullscreenEl())) {
        exitBrowserFullscreen();
      }
      if (UI.history && UI.history.unregisterModal) {
        UI.history.unregisterModal('inapp_solve', !!fromPopState);
      }
      if (opts.onDone) opts.onDone();
    }

    if (UI.history && UI.history.registerModal) {
      UI.history.registerModal('inapp_solve', function (fromPop) { close(fromPop, false); });
    }

    function bindHeaderActions() {
      const closeBtn = document.getElementById('ia-close-btn');
      if (closeBtn) closeBtn.addEventListener('click', function () { close(false, false); });

      const fsBtn = document.getElementById('ia-fs-toggle');
      if (fsBtn) {
        syncFsButtonUI();
        fsBtn.addEventListener('click', function () {
          if (getFullscreenEl()) {
            exitBrowserFullscreen();
          } else {
            requestedBrowserFs = true;
            enterBrowserFullscreen();
          }
        });
      }
    }

    function buildRewardStarsSVG(earned) {
      function oneStar(idx, filled, extraClass) {
        const gid = 'iaStarGold_' + idx;
        const fill = filled ? ('url(#' + gid + ')') : '#E2E8F0';
        const stroke = filled ? '#D97706' : '#CBD5E1';
        return (
          '<svg class="ia-reward-star ' + (filled ? 'is-earned' : 'is-empty') + ' ' + extraClass + '" viewBox="0 0 48 48" aria-hidden="true">' +
            (filled
              ? '<defs><linearGradient id="' + gid + '" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#FDE047"/><stop offset="100%" stop-color="#F59E0B"/></linearGradient></defs>'
              : '') +
            '<path d="M24 4.5l5.7 11.55 12.75 1.86-9.22 8.99 2.18 12.7L24 33.6l-11.41 6 2.18-12.7-9.22-8.99 12.75-1.86L24 4.5z" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2.4" stroke-linejoin="round"/>' +
          '</svg>'
        );
      }
      return (
        '<div class="ia-reward-stars" aria-label="별 ' + earned + '개 획득">' +
          oneStar(1, earned >= 1, 'is-side') +
          oneStar(2, earned >= 2, 'is-center') +
          oneStar(3, earned >= 3, 'is-side') +
        '</div>'
      );
    }

    function buildPraiseStampSVG(tier) {
      let color = '#EA580C';
      let bg = '#FFF7ED';
      let line1 = '끝까지';
      let line2 = '해냈어요';
      if (tier === 3) {
        color = '#DC2626';
        bg = '#FEF2F2';
        line1 = '참 잘했어요';
        line2 = '최고예요';
      } else if (tier === 2) {
        color = '#2563EB';
        bg = '#EFF6FF';
        line1 = '잘하고';
        line2 = '있어요';
      }
      return (
        '<div class="ia-reward-stamp" aria-label="' + line1 + ' ' + line2 + ' 도장">' +
          '<svg viewBox="0 0 120 120" aria-hidden="true">' +
            '<circle cx="60" cy="60" r="54" fill="' + bg + '" stroke="' + color + '" stroke-width="4"/>' +
            '<circle cx="60" cy="60" r="46" fill="none" stroke="' + color + '" stroke-width="1.8" stroke-dasharray="4 3"/>' +
            '<path d="M60 18l2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8L60 18z" fill="' + color + '"/>' +
            '<text x="60" y="61" text-anchor="middle" fill="' + color + '" font-size="16" font-weight="900" font-family="inherit">' + line1 + '</text>' +
            '<text x="60" y="82" text-anchor="middle" fill="' + color + '" font-size="14" font-weight="800" font-family="inherit">' + line2 + '</text>' +
          '</svg>' +
        '</div>'
      );
    }

    function renderSummary() {
      stopSpeech();
      detachKeyListener();
      flushSolvedRecords(true);

      let okN = 0, unsureN = 0, wrongN = 0;
      const wrongQs = [];
      solvedRecords.forEach(function (r, idx) {
        if (r.result === 'wrong') {
          wrongN++;
          if (qs[idx]) wrongQs.push(qs[idx]);
        } else if (r.result === 'unsure') {
          unsureN++;
        } else {
          okN++;
        }
      });
      const total = solvedRecords.length || 1;
      const solvedRightN = okN + unsureN;
      const acc = Math.round((solvedRightN / total) * 100);

      let rewardTier = 1;
      let headline = '끝까지 포기하지 않았어요!';
      let subline = '다시 도전할 문제 ' + wrongN + '개를 차근차근 풀어 볼까요?';
      if (wrongN === 0) {
        rewardTier = 3;
        headline = total + '문제 모두 해결! 멋져요!';
        subline = '끝까지 집중해서 스스로 해냈어요.';
      } else if (acc >= 50) {
        rewardTier = 2;
        headline = total + '문제 끝까지 완료!';
        subline = '다시 도전할 문제 ' + wrongN + '개를 한 번 더 풀어 볼까요?';
      }

      if (MathBank.sound) {
        if (MathBank.sound.playVictory) MathBank.sound.playVictory();
        if (rewardTier === 3 && MathBank.sound.burstConfetti) MathBank.sound.burstConfetti(32);
      }

      const fsToggleHTML = canUseBrowserFullscreen()
        ? '<button type="button" class="ia-fs-tool-btn" id="ia-fs-toggle" aria-label="전체화면 전환">⛶</button>'
        : '';

      const actionsHTML = wrongQs.length > 0
        ? (
            '<button type="button" class="mb-btn-primary ia-span-full" id="ia-btn-retry-wrong">틀린 문제 다시 풀기 (' + wrongQs.length + '문제)</button>' +
            '<button type="button" class="mb-btn-soft" id="ia-btn-reroll">새 랜덤 문제 풀기</button>' +
            '<button type="button" class="mb-btn-surface" id="ia-btn-done">끝내기</button>'
          )
        : (
            '<button type="button" class="mb-btn-primary ia-span-full" id="ia-btn-reroll">새 랜덤 문제 풀기</button>' +
            '<button type="button" class="mb-btn-surface ia-span-full" id="ia-btn-done">끝내기</button>'
          );

      root.innerHTML =
        '<div class="ia-fs-backdrop" id="ia-backdrop">' +
          '<div class="ia-fs-sheet" role="dialog" aria-modal="true" aria-label="인앱풀기 완료">' +
            '<header class="ia-fs-head">' +
              '<div class="ia-fs-head-row">' +
                '<div class="ia-fs-title-wrap">' +
                  '<h2 class="ia-fs-title">인앱풀기 완료 · ' + esc(child.name) + '</h2>' +
                '</div>' +
                '<div class="ia-fs-head-actions">' +
                  fsToggleHTML +
                  '<button type="button" class="ia-fs-close-btn" id="ia-close-btn">✕ 닫기</button>' +
                '</div>' +
              '</div>' +
              '<div class="ia-prog-track"><div class="ia-prog-fill" style="width:100%;"></div></div>' +
            '</header>' +
            '<div class="ia-fs-summary-body is-child-center">' +
              '<div class="ia-child-summary-card">' +
                '<div class="ia-res-hero ia-res-reward">' +
                  '<div class="ia-res-session-title">' + esc(session.title) + '</div>' +
                  '<div class="ia-reward-visual">' +
                    buildRewardStarsSVG(rewardTier) +
                    buildPraiseStampSVG(rewardTier) +
                  '</div>' +
                  '<div class="ia-res-headline">' + esc(headline) + '</div>' +
                  '<div class="ia-res-subline">' + esc(subline) + '</div>' +
                '</div>' +
                '<div class="ia-summary-actions">' +
                  actionsHTML +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      bindHeaderActions();
      document.getElementById('ia-btn-done').addEventListener('click', function () { close(false, false); });
      document.getElementById('ia-btn-reroll').addEventListener('click', function () {
        const keepFs = !!getFullscreenEl();
        close(false, keepFs);
        if (opts.onReplayRandom) opts.onReplayRandom();
      });

      const retryBtn = document.getElementById('ia-btn-retry-wrong');
      if (retryBtn && wrongQs.length > 0) {
        retryBtn.addEventListener('click', function () {
          const keepFs = !!getFullscreenEl();
          const baseTitle = String(session.title || '인앱 문제 풀기').replace(/\s*·\s*오답 다시 풀기$/, '');
          const retrySession = {
            seed: makeFreshRandomSeed(),
            grade: session.grade,
            title: baseTitle + ' · 오답 다시 풀기',
            includeConcept: !!session.includeConcept,
            unitIds: Array.isArray(session.unitIds) ? session.unitIds.slice() : [],
            unitLessonMap: session.unitLessonMap || {},
            questions: wrongQs.map(function (origQ) {
              return Object.assign({}, origQ, { _reviewTag: '다시 도전' });
            })
          };
          close(false, keepFs);
          openInAppSolveModal({
            child: child,
            session: retrySession,
            tryFullscreen: keepFs || opts.tryFullscreen !== false,
            onReplayRandom: opts.onReplayRandom,
            onGoStats: opts.onGoStats,
            onDone: opts.onDone
          });
        });
      }
    }

    function renderQuestion(optSilent) {
      stopSpeech();
      detachKeyListener();

      const q = qs[qIdx];
      let answered = false;
      let retryUsed = false;
      let selectedVal = null;
      let typed = '';
      let hintIdx = 0;

      const pct = Math.round(((qIdx) / qs.length) * 100);
      const isChoice = q.inputType === 'choice' && Array.isArray(q.choices) && q.choices.length >= 2;
      const isCompare = q.inputType === 'compare';
      const hasCalcSteps = q.inputType === 'calc-steps' && Array.isArray(q.calcSteps) && q.calcSteps.length > 0;
      const useStepBlanks = hasCalcSteps && !!stepBlankMode;
      const useDirectMode = hasCalcSteps && !useStepBlanks;
      const isCalcSteps = useStepBlanks;
      const isDivRem = q.inputType === 'div-rem' || (useDirectMode && !!q.hasRemainderInput);
      const isDecimal = q.inputType === 'decimal';
      const isMultiSlot = q.inputType === 'multi-slot' && Array.isArray(q.slots) && q.slots.length >= 2;
      const isFraction = q.inputType === 'fraction';
      const isChipPad = q.inputType === 'chip-pad' && Array.isArray(q.chips) && q.chips.length > 0;
      const isEquation = q.inputType === 'equation';
      const unitTxt = q.answerUnit || q.unit || '';
      const normA = normalizeAns(q.answer);
      const normUnit = normalizeAns(unitTxt);
      const strippedA = (normUnit && normA.endsWith(normUnit)) ? normA.slice(0, -normUnit.length) : normA;
      const isPureDigits = !isChoice && !isCompare && !isCalcSteps && !isDivRem && !isDecimal && !isMultiSlot && !isFraction && !isChipPad && !isEquation && (useDirectMode || /^\d+$/.test(normA) || /^\d+$/.test(strippedA));

      let stepIdx = 0;
      const stepFilled = {};
      let stepWrongIdx = -1;
      let stepMistakes = 0;
      let qrActive = 'q';
      let qTyped = '';
      let rTyped = '';

      let visualHTML = '';
      if (isCalcSteps && MathBank.problemCard && MathBank.problemCard.renderVisualHTML) {
        visualHTML = MathBank.problemCard.renderVisualHTML(q, {
          stepState: { activeStep: 0, filled: stepFilled, typed: '', wrongStep: -1, solved: false }
        });
      } else if (useDirectMode && q.visual && MathBank.visuals && MathBank.visuals.render) {
        if (q.visual.type === 'long-division' && q.visual.spec) {
          visualHTML = MathBank.visuals.render({
            type: 'long-division',
            spec: q.visual.spec,
            compact: true,
            showBoxes: false
          });
        } else if (q.visual.type === 'vertical-steps' && q.visual.spec) {
          visualHTML = MathBank.visuals.render({
            type: 'vertical-calc',
            op: q.visual.spec.op,
            a: q.visual.spec.a,
            b: q.visual.spec.b,
            compact: false
          });
        } else {
          visualHTML = MathBank.visuals.render(q.visual);
        }
      } else {
        visualHTML = (q.visual && MathBank.visuals && MathBank.visuals.render)
          ? MathBank.visuals.render(q.visual)
          : (q.drillHTML || '');
      }

      const displayPrompt = (useDirectMode && q.visual)
        ? (q.visual.type === 'long-division'
            ? (q.hasRemainderInput ? '나눗셈의 몫과 나머지를 구해 보세요.' : '나눗셈을 계산해 보세요.')
            : (q.visual.type === 'vertical-steps' ? '계산해 보세요.' : (q.prompt || '문제를 풀어 보세요.')))
        : (q.prompt || '문제를 풀어 보세요.');

      const modeToggleHTML = hasCalcSteps
        ? '<div class="sp-mode-toggle-row"><button type="button" class="sp-mode-toggle-btn" id="ia-step-mode-toggle">' +
            (useStepBlanks ? '📝 바로 답 입력' : '🧩 단계 빈칸') +
          '</button></div>'
        : '';

      const conceptHTML = buildConceptHTML(session, q);
      const hints = (Array.isArray(q.hints) ? q.hints.filter(Boolean) : []).slice(0, 2);
      const unitObj = (q.unitId && MathBank.curriculum && MathBank.curriculum.getUnit)
        ? MathBank.curriculum.getUnit(q.unitId)
        : null;
      const spAvail = !!(MathBank.scratchpad && typeof MathBank.scratchpad.mount === 'function');
      const spInitiallyOn = spAvail && MathBank.scratchpad.isEnabled();

      let inputHTML = '';
      if (isChoice) {
        const isShortGrid = q.choices.length >= 2 && q.choices.length <= 4 && q.choices.every(function (c) {
          return String(c == null ? '' : c).trim().length <= 14;
        });
        inputHTML =
          '<div class="ia-choice-list' + (isShortGrid ? ' is-grid2' : '') + '" id="ia-choices">' +
            q.choices.map(function (c, i) {
              return (
                '<button type="button" class="ia-choice-btn" data-ia-choice="' + esc(c) + '">' +
                  '<span class="ia-choice-num">' + (CIRCLED_NUMS[i] || (i + 1)) + '</span>' +
                  '<span class="ia-choice-txt">' + esc(c) + '</span>' +
                '</button>'
              );
            }).join('') +
          '</div>' +
          '<button type="button" class="mb-btn-primary mb-btn-block ia-submit-btn" id="ia-submit-btn" disabled>정답 확인</button>';
      } else if (isCompare) {
        const cmpChoices = (Array.isArray(q.choices) && q.choices.length >= 2) ? q.choices : ['>', '=', '<'];
        inputHTML =
          '<div class="ia-compare-grid" id="ia-choices" style="grid-template-columns:repeat(' + cmpChoices.length + ',1fr);">' +
            cmpChoices.map(function (sym) {
              return '<button type="button" class="ia-compare-btn" data-ia-choice="' + esc(sym) + '">' + esc(sym) + '</button>';
            }).join('') +
          '</div>' +
          '<button type="button" class="mb-btn-primary mb-btn-block ia-submit-btn" id="ia-submit-btn" disabled>정답 확인</button>';
      } else if (isCalcSteps) {
        const firstStep = q.calcSteps[0];
        const okLbl = q.calcSteps.length > 1 ? '다음 칸 ↵' : '정답 확인';
        inputHTML =
          modeToggleHTML +
          '<div class="ia-step-status" id="ia-step-status">과정 1 / ' + q.calcSteps.length + ' · ' + esc(firstStep.label || '빈칸 입력') + '</div>' +
          '<div class="ia-num-display is-empty tnum" id="ia-num-disp">' +
            '<span id="ia-num-val">빈칸 입력</span>' +
          '</div>' +
          '<div class="ia-keypad" id="ia-keypad">' +
            ['1','2','3','4','5','6','7','8','9'].map(function (n) {
              return '<button type="button" class="ia-kp-btn tnum" data-kp="' + n + '">' + n + '</button>';
            }).join('') +
            '<button type="button" class="ia-kp-btn is-del" data-kp="del">⌫ 지움</button>' +
            '<button type="button" class="ia-kp-btn tnum" data-kp="0">0</button>' +
            '<button type="button" class="ia-kp-btn is-ok" id="ia-kp-ok" data-kp="ok">' + okLbl + '</button>' +
          '</div>';
      } else if (isDivRem) {
        inputHTML =
          modeToggleHTML +
          '<div class="ia-qr-bar" id="ia-qr-bar">' +
            '<button type="button" class="ia-qr-slot is-active" data-qr-slot="q">' +
              '<span class="ia-qr-lbl">몫</span>' +
              '<span class="ia-qr-val tnum" id="ia-qr-q">?</span>' +
            '</button>' +
            '<span class="ia-qr-dots">…</span>' +
            '<button type="button" class="ia-qr-slot" data-qr-slot="r">' +
              '<span class="ia-qr-lbl">나머지</span>' +
              '<span class="ia-qr-val tnum" id="ia-qr-r">?</span>' +
            '</button>' +
          '</div>' +
          '<div class="ia-keypad" id="ia-keypad">' +
            ['1','2','3','4','5','6','7','8','9'].map(function (n) {
              return '<button type="button" class="ia-kp-btn tnum" data-kp="' + n + '">' + n + '</button>';
            }).join('') +
            '<button type="button" class="ia-kp-btn is-del" data-kp="del">⌫ 지움</button>' +
            '<button type="button" class="ia-kp-btn tnum" data-kp="0">0</button>' +
            '<button type="button" class="ia-kp-btn is-ok" id="ia-kp-ok" data-kp="ok">다음 칸 ↵</button>' +
          '</div>';
      } else if (isDecimal) {
        inputHTML =
          '<div class="ia-num-display is-empty tnum" id="ia-num-disp">' +
            '<span id="ia-num-val">소수 입력</span>' +
            (unitTxt ? '<span class="ia-num-unit">' + esc(unitTxt) + '</span>' : '') +
          '</div>' +
          '<div class="ia-keypad is-decimal" id="ia-keypad">' +
            ['1','2','3','4','5','6','7','8','9'].map(function (n) {
              return '<button type="button" class="ia-kp-btn tnum" data-kp="' + n + '">' + n + '</button>';
            }).join('') +
            '<button type="button" class="ia-kp-btn is-dot" data-kp=".">.</button>' +
            '<button type="button" class="ia-kp-btn tnum" data-kp="0">0</button>' +
            '<button type="button" class="ia-kp-btn is-del" data-kp="del">⌫ 지움</button>' +
          '</div>' +
          '<button type="button" class="mb-btn-primary mb-btn-block ia-submit-btn" id="ia-submit-btn" disabled>정답 확인</button>';
      } else if (isMultiSlot) {
        inputHTML =
          '<div class="ia-mslot-bar" id="ia-mslot-bar">' +
            q.slots.map(function (s, idx) {
              return (
                '<button type="button" class="ia-mslot-item' + (idx === 0 ? ' is-active' : '') + '" data-mslot-idx="' + idx + '">' +
                  '<span class="ia-mslot-val tnum" id="ia-mslot-val-' + idx + '">?</span>' +
                  (s.label ? '<span class="ia-mslot-unit">' + esc(s.label) + '</span>' : '') +
                '</button>'
              );
            }).join('') +
          '</div>' +
          '<div class="ia-keypad" id="ia-keypad">' +
            ['1','2','3','4','5','6','7','8','9'].map(function (n) {
              return '<button type="button" class="ia-kp-btn tnum" data-kp="' + n + '">' + n + '</button>';
            }).join('') +
            '<button type="button" class="ia-kp-btn is-del" data-kp="del">⌫ 지움</button>' +
            '<button type="button" class="ia-kp-btn tnum" data-kp="0">0</button>' +
            '<button type="button" class="ia-kp-btn is-ok" id="ia-kp-ok" data-kp="ok">다음 칸 ↵</button>' +
          '</div>';
      } else if (isFraction) {
        const hasFracWhole = String(q.answer || '').trim().indexOf(' ') !== -1;
        const initFocus = (q.fractionFocus === 'num' || (hasFracWhole && q.fractionFocus === 'whole')) ? q.fractionFocus : 'den';
        inputHTML =
          '<div class="ia-frac-wrap" id="ia-frac-bar">' +
            (hasFracWhole
              ? '<button type="button" class="ia-frac-slot is-whole' + (initFocus === 'whole' ? ' is-active' : '') + '" data-frac-slot="whole">' +
                  '<span class="ia-frac-lbl">자연수</span>' +
                  '<span class="ia-frac-val tnum" id="ia-frac-whole">?</span>' +
                '</button>'
              : '') +
            '<div class="ia-frac-stack">' +
              '<button type="button" class="ia-frac-slot' + (initFocus === 'num' ? ' is-active' : '') + '" data-frac-slot="num">' +
                '<span class="ia-frac-lbl">분자</span>' +
                '<span class="ia-frac-val tnum" id="ia-frac-num">?</span>' +
              '</button>' +
              '<span class="ia-frac-line"></span>' +
              '<button type="button" class="ia-frac-slot' + (initFocus === 'den' ? ' is-active' : '') + '" data-frac-slot="den">' +
                '<span class="ia-frac-lbl">분모</span>' +
                '<span class="ia-frac-val tnum" id="ia-frac-den">?</span>' +
              '</button>' +
            '</div>' +
            '<button type="button" class="ia-frac-toggle" id="ia-frac-toggle">분자 ↔ 분모</button>' +
          '</div>' +
          '<div class="ia-keypad" id="ia-keypad">' +
            ['1','2','3','4','5','6','7','8','9'].map(function (n) {
              return '<button type="button" class="ia-kp-btn tnum" data-kp="' + n + '">' + n + '</button>';
            }).join('') +
            '<button type="button" class="ia-kp-btn is-del" data-kp="del">⌫ 지움</button>' +
            '<button type="button" class="ia-kp-btn tnum" data-kp="0">0</button>' +
            '<button type="button" class="ia-kp-btn is-ok" id="ia-kp-ok" data-kp="ok">다음 칸 ↵</button>' +
          '</div>';
      } else if (isChipPad) {
        inputHTML =
          '<div class="ia-chip-display">' +
            '<div class="ia-chip-picked is-empty" id="ia-chip-picked">아래 칩을 눌러 답을 완성하세요</div>' +
            '<div class="ia-chip-actions">' +
              '<button type="button" class="ia-mini-act-btn" id="ia-chip-back">⌫</button>' +
              '<button type="button" class="ia-mini-act-btn" id="ia-chip-clear">전체 지움</button>' +
            '</div>' +
          '</div>' +
          '<div class="ia-chip-grid" id="ia-chip-grid">' +
            q.chips.map(function (chip) {
              return '<button type="button" class="ia-chip-btn" data-ia-chip="' + esc(chip) + '">' + esc(chip) + '</button>';
            }).join('') +
          '</div>' +
          '<button type="button" class="mb-btn-primary mb-btn-block ia-submit-btn" id="ia-submit-btn" disabled>정답 확인</button>';
      } else if (isEquation) {
        const eqOps = (Array.isArray(q.ops) && q.ops.length) ? q.ops : ['+', '−', '='];
        inputHTML =
          '<div class="ia-eq-display">' +
            '<div class="ia-eq-text is-empty tnum" id="ia-eq-text">식 입력<span class="ia-eq-cursor"></span></div>' +
            '<div class="ia-chip-actions">' +
              '<button type="button" class="ia-mini-act-btn" id="ia-eq-back">⌫</button>' +
              '<button type="button" class="ia-mini-act-btn" id="ia-eq-clear">전체 지움</button>' +
            '</div>' +
          '</div>' +
          '<div class="ia-eq-ops" id="ia-eq-ops">' +
            eqOps.map(function (op) {
              return '<button type="button" class="ia-eq-op-btn" data-ia-op="' + esc(op) + '">' + esc(op) + '</button>';
            }).join('') +
          '</div>' +
          '<div class="ia-keypad" id="ia-keypad">' +
            ['1','2','3','4','5','6','7','8','9'].map(function (n) {
              return '<button type="button" class="ia-kp-btn tnum" data-kp="' + n + '">' + n + '</button>';
            }).join('') +
            '<button type="button" class="ia-kp-btn is-del" data-kp="del">⌫ 지움</button>' +
            '<button type="button" class="ia-kp-btn tnum" data-kp="0">0</button>' +
            '<button type="button" class="ia-kp-btn is-ok" data-kp="ok">정답 확인</button>' +
          '</div>';
      } else if (isPureDigits) {
        inputHTML =
          modeToggleHTML +
          '<div class="ia-num-display is-empty tnum" id="ia-num-disp">' +
            '<span id="ia-num-val">정답 입력</span>' +
            (unitTxt ? '<span class="ia-num-unit">' + esc(unitTxt) + '</span>' : '') +
          '</div>' +
          '<div class="ia-keypad" id="ia-keypad">' +
            ['1','2','3','4','5','6','7','8','9'].map(function (n) {
              return '<button type="button" class="ia-kp-btn tnum" data-kp="' + n + '">' + n + '</button>';
            }).join('') +
            '<button type="button" class="ia-kp-btn is-del" data-kp="del">⌫ 지움</button>' +
            '<button type="button" class="ia-kp-btn tnum" data-kp="0">0</button>' +
            '<button type="button" class="ia-kp-btn is-ok" data-kp="ok">정답 확인</button>' +
          '</div>';
      } else {
        inputHTML =
          '<div class="mb-field">' +
            '<input type="text" class="mb-input ia-text-input" id="ia-text-input" placeholder="정답을 입력하세요' + (unitTxt ? (' (' + esc(unitTxt) + ')') : '') + '" autocomplete="off" />' +
          '</div>' +
          '<button type="button" class="mb-btn-primary mb-btn-block ia-submit-btn" id="ia-submit-btn">정답 확인</button>';
      }

      const fsToggleHTML = canUseBrowserFullscreen()
        ? '<button type="button" class="ia-fs-tool-btn" id="ia-fs-toggle" aria-label="전체화면 전환">⛶</button>'
        : '';

      root.innerHTML =
        '<div class="ia-fs-backdrop" id="ia-backdrop">' +
          '<div class="ia-fs-sheet" id="ia-fs-sheet" role="dialog" aria-modal="true" aria-label="인앱 문제 풀기">' +
            '<header class="ia-fs-head">' +
              '<div class="ia-fs-head-row">' +
                '<div class="ia-fs-title-wrap">' +
                  '<h2 class="ia-fs-title">' + esc(session.title) + '</h2>' +
                  '<span class="ia-fs-counter tnum">' + (qIdx + 1) + ' / ' + qs.length + '</span>' +
                '</div>' +
                '<div class="ia-fs-head-actions">' +
                  fsToggleHTML +
                  '<button type="button" class="ia-fs-close-btn" id="ia-close-btn">✕ 끝내기</button>' +
                '</div>' +
              '</div>' +
              '<div class="ia-prog-track"><div class="ia-prog-fill" style="width:' + pct + '%;"></div></div>' +
            '</header>' +
            '<div class="ia-fs-body">' +
              '<section class="ia-fs-question-pane" id="ia-question-pane">' +
                '<div class="ia-q-scroll">' +
                  '<div class="ia-meta-bar">' +
                    '<div class="ia-tags">' +
                      '<span class="ia-tag">' + esc(q.sectionLabel || (q.isPureDrill ? '연산' : '단원')) + '</span>' +
                      (q.level ? '<span class="ia-tag">Lv.' + q.level + '</span>' : '') +
                      (unitObj ? '<span class="ia-tag">' + esc(unitObj.shortTitle) + '</span>' : '') +
                      (q._reviewTag ? '<span class="ia-tag is-wrong">' + esc(q._reviewTag) + '</span>' : '') +
                    '</div>' +
                    '<div class="ia-q-tools">' +
                      '<button type="button" class="ia-tool-chip' + (autoReadEnabled ? ' is-active' : '') + '" id="ia-autoread-btn" aria-pressed="' + (autoReadEnabled ? 'true' : 'false') + '">' + (autoReadEnabled ? '🔊 자동읽기 ON' : '🔇 자동읽기 OFF') + '</button>' +
                      '<button type="button" class="ia-tts-btn" id="ia-tts-btn">듣기</button>' +
                      (spAvail
                        ? '<button type="button" class="ia-tool-chip' + (spInitiallyOn ? ' is-active' : '') + '" id="ia-scratch-btn" aria-pressed="' + (spInitiallyOn ? 'true' : 'false') + '">✏️ 연습장</button>'
                        : '') +
                      (conceptHTML
                        ? '<button type="button" class="ia-tool-chip" id="ia-concept-toggle">' + (showConcept ? '▲ 개념' : '개념') + '</button>'
                        : '') +
                      (hints.length
                        ? '<button type="button" class="ia-tool-chip" id="ia-hint-btn">힌트 0/' + hints.length + '</button>'
                        : '') +
                    '</div>' +
                  '</div>' +
                  (conceptHTML
                    ? '<div id="ia-concept-wrap"' + (showConcept ? '' : ' style="display:none;"') + '>' + conceptHTML + '</div>'
                    : '') +
                  '<div class="ia-q-card" id="ia-q-card" role="button" tabindex="0" aria-label="문제 다시 듣기" style="cursor:pointer;touch-action:manipulation;">' +
                    '<div class="ia-q-prompt">' + displayPrompt + '</div>' +
                    (visualHTML ? '<div class="ia-q-visual" id="ia-q-visual">' + visualHTML + '</div>' : '') +
                  '</div>' +
                  (hints.length
                    ? '<div class="ia-hint-box" id="ia-hint-box" role="button" tabindex="0" aria-label="힌트 다시 듣기" style="display:none;cursor:pointer;touch-action:manipulation;"></div>'
                    : '') +
                '</div>' +
              '</section>' +
              '<section class="ia-fs-answer-pane" id="ia-answer-pane">' +
                '<div class="ia-retry-banner" id="ia-retry-banner" style="display:none;"></div>' +
                '<div class="ia-input-area" id="ia-input-area">' + inputHTML + '</div>' +
                '<div class="ia-result-area" id="ia-result-area" style="display:none;">' +
                  '<div class="ia-fb" id="ia-fb"></div>' +
                  '<div class="ia-exp-box" id="ia-exp"></div>' +
                  '<button type="button" class="mb-btn-primary mb-btn-block ia-next-btn" id="ia-next-btn">' + (qIdx + 1 < qs.length ? '다음 문제' : '결과 보기') + '</button>' +
                '</div>' +
              '</section>' +
            '</div>' +
          '</div>' +
        '</div>';

      bindHeaderActions();
      if (MathBank.problemCard && typeof MathBank.problemCard.scheduleFit === 'function') {
        MathBank.problemCard.scheduleFit(root);
      }

      const sheetEl = document.getElementById('ia-fs-sheet');
      const qPaneEl = document.getElementById('ia-question-pane');
      const cardEl = document.getElementById('ia-q-card');
      const scratchBtn = document.getElementById('ia-scratch-btn');
      if (spAvail && qPaneEl) {
        activeScratch = MathBank.scratchpad.mount({
          hostEl: qPaneEl,
          toolbarHostEl: sheetEl,
          containerEl: sheetEl,
          initialOpen: spInitiallyOn,
          progressPct: pct,
          onSpeak: function () {
            speakText(getPromptSpeechText());
          },
          onOpenChange: function (isOn) {
            if (scratchBtn) {
              scratchBtn.classList.toggle('is-active', isOn);
              scratchBtn.setAttribute('aria-pressed', isOn ? 'true' : 'false');
            }
            if (MathBank.problemCard && typeof MathBank.problemCard.scheduleFit === 'function') {
              MathBank.problemCard.scheduleFit(root);
            }
          }
        });
        if (scratchBtn) {
          scratchBtn.addEventListener('click', function () {
            if (activeScratch) activeScratch.toggle();
          });
        }
      }

      const stepModeToggleBtn = document.getElementById('ia-step-mode-toggle');
      if (stepModeToggleBtn) {
        stepModeToggleBtn.addEventListener('click', function () {
          stepBlankMode = !stepBlankMode;
          renderQuestion(true);
        });
      }

      function getPromptSpeechText() {
        if (MathBank.speech && typeof MathBank.speech.getPromptSpeechText === 'function') {
          return MathBank.speech.getPromptSpeechText(q);
        }
        return stripHtml(displayPrompt) || q.speechText || '';
      }

      const autoReadBtn = document.getElementById('ia-autoread-btn');
      if (autoReadBtn) {
        autoReadBtn.addEventListener('click', function () {
          setAutoReadEnabled(!autoReadEnabled);
          autoReadBtn.textContent = autoReadEnabled ? '🔊 자동읽기 ON' : '🔇 자동읽기 OFF';
          autoReadBtn.classList.toggle('is-active', autoReadEnabled);
          autoReadBtn.setAttribute('aria-pressed', autoReadEnabled ? 'true' : 'false');
          if (autoReadEnabled) {
            speakText(getPromptSpeechText());
          }
        });
      }

      document.getElementById('ia-tts-btn').addEventListener('click', function () {
        speakText(getPromptSpeechText());
      });

      bindTouchableSpeech(cardEl, getPromptSpeechText, { ignoreWhileSpeaking: true, role: 'prompt' });

      if (autoReadEnabled && !optSilent) {
        const isSoundMuted = MathBank.sound && typeof MathBank.sound.isMuted === 'function' && MathBank.sound.isMuted();
        if (!isSoundMuted) {
          autoReadTimer = setTimeout(function () {
            autoReadTimer = null;
            const txt = getPromptSpeechText();
            if (txt) speakText(txt, 'prompt');
          }, 120);
        }
      }

      const conceptBtn = document.getElementById('ia-concept-toggle');
      const conceptWrap = document.getElementById('ia-concept-wrap');
      if (conceptBtn && conceptWrap) {
        conceptBtn.addEventListener('click', function () {
          showConcept = !showConcept;
          conceptWrap.style.display = showConcept ? 'block' : 'none';
          conceptBtn.textContent = showConcept ? '▲ 개념' : '개념';
        });
      }

      const hintBtn = document.getElementById('ia-hint-btn');
      const hintBox = document.getElementById('ia-hint-box');
      let currentHintText = '';
      if (hintBtn && hintBox && hints.length) {
        hintBtn.addEventListener('click', function () {
          if (answered) return;
          const h = hints[Math.min(hintIdx, hints.length - 1)];
          if (hintIdx < hints.length) hintIdx++;
          currentHintText = h;
          hintBtn.textContent = '힌트 ' + hintIdx + '/' + hints.length;
          hintBtn.classList.remove('is-highlight');
          hintBox.style.display = 'block';
          hintBox.textContent = '힌트 ' + hintIdx + ': ' + h;
          if (MathBank.sound && MathBank.sound.playHint) MathBank.sound.playHint();
          speakText(h, 'hint');
        });
        bindTouchableSpeech(hintBox, function () { return currentHintText; }, { ignoreWhileSpeaking: true, role: 'hint' });
      }

      let resetInputForRetry = function () {};

      function gradeSubmission(userAns) {
        if (answered) return;
        const isEmptyAns = Array.isArray(userAns)
          ? userAns.every(function (v) { return !normalizeAns(v); })
          : !normalizeAns(userAns);
        if (isEmptyAns) return;
        stopSpeech();

        const ok = isCorrectAnswer(userAns, q);
        const retryBanner = document.getElementById('ia-retry-banner');

        if (!ok && !retryUsed) {
          retryUsed = true;
          if (MathBank.sound && MathBank.sound.playWrong) MathBank.sound.playWrong();
          if (retryBanner) {
            retryBanner.textContent = hints.length
              ? '조금 아쉽네요! 힌트를 보고 한 번 더 생각해 볼까요?'
              : '조금 아쉽네요! 한 번 더 생각해 볼까요?';
            retryBanner.style.display = 'block';
            retryBanner.classList.remove('is-shake');
            void retryBanner.offsetWidth;
            retryBanner.classList.add('is-shake');
          }
          if (hintBtn && hintIdx < hints.length) {
            hintBtn.classList.add('is-highlight');
          }
          resetInputForRetry();
          return;
        }

        answered = true;
        if (retryBanner) retryBanner.style.display = 'none';
        if (hintBtn) hintBtn.classList.remove('is-highlight');
        const modeTogEl = document.getElementById('ia-step-mode-toggle');
        if (modeTogEl) modeTogEl.style.display = 'none';

        const usedHint = hintIdx > 0;
        const outcome = ok ? ((usedHint || retryUsed) ? 'unsure' : 'correct') : 'wrong';

        solvedRecords.push(formatRecordItem(q, outcome, session.grade, qIdx));

        if (isChoice || isCompare) {
          root.querySelectorAll('[data-ia-choice]').forEach(function (b) {
            b.disabled = true;
            const v = b.getAttribute('data-ia-choice');
            if (isCorrectAnswer(v, q)) b.classList.add('is-correct');
            else if (v === selectedVal && !ok) b.classList.add('is-wrong');
          });
          const sb = document.getElementById('ia-submit-btn');
          if (sb) sb.style.display = 'none';
        } else if (isCalcSteps) {
          const kp = document.getElementById('ia-keypad');
          if (kp) kp.style.display = 'none';
          const stEl = document.getElementById('ia-step-status');
          if (stEl) stEl.style.display = 'none';
          const dispEl = document.getElementById('ia-num-disp');
          if (dispEl) dispEl.style.display = 'none';
          const visEl = document.getElementById('ia-q-visual');
          if (visEl && MathBank.problemCard && MathBank.problemCard.renderVisualHTML) {
            const target = visEl.querySelector('.pc-fit-inner') || visEl;
            target.innerHTML = MathBank.problemCard.renderVisualHTML(q, {
              stepState: { activeStep: -1, filled: stepFilled, typed: '', wrongStep: -1, solved: true }
            });
          }
        } else if (isDivRem) {
          const kp = document.getElementById('ia-keypad');
          if (kp) kp.style.display = 'none';
          root.querySelectorAll('[data-qr-slot]').forEach(function (b) { b.disabled = true; });
        } else if (isDecimal) {
          const kp = document.getElementById('ia-keypad');
          if (kp) kp.style.display = 'none';
          const sb = document.getElementById('ia-submit-btn');
          if (sb) sb.style.display = 'none';
        } else if (isMultiSlot) {
          const kp = document.getElementById('ia-keypad');
          if (kp) kp.style.display = 'none';
          root.querySelectorAll('[data-mslot-idx]').forEach(function (b) { b.disabled = true; });
        } else if (isFraction) {
          const kp = document.getElementById('ia-keypad');
          if (kp) kp.style.display = 'none';
          root.querySelectorAll('[data-frac-slot]').forEach(function (b) { b.disabled = true; });
          const tg = document.getElementById('ia-frac-toggle');
          if (tg) tg.style.display = 'none';
        } else if (isChipPad) {
          const cg = document.getElementById('ia-chip-grid');
          if (cg) cg.style.display = 'none';
          const sb = document.getElementById('ia-submit-btn');
          if (sb) sb.style.display = 'none';
          ['ia-chip-back', 'ia-chip-clear'].forEach(function (id) {
            const btn = document.getElementById(id);
            if (btn) btn.style.display = 'none';
          });
        } else if (isEquation) {
          const kp = document.getElementById('ia-keypad');
          if (kp) kp.style.display = 'none';
          const opsEl = document.getElementById('ia-eq-ops');
          if (opsEl) opsEl.style.display = 'none';
          ['ia-eq-back', 'ia-eq-clear'].forEach(function (id) {
            const btn = document.getElementById(id);
            if (btn) btn.style.display = 'none';
          });
        } else if (isPureDigits) {
          const kp = document.getElementById('ia-keypad');
          if (kp) kp.style.display = 'none';
        } else {
          const ti = document.getElementById('ia-text-input');
          if (ti) ti.disabled = true;
          const sb = document.getElementById('ia-submit-btn');
          if (sb) sb.style.display = 'none';
        }

        const resArea = document.getElementById('ia-result-area');
        const fbEl = document.getElementById('ia-fb');
        const expEl = document.getElementById('ia-exp');
        resArea.style.display = 'flex';

        const rawAnsStr = Array.isArray(q.answer)
          ? (isMultiSlot
              ? q.slots.map(function (s, i) { return String(q.answer[i] != null ? q.answer[i] : '') + (s.label ? (' ' + s.label) : ''); }).join(' ')
              : q.answer.join(', '))
          : String(q.answer || '');
        const ansDisp = (q.answerDisplay != null && q.answerDisplay !== '') ? String(q.answerDisplay) : rawAnsStr;
        const ansWithUnit = ansDisp + (unitTxt && ansDisp.indexOf(unitTxt) === -1 ? (' ' + unitTxt) : '');

        if (outcome === 'correct') {
          if (MathBank.sound && MathBank.sound.playCorrect) MathBank.sound.playCorrect();
          fbEl.className = 'ia-fb is-ok';
          fbEl.textContent = '정답이에요! 아주 잘했어요!';
        } else if (outcome === 'unsure') {
          if (MathBank.sound && MathBank.sound.playCorrect) MathBank.sound.playCorrect();
          fbEl.className = 'ia-fb is-unsure';
          fbEl.textContent = retryUsed
            ? '다시 생각해서 맞혔어요! 멋져요!'
            : '힌트를 보고 맞혔어요! 잘했어요!';
        } else {
          if (MathBank.sound && MathBank.sound.playWrong) MathBank.sound.playWrong();
          fbEl.className = 'ia-fb is-wrong';
          fbEl.textContent = '아쉬워요! 정답은 「' + ansWithUnit + '」 이에요.';
        }

        expEl.innerHTML = '<b>해설:</b> ' + (q.explanation || ('정답은 ' + esc(ansWithUnit) + '입니다.'));
      }

      if (isChoice || isCompare) {
        const wrap = document.getElementById('ia-choices');
        const submitBtn = document.getElementById('ia-submit-btn');
        resetInputForRetry = function () {
          selectedVal = null;
          wrap.querySelectorAll('[data-ia-choice]').forEach(function (b) {
            b.classList.remove('is-selected');
          });
          submitBtn.disabled = true;
        };
        wrap.addEventListener('click', function (e) {
          if (answered) return;
          const btn = e.target.closest('[data-ia-choice]');
          if (!btn) return;
          selectedVal = btn.getAttribute('data-ia-choice');
          wrap.querySelectorAll('[data-ia-choice]').forEach(function (b) {
            b.classList.toggle('is-selected', b === btn);
          });
          submitBtn.disabled = false;
          if (MathBank.sound && MathBank.sound.playTap) MathBank.sound.playTap();
          if (!isPromptSpeaking() && MathBank.speech && typeof MathBank.speech.speakChoice === 'function') {
            if (MathBank.speech.speakChoice(selectedVal, { respectSoundMute: true })) {
              activeSpeechRole = 'choice';
            }
          }
        });
        submitBtn.addEventListener('click', function () {
          stopSpeech();
          gradeSubmission(selectedVal);
        });
        onKeyDownRef = function (e) {
          if (answered && e.key === 'Enter') {
            e.preventDefault();
            const nb = document.getElementById('ia-next-btn');
            if (nb) nb.click();
          }
        };
        global.addEventListener('keydown', onKeyDownRef);
      } else if (isCalcSteps) {
        const steps = q.calcSteps;
        const statusEl = document.getElementById('ia-step-status');
        const disp = document.getElementById('ia-num-disp');
        const valEl = document.getElementById('ia-num-val');
        const okBtn = document.getElementById('ia-kp-ok');
        const kp = document.getElementById('ia-keypad');
        const visEl = document.getElementById('ia-q-visual');
        const retryBanner = document.getElementById('ia-retry-banner');

        function refreshStepUI(doFit) {
          const cur = steps[Math.min(stepIdx, steps.length - 1)];
          if (statusEl && cur) {
            statusEl.textContent = '과정 ' + (Math.min(stepIdx, steps.length - 1) + 1) + ' / ' + steps.length + ' · ' + (cur.label || '빈칸 입력');
          }
          if (okBtn) {
            okBtn.textContent = stepIdx < steps.length - 1 ? '다음 칸 ↵' : '정답 확인';
          }
          if (disp && valEl) {
            if (!typed) {
              disp.classList.add('is-empty');
              valEl.textContent = '빈칸 입력';
            } else {
              disp.classList.remove('is-empty');
              valEl.textContent = typed;
            }
          }
          if (visEl && MathBank.problemCard && MathBank.problemCard.renderVisualHTML) {
            const target = visEl.querySelector('.pc-fit-inner') || visEl;
            target.innerHTML = MathBank.problemCard.renderVisualHTML(q, {
              stepState: {
                activeStep: stepIdx,
                filled: stepFilled,
                typed: typed,
                wrongStep: stepWrongIdx,
                solved: answered
              }
            });
            if (doFit && MathBank.problemCard.scheduleFit) {
              MathBank.problemCard.scheduleFit(root);
            }
          }
        }

        let stepBusy = false;

        function isStepCorrectNow(val, cur) {
          return MathBank.problemCard && MathBank.problemCard.isStepAnswerCorrect
            ? MathBank.problemCard.isStepAnswerCorrect(val, cur)
            : (normalizeAns(val) === normalizeAns(cur.expected));
        }

        function confirmCurrentStep(cur) {
          if (stepBusy || answered || !cur) return;
          if (isStepCorrectNow(typed, cur)) {
            stepBusy = true;
            stepFilled[stepIdx] = cur.display != null ? String(cur.display) : String(cur.expected);
            stepWrongIdx = -1;
            if (retryBanner) retryBanner.style.display = 'none';
            if (MathBank.sound && MathBank.sound.playTap) MathBank.sound.playTap();
            refreshStepUI(false);
            if (stepAdvanceTimer) clearTimeout(stepAdvanceTimer);
            stepAdvanceTimer = setTimeout(function () {
              stepAdvanceTimer = null;
              stepBusy = false;
              typed = '';
              stepIdx++;
              if (closed || answered) return;
              if (stepIdx >= steps.length) {
                retryUsed = stepMistakes > 0;
                gradeSubmission(q.answer);
              } else {
                refreshStepUI(true);
              }
            }, 180);
          } else {
            stepBusy = true;
            stepMistakes++;
            retryUsed = true;
            stepWrongIdx = stepIdx;
            if (MathBank.sound && MathBank.sound.playWrong) MathBank.sound.playWrong();
            if (retryBanner) {
              retryBanner.textContent = cur.hint || '이 빈칸을 다시 계산해 볼까요?';
              retryBanner.style.display = 'block';
              retryBanner.classList.remove('is-shake');
              void retryBanner.offsetWidth;
              retryBanner.classList.add('is-shake');
            }
            refreshStepUI(false);
            if (stepAdvanceTimer) clearTimeout(stepAdvanceTimer);
            stepAdvanceTimer = setTimeout(function () {
              stepAdvanceTimer = null;
              stepBusy = false;
              typed = '';
              if (closed || answered) return;
              refreshStepUI(false);
            }, 300);
          }
        }

        function handleStepKey(k) {
          if (answered || stepBusy) return;
          const cur = steps[stepIdx];
          if (!cur) return;
          const expLen = Math.max(1, Number(cur.len) || String(cur.expected || '').length);
          const maxLen = Math.max(1, Math.min(6, expLen + 1));
          if (k === 'del') {
            typed = typed.slice(0, -1);
            stepWrongIdx = -1;
            refreshStepUI(false);
            if (MathBank.sound && MathBank.sound.playTap) MathBank.sound.playTap();
          } else if (k === 'ok') {
            if (!typed) return;
            confirmCurrentStep(cur);
          } else if (/^\d$/.test(k) && typed.length < maxLen) {
            typed += k;
            stepWrongIdx = -1;
            refreshStepUI(false);
            if (isStepCorrectNow(typed, cur) || typed.length >= expLen) {
              confirmCurrentStep(cur);
            } else if (MathBank.sound && MathBank.sound.playTap) {
              MathBank.sound.playTap();
            }
          }
        }

        kp.addEventListener('click', function (e) {
          const btn = e.target.closest('[data-kp]');
          if (!btn || answered) return;
          handleStepKey(btn.getAttribute('data-kp'));
        });
        onKeyDownRef = function (e) {
          if (answered) {
            if (e.key === 'Enter') {
              e.preventDefault();
              const nb = document.getElementById('ia-next-btn');
              if (nb) nb.click();
            }
            return;
          }
          if (e.key >= '0' && e.key <= '9') { e.preventDefault(); handleStepKey(e.key); }
          else if (e.key === 'Backspace') { e.preventDefault(); handleStepKey('del'); }
          else if (e.key === 'Enter') { e.preventDefault(); handleStepKey('ok'); }
        };
        global.addEventListener('keydown', onKeyDownRef);
      } else if (isDivRem) {
        const qrBar = document.getElementById('ia-qr-bar');
        const qValEl = document.getElementById('ia-qr-q');
        const rValEl = document.getElementById('ia-qr-r');
        const okBtn = document.getElementById('ia-kp-ok');
        const kp = document.getElementById('ia-keypad');

        function refreshQR() {
          if (qValEl) qValEl.textContent = qTyped || '?';
          if (rValEl) rValEl.textContent = rTyped || '?';
          if (qrBar) {
            qrBar.querySelectorAll('[data-qr-slot]').forEach(function (b) {
              const s = b.getAttribute('data-qr-slot');
              b.classList.toggle('is-active', s === qrActive);
              b.classList.toggle('is-filled', s === 'q' ? !!qTyped : !!rTyped);
            });
          }
          if (okBtn) {
            okBtn.textContent = (qTyped && rTyped) ? '정답 확인' : (qrActive === 'q' ? '다음 칸 ↵' : '정답 확인');
          }
        }

        resetInputForRetry = function () {
          qTyped = '';
          rTyped = '';
          qrActive = 'q';
          refreshQR();
        };

        if (qrBar) {
          qrBar.addEventListener('click', function (e) {
            if (answered) return;
            const slotBtn = e.target.closest('[data-qr-slot]');
            if (!slotBtn) return;
            qrActive = slotBtn.getAttribute('data-qr-slot') === 'r' ? 'r' : 'q';
            refreshQR();
            if (MathBank.sound && MathBank.sound.playTap) MathBank.sound.playTap();
          });
        }

        function handleQRKey(k) {
          if (answered) return;
          if (k === 'del') {
            if (qrActive === 'r') {
              if (rTyped) rTyped = rTyped.slice(0, -1);
              else qrActive = 'q';
            } else {
              qTyped = qTyped.slice(0, -1);
            }
            refreshQR();
            if (MathBank.sound && MathBank.sound.playTap) MathBank.sound.playTap();
          } else if (k === 'ok') {
            if (qTyped && !rTyped) {
              qrActive = 'r';
              refreshQR();
              if (MathBank.sound && MathBank.sound.playTap) MathBank.sound.playTap();
            } else if (!qTyped && rTyped) {
              qrActive = 'q';
              refreshQR();
            } else if (qTyped && rTyped) {
              gradeSubmission(qTyped + '…' + rTyped);
            }
          } else if (/^\d$/.test(k)) {
            if (qrActive === 'q' && qTyped.length < 4) {
              qTyped += k;
              refreshQR();
              if (MathBank.sound && MathBank.sound.playTap) MathBank.sound.playTap();
            } else if (qrActive === 'r' && rTyped.length < 2) {
              rTyped += k;
              refreshQR();
              if (MathBank.sound && MathBank.sound.playTap) MathBank.sound.playTap();
            }
          }
        }

        kp.addEventListener('click', function (e) {
          const btn = e.target.closest('[data-kp]');
          if (!btn || answered) return;
          handleQRKey(btn.getAttribute('data-kp'));
        });
        onKeyDownRef = function (e) {
          if (answered) {
            if (e.key === 'Enter') {
              e.preventDefault();
              const nb = document.getElementById('ia-next-btn');
              if (nb) nb.click();
            }
            return;
          }
          if (e.key >= '0' && e.key <= '9') { e.preventDefault(); handleQRKey(e.key); }
          else if (e.key === 'Backspace') { e.preventDefault(); handleQRKey('del'); }
          else if (e.key === 'Enter') { e.preventDefault(); handleQRKey('ok'); }
          else if (e.key === 'Tab' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            e.preventDefault();
            qrActive = qrActive === 'q' ? 'r' : 'q';
            refreshQR();
          }
        };
        global.addEventListener('keydown', onKeyDownRef);
      } else if (isDecimal) {
        const disp = document.getElementById('ia-num-disp');
        const valEl = document.getElementById('ia-num-val');
        const kp = document.getElementById('ia-keypad');
        const sb = document.getElementById('ia-submit-btn');
        function refreshDec() {
          if (!typed) {
            disp.classList.add('is-empty');
            valEl.textContent = '소수 입력';
          } else {
            disp.classList.remove('is-empty');
            valEl.textContent = typed;
          }
          if (sb) sb.disabled = (!typed || typed === '.');
        }
        resetInputForRetry = function () {
          typed = '';
          refreshDec();
        };
        function handleDecKey(k) {
          if (answered) return;
          if (k === 'del') {
            typed = typed.slice(0, -1);
            refreshDec();
            if (MathBank.sound && MathBank.sound.playTap) MathBank.sound.playTap();
          } else if (k === 'ok') {
            if (typed && typed !== '.') gradeSubmission(typed);
          } else if (k === '.') {
            if (typed.indexOf('.') === -1 && typed.length < 7) {
              typed = typed ? (typed + '.') : '0.';
              refreshDec();
              if (MathBank.sound && MathBank.sound.playTap) MathBank.sound.playTap();
            }
          } else if (/^\d$/.test(k) && typed.length < 8) {
            typed += k;
            refreshDec();
            if (MathBank.sound && MathBank.sound.playTap) MathBank.sound.playTap();
          }
        }
        kp.addEventListener('click', function (e) {
          const btn = e.target.closest('[data-kp]');
          if (!btn || answered) return;
          handleDecKey(btn.getAttribute('data-kp'));
        });
        if (sb) {
          sb.addEventListener('click', function () {
            if (!answered && typed && typed !== '.') gradeSubmission(typed);
          });
        }
        onKeyDownRef = function (e) {
          if (answered) {
            if (e.key === 'Enter') {
              e.preventDefault();
              const nb = document.getElementById('ia-next-btn');
              if (nb) nb.click();
            }
            return;
          }
          if (e.key >= '0' && e.key <= '9') { e.preventDefault(); handleDecKey(e.key); }
          else if (e.key === '.') { e.preventDefault(); handleDecKey('.'); }
          else if (e.key === 'Backspace') { e.preventDefault(); handleDecKey('del'); }
          else if (e.key === 'Enter') { e.preventDefault(); handleDecKey('ok'); }
        };
        global.addEventListener('keydown', onKeyDownRef);
      } else if (isMultiSlot) {
        const bar = document.getElementById('ia-mslot-bar');
        const okBtn = document.getElementById('ia-kp-ok');
        const kp = document.getElementById('ia-keypad');
        const slots = q.slots;
        const slotVals = slots.map(function () { return ''; });
        let activeIdx = 0;

        function refreshMS() {
          slots.forEach(function (s, idx) {
            const vEl = document.getElementById('ia-mslot-val-' + idx);
            if (vEl) vEl.textContent = slotVals[idx] || '?';
          });
          if (bar) {
            bar.querySelectorAll('[data-mslot-idx]').forEach(function (b) {
              const i = Number(b.getAttribute('data-mslot-idx'));
              b.classList.toggle('is-active', i === activeIdx);
              b.classList.toggle('is-filled', !!slotVals[i]);
            });
          }
          const allFilled = slotVals.every(function (v) { return !!v; });
          if (okBtn) okBtn.textContent = allFilled ? '정답 확인' : '다음 칸 ↵';
        }
        resetInputForRetry = function () {
          for (let i = 0; i < slotVals.length; i++) slotVals[i] = '';
          activeIdx = 0;
          refreshMS();
        };
        if (bar) {
          bar.addEventListener('click', function (e) {
            if (answered) return;
            const btn = e.target.closest('[data-mslot-idx]');
            if (!btn) return;
            activeIdx = Math.max(0, Math.min(slots.length - 1, Number(btn.getAttribute('data-mslot-idx'))));
            refreshMS();
            if (MathBank.sound && MathBank.sound.playTap) MathBank.sound.playTap();
          });
        }
        function handleMSKey(k) {
          if (answered) return;
          if (k === 'del') {
            if (slotVals[activeIdx]) {
              slotVals[activeIdx] = slotVals[activeIdx].slice(0, -1);
            } else if (activeIdx > 0) {
              activeIdx--;
            }
            refreshMS();
            if (MathBank.sound && MathBank.sound.playTap) MathBank.sound.playTap();
          } else if (k === 'ok') {
            const emptyIdx = slotVals.findIndex(function (v) { return !v; });
            if (emptyIdx !== -1) {
              activeIdx = emptyIdx;
              refreshMS();
              if (MathBank.sound && MathBank.sound.playTap) MathBank.sound.playTap();
            } else {
              gradeSubmission(slotVals.slice());
            }
          } else if (/^\d$/.test(k)) {
            const maxLen = Math.max(1, Number(slots[activeIdx].maxLen) || 3);
            if (slotVals[activeIdx].length < maxLen) {
              slotVals[activeIdx] += k;
              refreshMS();
              if (MathBank.sound && MathBank.sound.playTap) MathBank.sound.playTap();
            }
          }
        }
        kp.addEventListener('click', function (e) {
          const btn = e.target.closest('[data-kp]');
          if (!btn || answered) return;
          handleMSKey(btn.getAttribute('data-kp'));
        });
        onKeyDownRef = function (e) {
          if (answered) {
            if (e.key === 'Enter') {
              e.preventDefault();
              const nb = document.getElementById('ia-next-btn');
              if (nb) nb.click();
            }
            return;
          }
          if (e.key >= '0' && e.key <= '9') { e.preventDefault(); handleMSKey(e.key); }
          else if (e.key === 'Backspace') { e.preventDefault(); handleMSKey('del'); }
          else if (e.key === 'Enter') { e.preventDefault(); handleMSKey('ok'); }
          else if (e.key === 'Tab' || e.key === 'ArrowRight') {
            e.preventDefault();
            activeIdx = (activeIdx + 1) % slots.length;
            refreshMS();
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            activeIdx = (activeIdx - 1 + slots.length) % slots.length;
            refreshMS();
          }
        };
        global.addEventListener('keydown', onKeyDownRef);
      } else if (isFraction) {
        const bar = document.getElementById('ia-frac-bar');
        const toggleBtn = document.getElementById('ia-frac-toggle');
        const okBtn = document.getElementById('ia-kp-ok');
        const kp = document.getElementById('ia-keypad');
        const hasWhole = String(q.answer || '').trim().indexOf(' ') !== -1;
        const slotOrder = hasWhole ? ['whole', 'den', 'num'] : ['den', 'num'];
        const initFocus = (q.fractionFocus === 'num' || (hasWhole && q.fractionFocus === 'whole')) ? q.fractionFocus : 'den';
        let fracActive = initFocus;
        const fracVals = { whole: '', num: '', den: '' };

        function refreshFrac() {
          ['whole', 'num', 'den'].forEach(function (k) {
            const el = document.getElementById('ia-frac-' + k);
            if (el) el.textContent = fracVals[k] || '?';
          });
          if (bar) {
            bar.querySelectorAll('[data-frac-slot]').forEach(function (b) {
              const s = b.getAttribute('data-frac-slot');
              b.classList.toggle('is-active', s === fracActive);
              b.classList.toggle('is-filled', !!fracVals[s]);
            });
          }
          const ready = fracVals.num && fracVals.den && (!hasWhole || fracVals.whole);
          if (okBtn) okBtn.textContent = ready ? '정답 확인' : '다음 칸 ↵';
        }
        resetInputForRetry = function () {
          fracVals.whole = '';
          fracVals.num = '';
          fracVals.den = '';
          fracActive = initFocus;
          refreshFrac();
        };
        if (bar) {
          bar.addEventListener('click', function (e) {
            if (answered) return;
            const b = e.target.closest('[data-frac-slot]');
            if (!b) return;
            fracActive = b.getAttribute('data-frac-slot');
            refreshFrac();
            if (MathBank.sound && MathBank.sound.playTap) MathBank.sound.playTap();
          });
        }
        if (toggleBtn) {
          toggleBtn.addEventListener('click', function () {
            if (answered) return;
            fracActive = fracActive === 'den' ? 'num' : 'den';
            refreshFrac();
            if (MathBank.sound && MathBank.sound.playTap) MathBank.sound.playTap();
          });
        }
        function handleFracKey(k) {
          if (answered) return;
          if (k === 'del') {
            if (fracVals[fracActive]) {
              fracVals[fracActive] = fracVals[fracActive].slice(0, -1);
            } else {
              fracActive = fracActive === 'num' ? 'den' : (hasWhole && fracActive === 'den' ? 'whole' : fracActive);
            }
            refreshFrac();
            if (MathBank.sound && MathBank.sound.playTap) MathBank.sound.playTap();
          } else if (k === 'ok') {
            if (!fracVals.den) { fracActive = 'den'; refreshFrac(); }
            else if (!fracVals.num) { fracActive = 'num'; refreshFrac(); }
            else if (hasWhole && !fracVals.whole) { fracActive = 'whole'; refreshFrac(); }
            else {
              const out = hasWhole
                ? (fracVals.whole + ' ' + fracVals.num + '/' + fracVals.den)
                : (fracVals.num + '/' + fracVals.den);
              gradeSubmission(out);
            }
          } else if (/^\d$/.test(k) && fracVals[fracActive].length < 3) {
            fracVals[fracActive] += k;
            refreshFrac();
            if (MathBank.sound && MathBank.sound.playTap) MathBank.sound.playTap();
          }
        }
        kp.addEventListener('click', function (e) {
          const btn = e.target.closest('[data-kp]');
          if (!btn || answered) return;
          handleFracKey(btn.getAttribute('data-kp'));
        });
        onKeyDownRef = function (e) {
          if (answered) {
            if (e.key === 'Enter') {
              e.preventDefault();
              const nb = document.getElementById('ia-next-btn');
              if (nb) nb.click();
            }
            return;
          }
          if (e.key >= '0' && e.key <= '9') { e.preventDefault(); handleFracKey(e.key); }
          else if (e.key === 'Backspace') { e.preventDefault(); handleFracKey('del'); }
          else if (e.key === 'Enter') { e.preventDefault(); handleFracKey('ok'); }
          else if (e.key === 'Tab' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault();
            const curI = slotOrder.indexOf(fracActive);
            fracActive = slotOrder[(curI + 1) % slotOrder.length];
            refreshFrac();
          }
        };
        global.addEventListener('keydown', onKeyDownRef);
      } else if (isChipPad) {
        const pickedEl = document.getElementById('ia-chip-picked');
        const gridEl = document.getElementById('ia-chip-grid');
        const backBtn = document.getElementById('ia-chip-back');
        const clearBtn = document.getElementById('ia-chip-clear');
        const sb = document.getElementById('ia-submit-btn');
        const sep = q.chipSeparator != null ? q.chipSeparator : ' ';
        let pickedChips = [];

        function refreshChips() {
          if (pickedEl) {
            if (!pickedChips.length) {
              pickedEl.classList.add('is-empty');
              pickedEl.textContent = '아래 칩을 눌러 답을 완성하세요';
            } else {
              pickedEl.classList.remove('is-empty');
              pickedEl.innerHTML = pickedChips.map(function (c) {
                return '<span class="ia-chip-pill">' + esc(c) + '</span>';
              }).join('');
            }
          }
          if (sb) sb.disabled = pickedChips.length === 0;
        }
        resetInputForRetry = function () {
          pickedChips = [];
          refreshChips();
        };
        if (gridEl) {
          gridEl.addEventListener('click', function (e) {
            if (answered) return;
            const b = e.target.closest('[data-ia-chip]');
            if (!b) return;
            pickedChips.push(b.getAttribute('data-ia-chip'));
            refreshChips();
            if (MathBank.sound && MathBank.sound.playTap) MathBank.sound.playTap();
          });
        }
        if (backBtn) {
          backBtn.addEventListener('click', function () {
            if (answered || !pickedChips.length) return;
            pickedChips.pop();
            refreshChips();
            if (MathBank.sound && MathBank.sound.playTap) MathBank.sound.playTap();
          });
        }
        if (clearBtn) {
          clearBtn.addEventListener('click', function () {
            if (answered) return;
            pickedChips = [];
            refreshChips();
            if (MathBank.sound && MathBank.sound.playTap) MathBank.sound.playTap();
          });
        }
        if (sb) {
          sb.addEventListener('click', function () {
            if (!answered && pickedChips.length) gradeSubmission(pickedChips.join(sep));
          });
        }
        onKeyDownRef = function (e) {
          if (answered) {
            if (e.key === 'Enter') {
              e.preventDefault();
              const nb = document.getElementById('ia-next-btn');
              if (nb) nb.click();
            }
            return;
          }
          if (e.key === 'Backspace' && pickedChips.length) {
            e.preventDefault();
            pickedChips.pop();
            refreshChips();
          } else if (e.key === 'Enter' && pickedChips.length) {
            e.preventDefault();
            gradeSubmission(pickedChips.join(sep));
          }
        };
        global.addEventListener('keydown', onKeyDownRef);
      } else if (isEquation) {
        const textEl = document.getElementById('ia-eq-text');
        const opsEl = document.getElementById('ia-eq-ops');
        const kp = document.getElementById('ia-keypad');
        const backBtn = document.getElementById('ia-eq-back');
        const clearBtn = document.getElementById('ia-eq-clear');
        const eqOps = (Array.isArray(q.ops) && q.ops.length) ? q.ops : ['+', '−', '='];
        const maxLen = Math.max(4, Number(q.maxLen) || 20);
        const keyMap = { '+': '+', '-': '−', '−': '−', '*': '×', 'x': '×', 'X': '×', '×': '×', '/': '÷', '÷': '÷', '=': '=', '?': '□' };

        function refreshEq() {
          if (textEl) {
            if (!typed) {
              textEl.classList.add('is-empty');
              textEl.innerHTML = '식 입력<span class="ia-eq-cursor"></span>';
            } else {
              textEl.classList.remove('is-empty');
              textEl.innerHTML = esc(typed) + '<span class="ia-eq-cursor"></span>';
            }
          }
        }
        resetInputForRetry = function () {
          typed = '';
          refreshEq();
        };
        function appendEq(ch) {
          if (answered || typed.length >= maxLen) return;
          typed += ch;
          refreshEq();
          if (MathBank.sound && MathBank.sound.playTap) MathBank.sound.playTap();
        }
        function handleEqKey(k) {
          if (answered) return;
          if (k === 'del') {
            typed = typed.slice(0, -1);
            refreshEq();
            if (MathBank.sound && MathBank.sound.playTap) MathBank.sound.playTap();
          } else if (k === 'ok') {
            if (typed) gradeSubmission(typed);
          } else if (/^\d$/.test(k)) {
            appendEq(k);
          }
        }
        if (opsEl) {
          opsEl.addEventListener('click', function (e) {
            const b = e.target.closest('[data-ia-op]');
            if (!b || answered) return;
            appendEq(b.getAttribute('data-ia-op'));
          });
        }
        if (backBtn) backBtn.addEventListener('click', function () { handleEqKey('del'); });
        if (clearBtn) {
          clearBtn.addEventListener('click', function () {
            if (answered) return;
            typed = '';
            refreshEq();
            if (MathBank.sound && MathBank.sound.playTap) MathBank.sound.playTap();
          });
        }
        if (kp) {
          kp.addEventListener('click', function (e) {
            const b = e.target.closest('[data-kp]');
            if (!b || answered) return;
            handleEqKey(b.getAttribute('data-kp'));
          });
        }
        onKeyDownRef = function (e) {
          if (answered) {
            if (e.key === 'Enter') {
              e.preventDefault();
              const nb = document.getElementById('ia-next-btn');
              if (nb) nb.click();
            }
            return;
          }
          if (e.key >= '0' && e.key <= '9') { e.preventDefault(); handleEqKey(e.key); }
          else if (e.key === 'Backspace') { e.preventDefault(); handleEqKey('del'); }
          else if (e.key === 'Enter') { e.preventDefault(); handleEqKey('ok'); }
          else if (keyMap[e.key] && eqOps.indexOf(keyMap[e.key]) !== -1) {
            e.preventDefault();
            appendEq(keyMap[e.key]);
          }
        };
        global.addEventListener('keydown', onKeyDownRef);
      } else if (isPureDigits) {
        const disp = document.getElementById('ia-num-disp');
        const valEl = document.getElementById('ia-num-val');
        const kp = document.getElementById('ia-keypad');
        function refreshDisp() {
          if (!typed) {
            disp.classList.add('is-empty');
            valEl.textContent = '정답 입력';
          } else {
            disp.classList.remove('is-empty');
            valEl.textContent = typed;
          }
        }
        resetInputForRetry = function () {
          typed = '';
          refreshDisp();
        };
        function handleKey(k) {
          if (answered) return;
          if (k === 'del') {
            typed = typed.slice(0, -1);
            refreshDisp();
            if (MathBank.sound && MathBank.sound.playTap) MathBank.sound.playTap();
          } else if (k === 'ok') {
            if (typed) gradeSubmission(typed);
          } else if (/^\d$/.test(k) && typed.length < 6) {
            typed += k;
            refreshDisp();
            if (MathBank.sound && MathBank.sound.playTap) MathBank.sound.playTap();
          }
        }
        kp.addEventListener('click', function (e) {
          const btn = e.target.closest('[data-kp]');
          if (!btn || answered) return;
          handleKey(btn.getAttribute('data-kp'));
        });
        onKeyDownRef = function (e) {
          if (answered) {
            if (e.key === 'Enter') {
              e.preventDefault();
              const nb = document.getElementById('ia-next-btn');
              if (nb) nb.click();
            }
            return;
          }
          if (e.key >= '0' && e.key <= '9') { e.preventDefault(); handleKey(e.key); }
          else if (e.key === 'Backspace') { e.preventDefault(); handleKey('del'); }
          else if (e.key === 'Enter') { e.preventDefault(); handleKey('ok'); }
        };
        global.addEventListener('keydown', onKeyDownRef);
      } else {
        const inputEl = document.getElementById('ia-text-input');
        const submitBtn = document.getElementById('ia-submit-btn');
        resetInputForRetry = function () {
          if (inputEl) {
            inputEl.value = '';
            inputEl.focus();
          }
        };
        submitBtn.addEventListener('click', function () {
          gradeSubmission(inputEl ? inputEl.value : '');
        });
        if (inputEl) {
          inputEl.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') {
              e.preventDefault();
              gradeSubmission(inputEl.value);
            }
          });
        }
        onKeyDownRef = function (e) {
          if (answered && e.key === 'Enter') {
            e.preventDefault();
            const nb = document.getElementById('ia-next-btn');
            if (nb) nb.click();
          }
        };
        global.addEventListener('keydown', onKeyDownRef);
      }

      document.getElementById('ia-next-btn').addEventListener('click', function () {
        qIdx++;
        if (qIdx >= qs.length) renderSummary();
        else renderQuestion();
      });
    }
    renderQuestion();
  }

  /* 출제 탭의 현재 프리셋·펼침메뉴 설정 그대로 즉시 전체화면 인앱풀기 실행 */
  function launchFromBuilder(child, opts) {
    opts = opts || {};
    const targetChild = child || (MathBank.state && MathBank.state.getActiveChild ? MathBank.state.getActiveChild() : null);
    if (!targetChild) return;

    const grade = Number(targetChild.grade || 1);
    const draft = (UI.tabBuilder && UI.tabBuilder.getDraft) ? UI.tabBuilder.getDraft(grade) : null;
    const neededGrade = Number((draft && draft.unitGrade) || grade);

    function startNow() {
      let session = null;
      if (UI.tabBuilder && typeof UI.tabBuilder.buildInAppSession === 'function') {
        session = UI.tabBuilder.buildInAppSession(targetChild);
      }
      if (!session || !session.questions || !session.questions.length) {
        const msg = (draft && draft.calcMode === 'principle')
          ? '원리·전략 연산은 학습지 PDF 전용입니다. [출제] 탭에서 PDF 미리보기·인쇄를 이용해 주세요.'
          : '출제할 문항이 없습니다. 출제 탭에서 프리셋이나 문항 수를 먼저 선택해 주세요.';
        if (UI.showToast) UI.showToast(msg);
        if (opts.navigateTo) opts.navigateTo('builder');
        return;
      }
      openInAppSolveModal({
        child: targetChild,
        session: session,
        tryFullscreen: opts.tryFullscreen !== false,
        onReplayRandom: function () {
          launchFromBuilder(targetChild, Object.assign({}, opts, { tryFullscreen: true }));
        },
        onGoStats: function () {
          if (opts.navigateTo) opts.navigateTo('stats');
        },
        onDone: function () {
          if (opts.rerender) opts.rerender();
        }
      });
    }

    const gradesToLoad = [];
    if (MathBank.gradeLoader) {
      if (!MathBank.gradeLoader.isLoaded(grade)) gradesToLoad.push(grade);
      if (neededGrade !== grade && !MathBank.gradeLoader.isLoaded(neededGrade)) gradesToLoad.push(neededGrade);
    }
    if (gradesToLoad.length) {
      if (opts.tryFullscreen !== false && canUseBrowserFullscreen() && !getFullscreenEl()) {
        enterBrowserFullscreen();
      }
      if (UI.showToast) UI.showToast(gradesToLoad.join('·') + '학년 문제은행을 불러오는 중입니다...');
      Promise.all(gradesToLoad.map(function (g) { return MathBank.gradeLoader.ensureGrade(g); }))
        .then(startNow)
        .catch(function () {
          exitBrowserFullscreen();
          if (UI.showToast) UI.showToast('문제은행을 불러오지 못했습니다. 다시 시도해 주세요.');
        });
      return;
    }

    startNow();
  }

  function formatMDHM(iso) {
    if (!iso) return '-';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '-';
    return String(d.getMonth() + 1).padStart(2, '0') + '.' +
      String(d.getDate()).padStart(2, '0') + ' ' +
      String(d.getHours()).padStart(2, '0') + ':' +
      String(d.getMinutes()).padStart(2, '0');
  }

  function renderInAppTab(container, ctx) {
    const child = ctx.child;
    const grade = Number(child.grade || 1);
    const sc = getScope(child);
    const recipes = getRecipes();
    const builderInfo = (UI.tabBuilder && UI.tabBuilder.getDraftSummary)
      ? UI.tabBuilder.getDraftSummary(child)
      : null;

    if (sc.unitGrade !== grade && MathBank.gradeLoader && !MathBank.gradeLoader.isLoaded(sc.unitGrade) && loadingUnitGrade !== sc.unitGrade && !attemptedUnitGrades[sc.unitGrade]) {
      loadingUnitGrade = sc.unitGrade;
      attemptedUnitGrades[sc.unitGrade] = true;
      MathBank.gradeLoader.ensureGrade(sc.unitGrade).catch(function () {}).finally(function () {
        loadingUnitGrade = null;
        ctx.rerender();
      });
    }

    const activeWrongNotes = MathBank.state.getWrongNotesForChild(child.id, { grade: grade, status: 'all' });
    const recentInApp = (MathBank.state.getSolveEventsForChild(child.id) || [])
      .filter(function (ev) { return ev && ev.source === 'math_bank_inapp'; })
      .slice(0, 6);

    function launchPreset(rc) {
      const session = buildInAppRoundForPreset(child, sc, rc);
      openInAppSolveModal({
        child: child,
        session: session,
        tryFullscreen: true,
        onReplayRandom: function () { launchPreset(rc); },
        onGoStats: function () { if (ctx.navigateTo) ctx.navigateTo('stats'); },
        onDone: function () { ctx.rerender(); }
      });
    }

    function launchWrongOnly() {
      const notes = MathBank.state.getWrongNotesForChild(child.id, { grade: grade, status: 'all' });
      if (!notes.length) {
        if (UI.showToast) UI.showToast('복습할 오답노트 문항이 없습니다.');
        return;
      }
      const rc = {
        id: 'wrong_focus',
        ico: '🔁',
        name: '오답노트 집중 복습',
        calc: 0,
        unit: 0,
        wrong: Math.min(10, notes.length),
        wrongMode: 'variant',
        includeConcept: false
      };
      launchPreset(rc);
    }

    const presetsHTML = recipes.map(function (rc) {
      return (
        '<button type="button" class="ia-preset-btn" data-ia-preset="' + esc(rc.id) + '">' +
          '<div class="ia-preset-top">' +
            '<span class="ia-preset-ico">' + esc(rc.ico) + '</span>' +
            '<span class="ia-preset-play">▶ 전체화면</span>' +
          '</div>' +
          '<div class="ia-preset-name">' + esc(rc.name) + '</div>' +
          '<div class="ia-preset-desc">' + esc(rc.desc) + '</div>' +
        '</button>'
      );
    }).join('');

    const historyHTML = !recentInApp.length ? '' : (
      '<section class="mb-card">' +
        '<div class="mb-card-head">' +
          '<h2 class="mb-card-title">🕒 최근 인앱풀기 기록</h2>' +
          '<span class="mb-card-sub">' + esc(child.name) + '</span>' +
        '</div>' +
        '<div class="ia-hist-list">' +
          recentInApp.map(function (ev) {
            const items = ev.items || [];
            let ok = 0, un = 0, wr = 0;
            items.forEach(function (it) {
              if (it.result === 'wrong') wr++;
              else if (it.result === 'unsure') un++;
              else ok++;
            });
            const acc = items.length ? Math.round(((ok + un) / items.length) * 100) : 0;
            const cls = acc >= 85 ? 'is-high' : (acc >= 70 ? 'is-mid' : 'is-low');
            return (
              '<div class="ia-hist-row">' +
                '<div class="ia-hist-meta">' +
                  '<div class="ia-hist-title">' + esc(ev.title || '인앱 문제 풀기') + '</div>' +
                  '<div class="ia-hist-sub tnum">' + formatMDHM(ev.playedAt) + ' · ' + items.length + '문 (O ' + ok + ' · △ ' + un + ' · ✕ ' + wr + ')</div>' +
                '</div>' +
                '<span class="st-acc ' + cls + ' tnum">' + acc + '%</span>' +
              '</div>'
            );
          }).join('') +
        '</div>' +
      '</section>'
    );

    const isPrincipleMode = !!(builderInfo && builderInfo.calcMode === 'principle');
    const inAppBuilderTotal = builderInfo
      ? ((isPrincipleMode ? 0 : builderInfo.effCalc) + builderInfo.effUnit + builderInfo.effWrong)
      : 0;
    const isPrincipleOnly = !!(isPrincipleMode && builderInfo.effCalc > 0 && inAppBuilderTotal === 0);

    const builderSummaryHTML = builderInfo
      ? (
        '<section class="mb-card">' +
          '<div class="mb-card-head">' +
            '<h2 class="mb-card-title">✏️ 출제 설정 바로 풀기</h2>' +
            '<span class="mb-card-sub tnum">총 ' + inAppBuilderTotal + '문항</span>' +
          '</div>' +
          '<div style="font-size:13px;color:var(--ink-700);margin-bottom:10px;line-height:1.45;">' +
            '<b>' + esc(builderInfo.title) + '</b><br/>' +
            '<span class="tnum" style="color:var(--ink-500);">' +
              (isPrincipleMode ? '원리·전략 연산(PDF 전용 · 인앱 제외)' : ('연산 ' + builderInfo.effCalc)) +
              ' · 단원 ' + builderInfo.effUnit + ' · 복습 ' + builderInfo.effWrong +
            '</span>' +
            (isPrincipleOnly
              ? '<div style="margin-top:6px;font-size:12px;color:#b45309;font-weight:700;">📄 원리·전략 연산은 학습지 PDF 전용입니다. [출제] 탭에서 PDF 미리보기·인쇄로 풀어 주세요.</div>'
              : '') +
          '</div>' +
          '<button type="button" class="mb-btn-primary mb-btn-block" id="ia-btn-launch-builder"' + (inAppBuilderTotal === 0 ? ' disabled' : '') + '>▶ 현재 출제 설정으로 전체화면 풀기</button>' +
        '</section>'
      )
      : '';

    container.innerHTML =
      builderSummaryHTML +
      '<section class="mb-card">' +
        '<div class="mb-card-head">' +
          '<h2 class="mb-card-title">🎯 학습 프리셋 바로 풀기</h2>' +
          '<button type="button" class="mb-btn-surface mb-btn-sm" id="ia-edit-recipes" style="min-height:28px;padding:0 9px;font-size:11.5px;">⚙️ 편집</button>' +
        '</div>' +
        '<div class="ia-preset-grid">' + presetsHTML + '</div>' +
        (activeWrongNotes.length > 0
          ? '<button type="button" class="ia-wrong-banner" id="ia-btn-wrong-only">' +
              '<span>🔁 ' + esc(child.name) + ' 오답노트 집중 풀기 (보유 ' + activeWrongNotes.length + '건)</span>' +
              '<span>▶ 시작</span>' +
            '</button>'
          : '') +
      '</section>' +
      historyHTML;

    restoreScrollLock();

    const launchBuilderBtn = document.getElementById('ia-btn-launch-builder');
    if (launchBuilderBtn) {
      launchBuilderBtn.addEventListener('click', function () {
        launchFromBuilder(child, {
          navigateTo: ctx.navigateTo,
          rerender: ctx.rerender,
          tryFullscreen: true
        });
      });
    }

    container.querySelectorAll('[data-ia-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const rc = recipes.find(function (x) { return x.id === btn.getAttribute('data-ia-preset'); });
        if (rc) launchPreset(rc);
      });
    });

    const wrongBtn = document.getElementById('ia-btn-wrong-only');
    if (wrongBtn) wrongBtn.addEventListener('click', launchWrongOnly);

    const editBtn = document.getElementById('ia-edit-recipes');
    if (editBtn) {
      editBtn.addEventListener('click', function () {
        const openFn = (UI.settingsModal && UI.settingsModal.openRecipeModal)
          ? UI.settingsModal.openRecipeModal
          : (UI.settingsModal && UI.settingsModal.open);
        if (openFn) openFn({ onDone: ctx.rerender });
      });
    }
  }

  UI.tabInApp = {
    render: renderInAppTab,
    openModal: openInAppSolveModal,
    launchFromBuilder: launchFromBuilder
  };
})(window);
