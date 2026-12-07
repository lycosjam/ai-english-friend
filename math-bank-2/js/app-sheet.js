/* js/app-sheet.js · A4 컬러 학습지 만들기 탭 (초등 2학년 · 다중 단원/차시/난이도/변형 자유 혼합) */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const A = MathBank._app;
  const S = A.state;

  const GRADE = 2;
  const SEM1 = '2-1';
  const SEM2 = '2-2';
  const DEFAULT_UNIT = '2-2-u1';

  const SOURCE_MODES = [
    { id: 'all', label: '전체 혼합' },
    { id: 'base', label: '기존만' },
    { id: 'variant', label: '변형만' },
    { id: 'misconception', label: '🔍 오개념' },
    { id: 'split', label: '🎛️ 기본·변형 개별' }
  ];

  const EXTRA_PRESETS = [
    {
      id: 'basic_type16',
      name: '기본·유형 16',
      emoji: '🧩',
      counts: { 1: 8, 2: 8, 3: 0, 4: 0 },
      includeConcept: true
    },
    {
      id: 'balanced20',
      name: '골고루 20',
      emoji: '🔀',
      counts: { 1: 6, 2: 6, 3: 5, 4: 3 },
      includeConcept: false
    }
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

  function syncLegacyLessonState() {
    const ss = S.sheetState;
    if (!ss.lessonMap || typeof ss.lessonMap !== 'object') ss.lessonMap = {};
    if (!ss.variantCounts) ss.variantCounts = { 1: 2, 2: 2, 3: 1, 4: 1 };
    if (!ss.sourceMode) ss.sourceMode = 'all';
    if (!ss.orderMode) ss.orderMode = 'mixed';
    if (ss.balanceUnits == null) ss.balanceUnits = true;
    if (ss.showUnitBadge == null) ss.showUnitBadge = true;

    if (ss.lessonId && ss.lessonId !== 'all' && ss.lessonId !== 'custom') {
      ss.lessonMap = {};
      if (ss.unitIds.length === 1) {
        ss.lessonMap[ss.unitIds[0]] = [ss.lessonId];
      }
      ss.lessonId = 'custom';
    } else if (ss.lessonId === 'all') {
      ss.lessonMap = {};
      ss.lessonId = 'custom';
    }

    // 선택 해제된 단원의 lessonMap 키 정리
    Object.keys(ss.lessonMap).forEach(function (uid) {
      if (ss.unitIds.indexOf(uid) === -1) delete ss.lessonMap[uid];
    });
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

  function renderSheetBuilder() {
    syncLegacyLessonState();
    const st = MathBank.state.get();
    const allWrong = st.wrongNotes || [];
    const ss = S.sheetState;
    const isWrongSrc = ss.source === 'wrong';

    let rounds = [];
    let pdfPrefs = {
      includeConcept: ss.includeConcept,
      includeAnswers: ss.includeAnswers,
      explainMode: 'hard',
      showLevelBadge: true,
      showUnitBadge: ss.showUnitBadge && ss.unitIds.length > 1
    };
    let sidebarBlocksHTML = '';
    let emptyPreviewHTML = '<div class="empty-preview">난이도별 문항 수를 1개 이상 선택해 주세요.</div>';
    let toolbarTitle = '📄 A4 컬러 학습지 미리보기';

    if (isWrongSrc) {
      toolbarTitle = '📝 오답노트 유형 맞춤 학습지 미리보기';

      const allReadyUnits = MathBank.curriculum.getReadyUnits();
      const scopeChips = [{ id: 'all', label: '전체 오답 (' + allWrong.length + ')' }];

      let lessonLabel = '';
      if (ss.wrongScope && ss.wrongScope.indexOf('lesson:') === 0) {
        const lid = ss.wrongScope.slice(7);
        const lMatches = allWrong.filter(function (w) { return w.lessonId === lid; });
        if (lMatches.length > 0) {
          let foundLesson = null;
          allReadyUnits.forEach(function (u) {
            (u.lessons || []).forEach(function (l) {
              if (l.id === lid) foundLesson = l;
            });
          });
          lessonLabel = foundLesson ? foundLesson.title : '선택 차시';
          scopeChips.push({ id: ss.wrongScope, label: '📌 ' + lessonLabel + ' (' + lMatches.length + ')' });
        } else {
          ss.wrongScope = 'all';
        }
      }

      function isDrillWrong(w) {
        return !!(w && (w.drillTopicId || !w.unitId));
      }

      allReadyUnits.forEach(function (u) {
        const cnt = allWrong.filter(function (w) { return !isDrillWrong(w) && w.unitId === u.id; }).length;
        if (cnt > 0) {
          scopeChips.push({ id: u.id, label: u.emoji + ' ' + u.shortTitle + ' (' + cnt + ')' });
        }
      });

      const drillWrongCnt = allWrong.filter(isDrillWrong).length;
      if (drillWrongCnt > 0) {
        scopeChips.push({ id: 'drill', label: '⚡ 연산 드릴 (' + drillWrongCnt + ')' });
      }

      function filterByScope(scope) {
        if (scope === 'all') return allWrong.slice();
        if (scope === 'drill') return allWrong.filter(isDrillWrong);
        if (scope && scope.indexOf('lesson:') === 0) {
          const lid = scope.slice(7);
          return allWrong.filter(function (w) { return w.lessonId === lid; });
        }
        return allWrong.filter(function (w) { return !isDrillWrong(w) && w.unitId === scope; });
      }

      let filteredWrong = filterByScope(ss.wrongScope);
      if (!filteredWrong.length && allWrong.length > 0) {
        ss.wrongScope = 'all';
        filteredWrong = allWrong.slice();
      }

      let wrongTitle = '오답노트 유형 맞춤 학습지';
      if (ss.wrongScope === 'drill') {
        wrongTitle = '연산 드릴 · 오답 유형 복습지';
      } else if (ss.wrongScope.indexOf('lesson:') === 0 && lessonLabel) {
        wrongTitle = lessonLabel + ' · 오답 유형 복습지';
      } else if (ss.wrongScope !== 'all') {
        const su = MathBank.curriculum.getUnit(ss.wrongScope);
        if (su) wrongTitle = su.shortTitle + ' · 오답 유형 복습지';
      }

      pdfPrefs = {
        includeConcept: false,
        includeAnswers: ss.includeAnswers,
        explainMode: ss.wrongExplainAll ? 'all' : 'hard',
        showLevelBadge: true,
        showUnitBadge: true
      };

      if (filteredWrong.length > 0) {
        rounds = MathBank.engine.buildWrongNoteMultiRoundBatch(
          filteredWrong,
          ss.wrongCountMode,
          ss.roundsCount,
          { seed: ss.seed, title: wrongTitle }
        );
      }

      const countChoices = ['exact', 8, 10, 12, 16, 20];
      emptyPreviewHTML =
        '<div class="empty-preview empty-wrong-preview">' +
          '<div class="ec-ico">📝</div>' +
          '<h3>아직 저장된 오답이 없어요!</h3>' +
          '<p>인앱에서 문제를 풀다 틀리거나 <b>[🤷 몰라요]</b>를 누르면<br/>여기에 자동으로 모여 <b>같은 유형 · 다른 숫자 PDF</b>로 만들 수 있어요.</p>' +
          '<div style="margin-top:14px;"><button class="btn btn-primary" id="sh-go-learn">📘 단원 학습하러 가기</button></div>' +
        '</div>';

      sidebarBlocksHTML = allWrong.length > 0
        ? '<div class="cs-block">' +
            '<div class="cs-label-row">' +
              '<span class="cs-label">1. 오답 범위 고르기</span>' +
              '<span class="total-badge rose">' + filteredWrong.length + '개 유형</span>' +
            '</div>' +
            '<p class="cs-mini-note">틀렸던 문제와 <b>같은 유형 · 다른 숫자</b>로 자동 변형 출제돼요.</p>' +
            '<div class="simple-chip-wrap">' +
              scopeChips.map(function (sc) {
                return '<button class="simple-chip sm' + (ss.wrongScope === sc.id ? ' active' : '') + '" data-sh-wscope="' + A.esc(sc.id) + '">' + A.esc(sc.label) + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +

          '<div class="cs-block">' +
            '<div class="cs-label">2. 문항 수 (1회 기준)</div>' +
            '<div class="seg3">' +
              countChoices.map(function (c) {
                const active = ss.wrongCountMode === c;
                const lbl = c === 'exact' ? ('오답수(' + filteredWrong.length + ')') : (c + '문항');
                return '<button class="seg-btn' + (active ? ' active' : '') + '" data-sh-wcnt="' + c + '">' + lbl + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +

          '<div class="cs-block cs-inline-opts">' +
            '<label class="inline-sel"><span>회차</span>' +
              '<select id="sh-rounds">' +
                [1, 2, 3, 4, 5, 6, 7].map(function (n) {
                  return '<option value="' + n + '"' + (ss.roundsCount === n ? ' selected' : '') + '>' + n + '회</option>';
                }).join('') +
              '</select>' +
            '</label>' +
            '<label class="chk-inline"><input type="checkbox" id="sh-wexp"' + (ss.wrongExplainAll ? ' checked' : '') + '/> 전체해설</label>' +
            '<label class="chk-inline"><input type="checkbox" id="sh-ans"' + (ss.includeAnswers ? ' checked' : '') + '/> 정답지</label>' +
            '<button class="btn btn-soft btn-sm" id="sh-reroll">🎲 새 숫자</button>' +
          '</div>'
        : '<div class="cs-block">' +
            '<div class="cs-empty-hint">아직 저장된 오답이 없어요.<br/>단원 학습에서 틀리거나 <b>[🤷 몰라요]</b>를 누른 문제가 여기에 모여요.</div>' +
          '</div>';
    } else {
      const allReady = MathBank.curriculum.getReadyUnits() || [];
      const sem1Units = MathBank.curriculum.getReadyUnits(SEM1) || [];
      const sem2Units = MathBank.curriculum.getReadyUnits(SEM2) || [];

      if (!ss.unitIds.length && allReady.length) {
        ss.unitIds = [allReady[0].id];
      }
      ss.unitIds = getOrderedUnitIds(ss.unitIds);

      const activeLessonMap = buildActiveLessonMap(ss.unitIds, ss.lessonMap);
      const poolStats = MathBank.engine.getPoolStats({
        unitIds: ss.unitIds,
        unitLessonMap: activeLessonMap
      });

      const isSplit = ss.sourceMode === 'split';
      const totalQ = isSplit
        ? (A.sumCounts(ss.counts) + A.sumCounts(ss.variantCounts))
        : A.sumCounts(ss.counts);

      if (totalQ > 0) {
        const built = MathBank.engine.buildMultiRoundBatch({
          seed: ss.seed,
          unitIds: ss.unitIds,
          unitLessonMap: activeLessonMap,
          counts: Object.assign({}, ss.counts),
          variantCounts: Object.assign({}, ss.variantCounts),
          sourceMode: ss.sourceMode,
          orderMode: ss.orderMode,
          balanceUnits: ss.balanceUnits,
          showUnitBadge: ss.showUnitBadge && ss.unitIds.length > 1,
          layout: 'workbook',
          includeConcept: ss.includeConcept
        }, ss.roundsCount);

        const hasAnyQ = built.some(function (r) { return r.questions && r.questions.length > 0; });
        if (hasAnyQ) {
          rounds = built;
        } else {
          const modeLabel = ss.sourceMode === 'misconception' ? '오개념 집중' : '변형';
          emptyPreviewHTML =
            '<div class="empty-preview">' +
              '<div class="ec-ico">🧩</div>' +
              '<h3>선택한 범위에 ' + modeLabel + ' 문제가 아직 등록되지 않았어요.</h3>' +
              '<p><code>js/variants/</code> 폴더에 단원별 변형 파일을 추가하면 바로 출제됩니다.<br/>지금은 <b>[전체 혼합]</b> 또는 <b>[기존만]</b> 모드로 학습지를 만들 수 있어요.</p>' +
              '<div style="margin-top:12px;"><button class="btn btn-primary" id="sh-switch-all">전체 혼합으로 전환하기</button></div>' +
            '</div>';
        }
      }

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

      // 선택된 단원들의 차시 요약 & 세부 선택 패널
      let customLessonUnits = 0;
      let customLessonTotal = 0;
      ss.unitIds.forEach(function (uid) {
        const arr = ss.lessonMap[uid] || [];
        if (arr.length > 0) {
          customLessonUnits++;
          customLessonTotal += arr.length;
        }
      });
      const lessonSummaryTxt = customLessonUnits > 0
        ? ('일부 지정 (' + customLessonTotal + '차시)')
        : '선택 단원 전체 차시';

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

      const allPresets = MathBank.curriculum.PRESETS.concat(EXTRA_PRESETS);
      const presetRow = !isSplit
        ? '<div class="simple-chip-wrap">' +
            allPresets.map(function (p) {
              const active = p.counts[1] === ss.counts[1] &&
                p.counts[2] === ss.counts[2] &&
                p.counts[3] === ss.counts[3] &&
                p.counts[4] === ss.counts[4];
              return '<button class="simple-chip sm' + (active ? ' active' : '') + '" data-sh-preset="' + p.id + '">' + p.emoji + ' ' + A.esc(p.name) + '</button>';
            }).join('') +
          '</div>'
        : '';

      function poolCountFor(lvlId, modeKey) {
        const row = poolStats.byLevel[lvlId] || { total: 0, base: 0, variant: 0, misconception: 0 };
        if (modeKey === 'base') return row.base;
        if (modeKey === 'variant') return row.variant;
        if (modeKey === 'misconception') return row.misconception;
        return row.total;
      }

      function renderStepperGrid(kind, countsObj, modeKey, suffixLabel) {
        return (
          '<div class="clean-stepper-grid">' +
            MathBank.curriculum.LEVELS.map(function (lvl) {
              const v = Number(countsObj[lvl.id] || 0);
              const avail = poolCountFor(lvl.id, modeKey);
              const title = (lvl.id === 4 ? '★심화' : lvl.name) + (suffixLabel || '');
              return (
                '<div class="clean-stepper' + (avail === 0 ? ' is-empty-pool' : '') + '" style="--l-main:' + lvl.color + ';--l-soft:' + lvl.soft + ';--l-dark:' + lvl.dark + ';">' +
                  '<div class="cs-lvl-head">' +
                    '<span class="cs-lvl-name">' + title + '</span>' +
                    '<span class="cs-pool-cnt">' + avail + '종</span>' +
                  '</div>' +
                  '<div class="cs-step-btns">' +
                    '<button class="s-btn" data-s-kind="' + kind + '" data-s-lvl="' + lvl.id + '" data-s-d="-1">−</button>' +
                    '<input type="number" min="0" max="30" class="s-inp" data-s-kind="' + kind + '" data-s-inp="' + lvl.id + '" value="' + v + '"/>' +
                    '<button class="s-btn" data-s-kind="' + kind + '" data-s-lvl="' + lvl.id + '" data-s-d="1">+</button>' +
                  '</div>' +
                '</div>'
              );
            }).join('') +
          '</div>'
        );
      }

      const steppersArea = isSplit
        ? '<div class="sh-split-subhead">📘 기존 문제 (' + A.sumCounts(ss.counts) + '문항)</div>' +
          renderStepperGrid('base', ss.counts, 'base', '') +
          '<div class="sh-split-subhead is-var">✨ 변형·오개념 문제 (' + A.sumCounts(ss.variantCounts) + '문항)</div>' +
          renderStepperGrid('var', ss.variantCounts, 'variant', '변형')
        : renderStepperGrid('base', ss.counts, ss.sourceMode, ss.sourceMode === 'variant' ? '변형' : '');

      sidebarBlocksHTML =
        '<div class="cs-block">' +
          '<div class="cs-label-row">' +
            '<span class="cs-label">1. 학기 · 단원 · 차시 고르기</span>' +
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
        '</div>' +

        '<div class="cs-block">' +
          '<div class="cs-label-row">' +
            '<span class="cs-label">2. 출제 유형 · 난이도별 문항 수</span>' +
            '<span class="total-badge' + (totalQ === 0 ? ' zero' : '') + '">총 ' + totalQ + '문항</span>' +
          '</div>' +
          '<div class="simple-chip-wrap">' +
            SOURCE_MODES.map(function (m) {
              return '<button class="simple-chip sm' + (ss.sourceMode === m.id ? ' active' : '') + '" data-sh-smode="' + m.id + '">' + m.label + '</button>';
            }).join('') +
          '</div>' +
          '<div class="sh-pool-bar">보유 풀: 기존 <b>' + poolStats.baseTotal + '</b>종 · 변형 <b>' + poolStats.variantTotal + '</b>종 · 오개념 <b>' + poolStats.miscTotal + '</b>종</div>' +
          presetRow +
          steppersArea +
        '</div>' +

        '<div class="cs-block">' +
          '<div class="cs-label">3. 문제 배열 · 인쇄 옵션</div>' +
          '<div class="seg3">' +
            '<button class="seg-btn' + (ss.orderMode === 'level' ? ' active' : '') + '" data-sh-order="level">📊 난이도 순</button>' +
            '<button class="seg-btn' + (ss.orderMode === 'mixed' ? ' active' : '') + '" data-sh-order="mixed">🔀 완전 섞기</button>' +
            '<button class="seg-btn' + (ss.orderMode === 'unit' ? ' active' : '') + '" data-sh-order="unit">📚 단원 순</button>' +
          '</div>' +
          '<div class="cs-inline-opts">' +
            '<label class="inline-sel"><span>회차</span>' +
              '<select id="sh-rounds">' +
                [1, 2, 3, 4, 5, 6, 7].map(function (n) {
                  return '<option value="' + n + '"' + (ss.roundsCount === n ? ' selected' : '') + '>' + n + '회</option>';
                }).join('') +
              '</select>' +
            '</label>' +
            '<label class="chk-inline" title="여러 단원을 고르면 단원별로 고르게 뽑아요"><input type="checkbox" id="sh-balance"' + (ss.balanceUnits ? ' checked' : '') + '/> 단원균등</label>' +
            '<label class="chk-inline" title="다단원 혼합 시 문항마다 출처 단원 뱃지를 표시해요"><input type="checkbox" id="sh-ubadge"' + (ss.showUnitBadge ? ' checked' : '') + '/> 단원표시</label>' +
            '<label class="chk-inline"><input type="checkbox" id="sh-concept"' + (ss.includeConcept ? ' checked' : '') + '/> 개념박스</label>' +
            '<label class="chk-inline"><input type="checkbox" id="sh-ans"' + (ss.includeAnswers ? ' checked' : '') + '/> 정답지</label>' +
            '<button class="btn btn-soft btn-sm" id="sh-reroll">🎲 새 조합</button>' +
          '</div>' +
        '</div>';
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
              '<h1>🖨️ 학습지 만들기</h1>' +
              '<p>전 학기 단원·차시·난이도·변형 문제를 자유롭게 섞어 A4 PDF로 제작해요.</p>' +
            '</div>' +

            '<div class="seg2 sh-src-tabs">' +
              '<button class="seg-btn' + (!isWrongSrc ? ' active' : '') + '" data-sh-src="curriculum">📘 단원별 혼합</button>' +
              '<button class="seg-btn' + (isWrongSrc ? ' active is-rose' : '') + '" data-sh-src="wrong">📝 오답노트 유형' + (allWrong.length ? ' (' + allWrong.length + ')' : '') + '</button>' +
            '</div>' +

            sidebarBlocksHTML +

            '<div class="cs-cta">' +
              '<button class="btn btn-primary btn-lg btn-block" id="sh-print" ' + (!rounds.length ? 'disabled' : '') + '>🖨️ A4 컬러 PDF 저장 (' + totalSheets + '쪽)</button>' +
              '<button class="btn btn-success btn-lg btn-block" id="sh-play" ' + (!rounds.length ? 'disabled' : '') + '>📱 인앱에서 바로 풀기</button>' +
            '</div>' +
          '</aside>' +

          '<section class="studio-preview-pane">' +
            '<div class="preview-toolbar">' +
              '<span><b>' + toolbarTitle + '</b> · 총 ' + totalSheets + '쪽</span>' +
              '<div class="ptb-right">' +
                (rounds.length && A.renderPreviewZoomToggle ? A.renderPreviewZoomToggle() : '') +
                (rounds.length ? '<button class="btn btn-gold btn-sm" id="sh-parent-ans">👩‍👧 부모 확인용 정답표</button>' : '') +
                '<span class="ptb-tip">인쇄 시 [PDF로 저장] · [배경 그래픽 켜기]</span>' +
              '</div>' +
            '</div>' +
            '<div class="preview-paper-stream" id="preview-stream">' + previewHTML + '</div>' +
          '</section>' +
        '</div>' +
      '</div>';

    A.bindTopNav();
    if (A.bindPreviewZoom) A.bindPreviewZoom();

    A.appRoot.querySelectorAll('[data-sh-src]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextSrc = btn.getAttribute('data-sh-src');
        if (nextSrc === ss.source) return;
        MathBank.sound.playTap();
        ss.source = nextSrc;
        ss.seed = MathBank.prng.makeCode(nextSrc === 'wrong' ? 'REV' : 'WB');
        renderSheetBuilder();
      });
    });

    const switchAllBtn = document.getElementById('sh-switch-all');
    if (switchAllBtn) {
      switchAllBtn.addEventListener('click', function () {
        MathBank.sound.playTap();
        ss.sourceMode = 'all';
        renderSheetBuilder();
      });
    }

    const goLearnBtn = document.getElementById('sh-go-learn');
    if (goLearnBtn) {
      goLearnBtn.addEventListener('click', function () {
        MathBank.sound.playTap();
        S.currentView = 'learn';
        A.render();
      });
    }

    A.appRoot.querySelectorAll('[data-sh-wscope]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        ss.wrongScope = btn.getAttribute('data-sh-wscope') || 'all';
        ss.seed = MathBank.prng.makeCode('REV');
        renderSheetBuilder();
      });
    });

    A.appRoot.querySelectorAll('[data-sh-wcnt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        const raw = btn.getAttribute('data-sh-wcnt');
        ss.wrongCountMode = raw === 'exact' ? 'exact' : (Number(raw) || 8);
        renderSheetBuilder();
      });
    });

    const wExpChk = document.getElementById('sh-wexp');
    if (wExpChk) {
      wExpChk.addEventListener('change', function (e) {
        ss.wrongExplainAll = e.target.checked;
        renderSheetBuilder();
      });
    }

    /* 학기 보기 전환: 기존 unitIds 누적 유지! */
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
        const targetList = ss.semester === 'all'
          ? MathBank.curriculum.getReadyUnits()
          : MathBank.curriculum.getReadyUnits(ss.semester);
        targetList.forEach(function (u) {
          if (ss.unitIds.indexOf(u.id) === -1) ss.unitIds.push(u.id);
        });
        ss.unitIds = getOrderedUnitIds(ss.unitIds);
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
        renderSheetBuilder();
      });
    }

    const selResetBtn = document.getElementById('sh-sel-reset');
    if (selResetBtn) {
      selResetBtn.addEventListener('click', function () {
        MathBank.sound.playTap();
        const list = ss.semester === 'all'
          ? MathBank.curriculum.getReadyUnits()
          : MathBank.curriculum.getReadyUnits(ss.semester);
        ss.unitIds = list.length ? [list[0].id] : [DEFAULT_UNIT];
        ss.lessonMap = {};
        renderSheetBuilder();
      });
    }

    A.appRoot.querySelectorAll('[data-sh-unit]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        const uid = btn.getAttribute('data-sh-unit');
        const idx = ss.unitIds.indexOf(uid);
        if (idx >= 0) {
          if (ss.unitIds.length > 1) {
            ss.unitIds.splice(idx, 1);
            delete ss.lessonMap[uid];
          }
        } else {
          ss.unitIds.push(uid);
        }
        ss.unitIds = getOrderedUnitIds(ss.unitIds);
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
        const uid = btn.getAttribute('data-sh-lall');
        delete ss.lessonMap[uid];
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
        if (i >= 0) arr.splice(i, 1);
        else arr.push(lid);
        if (arr.length) ss.lessonMap[uid] = arr;
        else delete ss.lessonMap[uid];
        renderSheetBuilder();
      });
    });

    A.appRoot.querySelectorAll('[data-sh-smode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const next = btn.getAttribute('data-sh-smode');
        if (next === ss.sourceMode) return;
        MathBank.sound.playTap();
        ss.sourceMode = next;
        renderSheetBuilder();
      });
    });

    A.appRoot.querySelectorAll('[data-sh-order]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const next = btn.getAttribute('data-sh-order');
        if (next === ss.orderMode) return;
        MathBank.sound.playTap();
        ss.orderMode = next;
        renderSheetBuilder();
      });
    });

    A.appRoot.querySelectorAll('[data-sh-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        const pid = btn.getAttribute('data-sh-preset');
        const allP = MathBank.curriculum.PRESETS.concat(EXTRA_PRESETS);
        const p = allP.find(function (x) { return x.id === pid; });
        if (p) {
          ss.counts = Object.assign({}, p.counts);
          ss.includeConcept = p.includeConcept;
          renderSheetBuilder();
        }
      });
    });

    A.appRoot.querySelectorAll('[data-s-lvl]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playPop();
        const kind = btn.getAttribute('data-s-kind');
        const lvl = Number(btn.getAttribute('data-s-lvl'));
        const d = Number(btn.getAttribute('data-s-d'));
        const targetObj = kind === 'var' ? ss.variantCounts : ss.counts;
        targetObj[lvl] = Math.max(0, Math.min(30, (Number(targetObj[lvl]) || 0) + d));
        renderSheetBuilder();
      });
    });

    A.appRoot.querySelectorAll('[data-s-inp]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        const kind = inp.getAttribute('data-s-kind');
        const lvl = Number(inp.getAttribute('data-s-inp'));
        const targetObj = kind === 'var' ? ss.variantCounts : ss.counts;
        targetObj[lvl] = Math.max(0, Math.min(30, Math.floor(Number(inp.value) || 0)));
        renderSheetBuilder();
      });
    });

    const roundsSel = document.getElementById('sh-rounds');
    if (roundsSel) {
      roundsSel.addEventListener('change', function (e) {
        ss.roundsCount = Number(e.target.value) || 1;
        renderSheetBuilder();
      });
    }
    const balChk = document.getElementById('sh-balance');
    if (balChk) {
      balChk.addEventListener('change', function (e) {
        ss.balanceUnits = e.target.checked;
        renderSheetBuilder();
      });
    }
    const uBadgeChk = document.getElementById('sh-ubadge');
    if (uBadgeChk) {
      uBadgeChk.addEventListener('change', function (e) {
        ss.showUnitBadge = e.target.checked;
        renderSheetBuilder();
      });
    }
    const conceptChk = document.getElementById('sh-concept');
    if (conceptChk) {
      conceptChk.addEventListener('change', function (e) {
        ss.includeConcept = e.target.checked;
        renderSheetBuilder();
      });
    }
    const ansChk = document.getElementById('sh-ans');
    if (ansChk) {
      ansChk.addEventListener('change', function (e) {
        ss.includeAnswers = e.target.checked;
        renderSheetBuilder();
      });
    }
    const rerollBtn = document.getElementById('sh-reroll');
    if (rerollBtn) {
      rerollBtn.addEventListener('click', function () {
        MathBank.sound.playPop();
        ss.seed = MathBank.prng.makeCode(isWrongSrc ? 'REV' : 'WB');
        renderSheetBuilder();
      });
    }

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
      MathBank.pdfSheet.triggerPrint(rounds, st.profile, pdfPrefs);
    });

    document.getElementById('sh-play').addEventListener('click', function () {
      if (!rounds.length) return;
      MathBank.sound.playTap();
      MathBank.state.clearSession('standalone:sheet');
      A.launchTrackedStandaloneQuiz({
        sessionKey: 'standalone:sheet',
        roundSet: rounds[0],
        mode: isWrongSrc ? 'wrong' : 'bank',
        returnView: isWrongSrc ? 'wrong' : 'learn',
        doneLabel: isWrongSrc ? '오답 노트로 ➜' : '단원 학습으로 ➜',
        onOpenPDF: function () { A.openSheetWithParentGate(); }
      });
    });
  }

  A.renderSheetBuilder = renderSheetBuilder;
})(window);
