/* =========================================================
   js/ui/tab-builder.js · 1탭: 연산 + 단원(학년·학기·단원·차시) + 오답 통합 출제 빌더
   - 초기 접속 시 모든 아코디언 접힘(openPanel: '')
   - 사용자 설정 프리셋(1클릭 빠른 레시피) 연동 & UI 상태 영속 저장
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const UI = (MathBank.ui = MathBank.ui || {});

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  const UNIT_RATIOS = {
    concept: { concept: 0.70, basic: 0.30, repr: 0, misc: 0, word: 0, adv: 0 },
    review: { concept: 0.10, basic: 0.40, repr: 0.30, misc: 0.20, word: 0, adv: 0 },
    apply: { concept: 0, basic: 0.15, repr: 0.20, misc: 0.15, word: 0.35, adv: 0.15 },
    unitTest: { concept: 0.05, basic: 0.30, repr: 0.15, misc: 0.15, word: 0.15, adv: 0.20 },
    miscTrap: { concept: 0, basic: 0.10, repr: 0.10, misc: 0.40, word: 0.10, adv: 0.30 }
  };

  const UNIT_MODE_SHORT = {
    concept: '1.차시개념',
    review: '2.차시유형',
    apply: '3.차시응용',
    unitTest: '4.단원평가',
    miscTrap: '5.심화클리닉'
  };

  let draftByGrade = null;
  let loadingUnitGrade = null;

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
      { id: 'stage1_concept', ico: '🌱', name: '1. 차시 개념', desc: '단원 8', calc: 0, calcStyle: 'mix', unit: 8, unitMode: 'concept', includeConcept: true, wrong: 0, wrongMode: 'variant' }
    ];
  }

  function getDraft(childGrade) {
    const store = ensureDraftStore();
    const g = Number(childGrade || 1);
    const recipes = getRecipes();
    const firstRc = recipes[0] || { id: 'stage1_concept', calc: 0, calcStyle: 'mix', unit: 8, unitMode: 'concept', includeConcept: true, wrong: 0, wrongMode: 'variant' };

    if (!store[g]) {
      const calcTopics = MathBank.drillBank ? MathBank.drillBank.getTopicsByGrade(g) : [];
      const units = MathBank.curriculum ? MathBank.curriculum.getReadyUnitsByGrade(g) : [];
      store[g] = {
        recipeId: firstRc.id,
        openPanel: '', // 초기 접속 시 드랍 펼침 안 함
        calcCount: Number(firstRc.calc || 0),
        calcStyle: firstRc.calcStyle || 'mix',
        calcTopicIds: calcTopics.length ? [calcTopics[0].id] : [],
        unitCount: Number(firstRc.unit || 0),
        unitGrade: g,
        unitSemester: g + '-1',
        unitIds: units.length ? [units[0].id] : [],
        unitLessonMap: {},
        unitMode: firstRc.unitMode || 'review',
        wrongCount: Number(firstRc.wrong || 0),
        wrongMode: firstRc.wrongMode || 'variant',
        wrongFilter: 'all',
        roundsCount: 1,
        includeAnswers: true,
        includeConcept: firstRc.includeConcept != null ? !!firstRc.includeConcept : (firstRc.unitMode === 'concept')
      };
    }

    const d = store[g];
    if (!d.unitGrade) d.unitGrade = g;
    if (!d.unitSemester || !String(d.unitSemester).startsWith(d.unitGrade + '-')) {
      d.unitSemester = d.unitGrade + '-1';
    }
    if (!d.unitLessonMap || typeof d.unitLessonMap !== 'object') d.unitLessonMap = {};

    const readyUnits = MathBank.curriculum ? MathBank.curriculum.getReadyUnitsByGrade(d.unitGrade) : [];
    if (!d.unitIds.length && readyUnits.length) {
      d.unitIds = [readyUnits[0].id];
      d.unitSemester = readyUnits[0].semester;
    }
    return d;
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

  function buildRoundsFromDraft(child, draft, seedOverride) {
    const grade = Number(child.grade || 1);
    const unitGrade = Number(draft.unitGrade || grade);
    const notes = MathBank.state.getWrongNotesForChild(child.id, {
      grade: grade,
      status: draft.wrongFilter === 'all' ? 'all' : draft.wrongFilter
    });
    const effWrongCount = Math.min(draft.wrongCount, notes.length);
    const baseSeed = seedOverride || MathBank.prng.makeCode('HUB');
    const sharedUsedFps = {};
    const rounds = [];
    const nRounds = Math.max(1, Math.min(5, Number(draft.roundsCount || 1)));
    const cleanLessonMap = buildCleanUnitLessonMap(draft.unitIds, draft.unitLessonMap);

    for (let r = 1; r <= nRounds; r++) {
      const round = MathBank.engine.buildUnifiedSheetRound({
        grade: draft.calcCount > 0 ? grade : unitGrade,
        roundNo: r,
        seed: nRounds === 1 ? baseSeed : (baseSeed + '-R' + r),
        sharedUsedFps: sharedUsedFps,
        includeConcept: draft.includeConcept,
        calc: draft.calcCount > 0 && draft.calcTopicIds.length
          ? { topicIds: draft.calcTopicIds.slice(), count: draft.calcCount, styleMode: draft.calcStyle }
          : null,
        unit: draft.unitCount > 0 && draft.unitIds.length
          ? {
              unitIds: draft.unitIds.slice(),
              unitLessonMap: cleanLessonMap,
              patternCounts: buildPatternCounts(draft.unitMode, draft.unitCount),
              arrangeMode: (draft.unitMode === 'unitTest' || draft.unitMode === 'miscTrap') ? 'zigzag' : 'warmup'
            }
          : null,
        wrong: effWrongCount > 0
          ? { count: effWrongCount, mode: draft.wrongMode, notes: notes }
          : null
      });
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
    const unitGrade = Number(d.unitGrade || grade);
    const notes = MathBank.state.getWrongNotesForChild(child.id, {
      grade: grade,
      status: d.wrongFilter === 'all' ? 'all' : d.wrongFilter
    });
    const effCalc = d.calcTopicIds.length ? Number(d.calcCount || 0) : 0;
    const effUnit = d.unitIds.length ? Number(d.unitCount || 0) : 0;
    const effWrong = Math.min(Number(d.wrongCount || 0), notes.length);
    const totalQ = effCalc + effUnit + effWrong;

    const recipes = getRecipes();
    const rc = recipes.find(function (x) { return x.id === d.recipeId; });
    let titleBase = rc ? rc.name : '';
    if (!titleBase) {
      if (effCalc > 0 && effUnit === 0 && effWrong === 0) titleBase = grade + '학년 연산';
      else if (effWrong > 0 && effCalc === 0 && effUnit === 0) titleBase = '오답 복습';
      else if (effUnit > 0 && effCalc === 0 && effWrong === 0) titleBase = UNIT_MODE_SHORT[d.unitMode] || '단원 맞춤';
      else titleBase = '맞춤 출제';
    }
    const unitNames = d.unitIds.map(function (uid) {
      const u = MathBank.curriculum && MathBank.curriculum.getUnit(uid);
      return u ? u.shortTitle : '';
    }).filter(Boolean);
    const scopeSuffix = effUnit > 0 && unitNames.length
      ? (' · ' + unitNames[0] + (unitNames.length > 1 ? (' 외 ' + (unitNames.length - 1)) : ''))
      : '';

    return {
      draft: d,
      grade: grade,
      unitGrade: unitGrade,
      effCalc: effCalc,
      effUnit: effUnit,
      effWrong: effWrong,
      totalQ: totalQ,
      notes: notes,
      title: titleBase + scopeSuffix
    };
  }

  function buildInAppSession(child) {
    const info = getDraftSummary(child);
    const d = info.draft;
    const seed = makeFreshRandomSeed();
    const cleanLessonMap = buildCleanUnitLessonMap(d.unitIds, d.unitLessonMap);

    let calcTopicIds = d.calcTopicIds.slice();
    if (info.effCalc > 0 && !calcTopicIds.length && MathBank.drillBank) {
      const ct = MathBank.drillBank.getTopicsByGrade(info.grade);
      if (ct.length) calcTopicIds = [ct[0].id];
    }

    const round = MathBank.engine.buildUnifiedSheetRound({
      grade: (info.effCalc > 0 && info.effUnit === 0) ? info.grade : info.unitGrade,
      roundNo: 1,
      seed: seed,
      sharedUsedFps: {},
      includeConcept: !!d.includeConcept,
      calc: info.effCalc > 0 && calcTopicIds.length
        ? { topicIds: calcTopicIds, count: info.effCalc, styleMode: d.calcStyle || 'mix' }
        : null,
      unit: info.effUnit > 0 && d.unitIds.length
        ? {
            unitIds: d.unitIds.slice(),
            unitLessonMap: cleanLessonMap,
            patternCounts: buildPatternCounts(d.unitMode || 'review', info.effUnit),
            arrangeMode: (d.unitMode === 'unitTest' || d.unitMode === 'miscTrap') ? 'zigzag' : 'warmup'
          }
        : null,
      wrong: info.effWrong > 0
        ? { count: info.effWrong, mode: d.wrongMode || 'variant', notes: info.notes }
        : null
    });

    return {
      seed: seed,
      grade: (info.effCalc > 0 && info.effUnit === 0) ? info.grade : info.unitGrade,
      title: info.title,
      includeConcept: !!d.includeConcept,
      unitIds: d.unitIds.slice(),
      unitLessonMap: cleanLessonMap,
      questions: (round && Array.isArray(round.questions)) ? round.questions : [],
      summary: info
    };
  }

  function addWeakCalcTopic(grade, topicId) {
    const d = getDraft(grade);
    if (topicId && d.calcTopicIds.indexOf(topicId) === -1) {
      d.calcTopicIds.push(topicId);
    }
    if (d.calcCount < 6) d.calcCount = 8;
    d.openPanel = 'calc';
    persistDrafts();
  }

  function formatUnitHeaderBadge(d, effUnit) {
    if (effUnit === 0) return '0문항';
    const selectedLessonCount = (d.unitIds || []).reduce(function (sum, uid) {
      const arr = d.unitLessonMap && Array.isArray(d.unitLessonMap[uid]) ? d.unitLessonMap[uid] : [];
      return sum + arr.length;
    }, 0);
    const lessonPart = selectedLessonCount > 0 ? (' · ' + selectedLessonCount + '차시') : ' · 전체차시';
    const modePart = UNIT_MODE_SHORT[d.unitMode] ? (' · ' + UNIT_MODE_SHORT[d.unitMode]) : '';
    return effUnit + '문항 · ' + d.unitGrade + '학년 ' + d.unitIds.length + '단원' + lessonPart + modePart;
  }

  function renderBuilder(container, ctx) {
    const child = ctx.child;
    const grade = Number(child.grade || 1);
    const d = getDraft(grade);
    const recipes = getRecipes();

    // 선택된 unitGrade가 아직 로드되지 않았다면 자동 로드
    if (d.unitGrade !== grade && MathBank.gradeLoader && !MathBank.gradeLoader.isLoaded(d.unitGrade) && loadingUnitGrade !== d.unitGrade) {
      loadingUnitGrade = d.unitGrade;
      MathBank.gradeLoader.ensureGrade(d.unitGrade).finally(function () {
        loadingUnitGrade = null;
        ctx.rerender();
      });
    }

    const calcTopics = MathBank.drillBank ? MathBank.drillBank.getTopicsByGrade(grade) : [];
    const calcByCat = {};
    const catOrder = [];
    calcTopics.forEach(function (t) {
      if (!calcByCat[t.category]) {
        calcByCat[t.category] = [];
        catOrder.push(t.category);
      }
      calcByCat[t.category].push(t);
    });

    const uGrade = Number(d.unitGrade || grade);
    const sem1 = uGrade + '-1';
    const sem2 = uGrade + '-2';
    const allUnits = MathBank.curriculum ? MathBank.curriculum.getReadyUnitsByGrade(uGrade) : [];
    const semUnits = allUnits.filter(function (u) { return u.semester === d.unitSemester; });
    const selectedUnitObjs = d.unitIds.map(function (uid) {
      return MathBank.curriculum ? MathBank.curriculum.getUnit(uid) : null;
    }).filter(Boolean);

    const activeWrongNotes = MathBank.state.getWrongNotesForChild(child.id, {
      grade: grade,
      status: d.wrongFilter === 'all' ? 'all' : d.wrongFilter
    });

    const effCalc = d.calcTopicIds.length ? d.calcCount : 0;
    const effUnit = d.unitIds.length ? d.unitCount : 0;
    const effWrong = Math.min(d.wrongCount, activeWrongNotes.length);
    const totalQ = effCalc + effUnit + effWrong;

    const recipesHTML = recipes.map(function (rc) {
      return (
        '<button type="button" class="sb-recipe-card' + (d.recipeId === rc.id ? ' is-active' : '') + '" data-recipe="' + esc(rc.id) + '">' +
          '<span class="rc-ico">' + esc(rc.ico) + '</span>' +
          '<span class="rc-name">' + esc(rc.name) + '</span>' +
          '<span class="rc-desc">' + esc(rc.desc) + '</span>' +
        '</button>'
      );
    }).join('');

    const calcBodyHTML = d.openPanel !== 'calc' ? '' : (
      '<div class="sb-acc-body">' +
        '<div class="sb-row-between">' +
          '<span class="sb-label">연산 문항 수</span>' +
          '<div class="mb-stepper">' +
            '<button type="button" class="mb-step-btn" data-step="calc:-2">−</button>' +
            '<span class="mb-step-val">' + d.calcCount + '</span>' +
            '<button type="button" class="mb-step-btn" data-step="calc:+2">+</button>' +
          '</div>' +
        '</div>' +
        '<div class="mb-seg">' +
          [['mix', '가로·세로 혼합'], ['horiz', '가로셈'], ['vert', '세로셈']].map(function (pair) {
            return '<button type="button" class="mb-seg-btn' + (d.calcStyle === pair[0] ? ' is-active' : '') + '" data-calc-style="' + pair[0] + '">' + pair[1] + '</button>';
          }).join('') +
        '</div>' +
        catOrder.map(function (cat) {
          return (
            '<div>' +
              '<div class="sb-cat-title">' + esc(cat) + '</div>' +
              '<div class="sb-chip-wrap">' +
                calcByCat[cat].map(function (t) {
                  const sel = d.calcTopicIds.indexOf(t.id) !== -1;
                  return '<button type="button" class="mb-chip' + (sel ? ' is-selected' : '') + '" data-calc-topic="' + t.id + '">' + esc(t.shortLabel || t.label) + '</button>';
                }).join('') +
              '</div>' +
            '</div>'
          );
        }).join('') +
      '</div>'
    );

    const lessonsSectionHTML = !selectedUnitObjs.length ? '' : (
      '<div class="sb-step-box">' +
        '<div class="sb-step-cap"><span>4. 차시(회차) 선택</span><span>미선택 시 단원 전체</span></div>' +
        selectedUnitObjs.map(function (u) {
          const lessons = Array.isArray(u.lessons) ? u.lessons : [];
          if (!lessons.length) return '';
          const picked = (d.unitLessonMap && Array.isArray(d.unitLessonMap[u.id])) ? d.unitLessonMap[u.id] : [];
          const isAll = picked.length === 0;
          return (
            '<div class="sb-lesson-group">' +
              '<div class="sb-lesson-hd">' +
                '<span>' + esc(u.semester + ' · ' + u.shortTitle) + '</span>' +
                '<button type="button" class="mb-chip' + (isAll ? ' is-selected' : '') + '" data-lesson-all="' + esc(u.id) + '" style="min-height:28px;padding:0 9px;font-size:11.5px;">전체 차시</button>' +
              '</div>' +
              '<div class="sb-chip-wrap">' +
                lessons.map(function (l, lIdx) {
                  const on = picked.indexOf(l.id) !== -1;
                  return '<button type="button" class="sb-lesson-chip' + (on ? ' is-selected' : '') + '" data-lesson-uid="' + esc(u.id) + '" data-lesson-id="' + esc(l.id) + '">' + (lIdx + 1) + '차시 · ' + esc(l.title) + '</button>';
                }).join('') +
              '</div>' +
            '</div>'
          );
        }).join('') +
      '</div>'
    );

    const unitBodyHTML = d.openPanel !== 'unit' ? '' : (
      '<div class="sb-acc-body">' +
        '<div class="sb-row-between">' +
          '<span class="sb-label">단원 문항 수</span>' +
          '<div class="mb-stepper">' +
            '<button type="button" class="mb-step-btn" data-step="unit:-2">−</button>' +
            '<span class="mb-step-val">' + d.unitCount + '</span>' +
            '<button type="button" class="mb-step-btn" data-step="unit:+2">+</button>' +
          '</div>' +
        '</div>' +
        '<div class="sb-step-box">' +
          '<div class="sb-step-cap"><span>1. 학년 · 2. 학기</span></div>' +
          '<div class="mb-seg">' +
            [1, 2, 3].map(function (g) {
              return '<button type="button" class="mb-seg-btn' + (uGrade === g ? ' is-active' : '') + '" data-unit-grade="' + g + '">' + g + '학년</button>';
            }).join('') +
          '</div>' +
          '<div class="mb-seg">' +
            '<button type="button" class="mb-seg-btn' + (d.unitSemester === sem1 ? ' is-active' : '') + '" data-unit-sem="' + sem1 + '">' + uGrade + '학년 1학기</button>' +
            '<button type="button" class="mb-seg-btn' + (d.unitSemester === sem2 ? ' is-active' : '') + '" data-unit-sem="' + sem2 + '">' + uGrade + '학년 2학기</button>' +
          '</div>' +
        '</div>' +
        '<div class="sb-step-box">' +
          '<div class="sb-step-cap"><span>3. 단원 선택 (복수 선택 가능)</span><span class="tnum">' + d.unitIds.length + '개 선택</span></div>' +
          (loadingUnitGrade === uGrade
            ? '<div class="mb-empty-box" style="padding:14px;">⏳ ' + uGrade + '학년 단원을 불러오는 중입니다...</div>'
            : (semUnits.length
                ? '<div class="sb-chip-wrap">' +
                    semUnits.map(function (u) {
                      const sel = d.unitIds.indexOf(u.id) !== -1;
                      const pickedCnt = (d.unitLessonMap && Array.isArray(d.unitLessonMap[u.id])) ? d.unitLessonMap[u.id].length : 0;
                      const badge = sel && pickedCnt > 0 ? (' (' + pickedCnt + '차시)') : '';
                      return '<button type="button" class="mb-chip' + (sel ? ' is-selected' : '') + '" data-unit-id="' + u.id + '">' + esc(u.shortTitle) + badge + '</button>';
                    }).join('') +
                  '</div>'
                : '<div class="mb-empty-box" style="padding:14px;">' + uGrade + '학년 단원 데이터 준비 중입니다. (연산 출제는 지금 바로 가능해요)</div>')) +
        '</div>' +
        lessonsSectionHTML +
      '</div>'
    );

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
          [['variant', '숫자 변형 복습'], ['exact', '틀린 문제 그대로']].map(function (pair) {
            return '<button type="button" class="mb-seg-btn' + (d.wrongMode === pair[0] ? ' is-active' : '') + '" data-wrong-mode="' + pair[0] + '">' + pair[1] + '</button>';
          }).join('') +
        '</div>' +
        '<div class="mb-seg">' +
          [['all', '전체 오답'], ['wrong', '✕ 틀림만'], ['unsure', '△ 애매만']].map(function (pair) {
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
        '</div>' +
      '</div>'
    );

    container.innerHTML =
      '<section class="mb-card">' +
        '<div class="mb-card-head">' +
          '<h2 class="mb-card-title">🎯 학습 단계 프리셋</h2>' +
          '<div style="display:flex;align-items:center;gap:6px;">' +
            '<span class="mb-card-sub">' + esc(child.name) + ' · ' + grade + '학년</span>' +
            '<button type="button" class="mb-btn-surface mb-btn-sm" id="sb-open-recipe-edit" style="min-height:28px;padding:0 9px;font-size:11.5px;">⚙️ 편집</button>' +
          '</div>' +
        '</div>' +
        '<div class="sb-recipe-row">' + recipesHTML + '</div>' +
      '</section>' +

      '<section class="sb-acc">' +
        '<button type="button" class="sb-acc-head" data-acc="calc">' +
          '<div class="sb-acc-left">' +
            '<span class="sb-acc-title">🧮 연산 문제</span>' +
            '<span class="sb-acc-badge tnum' + (effCalc === 0 ? ' is-zero' : '') + '">' + effCalc + '문항 · ' + d.calcTopicIds.length + '유형</span>' +
          '</div>' +
          '<span>' + (d.openPanel === 'calc' ? '▲' : '▼') + '</span>' +
        '</button>' +
        calcBodyHTML +
      '</section>' +

      '<section class="sb-acc">' +
        '<button type="button" class="sb-acc-head" data-acc="unit">' +
          '<div class="sb-acc-left">' +
            '<span class="sb-acc-title">📘 단원 · 변형 문제</span>' +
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
            '<span class="sb-acc-badge tnum' + (effWrong === 0 ? ' is-zero' : '') + '">' + effWrong + '문항</span>' +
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
          '<span>총 <b>' + totalQ + '문항</b> (연산 ' + effCalc + ' · 단원 ' + effUnit + ' · 복습 ' + effWrong + ')</span>' +
          '<span>' + d.roundsCount + '회차</span>' +
        '</div>' +
        '<div class="sb-dock-btns">' +
          '<button type="button" class="mb-btn-soft" id="sb-btn-preview"' + (totalQ === 0 ? ' disabled' : '') + '>👁️ A4 미리보기</button>' +
          '<button type="button" class="mb-btn-primary" id="sb-btn-print"' + (totalQ === 0 ? ' disabled' : '') + '>🖨️ 바로 PDF 인쇄</button>' +
        '</div>' +
      '</div>';

    // 이벤트 바인딩
    container.querySelectorAll('[data-recipe]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const rc = recipes.find(function (x) { return x.id === btn.getAttribute('data-recipe'); });
        if (!rc) return;
        d.recipeId = rc.id;
        d.calcCount = Number(rc.calc || 0);
        if (rc.calcStyle) d.calcStyle = rc.calcStyle;
        d.unitCount = Number(rc.unit || 0);
        if (rc.unitMode) {
          d.unitMode = rc.unitMode;
          d.includeConcept = rc.includeConcept != null ? !!rc.includeConcept : (rc.unitMode === 'concept');
        }
        d.wrongCount = Number(rc.wrong || 0);
        if (rc.wrongMode) d.wrongMode = rc.wrongMode;
        persistDrafts();
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-acc]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const key = btn.getAttribute('data-acc');
        d.openPanel = d.openPanel === key ? '' : key;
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
        if (target === 'calc') d.calcCount = Math.max(0, Math.min(20, d.calcCount + delta));
        if (target === 'unit') d.unitCount = Math.max(0, Math.min(20, d.unitCount + delta));
        if (target === 'wrong') d.wrongCount = Math.max(0, Math.min(12, d.wrongCount + delta));
        if (target === 'rounds') d.roundsCount = Math.max(1, Math.min(5, d.roundsCount + delta));
        persistDrafts();
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-calc-style]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        d.calcStyle = btn.getAttribute('data-calc-style');
        persistDrafts();
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-calc-topic]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const tid = btn.getAttribute('data-calc-topic');
        const idx = d.calcTopicIds.indexOf(tid);
        if (idx >= 0) d.calcTopicIds.splice(idx, 1);
        else d.calcTopicIds.push(tid);
        if (d.calcCount === 0 && d.calcTopicIds.length > 0) d.calcCount = 8;
        persistDrafts();
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-unit-grade]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextG = Number(btn.getAttribute('data-unit-grade'));
        if (nextG === d.unitGrade) return;
        d.unitGrade = nextG;
        d.unitSemester = nextG + '-1';
        d.unitIds = [];
        d.unitLessonMap = {};
        persistDrafts();
        if (MathBank.gradeLoader && !MathBank.gradeLoader.isLoaded(nextG)) {
          loadingUnitGrade = nextG;
          ctx.rerender();
          MathBank.gradeLoader.ensureGrade(nextG).finally(function () {
            loadingUnitGrade = null;
            const list = MathBank.curriculum ? MathBank.curriculum.getReadyUnitsByGrade(nextG) : [];
            if (list.length) {
              d.unitIds = [list[0].id];
              d.unitSemester = list[0].semester;
              persistDrafts();
            }
            ctx.rerender();
          });
        } else {
          const list = MathBank.curriculum ? MathBank.curriculum.getReadyUnitsByGrade(nextG) : [];
          if (list.length) {
            d.unitIds = [list[0].id];
            d.unitSemester = list[0].semester;
          }
          persistDrafts();
          ctx.rerender();
        }
      });
    });

    container.querySelectorAll('[data-unit-sem]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        d.unitSemester = btn.getAttribute('data-unit-sem');
        persistDrafts();
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-unit-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const uid = btn.getAttribute('data-unit-id');
        const idx = d.unitIds.indexOf(uid);
        if (idx >= 0) {
          d.unitIds.splice(idx, 1);
          if (d.unitLessonMap) delete d.unitLessonMap[uid];
        } else {
          d.unitIds.push(uid);
        }
        if (d.unitCount === 0 && d.unitIds.length > 0) d.unitCount = 6;
        persistDrafts();
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-lesson-all]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const uid = btn.getAttribute('data-lesson-all');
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
        if (!Array.isArray(d.unitLessonMap[uid])) d.unitLessonMap[uid] = [];
        const arr = d.unitLessonMap[uid];
        const idx = arr.indexOf(lid);
        if (idx >= 0) arr.splice(idx, 1);
        else arr.push(lid);
        if (!arr.length) delete d.unitLessonMap[uid];
        persistDrafts();
        ctx.rerender();
      });
    });

    const editRcBtn = document.getElementById('sb-open-recipe-edit');
    if (editRcBtn) {
      editRcBtn.addEventListener('click', function () {
        if (UI.settingsModal && UI.settingsModal.open) {
          UI.settingsModal.open({ onDone: ctx.rerender });
        }
      });
    }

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

    const previewBtn = document.getElementById('sb-btn-preview');
    if (previewBtn) {
      previewBtn.addEventListener('click', function () {
        const rounds = buildRoundsFromDraft(child, d);
        UI.previewModal.open({
          rounds: rounds,
          child: child,
          prefs: { includeAnswers: d.includeAnswers, includeConcept: d.includeConcept },
          onRegenerate: function () { return buildRoundsFromDraft(child, d); }
        });
      });
    }

    const printBtn = document.getElementById('sb-btn-print');
    if (printBtn) {
      printBtn.addEventListener('click', function () {
        const rounds = buildRoundsFromDraft(child, d);
        UI.previewModal.printNow(rounds, child, { includeAnswers: d.includeAnswers, includeConcept: d.includeConcept }, { saveToHistory: true });
        if (UI.showToast) UI.showToast('인쇄 완료! [채점·오답] 탭에서 틀린 번호만 눌러 채점하세요.');
      });
    }
  }

  UI.tabBuilder = {
    render: renderBuilder,
    addWeakCalcTopic: addWeakCalcTopic,
    getDraft: getDraft,
    getDraftSummary: getDraftSummary,
    buildInAppSession: buildInAppSession
  };
})(window);
