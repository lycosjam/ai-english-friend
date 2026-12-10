/* =========================================================
   js/ui/tab-builder.js · 1탭: 연산 + 원리연산 + 단원 + 오답 통합 출제 빌더 (모바일 최적화)
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const UI = (MathBank.ui = MathBank.ui || {});

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  const RECIPES = [
    { id: 'routine', ico: '☀️', name: '오늘의 루틴', desc: '연산 8 · 단원 4 · 오답 2', calc: 8, unit: 4, wrong: 2, unitMode: 'review' },
    { id: 'calcOnly', ico: '⚡', name: '연산 집중', desc: '순수 연산 16문항 1쪽', calc: 16, unit: 0, wrong: 0, unitMode: 'review' },
    { id: 'unitReview', ico: '📘', name: '단원 핵심 복습', desc: '단원 12문항 균형 배치', calc: 0, unit: 12, wrong: 0, unitMode: 'review' },
    { id: 'unitTest', ico: '🏆', name: '실전 단원평가', desc: '응용·심화·오개념 16문항', calc: 0, unit: 16, wrong: 0, unitMode: 'unitTest' },
    { id: 'wrongClinic', ico: '🔁', name: '오답 클리닉', desc: '오답 8 · 연산 워밍업 4', calc: 4, unit: 0, wrong: 8, unitMode: 'miscTrap' }
  ];

  const UNIT_RATIOS = {
    review: { concept: 0.25, basic: 0.3, repr: 0.2, misc: 0.15, word: 0.05, adv: 0.05 },
    unitTest: { concept: 0.1, basic: 0.25, repr: 0.15, misc: 0.2, word: 0.15, adv: 0.15 },
    miscTrap: { concept: 0, basic: 0.15, repr: 0.2, misc: 0.4, word: 0.15, adv: 0.1 }
  };

  // 학년별 빌더 상태 캐시
  const draftByGrade = {};

  function getDraft(grade) {
    const g = Number(grade || 1);
    if (!draftByGrade[g]) {
      const calcTopics = MathBank.drillBank ? MathBank.drillBank.getTopicsByGrade(g) : [];
      const units = MathBank.curriculum ? MathBank.curriculum.getReadyUnitsByGrade(g) : [];
      draftByGrade[g] = {
        recipeId: 'routine',
        openPanel: 'calc', // 'calc' | 'unit' | 'wrong' | 'opts'
        calcCount: 8,
        calcStyle: 'mix',
        calcTopicIds: calcTopics.length ? [calcTopics[0].id] : [],
        unitCount: 4,
        unitSemester: g + '-1',
        unitIds: units.length ? [units[0].id] : [],
        unitMode: 'review',
        wrongCount: 2,
        wrongMode: 'variant', // 'variant' | 'exact'
        wrongFilter: 'all',   // 'all' | 'wrong' | 'unsure'
        roundsCount: 1,
        includeAnswers: true,
        includeConcept: false
      };
    }
    // 지연 로드 후 단원이 비어 있으면 첫 단원 자동 채움
    const d = draftByGrade[g];
    const readyUnits = MathBank.curriculum ? MathBank.curriculum.getReadyUnitsByGrade(g) : [];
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

  function buildRoundsFromDraft(child, draft, seedOverride) {
    const grade = Number(child.grade || 1);
    const notes = MathBank.state.getWrongNotesForChild(child.id, {
      grade: grade,
      status: draft.wrongFilter === 'all' ? 'all' : draft.wrongFilter
    });
    const effWrongCount = Math.min(draft.wrongCount, notes.length);
    const baseSeed = seedOverride || MathBank.prng.makeCode('HUB');
    const sharedUsedFps = {};
    const rounds = [];
    const nRounds = Math.max(1, Math.min(5, Number(draft.roundsCount || 1)));

    for (let r = 1; r <= nRounds; r++) {
      const round = MathBank.engine.buildUnifiedSheetRound({
        grade: grade,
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
              patternCounts: buildPatternCounts(draft.unitMode, draft.unitCount),
              arrangeMode: draft.unitMode === 'unitTest' ? 'zigzag' : 'warmup'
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

  function addWeakCalcTopic(grade, topicId) {
    const d = getDraft(grade);
    if (topicId && d.calcTopicIds.indexOf(topicId) === -1) {
      d.calcTopicIds.push(topicId);
    }
    if (d.calcCount < 6) d.calcCount = 8;
    d.openPanel = 'calc';
  }

  function renderBuilder(container, ctx) {
    const child = ctx.child;
    const grade = Number(child.grade || 1);
    const d = getDraft(grade);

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

    const sem1 = grade + '-1';
    const sem2 = grade + '-2';
    const allUnits = MathBank.curriculum ? MathBank.curriculum.getReadyUnitsByGrade(grade) : [];
    const semUnits = allUnits.filter(function (u) { return u.semester === d.unitSemester; });
    const activeWrongNotes = MathBank.state.getWrongNotesForChild(child.id, {
      grade: grade,
      status: d.wrongFilter === 'all' ? 'all' : d.wrongFilter
    });

    const effCalc = d.calcTopicIds.length ? d.calcCount : 0;
    const effUnit = d.unitIds.length ? d.unitCount : 0;
    const effWrong = Math.min(d.wrongCount, activeWrongNotes.length);
    const totalQ = effCalc + effUnit + effWrong;

    const recipesHTML = RECIPES.map(function (rc) {
      return (
        '<button type="button" class="sb-recipe-card' + (d.recipeId === rc.id ? ' is-active' : '') + '" data-recipe="' + rc.id + '">' +
          '<span class="rc-ico">' + rc.ico + '</span>' +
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
        '<div class="mb-seg">' +
          '<button type="button" class="mb-seg-btn' + (d.unitSemester === sem1 ? ' is-active' : '') + '" data-unit-sem="' + sem1 + '">' + grade + '학년 1학기</button>' +
          '<button type="button" class="mb-seg-btn' + (d.unitSemester === sem2 ? ' is-active' : '') + '" data-unit-sem="' + sem2 + '">' + grade + '학년 2학기</button>' +
        '</div>' +
        (semUnits.length
          ? '<div class="sb-chip-wrap">' +
              semUnits.map(function (u) {
                const sel = d.unitIds.indexOf(u.id) !== -1;
                return '<button type="button" class="mb-chip' + (sel ? ' is-selected' : '') + '" data-unit-id="' + u.id + '">' + esc(u.shortTitle) + '</button>';
              }).join('') +
            '</div>'
          : '<div class="mb-empty-box" style="padding:14px;">' + grade + '학년 단원 데이터 준비 중입니다. (연산 출제는 지금 바로 가능해요)</div>') +
        '<div class="mb-seg">' +
          [['review', '균형 복습'], ['unitTest', '실전 평가'], ['miscTrap', '오개념 집중']].map(function (pair) {
            return '<button type="button" class="mb-seg-btn' + (d.unitMode === pair[0] ? ' is-active' : '') + '" data-unit-mode="' + pair[0] + '">' + pair[1] + '</button>';
          }).join('') +
        '</div>' +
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
          '<h2 class="mb-card-title">⚡ 1클릭 빠른 레시피</h2>' +
          '<span class="mb-card-sub">' + esc(child.name) + ' · ' + grade + '학년</span>' +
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
            '<span class="sb-acc-badge tnum' + (effUnit === 0 ? ' is-zero' : '') + '">' + effUnit + '문항 · ' + d.unitIds.length + '단원</span>' +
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
        const rc = RECIPES.find(function (x) { return x.id === btn.getAttribute('data-recipe'); });
        if (!rc) return;
        d.recipeId = rc.id;
        d.calcCount = rc.calc;
        d.unitCount = rc.unit;
        d.wrongCount = rc.wrong;
        d.unitMode = rc.unitMode;
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-acc]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const key = btn.getAttribute('data-acc');
        d.openPanel = d.openPanel === key ? '' : key;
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
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-calc-style]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        d.calcStyle = btn.getAttribute('data-calc-style');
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
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-unit-sem]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        d.unitSemester = btn.getAttribute('data-unit-sem');
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-unit-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const uid = btn.getAttribute('data-unit-id');
        const idx = d.unitIds.indexOf(uid);
        if (idx >= 0) d.unitIds.splice(idx, 1);
        else d.unitIds.push(uid);
        if (d.unitCount === 0 && d.unitIds.length > 0) d.unitCount = 6;
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-unit-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        d.unitMode = btn.getAttribute('data-unit-mode');
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-wrong-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        d.wrongMode = btn.getAttribute('data-wrong-mode');
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-wrong-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        d.wrongFilter = btn.getAttribute('data-wrong-filter');
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-toggle-opt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const k = btn.getAttribute('data-toggle-opt');
        d[k] = !d[k];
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
    addWeakCalcTopic: addWeakCalcTopic
  };
})(window);
