/* =========================================================
   js/pdf-sheet.js · 시중 문제집급 A4 컬러 일일학습지 PDF 조판 엔진
   - 표준 문제집형 / 자유 커스텀형 / 심화 20문항형 / 순수·원리 연산 드릴형 모두 지원
   - 문항 높이(printWeight) & 폭(half/full) 기반 동적 A4 자동 페이지네이션
   - 단원 컬러 리본 헤더 + 개념 요약 박스 + 벡터 SVG + 하늘색 □ 답안 칸
   - 마지막 장: 빠른 채점 정답표(다회차 매트릭스 지원) + 엄마표 단계별 해설지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

  const CIRCLED_NUMS = ['①', '②', '③', '④', '⑤'];

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function formatToday() {
    const d = new Date();
    return d.getFullYear() + '. ' + String(d.getMonth() + 1).padStart(2, '0') + '. ' + String(d.getDate()).padStart(2, '0') + '.';
  }

  function resolveRoundGrade(roundSet, profile) {
    if (roundSet && roundSet.grade) return Number(roundSet.grade);
    if (roundSet && roundSet.unitIds && roundSet.unitIds.length && MathBank.curriculum && MathBank.curriculum.getGradeFromUnitId) {
      const g = MathBank.curriculum.getGradeFromUnitId(roundSet.unitIds[0]);
      if (g) return g;
    }
    if (profile && profile.grade) return Number(profile.grade);
    return 1;
  }

  function getPrimaryTheme(roundSet) {
    if (roundSet && roundSet.theme) return roundSet.theme;
    const uid = (roundSet && roundSet.unitIds && roundSet.unitIds[0]) || (MathBank.curriculum && MathBank.curriculum.getDefaultUnitId ? MathBank.curriculum.getDefaultUnitId(roundSet && roundSet.grade) : '1-1-u1');
    const u = MathBank.curriculum ? MathBank.curriculum.getUnit(uid) : null;
    return (u && u.theme) || { main: '#2563EB', dark: '#1D4ED8', soft: '#EFF6FF', border: '#93C5FD', light: '#DBEAFE' };
  }

  function buildConceptCardHTML(roundSet, theme) {
    if (!roundSet.includeConcept || !roundSet.unitIds || roundSet.unitIds.length !== 1) return '';
    const unit = MathBank.curriculum.getUnit(roundSet.unitIds[0]);
    if (!unit) return '';

    if (roundSet.lessonIds && roundSet.lessonIds.length === 1) {
      const lesson = MathBank.curriculum.getLesson(unit.id, roundSet.lessonIds[0]);
      if (lesson && lesson.concept) {
        return (
          '<div class="p-concept-box" style="--t-main:' + theme.main + ';--t-soft:' + theme.soft + ';--t-dark:' + theme.dark + ';--t-border:' + theme.border + ';">' +
            '<div class="p-concept-left">' +
              '<div class="p-concept-tag">💡 오늘의 핵심 개념 · ' + esc(lesson.title) + '</div>' +
              '<ul class="p-concept-list">' +
                lesson.concept.bullets.map(function (b) { return '<li>' + b + '</li>'; }).join('') +
              '</ul>' +
            '</div>' +
            '<div class="p-concept-ex">' +
              '<div class="p-ex-badge">예시 따라보기</div>' +
              '<div class="p-ex-q">' + lesson.concept.exampleQ + '</div>' +
              '<div class="p-ex-step">➜ ' + lesson.concept.exampleSteps.join(' ') + '</div>' +
              '<div class="p-ex-ans">답: <b>' + esc(lesson.concept.exampleA) + '</b></div>' +
            '</div>' +
          '</div>'
        );
      }
    }

    if (unit.unitConcept) {
      const uc = unit.unitConcept;
      return (
        '<div class="p-concept-box" style="--t-main:' + theme.main + ';--t-soft:' + theme.soft + ';--t-dark:' + theme.dark + ';--t-border:' + theme.border + ';">' +
          '<div class="p-concept-left">' +
            '<div class="p-concept-tag">💡 ' + esc(uc.title) + '</div>' +
            '<ul class="p-concept-list">' +
              uc.points.map(function (p) { return '<li>' + p + '</li>'; }).join('') +
            '</ul>' +
          '</div>' +
          '<div class="p-concept-ex">' +
            '<div class="p-ex-badge">대표 예시</div>' +
            '<div class="p-ex-q">' + uc.example.q + '</div>' +
            '<div class="p-ex-step">➜ ' + uc.example.step + '</div>' +
            '<div class="p-ex-ans">답: <b>' + esc(uc.example.a) + '</b></div>' +
          '</div>' +
        '</div>'
      );
    }
    return '';
  }

  function getUnitRibbonLabel(roundSet) {
    if (roundSet && roundSet.ribbonLabel) return roundSet.ribbonLabel;
    if (roundSet && roundSet.isPureDrill) return '초등 순수 연산 드릴';
    if (roundSet && roundSet.unitIds && roundSet.unitIds.length === 1) {
      const u = MathBank.curriculum.getUnit(roundSet.unitIds[0]);
      if (u) return u.semesterLabel + ' · ' + u.shortTitle;
    }
    if (roundSet && roundSet.unitIds && roundSet.unitIds.length > 1) {
      const sems = {};
      roundSet.unitIds.forEach(function (uid) {
        const u = MathBank.curriculum.getUnit(uid);
        if (u) sems[u.semester] = u.semesterLabel;
      });
      const keys = Object.keys(sems);
      if (keys.length === 1) return sems[keys[0]] + ' 누적 종합';
      const g = resolveRoundGrade(roundSet);
      if (keys.length > 1) return '초등 ' + g + '학년 1·2학기 누적 종합';
    }
    return '초등 ' + resolveRoundGrade(roundSet) + '학년 통합 학습지';
  }

  function buildHeaderHTML(roundSet, profile, theme, totalRounds) {
    const unitLabel = getUnitRibbonLabel(roundSet);
    const roundBadge = totalRounds > 1 ? (roundSet.roundNo + '회차 / 총 ' + totalRounds + '회') : (roundSet.roundNo + '회차');
    const scorePer = roundSet.questions.length ? Math.round((100 / roundSet.questions.length) * 10) / 10 : 5;
    const guideNote = roundSet.isPrincipleDrill
      ? '그림 속 빈칸을 채우며 여러 가지 방법으로 계산해 보세요.'
      : (roundSet.isPureDrill ? '빠르고 정확하게 계산해 보세요.' : '천천히 읽고 식과 답을 써 보세요.');

    return (
      '<header class="p-header" style="--t-main:' + theme.main + ';--t-dark:' + theme.dark + ';--t-soft:' + theme.soft + ';--t-border:' + theme.border + ';">' +
        '<div class="p-header-top">' +
          '<div class="p-title-area">' +
            '<div class="p-ribbon-row">' +
              '<span class="p-unit-ribbon">' + esc(unitLabel) + '</span>' +
              '<span class="p-round-pill">' + esc(roundBadge) + '</span>' +
              '<span class="p-mix-pill">' + esc(roundSet.subtitle) + '</span>' +
            '</div>' +
            '<h1 class="p-title">' + esc(roundSet.title) + '</h1>' +
          '</div>' +
          '<div class="p-score-box">' +
            '<div class="p-score-lbl">점수</div>' +
            '<div class="p-score-val"><span></span> / 100</div>' +
          '</div>' +
        '</div>' +
        '<div class="p-meta-bar">' +
          '<span><b>소속:</b> ' + esc((profile && profile.school) || ('초등 ' + resolveRoundGrade(roundSet, profile) + '학년')) + '</span>' +
          '<span><b>이름:</b> ' + esc(profile.name || '________') + '</span>' +
          '<span><b>날짜:</b> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;.&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;.&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;.</span>' +
          '<span class="p-guide-note">※ 문항당 약 ' + scorePer + '점 · ' + guideNote + '</span>' +
        '</div>' +
      '</header>'
    );
  }

  function renderQuestionCard(q, opts) {
    const lvl = MathBank.curriculum.getLevel(q.level);
    let visualHTML = '';
    if (q.isPrincipleDrill && q.compareMode && q.primaryView && q.secondaryView) {
      visualHTML =
        '<div class="pq-visual pq-principle-vis">' +
          '<div class="pq-pdrill-expr">' + esc(q.expr || '') + '</div>' +
          '<div class="pdrill-compare-pair">' +
            '<div class="pdrill-compare-col"><span class="pdrill-compare-lbl">방법 1 · ' + esc(q.primaryView.stratLabel) + '</span>' + MathBank.visuals.render(q.primaryView.visual) + '</div>' +
            '<div class="pdrill-compare-col"><span class="pdrill-compare-lbl">방법 2 · ' + esc(q.secondaryView.stratLabel) + '</span>' + MathBank.visuals.render(q.secondaryView.visual) + '</div>' +
          '</div>' +
        '</div>';
    } else if (q.isPrincipleDrill && q.primaryView && q.primaryView.visual) {
      visualHTML = '<div class="pq-visual pq-principle-vis"><div class="pq-pdrill-expr">' + esc(q.expr || '') + '</div>' + MathBank.visuals.render(q.primaryView.visual) + '</div>';
    } else if (q.drillHTML && (q.isPureDrill || q.kind === 'calc')) {
      visualHTML = '<div class="pq-drill-inline">' + q.drillHTML + '</div>';
    } else if (q.visual) {
      visualHTML = '<div class="pq-visual">' + MathBank.visuals.render(q.visual) + '</div>';
    }

    let answerArea = '';
    if ((q.isPureDrill || q.kind === 'calc') && q.drillHTML) {
      answerArea = '';
    } else if (q.isPrincipleDrill && q.primaryView) {
      answerArea = '';
    } else if (q.inputType === 'choice') {
      answerArea =
        '<div class="pq-choices">' +
          (q.choices || []).map(function (c, i) {
            return '<span class="pq-choice-item"><b>' + CIRCLED_NUMS[i] + '</b> ' + c + '</span>';
          }).join('') +
        '</div>';
    } else if (q.inputType === 'compare') {
      answerArea = '<div class="pq-cmp-note">※ 위 ○ 안에 &gt;, =, &lt; 를 알맞게 써넣으세요.</div>';
    } else if (q.needsFormulaLine || q.level >= 3) {
      answerArea =
        '<div class="pq-workbox">' +
          '<div class="pq-work-lbl">풀이</div>' +
        '</div>' +
        '<div class="pq-ans-line">' +
          '<span class="pq-eq-lbl">식:</span><span class="pq-eq-blank"></span>' +
          '<span class="pq-ans-lbl">답:</span><span class="p-ans-box"></span>' +
          (q.answerUnit ? '<span class="pq-ans-unit">' + esc(q.answerUnit) + '</span>' : '') +
        '</div>';
    } else {
      answerArea =
        '<div class="pq-ans-line simple">' +
          '<span class="pq-ans-lbl">답:</span><span class="p-ans-box"></span>' +
          (q.answerUnit ? '<span class="pq-ans-unit">' + esc(q.answerUnit) + '</span>' : '') +
        '</div>';
    }

    const baseLbl = q.level === 4 ? '★심화' : lvl.name;
    const lvlLabel = q.variant ? (baseLbl + '변형') : baseLbl;
    const lvlTag = opts.showLevelBadge
      ? '<span class="pq-lvl' + (q.variant ? ' is-var' : '') + '" style="background:' + lvl.soft + ';color:' + lvl.dark + ';border-color:' + lvl.color + ';">' + lvlLabel + '</span>'
      : '';
    const miscTag = (opts.showLevelBadge && q.misconception)
      ? '<span class="pq-misc">오개념</span>'
      : '';
    const unitObj = (opts.showUnitBadge && q.unitId) ? MathBank.curriculum.getUnit(q.unitId) : null;
    const unitTag = unitObj
      ? '<span class="pq-unit-tag">' + esc(unitObj.semester + ' ' + unitObj.num + '단원') + '</span>'
      : (q.isPrincipleDrill && q.stratLabel ? '<span class="pq-unit-tag">' + esc(q.stratLabel) + '</span>' : '');
    const patLabel = q.patternGroupLabel || '';
    const patTag = (opts.showLevelBadge && patLabel && patLabel !== '개념' && patLabel !== '유형')
      ? '<span class="pq-pat-tag">' + esc(patLabel) + '</span>'
      : '';
    const revTag = q._reviewTag
      ? '<span class="pq-rev-tag">' + esc(q._reviewTag) + '</span>'
      : '';
    const metaTags = revTag + lvlTag + miscTag + patTag + unitTag;
    const numDisp = String(q.num).padStart(2, '0');
    const slotIdx = (q._slotIdx != null) ? q._slotIdx : (Number(q.num || 1) - 1);
    const isLocked = !!q._slotLocked;
    const isGrading = !!opts.gradingMode;
    const slotToolsHTML = (!isGrading && opts.enableSlotTools)
      ? '<div class="pq-slot-tools" data-slot-tools="' + slotIdx + '">' +
          '<button type="button" class="pq-st-btn' + (isLocked ? ' is-locked' : '') + '" data-slot-act="lock" data-slot-idx="' + slotIdx + '" title="' + (isLocked ? '고정 해제' : '이 문항 고정') + '">' + (isLocked ? '🔒' : '🔓') + '</button>' +
          '<button type="button" class="pq-st-btn" data-slot-act="num" data-slot-idx="' + slotIdx + '" title="같은 유형 · 새 숫자로 변경">🔄</button>' +
          '<button type="button" class="pq-st-btn" data-slot-act="type" data-slot-idx="' + slotIdx + '" title="다른 유형 문제로 교체">🔀</button>' +
          '<button type="button" class="pq-st-btn" data-slot-act="up" data-slot-idx="' + slotIdx + '" title="위로 이동">↑</button>' +
          '<button type="button" class="pq-st-btn" data-slot-act="down" data-slot-idx="' + slotIdx + '" title="아래로 이동">↓</button>' +
          '<button type="button" class="pq-st-btn is-del" data-slot-act="del" data-slot-idx="' + slotIdx + '" title="문항 삭제">✕</button>' +
        '</div>'
      : '';

    const rIdx = Number(opts.roundIdx || 0);
    const qIdx = (q._qIdx != null) ? q._qIdx : (Number(q.num || 1) - 1);
    const gradeSlotKey = 'r' + rIdx + '_q' + qIdx;
    const gradeMark = isGrading && opts.gradingMarks ? (opts.gradingMarks[gradeSlotKey] || '') : '';
    const gradeCls = isGrading
      ? (' pq-grade-card' + (gradeMark === 'wrong' ? ' is-grade-wrong' : gradeMark === 'unsure' ? ' is-grade-unsure' : ''))
      : '';
    const gradeAttr = isGrading ? (' data-slot-key="' + gradeSlotKey + '"') : '';
    const gradeBadgeHTML = isGrading
      ? '<span class="pq-grade-badge">' + (gradeMark === 'wrong' ? '✕ 틀림' : gradeMark === 'unsure' ? '△ 아리송' : '') + '</span>'
      : '';
    const ansText = q.answerDisplay != null && q.answerDisplay !== ''
      ? String(q.answerDisplay)
      : (String(q.answer != null ? q.answer : '') + (q.answerUnit ? (' ' + q.answerUnit) : ''));
    const gradeAnsHTML = (isGrading && opts.gradingShowAnswers)
      ? '<span class="pq-grade-ans">정답 ' + esc(ansText) + '</span>'
      : '';

    return (
      '<article class="pq-card' + (q.layoutWidth === 'full' ? ' span-full' : '') + (q.level === 4 ? ' is-adv' : '') + (isLocked ? ' is-slot-locked' : '') + gradeCls + '"' + gradeAttr + '>' +
        slotToolsHTML +
        gradeBadgeHTML +
        gradeAnsHTML +
        '<div class="pq-head">' +
          '<span class="pq-num">' + numDisp + '</span>' +
          '<div class="pq-head-body">' +
            (metaTags ? '<div class="pq-meta-row">' + metaTags + '</div>' : '') +
            '<div class="pq-prompt">' + q.prompt + '</div>' +
          '</div>' +
        '</div>' +
        visualHTML +
        answerArea +
      '</article>'
    );
  }

  function buildWorkbookRows(questions) {
    const rows = [];
    let pendingHalf = null;
    (questions || []).forEach(function (q) {
      if (q.layoutWidth === 'full') {
        if (pendingHalf) {
          rows.push({ items: [pendingHalf], full: false });
          pendingHalf = null;
        }
        rows.push({ items: [q], full: true });
      } else {
        if (!pendingHalf) {
          pendingHalf = q;
        } else {
          rows.push({ items: [pendingHalf, q], full: false });
          pendingHalf = null;
        }
      }
    });
    if (pendingHalf) rows.push({ items: [pendingHalf], full: false });
    return rows;
  }

  function renderRowHTML(r, prefs) {
    if (r.full) {
      return '<div class="p-row full">' + renderQuestionCard(r.items[0], prefs) + '</div>';
    }
    return (
      '<div class="p-row two-col">' +
        renderQuestionCard(r.items[0], prefs) +
        (r.items[1] ? renderQuestionCard(r.items[1], prefs) : '<div class="pq-card empty-slot"></div>') +
      '</div>'
    );
  }

  function paginateWorkbookRowsDOM(rows, headerHTML, conceptHTML, subheadHTML, footerHTML, prefs, theme) {
    const hasDOM = typeof document !== 'undefined' && document.body;
    if (!hasDOM) {
      const pages = [];
      for (let i = 0; i < rows.length; i += 3) {
        pages.push({ rows: rows.slice(i, i + 3), usedPx: 700, budgetPx: 900 });
      }
      return pages;
    }

    const sandbox = document.createElement('div');
    sandbox.className = 'a4-measure-sandbox';
    sandbox.innerHTML =
      '<div class="a4-sheet workbook-sheet" style="--t-main:' + theme.main + ';--t-dark:' + theme.dark + ';--t-soft:' + theme.soft + ';--t-border:' + theme.border + ';height:297mm;">' +
        '<div id="ms-p1-top">' + headerHTML + conceptHTML + '</div>' +
        '<div id="ms-sub-top">' + subheadHTML + '</div>' +
        '<div id="ms-foot">' + footerHTML + '</div>' +
      '</div>';
    document.body.appendChild(sandbox);

    const sheetEl = sandbox.firstElementChild;
    const cs = global.getComputedStyle(sheetEl);
    const sheetInnerH = sheetEl.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    const p1TopH = sandbox.querySelector('#ms-p1-top').getBoundingClientRect().height;
    const subTopH = sandbox.querySelector('#ms-sub-top').getBoundingClientRect().height;
    const footH = sandbox.querySelector('#ms-foot').getBoundingClientRect().height + 12;

    const rowBox = document.createElement('div');
    rowBox.className = 'p-questions-body';
    rowBox.style.flex = 'none';
    sheetEl.innerHTML = '';
    sheetEl.style.height = 'auto';
    sheetEl.appendChild(rowBox);

    const rowGapPx = 11.4;
    const rowHeights = rows.map(function (r) {
      rowBox.innerHTML = renderRowHTML(r, prefs);
      return Math.ceil(rowBox.firstElementChild.getBoundingClientRect().height);
    });

    sandbox.remove();

    const safetyPx = 8;
    const budgetPage1 = Math.max(200, sheetInnerH - p1TopH - footH - safetyPx);
    const budgetPageN = Math.max(300, sheetInnerH - subTopH - footH - safetyPx);

    const pages = [];
    let cur = [];
    let used = 0;
    let budget = budgetPage1;

    rows.forEach(function (row, idx) {
      const rh = rowHeights[idx];
      const addH = cur.length > 0 ? (rowGapPx + rh) : rh;
      if (cur.length > 0 && used + addH > budget) {
        pages.push({ rows: cur, usedPx: used, budgetPx: budget });
        cur = [row];
        used = rh;
        budget = budgetPageN;
      } else {
        cur.push(row);
        used += addH;
      }
    });
    if (cur.length > 0) pages.push({ rows: cur, usedPx: used, budgetPx: budget });
    return pages;
  }

  function renderDrillPages(roundSet, profile, theme, totalRounds) {
    const qs = roundSet.questions || [];
    const perPage = 20;
    const chunks = [];
    for (let i = 0; i < qs.length; i += perPage) chunks.push(qs.slice(i, i + perPage));

    return chunks.map(function (chunk, pIdx) {
      const rowsCount = Math.max(4, Math.ceil(chunk.length / 2));
      const spaciousCls = rowsCount <= 6 ? ' spacious' : '';
      return (
        '<section class="a4-sheet drill-sheet" style="--t-main:' + theme.main + ';--t-dark:' + theme.dark + ';--t-soft:' + theme.soft + ';--t-border:' + (theme.border || '#CBD5E1') + ';">' +
          (pIdx === 0 ? buildHeaderHTML(roundSet, profile, theme, totalRounds) : '<div class="p-subhead"><span>' + esc(roundSet.title) + ' (' + roundSet.roundNo + '회차 계속)</span><span>코드: ' + esc(roundSet.seed) + '</span></div>') +
          '<div class="drill-grid' + spaciousCls + '" style="grid-template-rows:repeat(' + rowsCount + ', minmax(0, 1fr));">' +
            chunk.map(function (q) {
              const isVert = q.drillStyle === 'vert';
              return (
                '<div class="drill-cell' + (isVert ? ' is-vert' : '') + '">' +
                  '<span class="pq-num sm">' + String(q.num).padStart(2, '0') + '</span>' +
                  '<div class="drill-body">' + (q.drillHTML || '') + '</div>' +
                '</div>'
              );
            }).join('') +
          '</div>' +
          '<footer class="p-footer">' +
            '<span>' + esc(roundSet.ribbonLabel || '초등 순수 연산 드릴') + ' · 코드 ' + esc(roundSet.seed) + '</span>' +
            '<span>- ' + roundSet.roundNo + '회차 -</span>' +
            '<span>' + esc(roundSet.title) + '</span>' +
          '</footer>' +
        '</section>'
      );
    }).join('');
  }

  /* ---------- 원리·전략 연산 드릴 A4 렌더러 (1·2·3학년 공용 · 학습지 위 채점 지원) ---------- */
  function renderPrincipleDrillPages(roundSet, profile, theme, totalRounds, prefs, roundIdx) {
    prefs = prefs || {};
    const qs = (roundSet.questions || []).map(function (q, idx) {
      return Object.assign({}, q, { _qIdx: idx });
    });
    const isCmp = !!roundSet.compareMode;
    const isGrading = !!prefs.gradingMode;
    const showSlotTools = !isGrading && !!prefs.enableSlotTools && Number(roundSet.roundNo || 1) === 1;
    const rIdx = Number(roundIdx || 0);
    const perPage = isCmp ? 3 : 6;
    const chunks = [];
    for (let i = 0; i < qs.length; i += perPage) chunks.push(qs.slice(i, i + perPage));

    function renderExBox(ex) {
      if (!ex) return '';
      if (ex.compareMode && ex.secondaryView) {
        return (
          '<div class="pdrill-example-box">' +
            '<div class="pdrill-ex-head"><span class="pdrill-ex-badge">💡 예시 따라하기</span><span>' + esc(ex.expr) + ' = ' + esc(ex.answer) + ' (두 가지 방법 비교)</span></div>' +
            '<div class="pdrill-compare-pair">' +
              '<div class="pdrill-compare-col"><span class="pdrill-compare-lbl">방법 1 · ' + esc(ex.primaryView.stratLabel) + '</span>' + MathBank.visuals.render(ex.primaryView.visual) + '</div>' +
              '<div class="pdrill-compare-col"><span class="pdrill-compare-lbl">방법 2 · ' + esc(ex.secondaryView.stratLabel) + '</span>' + MathBank.visuals.render(ex.secondaryView.visual) + '</div>' +
            '</div>' +
          '</div>'
        );
      }
      return (
        '<div class="pdrill-example-box">' +
          '<div class="pdrill-ex-head"><span class="pdrill-ex-badge">💡 예시 따라하기</span><span>' + esc(ex.stratLabel) + '</span></div>' +
          '<div class="pdrill-ex-body">' +
            '<div class="pdrill-ex-expr">' + esc(ex.expr) + ' = ' + esc(ex.answer) + '</div>' +
            MathBank.visuals.render(ex.primaryView.visual) +
          '</div>' +
        '</div>'
      );
    }

    return chunks.map(function (chunk, pIdx) {
      return (
        '<section class="a4-sheet pdrill-sheet" style="--t-main:' + theme.main + ';--t-dark:' + theme.dark + ';--t-soft:' + theme.soft + ';--t-border:' + (theme.border || '#CBD5E1') + ';">' +
          (pIdx === 0
            ? buildHeaderHTML(roundSet, profile, theme, totalRounds) + renderExBox(roundSet.exampleQuestion)
            : '<div class="p-subhead"><span>' + esc(roundSet.title) + ' (' + roundSet.roundNo + '회차 계속)</span><span>코드: ' + esc(roundSet.seed) + '</span></div>') +
          '<div class="pdrill-grid' + (isCmp ? ' is-compare' : '') + '">' +
            chunk.map(function (q) {
              const body = (q.compareMode && q.primaryView && q.secondaryView)
                ? '<div class="pdrill-compare-pair">' +
                    '<div class="pdrill-compare-col"><span class="pdrill-compare-lbl">방법 1 · ' + esc(q.primaryView.stratLabel) + '</span>' + MathBank.visuals.render(q.primaryView.visual) + '</div>' +
                    '<div class="pdrill-compare-col"><span class="pdrill-compare-lbl">방법 2 · ' + esc(q.secondaryView.stratLabel) + '</span>' + MathBank.visuals.render(q.secondaryView.visual) + '</div>' +
                  '</div>'
                : ((q.primaryView && q.primaryView.visual)
                  ? MathBank.visuals.render(q.primaryView.visual)
                  : (q.visual ? MathBank.visuals.render(q.visual) : ''));

              const qIdx = q._qIdx != null ? q._qIdx : (Number(q.num || 1) - 1);
              const slotIdx = (q._slotIdx != null) ? q._slotIdx : qIdx;
              const isLocked = !!q._slotLocked;
              const slotToolsHTML = showSlotTools
                ? '<div class="pq-slot-tools" data-slot-tools="' + slotIdx + '">' +
                    '<button type="button" class="pq-st-btn' + (isLocked ? ' is-locked' : '') + '" data-slot-act="lock" data-slot-idx="' + slotIdx + '" title="' + (isLocked ? '고정 해제' : '이 문항 고정') + '">' + (isLocked ? '🔒' : '🔓') + '</button>' +
                    '<button type="button" class="pq-st-btn" data-slot-act="num" data-slot-idx="' + slotIdx + '" title="같은 전략 · 새 숫자로 변경">🔄</button>' +
                    '<button type="button" class="pq-st-btn" data-slot-act="type" data-slot-idx="' + slotIdx + '" title="다른 풀이 전략으로 교체">🔀</button>' +
                    '<button type="button" class="pq-st-btn" data-slot-act="up" data-slot-idx="' + slotIdx + '" title="위로 이동">↑</button>' +
                    '<button type="button" class="pq-st-btn" data-slot-act="down" data-slot-idx="' + slotIdx + '" title="아래로 이동">↓</button>' +
                    '<button type="button" class="pq-st-btn is-del" data-slot-act="del" data-slot-idx="' + slotIdx + '" title="문항 삭제">✕</button>' +
                  '</div>'
                : '';

              const gradeSlotKey = 'r' + rIdx + '_q' + qIdx;
              const gradeMark = isGrading && prefs.gradingMarks ? (prefs.gradingMarks[gradeSlotKey] || '') : '';
              const gradeCls = isGrading
                ? (' pq-grade-card' + (gradeMark === 'wrong' ? ' is-grade-wrong' : gradeMark === 'unsure' ? ' is-grade-unsure' : ''))
                : '';
              const gradeAttr = isGrading ? (' data-slot-key="' + gradeSlotKey + '"') : '';
              const gradeBadgeHTML = isGrading
                ? '<span class="pq-grade-badge">' + (gradeMark === 'wrong' ? '✕ 틀림' : gradeMark === 'unsure' ? '△ 아리송' : '') + '</span>'
                : '';
              const ansText = q.answerDisplay != null && q.answerDisplay !== ''
                ? String(q.answerDisplay)
                : String(q.answer != null ? q.answer : '');
              const gradeAnsHTML = (isGrading && prefs.gradingShowAnswers)
                ? '<span class="pq-grade-ans">정답 ' + esc(ansText) + '</span>'
                : '';

              return (
                '<article class="pdrill-card' + (isLocked ? ' is-slot-locked' : '') + gradeCls + '"' + gradeAttr + '>' +
                  slotToolsHTML +
                  gradeBadgeHTML +
                  gradeAnsHTML +
                  '<div class="pdrill-card-hd">' +
                    '<div class="pdrill-card-left"><span class="pq-num sm">' + String(q.num).padStart(2, '0') + '</span><span class="pdrill-expr">' + esc(q.expr) + '</span></div>' +
                    '<span class="pdrill-strat-tag">' + esc(q.stratLabel) + '</span>' +
                  '</div>' +
                  '<div class="pdrill-card-body">' + body + '</div>' +
                '</article>'
              );
            }).join('') +
          '</div>' +
          '<footer class="p-footer">' +
            '<span>' + esc(roundSet.ribbonLabel || '원리·전략 연산 드릴') + ' · 코드 ' + esc(roundSet.seed) + '</span>' +
            '<span>- ' + roundSet.roundNo + '회차 -</span>' +
            '<span>' + esc(roundSet.title) + '</span>' +
          '</footer>' +
        '</section>'
      );
    }).join('');
  }

  function renderRoundProblemSheets(roundSet, profile, prefs, totalRounds, roundIdx) {
    const theme = getPrimaryTheme(roundSet);
    if (roundSet.layout === 'principle-drill' || roundSet.isPrincipleDrill) {
      return renderPrincipleDrillPages(roundSet, profile, theme, totalRounds, prefs, roundIdx);
    }
    if (roundSet.layout === 'drill' || roundSet.isPureDrill) {
      return renderDrillPages(roundSet, profile, theme, totalRounds);
    }

    const headerHTML = buildHeaderHTML(roundSet, profile, theme, totalRounds);
    const conceptHTML = prefs.includeConcept ? buildConceptCardHTML(roundSet, theme) : '';
    const subheadSample = '<div class="p-subhead"><span>' + esc(roundSet.title) + ' · ' + roundSet.roundNo + '회차</span><span>코드 ' + esc(roundSet.seed) + '</span></div>';
    const footerSample = '<footer class="p-footer"><span>코드 ' + esc(roundSet.seed) + '</span><span>- 1 / 1 -</span><span>' + esc(roundSet.title) + '</span></footer>';

    const rowPrefs = Object.assign({}, prefs || {}, {
      roundIdx: Number(roundIdx || 0),
      showUnitBadge: (prefs && prefs.showUnitBadge != null) ? !!prefs.showUnitBadge : !!roundSet.showUnitBadge,
      enableSlotTools: !!(prefs && !prefs.gradingMode && prefs.enableSlotTools && Number(roundSet.roundNo || 1) === 1)
    });
    const indexedQs = (roundSet.questions || []).map(function (q, idx) {
      return Object.assign({}, q, { _qIdx: idx });
    });
    const rows = buildWorkbookRows(indexedQs);
    const pages = paginateWorkbookRowsDOM(rows, headerHTML, conceptHTML, subheadSample, footerSample, rowPrefs, theme);

    return pages.map(function (pageObj, pIdx) {
      const pageRows = pageObj.rows || [];
      const firstQ = pageRows[0] && pageRows[0].items[0];
      const lastRow = pageRows[pageRows.length - 1];
      const lastQ = lastRow && lastRow.items[lastRow.items.length - 1];
      const rangeLabel = firstQ && lastQ ? (firstQ.num + '~' + lastQ.num + '번') : '';
      const bodyHTML = pageRows.map(function (r) { return renderRowHTML(r, rowPrefs); }).join('');
      const fillRatio = pageObj.budgetPx > 0 ? (pageObj.usedPx / pageObj.budgetPx) : 0;
      const fillCls = (pageRows.length >= 3 && fillRatio >= 0.62) ? ' fill-even' : '';

      return (
        '<section class="a4-sheet workbook-sheet" style="--t-main:' + theme.main + ';--t-dark:' + theme.dark + ';--t-soft:' + theme.soft + ';--t-border:' + theme.border + ';">' +
          (pIdx === 0
            ? headerHTML + conceptHTML
            : '<div class="p-subhead"><span>' + esc(roundSet.title) + ' · ' + roundSet.roundNo + '회차 (' + rangeLabel + ')</span><span>코드 ' + esc(roundSet.seed) + '</span></div>') +
          '<div class="p-questions-body' + fillCls + '">' + bodyHTML + '</div>' +
          '<footer class="p-footer">' +
            '<span>초등 ' + resolveRoundGrade(roundSet, profile) + '학년 수학 학습지 · 코드 ' + esc(roundSet.seed) + '</span>' +
            '<span>- ' + (pIdx + 1) + ' / ' + pages.length + ' -</span>' +
            '<span>' + esc(roundSet.title) + '</span>' +
          '</footer>' +
        '</section>'
      );
    }).join('');
  }

  function renderAnswerSheets(rounds, prefs) {
    if (!prefs.includeAnswers || !rounds.length) return '';
    const first = rounds[0];
    const theme = getPrimaryTheme(first);
    let html = '';

    if (rounds.length > 1) {
      const maxQ = Math.max.apply(null, rounds.map(function (r) { return r.questions.length; }));
      let rowsHTML = '';
      for (let i = 0; i < maxQ; i++) {
        rowsHTML += '<tr><td class="am-num">' + (i + 1) + '</td>' +
          rounds.map(function (r) {
            const q = r.questions[i];
            return '<td>' + (q ? esc(q.answerDisplay || q.answer) : '-') + '</td>';
          }).join('') +
        '</tr>';
      }
      html +=
        '<section class="a4-sheet answer-sheet" style="--t-main:' + theme.main + ';--t-dark:' + theme.dark + ';--t-soft:' + theme.soft + ';">' +
          '<div class="ans-header">' +
            '<div><h2>[정답지] ' + esc(first.title) + ' (1회차 ~ ' + rounds.length + '회차)</h2>' +
            '<p>회차별 ' + first.questions.length + '문항 · 빠른 채점용 통합 정답표</p></div>' +
            '<span class="ans-date">' + formatToday() + '</span>' +
          '</div>' +
          '<table class="ans-matrix">' +
            '<thead><tr><th>번호</th>' + rounds.map(function (r) { return '<th>' + r.roundNo + '회차</th>'; }).join('') + '</tr></thead>' +
            '<tbody>' + rowsHTML + '</tbody>' +
          '</table>' +
          '<footer class="p-footer"><span>빠른 채점 정답지</span><span>정답표</span><span>' + esc(first.title) + '</span></footer>' +
        '</section>';
    } else {
      const qs = first.questions || [];
      const isPureDrill = !!first.isPureDrill;
      const explainCandidates = qs.filter(function (q) { return !q.isPureDrill && q.kind !== 'calc'; });
      const explainList = isPureDrill
        ? []
        : (prefs.explainMode === 'all' ? explainCandidates : explainCandidates.filter(function (q) { return q.level >= 3 || q.misconception || q.isPrincipleDrill; }));

      const explainToShow = isPureDrill ? [] : (explainList.length > 0 ? explainList : explainCandidates.slice(0, 8));
      const firstPageExplain = explainToShow.slice(0, 8);
      const overflowExplain = explainToShow.slice(8);

      html +=
        '<section class="a4-sheet answer-sheet" style="--t-main:' + theme.main + ';--t-dark:' + theme.dark + ';--t-soft:' + theme.soft + ';">' +
          '<div class="ans-header">' +
            '<div><h2>[' + (isPureDrill ? '정답지' : '정답 및 엄마표 해설지') + '] ' + esc(first.title) + ' · ' + first.roundNo + '회차</h2>' +
            '<p>' + esc(first.subtitle) + ' · 코드 ' + esc(first.seed) + '</p></div>' +
            '<span class="ans-date">' + formatToday() + '</span>' +
          '</div>' +
          '<div class="ans-quick-grid">' +
            qs.map(function (q) {
              const lvl = MathBank.curriculum.getLevel(q.level);
              return (
                '<div class="aq-cell">' +
                  '<span class="aq-num" style="background:' + ((isPureDrill || first.isPrincipleDrill) ? theme.soft : lvl.soft) + ';color:' + ((isPureDrill || first.isPrincipleDrill) ? theme.dark : lvl.dark) + ';">' + String(q.num).padStart(2, '0') + '</span>' +
                  '<span class="aq-val">' + esc(q.answerDisplay || q.answer) + '</span>' +
                '</div>'
              );
            }).join('') +
          '</div>' +
          (firstPageExplain.length
            ? '<div class="ans-explain-section">' +
                '<h3>📝 ' + (first.isPrincipleDrill ? '원리·전략 풀이 해설 & 엄마표 지도 팁' : (prefs.explainMode === 'all' ? '전체 문항 단계별 해설 & 지도 팁' : '응용 · ★심화 단계별 해설 & 엄마표 지도 팁')) + '</h3>' +
                '<div class="ans-explain-list">' +
                  firstPageExplain.map(function (q) { return renderExplainItem(q, null); }).join('') +
                '</div>' +
              '</div>'
            : '') +
          '<footer class="p-footer"><span>코드 ' + esc(first.seed) + '</span><span>정답지</span><span>' + esc(first.title) + '</span></footer>' +
        '</section>';

      const perExtra = 10;
      for (let i = 0; i < overflowExplain.length; i += perExtra) {
        const chunk = overflowExplain.slice(i, i + perExtra);
        html +=
          '<section class="a4-sheet answer-sheet" style="--t-main:' + theme.main + ';--t-dark:' + theme.dark + ';--t-soft:' + theme.soft + ';">' +
            '<div class="p-subhead"><span>[상세 해설 계속] ' + esc(first.title) + ' · ' + first.roundNo + '회차</span><span>코드 ' + esc(first.seed) + '</span></div>' +
            '<div class="ans-explain-list">' +
              chunk.map(function (q) { return renderExplainItem(q, null); }).join('') +
            '</div>' +
            '<footer class="p-footer"><span>코드 ' + esc(first.seed) + '</span><span>상세 해설</span><span>' + esc(first.title) + '</span></footer>' +
          '</section>';
      }
    }

    if (rounds.length > 1 && !first.isPureDrill) {
      const hardNotes = [];
      rounds.forEach(function (r) {
        r.questions.forEach(function (q) {
          if (q.level >= 3 || q.misconception) hardNotes.push({ roundNo: r.roundNo, q: q });
        });
      });
      const perPage = 10;
      for (let i = 0; i < hardNotes.length; i += perPage) {
        const chunk = hardNotes.slice(i, i + perPage);
        html +=
          '<section class="a4-sheet answer-sheet" style="--t-main:' + theme.main + ';--t-dark:' + theme.dark + ';--t-soft:' + theme.soft + ';">' +
            '<div class="p-subhead"><span>[응용·심화 단계별 해설] ' + esc(first.title) + '</span><span>' + (Math.floor(i / perPage) + 1) + '쪽</span></div>' +
            '<div class="ans-explain-list">' +
              chunk.map(function (item) { return renderExplainItem(item.q, item.roundNo); }).join('') +
            '</div>' +
            '<footer class="p-footer"><span>엄마표 단계별 해설</span><span>해설 ' + (Math.floor(i / perPage) + 1) + '</span><span>' + esc(first.title) + '</span></footer>' +
          '</section>';
      }
    }

    return html;
  }

  function renderExplainItem(q, roundNo) {
    const lvl = MathBank.curriculum.getLevel(q.level);
    const uObj = q.unitId ? MathBank.curriculum.getUnit(q.unitId) : null;
    const tagText = q.isPrincipleDrill
      ? ('원리 · ' + (q.stratLabel || '전략'))
      : ((q.variant ? (lvl.name + '변형') : lvl.name) + (q.misconception ? ' · 오개념' : '') + (uObj ? (' · ' + uObj.semester + ' ' + uObj.num + '단원') : ''));
    return (
      '<div class="ae-item">' +
        '<div class="ae-top">' +
          '<span class="ae-badge" style="background:' + lvl.soft + ';color:' + lvl.dark + ';">' +
            (roundNo ? roundNo + '회 ' : '') + q.num + '번 · ' + esc(tagText) +
          '</span>' +
          '<span class="ae-ans">정답: <b>' + esc(q.answerDisplay || q.answer) + '</b></span>' +
        '</div>' +
        '<div class="ae-exp">' + (q.explanation || '') + '</div>' +
        (q.parentTip ? '<div class="ae-tip">💬 <b>지도 팁:</b> ' + esc(q.parentTip) + '</div>' : '') +
      '</div>'
    );
  }

  function renderBatchHTML(rounds, profile, prefs) {
    const list = Array.isArray(rounds) ? rounds : [rounds];
    let html = '';
    list.forEach(function (r, rIdx) {
      html += renderRoundProblemSheets(r, profile, prefs, list.length, rIdx);
    });
    html += renderAnswerSheets(list, prefs);
    return html;
  }

  function renderAnswersOnlyHTML(rounds, prefs) {
    const list = Array.isArray(rounds) ? rounds : [rounds];
    return renderAnswerSheets(list, Object.assign({}, prefs || {}, { includeAnswers: true }));
  }

  function triggerPrint(rounds, profile, prefs) {
    const printRoot = document.getElementById('print-root');
    if (!printRoot) return;
    const printPrefs = Object.assign({}, prefs || {}, {
      enableSlotTools: false,
      gradingMode: false,
      gradingShowAnswers: false
    });
    printRoot.innerHTML = renderBatchHTML(rounds, profile, printPrefs);
    const titlePrev = document.title;
    const first = Array.isArray(rounds) ? rounds[0] : rounds;
    if (first && first.title) {
      document.title = first.title + '_' + first.seed;
    }
    setTimeout(function () {
      global.print();
      setTimeout(function () { document.title = titlePrev; }, 500);
    }, 120);
  }

  function triggerPrintAnswersOnly(rounds, prefs) {
    const printRoot = document.getElementById('print-root');
    if (!printRoot) return;
    printRoot.innerHTML = renderAnswersOnlyHTML(rounds, prefs);
    const titlePrev = document.title;
    const first = Array.isArray(rounds) ? rounds[0] : rounds;
    if (first && first.title) {
      document.title = '[정답지]_' + first.title + '_' + first.seed;
    }
    setTimeout(function () {
      global.print();
      setTimeout(function () { document.title = titlePrev; }, 500);
    }, 120);
  }

  MathBank.pdfSheet = {
    renderBatchHTML: renderBatchHTML,
    renderAnswersOnlyHTML: renderAnswersOnlyHTML,
    triggerPrint: triggerPrint,
    triggerPrintAnswersOnly: triggerPrintAnswersOnly
  };
})(window);
