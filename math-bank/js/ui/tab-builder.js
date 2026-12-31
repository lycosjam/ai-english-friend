/* =========================================================
   js/ui/tab-builder.js · 1탭: 연산(순수+원리·전략) + 단원(1줄 아코디언·중복선택·상단 취소 바·4줄 난이도 직접 설정) + 오답 통합 빌더
   - [개편] 기본 프리셋 3종(연산 · 연산+단원 · 단원) + '+ 현재 저장' 시 Lv.1~4 배분 그대로 저장
   - [개편] 단원·차시 1줄 아코디언 + 상단 선택 요약·원터치 취소 바 + 학년 간 중복 선택 유지
   - [개편] 단원 문항 수 중복 제거 → 항상 보이는 4줄 슬림 난이도별(Lv.1~4) 보유 수 + 직접 스테퍼로 통합
   - [개편] 순수 연산 인쇄·배치 옵션에 배치 열 수(자동 / 2열 / 3열) 지원
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const UI = (MathBank.ui = MathBank.ui || {});

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  const WRONG_SRC_LABELS = {
    all: '전체 오답',
    paper_sheet: '학습지 오답',
    math_bank_inapp: '인앱 오답',
    math_world: '수학월드 오답'
  };

  const DRILL_COLS_LABELS = {
    auto: '열 자동',
    '2': '2열 고정',
    '3': '3열 고정'
  };

  const STEP_BOX_TOPIC_IDS = [
    'g3-mul-2d2d',
    'g3-div-tens', 'g3-div-2d1d-nc', 'g3-div-2d1d',
    'g3-div-2d1d-rem', 'g3-div-3d1d-nr', 'g3-div-3d1d'
  ];

  const LEVELS_FALLBACK = [
    { id: 1, name: '기본', color: '#10B981' },
    { id: 2, name: '유형', color: '#3B82F6' },
    { id: 3, name: '응용', color: '#F59E0B' },
    { id: 4, name: '심화', color: '#EC4899' }
  ];

  let draftByGrade = null;
  const loadingUnitGrades = {};
  const attemptedUnitGrades = {};

  function ensureDraftStore() {
    if (!draftByGrade) {
      draftByGrade = (MathBank.state && MathBank.state.loadUIState)
        ? (MathBank.state.loadUIState('builderDrafts', {}) || {})
        : {};
    }
    return draftByGrade;
  }

  function persistDrafts() {
    if (draftByGrade && MathBank.state && MathBank.state.saveUIState) {
      MathBank.state.saveUIState('builderDrafts', draftByGrade);
    }
  }

  function getRecipes() {
    if (MathBank.state && typeof MathBank.state.getRecipes === 'function') {
      return MathBank.state.getRecipes();
    }
    return [
      { id: 'preset_calc', ico: '🧮', name: '연산', desc: '연산 16', calc: 16, calcStyle: 'mix', unit: 0, unitMode: 'review', levelCounts: { 1: 0, 2: 0, 3: 0, 4: 0 }, includeConcept: false, wrong: 0, wrongMode: 'variant' },
      { id: 'preset_mix', ico: '⚡', name: '연산+단원', desc: '연산 8 · 단원 8 (기2·유4·응2)', calc: 8, calcStyle: 'mix', unit: 8, unitMode: 'review', levelCounts: { 1: 2, 2: 4, 3: 2, 4: 0 }, includeConcept: false, wrong: 0, wrongMode: 'variant' },
      { id: 'preset_unit', ico: '📘', name: '단원', desc: '단원 8 (기2·유4·응2)', calc: 0, calcStyle: 'mix', unit: 8, unitMode: 'review', levelCounts: { 1: 2, 2: 4, 3: 2, 4: 0 }, includeConcept: false, wrong: 0, wrongMode: 'variant' }
    ];
  }

  function sumLevels(lc) {
    if (!lc) return 0;
    return Number(lc[1] || 0) + Number(lc[2] || 0) + Number(lc[3] || 0) + Number(lc[4] || 0);
  }

  function inferUnitModeFromLevels(lc) {
    const c1 = Number((lc && lc[1]) || 0);
    const c2 = Number((lc && lc[2]) || 0);
    const c3 = Number((lc && lc[3]) || 0);
    const c4 = Number((lc && lc[4]) || 0);
    const tot = c1 + c2 + c3 + c4;
    if (tot <= 0) return 'review';
    if (c3 === 0 && c4 === 0 && c1 >= c2) return 'concept';
    if (c4 >= 2 && (c3 + c4) >= Math.ceil(tot * 0.6)) return 'miscTrap';
    if (c3 + c4 > c1 + c2) return 'apply';
    if (tot >= 12 && c1 > 0 && c2 > 0 && c3 > 0) return 'unitTest';
    return 'review';
  }

  function getPrincipleTopicSafe(grade, topicId) {
    if (!MathBank.principleDrill) return null;
    if (topicId && MathBank.principleDrill.hasTopic(topicId)) {
      return MathBank.principleDrill.getTopic(topicId);
    }
    const list = MathBank.principleDrill.getTopicsByGrade(Number(grade || 1));
    if (list && list.length) return list[0];
    return (MathBank.principleDrill.TOPICS && MathBank.principleDrill.TOPICS[0]) || null;
  }

  function normalizePrincipleDraft(d, fallbackGrade) {
    d.calcMode = d.calcMode === 'principle' ? 'principle' : 'pure';
    d.principleGrade = Math.max(1, Math.min(3, Number(d.principleGrade || fallbackGrade || 1)));
    const topic = getPrincipleTopicSafe(d.principleGrade, d.principleTopicId);
    if (topic) {
      d.principleTopicId = topic.id;
      d.principleGrade = topic.grade;
      const validIds = (topic.strategies || []).map(function (s) { return s.id; });
      const cur = Array.isArray(d.principleStrategyIds)
        ? d.principleStrategyIds.filter(function (id) { return validIds.indexOf(id) !== -1; })
        : [];
      if (!cur.length && validIds.length) {
        d.principleStrategyIds = [validIds[0]];
      } else {
        d.principleStrategyIds = cur;
      }
      if (validIds.length < 2) {
        d.principleCompareMode = false;
      } else {
        d.principleCompareMode = !!d.principleCompareMode;
        if (d.principleCompareMode && d.principleStrategyIds.length < 2) {
          d.principleStrategyIds = validIds.slice(0, 2);
        }
      }
    } else {
      d.principleTopicId = '';
      d.principleStrategyIds = [];
      d.principleCompareMode = false;
    }
    if (d.principleShowExample == null) d.principleShowExample = true;
    return topic;
  }

  function getGradeOfUnitId(uid) {
    const m = /^([1-3])-/.exec(String(uid || ''));
    return m ? Number(m[1]) : 0;
  }

  function getSemOfUnitId(uid) {
    const m = /^([1-3]-[12])-/.exec(String(uid || ''));
    return m ? m[1] : '';
  }

  function getDraft(childGrade) {
    const store = ensureDraftStore();
    const g = Number(childGrade || 1);
    const recipes = getRecipes();
    const firstRc = recipes[1] || recipes[0] || { id: 'preset_mix', calc: 8, unit: 8, unitMode: 'review', levelCounts: { 1: 2, 2: 4, 3: 2, 4: 0 }, includeConcept: false, wrong: 0 };

    function allocateLevelsSafe(mode, total) {
      if (MathBank.curriculum && typeof MathBank.curriculum.allocateStageLevelCounts === 'function') {
        return MathBank.curriculum.allocateStageLevelCounts(mode, total);
      }
      const t = Math.max(0, Math.min(24, Math.floor(Number(total) || 0)));
      return { 1: Math.floor(t * 0.25), 2: t - Math.floor(t * 0.25), 3: 0, 4: 0 };
    }

    if (!store[g]) {
      const calcTopics = MathBank.drillBank ? MathBank.drillBank.getTopicsByGrade(g) : [];
      const units = MathBank.curriculum ? MathBank.curriculum.getReadyUnitsByGrade(g) : [];
      const pTopic = getPrincipleTopicSafe(g, '');
      const initMode = firstRc.unitMode || 'review';
      const initUnit = Number(firstRc.unit || 0);
      const initLevels = (firstRc.levelCounts && typeof firstRc.levelCounts === 'object')
        ? Object.assign({ 1: 0, 2: 0, 3: 0, 4: 0 }, firstRc.levelCounts)
        : allocateLevelsSafe(initMode, initUnit);
      store[g] = {
        recipeId: firstRc.id,
        openPanel: '',
        calcMode: 'pure',
        calcGrade: g,
        calcCount: Number(firstRc.calc || 0),
        calcStyle: 'mix',
        calcTopicIds: calcTopics.length ? [calcTopics[0].id] : [],
        principleGrade: g,
        principleTopicId: pTopic ? pTopic.id : '',
        principleStrategyIds: (pTopic && pTopic.strategies && pTopic.strategies.length) ? [pTopic.strategies[0].id] : [],
        principleCompareMode: false,
        principleShowExample: true,
        unitCount: sumLevels(initLevels),
        unitLevelCounts: initLevels,
        unitGrade: g,
        unitSemester: units.length ? units[0].semester : (g + '-1'),
        unitIds: units.length ? [units[0].id] : [],
        unitLessonMap: {},
        unitTouched: false,
        unitSelOpen: true,
        openUnitAccId: '',
        unitMode: initMode,
        wrongCount: Number(firstRc.wrong || 0),
        wrongMode: 'variant',
        wrongFilter: 'all',
        wrongSourceFilter: 'all',
        roundsCount: 1,
        includeAnswers: true,
        includeConcept: !!firstRc.includeConcept,
        includePaperOnly: true,
        showCalcStepBoxes: false,
        drillVertGuide: true,
        drillShowExample: true,
        drillProcessAnswer: true,
        drillCols: 'auto'
      };
    }

    const d = store[g];
    d.calcGrade = Math.max(1, Math.min(3, Number(d.calcGrade || g)));
    if (!d.unitGrade) d.unitGrade = g;
    if (!d.unitSemester || !String(d.unitSemester).startsWith(d.unitGrade + '-')) {
      d.unitSemester = d.unitGrade + '-1';
    }
    if (!d.unitLessonMap || typeof d.unitLessonMap !== 'object') d.unitLessonMap = {};
    if (!Array.isArray(d.calcTopicIds)) d.calcTopicIds = [];
    if (!Array.isArray(d.unitIds)) d.unitIds = [];
    if (d.unitSelOpen == null) d.unitSelOpen = true;
    if (!d.wrongSourceFilter) d.wrongSourceFilter = 'all';
    if (d.showCalcStepBoxes == null) d.showCalcStepBoxes = false;
    else d.showCalcStepBoxes = !!d.showCalcStepBoxes;
    if (d.drillVertGuide == null) d.drillVertGuide = true;
    else d.drillVertGuide = !!d.drillVertGuide;
    if (d.drillShowExample == null) d.drillShowExample = true;
    else d.drillShowExample = !!d.drillShowExample;
    if (d.drillProcessAnswer == null) d.drillProcessAnswer = true;
    else d.drillProcessAnswer = !!d.drillProcessAnswer;
    if (['auto', '2', '3'].indexOf(String(d.drillCols || 'auto')) === -1) d.drillCols = 'auto';
    else d.drillCols = String(d.drillCols || 'auto');
    if (d.includePaperOnly == null) d.includePaperOnly = true;
    else d.includePaperOnly = !!d.includePaperOnly;

    if (!d.unitLevelCounts || typeof d.unitLevelCounts !== 'object') {
      d.unitLevelCounts = allocateLevelsSafe(d.unitMode || 'review', Number(d.unitCount || 0));
    } else if (MathBank.curriculum && typeof MathBank.curriculum.normalizeLevelCounts === 'function') {
      d.unitLevelCounts = MathBank.curriculum.normalizeLevelCounts(d.unitLevelCounts);
    }
    d.unitCount = sumLevels(d.unitLevelCounts);

    if (!d.unitTouched && !d.unitIds.length) {
      const readyUnits = MathBank.curriculum ? MathBank.curriculum.getReadyUnitsByGrade(d.unitGrade) : [];
      if (readyUnits.length) {
        d.unitIds = [readyUnits[0].id];
        d.unitSemester = readyUnits[0].semester;
      }
    }

    normalizePrincipleDraft(d, g);
    return d;
  }

  function applyRecipeToDraft(d, rc) {
    if (!d || !rc) return;
    d.recipeId = rc.id;
    d.calcCount = Number(rc.calc || 0);
    if (rc.levelCounts && typeof rc.levelCounts === 'object') {
      d.unitLevelCounts = {
        1: Math.max(0, Math.min(20, Number(rc.levelCounts[1] || 0))),
        2: Math.max(0, Math.min(20, Number(rc.levelCounts[2] || 0))),
        3: Math.max(0, Math.min(20, Number(rc.levelCounts[3] || 0))),
        4: Math.max(0, Math.min(20, Number(rc.levelCounts[4] || 0)))
      };
    } else if (MathBank.curriculum && typeof MathBank.curriculum.allocateStageLevelCounts === 'function') {
      d.unitLevelCounts = MathBank.curriculum.allocateStageLevelCounts(rc.unitMode || 'review', Number(rc.unit || 0));
    } else {
      const u = Number(rc.unit || 0);
      d.unitLevelCounts = { 1: Math.floor(u * 0.25), 2: u - Math.floor(u * 0.25), 3: 0, 4: 0 };
    }
    d.unitCount = sumLevels(d.unitLevelCounts);
    d.unitMode = rc.unitMode || inferUnitModeFromLevels(d.unitLevelCounts);
    if (rc.includeConcept != null) d.includeConcept = !!rc.includeConcept;
    d.wrongCount = Number(rc.wrong || 0);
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

  function getEffectiveCalcCount(d) {
    const raw = Number(d.calcCount || 0);
    if (raw <= 0) return 0;
    if (d.calcMode === 'principle') {
      return (d.principleTopicId && Array.isArray(d.principleStrategyIds) && d.principleStrategyIds.length && MathBank.principleDrill)
        ? Math.min(12, raw)
        : 0;
    }
    return (Array.isArray(d.calcTopicIds) && d.calcTopicIds.length) ? raw : 0;
  }

  function buildAutoSheetTitle(draft, grade, effCalc, effUnit, effWrong, pTopic) {
    const isPrinciple = draft.calcMode === 'principle';
    const unitObjs = (draft.unitIds || []).map(function (uid) {
      return MathBank.curriculum ? MathBank.curriculum.getUnit(uid) : null;
    }).filter(Boolean);

    let unitTag = '';
    if (effUnit > 0 && unitObjs.length) {
      const u0 = unitObjs[0];
      const cleanName = String(u0.shortTitle || u0.title || '').replace(/^\d+\.\s*/, '');
      const semPrefix = u0.semester ? (u0.semester + ' ') : '';
      if (unitObjs.length === 1) {
        const pickedLs = (draft.unitLessonMap && Array.isArray(draft.unitLessonMap[u0.id])) ? draft.unitLessonMap[u0.id] : [];
        let lessonSuffix = '';
        if (pickedLs.length === 1 && Array.isArray(u0.lessons)) {
          const lIdx = u0.lessons.findIndex(function (l) { return l.id === pickedLs[0]; });
          if (lIdx >= 0) lessonSuffix = ' ' + (lIdx + 1) + '차시';
        } else if (pickedLs.length > 1) {
          lessonSuffix = ' ' + pickedLs.length + '차시';
        }
        unitTag = semPrefix + cleanName + lessonSuffix;
      } else {
        unitTag = semPrefix + cleanName + ' 외 ' + (unitObjs.length - 1);
      }
    }

    if (isPrinciple && effCalc > 0 && effUnit === 0 && effWrong === 0) {
      const pName = pTopic ? String(pTopic.shortLabel || pTopic.label || '').replace(/\s*원리$/, '') : '원리연산';
      return '[원리연산] ' + pName + (draft.principleCompareMode ? ' (2방법)' : '');
    }

    if (!isPrinciple && effCalc > 0 && effUnit === 0 && effWrong === 0) {
      let calcLabel = grade + '학년 연산';
      let gradeTag = grade + '학년 연산';
      if (MathBank.drillBank && draft.calcTopicIds && draft.calcTopicIds.length) {
        const gSet = {};
        const validTopics = [];
        draft.calcTopicIds.forEach(function (tid) {
          const t = MathBank.drillBank.getTopic(tid);
          if (t && t.id === tid) {
            validTopics.push(t);
            if (t.grade) gSet[t.grade] = true;
          }
        });
        const gKeys = Object.keys(gSet).sort();
        if (gKeys.length === 1) gradeTag = gKeys[0] + '학년 연산';
        else if (gKeys.length > 1) gradeTag = '혼합 연산';
        if (validTopics.length) {
          const base = validTopics[0].shortLabel || validTopics[0].label;
          calcLabel = validTopics.length > 1 ? (base + ' 외 ' + (validTopics.length - 1)) : base;
        }
      }
      return '[' + gradeTag + '] ' + calcLabel;
    }

    if (effWrong > 0 && effCalc === 0 && effUnit === 0) {
      const srcLbl = WRONG_SRC_LABELS[draft.wrongSourceFilter] || '전체 오답';
      return '[오답 복습] ' + grade + '학년 ' + srcLbl;
    }

    if (effUnit > 0 && effCalc === 0) {
      const lvlShort = (MathBank.curriculum && typeof MathBank.curriculum.formatLevelCountsShort === 'function' && draft.unitLevelCounts)
        ? MathBank.curriculum.formatLevelCountsShort(draft.unitLevelCounts)
        : ('단원 ' + effUnit);
      const tail = effWrong > 0 ? (lvlShort + ' + 복습 ' + effWrong) : (lvlShort || ('단원 ' + effUnit));
      return (unitTag ? ('[' + unitTag + '] ') : '') + tail;
    }

    const parts = [];
    if (effCalc > 0) parts.push((isPrinciple ? '원리 ' : '연산 ') + effCalc);
    if (effUnit > 0) parts.push('단원 ' + effUnit);
    if (effWrong > 0) parts.push('복습 ' + effWrong);
    if (unitTag) {
      return '[' + unitTag + '] ' + parts.join(' · ');
    }
    return '[' + grade + '학년 통합] ' + parts.join(' · ');
  }

  function normalizePrincipleRound(round, topic, wantCount, titleOverride) {
    if (!round) return round;
    const g = (topic && topic.grade) || 1;
    round.grade = g;
    round.isPrincipleDrill = true;
    round.layout = 'principle-drill';
    if (titleOverride) round.title = titleOverride;
    if (wantCount && Array.isArray(round.questions) && round.questions.length > wantCount) {
      round.questions = round.questions.slice(0, wantCount);
      if (round.subtitle) {
        round.subtitle = String(round.subtitle).replace(/\(\d+문항\)/, '(' + round.questions.length + '문항)');
      }
    }
    (round.questions || []).forEach(function (q, idx) {
      q.kind = 'principle';
      q.grade = g;
      q.isPrincipleDrill = true;
      q.sectionLabel = '원리연산';
      q.num = idx + 1;
    });
    return round;
  }

  function buildRoundsFromDraft(child, draft, seedOverride) {
    const grade = Number(child.grade || 1);
    const firstSelGrade = (draft.unitIds && draft.unitIds.length) ? (getGradeOfUnitId(draft.unitIds[0]) || Number(draft.unitGrade || grade)) : Number(draft.unitGrade || grade);
    const notes = MathBank.state.getWrongNotesForChild(child.id, {
      grade: grade,
      status: draft.wrongFilter === 'all' ? 'all' : draft.wrongFilter,
      source: draft.wrongSourceFilter || 'all'
    });
    const effCalc = getEffectiveCalcCount(draft);
    const effUnit = (draft.unitCount > 0 && draft.unitIds.length) ? Number(draft.unitCount) : 0;
    const effWrongCount = Math.min(draft.wrongCount, notes.length);
    const baseSeed = seedOverride || MathBank.prng.makeCode('HUB');
    const nRounds = Math.max(1, Math.min(5, Number(draft.roundsCount || 1)));
    const isPrinciple = draft.calcMode === 'principle';
    const pTopic = isPrinciple ? getPrincipleTopicSafe(draft.principleGrade || grade, draft.principleTopicId) : null;
    const autoTitle = buildAutoSheetTitle(draft, grade, effCalc, effUnit, effWrongCount, pTopic);

    if (isPrinciple && effCalc > 0 && effUnit === 0 && effWrongCount === 0 && MathBank.principleDrill) {
      const pRounds = MathBank.principleDrill.buildBatch({
        topicId: pTopic ? pTopic.id : draft.principleTopicId,
        strategyIds: (draft.principleStrategyIds || []).slice(),
        compareMode: !!draft.principleCompareMode,
        showExample: draft.principleShowExample !== false,
        count: Math.max(2, Math.min(12, effCalc)),
        roundsCount: nRounds,
        seed: baseSeed
      });
      return (pRounds || []).map(function (r) { return normalizePrincipleRound(r, pTopic, effCalc, autoTitle); });
    }

    const sharedUsedFps = {};
    const rounds = [];
    const cleanLessonMap = buildCleanUnitLessonMap(draft.unitIds, draft.unitLessonMap);

    for (let r = 1; r <= nRounds; r++) {
      const round = MathBank.engine.buildUnifiedSheetRound({
        grade: effCalc > 0 ? (isPrinciple && pTopic ? pTopic.grade : grade) : firstSelGrade,
        roundNo: r,
        seed: nRounds === 1 ? baseSeed : (baseSeed + '-R' + r),
        title: autoTitle,
        sharedUsedFps: sharedUsedFps,
        includeConcept: draft.includeConcept,
        calc: (!isPrinciple && effCalc > 0 && draft.calcTopicIds.length)
          ? { topicIds: draft.calcTopicIds.slice(), count: effCalc, styleMode: draft.calcStyle }
          : null,
        principle: (isPrinciple && effCalc > 0 && pTopic && draft.principleStrategyIds.length)
          ? {
              topicId: pTopic.id,
              strategyIds: draft.principleStrategyIds.slice(),
              compareMode: !!draft.principleCompareMode,
              count: Math.max(1, Math.min(12, effCalc))
            }
          : null,
        unit: effUnit > 0
          ? (function () {
              const stageMode = inferUnitModeFromLevels(draft.unitLevelCounts);
              const stageProf = (MathBank.curriculum && typeof MathBank.curriculum.getStageProfile === 'function')
                ? MathBank.curriculum.getStageProfile(stageMode)
                : null;
              const lvCounts = Object.assign({ 1: 0, 2: 0, 3: 0, 4: 0 }, draft.unitLevelCounts || {});
              const arrMode = (stageProf && stageProf.arrangeMode) ? stageProf.arrangeMode : 'warmup';
              return {
                unitIds: draft.unitIds.slice(),
                unitLessonMap: cleanLessonMap,
                counts: lvCounts,
                stageMode: stageMode,
                miscRatio: stageProf ? stageProf.miscRatio : 0.20,
                channel: 'pdf',
                includePaperOnly: draft.includePaperOnly !== false,
                arrangeMode: arrMode,
                orderMode: arrMode === 'zigzag' ? 'mixed' : 'level'
              };
            })()
          : null,
        wrong: effWrongCount > 0
          ? { count: effWrongCount, mode: draft.wrongMode, notes: notes }
          : null
      });
      if (isPrinciple && pTopic && round && Array.isArray(round.questions)) {
        round.questions.forEach(function (q) {
          if (q.isPrincipleDrill && !q.grade) q.grade = pTopic.grade;
        });
      }
      rounds.push(round);
    }
    return rounds;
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

  function getDraftSummary(child) {
    const grade = Number((child && child.grade) || 1);
    const d = getDraft(grade);
    const unitGrade = (d.unitIds && d.unitIds.length) ? (getGradeOfUnitId(d.unitIds[0]) || Number(d.unitGrade || grade)) : Number(d.unitGrade || grade);
    const notes = MathBank.state.getWrongNotesForChild(child.id, {
      grade: grade,
      status: d.wrongFilter === 'all' ? 'all' : d.wrongFilter,
      source: d.wrongSourceFilter || 'all'
    });
    const effCalc = getEffectiveCalcCount(d);
    const effUnit = d.unitIds.length ? Number(d.unitCount || 0) : 0;
    const effWrong = Math.min(Number(d.wrongCount || 0), notes.length);
    const totalQ = effCalc + effUnit + effWrong;

    const isPrinciple = d.calcMode === 'principle';
    const pTopic = isPrinciple ? getPrincipleTopicSafe(d.principleGrade || grade, d.principleTopicId) : null;
    const autoTitle = buildAutoSheetTitle(d, grade, effCalc, effUnit, effWrong, pTopic);

    return {
      draft: d,
      grade: grade,
      unitGrade: unitGrade,
      calcMode: d.calcMode,
      principleTopic: pTopic,
      effCalc: effCalc,
      effUnit: effUnit,
      effWrong: effWrong,
      totalQ: totalQ,
      notes: notes,
      title: autoTitle
    };
  }

  function buildInAppSession(child) {
    const info = getDraftSummary(child);
    const d = info.draft;
    const seed = makeFreshRandomSeed();
    const cleanLessonMap = buildCleanUnitLessonMap(d.unitIds, d.unitLessonMap);
    const isPrinciple = d.calcMode === 'principle';

    if (isPrinciple && info.effUnit === 0 && info.effWrong === 0) {
      return null;
    }

    let calcTopicIds = d.calcTopicIds.slice();
    if (!isPrinciple && info.effCalc > 0 && !calcTopicIds.length && MathBank.drillBank) {
      const ct = MathBank.drillBank.getTopicsByGrade(info.grade);
      if (ct.length) calcTopicIds = [ct[0].id];
    }

    const round = MathBank.engine.buildUnifiedSheetRound({
      grade: (!isPrinciple && info.effCalc > 0 && info.effUnit === 0) ? info.grade : info.unitGrade,
      roundNo: 1,
      seed: seed,
      title: info.title,
      sharedUsedFps: {},
      includeConcept: !!d.includeConcept,
      calc: (!isPrinciple && info.effCalc > 0 && calcTopicIds.length)
        ? { topicIds: calcTopicIds, count: info.effCalc, styleMode: d.calcStyle || 'mix' }
        : null,
      principle: null,
      unit: info.effUnit > 0 && d.unitIds.length
        ? (function () {
            const stageMode = inferUnitModeFromLevels(d.unitLevelCounts);
            const stageProf = (MathBank.curriculum && typeof MathBank.curriculum.getStageProfile === 'function')
              ? MathBank.curriculum.getStageProfile(stageMode)
              : null;
            const lvCounts = Object.assign({ 1: 0, 2: 0, 3: 0, 4: 0 }, d.unitLevelCounts || {});
            const arrMode = (stageProf && stageProf.arrangeMode) ? stageProf.arrangeMode : 'warmup';
            return {
              unitIds: d.unitIds.slice(),
              unitLessonMap: cleanLessonMap,
              counts: lvCounts,
              stageMode: stageMode,
              miscRatio: stageProf ? stageProf.miscRatio : 0.20,
              channel: 'inapp',
              includePaperOnly: false,
              arrangeMode: arrMode,
              orderMode: arrMode === 'zigzag' ? 'mixed' : 'level'
            };
          })()
        : null,
      wrong: info.effWrong > 0
        ? { count: info.effWrong, mode: d.wrongMode || 'variant', notes: info.notes }
        : null
    });

    return {
      seed: seed,
      grade: (!isPrinciple && info.effCalc > 0 && info.effUnit === 0) ? info.grade : info.unitGrade,
      title: info.title,
      includeConcept: !!d.includeConcept,
      unitIds: d.unitIds.slice(),
      unitLessonMap: cleanLessonMap,
      questions: (round && Array.isArray(round.questions)) ? round.questions : [],
      summary: info
    };
  }

  function addWeakCalcTopic(grade, topicId) {
    const activeChild = (MathBank.state && MathBank.state.getActiveChild) ? MathBank.state.getActiveChild() : null;
    const targetGrade = (activeChild && activeChild.grade) ? Number(activeChild.grade) : Number(grade || 1);
    const d = getDraft(targetGrade);
    if (topicId && MathBank.principleDrill && MathBank.principleDrill.hasTopic(topicId)) {
      const pTopic = MathBank.principleDrill.getTopic(topicId);
      d.calcMode = 'principle';
      d.principleGrade = pTopic.grade || Number(grade || 1);
      d.principleTopicId = pTopic.id;
      d.principleStrategyIds = (pTopic.strategies || []).map(function (s) { return s.id; });
      if (d.calcCount < 4) d.calcCount = 6;
      if (d.calcCount > 12) d.calcCount = 6;
      d.recipeId = 'custom';
      d.openPanel = 'calc';
      persistDrafts();
      return;
    }
    d.calcMode = 'pure';
    d.calcGrade = Math.max(1, Math.min(3, Number(grade || targetGrade)));
    if (topicId && d.calcTopicIds.indexOf(topicId) === -1) {
      d.calcTopicIds.push(topicId);
    }
    const weakTopic = (topicId && MathBank.drillBank && MathBank.drillBank.getTopic) ? MathBank.drillBank.getTopic(topicId) : null;
    d.calcCat = weakTopic && weakTopic.category ? weakTopic.category : '';
    if (d.calcCount < 6) d.calcCount = 8;
    d.openPanel = 'calc';
    persistDrafts();
  }

  function addWeakUnitForBuilder(grade, unitId) {
    const activeChild = (MathBank.state && MathBank.state.getActiveChild) ? MathBank.state.getActiveChild() : null;
    const targetGrade = (activeChild && activeChild.grade) ? Number(activeChild.grade) : Number(grade || 1);
    const d = getDraft(targetGrade);
    const uObj = MathBank.curriculum ? MathBank.curriculum.getUnit(unitId) : null;
    const uGrade = (uObj && uObj.grade) ? Number(uObj.grade) : Number(grade || targetGrade);
    d.unitGrade = uGrade;
    d.unitSemester = (uObj && uObj.semester) ? uObj.semester : (uGrade + '-1');
    d.unitIds = unitId ? [unitId] : d.unitIds;
    d.unitLessonMap = {};
    d.unitTouched = true;
    d.openUnitAccId = unitId || '';
    if (sumLevels(d.unitLevelCounts) < 6) {
      d.unitLevelCounts = { 1: 2, 2: 4, 3: 2, 4: 0 };
    }
    d.unitCount = sumLevels(d.unitLevelCounts);
    d.unitMode = inferUnitModeFromLevels(d.unitLevelCounts);
    d.calcCount = 0;
    d.recipeId = 'custom';
    d.openPanel = 'unit';
    persistDrafts();
  }

  function formatCalcHeaderBadge(d, effCalc, pTopic, isStandalone) {
    if (effCalc === 0) {
      return d.calcMode === 'principle' ? '원리 0문항' : '0문항';
    }
    if (d.calcMode === 'principle') {
      const tName = pTopic ? (pTopic.shortLabel || pTopic.label) : '원리연산';
      const cmpSuffix = d.principleCompareMode ? ' · 2방법 비교' : (' · ' + d.principleStrategyIds.length + '전략');
      return effCalc + '문항 · ' + tName + cmpSuffix;
    }
    const colSuffix = (isStandalone && d.drillCols && d.drillCols !== 'auto') ? (' · ' + d.drillCols + '열') : '';
    return effCalc + '문항 · ' + d.calcTopicIds.length + '유형' + colSuffix;
  }

  function formatUnitHeaderBadge(d, effUnit) {
    const nUnits = (d.unitIds || []).length;
    if (effUnit === 0) {
      return nUnits > 0 ? ('0문항 · ' + nUnits + '단원') : '0문항';
    }
    const selectedLessonCount = (d.unitIds || []).reduce(function (sum, uid) {
      const arr = d.unitLessonMap && Array.isArray(d.unitLessonMap[uid]) ? d.unitLessonMap[uid] : [];
      return sum + arr.length;
    }, 0);
    const scopePart = nUnits > 0
      ? (' · ' + nUnits + '단원' + (selectedLessonCount > 0 ? (' ' + selectedLessonCount + '차시') : ''))
      : ' · 단원 미선택';
    const lvlShort = (MathBank.curriculum && typeof MathBank.curriculum.formatLevelCountsShort === 'function' && d.unitLevelCounts)
      ? MathBank.curriculum.formatLevelCountsShort(d.unitLevelCounts)
      : '';
    const lvlPart = lvlShort ? (' (' + lvlShort + ')') : '';
    return effUnit + '문항' + lvlPart + scopePart;
  }

  function ensureNeededGradesLoaded(gradesList, rerender) {
    if (!MathBank.gradeLoader) return;
    (gradesList || []).forEach(function (g) {
      const ng = Number(g);
      if (!ng || ng < 1 || ng > 3) return;
      if (MathBank.gradeLoader.isLoaded(ng) || loadingUnitGrades[ng] || attemptedUnitGrades[ng]) return;
      loadingUnitGrades[ng] = true;
      attemptedUnitGrades[ng] = true;
      MathBank.gradeLoader.ensureGrade(ng).catch(function () {}).finally(function () {
        delete loadingUnitGrades[ng];
        if (typeof rerender === 'function') rerender();
      });
    });
  }

  function renderBuilder(container, ctx) {
    const child = ctx.child;
    const grade = Number(child.grade || 1);
    const d = getDraft(grade);
    const recipes = getRecipes();
    const hasPrincipleEngine = !!(MathBank.principleDrill && MathBank.principleDrill.TOPICS && MathBank.principleDrill.TOPICS.length);
    const pTopic = hasPrincipleEngine ? normalizePrincipleDraft(d, grade) : null;

    const neededGrades = [d.unitGrade];
    (d.unitIds || []).forEach(function (uid) {
      const ug = getGradeOfUnitId(uid);
      if (ug && neededGrades.indexOf(ug) === -1) neededGrades.push(ug);
    });
    ensureNeededGradesLoaded(neededGrades, ctx.rerender);

    const calcGrade = Math.max(1, Math.min(3, Number(d.calcGrade || grade)));
    const calcTopics = MathBank.drillBank ? MathBank.drillBank.getTopicsByGrade(calcGrade) : [];
    const selectedCalcTopics = (MathBank.drillBank && MathBank.drillBank.getTopic)
      ? d.calcTopicIds.map(function (tid) {
          const t = MathBank.drillBank.getTopic(tid);
          return (t && t.id === tid) ? t : null;
        }).filter(Boolean)
      : [];
    const calcByCat = {};
    const catOrder = [];
    calcTopics.forEach(function (t) {
      if (!calcByCat[t.category]) {
        calcByCat[t.category] = [];
        catOrder.push(t.category);
      }
      calcByCat[t.category].push(t);
    });

    const pGrade = Number(d.principleGrade || grade);
    const pTopics = hasPrincipleEngine ? MathBank.principleDrill.getTopicsByGrade(pGrade) : [];
    const pStrategies = (pTopic && Array.isArray(pTopic.strategies)) ? pTopic.strategies : [];
    const canCompare = pStrategies.length >= 2;

    const uGrade = Number(d.unitGrade || grade);
    const sem1 = uGrade + '-1';
    const sem2 = uGrade + '-2';
    const allUnits = MathBank.curriculum ? MathBank.curriculum.getReadyUnitsByGrade(uGrade) : [];
    const semUnits = allUnits.filter(function (u) { return u.semester === d.unitSemester; });

    const activeWrongNotes = MathBank.state.getWrongNotesForChild(child.id, {
      grade: grade,
      status: d.wrongFilter === 'all' ? 'all' : d.wrongFilter,
      source: d.wrongSourceFilter || 'all'
    });

    const effCalc = getEffectiveCalcCount(d);
    const effUnit = d.unitIds.length ? d.unitCount : 0;
    const effWrong = Math.min(d.wrongCount, activeWrongNotes.length);
    const totalQ = effCalc + effUnit + effWrong;

    const badgeHTML = function (n, extra) {
      return n ? ' <span class="sb-mini-badge tnum' + (extra || '') + '">' + n + '</span>' : '';
    };

    const recipesHTML = recipes.map(function (rc) {
      return (
        '<button type="button" class="sb-recipe-card' + (d.recipeId === rc.id ? ' is-active' : '') + '" data-recipe="' + esc(rc.id) + '">' +
          '<span class="rc-ico">' + esc(rc.ico) + '</span>' +
          '<span class="rc-name">' + esc(rc.name) + '</span>' +
          '<span class="rc-desc">' + esc(rc.desc) + '</span>' +
        '</button>'
      );
    }).join('');

    const calcModeSwitchHTML = !hasPrincipleEngine ? '' : (
      '<div class="mb-seg dr-mode-switch">' +
        '<button type="button" class="mb-seg-btn' + (d.calcMode === 'pure' ? ' is-active' : '') + '" data-calc-mode="pure">⚡ 순수 연산</button>' +
        '<button type="button" class="mb-seg-btn' + (d.calcMode === 'principle' ? ' is-active is-principle' : '') + '" data-calc-mode="principle">🧩 원리·전략 (여러 방법)</button>' +
      '</div>'
    );

    let calcDetailHTML = '';
    if (d.openPanel === 'calc') {
      if (d.calcMode === 'principle' && hasPrincipleEngine) {
        const isStandalonePrinciple = effUnit === 0 && effWrong === 0;
        const stratNamesSel = d.principleStrategyIds.slice(0, 2).map(function (sid) {
          const found = pStrategies.find(function (s) { return s.id === sid; });
          return found ? found.label : sid;
        });
        calcDetailHTML =
          '<div class="sb-row-between">' +
            '<span class="sb-label">원리 연산 문항 수 <small style="color:var(--ink-500);font-weight:700;">(' + (d.principleCompareMode ? '쪽당 3문항' : '쪽당 6문항') + ')</small></span>' +
            '<div class="mb-stepper">' +
              '<button type="button" class="mb-step-btn" data-step="pcalc:-1">−</button>' +
              '<span class="mb-step-val">' + Math.min(12, d.calcCount) + '</span>' +
              '<button type="button" class="mb-step-btn" data-step="pcalc:+1">+</button>' +
            '</div>' +
          '</div>' +
          '<div class="sb-step-box">' +
            '<div class="sb-step-cap"><span>1. 원리 연산 학년 · 주제</span><span>' + pGrade + '학년 ' + pTopics.length + '주제</span></div>' +
            '<div class="mb-seg">' +
              [1, 2, 3].map(function (g) {
                return '<button type="button" class="mb-seg-btn' + (pGrade === g ? ' is-active' : '') + '" data-p-grade="' + g + '">' + g + '학년</button>';
              }).join('') +
            '</div>' +
            '<div class="sb-chip-wrap">' +
              pTopics.map(function (t) {
                const sel = pTopic && t.id === pTopic.id;
                return '<button type="button" class="mb-chip' + (sel ? ' is-selected' : '') + '" data-p-topic="' + esc(t.id) + '">' + esc(t.label) + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +
          '<div class="sb-step-box">' +
            '<div class="sb-step-cap"><span>2. 풀이 전략 선택 (복수 선택 가능)</span><span>' + d.principleStrategyIds.length + '/' + pStrategies.length + ' 선택</span></div>' +
            '<div class="sb-chip-wrap">' +
              pStrategies.map(function (s) {
                const on = d.principleStrategyIds.indexOf(s.id) !== -1;
                return '<button type="button" class="pd-strat-chip' + (on ? ' active' : '') + '" data-p-strat="' + esc(s.id) + '">' + (on ? '✓ ' : '') + esc(s.label) + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +
          (canCompare
            ? '<div class="pd-compare-card">' +
                '<label class="pd-compare-toggle">' +
                  '<input type="checkbox" id="sb-p-compare"' + (d.principleCompareMode ? ' checked' : '') + ' />' +
                  '<span>⚖️ 같은 식 2가지 방법 비교 모드</span>' +
                '</label>' +
                '<div class="pd-compare-hint">' +
                  (d.principleCompareMode
                    ? ('하나의 식을 <b>' + esc(stratNamesSel[0] || '') + '</b> vs <b>' + esc(stratNamesSel[1] || '') + '</b> 두 방법으로 나란히 풀어 비교해요.')
                    : '전략 2개를 선택해 같은 계산식을 두 가지 방법으로 나란히 비교하며 풀 수 있어요.') +
                '</div>' +
              '</div>'
            : '') +
          (isStandalonePrinciple
            ? '<div class="sb-chip-wrap">' +
                '<button type="button" class="mb-chip' + (d.principleShowExample ? ' is-selected' : '') + '" id="sb-p-example">' + (d.principleShowExample ? '✓ ' : '') + '💡 학습지 상단 예시 따라하기 포함</button>' +
              '</div>' +
              '<div style="font-size:11.5px;color:var(--brand-700);background:var(--brand-50);padding:7px 10px;border-radius:10px;line-height:1.4;">※ 원리·전략 단독 출제는 A4 PDF 인쇄 전용입니다.</div>'
            : '<div style="font-size:11.5px;color:var(--ink-500);line-height:1.4;">※ 단원·오답 문제와 함께 출제하면 통합 A4 학습지에 원리 연산 블록이 자동 배치됩니다.</div>');
      } else {
        const MUL_PRESETS = [
          { id: '2345', label: '2·5·3·4단', ids: ['g2-mul-2', 'g2-mul-5', 'g2-mul-3', 'g2-mul-4'] },
          { id: '6789', label: '6·7·8·9단', ids: ['g2-mul-6', 'g2-mul-7', 'g2-mul-8', 'g2-mul-9'] },
          { id: 'all', label: '0·1단 포함 전체', ids: ['g2-mul-2', 'g2-mul-3', 'g2-mul-4', 'g2-mul-5', 'g2-mul-6', 'g2-mul-7', 'g2-mul-8', 'g2-mul-9', 'g2-mul-01'] }
        ];
        const selCountByGrade = { 1: 0, 2: 0, 3: 0 };
        selectedCalcTopics.forEach(function (t) {
          const tg = Number(t.grade);
          if (selCountByGrade[tg] != null) selCountByGrade[tg] += 1;
        });
        const selCountByCat = {};
        calcTopics.forEach(function (t) {
          if (d.calcTopicIds.indexOf(t.id) !== -1) selCountByCat[t.category] = (selCountByCat[t.category] || 0) + 1;
        });
        const activeCat = catOrder.indexOf(d.calcCat) !== -1
          ? d.calcCat
          : (catOrder.find(function (c) { return selCountByCat[c]; }) || catOrder[0] || '');
        const nSel = selectedCalcTopics.length;
        const selSummaryText = nSel
          ? ('선택 ' + nSel + '개' + [1, 2, 3].filter(function (g) { return selCountByGrade[g]; }).map(function (g) {
              return ' · ' + g + '학년 ' + selCountByGrade[g];
            }).join(''))
          : '선택된 연산 없음 · 아래에서 유형을 눌러 주세요';
        const hasAnyVert = selectedCalcTopics.some(function (t) { return !!t.supportsVert; });
        const isVertAllowed = hasAnyVert && d.calcStyle !== 'horiz';
        const isStandalonePure = nSel > 0 && effUnit === 0 && effWrong === 0;
        const hasStepBoxTopic = selectedCalcTopics.some(function (t) { return STEP_BOX_TOPIC_IDS.indexOf(t.id) !== -1; });
        const hasG1Vert = selectedCalcTopics.some(function (t) { return Number(t.grade) === 1 && !!t.supportsVert; });
        const hasG2Vert = selectedCalcTopics.some(function (t) { return Number(t.grade) === 2 && !!t.supportsVert && String(t.id || '').indexOf('g2-mul-') !== 0; });

        const showStyleOpt = nSel > 0 && hasAnyVert;
        const showColsOpt = isStandalonePure;
        const showStepBoxOpt = isVertAllowed && hasStepBoxTopic;
        const showVertGuideOpt = isVertAllowed && (hasG1Vert || hasG2Vert);
        const showExampleOpt = isStandalonePure;
        const showProcessAnsOpt = isStandalonePure && !!d.includeAnswers && Number(d.roundsCount || 1) === 1;
        const hasAnyPrintOpt = showStyleOpt || showColsOpt || showStepBoxOpt || showVertGuideOpt || showExampleOpt || showProcessAnsOpt;

        const vertGuideLabel = (hasG1Vert && hasG2Vert)
          ? '세로셈 점선 격자(1학년) · 올림/내림 보조칸(2학년)'
          : (hasG1Vert ? '1학년 세로셈 점선 격자 표시' : '2학년 세로셈 올림/내림 보조칸 표시');

        const styleLabel = { mix: '가로·세로 혼합', horiz: '가로셈', vert: '세로셈' }[d.calcStyle] || '가로·세로 혼합';
        const colsLabel = DRILL_COLS_LABELS[d.drillCols] || '열 자동';
        const optSummaryParts = [];
        if (showStyleOpt) optSummaryParts.push(styleLabel);
        if (showColsOpt) optSummaryParts.push(colsLabel);
        if (showExampleOpt && d.drillShowExample !== false) optSummaryParts.push('예시 포함');
        if (showStepBoxOpt && d.showCalcStepBoxes) optSummaryParts.push('과정 빈칸');
        if (showVertGuideOpt && d.drillVertGuide !== false) optSummaryParts.push(hasG1Vert && !hasG2Vert ? '점선 격자' : '보조칸');
        if (showProcessAnsOpt && d.drillProcessAnswer !== false) optSummaryParts.push('과정 정답');
        const optSummary = optSummaryParts.join(' · ') || '기본 설정';

        const activeIsBridge = activeCat.indexOf('2학년 연계') !== -1;
        const activeMulPresetsHTML = (calcGrade === 2 && activeCat.indexOf('곱셈구구') !== -1)
          ? '<div class="sb-chip-wrap sb-mul-preset-row">' +
              MUL_PRESETS.map(function (p) {
                const allOn = p.ids.every(function (id) { return d.calcTopicIds.indexOf(id) !== -1; });
                return '<button type="button" class="mb-chip sb-mul-preset-chip' + (allOn ? ' is-selected' : '') + '" data-mul-preset="' + p.id + '">' + (allOn ? '✓ ' : '') + esc(p.label) + '</button>';
              }).join('') +
              '<button type="button" class="mb-chip sb-mul-preset-chip is-clear" data-mul-preset="clear">선택 해제</button>' +
            '</div>'
          : '';

        calcDetailHTML =
          '<div class="sb-calc-sel-row">' +
            '<span class="sb-calc-sel-sum tnum' + (nSel ? '' : ' is-empty') + '">' + esc(selSummaryText) + '</span>' +
            (nSel
              ? '<span class="sb-calc-sel-actions">' +
                  '<button type="button" class="sb-text-btn" id="sb-calc-sel-toggle">' + (d.calcSelOpen ? '접기 ▴' : '펼치기 ▾') + '</button>' +
                  '<button type="button" class="sb-text-btn" id="sb-calc-clear-all">전체 해제</button>' +
                '</span>'
              : '') +
          '</div>' +
          (nSel && d.calcSelOpen
            ? '<div class="sb-chip-wrap sb-calc-sel-chips">' +
                selectedCalcTopics.map(function (t) {
                  return '<button type="button" class="mb-chip is-selected" data-calc-remove-topic="' + esc(t.id) + '">' + t.grade + '학년 · ' + esc(t.shortLabel || t.label) + ' ✕</button>';
                }).join('') +
              '</div>'
            : '') +
          '<div class="mb-seg sb-calc-grade-seg">' +
            [1, 2, 3].map(function (g) {
              return '<button type="button" class="mb-seg-btn' + (calcGrade === g ? ' is-active' : '') + '" data-calc-grade="' + g + '">' + g + '학년' + badgeHTML(selCountByGrade[g], calcGrade === g ? ' is-on' : '') + '</button>';
            }).join('') +
          '</div>' +
          (catOrder.length > 1
            ? '<div class="sb-cat-tabs" role="tablist">' +
                catOrder.map(function (cat) {
                  const isBridge = cat.indexOf('2학년 연계') !== -1;
                  const label = isBridge ? cat.replace('(2학년 연계)', '').trim() : cat;
                  const on = cat === activeCat;
                  return '<button type="button" role="tab" aria-selected="' + (on ? 'true' : 'false') + '" class="sb-cat-tab' + (on ? ' is-active' : '') + (isBridge ? ' is-bridge' : '') + '" data-calc-cat="' + esc(cat) + '">' +
                    esc(label) + badgeHTML(selCountByCat[cat], on ? ' is-on' : '') + '</button>';
                }).join('') +
              '</div>'
            : '') +
          (activeCat
            ? '<div class="sb-calc-cat-block' + (activeIsBridge ? ' is-bridge' : '') + '">' +
                (activeIsBridge ? '<div class="sb-cat-title is-bridge">' + esc(activeCat.replace('(2학년 연계)', '').trim()) + ' <span class="sb-cat-badge">2학년 연계</span></div>' : '') +
                activeMulPresetsHTML +
                '<div class="sb-chip-wrap">' +
                  calcByCat[activeCat].map(function (t) {
                    const sel = d.calcTopicIds.indexOf(t.id) !== -1;
                    return '<button type="button" class="mb-chip sb-topic-chip' + (sel ? ' is-selected' : '') + '" data-calc-topic="' + t.id + '">' + esc(t.shortLabel || t.label) + '</button>';
                  }).join('') +
                '</div>' +
              '</div>'
            : '<div style="font-size:12px;color:var(--ink-500);">이 학년에는 연산 유형이 없어요.</div>') +
          '<div class="sb-calc-count-row">' +
            '<span class="sb-label">문항 수 <small class="tnum">(최대 24)</small></span>' +
            '<div class="mb-stepper">' +
              '<button type="button" class="mb-step-btn" data-step="calc:-2">−</button>' +
              '<span class="mb-step-val tnum">' + d.calcCount + '</span>' +
              '<button type="button" class="mb-step-btn" data-step="calc:+2">+</button>' +
            '</div>' +
            '<div class="sb-calc-count-chips">' +
              [10, 16, 20, 24].map(function (n) {
                return '<button type="button" class="mb-chip sb-count-chip tnum' + (Number(d.calcCount) === n ? ' is-selected' : '') + '" data-calc-count="' + n + '">' + n + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +
          (hasAnyPrintOpt
            ? '<div class="sb-calc-opts' + (d.calcOptsOpen ? ' is-open' : '') + '">' +
                '<button type="button" class="sb-calc-opts-head" id="sb-calc-opts-toggle" aria-expanded="' + (d.calcOptsOpen ? 'true' : 'false') + '">' +
                  '<span class="sb-calc-opts-title">⚙️ 인쇄·배치 옵션</span>' +
                  '<span class="sb-calc-opts-sum">' + esc(optSummary) + '</span>' +
                  '<span class="sb-calc-opts-arrow">' + (d.calcOptsOpen ? '▲' : '▼') + '</span>' +
                '</button>' +
                (d.calcOptsOpen
                  ? '<div class="sb-calc-opts-body">' +
                      (showStyleOpt
                        ? '<div class="sb-step-box">' +
                            '<div class="sb-step-cap"><span>식 형태</span></div>' +
                            '<div class="mb-seg">' +
                              [['mix', '가로·세로 혼합'], ['horiz', '가로셈'], ['vert', '세로셈']].map(function (pair) {
                                return '<button type="button" class="mb-seg-btn' + (d.calcStyle === pair[0] ? ' is-active' : '') + '" data-calc-style="' + pair[0] + '">' + pair[1] + '</button>';
                              }).join('') +
                            '</div>' +
                          '</div>'
                        : '') +
                      (showColsOpt
                        ? '<div class="sb-step-box">' +
                            '<div class="sb-step-cap"><span>PDF 배치 열 수</span><span>자동은 문항·유형별 최적 배치</span></div>' +
                            '<div class="mb-seg">' +
                              [['auto', '자동'], ['2', '2열'], ['3', '3열']].map(function (pair) {
                                return '<button type="button" class="mb-seg-btn' + ((d.drillCols || 'auto') === pair[0] ? ' is-active' : '') + '" data-drill-cols="' + pair[0] + '">' + pair[1] + '</button>';
                              }).join('') +
                            '</div>' +
                          '</div>'
                        : '') +
                      ((showStepBoxOpt || showVertGuideOpt || showExampleOpt || showProcessAnsOpt)
                        ? '<div class="sb-chip-wrap sb-drill-opts-wrap">' +
                            (showStepBoxOpt
                              ? '<button type="button" class="mb-chip sb-opt-chip' + (d.showCalcStepBoxes ? ' is-selected' : '') + '" data-toggle-opt="showCalcStepBoxes">' + (d.showCalcStepBoxes ? '✓ ' : '') + '계산 과정 빈칸 표시 (세로 나눗셈·두×두)</button>'
                              : '') +
                            (showVertGuideOpt
                              ? '<button type="button" class="mb-chip sb-opt-chip' + (d.drillVertGuide !== false ? ' is-selected' : '') + '" data-toggle-opt="drillVertGuide">' + (d.drillVertGuide !== false ? '✓ ' : '') + esc(vertGuideLabel) + '</button>'
                              : '') +
                            (showExampleOpt
                              ? '<button type="button" class="mb-chip sb-opt-chip' + (d.drillShowExample !== false ? ' is-selected' : '') + '" data-toggle-opt="drillShowExample">' + (d.drillShowExample !== false ? '✓ ' : '') + '상단 예시 풀이 박스 포함</button>'
                              : '') +
                            (showProcessAnsOpt
                              ? '<button type="button" class="mb-chip sb-opt-chip' + (d.drillProcessAnswer !== false ? ' is-selected' : '') + '" data-toggle-opt="drillProcessAnswer">' + (d.drillProcessAnswer !== false ? '✓ ' : '') + '정답지에 문제 동일 배치 · 풀이 과정 표시</button>'
                              : '') +
                          '</div>'
                        : '') +
                    '</div>'
                  : '') +
              '</div>'
            : '');
      }
    }

    const calcBodyHTML = d.openPanel !== 'calc' ? '' : (
      '<div class="sb-acc-body">' +
        calcModeSwitchHTML +
        calcDetailHTML +
      '</div>'
    );

    function readPoolStatsSafe(unitIds, lessonMapOrId) {
      if (!MathBank.engine || typeof MathBank.engine.getPoolStats !== 'function' || !unitIds || !unitIds.length) {
        return {
          total: 0,
          families: 0,
          byLevel: { 1: { total: 0, families: 0 }, 2: { total: 0, families: 0 }, 3: { total: 0, families: 0 }, 4: { total: 0, families: 0 } }
        };
      }
      const filter = {
        unitIds: unitIds,
        channel: 'pdf',
        includePaperOnly: d.includePaperOnly !== false
      };
      if (typeof lessonMapOrId === 'string') filter.lessonIds = [lessonMapOrId];
      else if (lessonMapOrId && typeof lessonMapOrId === 'object') filter.unitLessonMap = lessonMapOrId;
      return MathBank.engine.getPoolStats(filter);
    }

    function getLevelAvailCount(stats, lvl) {
      const row = stats && stats.byLevel && stats.byLevel[lvl];
      if (!row) return 0;
      return Number(row.total) || 0;
    }

    function formatPoolMiniText(stats) {
      const tags = { 1: '기', 2: '유', 3: '응', 4: '심' };
      const parts = [];
      [1, 2, 3, 4].forEach(function (lv) {
        const c = getLevelAvailCount(stats, lv);
        if (c > 0) parts.push(tags[lv] + c);
      });
      const tot = Number(stats && stats.total) || 0;
      if (tot === 0) return '0종';
      return tot + '종' + (parts.length ? (' · ' + parts.join(' ')) : '');
    }

    const activeLessonMap = buildCleanUnitLessonMap(d.unitIds, d.unitLessonMap);
    const activePoolStats = readPoolStatsSafe(d.unitIds, activeLessonMap);
    const activeTotalAvail = Number(activePoolStats && activePoolStats.total) || 0;

    let unitBodyHTML = '';
    if (d.openPanel === 'unit') {
      const unitCountByGrade = { 1: 0, 2: 0, 3: 0 };
      const unitCountBySem = {};
      const cancelChips = [];
      let totalSelectedLessons = 0;

      (d.unitIds || []).forEach(function (uid) {
        const ug = getGradeOfUnitId(uid);
        const usem = getSemOfUnitId(uid);
        if (unitCountByGrade[ug] != null) unitCountByGrade[ug] += 1;
        if (usem) unitCountBySem[usem] = (unitCountBySem[usem] || 0) + 1;

        const uObj = MathBank.curriculum ? MathBank.curriculum.getUnit(uid) : null;
        const uTitle = uObj ? String(uObj.shortTitle || uObj.title || uid).replace(/^\d+\.\s*/, '') : uid;
        const uSem = (uObj && uObj.semester) ? uObj.semester : usem;
        const pickedLs = (d.unitLessonMap && Array.isArray(d.unitLessonMap[uid])) ? d.unitLessonMap[uid] : [];
        if (pickedLs.length === 0) {
          cancelChips.push({
            label: (uSem ? (uSem + ' ') : '') + uTitle + ' (전체)',
            attr: 'data-remove-unit="' + esc(uid) + '"'
          });
        } else {
          totalSelectedLessons += pickedLs.length;
          pickedLs.forEach(function (lid) {
            let lLbl = '차시';
            if (uObj && Array.isArray(uObj.lessons)) {
              const li = uObj.lessons.findIndex(function (l) { return l.id === lid; });
              if (li >= 0) lLbl = (li + 1) + '차시';
            }
            cancelChips.push({
              label: (uSem ? (uSem + ' ') : '') + uTitle + ' · ' + lLbl,
              attr: 'data-remove-lesson="' + esc(uid) + '::' + esc(lid) + '"'
            });
          });
        }
      });

      const nSelUnits = (d.unitIds || []).length;
      const selSummaryTxt = nSelUnits
        ? ('선택 ' + nSelUnits + '단원' + (totalSelectedLessons > 0 ? (' · ' + totalSelectedLessons + '차시') : ' · 전체차시') + ' (보유 ' + activeTotalAvail + '종)')
        : '선택된 단원 없음 · 아래에서 단원 또는 차시를 눌러 주세요';

      const selBarHTML =
        '<div class="sb-sel-bar">' +
          '<div class="sb-calc-sel-row">' +
            '<span class="sb-calc-sel-sum tnum' + (nSelUnits ? '' : ' is-empty') + '">' + esc(selSummaryTxt) + '</span>' +
            (nSelUnits
              ? '<span class="sb-calc-sel-actions">' +
                  '<button type="button" class="sb-text-btn" id="sb-unit-sel-toggle">' + (d.unitSelOpen ? '접기 ▴' : '펼치기 ▾') + '</button>' +
                  '<button type="button" class="sb-text-btn" id="sb-unit-clear-all">전체 해제</button>' +
                '</span>'
              : '') +
          '</div>' +
          (nSelUnits && d.unitSelOpen
            ? '<div class="sb-chip-wrap sb-calc-sel-chips">' +
                cancelChips.map(function (ch) {
                  return '<button type="button" class="mb-chip is-selected" ' + ch.attr + '>' + esc(ch.label) + ' ✕</button>';
                }).join('') +
              '</div>'
            : '') +
        '</div>';

      const unitListHTML = loadingUnitGrades[uGrade]
        ? '<div class="mb-empty-box" style="padding:14px;">⏳ ' + uGrade + '학년 단원을 불러오는 중입니다...</div>'
        : (semUnits.length
          ? '<div class="sb-uacc-list">' +
              semUnits.map(function (u) {
                const isSel = d.unitIds.indexOf(u.id) !== -1;
                const pickedLs = (d.unitLessonMap && Array.isArray(d.unitLessonMap[u.id])) ? d.unitLessonMap[u.id] : [];
                const isAllSel = isSel && pickedLs.length === 0;
                const isPartSel = isSel && pickedLs.length > 0;
                const isOpen = d.openUnitAccId === u.id;
                const uStats = readPoolStatsSafe([u.id], null);
                const uAvail = Number(uStats && uStats.total) || 0;
                const lessons = Array.isArray(u.lessons) ? u.lessons : [];

                const subTxt = isAllSel
                  ? ('전체 차시 선택 · 보유 ' + uAvail + '종')
                  : (isPartSel
                    ? (pickedLs.length + '/' + lessons.length + '차시 선택 · 보유 ' + uAvail + '종')
                    : ('보유 ' + uAvail + '종 · ' + lessons.length + '차시'));

                const toggleLbl = isAllSel ? '✓ 전체' : (isPartSel ? (pickedLs.length + '차시') : '전체');
                const toggleCls = isAllSel ? ' is-all' : (isPartSel ? ' is-part' : '');

                const accBodyHTML = !isOpen ? '' : (
                  '<div class="sb-uacc-body">' +
                    '<div class="sb-uacc-body-hd">' +
                      '<span>차시 다중 선택 (기·유·응·심 보유 수)</span>' +
                      '<div style="display:flex;gap:4px;">' +
                        '<button type="button" class="sb-text-btn" data-uacc-all="' + esc(u.id) + '" style="min-height:24px;padding:0 5px;">전체 차시</button>' +
                        (isSel ? '<button type="button" class="sb-text-btn" data-remove-unit="' + esc(u.id) + '" style="min-height:24px;padding:0 5px;">해제</button>' : '') +
                      '</div>' +
                    '</div>' +
                    '<div class="sb-chip-wrap">' +
                      lessons.map(function (l, lIdx) {
                        const lOn = isPartSel ? (pickedLs.indexOf(l.id) !== -1) : false;
                        const lStats = readPoolStatsSafe([u.id], l.id);
                        return (
                          '<button type="button" class="sb-lesson-chip' + (lOn ? ' is-selected' : (isAllSel ? ' is-implicit' : '')) + '" data-lesson-uid="' + esc(u.id) + '" data-lesson-id="' + esc(l.id) + '">' +
                            '<span class="sb-lesson-title">' + (lOn ? '✓ ' : '') + (lIdx + 1) + '차시 · ' + esc(l.title) + '</span>' +
                            '<span class="sb-lesson-stat tnum">' + esc(formatPoolMiniText(lStats)) + '</span>' +
                          '</button>'
                        );
                      }).join('') +
                    '</div>' +
                  '</div>'
                );

                return (
                  '<div class="sb-uacc-item' + (isSel ? ' is-selected' : '') + (isOpen ? ' is-open' : '') + '">' +
                    '<div class="sb-uacc-row">' +
                      '<button type="button" class="sb-uacc-open" data-uacc-open="' + esc(u.id) + '">' +
                        '<span class="sb-uacc-arrow">' + (isOpen ? '▾' : '▸') + '</span>' +
                        '<div class="sb-uacc-info">' +
                          '<div class="sb-uacc-title">' + esc(u.shortTitle) + '</div>' +
                          '<div class="sb-uacc-sub tnum">' + esc(subTxt) + '</div>' +
                        '</div>' +
                      '</button>' +
                      '<button type="button" class="sb-uacc-toggle' + toggleCls + '" data-uacc-toggle="' + esc(u.id) + '">' + toggleLbl + '</button>' +
                    '</div>' +
                    accBodyHTML +
                  '</div>'
                );
              }).join('') +
            '</div>'
          : '<div class="mb-empty-box" style="padding:14px;">' + uGrade + '학년 단원 데이터 준비 중입니다. (연산 출제는 지금 바로 가능해요)</div>');

      const unitLevelsMeta = (MathBank.curriculum && Array.isArray(MathBank.curriculum.LEVELS))
        ? MathBank.curriculum.LEVELS
        : LEVELS_FALLBACK;
      let hasLevelOverflow = false;
      const unitLvlRowsHTML = unitLevelsMeta.map(function (lv) {
        const cnt = Number((d.unitLevelCounts && d.unitLevelCounts[lv.id]) || 0);
        const avail = getLevelAvailCount(activePoolStats, lv.id);
        const isOver = cnt > 0 && cnt > avail;
        if (isOver) hasLevelOverflow = true;
        return (
          '<div class="sb-lvl-row' + (cnt === 0 ? ' is-zero' : '') + (isOver ? ' is-over' : '') + '">' +
            '<div class="sb-lvl-left">' +
              '<span class="set-lvl-dot" style="background:' + lv.color + ';"></span>' +
              '<span class="sb-lvl-name">Lv.' + lv.id + ' ' + esc(lv.name) + '</span>' +
              '<span class="sb-lvl-avail tnum' + (isOver ? ' is-over' : '') + '">' +
                (isOver ? ('보유 ' + avail + ' · 초과') : ('보유 ' + avail + '종')) +
              '</span>' +
            '</div>' +
            '<div class="mb-stepper is-compact">' +
              '<button type="button" class="mb-step-btn" data-unit-lvl="' + lv.id + ':-1">−</button>' +
              '<span class="mb-step-val tnum">' + cnt + '</span>' +
              '<button type="button" class="mb-step-btn" data-unit-lvl="' + lv.id + ':+1">+</button>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      unitBodyHTML =
        '<div class="sb-acc-body">' +
          selBarHTML +
          '<div class="sb-step-box">' +
            '<div class="mb-seg">' +
              [1, 2, 3].map(function (g) {
                return '<button type="button" class="mb-seg-btn' + (uGrade === g ? ' is-active' : '') + '" data-unit-grade="' + g + '">' +
                  g + '학년' + badgeHTML(unitCountByGrade[g], uGrade === g ? ' is-on' : '') +
                '</button>';
              }).join('') +
            '</div>' +
            '<div class="mb-seg">' +
              '<button type="button" class="mb-seg-btn' + (d.unitSemester === sem1 ? ' is-active' : '') + '" data-unit-sem="' + sem1 + '">1학기' + badgeHTML(unitCountBySem[sem1], d.unitSemester === sem1 ? ' is-on' : '') + '</button>' +
              '<button type="button" class="mb-seg-btn' + (d.unitSemester === sem2 ? ' is-active' : '') + '" data-unit-sem="' + sem2 + '">2학기' + badgeHTML(unitCountBySem[sem2], d.unitSemester === sem2 ? ' is-on' : '') + '</button>' +
            '</div>' +
            unitListHTML +
            (totalSelectedLessons >= 2
              ? '<div class="sb-lesson-note">' + (d.includeConcept ? '💡 개념박스 포함 중: 선택한 차시 순서대로 <b>[차시 개념 → 문제]</b>가 자동 배치됩니다.' : '💡 회차·인쇄 옵션에서 <b>단원 개념박스 포함</b>을 켜면 차시별 개념 설명 후 문제가 순서대로 배치됩니다.') + '</div>'
              : '') +
          '</div>' +
          '<div class="sb-step-box" style="border-top:1px solid var(--border-subtle);padding-top:10px;">' +
            '<div class="sb-step-cap">' +
              '<span>난이도별 문항 수 <small class="tnum" style="font-weight:700;">(보유 ' + activeTotalAvail + '종)</small></span>' +
              '<div style="display:flex;align-items:center;gap:6px;">' +
                (hasLevelOverflow ? '<button type="button" class="sb-fit-pool-btn" id="sb-btn-fit-pool">보유 맞춤</button>' : '') +
                '<span class="tnum" style="color:var(--brand-700);font-weight:800;">합계 ' + d.unitCount + '문항</span>' +
                (d.unitCount > 0 ? '<button type="button" class="sb-text-btn" id="sb-unit-lvl-zero" style="min-height:22px;padding:0 4px;">0으로</button>' : '') +
              '</div>' +
            '</div>' +
            '<div class="sb-lvl-rows">' + unitLvlRowsHTML + '</div>' +
          '</div>' +
        '</div>';
    }

    const wrongBodyHTML = d.openPanel !== 'wrong' ? '' : (
      '<div class="sb-acc-body">' +
        '<div class="sb-row-between">' +
          '<span class="sb-label">오답 끼워 넣기 (보유 ' + activeWrongNotes.length + '건)</span>' +
          '<div class="mb-stepper">' +
            '<button type="button" class="mb-step-btn" data-step="wrong:-1">−</button>' +
            '<span class="mb-step-val">' + d.wrongCount + '</span>' +
            '<button type="button" class="mb-step-btn" data-step="wrong:+1">+</button>' +
          '</div>' +
        '</div>' +
        '<div class="mb-seg">' +
          [['all', '전체 출처'], ['paper_sheet', '🖨️ 학습지'], ['math_bank_inapp', '✏️ 인앱'], ['math_world', '🏔️ 수학월드']].map(function (pair) {
            return '<button type="button" class="mb-seg-btn' + ((d.wrongSourceFilter || 'all') === pair[0] ? ' is-active' : '') + '" data-wrong-source="' + pair[0] + '">' + pair[1] + '</button>';
          }).join('') +
        '</div>' +
        '<div class="mb-seg">' +
          [['variant', '숫자 변형 복습'], ['exact', '틀린 문제 그대로']].map(function (pair) {
            return '<button type="button" class="mb-seg-btn' + (d.wrongMode === pair[0] ? ' is-active' : '') + '" data-wrong-mode="' + pair[0] + '">' + pair[1] + '</button>';
          }).join('') +
        '</div>' +
        '<div class="mb-seg">' +
          [['all', '전체 상태'], ['wrong', '✕ 틀림만'], ['unsure', '△ 애매만']].map(function (pair) {
            return '<button type="button" class="mb-seg-btn' + (d.wrongFilter === pair[0] ? ' is-active' : '') + '" data-wrong-filter="' + pair[0] + '">' + pair[1] + '</button>';
          }).join('') +
        '</div>' +
      '</div>'
    );

    const optsBodyHTML = d.openPanel !== 'opts' ? '' : (
      '<div class="sb-acc-body">' +
        '<div class="sb-row-between">' +
          '<span class="sb-label">한 번에 뽑을 회차 수</span>' +
          '<div class="mb-stepper">' +
            '<button type="button" class="mb-step-btn" data-step="rounds:-1">−</button>' +
            '<span class="mb-step-val">' + d.roundsCount + '회</span>' +
            '<button type="button" class="mb-step-btn" data-step="rounds:+1">+</button>' +
          '</div>' +
        '</div>' +
        '<div class="sb-chip-wrap">' +
          '<button type="button" class="mb-chip' + (d.includeAnswers ? ' is-selected' : '') + '" data-toggle-opt="includeAnswers">' + (d.includeAnswers ? '✓ ' : '') + '정답·해설지 포함</button>' +
          '<button type="button" class="mb-chip' + (d.includeConcept ? ' is-selected' : '') + '" data-toggle-opt="includeConcept">' + (d.includeConcept ? '✓ ' : '') + '단원 개념박스 포함</button>' +
          '<button type="button" class="mb-chip' + (d.includePaperOnly !== false ? ' is-selected' : '') + '" data-toggle-opt="includePaperOnly">' + (d.includePaperOnly !== false ? '✓ ' : '') + 'PDF 전용 문항 포함 (그리기·서술·잇기)</button>' +
        '</div>' +
      '</div>'
    );

    const calcDockLabel = d.calcMode === 'principle' ? ('원리연산 ' + effCalc) : ('연산 ' + effCalc);
    const isPrincipleOnly = d.calcMode === 'principle' && effCalc > 0 && effUnit === 0 && effWrong === 0;
    const wrongBadgeSrc = (d.wrongSourceFilter && d.wrongSourceFilter !== 'all')
      ? (' · ' + (WRONG_SRC_LABELS[d.wrongSourceFilter] || '').replace(' 오답', ''))
      : '';

    container.innerHTML =
      '<section class="mb-card">' +
        '<div class="mb-card-head">' +
          '<h2 class="mb-card-title">🎯 학습 프리셋</h2>' +
          '<div style="display:flex;align-items:center;gap:5px;">' +
            '<button type="button" class="mb-btn-soft mb-btn-sm sb-recipe-save-btn" id="sb-save-cur-recipe" title="현재 문항·난이도 구성을 새 프리셋으로 저장">+ 현재 저장</button>' +
            '<button type="button" class="mb-btn-surface mb-btn-sm" id="sb-open-recipe-edit" style="min-height:28px;padding:0 9px;font-size:11.5px;">⚙️ 편집</button>' +
          '</div>' +
        '</div>' +
        '<div class="sb-recipe-row">' + recipesHTML + '</div>' +
      '</section>' +

      '<section class="sb-acc">' +
        '<button type="button" class="sb-acc-head" data-acc="calc">' +
          '<div class="sb-acc-left">' +
            '<span class="sb-acc-title">' + (d.calcMode === 'principle' ? '🧩 연산 문제 (원리·전략)' : '🧮 연산 문제') + '</span>' +
            '<span class="sb-acc-badge tnum' + (effCalc === 0 ? ' is-zero' : '') + '">' + esc(formatCalcHeaderBadge(d, effCalc, pTopic, effUnit === 0 && effWrong === 0)) + '</span>' +
          '</div>' +
          '<span>' + (d.openPanel === 'calc' ? '▲' : '▼') + '</span>' +
        '</button>' +
        calcBodyHTML +
      '</section>' +

      '<section class="sb-acc">' +
        '<button type="button" class="sb-acc-head" data-acc="unit">' +
          '<div class="sb-acc-left">' +
            '<span class="sb-acc-title">📘 단원 · 차시 · 난이도</span>' +
            '<span class="sb-acc-badge tnum' + (effUnit === 0 ? ' is-zero' : '') + '">' + esc(formatUnitHeaderBadge(d, effUnit)) + '</span>' +
          '</div>' +
          '<span>' + (d.openPanel === 'unit' ? '▲' : '▼') + '</span>' +
        '</button>' +
        unitBodyHTML +
      '</section>' +

      '<section class="sb-acc">' +
        '<button type="button" class="sb-acc-head" data-acc="wrong">' +
          '<div class="sb-acc-left">' +
            '<span class="sb-acc-title">🔁 오답 복습 끼워 넣기</span>' +
            '<span class="sb-acc-badge tnum' + (effWrong === 0 ? ' is-zero' : '') + '">' + effWrong + '문항' + esc(wrongBadgeSrc) + '</span>' +
          '</div>' +
          '<span>' + (d.openPanel === 'wrong' ? '▲' : '▼') + '</span>' +
        '</button>' +
        wrongBodyHTML +
      '</section>' +

      '<section class="sb-acc">' +
        '<button type="button" class="sb-acc-head" data-acc="opts">' +
          '<div class="sb-acc-left">' +
            '<span class="sb-acc-title">⚙️ 회차 · 인쇄 옵션</span>' +
            '<span class="sb-acc-badge tnum">' + d.roundsCount + '회차' + (d.includeAnswers ? ' · 정답지' : '') + '</span>' +
          '</div>' +
          '<span>' + (d.openPanel === 'opts' ? '▲' : '▼') + '</span>' +
        '</button>' +
        optsBodyHTML +
      '</section>' +

      '<div class="sb-action-dock">' +
        '<div class="sb-dock-summary tnum">' +
          '<span>총 <b>' + totalQ + '문항</b> (' + calcDockLabel + ' · 단원 ' + effUnit + ' · 복습 ' + effWrong + ')' + (isPrincipleOnly ? ' · PDF 전용' : '') + '</span>' +
          '<span>' + d.roundsCount + '회차</span>' +
        '</div>' +
        '<div class="sb-dock-btns">' +
          '<button type="button" class="mb-btn-soft" id="sb-btn-preview"' + (totalQ === 0 ? ' disabled' : '') + '>👁️ A4 미리보기</button>' +
          '<button type="button" class="mb-btn-primary" id="sb-btn-print"' + (totalQ === 0 ? ' disabled' : '') + '>🖨️ 바로 PDF 인쇄</button>' +
        '</div>' +
      '</div>';

    /* ---------- 프리셋 이벤트 ---------- */
    container.querySelectorAll('[data-recipe]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const rc = recipes.find(function (x) { return x.id === btn.getAttribute('data-recipe'); });
        if (!rc) return;
        applyRecipeToDraft(d, rc);
        persistDrafts();
        ctx.rerender();
      });
    });

    const saveCurRecipeBtn = document.getElementById('sb-save-cur-recipe');
    if (saveCurRecipeBtn) {
      saveCurRecipeBtn.addEventListener('click', function () {
        if (UI.settingsModal && typeof UI.settingsModal.openRecipeModal === 'function') {
          UI.settingsModal.openRecipeModal({
            initialDraft: {
              name: (effCalc > 0 && effUnit > 0) ? '연산+단원 루틴' : (effCalc > 0 ? '연산 집중 루틴' : '내 단원 루틴'),
              ico: effCalc > 0 && effUnit === 0 ? '🧮' : (effCalc > 0 ? '⚡' : '📘'),
              calc: d.calcCount,
              unit: d.unitCount,
              unitMode: inferUnitModeFromLevels(d.unitLevelCounts),
              levelCounts: Object.assign({ 1: 0, 2: 0, 3: 0, 4: 0 }, d.unitLevelCounts || {}),
              includeConcept: !!d.includeConcept,
              wrong: d.wrongCount
            },
            onSaved: function (savedId) {
              if (savedId) {
                d.recipeId = savedId;
                persistDrafts();
              }
            },
            onDone: function () { ctx.rerender(); }
          });
        }
      });
    }

    const editRcBtn = document.getElementById('sb-open-recipe-edit');
    if (editRcBtn) {
      editRcBtn.addEventListener('click', function () {
        const openFn = (UI.settingsModal && UI.settingsModal.openRecipeModal)
          ? UI.settingsModal.openRecipeModal
          : (UI.settingsModal && UI.settingsModal.open);
        if (openFn) {
          openFn({
            onDone: function () {
              if (d.recipeId && d.recipeId !== 'custom') {
                const latest = getRecipes().find(function (x) { return x.id === d.recipeId; });
                if (latest) {
                  applyRecipeToDraft(d, latest);
                  persistDrafts();
                }
              }
              ctx.rerender();
            }
          });
        }
      });
    }

    container.querySelectorAll('[data-acc]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const key = btn.getAttribute('data-acc');
        d.openPanel = d.openPanel === key ? '' : key;
        persistDrafts();
        ctx.rerender();
      });
    });

    /* ---------- 연산 이벤트 ---------- */
    container.querySelectorAll('[data-calc-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextMode = btn.getAttribute('data-calc-mode') === 'principle' ? 'principle' : 'pure';
        if (d.calcMode === nextMode) return;
        d.calcMode = nextMode;
        d.recipeId = 'custom';
        if (nextMode === 'principle') {
          normalizePrincipleDraft(d, grade);
          if (d.calcCount === 0) {
            d.calcCount = d.principleCompareMode ? 3 : 6;
            d.unitCount = 0;
            d.unitLevelCounts = { 1: 0, 2: 0, 3: 0, 4: 0 };
            d.wrongCount = 0;
          } else if (d.calcCount > 12) {
            d.calcCount = d.principleCompareMode ? 3 : 6;
          }
        }
        persistDrafts();
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-step]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const parts = btn.getAttribute('data-step').split(':');
        const target = parts[0];
        const delta = Number(parts[1]);
        d.recipeId = 'custom';
        if (target === 'calc') d.calcCount = Math.max(0, Math.min(24, d.calcCount + delta));
        if (target === 'pcalc') d.calcCount = Math.max(0, Math.min(12, Math.min(12, d.calcCount) + delta));
        if (target === 'wrong') d.wrongCount = Math.max(0, Math.min(12, d.wrongCount + delta));
        if (target === 'rounds') d.roundsCount = Math.max(1, Math.min(5, d.roundsCount + delta));
        persistDrafts();
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-calc-count]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextCount = Math.max(0, Math.min(24, Number(btn.getAttribute('data-calc-count')) || 0));
        d.calcCount = nextCount;
        d.recipeId = 'custom';
        persistDrafts();
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-mul-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const key = btn.getAttribute('data-mul-preset');
        const PRESET_MAP = {
          '2345': ['g2-mul-2', 'g2-mul-5', 'g2-mul-3', 'g2-mul-4'],
          '6789': ['g2-mul-6', 'g2-mul-7', 'g2-mul-8', 'g2-mul-9'],
          'all': ['g2-mul-2', 'g2-mul-3', 'g2-mul-4', 'g2-mul-5', 'g2-mul-6', 'g2-mul-7', 'g2-mul-8', 'g2-mul-9', 'g2-mul-01']
        };
        if (key === 'clear') {
          const mulIds = calcTopics
            .filter(function (t) { return String(t.category || '').indexOf('곱셈구구') !== -1; })
            .map(function (t) { return t.id; });
          d.calcTopicIds = d.calcTopicIds.filter(function (id) { return mulIds.indexOf(id) === -1; });
        } else if (PRESET_MAP[key]) {
          const targetIds = PRESET_MAP[key];
          const allSelected = targetIds.every(function (id) { return d.calcTopicIds.indexOf(id) !== -1; });
          if (allSelected) {
            d.calcTopicIds = d.calcTopicIds.filter(function (id) { return targetIds.indexOf(id) === -1; });
          } else {
            targetIds.forEach(function (id) {
              if (d.calcTopicIds.indexOf(id) === -1) d.calcTopicIds.push(id);
            });
          }
          if (d.calcCount === 0 && d.calcTopicIds.length > 0) d.calcCount = 8;
        }
        d.recipeId = 'custom';
        persistDrafts();
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-p-grade]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextG = Number(btn.getAttribute('data-p-grade'));
        if (nextG === d.principleGrade) return;
        d.principleGrade = nextG;
        const firstT = getPrincipleTopicSafe(nextG, '');
        if (firstT) {
          d.principleTopicId = firstT.id;
          const sids = (firstT.strategies || []).map(function (s) { return s.id; });
          d.principleStrategyIds = d.principleCompareMode && sids.length >= 2 ? sids.slice(0, 2) : (sids.length ? [sids[0]] : []);
          if (sids.length < 2) d.principleCompareMode = false;
        }
        if (d.calcCount === 0) d.calcCount = d.principleCompareMode ? 3 : 6;
        d.recipeId = 'custom';
        persistDrafts();
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-p-topic]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const tid = btn.getAttribute('data-p-topic');
        const t = getPrincipleTopicSafe(d.principleGrade || grade, tid);
        if (!t) return;
        d.principleTopicId = t.id;
        d.principleGrade = t.grade;
        const sids = (t.strategies || []).map(function (s) { return s.id; });
        d.principleStrategyIds = d.principleCompareMode && sids.length >= 2 ? sids.slice(0, 2) : (sids.length ? [sids[0]] : []);
        if (sids.length < 2) d.principleCompareMode = false;
        if (d.calcCount === 0) d.calcCount = d.principleCompareMode ? 3 : 6;
        d.recipeId = 'custom';
        persistDrafts();
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-p-strat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const sid = btn.getAttribute('data-p-strat');
        const idx = d.principleStrategyIds.indexOf(sid);
        if (idx >= 0) {
          if (d.principleCompareMode && d.principleStrategyIds.length <= 2) {
            if (UI.showToast) UI.showToast('비교 모드에서는 풀이 전략이 최소 2개 필요합니다.');
            return;
          }
          if (d.principleStrategyIds.length <= 1) {
            if (UI.showToast) UI.showToast('풀이 전략을 최소 1개 이상 선택해 주세요.');
            return;
          }
          d.principleStrategyIds.splice(idx, 1);
        } else {
          if (d.principleCompareMode && d.principleStrategyIds.length >= 2) {
            d.principleStrategyIds = [d.principleStrategyIds[1], sid];
          } else {
            d.principleStrategyIds.push(sid);
          }
        }
        if (d.calcCount === 0) d.calcCount = d.principleCompareMode ? 3 : 6;
        d.recipeId = 'custom';
        persistDrafts();
        ctx.rerender();
      });
    });

    const pCompareChk = document.getElementById('sb-p-compare');
    if (pCompareChk) {
      pCompareChk.addEventListener('change', function () {
        const on = !!pCompareChk.checked;
        d.principleCompareMode = on;
        if (on && pTopic) {
          const allSids = (pTopic.strategies || []).map(function (s) { return s.id; });
          if (d.principleStrategyIds.length < 2) {
            allSids.forEach(function (id) {
              if (d.principleStrategyIds.length < 2 && d.principleStrategyIds.indexOf(id) === -1) {
                d.principleStrategyIds.push(id);
              }
            });
          } else if (d.principleStrategyIds.length > 2) {
            d.principleStrategyIds = d.principleStrategyIds.slice(0, 2);
          }
          if (d.calcCount === 0 || d.calcCount === 6) d.calcCount = 3;
        } else if (!on && d.calcCount === 3) {
          d.calcCount = 6;
        }
        d.recipeId = 'custom';
        persistDrafts();
        ctx.rerender();
      });
    }

    const pExBtn = document.getElementById('sb-p-example');
    if (pExBtn) {
      pExBtn.addEventListener('click', function () {
        d.principleShowExample = !d.principleShowExample;
        persistDrafts();
        ctx.rerender();
      });
    }

    container.querySelectorAll('[data-calc-style]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        d.calcStyle = btn.getAttribute('data-calc-style');
        persistDrafts();
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-drill-cols]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        d.drillCols = btn.getAttribute('data-drill-cols') || 'auto';
        persistDrafts();
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-calc-grade]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextG = Math.max(1, Math.min(3, Number(btn.getAttribute('data-calc-grade'))));
        if (nextG === d.calcGrade) return;
        d.calcGrade = nextG;
        d.calcCat = '';
        persistDrafts();
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-calc-cat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        d.calcCat = btn.getAttribute('data-calc-cat');
        persistDrafts();
        ctx.rerender();
      });
    });

    const selToggleBtn = document.getElementById('sb-calc-sel-toggle');
    if (selToggleBtn) {
      selToggleBtn.addEventListener('click', function () {
        d.calcSelOpen = !d.calcSelOpen;
        persistDrafts();
        ctx.rerender();
      });
    }

    const optsToggleBtn = document.getElementById('sb-calc-opts-toggle');
    if (optsToggleBtn) {
      optsToggleBtn.addEventListener('click', function () {
        d.calcOptsOpen = !d.calcOptsOpen;
        persistDrafts();
        ctx.rerender();
      });
    }

    container.querySelectorAll('[data-calc-remove-topic]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const tid = btn.getAttribute('data-calc-remove-topic');
        const idx = d.calcTopicIds.indexOf(tid);
        if (idx >= 0) d.calcTopicIds.splice(idx, 1);
        d.recipeId = 'custom';
        persistDrafts();
        ctx.rerender();
      });
    });

    const clearCalcBtn = document.getElementById('sb-calc-clear-all');
    if (clearCalcBtn) {
      clearCalcBtn.addEventListener('click', function () {
        d.calcTopicIds = [];
        d.recipeId = 'custom';
        persistDrafts();
        ctx.rerender();
      });
    }

    container.querySelectorAll('[data-calc-topic]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const tid = btn.getAttribute('data-calc-topic');
        const idx = d.calcTopicIds.indexOf(tid);
        if (idx >= 0) d.calcTopicIds.splice(idx, 1);
        else d.calcTopicIds.push(tid);
        if (d.calcCount === 0 && d.calcTopicIds.length > 0) d.calcCount = 8;
        d.recipeId = 'custom';
        persistDrafts();
        ctx.rerender();
      });
    });

    /* ---------- 단원 1줄 아코디언 + 상단 취소 바 + 4줄 난이도 이벤트 ---------- */
    const unitSelToggleBtn = document.getElementById('sb-unit-sel-toggle');
    if (unitSelToggleBtn) {
      unitSelToggleBtn.addEventListener('click', function () {
        d.unitSelOpen = !d.unitSelOpen;
        persistDrafts();
        ctx.rerender();
      });
    }

    const unitClearAllBtn = document.getElementById('sb-unit-clear-all');
    if (unitClearAllBtn) {
      unitClearAllBtn.addEventListener('click', function () {
        d.unitIds = [];
        d.unitLessonMap = {};
        d.unitTouched = true;
        persistDrafts();
        ctx.rerender();
      });
    }

    container.querySelectorAll('[data-remove-unit]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const uid = btn.getAttribute('data-remove-unit');
        const idx = d.unitIds.indexOf(uid);
        if (idx >= 0) d.unitIds.splice(idx, 1);
        if (d.unitLessonMap) delete d.unitLessonMap[uid];
        d.unitTouched = true;
        persistDrafts();
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-remove-lesson]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const parts = String(btn.getAttribute('data-remove-lesson') || '').split('::');
        const uid = parts[0];
        const lid = parts[1];
        if (!uid || !lid) return;
        if (d.unitLessonMap && Array.isArray(d.unitLessonMap[uid])) {
          const arr = d.unitLessonMap[uid];
          const idx = arr.indexOf(lid);
          if (idx >= 0) arr.splice(idx, 1);
          if (!arr.length) {
            delete d.unitLessonMap[uid];
            const uIdx = d.unitIds.indexOf(uid);
            if (uIdx >= 0) d.unitIds.splice(uIdx, 1);
          }
        }
        d.unitTouched = true;
        persistDrafts();
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-unit-grade]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextG = Math.max(1, Math.min(3, Number(btn.getAttribute('data-unit-grade'))));
        if (nextG === d.unitGrade) return;
        d.unitGrade = nextG;
        d.unitSemester = nextG + '-1';
        d.openUnitAccId = '';
        persistDrafts();
        delete attemptedUnitGrades[nextG];
        ensureNeededGradesLoaded([nextG], ctx.rerender);
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-unit-sem]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        d.unitSemester = btn.getAttribute('data-unit-sem');
        d.openUnitAccId = '';
        persistDrafts();
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-uacc-open]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const uid = btn.getAttribute('data-uacc-open');
        d.openUnitAccId = d.openUnitAccId === uid ? '' : uid;
        persistDrafts();
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-uacc-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const uid = btn.getAttribute('data-uacc-toggle');
        const isSel = d.unitIds.indexOf(uid) !== -1;
        const pickedLs = (d.unitLessonMap && Array.isArray(d.unitLessonMap[uid])) ? d.unitLessonMap[uid] : [];
        const isAllSel = isSel && pickedLs.length === 0;
        d.unitTouched = true;
        if (isAllSel) {
          d.unitIds = d.unitIds.filter(function (id) { return id !== uid; });
          if (d.unitLessonMap) delete d.unitLessonMap[uid];
        } else {
          if (!isSel) d.unitIds.push(uid);
          if (d.unitLessonMap) delete d.unitLessonMap[uid];
        }
        persistDrafts();
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-uacc-all]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const uid = btn.getAttribute('data-uacc-all');
        d.unitTouched = true;
        if (d.unitIds.indexOf(uid) === -1) d.unitIds.push(uid);
        if (d.unitLessonMap) delete d.unitLessonMap[uid];
        persistDrafts();
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-lesson-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const uid = btn.getAttribute('data-lesson-uid');
        const lid = btn.getAttribute('data-lesson-id');
        if (!d.unitLessonMap) d.unitLessonMap = {};
        const isSel = d.unitIds.indexOf(uid) !== -1;
        const hasLessonArr = Array.isArray(d.unitLessonMap[uid]) && d.unitLessonMap[uid].length > 0;
        d.unitTouched = true;

        if (!isSel || !hasLessonArr) {
          if (!isSel) d.unitIds.push(uid);
          d.unitLessonMap[uid] = [lid];
        } else {
          const arr = d.unitLessonMap[uid];
          const idx = arr.indexOf(lid);
          if (idx >= 0) arr.splice(idx, 1);
          else arr.push(lid);
          if (!arr.length) {
            delete d.unitLessonMap[uid];
            d.unitIds = d.unitIds.filter(function (id) { return id !== uid; });
          }
        }
        persistDrafts();
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-unit-lvl]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const parts = btn.getAttribute('data-unit-lvl').split(':');
        const lvl = Number(parts[0]);
        const delta = Number(parts[1]);
        if (!d.unitLevelCounts || typeof d.unitLevelCounts !== 'object') {
          d.unitLevelCounts = { 1: 0, 2: 0, 3: 0, 4: 0 };
        }
        const curTotal = sumLevels(d.unitLevelCounts);
        if (delta > 0 && curTotal >= 24) return;
        d.unitLevelCounts[lvl] = Math.max(0, Math.min(20, Number(d.unitLevelCounts[lvl] || 0) + delta));
        d.unitCount = sumLevels(d.unitLevelCounts);
        d.unitMode = inferUnitModeFromLevels(d.unitLevelCounts);
        d.recipeId = 'custom';
        persistDrafts();
        ctx.rerender();
      });
    });

    const unitLvlZeroBtn = document.getElementById('sb-unit-lvl-zero');
    if (unitLvlZeroBtn) {
      unitLvlZeroBtn.addEventListener('click', function () {
        d.unitLevelCounts = { 1: 0, 2: 0, 3: 0, 4: 0 };
        d.unitCount = 0;
        d.recipeId = 'custom';
        persistDrafts();
        ctx.rerender();
      });
    }

    const fitPoolBtn = document.getElementById('sb-btn-fit-pool');
    if (fitPoolBtn) {
      fitPoolBtn.addEventListener('click', function () {
        const nextCounts = { 1: 0, 2: 0, 3: 0, 4: 0 };
        [1, 2, 3, 4].forEach(function (lv) {
          const cur = Number((d.unitLevelCounts && d.unitLevelCounts[lv]) || 0);
          const avail = getLevelAvailCount(activePoolStats, lv);
          nextCounts[lv] = Math.min(cur, avail);
        });
        d.unitLevelCounts = nextCounts;
        d.unitCount = sumLevels(nextCounts);
        d.unitMode = inferUnitModeFromLevels(nextCounts);
        d.recipeId = 'custom';
        persistDrafts();
        if (UI.showToast) UI.showToast('선택 범위의 보유 문항 수(' + d.unitCount + '문항)에 맞춰 조정했습니다.');
        ctx.rerender();
      });
    }

    /* ---------- 오답 & 인쇄 옵션 이벤트 ---------- */
    container.querySelectorAll('[data-wrong-source]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        d.wrongSourceFilter = btn.getAttribute('data-wrong-source') || 'all';
        persistDrafts();
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-wrong-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        d.wrongMode = btn.getAttribute('data-wrong-mode');
        persistDrafts();
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-wrong-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        d.wrongFilter = btn.getAttribute('data-wrong-filter');
        persistDrafts();
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-toggle-opt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const k = btn.getAttribute('data-toggle-opt');
        d[k] = !d[k];
        persistDrafts();
        ctx.rerender();
      });
    });

    function buildPrintPrefs() {
      return {
        includeAnswers: d.includeAnswers,
        includeConcept: d.includeConcept,
        showCalcStepBoxes: !!d.showCalcStepBoxes,
        drillVertGuide: d.drillVertGuide !== false,
        drillShowExample: d.drillShowExample !== false,
        drillProcessAnswer: d.drillProcessAnswer !== false,
        drillCols: d.drillCols || 'auto'
      };
    }

    const previewBtn = document.getElementById('sb-btn-preview');
    if (previewBtn) {
      previewBtn.addEventListener('click', function () {
        const rounds = buildRoundsFromDraft(child, d);
        UI.previewModal.open({
          rounds: rounds,
          child: child,
          prefs: buildPrintPrefs(),
          onRegenerate: function () { return buildRoundsFromDraft(child, d); }
        });
      });
    }

    const printBtn = document.getElementById('sb-btn-print');
    if (printBtn) {
      printBtn.addEventListener('click', function () {
        const rounds = buildRoundsFromDraft(child, d);
        UI.previewModal.printNow(rounds, child, buildPrintPrefs(), { saveToHistory: true });
        if (UI.showToast) UI.showToast('인쇄 완료! [채점·오답] 탭에서 틀린 번호만 눌러 채점하세요.');
      });
    }
  }

  UI.tabBuilder = {
    render: renderBuilder,
    addWeakCalcTopic: addWeakCalcTopic,
    addWeakUnitForBuilder: addWeakUnitForBuilder,
    getDraft: getDraft,
    getDraftSummary: getDraftSummary,
    buildInAppSession: buildInAppSession
  };
})(window);
