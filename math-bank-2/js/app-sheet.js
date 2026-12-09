/* js/app-sheet.js · A4 컬러 학습지 만들기 탭 v3 (초등 2학년 · 3탭 직관 메뉴 · 6대 유형 배치 · 슬롯 제어 · 오답 유형 분석) */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const A = MathBank._app;
  const S = A.state;

  const GRADE = 2;
  const SEM1 = '2-1';
  const SEM2 = '2-2';
  const DEFAULT_UNIT = '2-2-u1';

  const QUICK_RECIPES = [
    {
      id: 'preview',
      name: '예습 워밍업',
      emoji: '🌱',
      desc: '개념·기본 중심 + 개념박스',
      ratios: { concept: 0.45, basic: 0.35, repr: 0.15, misc: 0.05, word: 0, adv: 0 },
      arrangeMode: 'warmup',
      includeConcept: true
    },
    {
      id: 'review',
      name: '단원 핵심 복습',
      emoji: '📘',
      desc: '개념·유형·변형·오개념 균형',
      ratios: { concept: 0.2, basic: 0.3, repr: 0.2, misc: 0.15, word: 0.1, adv: 0.05 },
      arrangeMode: 'warmup',
      includeConcept: true
    },
    {
      id: 'unitTest',
      name: '실전 단원평가',
      emoji: '🏆',
      desc: '응용·심화·함정 골고루 교차',
      ratios: { concept: 0.1, basic: 0.25, repr: 0.15, misc: 0.2, word: 0.15, adv: 0.15 },
      arrangeMode: 'zigzag',
      includeConcept: false
    },
    {
      id: 'miscTrap',
      name: '오개념·함정 집중',
      emoji: '🔍',
      desc: '자주 속는 유형·거꾸로 집중',
      ratios: { concept: 0, basic: 0.15, repr: 0.2, misc: 0.4, word: 0.15, adv: 0.1 },
      arrangeMode: 'zigzag',
      includeConcept: false
    }
  ];

  const ARRANGE_MODES = [
    { id: 'warmup', label: '🔥 워밍업 → 도전형' },
    { id: 'zigzag', label: '🔀 유형 교차(지그재그)' },
    { id: 'unitBlock', label: '📚 단원·차시 블록형' },
    { id: 'mixed', label: '🎲 완전 랜덤 섞기' }
  ];

  function getOrderedUnitIds(ids) {
    const allReady = MathBank.curriculum.getReadyUnits() || [];
    const rank = {};
    allReady.forEach(function (u, idx) { rank[u.id] = idx; });
    return (ids || []).slice().sort(function (a, b) {
      const ra = rank[a] != null ? rank[a] : 999;
      const rb = rank[b] != null ? rank[b] : 999;
      return ra - rb;
    });
  }

  function buildCountsFromRecipe(recipeId, totalN) {
    const rec = QUICK_RECIPES.find(function (r) { return r.id === recipeId; }) || QUICK_RECIPES[1];
    const keys = ['concept', 'basic', 'repr', 'misc', 'word', 'adv'];
    const out = { concept: 0, basic: 0, repr: 0, misc: 0, word: 0, adv: 0 };
    let assigned = 0;
    keys.forEach(function (k) {
      const v = Math.floor(totalN * (rec.ratios[k] || 0));
      out[k] = v;
      assigned += v;
    });
    const order = keys.slice().sort(function (a, b) { return (rec.ratios[b] || 0) - (rec.ratios[a] || 0); });
    let idx = 0;
    while (assigned < totalN) {
      out[order[idx % order.length]] += 1;
      assigned++;
      idx++;
    }
    return out;
  }

  function sumPatternCounts(pc) {
    if (!pc) return 0;
    return (Number(pc.concept) || 0) + (Number(pc.basic) || 0) + (Number(pc.repr) || 0) +
      (Number(pc.misc) || 0) + (Number(pc.word) || 0) + (Number(pc.adv) || 0);
  }

  function syncSheetState() {
    const ss = S.sheetState;
    if (!ss.lessonMap || typeof ss.lessonMap !== 'object') ss.lessonMap = {};
    if (!Array.isArray(ss.unitIds)) ss.unitIds = [];
    if (!ss._restoredLastSelection) {
      ss._restoredLastSelection = true;
      if (ss.unitIds.length === 0 && MathBank.state.getLastSheetSelection) {
        const savedSel = MathBank.state.getLastSheetSelection();
        if (savedSel && Array.isArray(savedSel.unitIds) && savedSel.unitIds.length) {
          if (savedSel.semester) ss.semester = savedSel.semester;
          ss.unitIds = savedSel.unitIds.slice();
          ss.lessonMap = (savedSel.lessonMap && typeof savedSel.lessonMap === 'object') ? savedSel.lessonMap : {};
          ss.lessonId = 'custom';
        }
      }
    }
    if (!ss.activeTab) ss.activeTab = ss.source === 'wrong' ? 'wrong' : 'quick';
    // 외부 진입(오답노트 버튼 / 단원학습 버튼)과의 source <-> activeTab 동기화
    if (ss.source === 'wrong' && ss.activeTab !== 'wrong') ss.activeTab = 'wrong';
    if (ss.source !== 'wrong' && ss.activeTab === 'wrong') ss.activeTab = 'quick';

    if (!ss.quickRecipe) ss.quickRecipe = 'review';
    if (!ss.quickCount) ss.quickCount = 12;
    if (!ss.patternCounts) ss.patternCounts = { concept: 3, basic: 4, repr: 2, misc: 2, word: 1, adv: 2 };
    if (!ss.arrangeMode) ss.arrangeMode = 'warmup';
    if (!ss.wrongFilter) ss.wrongFilter = 'all';
    if (!ss.wrongReissueMode) ss.wrongReissueMode = 'variant';
    if (!Array.isArray(ss.selectedWrongKeys)) ss.selectedWrongKeys = [];
    if (!ss.wrongRepeatMult) ss.wrongRepeatMult = 2;
    if (ss.wrongMixReview == null) ss.wrongMixReview = false;
    if (ss.reviewInjectCount == null) ss.reviewInjectCount = 0;
    if (!ss.reviewInjectFilter) ss.reviewInjectFilter = 'all';
    if (ss.gradingShowAnswers == null) ss.gradingShowAnswers = true;
    if (!ss.gradingReviewFilter) ss.gradingReviewFilter = 'all';
    if (!ss.gradingReviewMode) ss.gradingReviewMode = 'variant';
    if (ss.balanceUnits == null) ss.balanceUnits = true;
    if (ss.showUnitBadge == null) ss.showUnitBadge = true;

    if (ss.lessonId && ss.lessonId !== 'all' && ss.lessonId !== 'custom') {
      ss.lessonMap = {};
      if (ss.unitIds.length === 1) ss.lessonMap[ss.unitIds[0]] = [ss.lessonId];
      ss.lessonId = 'custom';
    } else if (ss.lessonId === 'all') {
      ss.lessonMap = {};
      ss.lessonId = 'custom';
    }

    Object.keys(ss.lessonMap).forEach(function (uid) {
      if (ss.unitIds.indexOf(uid) === -1) delete ss.lessonMap[uid];
    });
  }

  function formatShortDateTime(iso) {
    if (!iso) return '-';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '-';
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const mi = String(d.getMinutes()).padStart(2, '0');
    return mm + '.' + dd + ' ' + hh + ':' + mi;
  }

  function calcGradingStats(sheet, marks) {
    const total = (sheet && sheet.totalCount) || 0;
    let wrong = 0;
    let unsure = 0;
    Object.keys(marks || {}).forEach(function (k) {
      if (marks[k] === 'wrong') wrong++;
      else if (marks[k] === 'unsure') unsure++;
    });
    const score = total > 0 ? Math.max(0, Math.round(((total - wrong) / total) * 100)) : 0;
    return { total: total, wrong: wrong, unsure: unsure, score: score };
  }

  function cloneQuestionForSheet(q, num) {
    const copy = JSON.parse(JSON.stringify(q));
    copy.num = num;
    delete copy._slotIdx;
    delete copy._slotLocked;
    delete copy._qIdx;
    copy.layoutWidth = MathBank.engine.resolvePrintWidth(copy);
    return copy;
  }

  function buildExactRoundsFromNotes(notes, title, seed) {
    const rawQs = [];
    (notes || []).forEach(function (w) {
      const src = w && (w.lastQuestion || w.question);
      if (src) {
        const copy = cloneQuestionForSheet(src, rawQs.length + 1);
        copy._reviewTag = w.status === 'unsure' ? '△ 복습' : '✕ 복습';
        rawQs.push(copy);
      }
    });
    if (!rawQs.length) return [];
    const packed = MathBank.engine.packQuestionsForLayout(rawQs);
    packed.forEach(function (q, i) { q.num = i + 1; });
    const unitIds = [];
    packed.forEach(function (q) {
      if (q.unitId && unitIds.indexOf(q.unitId) === -1) unitIds.push(q.unitId);
    });
    return [{
      roundNo: 1,
      seed: seed || MathBank.prng.makeCode('REV'),
      title: title || '오답 그대로 다시 풀기',
      subtitle: '저장된 원문 문항 ' + packed.length + '문항',
      unitIds: unitIds,
      questions: packed,
      showUnitBadge: true
    }];
  }

  function buildReviewRoundsFromSheet(sheet, marks, opts) {
    opts = opts || {};
    const filter = opts.filter || 'all';
    const mode = opts.mode || 'variant';
    const picked = [];
    (sheet.rounds || []).forEach(function (round, rIdx) {
      const list = (round && (round.questions || round.items)) || [];
      list.forEach(function (q, qIdx) {
        const m = marks && marks['r' + rIdx + '_q' + qIdx];
        if (!m) return;
        if (filter !== 'all' && m !== filter) return;
        picked.push({ q: q, mark: m });
      });
    });
    if (!picked.length) return [];

    const usedFps = {};
    const questions = picked.map(function (item, idx) {
      const src = item.q;
      let nextQ = null;
      if (mode === 'exact') {
        nextQ = cloneQuestionForSheet(src, idx + 1);
      } else {
        try {
          if (MathBank.engine.generateSingleByType && (src.templateId || src.unitId)) {
            nextQ = MathBank.engine.generateSingleByType(src.unitId, src.templateId || src.typeId, {
              lessonId: src.lessonId || '',
              usedFps: usedFps
            });
          }
        } catch (_) { nextQ = null; }
        if (!nextQ) nextQ = cloneQuestionForSheet(src, idx + 1);
      }
      if (nextQ.fp) usedFps[nextQ.fp] = true;
      nextQ._reviewTag = item.mark === 'unsure' ? '△ 복습' : '✕ 복습';
      return nextQ;
    });

    const packed = MathBank.engine.packQuestionsForLayout(questions);
    packed.forEach(function (q, i) { q.num = i + 1; });
    const unitIds = [];
    packed.forEach(function (q) {
      if (q.unitId && unitIds.indexOf(q.unitId) === -1) unitIds.push(q.unitId);
    });
    const modeLabel = mode === 'exact' ? '같은 문제 그대로' : '유사 변형';
    return [{
      roundNo: 1,
      seed: MathBank.prng.makeCode('REV'),
      title: (sheet.title || '학습지') + ' · 복습 (' + modeLabel + ')',
      subtitle: packed.length + '문항 모아 뽑기',
      unitIds: unitIds,
      questions: packed,
      showUnitBadge: true
    }];
  }

  function injectReviewQuestionsIntoList(baseQuestions, selectedUnitIds, opts) {
    opts = opts || {};
    const count = Number(opts.count) || 0;
    const filter = opts.filter || 'all';
    if (count <= 0 || !baseQuestions || !baseQuestions.length) return baseQuestions;
    const notes = MathBank.state.getNotesByStatus ? MathBank.state.getNotesByStatus(filter) : [];
    if (!notes.length) return baseQuestions;

    const unitSet = {};
    (selectedUnitIds || []).forEach(function (uid) { unitSet[uid] = true; });
    const sorted = notes.slice().sort(function (a, b) {
      const aMatch = unitSet[a.unitId] ? 1 : 0;
      const bMatch = unitSet[b.unitId] ? 1 : 0;
      if (aMatch !== bMatch) return bMatch - aMatch;
      return String(b.lastWrongAt || b.addedAt || '').localeCompare(String(a.lastWrongAt || a.addedAt || ''));
    });

    const usedFps = {};
    baseQuestions.forEach(function (bq) { if (bq && bq.fp) usedFps[bq.fp] = true; });

    const reviewQs = [];
    const seenKeys = {};
    for (let i = 0; i < sorted.length && reviewQs.length < count; i++) {
      const note = sorted[i];
      const dedupeKey = note.templateId || note.key || note.id;
      if (seenKeys[dedupeKey]) continue;
      seenKeys[dedupeKey] = true;
      let q = null;
      if (MathBank.engine.generateSingleByType && (note.templateId || note.unitId)) {
        q = MathBank.engine.generateSingleByType(note.unitId, note.templateId, {
          lessonId: note.lessonId || '',
          usedFps: usedFps
        });
      }
      if (!q && (note.lastQuestion || note.question)) {
        q = cloneQuestionForSheet(note.lastQuestion || note.question, 1);
      }
      if (q) {
        if (q.fp) usedFps[q.fp] = true;
        q._reviewTag = note.status === 'unsure' ? '△ 복습' : '✕ 복습';
        reviewQs.push(q);
      }
    }

    if (!reviewQs.length) return baseQuestions;
    const keepCount = Math.max(0, baseQuestions.length - reviewQs.length);
    const merged = reviewQs.concat(baseQuestions.slice(0, keepCount));
    const packed = MathBank.engine.packQuestionsForLayout(merged);
    packed.forEach(function (q, idx) { q.num = idx + 1; });
    return packed;
  }

  function renderReviewInjectHTML(ss, allWrong) {
    const cnt = Number(ss.reviewInjectCount) || 0;
    const flt = ss.reviewInjectFilter || 'all';
    const noteCount = (allWrong || []).length;
    return (
      '<div class="cs-block">' +
        '<div class="sh-inject-box">' +
          '<div class="cs-label-row">' +
            '<span class="cs-label">복습 문항 끼워 넣기</span>' +
            '<span class="sh-hist-status">' + (noteCount ? ('저장 오답 ' + noteCount + '건') : '오답 없음') + '</span>' +
          '</div>' +
          '<div class="seg3">' +
            [0, 2, 4].map(function (n) {
              const lbl = n === 0 ? '사용 안 함' : (n + '문항');
              return '<button type="button" class="seg-btn' + (cnt === n ? ' active' : '') + '" data-sh-injcnt="' + n + '">' + lbl + '</button>';
            }).join('') +
          '</div>' +
          (cnt > 0
            ? '<div class="seg3">' +
                [
                  { id: 'all', label: '틀림+아리송' },
                  { id: 'wrong', label: '✕ 틀림만' },
                  { id: 'unsure', label: '△ 아리송만' }
                ].map(function (opt) {
                  return '<button type="button" class="seg-btn' + (flt === opt.id ? ' active' : '') + '" data-sh-injflt="' + opt.id + '">' + opt.label + '</button>';
                }).join('') +
              '</div>' +
              '<div class="sh-inject-sub">선택 단원과 일치하는 오답·아리송 유형을 우선 추출해 앞쪽에 배치합니다.</div>'
            : '') +
        '</div>' +
      '</div>'
    );
  }

  function buildActiveLessonMap(unitIds, lessonMap) {
    const out = {};
    let hasCustom = false;
    (unitIds || []).forEach(function (uid) {
      const arr = lessonMap && Array.isArray(lessonMap[uid]) ? lessonMap[uid].filter(Boolean) : [];
      if (arr.length > 0) {
        out[uid] = arr.slice();
        hasCustom = true;
      }
    });
    return hasCustom ? out : null;
  }

  function makeConfigSig(ss, activeCounts, activeArrange) {
    return JSON.stringify({
      tab: ss.activeTab,
      units: ss.unitIds,
      lmap: ss.lessonMap,
      pc: activeCounts,
      arr: activeArrange,
      bal: ss.balanceUnits,
      injC: ss.reviewInjectCount || 0,
      injF: ss.reviewInjectFilter || 'all',
      seed: ss.seed
    });
  }

  function applyCustomSlotsToRound0(round0, ss, sig) {
    if (!round0 || !round0.questions) return;
    if (ss.customSlots && ss.customSlots.sig === sig && Array.isArray(ss.customSlots.questions)) {
      const qs = ss.customSlots.questions.slice();
      const lockedMap = ss.customSlots.lockedMap || {};
      qs.forEach(function (q, i) {
        q.num = i + 1;
        q._slotIdx = i;
        q._slotLocked = !!lockedMap[i];
      });
      round0.questions = MathBank.engine.packQuestionsForLayout(qs);
      round0.questions.forEach(function (q, i) {
        q._slotIdx = i;
        q._slotLocked = !!lockedMap[i];
      });
      return;
    }

    // 새 시드(🎲 새 조합) 시 기존 잠금(🔒) 문항은 제자리에 보존!
    const prevSlots = ss.customSlots;
    const lockedMap = {};
    if (prevSlots && prevSlots.preserveLocks && prevSlots.lockedQuestions) {
      const freshQs = round0.questions.slice();
      Object.keys(prevSlots.lockedQuestions).forEach(function (k) {
        const idx = Number(k);
        const lq = prevSlots.lockedQuestions[k];
        if (lq && idx >= 0 && idx < freshQs.length) {
          freshQs[idx] = Object.assign({}, lq);
          lockedMap[idx] = true;
        }
      });
      round0.questions = MathBank.engine.packQuestionsForLayout(freshQs);
    }
    round0.questions.forEach(function (q, i) {
      q._slotIdx = i;
      q._slotLocked = !!lockedMap[i];
    });
    ss.customSlots = {
      sig: sig,
      questions: round0.questions.slice(),
      lockedMap: lockedMap
    };
  }

  function renderUnitSelectorHTML(ss) {
    const sem1Units = MathBank.curriculum.getReadyUnits(SEM1) || [];
    const sem2Units = MathBank.curriculum.getReadyUnits(SEM2) || [];

    function renderUnitChip(u) {
      const on = ss.unitIds.indexOf(u.id) !== -1;
      const chosenLs = ss.lessonMap[u.id] || [];
      const totalLs = (u.lessons || []).length;
      const subTag = (on && chosenLs.length > 0)
        ? '<span class="sh-chip-sub">' + chosenLs.length + '/' + totalLs + '</span>'
        : '';
      return '<button class="simple-chip' + (on ? ' active' : '') + '" data-sh-unit="' + u.id + '">' +
        u.emoji + ' ' + A.esc(u.shortTitle) + subTag +
      '</button>';
    }

    let unitChipsArea = '';
    if (ss.semester === 'all') {
      unitChipsArea =
        '<div class="sh-sem-group">' +
          '<div class="sh-sem-cap">' + GRADE + '학년 1학기 (' + sem1Units.filter(function (u) { return ss.unitIds.indexOf(u.id) !== -1; }).length + '/' + sem1Units.length + ')</div>' +
          '<div class="simple-chip-wrap">' + sem1Units.map(renderUnitChip).join('') + '</div>' +
        '</div>' +
        '<div class="sh-sem-group">' +
          '<div class="sh-sem-cap">' + GRADE + '학년 2학기 (' + sem2Units.filter(function (u) { return ss.unitIds.indexOf(u.id) !== -1; }).length + '/' + sem2Units.length + ')</div>' +
          '<div class="simple-chip-wrap">' + sem2Units.map(renderUnitChip).join('') + '</div>' +
        '</div>';
    } else {
      const visUnits = ss.semester === SEM1 ? sem1Units : sem2Units;
      unitChipsArea = '<div class="simple-chip-wrap">' + visUnits.map(renderUnitChip).join('') + '</div>';
    }

    let customLessonTotal = 0;
    ss.unitIds.forEach(function (uid) {
      customLessonTotal += (ss.lessonMap[uid] || []).length;
    });
    const lessonSummaryTxt = customLessonTotal > 0 ? ('일부 지정 (' + customLessonTotal + '차시)') : '선택 단원 전체 차시';

    const lessonPanelHTML = ss.expandedLessonPanel
      ? '<div class="sh-lesson-panel">' +
          ss.unitIds.map(function (uid) {
            const u = MathBank.curriculum.getUnit(uid);
            if (!u || !u.lessons || !u.lessons.length) return '';
            const chosen = ss.lessonMap[uid] || [];
            const isAllLessons = chosen.length === 0;
            return (
              '<div class="sh-lesson-unit-group">' +
                '<div class="sh-lesson-unit-hd">' +
                  '<span>' + u.emoji + ' ' + A.esc(u.semester + ' ' + u.shortTitle) + '</span>' +
                  '<button type="button" class="sh-mini-link' + (isAllLessons ? ' is-on' : '') + '" data-sh-lall="' + u.id + '">전체 차시</button>' +
                '</div>' +
                '<div class="sh-lesson-chips">' +
                  u.lessons.map(function (l) {
                    const active = chosen.indexOf(l.id) !== -1;
                    return '<button type="button" class="sh-lchip' + (active ? ' active' : '') + '" data-sh-lunit="' + u.id + '" data-sh-lid="' + l.id + '" title="' + A.esc(l.title) + '">' +
                      l.order + '차시 · ' + A.esc(l.title) +
                    '</button>';
                  }).join('') +
                '</div>' +
              '</div>'
            );
          }).join('') +
        '</div>'
      : '';

    return (
      '<div class="cs-block">' +
        '<div class="cs-label-row">' +
          '<span class="cs-label">1. 학기 · 단원 · 차시 범위</span>' +
          '<span class="total-badge">' + ss.unitIds.length + '개 단원</span>' +
        '</div>' +
        '<div class="seg3">' +
          '<button class="seg-btn' + (ss.semester === SEM1 ? ' active' : '') + '" data-sh-sem="' + SEM1 + '">' + GRADE + '학년 1학기</button>' +
          '<button class="seg-btn' + (ss.semester === SEM2 ? ' active' : '') + '" data-sh-sem="' + SEM2 + '">' + GRADE + '학년 2학기</button>' +
          '<button class="seg-btn' + (ss.semester === 'all' ? ' active' : '') + '" data-sh-sem="all">1·2학기 전체</button>' +
        '</div>' +
        '<div class="sh-quick-row">' +
          '<button type="button" class="sh-quick-btn" id="sh-sel-view">현재 보기 전체</button>' +
          '<button type="button" class="sh-quick-btn" id="sh-sel-grade">학년 전 단원</button>' +
          '<button type="button" class="sh-quick-btn" id="sh-sel-reset">초기화</button>' +
        '</div>' +
        unitChipsArea +
        '<div class="sh-lesson-toggle-bar">' +
          '<span class="sh-lesson-sum">📌 ' + lessonSummaryTxt + '</span>' +
          '<button type="button" class="sh-mini-toggle" id="sh-toggle-lessons">' + (ss.expandedLessonPanel ? '차시 선택 접기 ▴' : '차시 세부 선택 ▾') + '</button>' +
        '</div>' +
        lessonPanelHTML +
      '</div>'
    );
  }

  function renderRatioBarHTML(questions) {
    const groups = MathBank.engine.PATTERN_GROUPS || [];
    const counts = {};
    let total = 0;
    (questions || []).forEach(function (q) {
      const g = q.patternGroup || MathBank.engine.classifyTemplatePatternGroup(q);
      counts[g] = (counts[g] || 0) + 1;
      total++;
    });
    if (!total) return '';

    const segs = groups.filter(function (g) { return counts[g.id] > 0; }).map(function (g) {
      const pct = ((counts[g.id] / total) * 100).toFixed(1);
      return '<span class="sh3-ratio-seg" style="width:' + pct + '%;background:' + g.color + ';" title="' + g.label + ' ' + counts[g.id] + '문항"></span>';
    }).join('');

    const legend = groups.filter(function (g) { return counts[g.id] > 0; }).map(function (g) {
      return '<span><i class="sh3-ratio-dot" style="background:' + g.color + ';"></i>' + g.short + ' <b>' + counts[g.id] + '</b></span>';
    }).join('');

    return (
      '<div class="sh3-ratio-box">' +
        '<div class="sh3-ratio-head"><span>📊 현재 유형 구성 비율</span><span>총 ' + total + '문항</span></div>' +
        '<div class="sh3-ratio-bar">' + segs + '</div>' +
        '<div class="sh3-ratio-legend">' + legend + '</div>' +
      '</div>'
    );
  }

  function renderSheetBuilder() {
    syncSheetState();
    const st = MathBank.state.get();
    const allWrong = st.wrongNotes || [];
    const printedSheets = MathBank.state.getPrintedSheets ? MathBank.state.getPrintedSheets() : [];
    const ss = S.sheetState;
    const isHistoryTab = ss.activeTab === 'history';
    const isWrongTab = ss.activeTab === 'wrong';
    const isCustomTab = ss.activeTab === 'custom';
    const isQuickTab = !isHistoryTab && !isWrongTab && !isCustomTab;

    let rounds = [];
    let pdfPrefs = {
      includeConcept: ss.includeConcept,
      includeAnswers: ss.includeAnswers,
      explainMode: 'hard',
      showLevelBadge: true,
      showUnitBadge: ss.showUnitBadge && ss.unitIds.length > 1,
      enableSlotTools: !isWrongTab && !isHistoryTab
    };
    let sidebarBlocksHTML = '';
    let previewTopBarHTML = '';
    let emptyPreviewHTML = '<div class="sh-empty-preview"><div>문항 수를 1개 이상 선택해 주세요.</div></div>';
    let toolbarTitle = 'A4 컬러 학습지 미리보기';
    let currentSig = '';
    let activeLessonMap = null;
    let activeGradingSheet = null;
    let isHistoryReviewMode = false;

    if (isHistoryTab) {
      toolbarTitle = '발행 기록 · 1:1 터치 채점';
      if (ss.historyReviewRounds && ss.historyReviewRounds.length) {
        isHistoryReviewMode = true;
      }

      if (!ss.gradingSheetId || !printedSheets.some(function (p) { return p.id === ss.gradingSheetId; })) {
        ss.gradingSheetId = printedSheets.length ? printedSheets[0].id : null;
      }
      activeGradingSheet = printedSheets.find(function (p) { return p.id === ss.gradingSheetId; }) || null;

      if (activeGradingSheet) {
        if (!ss._gradingDraft || ss._gradingDraft.sheetId !== activeGradingSheet.id) {
          ss._gradingDraft = {
            sheetId: activeGradingSheet.id,
            marks: Object.assign({}, activeGradingSheet.marks || {})
          };
        }
      } else {
        ss._gradingDraft = null;
      }

      const histListHTML = printedSheets.length
        ? '<div class="sh-hist-list">' +
            printedSheets.map(function (item) {
              const isAct = activeGradingSheet && activeGradingSheet.id === item.id;
              const stat = calcGradingStats(item, item.marks);
              const statusTxt = item.gradedAt
                ? ('채점완료 · ✕' + stat.wrong + ' △' + stat.unsure)
                : '미채점';
              return (
                '<div class="sh-hist-card' + (isAct ? ' active' : '') + '">' +
                  '<div class="sh-hist-top">' +
                    '<div class="sh-hist-title">' + A.esc(item.title || '맞춤 수학 학습지') + '</div>' +
                    '<span class="sh-hist-status' + (item.gradedAt ? ' is-graded' : '') + '">' + statusTxt + '</span>' +
                  '</div>' +
                  '<div class="sh-hist-meta">' +
                    '<span>' + formatShortDateTime(item.createdAt) + '</span>' +
                    '<span>· ' + (item.totalCount || 0) + '문항</span>' +
                    (item.seed ? ('<span>· ' + A.esc(item.seed) + '</span>') : '') +
                  '</div>' +
                  '<div class="sh-hist-actions">' +
                    '<button type="button" class="btn btn-soft btn-sm" data-hist-open="' + A.esc(item.id) + '">' + (isAct && !isHistoryReviewMode ? '채점 중' : '채점하기') + '</button>' +
                    '<button type="button" class="sh-quick-btn" data-hist-del="' + A.esc(item.id) + '">삭제</button>' +
                  '</div>' +
                '</div>'
              );
            }).join('') +
          '</div>'
        : '<div class="cs-empty-hint">아직 발행한 학습지가 없습니다.<br/>[A4 컬러 PDF 저장]을 실행하면 이곳에 자동 저장됩니다.</div>';

      const reissuePanelHTML = activeGradingSheet
        ? '<div class="cs-block">' +
            '<div class="sh-inject-box">' +
              '<div class="cs-label">체크 문항 모아 뽑기</div>' +
              '<div class="seg3">' +
                [
                  { id: 'all', label: '틀림+아리송' },
                  { id: 'wrong', label: '✕ 틀림만' },
                  { id: 'unsure', label: '△ 아리송만' }
                ].map(function (opt) {
                  return '<button type="button" class="seg-btn' + (ss.gradingReviewFilter === opt.id ? ' active' : '') + '" data-gr-flt="' + opt.id + '">' + opt.label + '</button>';
                }).join('') +
              '</div>' +
              '<div class="seg2">' +
                '<button type="button" class="seg-btn' + (ss.gradingReviewMode === 'variant' ? ' active' : '') + '" data-gr-mode="variant">유사 변형</button>' +
                '<button type="button" class="seg-btn' + (ss.gradingReviewMode === 'exact' ? ' active' : '') + '" data-gr-mode="exact">같은 문제 그대로</button>' +
              '</div>' +
              '<button type="button" class="btn btn-primary btn-sm btn-block" id="sh-grade-reissue">선택 문항 복습 학습지 만들기</button>' +
            '</div>' +
          '</div>'
        : '';

      sidebarBlocksHTML =
        '<div class="cs-block">' +
          '<div class="cs-label-row">' +
            '<span class="cs-label">발행 학습지 목록</span>' +
            '<span class="total-badge">' + printedSheets.length + ' / 30건</span>' +
          '</div>' +
          histListHTML +
        '</div>' +
        reissuePanelHTML;

      if (isHistoryReviewMode) {
        toolbarTitle = '복습 재출제 미리보기';
        rounds = ss.historyReviewRounds;
        pdfPrefs = {
          includeConcept: false,
          includeAnswers: ss.includeAnswers,
          explainMode: 'all',
          showLevelBadge: true,
          showUnitBadge: true,
          enableSlotTools: false,
          gradingMode: false
        };
        previewTopBarHTML =
          '<div class="sh-grade-bar">' +
            '<div class="sh-grade-stats">' +
              '<span>복습 학습지 (' + (rounds[0] && rounds[0].questions ? rounds[0].questions.length : 0) + '문항)</span>' +
            '</div>' +
            '<div class="sh-grade-controls">' +
              '<button type="button" class="btn btn-soft btn-sm" id="sh-grade-back">← 채점 화면으로 돌아가기</button>' +
            '</div>' +
          '</div>';
      } else if (activeGradingSheet) {
        const draftMarks = (ss._gradingDraft && ss._gradingDraft.marks) || {};
        const gStat = calcGradingStats(activeGradingSheet, draftMarks);
        rounds = activeGradingSheet.rounds || [];
        pdfPrefs = {
          includeConcept: false,
          includeAnswers: false,
          explainMode: 'hard',
          showLevelBadge: true,
          showUnitBadge: !!(activeGradingSheet.unitIds && activeGradingSheet.unitIds.length > 1),
          enableSlotTools: false,
          gradingMode: true,
          gradingMarks: draftMarks,
          gradingShowAnswers: !!ss.gradingShowAnswers
        };
        previewTopBarHTML =
          '<div class="sh-grade-bar">' +
            '<div class="sh-grade-stats" id="sh-grade-stats">' +
              '<span class="sh-gs-pill">전체 ' + gStat.total + '문항</span>' +
              '<span class="sh-gs-pill is-wrong">✕ 틀림 ' + gStat.wrong + '</span>' +
              '<span class="sh-gs-pill is-unsure">△ 아리송 ' + gStat.unsure + '</span>' +
              '<span class="sh-gs-pill is-score">예상 점수 ' + gStat.score + '점</span>' +
            '</div>' +
            '<div class="sh-grade-controls">' +
              '<button type="button" class="btn btn-soft btn-sm" id="sh-grade-toggle-ans">정답 표시 ' + (ss.gradingShowAnswers ? 'ON' : 'OFF') + '</button>' +
              '<button type="button" class="btn btn-primary btn-sm" id="sh-grade-save">채점 저장</button>' +
            '</div>' +
            (ss._gradeSavedMsg ? '<div class="sh-grade-toast" id="sh-grade-toast">' + A.esc(ss._gradeSavedMsg) + '</div>' : '') +
          '</div>';
      } else {
        emptyPreviewHTML =
          '<div class="sh-empty-preview">' +
            '<div>발행된 학습지 기록이 없습니다.</div>' +
            '<p>학습지를 만들어 [A4 컬러 PDF 저장]을 누르면 이곳에서 1:1 터치 채점을 할 수 있습니다.</p>' +
          '</div>';
      }
    } else if (isWrongTab) {
      toolbarTitle = '오답 분석 · 맞춤 재출제 미리보기';
      const allGroups = MathBank.engine.getGroupedWrongStats(allWrong);
      const nowMs = Date.now();
      const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;

      const filteredGroups = allGroups.filter(function (g) {
        if (ss.wrongFilter === 'wrong' && !g.hasWrong) return false;
        if (ss.wrongFilter === 'unsure' && !g.hasUnsure) return false;
        if (ss.wrongFilter === 'repeat' && g.totalWrongCount < 2) return false;
        if (ss.wrongFilter === 'misc' && !g.misconception) return false;
        if (ss.wrongFilter === 'recent') {
          const t = Date.parse(g.lastWrongAt || '');
          if (!Number.isFinite(t) || (nowMs - t) > sevenDaysMs) return false;
        }
        if (ss.wrongScope && ss.wrongScope !== 'all') {
          if (ss.wrongScope === 'drill') {
            if (!g.drillTopicId) return false;
          } else if (ss.wrongScope.indexOf('lesson:') === 0) {
            if (g.lessonId !== ss.wrongScope.slice(7)) return false;
          } else if (g.unitId !== ss.wrongScope) {
            return false;
          }
        }
        return true;
      });

      const validGroupKeys = filteredGroups.map(function (g) { return g.groupKey; });
      let activeSelectedKeys = ss.selectedWrongKeys.filter(function (k) { return validGroupKeys.indexOf(k) !== -1; });
      if (!activeSelectedKeys.length && validGroupKeys.length > 0 && !ss._explicitEmptyWrong) {
        activeSelectedKeys = validGroupKeys.slice();
        ss.selectedWrongKeys = activeSelectedKeys.slice();
      }

      const chosenGroups = filteredGroups.filter(function (g) { return activeSelectedKeys.indexOf(g.groupKey) !== -1; });
      const chosenNotes = [];
      chosenGroups.forEach(function (g) {
        if (g.items && g.items.length) {
          const pickedNote = ss.wrongFilter === 'unsure'
            ? (g.items.find(function (it) { return it.status === 'unsure'; }) || g.items[0])
            : g.items[0];
          chosenNotes.push(pickedNote);
        }
      });

      const targetQCount = ss.wrongRepeatMult === 'exact'
        ? Math.max(1, chosenNotes.length)
        : Math.min(24, Math.max(1, chosenNotes.length * Number(ss.wrongRepeatMult || 2)));

      pdfPrefs = {
        includeConcept: false,
        includeAnswers: ss.includeAnswers,
        explainMode: ss.wrongExplainAll ? 'all' : 'hard',
        showLevelBadge: true,
        showUnitBadge: true,
        enableSlotTools: false
      };

      if (chosenNotes.length > 0) {
        if (ss.wrongReissueMode === 'exact') {
          rounds = buildExactRoundsFromNotes(
            chosenNotes,
            '오답 그대로 다시 풀기 (' + chosenGroups.length + '종)',
            ss.seed
          );
        } else {
          rounds = MathBank.engine.buildWrongNoteMultiRoundBatch(
            chosenNotes,
            targetQCount,
            ss.roundsCount,
            {
              seed: ss.seed,
              title: '취약 유형 맞춤 재출제 (' + chosenGroups.length + '종)',
              mixReview: !!ss.wrongMixReview
            }
          );
        }
      }

      const wrongStatusCnt = allGroups.filter(function (g) { return g.hasWrong; }).length;
      const unsureStatusCnt = allGroups.filter(function (g) { return g.hasUnsure; }).length;
      const repeatCnt = allGroups.filter(function (g) { return g.totalWrongCount >= 2; }).length;
      const miscCnt = allGroups.filter(function (g) { return g.misconception; }).length;

      emptyPreviewHTML =
        '<div class="sh-empty-preview">' +
          '<div>' + (allWrong.length === 0 ? '아직 저장된 오답이 없습니다.' : '재출제할 오답 유형을 체크해 주세요.') + '</div>' +
          '<p>인앱 풀이 오답이나 [발행·채점] 탭에서 체크한 ✕ 틀림 · △ 아리송 문항이 유형별로 집계됩니다.</p>' +
          (allWrong.length === 0 ? '<div style="margin-top:8px;"><button class="btn btn-primary btn-sm" id="sh-go-learn">단원 학습하러 가기</button></div>' : '') +
        '</div>';

      const groupCardsHTML = filteredGroups.length
        ? '<div class="sh3-wlist">' +
            filteredGroups.map(function (g) {
              const checked = activeSelectedKeys.indexOf(g.groupKey) !== -1;
              const u = g.unitId ? MathBank.curriculum.getUnit(g.unitId) : null;
              const unitLbl = u ? u.shortTitle : (g.isPrincipleDrill ? '원리 연산' : '순수 연산');
              const isHot = g.totalWrongCount >= 2;
              const statusBadges =
                (g.hasWrong ? '<span class="sh3-wc-st is-wrong">✕ 틀림</span>' : '') +
                (g.hasUnsure ? '<span class="sh3-wc-st is-unsure">△ 아리송</span>' : '');
              return (
                '<label class="sh3-wcard' + (checked ? ' is-checked' : '') + '">' +
                  '<input type="checkbox" data-w-gkey="' + A.esc(g.groupKey) + '"' + (checked ? ' checked' : '') + '/>' +
                  '<div class="sh3-wc-body">' +
                    '<div class="sh3-wc-meta">' +
                      '<span class="sh3-wc-unit">' + A.esc(unitLbl) + '</span>' +
                      statusBadges +
                      '<span class="sh3-wc-pat">' + A.esc(g.patternLabel) + '</span>' +
                      (g.totalPassCount > 0 ? '<span class="sh3-wc-pass">맞힘 ' + g.totalPassCount + '회</span>' : '') +
                      '<span class="sh3-wc-cnt' + (isHot ? ' is-hot' : '') + '">오답 ' + g.totalWrongCount + '회</span>' +
                    '</div>' +
                    '<div class="sh3-wc-prompt">' + A.esc(g.samplePrompt || '유형 문제') + '</div>' +
                  '</div>' +
                '</label>'
              );
            }).join('') +
          '</div>'
        : '<div class="cs-empty-hint">선택한 필터 조건에 맞는 오답 유형이 없습니다.</div>';

      sidebarBlocksHTML = allWrong.length > 0
        ? '<div class="cs-block">' +
            '<div class="cs-label-row">' +
              '<span class="cs-label">1. 오답 · 아리송 필터</span>' +
              '<span class="total-badge rose">' + chosenGroups.length + ' / ' + filteredGroups.length + '종</span>' +
            '</div>' +
            '<div class="simple-chip-wrap">' +
              '<button class="simple-chip sm' + (ss.wrongFilter === 'all' ? ' active' : '') + '" data-sh-wflt="all">전체 (' + allGroups.length + ')</button>' +
              '<button class="simple-chip sm' + (ss.wrongFilter === 'wrong' ? ' active' : '') + '" data-sh-wflt="wrong">✕ 틀림 (' + wrongStatusCnt + ')</button>' +
              '<button class="simple-chip sm' + (ss.wrongFilter === 'unsure' ? ' active' : '') + '" data-sh-wflt="unsure">△ 아리송 (' + unsureStatusCnt + ')</button>' +
              '<button class="simple-chip sm' + (ss.wrongFilter === 'repeat' ? ' active' : '') + '" data-sh-wflt="repeat">2회+ 반복 (' + repeatCnt + ')</button>' +
              '<button class="simple-chip sm' + (ss.wrongFilter === 'misc' ? ' active' : '') + '" data-sh-wflt="misc">오개념 (' + miscCnt + ')</button>' +
              '<button class="simple-chip sm' + (ss.wrongFilter === 'recent' ? ' active' : '') + '" data-sh-wflt="recent">최근 7일</button>' +
            '</div>' +
            '<div class="sh-quick-row">' +
              '<button type="button" class="sh-quick-btn" id="sh-w-selall">현재 목록 전체 선택</button>' +
              '<button type="button" class="sh-quick-btn" id="sh-w-clear">선택 해제</button>' +
            '</div>' +
            groupCardsHTML +
          '</div>' +

          '<div class="cs-block">' +
            '<div class="cs-label">2. 재출제 방식</div>' +
            '<div class="seg2">' +
              '<button type="button" class="seg-btn' + (ss.wrongReissueMode === 'variant' ? ' active' : '') + '" data-sh-wmode="variant">유사 변형 (숫자·조건 변경)</button>' +
              '<button type="button" class="seg-btn' + (ss.wrongReissueMode === 'exact' ? ' active' : '') + '" data-sh-wmode="exact">같은 문제 그대로</button>' +
            '</div>' +
          '</div>' +

          (ss.wrongReissueMode === 'variant'
            ? '<div class="cs-block">' +
                '<div class="cs-label">3. 유형당 변형 출제 배수</div>' +
                '<div class="seg2" style="grid-template-columns:repeat(4,1fr);">' +
                  [1, 2, 3, 'exact'].map(function (m) {
                    const active = ss.wrongRepeatMult === m;
                    const lbl = m === 'exact' ? '1배' : ('×' + m + '배수');
                    return '<button class="seg-btn' + (active ? ' active' : '') + '" data-sh-wmult="' + m + '">' + lbl + '</button>';
                  }).join('') +
                '</div>' +
              '</div>' +
              '<div class="sh3-wmix-box">' +
                '<label class="sh3-wmix-lbl"><input type="checkbox" id="sh-wmix"' + (ss.wrongMixReview ? ' checked' : '') + '/> 오답 60% + 유사 단원 복습 40% 혼합</label>' +
                '<div class="sh3-wmix-sub">틀린 유형만 계속 풀며 지치지 않도록 같은 단원 기본 문제를 섞어줍니다.</div>' +
              '</div>'
            : '') +

          '<div class="cs-block cs-inline-opts">' +
            (ss.wrongReissueMode === 'variant'
              ? '<label class="inline-sel"><span>회차</span>' +
                  '<select id="sh-rounds">' +
                    [1, 2, 3, 4, 5, 6, 7].map(function (n) {
                      return '<option value="' + n + '"' + (ss.roundsCount === n ? ' selected' : '') + '>' + n + '회</option>';
                    }).join('') +
                  '</select>' +
                '</label>'
              : '') +
            '<label class="chk-inline"><input type="checkbox" id="sh-wexp"' + (ss.wrongExplainAll ? ' checked' : '') + '/> 전체해설</label>' +
            '<label class="chk-inline"><input type="checkbox" id="sh-ans"' + (ss.includeAnswers ? ' checked' : '') + '/> 정답지</label>' +
            (ss.wrongReissueMode === 'variant' ? '<button class="btn btn-soft btn-sm" id="sh-reroll">새 숫자</button>' : '') +
          '</div>'
        : '<div class="cs-block"><div class="cs-empty-hint">아직 저장된 오답이 없습니다.<br/>단원 학습에서 틀리거나 [발행·채점] 탭에서 체크한 오답이 유형별로 모입니다.</div></div>';
    } else {
      ss.unitIds = getOrderedUnitIds(ss.unitIds);
      activeLessonMap = buildActiveLessonMap(ss.unitIds, ss.lessonMap);

      const activePatternCounts = isQuickTab
        ? buildCountsFromRecipe(ss.quickRecipe, ss.quickCount)
        : Object.assign({}, ss.patternCounts);
      const activeRecipeObj = QUICK_RECIPES.find(function (r) { return r.id === ss.quickRecipe; }) || QUICK_RECIPES[1];
      const activeArrange = isQuickTab ? activeRecipeObj.arrangeMode : ss.arrangeMode;
      const totalQ = sumPatternCounts(activePatternCounts);

      currentSig = makeConfigSig(ss, activePatternCounts, activeArrange);

      if (ss.unitIds.length === 0) {
        rounds = [];
        emptyPreviewHTML =
          '<div class="sh-empty-preview">' +
            '<div>왼쪽에서 단원을 선택하면 A4 인쇄 미리보기가 표시됩니다.</div>' +
            '<p>여러 단원이나 차시를 함께 선택해 혼합 학습지를 구성할 수 있습니다.</p>' +
          '</div>';
      } else if (totalQ > 0) {
        rounds = MathBank.engine.buildPatternMultiRoundBatch({
          seed: ss.seed,
          unitIds: ss.unitIds,
          unitLessonMap: activeLessonMap,
          patternCounts: activePatternCounts,
          arrangeMode: activeArrange,
          balanceUnits: ss.balanceUnits,
          showUnitBadge: ss.showUnitBadge && ss.unitIds.length > 1,
          includeConcept: ss.includeConcept
        }, ss.roundsCount);

        if (ss.reviewInjectCount > 0 && rounds.length) {
          rounds.forEach(function (r) {
            if (r && Array.isArray(r.questions) && r.questions.length) {
              r.questions = injectReviewQuestionsIntoList(r.questions, ss.unitIds, {
                count: ss.reviewInjectCount,
                filter: ss.reviewInjectFilter
              });
            }
          });
        }

        if (rounds.length && rounds[0].questions.length) {
          applyCustomSlotsToRound0(rounds[0], ss, currentSig);
        }
      }

      const lockedCount = (ss.customSlots && ss.customSlots.lockedMap)
        ? Object.keys(ss.customSlots.lockedMap).filter(function (k) { return ss.customSlots.lockedMap[k]; }).length
        : 0;

      const ratioBarHTML = (rounds.length && rounds[0].questions.length)
        ? renderRatioBarHTML(rounds[0].questions)
        : '';

      if (isQuickTab) {
        toolbarTitle = '빠른 구성 A4 학습지 미리보기';
        sidebarBlocksHTML =
          renderUnitSelectorHTML(ss) +
          '<div class="cs-block">' +
            '<div class="cs-label">2. 학습 목적 레시피 (원클릭 구성)</div>' +
            '<div class="sh3-recipe-grid">' +
              QUICK_RECIPES.map(function (r) {
                return '<button type="button" class="sh3-recipe-card' + (ss.quickRecipe === r.id ? ' active' : '') + '" data-sh-recipe="' + r.id + '">' +
                  '<span class="sh3-rc-title">' + A.esc(r.name) + '</span>' +
                  '<span class="sh3-rc-desc">' + A.esc(r.desc) + '</span>' +
                '</button>';
              }).join('') +
            '</div>' +
          '</div>' +

          '<div class="cs-block">' +
            '<div class="cs-label">3. 총 문항 수 (1회 기준)</div>' +
            '<div class="seg2" style="grid-template-columns:repeat(4,1fr);">' +
              [8, 12, 16, 20].map(function (n) {
                return '<button class="seg-btn' + (ss.quickCount === n ? ' active' : '') + '" data-sh-qcnt="' + n + '">' + n + '문항</button>';
              }).join('') +
            '</div>' +
          '</div>' +

          renderReviewInjectHTML(ss, allWrong) +
          ratioBarHTML +

          '<div class="cs-block cs-inline-opts">' +
            '<label class="inline-sel"><span>회차</span>' +
              '<select id="sh-rounds">' +
                [1, 2, 3, 4, 5, 6, 7].map(function (n) {
                  return '<option value="' + n + '"' + (ss.roundsCount === n ? ' selected' : '') + '>' + n + '회</option>';
                }).join('') +
              '</select>' +
            '</label>' +
            '<label class="chk-inline"><input type="checkbox" id="sh-balance"' + (ss.balanceUnits ? ' checked' : '') + '/> 단원균등</label>' +
            '<label class="chk-inline"><input type="checkbox" id="sh-ubadge"' + (ss.showUnitBadge ? ' checked' : '') + '/> 단원표시</label>' +
            '<label class="chk-inline"><input type="checkbox" id="sh-concept"' + (ss.includeConcept ? ' checked' : '') + '/> 개념박스</label>' +
            '<label class="chk-inline"><input type="checkbox" id="sh-ans"' + (ss.includeAnswers ? ' checked' : '') + '/> 정답지</label>' +
            '<button class="btn btn-soft btn-sm" id="sh-reroll">새 조합' + (lockedCount ? ' (고정 ' + lockedCount + ')' : '') + '</button>' +
          '</div>';
      } else {
        toolbarTitle = '유형 맞춤 배치 A4 학습지 미리보기';
        const patStats = ss.unitIds.length
          ? MathBank.engine.getPatternGroupStats({ unitIds: ss.unitIds, unitLessonMap: activeLessonMap })
          : {};

        sidebarBlocksHTML =
          renderUnitSelectorHTML(ss) +
          ratioBarHTML +
          '<div class="cs-block">' +
            '<div class="cs-label-row">' +
              '<span class="cs-label">2. 6대 직관 유형 팔레트</span>' +
              '<span class="total-badge' + (totalQ === 0 ? ' zero' : '') + '">총 ' + totalQ + '문항</span>' +
            '</div>' +
            '<div class="sh3-pal-grid">' +
              MathBank.engine.PATTERN_GROUPS.map(function (pg) {
                const cnt = Number(ss.patternCounts[pg.id] || 0);
                const avail = Number(patStats[pg.id] || 0);
                return (
                  '<div class="sh3-pal-card' + (avail === 0 ? ' is-empty' : '') + '" style="--p-col:' + pg.color + ';">' +
                    '<div class="sh3-pal-top">' +
                      '<span class="sh3-pal-name">' + A.esc(pg.label) + '</span>' +
                      '<span class="sh3-pal-avail">' + avail + '종</span>' +
                    '</div>' +
                    '<div class="sh3-pal-ctrl">' +
                      '<button type="button" class="sh3-pbtn" data-pat-id="' + pg.id + '" data-pat-d="-1">−</button>' +
                      '<span class="sh3-pval">' + cnt + '</span>' +
                      '<button type="button" class="sh3-pbtn" data-pat-id="' + pg.id + '" data-pat-d="1">+</button>' +
                    '</div>' +
                  '</div>'
                );
              }).join('') +
            '</div>' +
          '</div>' +

          '<div class="cs-block">' +
            '<div class="cs-label">3. 문제 배치 흐름</div>' +
            '<div class="sh3-arr-grid">' +
              ARRANGE_MODES.map(function (m) {
                return '<button type="button" class="sh3-arr-btn' + (ss.arrangeMode === m.id ? ' active' : '') + '" data-sh-arr="' + m.id + '">' + m.label + '</button>';
              }).join('') +
            '</div>' +
            '<div class="cs-mini-note" style="margin-top:5px;">미리보기 문항 우측 상단 툴바로 개별 고정·교체·삭제할 수 있습니다.</div>' +
          '</div>' +

          renderReviewInjectHTML(ss, allWrong) +

          '<div class="cs-block cs-inline-opts">' +
            '<label class="inline-sel"><span>회차</span>' +
              '<select id="sh-rounds">' +
                [1, 2, 3, 4, 5, 6, 7].map(function (n) {
                  return '<option value="' + n + '"' + (ss.roundsCount === n ? ' selected' : '') + '>' + n + '회</option>';
                }).join('') +
              '</select>' +
            '</label>' +
            '<label class="chk-inline"><input type="checkbox" id="sh-balance"' + (ss.balanceUnits ? ' checked' : '') + '/> 단원균등</label>' +
            '<label class="chk-inline"><input type="checkbox" id="sh-ubadge"' + (ss.showUnitBadge ? ' checked' : '') + '/> 단원표시</label>' +
            '<label class="chk-inline"><input type="checkbox" id="sh-concept"' + (ss.includeConcept ? ' checked' : '') + '/> 개념박스</label>' +
            '<label class="chk-inline"><input type="checkbox" id="sh-ans"' + (ss.includeAnswers ? ' checked' : '') + '/> 정답지</label>' +
            '<button class="btn btn-soft btn-sm" id="sh-reroll">새 조합' + (lockedCount ? ' (고정 ' + lockedCount + ')' : '') + '</button>' +
          '</div>';
      }
    }

    const previewHTML = rounds.length
      ? MathBank.pdfSheet.renderBatchHTML(rounds, st.profile, pdfPrefs)
      : emptyPreviewHTML;
    const totalSheets = (previewHTML.match(/class="a4-sheet /g) || []).length;

    A.appRoot.innerHTML =
      '<div class="page-shell">' +
        A.renderTopNav() +
        '<div class="clean-studio-grid">' +
          '<aside class="clean-sidebar">' +
            '<div class="cs-head">' +
              '<h1>학습지 만들기</h1>' +
              '<p>단원별 맞춤 학습지 제작부터 발행 기록·1:1 터치 채점·오답 재출제까지 한곳에서 관리합니다.</p>' +
            '</div>' +

            '<div class="sh3-tabs">' +
              '<button class="sh3-tab' + (isQuickTab ? ' active' : '') + '" data-sh-tab="quick">빠른 구성</button>' +
              '<button class="sh3-tab' + (isCustomTab ? ' active is-custom' : '') + '" data-sh-tab="custom">유형 배치</button>' +
              '<button class="sh3-tab' + (isWrongTab ? ' active is-wrong' : '') + '" data-sh-tab="wrong">오답 분석' + (allWrong.length ? '(' + allWrong.length + ')' : '') + '</button>' +
              '<button class="sh3-tab' + (isHistoryTab ? ' active is-history' : '') + '" data-sh-tab="history" id="sh-tab-history">발행·채점' + (printedSheets.length ? '(' + printedSheets.length + ')' : '') + '</button>' +
            '</div>' +

            sidebarBlocksHTML +

            '<div class="cs-cta">' +
              '<button class="btn btn-primary btn-lg btn-block" id="sh-print" ' + (!rounds.length ? 'disabled' : '') + '>A4 컬러 PDF 저장 (' + totalSheets + '쪽)</button>' +
              '<button class="btn btn-success btn-lg btn-block" id="sh-play" ' + (!rounds.length ? 'disabled' : '') + '>인앱에서 바로 풀기</button>' +
            '</div>' +
          '</aside>' +

          '<section class="studio-preview-pane">' +
            '<div class="preview-toolbar">' +
              '<span><b>' + toolbarTitle + '</b> · 총 ' + totalSheets + '쪽</span>' +
              '<div class="ptb-right">' +
                (rounds.length && A.renderPreviewZoomToggle ? A.renderPreviewZoomToggle() : '') +
                (rounds.length && !(isHistoryTab && !isHistoryReviewMode) ? '<button class="btn btn-gold btn-sm" id="sh-parent-ans">정답표 · 채점</button>' : '') +
                '<span class="ptb-tip">인쇄 시 [PDF로 저장] · [배경 그래픽 켜기]</span>' +
              '</div>' +
            '</div>' +
            previewTopBarHTML +
            '<div class="preview-paper-stream" id="preview-stream">' + previewHTML + '</div>' +
          '</section>' +
        '</div>' +
      '</div>';

    // 1회 표시 후 토스트 메시지 초기화
    ss._gradeSavedMsg = '';

    A.bindTopNav();
    if (A.bindPreviewZoom) A.bindPreviewZoom();

    /* 상단 4탭 전환 */
    A.appRoot.querySelectorAll('[data-sh-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextTab = btn.getAttribute('data-sh-tab');
        if (!nextTab || nextTab === ss.activeTab) return;
        MathBank.sound.playTap();
        ss.activeTab = nextTab;
        ss.source = nextTab === 'wrong' ? 'wrong' : 'curriculum';
        if (nextTab === 'wrong') ss._explicitEmptyWrong = false;
        if (nextTab !== 'history') ss.historyReviewRounds = null;
        renderSheetBuilder();
      });
    });

    const goLearnBtn = document.getElementById('sh-go-learn');
    if (goLearnBtn) {
      goLearnBtn.addEventListener('click', function () {
        MathBank.sound.playTap();
        S.currentView = 'learn';
        A.render();
      });
    }

    /* 학기·단원·차시 공통 바인딩 */
    A.appRoot.querySelectorAll('[data-sh-sem]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const sem = btn.getAttribute('data-sh-sem');
        if (sem === ss.semester) return;
        MathBank.sound.playTap();
        ss.semester = sem;
        renderSheetBuilder();
      });
    });
    const selViewBtn = document.getElementById('sh-sel-view');
    if (selViewBtn) {
      selViewBtn.addEventListener('click', function () {
        MathBank.sound.playTap();
        const targetList = ss.semester === 'all' ? MathBank.curriculum.getReadyUnits() : MathBank.curriculum.getReadyUnits(ss.semester);
        targetList.forEach(function (u) { if (ss.unitIds.indexOf(u.id) === -1) ss.unitIds.push(u.id); });
        ss.unitIds = getOrderedUnitIds(ss.unitIds);
        ss.customSlots = null;
        renderSheetBuilder();
      });
    }
    const selGradeBtn = document.getElementById('sh-sel-grade');
    if (selGradeBtn) {
      selGradeBtn.addEventListener('click', function () {
        MathBank.sound.playTap();
        ss.semester = 'all';
        ss.unitIds = (MathBank.curriculum.getReadyUnits() || []).map(function (u) { return u.id; });
        ss.lessonMap = {};
        ss.customSlots = null;
        renderSheetBuilder();
      });
    }
    const selResetBtn = document.getElementById('sh-sel-reset');
    if (selResetBtn) {
      selResetBtn.addEventListener('click', function () {
        MathBank.sound.playTap();
        ss.unitIds = [];
        ss.lessonMap = {};
        ss.customSlots = null;
        renderSheetBuilder();
      });
    }
    A.appRoot.querySelectorAll('[data-sh-unit]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        const uid = btn.getAttribute('data-sh-unit');
        const idx = ss.unitIds.indexOf(uid);
        if (idx >= 0) {
          ss.unitIds.splice(idx, 1);
          delete ss.lessonMap[uid];
        } else {
          ss.unitIds.push(uid);
        }
        ss.unitIds = getOrderedUnitIds(ss.unitIds);
        ss.customSlots = null;
        renderSheetBuilder();
      });
    });
    const toggleLessonsBtn = document.getElementById('sh-toggle-lessons');
    if (toggleLessonsBtn) {
      toggleLessonsBtn.addEventListener('click', function () {
        MathBank.sound.playTap();
        ss.expandedLessonPanel = !ss.expandedLessonPanel;
        renderSheetBuilder();
      });
    }
    A.appRoot.querySelectorAll('[data-sh-lall]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        delete ss.lessonMap[btn.getAttribute('data-sh-lall')];
        ss.customSlots = null;
        renderSheetBuilder();
      });
    });
    A.appRoot.querySelectorAll('[data-sh-lid]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        const uid = btn.getAttribute('data-sh-lunit');
        const lid = btn.getAttribute('data-sh-lid');
        const arr = (ss.lessonMap[uid] || []).slice();
        const i = arr.indexOf(lid);
        if (i >= 0) arr.splice(i, 1); else arr.push(lid);
        if (arr.length) ss.lessonMap[uid] = arr; else delete ss.lessonMap[uid];
        ss.customSlots = null;
        renderSheetBuilder();
      });
    });

    /* 복습 문항 끼워 넣기 바인딩 (빠른 구성 & 유형 배치 공용) */
    A.appRoot.querySelectorAll('[data-sh-injcnt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        ss.reviewInjectCount = Number(btn.getAttribute('data-sh-injcnt')) || 0;
        ss.customSlots = null;
        renderSheetBuilder();
      });
    });
    A.appRoot.querySelectorAll('[data-sh-injflt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        ss.reviewInjectFilter = btn.getAttribute('data-sh-injflt') || 'all';
        ss.customSlots = null;
        renderSheetBuilder();
      });
    });

    /* Tab 1: 빠른 구성 바인딩 */
    A.appRoot.querySelectorAll('[data-sh-recipe]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        ss.quickRecipe = btn.getAttribute('data-sh-recipe');
        const r = QUICK_RECIPES.find(function (x) { return x.id === ss.quickRecipe; });
        if (r) ss.includeConcept = r.includeConcept;
        ss.customSlots = null;
        renderSheetBuilder();
      });
    });
    A.appRoot.querySelectorAll('[data-sh-qcnt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        ss.quickCount = Number(btn.getAttribute('data-sh-qcnt')) || 12;
        ss.customSlots = null;
        renderSheetBuilder();
      });
    });

    /* Tab 2: 6대 유형 팔레트 & 배치 모드 바인딩 */
    A.appRoot.querySelectorAll('[data-pat-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playPop();
        const pid = btn.getAttribute('data-pat-id');
        const d = Number(btn.getAttribute('data-pat-d'));
        ss.patternCounts[pid] = Math.max(0, Math.min(20, (Number(ss.patternCounts[pid]) || 0) + d));
        ss.customSlots = null;
        renderSheetBuilder();
      });
    });
    A.appRoot.querySelectorAll('[data-sh-arr]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        ss.arrangeMode = btn.getAttribute('data-sh-arr');
        ss.customSlots = null;
        renderSheetBuilder();
      });
    });

    /* Tab 3: 오답 분석·재출제 바인딩 */
    A.appRoot.querySelectorAll('[data-sh-wflt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        ss.wrongFilter = btn.getAttribute('data-sh-wflt') || 'all';
        ss._explicitEmptyWrong = false;
        ss.selectedWrongKeys = [];
        renderSheetBuilder();
      });
    });
    A.appRoot.querySelectorAll('[data-sh-wmode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        ss.wrongReissueMode = btn.getAttribute('data-sh-wmode') || 'variant';
        renderSheetBuilder();
      });
    });
    A.appRoot.querySelectorAll('[data-w-gkey]').forEach(function (chk) {
      chk.addEventListener('change', function () {
        MathBank.sound.playTap();
        const gk = chk.getAttribute('data-w-gkey');
        const next = ss.selectedWrongKeys.slice();
        const i = next.indexOf(gk);
        if (chk.checked && i === -1) next.push(gk);
        if (!chk.checked && i >= 0) next.splice(i, 1);
        ss.selectedWrongKeys = next;
        ss._explicitEmptyWrong = next.length === 0;
        renderSheetBuilder();
      });
    });
    const wSelAllBtn = document.getElementById('sh-w-selall');
    if (wSelAllBtn) {
      wSelAllBtn.addEventListener('click', function () {
        MathBank.sound.playTap();
        ss._explicitEmptyWrong = false;
        ss.selectedWrongKeys = [];
        renderSheetBuilder();
      });
    }
    const wClearBtn = document.getElementById('sh-w-clear');
    if (wClearBtn) {
      wClearBtn.addEventListener('click', function () {
        MathBank.sound.playTap();
        ss.selectedWrongKeys = [];
        ss._explicitEmptyWrong = true;
        renderSheetBuilder();
      });
    }
    A.appRoot.querySelectorAll('[data-sh-wmult]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        const raw = btn.getAttribute('data-sh-wmult');
        ss.wrongRepeatMult = raw === 'exact' ? 'exact' : (Number(raw) || 2);
        renderSheetBuilder();
      });
    });
    const wMixChk = document.getElementById('sh-wmix');
    if (wMixChk) {
      wMixChk.addEventListener('change', function (e) {
        ss.wrongMixReview = e.target.checked;
        renderSheetBuilder();
      });
    }
    const wExpChk = document.getElementById('sh-wexp');
    if (wExpChk) {
      wExpChk.addEventListener('change', function (e) {
        ss.wrongExplainAll = e.target.checked;
        renderSheetBuilder();
      });
    }

    /* Tab 4: 발행·채점 바인딩 */
    A.appRoot.querySelectorAll('[data-hist-open]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        ss.gradingSheetId = btn.getAttribute('data-hist-open');
        ss.historyReviewRounds = null;
        ss._gradingDraft = null;
        renderSheetBuilder();
      });
    });
    A.appRoot.querySelectorAll('[data-hist-del]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        const delId = btn.getAttribute('data-hist-del');
        if (MathBank.state.deletePrintedSheet) MathBank.state.deletePrintedSheet(delId);
        if (ss.gradingSheetId === delId) {
          ss.gradingSheetId = null;
          ss._gradingDraft = null;
          ss.historyReviewRounds = null;
        }
        renderSheetBuilder();
      });
    });
    A.appRoot.querySelectorAll('[data-gr-flt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        ss.gradingReviewFilter = btn.getAttribute('data-gr-flt') || 'all';
        renderSheetBuilder();
      });
    });
    A.appRoot.querySelectorAll('[data-gr-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        ss.gradingReviewMode = btn.getAttribute('data-gr-mode') || 'variant';
        renderSheetBuilder();
      });
    });

    const toggleAnsBtn = document.getElementById('sh-grade-toggle-ans');
    if (toggleAnsBtn) {
      toggleAnsBtn.addEventListener('click', function () {
        MathBank.sound.playTap();
        ss.gradingShowAnswers = !ss.gradingShowAnswers;
        renderSheetBuilder();
      });
    }

    const saveGradeBtn = document.getElementById('sh-grade-save');
    if (saveGradeBtn && activeGradingSheet) {
      saveGradeBtn.addEventListener('click', function () {
        MathBank.sound.playPop();
        const draftMarks = (ss._gradingDraft && ss._gradingDraft.marks) || {};
        const savedSheet = MathBank.state.saveSheetGrading(activeGradingSheet.id, draftMarks);
        const pCnt = (savedSheet && savedSheet._lastPassedCount) || 0;
        ss._gradeSavedMsg = pCnt > 0
          ? ('채점이 저장되었습니다. (기존 오답 유형 맞힘 +' + pCnt + '회 반영)')
          : '채점이 저장되어 오답 노트에 반영되었습니다.';
        renderSheetBuilder();
      });
    }

    const gradeReissueBtn = document.getElementById('sh-grade-reissue');
    if (gradeReissueBtn && activeGradingSheet) {
      gradeReissueBtn.addEventListener('click', function () {
        MathBank.sound.playTap();
        const draftMarks = (ss._gradingDraft && ss._gradingDraft.marks) || {};
        const revRounds = buildReviewRoundsFromSheet(activeGradingSheet, draftMarks, {
          filter: ss.gradingReviewFilter,
          mode: ss.gradingReviewMode
        });
        if (!revRounds.length) {
          ss._gradeSavedMsg = '선택한 조건(✕ 틀림 / △ 아리송)에 해당하는 문항이 없습니다. 먼저 문항 카드를 터치해 체크해 주세요.';
          renderSheetBuilder();
          return;
        }
        ss.historyReviewRounds = revRounds;
        renderSheetBuilder();
      });
    }

    const gradeBackBtn = document.getElementById('sh-grade-back');
    if (gradeBackBtn) {
      gradeBackBtn.addEventListener('click', function () {
        MathBank.sound.playTap();
        ss.historyReviewRounds = null;
        renderSheetBuilder();
      });
    }

    /* 1:1 터치 채점 카드 이벤트 (레이아웃 변화 없이 즉시 전환) */
    if (isHistoryTab && !isHistoryReviewMode && activeGradingSheet) {
      A.appRoot.querySelectorAll('.pq-grade-card[data-slot-key]').forEach(function (cardEl) {
        cardEl.addEventListener('click', function (e) {
          e.preventDefault();
          e.stopPropagation();
          MathBank.sound.playTap();
          const slotKey = cardEl.getAttribute('data-slot-key');
          const draftMarks = (ss._gradingDraft && ss._gradingDraft.marks) || {};
          const prev = draftMarks[slotKey] || '';
          const next = prev === '' ? 'wrong' : prev === 'wrong' ? 'unsure' : '';
          if (next) draftMarks[slotKey] = next; else delete draftMarks[slotKey];

          cardEl.classList.toggle('is-grade-wrong', next === 'wrong');
          cardEl.classList.toggle('is-grade-unsure', next === 'unsure');
          const badge = cardEl.querySelector('.pq-grade-badge');
          if (badge) {
            badge.textContent = next === 'wrong' ? '✕ 틀림' : next === 'unsure' ? '△ 아리송' : '';
          }
          const statsEl = document.getElementById('sh-grade-stats');
          if (statsEl) {
            const gStat = calcGradingStats(activeGradingSheet, draftMarks);
            statsEl.innerHTML =
              '<span class="sh-gs-pill">전체 ' + gStat.total + '문항</span>' +
              '<span class="sh-gs-pill is-wrong">✕ 틀림 ' + gStat.wrong + '</span>' +
              '<span class="sh-gs-pill is-unsure">△ 아리송 ' + gStat.unsure + '</span>' +
              '<span class="sh-gs-pill is-score">예상 점수 ' + gStat.score + '점</span>';
          }
        });
      });
    }

    /* 공통 인쇄 옵션 & 새 조합(잠금 문항 보존) */
    const roundsSel = document.getElementById('sh-rounds');
    if (roundsSel) roundsSel.addEventListener('change', function (e) { ss.roundsCount = Number(e.target.value) || 1; renderSheetBuilder(); });
    const balChk = document.getElementById('sh-balance');
    if (balChk) balChk.addEventListener('change', function (e) { ss.balanceUnits = e.target.checked; ss.customSlots = null; renderSheetBuilder(); });
    const uBadgeChk = document.getElementById('sh-ubadge');
    if (uBadgeChk) uBadgeChk.addEventListener('change', function (e) { ss.showUnitBadge = e.target.checked; renderSheetBuilder(); });
    const conceptChk = document.getElementById('sh-concept');
    if (conceptChk) conceptChk.addEventListener('change', function (e) { ss.includeConcept = e.target.checked; renderSheetBuilder(); });
    const ansChk = document.getElementById('sh-ans');
    if (ansChk) ansChk.addEventListener('change', function (e) { ss.includeAnswers = e.target.checked; renderSheetBuilder(); });

    const rerollBtn = document.getElementById('sh-reroll');
    if (rerollBtn) {
      rerollBtn.addEventListener('click', function () {
        MathBank.sound.playPop();
        if (!isWrongTab && !isHistoryTab && ss.customSlots && ss.customSlots.lockedMap && ss.customSlots.questions) {
          const lockedQuestions = {};
          Object.keys(ss.customSlots.lockedMap).forEach(function (k) {
            if (ss.customSlots.lockedMap[k] && ss.customSlots.questions[Number(k)]) {
              lockedQuestions[k] = ss.customSlots.questions[Number(k)];
            }
          });
          ss.customSlots = { preserveLocks: true, lockedQuestions: lockedQuestions };
        } else {
          ss.customSlots = null;
        }
        ss.seed = MathBank.prng.makeCode(isWrongTab ? 'REV' : 'WB');
        renderSheetBuilder();
      });
    }

    /* 미리보기 문항별 미니 툴바 이벤트 (🔒/🔄/🔀/↑/↓/✕) */
    A.appRoot.querySelectorAll('[data-slot-act]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!ss.customSlots || !Array.isArray(ss.customSlots.questions)) return;
        const act = btn.getAttribute('data-slot-act');
        const idx = Number(btn.getAttribute('data-slot-idx'));
        const qs = ss.customSlots.questions;
        const lockedMap = ss.customSlots.lockedMap || {};
        if (idx < 0 || idx >= qs.length) return;

        MathBank.sound.playTap();
        if (act === 'lock') {
          lockedMap[idx] = !lockedMap[idx];
        } else if (act === 'num' || act === 'type') {
          const usedFps = {};
          qs.forEach(function (q) { if (q && q.fp) usedFps[q.fp] = true; });
          const replaced = MathBank.engine.rerollSingleQuestion(qs[idx], act === 'num' ? 'numbers' : 'type', {
            unitIds: ss.unitIds,
            unitLessonMap: activeLessonMap,
            usedFps: usedFps
          });
          if (replaced) qs[idx] = replaced;
        } else if (act === 'up' && idx > 0) {
          const tmp = qs[idx - 1]; qs[idx - 1] = qs[idx]; qs[idx] = tmp;
          const tl = !!lockedMap[idx - 1]; lockedMap[idx - 1] = !!lockedMap[idx]; lockedMap[idx] = tl;
        } else if (act === 'down' && idx < qs.length - 1) {
          const tmp = qs[idx + 1]; qs[idx + 1] = qs[idx]; qs[idx] = tmp;
          const tl = !!lockedMap[idx + 1]; lockedMap[idx + 1] = !!lockedMap[idx]; lockedMap[idx] = tl;
        } else if (act === 'del' && qs.length > 1) {
          qs.splice(idx, 1);
          const nextLocked = {};
          Object.keys(lockedMap).forEach(function (k) {
            const n = Number(k);
            if (!lockedMap[k] || n === idx) return;
            nextLocked[n > idx ? (n - 1) : n] = true;
          });
          ss.customSlots.lockedMap = nextLocked;
        }
        ss.customSlots.sig = currentSig;
        renderSheetBuilder();
      });
    });

    const parentAnsBtn = document.getElementById('sh-parent-ans');
    if (parentAnsBtn) {
      parentAnsBtn.addEventListener('click', function () {
        if (!rounds.length) return;
        MathBank.sound.playTap();
        A.openParentAnswerModal(rounds, pdfPrefs);
      });
    }

    document.getElementById('sh-print').addEventListener('click', function () {
      if (!rounds.length) return;
      MathBank.sound.playTap();
      // 마지막 출력한 단원·차시 선택 상태 기기 저장
      if (!isWrongTab && !isHistoryTab && ss.unitIds.length > 0 && MathBank.state.saveLastSheetSelection) {
        MathBank.state.saveLastSheetSelection({
          semester: ss.semester,
          unitIds: ss.unitIds,
          lessonMap: ss.lessonMap
        });
      }
      // 발행 기록 자동 저장 (이미 저장된 발행 기록을 그대로 재인쇄하는 경우가 아닐 때)
      if ((!isHistoryTab || isHistoryReviewMode) && MathBank.state.savePrintedSheet) {
        const firstRound = rounds[0] || {};
        MathBank.state.savePrintedSheet({
          title: firstRound.title || '맞춤 수학 학습지',
          seed: firstRound.seed || ss.seed,
          unitIds: (firstRound.unitIds && firstRound.unitIds.length) ? firstRound.unitIds : ss.unitIds,
          rounds: rounds
        });
        const histTabBtn = document.getElementById('sh-tab-history');
        if (histTabBtn) {
          const cntNow = MathBank.state.getPrintedSheets().length;
          histTabBtn.textContent = '발행·채점' + (cntNow ? '(' + cntNow + ')' : '');
        }
      }
      MathBank.pdfSheet.triggerPrint(rounds, st.profile, Object.assign({}, pdfPrefs, { includeAnswers: ss.includeAnswers }));
    });

    document.getElementById('sh-play').addEventListener('click', function () {
      if (!rounds.length) return;
      MathBank.sound.playTap();
      MathBank.state.clearSession('standalone:sheet');
      A.launchTrackedStandaloneQuiz({
        sessionKey: 'standalone:sheet',
        roundSet: rounds[0],
        mode: isWrongTab ? 'wrong' : 'bank',
        returnView: isWrongTab ? 'wrong' : 'learn',
        doneLabel: isWrongTab ? '오답 노트로 ➜' : '단원 학습으로 ➜',
        onOpenPDF: function () { A.openSheetWithParentGate(); }
      });
    });
  }

  A.renderSheetBuilder = renderSheetBuilder;
})(window);
