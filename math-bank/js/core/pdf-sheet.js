/* =========================================================
   js/core/pdf-sheet.js · 시중 문제집급 A4 컬러 일일학습지 PDF 조판 엔진
   - 표준 문제집형 / 자유 커스텀형 / 심화 20문항형 / 순수·원리 연산 드릴형 모두 지원
   - [개선] 순수 연산 드릴 열 수 선택(drillCols: 'auto' | '2' | '3') 지원 (문제지·과정 정답지 동일 반영)
   - [개편] 원리·전략 연산 드릴:
     · 로봇 캐릭터 SVG + 말풍선 코칭 + 노란 1줄 전략 가이드 리본 헤더
     · 가로 3~4단계 '예시 따라하기' 박스 (전 학년 25전략 자동 지원)
     · 1쪽 1전략 집중 분리 + 3단계 점진적 자립 배지(따라하기/스스로/도전)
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

  /* ---------- 귀여운 학습 도우미 로봇 벡터 SVG (시안 스타일) ---------- */
  function buildRobotSVG() {
    return (
      '<svg class="pdrill-robot-svg" viewBox="0 0 64 68" aria-hidden="true">' +
        '<line x1="32" y1="6" x2="32" y2="14" stroke="#3B82F6" stroke-width="2.4" stroke-linecap="round"/>' +
        '<circle cx="32" cy="5.5" r="3.4" fill="#60A5FA" stroke="#1D4ED8" stroke-width="1.4"/>' +
        '<rect x="7" y="21" width="5" height="10" rx="2.5" fill="#93C5FD" stroke="#1E3A8A" stroke-width="1.4"/>' +
        '<rect x="52" y="21" width="5" height="10" rx="2.5" fill="#93C5FD" stroke="#1E3A8A" stroke-width="1.4"/>' +
        '<rect x="12" y="13" width="40" height="27" rx="11" fill="#EFF6FF" stroke="#1E3A8A" stroke-width="1.8"/>' +
        '<rect x="17" y="18" width="30" height="15" rx="6.5" fill="#1E293B"/>' +
        '<circle cx="25.5" cy="24.5" r="2.6" fill="#38BDF8"/>' +
        '<circle cx="26.4" cy="23.6" r="0.9" fill="#FFFFFF"/>' +
        '<circle cx="38.5" cy="24.5" r="2.6" fill="#38BDF8"/>' +
        '<circle cx="39.4" cy="23.6" r="0.9" fill="#FFFFFF"/>' +
        '<path d="M 28.5 29 Q 32 32 35.5 29" fill="none" stroke="#38BDF8" stroke-width="1.6" stroke-linecap="round"/>' +
        '<rect x="18" y="42" width="28" height="19" rx="7" fill="#DBEAFE" stroke="#1E3A8A" stroke-width="1.8"/>' +
        '<rect x="24" y="47" width="16" height="9" rx="3.5" fill="#FFFFFF" stroke="#3B82F6" stroke-width="1.3"/>' +
        '<circle cx="28.5" cy="51.5" r="1.8" fill="#F59E0B"/>' +
        '<circle cx="35.5" cy="51.5" r="1.8" fill="#10B981"/>' +
        '<path d="M 18 47 Q 10 49 11 55" fill="none" stroke="#1E3A8A" stroke-width="3.2" stroke-linecap="round"/>' +
        '<circle cx="11" cy="56" r="2.8" fill="#93C5FD" stroke="#1E3A8A" stroke-width="1.4"/>' +
        '<path d="M 46 47 Q 55 43 56 36" fill="none" stroke="#1E3A8A" stroke-width="3.2" stroke-linecap="round"/>' +
        '<circle cx="56" cy="35" r="2.8" fill="#93C5FD" stroke="#1E3A8A" stroke-width="1.4"/>' +
        '<rect x="22" y="61" width="7" height="5" rx="2.5" fill="#60A5FA" stroke="#1E3A8A" stroke-width="1.4"/>' +
        '<rect x="35" y="61" width="7" height="5" rx="2.5" fill="#60A5FA" stroke="#1E3A8A" stroke-width="1.4"/>' +
      '</svg>'
    );
  }

  function formatExBody(raw) {
    return esc(raw).replace(/\[([^\]]+)\]/g, '<span class="pdex-val">$1</span>');
  }

  function buildSingleLessonConceptHTML(unit, lesson, theme, opts) {
    if (!lesson || !lesson.concept) return '';
    opts = opts || {};
    const t = (unit && unit.theme) || theme || { main: '#2563EB', dark: '#1D4ED8', soft: '#EFF6FF', border: '#93C5FD' };
    const orderNum = lesson.order ? (lesson.order + '차시') : '';
    const unitPrefix = opts.showUnitPrefix && unit ? (unit.shortTitle + ' · ') : '';
    const titlePrefix = orderNum ? (unitPrefix + orderNum + ' 핵심 개념 · ') : (unitPrefix + '오늘의 핵심 개념 · ');
    const cls = opts.inline ? 'p-concept-box is-inline-lesson' : 'p-concept-box';
    return (
      '<div class="' + cls + '" style="--t-main:' + t.main + ';--t-soft:' + t.soft + ';--t-dark:' + t.dark + ';--t-border:' + t.border + ';">' +
        '<div class="p-concept-left">' +
          '<div class="p-concept-tag">💡 ' + esc(titlePrefix + lesson.title) + '</div>' +
          '<ul class="p-concept-list">' +
            (lesson.concept.bullets || []).map(function (b) { return '<li>' + b + '</li>'; }).join('') +
          '</ul>' +
        '</div>' +
        '<div class="p-concept-ex">' +
          '<div class="p-ex-badge">예시 따라보기</div>' +
          '<div class="p-ex-q">' + (lesson.concept.exampleQ || '') + '</div>' +
          '<div class="p-ex-step">➜ ' + ((lesson.concept.exampleSteps || []).join(' ')) + '</div>' +
          '<div class="p-ex-ans">답: <b>' + esc(lesson.concept.exampleA || '') + '</b></div>' +
        '</div>' +
      '</div>'
    );
  }

  function countRoundSelectedLessons(roundSet) {
    if (!roundSet) return 0;
    if (roundSet.unitLessonMap && typeof roundSet.unitLessonMap === 'object') {
      let total = 0;
      Object.keys(roundSet.unitLessonMap).forEach(function (uid) {
        const arr = roundSet.unitLessonMap[uid];
        if (Array.isArray(arr)) total += arr.length;
      });
      if (total > 0) return total;
    }
    if (Array.isArray(roundSet.lessonIds)) return roundSet.lessonIds.length;
    return 0;
  }

  function shouldUseInlineLessonConcepts(roundSet, prefs) {
    if (!prefs || !prefs.includeConcept || !roundSet || !roundSet.includeConcept) return false;
    if (roundSet.lessonConceptSections) return true;
    return countRoundSelectedLessons(roundSet) >= 2;
  }

  function buildConceptCardHTML(roundSet, theme) {
    if (!roundSet || !roundSet.includeConcept) return '';
    if (roundSet.lessonConceptSections || countRoundSelectedLessons(roundSet) >= 2) return '';
    if (!roundSet.unitIds || roundSet.unitIds.length !== 1) return '';
    const unit = MathBank.curriculum.getUnit(roundSet.unitIds[0]);
    if (!unit) return '';

    const pickedList = (Array.isArray(roundSet.lessonIds) && roundSet.lessonIds.length)
      ? roundSet.lessonIds
      : (roundSet.unitLessonMap && Array.isArray(roundSet.unitLessonMap[unit.id]) ? roundSet.unitLessonMap[unit.id] : []);

    if (pickedList.length === 1) {
      const lesson = MathBank.curriculum.getLesson(unit.id, pickedList[0]);
      if (lesson && lesson.concept) {
        return buildSingleLessonConceptHTML(unit, lesson, theme, { inline: false, showUnitPrefix: false });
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
      ? '그림 속 빈칸을 채우며 원리를 익혀 보세요.'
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

  /* ---------- 원리·전략 집중 드릴 전용 헤더 (로봇 SVG + 말풍선 + 노란 1줄 가이드) ---------- */
  function buildPrincipleHeaderHTML(roundSet, profile, theme, totalRounds, pageMeta) {
    const unitLabel = getUnitRibbonLabel(roundSet);
    const roundBadge = totalRounds > 1 ? (roundSet.roundNo + '회차 / 총 ' + totalRounds + '회') : (roundSet.roundNo + '회차');
    const titleText = (pageMeta && pageMeta.title) || roundSet.title || '원리·전략 연산 학습지';
    const guideText = (pageMeta && pageMeta.guideLine) || roundSet.strategyGuide || '그림 속 빈칸을 채우며 여러 가지 방법으로 계산해 보세요!';
    const qCnt = (pageMeta && pageMeta.count) || (roundSet.questions ? roundSet.questions.length : 6);
    const robotTipRaw = (pageMeta && pageMeta.robotTip) || roundSet.robotTip || '차근차근 빈칸을 채우며\n원리를 익혀봐요!';
    const robotTipHTML = esc(robotTipRaw).replace(/\n/g, '<br/>');

    return (
      '<header class="p-header pdrill-hero-header" style="--t-main:' + theme.main + ';--t-dark:' + theme.dark + ';--t-soft:' + theme.soft + ';--t-border:' + theme.border + ';">' +
        '<div class="pdrill-hero-top">' +
          '<div class="pdrill-hero-left">' +
            '<div class="p-ribbon-row">' +
              '<span class="p-unit-ribbon">' + esc(unitLabel) + '</span>' +
              '<span class="p-round-pill">' + esc(roundBadge) + '</span>' +
            '</div>' +
            '<h1 class="p-title">' + esc(titleText) + '</h1>' +
            '<div class="pdrill-guide-banner">★ 오늘 배울 전략: ' + esc(guideText) + ' (' + qCnt + '문항 집중 연습)</div>' +
          '</div>' +
          '<div class="pdrill-hero-coach">' +
            '<div class="pdrill-speech-bubble">' + robotTipHTML + '</div>' +
            buildRobotSVG() +
          '</div>' +
        '</div>' +
        '<div class="p-meta-bar pdrill-meta-bar">' +
          '<span><b>소속:</b> ' + esc((profile && profile.school) || ('초등 ' + resolveRoundGrade(roundSet, profile) + '학년')) + '</span>' +
          '<span><b>이름:</b> ' + esc((profile && profile.name) || '________') + '</span>' +
          '<span><b>날짜:</b> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;.&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;.&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;.</span>' +
          '<span class="pdrill-inline-score"><b>점수:</b> <span class="pdrill-score-line"></span> / 100</span>' +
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
      visualHTML = '<div class="pq-drill-inline">' + resolveDrillPrintHTML(q, !!(opts && opts.showCalcStepBoxes), {
        drillVertGuide: !opts || opts.drillVertGuide !== false
      }) + '</div>';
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
    } else if (q.inputType === 'multi-slot' && Array.isArray(q.slots) && q.slots.length) {
      const slotHTML = q.slots.map(function (s) {
        return '<span class="p-ans-box sm"></span>' + (s.label ? '<span class="pq-ans-unit">' + esc(s.label) + '</span>' : '');
      }).join('');
      const showWork = q.needsFormulaLine === true || q.level >= 3;
      const hideFormula = q.needsFormulaLine === false;
      answerArea = (showWork ? '<div class="pq-workbox"><div class="pq-work-lbl">풀이</div></div>' : '') +
        '<div class="pq-ans-line' + ((showWork && !hideFormula) ? '' : ' simple') + '">' +
          ((showWork && !hideFormula) ? '<span class="pq-eq-lbl">식:</span><span class="pq-eq-blank"></span>' : '') +
          '<span class="pq-ans-lbl">답:</span>' + slotHTML +
        '</div>';
    } else if (q.inputType === 'fraction') {
      const hasWhole = String(q.answer || '').trim().indexOf(' ') !== -1;
      const fracHTML =
        '<span class="p-frac-blank">' +
          (hasWhole ? '<span class="p-ans-box xs"></span>' : '') +
          '<span class="p-frac-stack"><span class="p-frac-box"></span><span class="p-frac-bar"></span><span class="p-frac-box"></span></span>' +
        '</span>';
      const showWork = q.needsFormulaLine === true || q.level >= 3;
      const hideFormula = q.needsFormulaLine === false;
      answerArea = (showWork ? '<div class="pq-workbox"><div class="pq-work-lbl">풀이</div></div>' : '') +
        '<div class="pq-ans-line' + ((showWork && !hideFormula) ? '' : ' simple') + '">' +
          ((showWork && !hideFormula) ? '<span class="pq-eq-lbl">식:</span><span class="pq-eq-blank"></span>' : '') +
          '<span class="pq-ans-lbl">답:</span>' + fracHTML +
          (q.answerUnit ? '<span class="pq-ans-unit">' + esc(q.answerUnit) + '</span>' : '') +
        '</div>';
    } else if (q.inputType === 'chip-pad') {
      const showWork = q.needsFormulaLine === true || q.level >= 3;
      answerArea = (showWork ? '<div class="pq-workbox"><div class="pq-work-lbl">풀이</div></div>' : '') +
        '<div class="pq-ans-line simple">' +
          '<span class="pq-ans-lbl">답:</span><span class="p-underline-blank"></span>' +
        '</div>';
    } else if (q.inputType === 'equation') {
      const showWork = q.level >= 3;
      answerArea = (showWork ? '<div class="pq-workbox"><div class="pq-work-lbl">풀이</div></div>' : '') +
        '<div class="pq-ans-line simple">' +
          '<span class="pq-eq-lbl">식:</span><span class="p-eq-only-blank"></span>' +
        '</div>';
    } else if (q.inputType === 'paper-draw') {
      const drawGuide = q.drawGuide || '※ 위 그림에 연필로 직접 그려 보세요.';
      const extraAns = q.needsAnswerBox === true
        ? ('<div class="pq-ans-line simple">' +
            '<span class="pq-ans-lbl">답:</span><span class="p-ans-box"></span>' +
            (q.answerUnit ? '<span class="pq-ans-unit">' + esc(q.answerUnit) + '</span>' : '') +
          '</div>')
        : '';
      answerArea = '<div class="pq-paper-draw-note">' + esc(drawGuide) + '</div>' + extraAns;
    } else if (q.inputType === 'paper-write') {
      const lineCnt = Math.max(1, Math.min(4, Number(q.writeLines || 2)));
      let linesHTML = '';
      for (let li = 0; li < lineCnt; li++) {
        linesHTML += '<div class="pq-write-line"></div>';
      }
      const writeLbl = q.writeLabel || '까닭 · 설명';
      const ansPrefix = q.needsAnswerBox === true
        ? ('<div class="pq-ans-line simple" style="margin-bottom:1.6mm;">' +
            '<span class="pq-ans-lbl">' + esc(q.answerPrefix || '답:') + '</span><span class="p-ans-box"></span>' +
            (q.answerUnit ? '<span class="pq-ans-unit">' + esc(q.answerUnit) + '</span>' : '') +
          '</div>')
        : '';
      answerArea = ansPrefix +
        '<div class="pq-write-box">' +
          '<div class="pq-write-lbl">' + esc(writeLbl) + '</div>' +
          '<div class="pq-write-lines">' + linesHTML + '</div>' +
        '</div>';
    } else if (q.inputType === 'paper-match') {
      const leftItems = Array.isArray(q.matchLeft)
        ? q.matchLeft
        : (Array.isArray(q.matchPairs) ? q.matchPairs.map(function (p) { return p.left; }) : []);
      const rightItems = Array.isArray(q.matchRight)
        ? q.matchRight
        : (Array.isArray(q.matchPairs) ? q.matchPairs.map(function (p) { return p.right; }) : []);
      const leftCol = leftItems.map(function (it) {
        return '<div class="pq-match-item is-left"><span class="pq-match-txt">' + esc(it) + '</span><span class="pq-match-dot"></span></div>';
      }).join('');
      const rightCol = rightItems.map(function (it) {
        return '<div class="pq-match-item is-right"><span class="pq-match-dot"></span><span class="pq-match-txt">' + esc(it) + '</span></div>';
      }).join('');
      const matchGuide = q.matchGuide || '※ 알맞은 것끼리 선으로 이어 보세요.';
      answerArea =
        '<div class="pq-match-grid">' +
          '<div class="pq-match-col">' + leftCol + '</div>' +
          '<div class="pq-match-gap" aria-hidden="true"></div>' +
          '<div class="pq-match-col">' + rightCol + '</div>' +
        '</div>' +
        '<div class="pq-paper-draw-note">' + esc(matchGuide) + '</div>';
    } else if (q.needsFormulaLine === true || q.level >= 3) {
      const hideFormula = q.needsFormulaLine === false;
      answerArea =
        '<div class="pq-workbox">' +
          '<div class="pq-work-lbl">풀이</div>' +
        '</div>' +
        '<div class="pq-ans-line' + (hideFormula ? ' simple' : '') + '">' +
          (hideFormula ? '' : '<span class="pq-eq-lbl">식:</span><span class="pq-eq-blank"></span>') +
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

    const isFull = isFullWidthQuestion(q);

    return (
      '<article class="pq-card' + (isFull ? ' span-full' : '') + (q.level === 4 ? ' is-adv' : '') + (isLocked ? ' is-slot-locked' : '') + gradeCls + '"' + gradeAttr + '>' +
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

  function isFullWidthQuestion(q) {
    if (!q) return false;
    if (MathBank.engine && typeof MathBank.engine.resolvePrintWidth === 'function') {
      return MathBank.engine.resolvePrintWidth(q) === 'full';
    }
    return q.layoutWidth === 'full' || q.printWidth === 'full';
  }

  function buildWorkbookRows(questions, rowOpts) {
    rowOpts = rowOpts || {};
    const inlineLessonConcepts = !!rowOpts.inlineLessonConcepts;
    const multiUnits = !!(rowOpts.roundSet && Array.isArray(rowOpts.roundSet.unitIds) && rowOpts.roundSet.unitIds.length > 1);
    const theme = rowOpts.theme || null;

    const rows = [];
    let pendingHalf = null;
    let lastLessonKey = null;
    const insertedConceptKeys = {};

    function flushHalf() {
      if (pendingHalf) {
        rows.push({ items: [pendingHalf], full: false });
        pendingHalf = null;
      }
    }

    (questions || []).forEach(function (q) {
      if (inlineLessonConcepts) {
        const isUnitQ = !q._reviewTag && !q.isPureDrill && !q.isPrincipleDrill && q.kind !== 'calc' && q.kind !== 'principle';
        const lk = (isUnitQ && q.unitId && q.lessonId) ? (q.unitId + '::' + q.lessonId) : '__other__';
        if (lastLessonKey !== null && lk !== lastLessonKey) {
          flushHalf();
        }
        if (isUnitQ && q.unitId && q.lessonId && lk !== lastLessonKey && !insertedConceptKeys[lk] && MathBank.curriculum) {
          const uObj = MathBank.curriculum.getUnit(q.unitId);
          const lObj = MathBank.curriculum.getLesson(q.unitId, q.lessonId);
          const cHtml = (uObj && lObj && lObj.concept)
            ? buildSingleLessonConceptHTML(uObj, lObj, theme, { inline: true, showUnitPrefix: multiUnits })
            : '';
          if (cHtml) {
            flushHalf();
            rows.push({ isConcept: true, full: true, items: [], html: cHtml });
            insertedConceptKeys[lk] = true;
          }
        }
        lastLessonKey = lk;
      }

      if (isFullWidthQuestion(q)) {
        flushHalf();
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
    flushHalf();
    return rows;
  }

  function renderRowHTML(r, prefs) {
    if (r.isConcept) {
      return '<div class="p-row full is-concept-row">' + (r.html || '') + '</div>';
    }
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
      const nextH = (row.isConcept && idx + 1 < rowHeights.length) ? (rowGapPx + rowHeights[idx + 1]) : 0;
      const needBreak = cur.length > 0 && (
        (used + addH > budget) ||
        (row.isConcept && nextH > 0 && (used + addH + nextH > budget))
      );
      if (needBreak) {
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

  function resolveDrillQuestionGrade(q, fallbackGrade) {
    if (q && typeof q.drillTopicId === 'string') {
      const m = /^g([123])-/.exec(q.drillTopicId);
      if (m) return Number(m[1]);
    }
    if (q && typeof q.gradeLabel === 'string') {
      const gm = /^(\d)학년/.exec(q.gradeLabel.trim());
      if (gm) return Number(gm[1]);
    }
    if (q && q.drillTopicId && MathBank.drillBank && typeof MathBank.drillBank.getTopic === 'function') {
      const t = MathBank.drillBank.getTopic(q.drillTopicId);
      if (t && t.grade) return Number(t.grade);
    }
    return fallbackGrade ? Number(fallbackGrade) : 0;
  }

  function resolveDrillPrintHTML(q, showStepBoxes, drillOpts) {
    drillOpts = drillOpts || {};
    if (q && q.visual && MathBank.visuals && typeof MathBank.visuals.render === 'function') {
      if (q.visual.type === 'long-division' && q.visual.spec) {
        return MathBank.visuals.render({
          type: 'long-division',
          spec: q.visual.spec,
          compact: true,
          showBoxes: drillOpts.solved ? true : !!showStepBoxes,
          stepState: drillOpts.solved ? { solved: true } : null
        });
      }
      if (q.visual.type === 'vertical-steps' && q.visual.spec) {
        if (showStepBoxes || drillOpts.solved) {
          return MathBank.visuals.render({
            type: 'vertical-steps',
            spec: q.visual.spec,
            compact: true,
            showBoxes: true,
            stepState: drillOpts.solved ? { solved: true } : null
          });
        }
        return MathBank.visuals.render({
          type: 'vertical-calc',
          op: q.visual.spec.op,
          a: q.visual.spec.a,
          b: q.visual.spec.b,
          compact: true,
          extraSpace: q.visual.spec.mode === 'mul-2row'
        });
      }
      if (q.visual.type === 'vertical-calc') {
        const vertGuideOn = drillOpts.drillVertGuide !== false;
        const qGrade = resolveDrillQuestionGrade(q, drillOpts.grade);
        if (drillOpts.solved) {
          const useGrid = vertGuideOn && qGrade === 1;
          return MathBank.visuals.render({
            type: 'vertical-calc',
            op: q.visual.op,
            a: q.visual.a,
            b: q.visual.b,
            compact: true,
            gridGuide: useGrid,
            carryRow: !useGrid,
            solved: true
          });
        }
        if (vertGuideOn && qGrade === 1) {
          return MathBank.visuals.render({
            type: 'vertical-calc',
            op: q.visual.op,
            a: q.visual.a,
            b: q.visual.b,
            compact: true,
            gridGuide: true
          });
        }
        if (vertGuideOn && qGrade === 2) {
          return MathBank.visuals.render({
            type: 'vertical-calc',
            op: q.visual.op,
            a: q.visual.a,
            b: q.visual.b,
            compact: true,
            carryRow: true
          });
        }
      }
    }
    return (q && q.drillHTML) || '';
  }

  function renderSolvedFractionAnswer(ansStr) {
    const raw = String(ansStr == null ? '' : ansStr).trim();
    const mixed = /^(\d+)\s+(\d+)\/(\d+)$/.exec(raw);
    if (mixed) {
      return '<span class="mb-frac-wrap drill-ex-ans"><span class="mb-frac-w">' + esc(mixed[1]) + '</span><span class="mb-frac"><span class="mb-frac-n">' + esc(mixed[2]) + '</span><span class="mb-frac-d">' + esc(mixed[3]) + '</span></span></span>';
    }
    const imp = /^(\d+)\/(\d+)$/.exec(raw);
    if (imp) {
      return '<span class="mb-frac-wrap drill-ex-ans"><span class="mb-frac"><span class="mb-frac-n">' + esc(imp[1]) + '</span><span class="mb-frac-d">' + esc(imp[2]) + '</span></span></span>';
    }
    return '<span class="drill-ex-ans">' + esc(raw) + '</span>';
  }

  function renderSolvedPureDrillVisual(sampleQ, drillOpts) {
    if (!sampleQ) return '';
    if (sampleQ.visual && MathBank.visuals && typeof MathBank.visuals.render === 'function') {
      const vt = sampleQ.visual.type;
      if (vt === 'vertical-calc' || vt === 'vertical-steps' || vt === 'long-division') {
        return resolveDrillPrintHTML(sampleQ, true, Object.assign({}, drillOpts || {}, { solved: true }));
      }
      if (vt === 'number-bond-box' || vt === 'rel-pair') {
        return MathBank.visuals.render(Object.assign({}, sampleQ.visual, { compact: true, solved: true }));
      }
    }

    const baseHTML = (sampleQ.drillHTML || '').trim();
    const ansRaw = Array.isArray(sampleQ.answer) ? sampleQ.answer.join(', ') : String(sampleQ.answer != null ? sampleQ.answer : '');

    if (sampleQ.drillTopicId === 'g1-three-make10-b' && baseHTML.indexOf('drill-ten-ring') === -1) {
      const nums = [];
      baseHTML.replace(/<span class="drill-n">(\d+)<\/span>/g, function (_, n) {
        nums.push(Number(n));
        return _;
      });
      if (nums.length === 3) {
        let rA = -1, rB = -1;
        if (nums[0] + nums[1] === 10) { rA = 0; rB = 1; }
        else if (nums[1] + nums[2] === 10) { rA = 1; rB = 2; }
        else if (nums[0] + nums[2] === 10) { rA = 0; rB = 2; }
        if (rA !== -1) {
          let idx = 0;
          const ringed = baseHTML.replace(/<span class="drill-n">(\d+)<\/span>/g, function (full, n) {
            const cur = idx++;
            if (cur === rA || cur === rB) {
              return '<span class="drill-ex-ten-ring">' + esc(n) + '</span>';
            }
            return full;
          });
          return ringed + '<span class="drill-ex-ans">' + esc(ansRaw) + '</span>';
        }
      }
    }

    if (baseHTML.indexOf('drill-blank') !== -1) {
      return baseHTML.replace(/<span class="drill-blank[^"]*"><\/span>/, '<span class="drill-ex-box-ans">' + esc(ansRaw) + '</span>');
    }

    if (baseHTML.indexOf('drill-cmp-circle') !== -1) {
      return baseHTML.replace(/<span class="drill-cmp-circle"><\/span>/, '<span class="drill-ex-cmp-ans">' + esc(ansRaw) + '</span>');
    }

    if (sampleQ.inputType === 'fraction' && baseHTML.indexOf('p-frac-blank') !== -1) {
      return baseHTML.replace(/<span class="p-frac-blank">[\s\S]*<\/span>$/, renderSolvedFractionAnswer(ansRaw));
    }

    if (sampleQ.inputType === 'div-rem' && sampleQ.expectedQuotient != null) {
      const remPart = sampleQ.expectedRemainder != null ? (' … ' + sampleQ.expectedRemainder) : '';
      return baseHTML + '<span class="drill-ex-ans">' + esc(sampleQ.expectedQuotient + remPart) + '</span>';
    }

    return baseHTML + '<span class="drill-ex-ans">' + esc(sampleQ.answerDisplay || ansRaw) + '</span>';
  }

  function resolvePureDrillExample(roundSet) {
    if (roundSet && roundSet.drillExample && roundSet.drillExample.question) {
      return roundSet.drillExample;
    }
    const qs = (roundSet && Array.isArray(roundSet.questions)) ? roundSet.questions : [];
    const first = qs[0];
    if (!first) return null;
    if (MathBank.drillBank && typeof MathBank.drillBank.buildExampleForRound === 'function' && first.drillTopicId) {
      const usedFps = {};
      qs.forEach(function (q) { if (q && q.fp) usedFps[q.fp] = true; });
      const styleMode = first.drillStyle === 'vert' ? 'vert' : (first.drillStyle === 'horiz' ? 'horiz' : 'mix');
      const baseSeed = String((roundSet && roundSet.seed) || 'EX');
      let best = null;
      for (let attempt = 0; attempt < 8; attempt++) {
        const cand = MathBank.drillBank.buildExampleForRound([first.drillTopicId], styleMode, baseSeed + (attempt ? ('-E' + attempt) : ''));
        best = cand;
        if (cand && cand.question && !usedFps[cand.question.fp]) break;
      }
      if (best && best.question) return best;
    }
    return {
      topicId: first.drillTopicId || '',
      shortLabel: '',
      prompt: first.prompt || '계산해 보세요.',
      explanation: first.explanation || '',
      question: first
    };
  }

  function renderPureDrillExampleBox(roundSet, drillOpts) {
    const exObj = resolvePureDrillExample(roundSet);
    const sampleQ = exObj && exObj.question ? exObj.question : null;
    if (!sampleQ) return '';

    const visualHTML = renderSolvedPureDrillVisual(sampleQ, drillOpts);
    if (!visualHTML) return '';

    let guideText = (exObj && exObj.prompt) || sampleQ.prompt || '계산해 보세요.';
    if (guideText === '계산해 보세요.' && sampleQ.visual && sampleQ.visual.type === 'vertical-calc') {
      const marks = MathBank.visuals && typeof MathBank.visuals.computeVerticalMarks === 'function'
        ? MathBank.visuals.computeVerticalMarks(sampleQ.visual.op, sampleQ.visual.a, sampleQ.visual.b)
        : null;
      if (marks && marks.hasMarks && marks.op === '+') {
        guideText = '자리를 맞추어 받아올림을 표시하며 계산해 보세요.';
      } else if (marks && marks.hasMarks && marks.op === '−') {
        guideText = '자리를 맞추어 받아내림을 표시하며 계산해 보세요.';
      } else {
        guideText = '자리를 맞추어 차근차근 계산해 보세요.';
      }
    }

    const topicPill = (exObj && exObj.shortLabel) || '';
    const tipText = (exObj && exObj.explanation) || sampleQ.explanation || '';

    return (
      '<div class="drill-example-box" aria-label="예시 따라하기">' +
        '<div class="dex-info">' +
          '<div class="dex-head-row">' +
            '<span class="dex-badge">★ 예시 따라하기</span>' +
            (topicPill ? '<span class="dex-topic-pill">' + esc(topicPill) + '</span>' : '') +
          '</div>' +
          '<div class="dex-guide">' + esc(guideText) + '</div>' +
          (tipText ? '<div class="dex-tip">' + esc(tipText) + '</div>' : '') +
        '</div>' +
        '<div class="dex-visual-box">' + visualHTML + '</div>' +
      '</div>'
    );
  }

  function computePureDrillLayout(qs, drillCols) {
    const list = Array.isArray(qs) ? qs : [];
    const colsPref = String(drillCols || 'auto');
    const hasTall = list.some(function (q) { return !!(q && q.drillTall); });
    const hasWide = !hasTall && list.some(function (q) { return !!(q && q.drillWide); });
    const allVert = !hasTall && !hasWide && list.length > 0 && list.every(function (q) {
      return q && q.drillStyle === 'vert';
    });

    let perPage = 20;
    let mode = 'cols2';

    if (colsPref === '2') {
      if (hasTall) {
        perPage = 8;
        mode = 'tall2';
      } else {
        perPage = 20;
        mode = hasWide ? 'wide2' : 'cols2';
      }
    } else if (colsPref === '3') {
      if (hasTall) {
        perPage = 12;
        mode = 'tall3';
      } else {
        perPage = 24;
        mode = 'cols3';
      }
    } else {
      if (hasTall) {
        perPage = 12;
        mode = 'tall';
      } else if (hasWide) {
        perPage = 20;
        mode = 'wide2';
      } else if (list.length >= 21) {
        perPage = 24;
        mode = allVert ? 'cols4' : 'cols3';
      } else {
        perPage = 20;
        mode = 'cols2';
      }
    }

    const chunks = [];
    for (let i = 0; i < list.length; i += perPage) {
      chunks.push(list.slice(i, i + perPage));
    }
    if (!chunks.length) chunks.push([]);

    return {
      hasTall: hasTall,
      hasWide: hasWide,
      allVert: allVert,
      perPage: perPage,
      mode: mode,
      pages: chunks.map(function (chunk) {
        let colsCount = 2;
        let rowsCount = 4;
        let gridCls = '';
        if (mode === 'tall') {
          colsCount = chunk.length <= 6 ? 2 : 3;
          rowsCount = Math.max(2, Math.ceil(chunk.length / colsCount));
          gridCls = ' is-tall' + (colsCount === 3 ? ' is-cols3' : '');
        } else if (mode === 'tall2') {
          colsCount = 2;
          rowsCount = Math.max(2, Math.ceil(chunk.length / 2));
          gridCls = ' is-tall';
        } else if (mode === 'tall3') {
          colsCount = 3;
          rowsCount = Math.max(2, Math.ceil(chunk.length / 3));
          gridCls = ' is-tall is-cols3';
        } else if (mode === 'cols4') {
          colsCount = 4;
          rowsCount = Math.max(4, Math.ceil(chunk.length / 4));
          gridCls = ' is-cols4';
        } else if (mode === 'cols3') {
          colsCount = 3;
          rowsCount = Math.max(4, Math.ceil(chunk.length / 3));
          gridCls = ' is-cols3';
        } else {
          colsCount = 2;
          rowsCount = Math.max(4, Math.ceil(chunk.length / 2));
          gridCls = mode === 'wide2' ? ' is-wide' : '';
          if (rowsCount <= 6) gridCls += ' spacious';
          else if (rowsCount >= 8) gridCls += ' is-dense2';
        }
        return {
          items: chunk,
          colsCount: colsCount,
          rowsCount: rowsCount,
          gridCls: gridCls
        };
      })
    };
  }

  function renderDrillPages(roundSet, profile, theme, totalRounds, prefs) {
    const qs = roundSet.questions || [];
    const showStepBoxes = !!(prefs && prefs.showCalcStepBoxes);
    const drillVertGuide = !prefs || prefs.drillVertGuide !== false;
    const drillShowExample = !prefs || prefs.drillShowExample !== false;
    const drillCols = (prefs && prefs.drillCols) || 'auto';
    const roundGrade = resolveRoundGrade(roundSet, profile);
    const drillOpts = { drillVertGuide: drillVertGuide, grade: roundGrade };
    const exampleHTML = drillShowExample ? renderPureDrillExampleBox(roundSet, drillOpts) : '';
    const layout = computePureDrillLayout(qs, drillCols);

    return layout.pages.map(function (pg, pIdx) {
      const hasExCls = (pIdx === 0 && exampleHTML) ? ' has-drill-example' : '';
      return (
        '<section class="a4-sheet drill-sheet' + hasExCls + '" style="--t-main:' + theme.main + ';--t-dark:' + theme.dark + ';--t-soft:' + theme.soft + ';--t-border:' + (theme.border || '#CBD5E1') + ';">' +
          (pIdx === 0
            ? (buildHeaderHTML(roundSet, profile, theme, totalRounds) + exampleHTML)
            : '<div class="p-subhead"><span>' + esc(roundSet.title) + ' (' + roundSet.roundNo + '회차 계속)</span><span>코드: ' + esc(roundSet.seed) + '</span></div>') +
          '<div class="drill-grid' + pg.gridCls + '" style="grid-template-rows:repeat(' + pg.rowsCount + ', minmax(0, 1fr));">' +
            pg.items.map(function (q) {
              const isVert = q.drillStyle === 'vert';
              const isTallQ = !!q.drillTall;
              return (
                '<div class="drill-cell' + (isVert ? ' is-vert' : '') + (isTallQ ? ' is-tall' : '') + '">' +
                  '<span class="pq-num sm">' + String(q.num).padStart(2, '0') + '</span>' +
                  '<div class="drill-body">' + resolveDrillPrintHTML(q, showStepBoxes, drillOpts) + '</div>' +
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

  /* ---------- 원리·전략 연산 드릴 A4 렌더러 (1·2·3학년 시안 개편판) ---------- */
  function renderPrincipleExampleBox(ex) {
    if (!ex) return '';
    if (ex.compareMode && ex.secondaryView) {
      return (
        '<div class="pdrill-example-box">' +
          '<div class="pdrill-ex-head"><span class="pdrill-ex-badge">★ 예시 따라하기</span><span>' + esc(ex.expr) + ' = ' + esc(ex.answer) + ' (두 가지 방법 비교)</span></div>' +
          '<div class="pdrill-compare-pair">' +
            '<div class="pdrill-compare-col"><span class="pdrill-compare-lbl">방법 1 · ' + esc(ex.primaryView.stratLabel) + '</span>' + MathBank.visuals.render(ex.primaryView.visual) + '</div>' +
            '<div class="pdrill-compare-col"><span class="pdrill-compare-lbl">방법 2 · ' + esc(ex.secondaryView.stratLabel) + '</span>' + MathBank.visuals.render(ex.secondaryView.visual) + '</div>' +
          '</div>' +
        '</div>'
      );
    }

    const pv = ex.primaryView || {};
    if (Array.isArray(pv.exampleCards) && pv.exampleCards.length) {
      const leadRaw = pv.exampleLead || (ex.expr || '');
      const leadHTML = esc(leadRaw).replace(/\n/g, '<br/>');
      const cardsHTML = pv.exampleCards.map(function (c, idx) {
        const tone = c.tone || 'blue';
        const arrow = idx < pv.exampleCards.length - 1 ? '<span class="pdex-arrow">→</span>' : '';
        return (
          '<div class="pdex-step is-' + esc(tone) + '">' +
            '<div class="pdex-step-title">' + esc(c.title) + '</div>' +
            '<div class="pdex-step-body">' + formatExBody(c.body) + '</div>' +
            (c.note ? '<div class="pdex-step-note">' + esc(c.note) + '</div>' : '') +
          '</div>' +
          arrow
        );
      }).join('');

      return (
        '<div class="pdrill-example-box is-steps">' +
          '<div class="pdrill-ex-head">' +
            '<span class="pdrill-ex-badge">★ 예시 따라하기</span>' +
            '<span class="pdrill-ex-title-expr">' + esc(ex.expr) + ' = ' + esc(ex.answer) + '</span>' +
          '</div>' +
          '<div class="pdex-flow-row">' +
            '<div class="pdex-lead-box">' + leadHTML + '</div>' +
            '<div class="pdex-cards-strip">' + cardsHTML + '</div>' +
          '</div>' +
        '</div>'
      );
    }

    return (
      '<div class="pdrill-example-box">' +
        '<div class="pdrill-ex-head"><span class="pdrill-ex-badge">★ 예시 따라하기</span><span>' + esc(ex.stratLabel) + '</span></div>' +
        '<div class="pdrill-ex-body">' +
          '<div class="pdrill-ex-expr">' + esc(ex.expr) + ' = ' + esc(ex.answer) + '</div>' +
          MathBank.visuals.render(pv.visual) +
        '</div>' +
      '</div>'
    );
  }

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

    const pageDefs = [];
    if (isCmp) {
      for (let i = 0; i < qs.length; i += perPage) {
        pageDefs.push({
          items: qs.slice(i, i + perPage),
          isFirstOfGroup: i === 0,
          exampleQ: i === 0 ? roundSet.exampleQuestion : null,
          title: roundSet.title,
          guideLine: roundSet.strategyGuide,
          robotTip: roundSet.robotTip,
          groupCount: qs.length
        });
      }
    } else {
      const groups = [];
      const groupIdxMap = {};
      qs.forEach(function (q) {
        const sid = q.primaryStrategyId || 'default';
        if (groupIdxMap[sid] == null) {
          groupIdxMap[sid] = groups.length;
          groups.push({ stratId: sid, items: [] });
        }
        groups[groupIdxMap[sid]].items.push(q);
      });

      const multiGroups = groups.length > 1;
      groups.forEach(function (grp, gIdx) {
        const sample = grp.items[0] || {};
        const exMap = roundSet.exampleMap || {};
        const exQ = exMap[grp.stratId] || (gIdx === 0 ? roundSet.exampleQuestion : null);
        const topicObj = (sample.drillTopicId && MathBank.principleDrill && MathBank.principleDrill.getTopic)
          ? MathBank.principleDrill.getTopic(sample.drillTopicId)
          : null;
        const pageTitle = multiGroups
          ? ('[원리연산] ' + (topicObj ? topicObj.shortLabel : (roundSet.title || '')) + ' (' + (sample.stratLabel || '') + ')')
          : roundSet.title;

        for (let i = 0; i < grp.items.length; i += perPage) {
          pageDefs.push({
            items: grp.items.slice(i, i + perPage),
            isFirstOfGroup: i === 0,
            exampleQ: i === 0 ? exQ : null,
            title: pageTitle,
            guideLine: sample.guideLine || roundSet.strategyGuide || '',
            robotTip: sample.robotTip || roundSet.robotTip || '',
            groupCount: grp.items.length
          });
        }
      });
    }

    const SCAFFOLD_CLS = {
      guide: 'is-scaf-guide',
      practice: 'is-scaf-practice',
      challenge: 'is-scaf-challenge'
    };

    return pageDefs.map(function (pg) {
      const chunk = pg.items;
      const rowsNeeded = isCmp ? Math.max(1, chunk.length) : Math.max(1, Math.ceil(chunk.length / 2));
      const topHTML = pg.isFirstOfGroup
        ? buildPrincipleHeaderHTML(roundSet, profile, theme, totalRounds, {
            title: pg.title,
            guideLine: pg.guideLine,
            robotTip: pg.robotTip,
            count: pg.groupCount
          }) + renderPrincipleExampleBox(pg.exampleQ)
        : '<div class="p-subhead"><span>' + esc(pg.title) + ' (' + roundSet.roundNo + '회차 계속)</span><span>코드: ' + esc(roundSet.seed) + '</span></div>';

      return (
        '<section class="a4-sheet pdrill-sheet" style="--t-main:' + theme.main + ';--t-dark:' + theme.dark + ';--t-soft:' + theme.soft + ';--t-border:' + (theme.border || '#CBD5E1') + ';">' +
          topHTML +
          '<div class="pdrill-grid' + (isCmp ? ' is-compare' : '') + '" style="grid-template-rows:repeat(' + rowsNeeded + ', minmax(0, 1fr));">' +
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

              const rightTagText = (!isCmp && q.scaffoldLabel) ? q.scaffoldLabel : (q.stratLabel || '');
              const rightTagCls = (!isCmp && q.scaffold && SCAFFOLD_CLS[q.scaffold]) ? SCAFFOLD_CLS[q.scaffold] : '';

              return (
                '<article class="pdrill-card' + (isLocked ? ' is-slot-locked' : '') + gradeCls + '"' + gradeAttr + '>' +
                  slotToolsHTML +
                  gradeBadgeHTML +
                  gradeAnsHTML +
                  '<div class="pdrill-card-hd">' +
                    '<div class="pdrill-card-left"><span class="pq-num sm">' + String(q.num).padStart(2, '0') + '</span><span class="pdrill-expr">' + esc(q.expr) + '</span></div>' +
                    '<span class="pdrill-strat-tag ' + rightTagCls + '">' + esc(rightTagText) + '</span>' +
                  '</div>' +
                  '<div class="pdrill-card-body">' + body + '</div>' +
                '</article>'
              );
            }).join('') +
          '</div>' +
          '<footer class="p-footer">' +
            '<span>' + esc(roundSet.ribbonLabel || '원리·전략 집중 드릴') + ' · 코드 ' + esc(roundSet.seed) + '</span>' +
            '<span>- ' + roundSet.roundNo + '회차 -</span>' +
            '<span>' + esc(pg.title || roundSet.title) + '</span>' +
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
      return renderDrillPages(roundSet, profile, theme, totalRounds, prefs);
    }

    const inlineLessonConcepts = shouldUseInlineLessonConcepts(roundSet, prefs);
    const headerHTML = buildHeaderHTML(roundSet, profile, theme, totalRounds);
    const conceptHTML = (!inlineLessonConcepts && prefs.includeConcept) ? buildConceptCardHTML(roundSet, theme) : '';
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
    const rows = buildWorkbookRows(indexedQs, {
      inlineLessonConcepts: inlineLessonConcepts,
      roundSet: roundSet,
      theme: theme
    });
    const pages = paginateWorkbookRowsDOM(rows, headerHTML, conceptHTML, subheadSample, footerSample, rowPrefs, theme);

    return pages.map(function (pageObj, pIdx) {
      const pageRows = pageObj.rows || [];
      let firstQ = null;
      let lastQ = null;
      pageRows.forEach(function (r) {
        if (r && Array.isArray(r.items) && r.items.length) {
          if (!firstQ) firstQ = r.items[0];
          lastQ = r.items[r.items.length - 1];
        }
      });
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

  function renderPureDrillProcessAnswerPages(roundSet, theme, prefs, profile) {
    const qs = (roundSet && Array.isArray(roundSet.questions)) ? roundSet.questions : [];
    const drillVertGuide = !prefs || prefs.drillVertGuide !== false;
    const drillCols = (prefs && prefs.drillCols) || 'auto';
    const roundGrade = resolveRoundGrade(roundSet, profile);
    const drillOpts = { drillVertGuide: drillVertGuide, grade: roundGrade };
    const layout = computePureDrillLayout(qs, drillCols);

    return layout.pages.map(function (pg, pIdx) {
      return (
        '<section class="a4-sheet answer-sheet drill-answer-sheet" style="--t-main:' + theme.main + ';--t-dark:' + theme.dark + ';--t-soft:' + theme.soft + ';--t-border:' + (theme.border || '#CBD5E1') + ';">' +
          (pIdx === 0
            ? ('<div class="ans-header is-drill-process">' +
                '<div>' +
                  '<div class="ans-process-title-row"><span class="ans-process-badge">과정 정답지</span><h2>' + esc(roundSet.title) + ' · ' + roundSet.roundNo + '회차</h2></div>' +
                  '<p>문제지와 동일 배치 · 받아올림/내림·중간 과정 및 정답(파란색) · 코드 ' + esc(roundSet.seed) + '</p>' +
                '</div>' +
                '<span class="ans-date">' + formatToday() + '</span>' +
              '</div>')
            : '<div class="p-subhead"><span>[과정 정답지 계속] ' + esc(roundSet.title) + ' · ' + roundSet.roundNo + '회차</span><span>코드: ' + esc(roundSet.seed) + '</span></div>') +
          '<div class="drill-grid is-answer-grid' + pg.gridCls + '" style="grid-template-rows:repeat(' + pg.rowsCount + ', minmax(0, 1fr));">' +
            pg.items.map(function (q) {
              const isVert = q.drillStyle === 'vert';
              const isTallQ = !!q.drillTall;
              return (
                '<div class="drill-cell is-answer-cell' + (isVert ? ' is-vert' : '') + (isTallQ ? ' is-tall' : '') + '">' +
                  '<span class="pq-num sm">' + String(q.num).padStart(2, '0') + '</span>' +
                  '<div class="drill-body">' + renderSolvedPureDrillVisual(q, drillOpts) + '</div>' +
                '</div>'
              );
            }).join('') +
          '</div>' +
          '<footer class="p-footer">' +
            '<span>코드 ' + esc(roundSet.seed) + ' · 문제지 동일 배치</span>' +
            '<span>- 과정 정답지' + (layout.pages.length > 1 ? (' (' + (pIdx + 1) + '/' + layout.pages.length + ')') : '') + ' -</span>' +
            '<span>' + esc(roundSet.title) + '</span>' +
          '</footer>' +
        '</section>'
      );
    }).join('');
  }

  function renderAnswerSheets(rounds, prefs, profile) {
    if (!prefs || !prefs.includeAnswers || !rounds.length) return '';
    const first = rounds[0];
    const theme = getPrimaryTheme(first);
    const isPureDrill = !!(first.isPureDrill || first.layout === 'drill');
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
      const multiNote = (isPureDrill && prefs.drillProcessAnswer !== false)
        ? ' · 복수 회차는 통합 정답표로 제공 (1회차 선택 시 동일 배치 과정 정답지)'
        : '';
      html +=
        '<section class="a4-sheet answer-sheet" style="--t-main:' + theme.main + ';--t-dark:' + theme.dark + ';--t-soft:' + theme.soft + ';">' +
          '<div class="ans-header">' +
            '<div><h2>[정답지] ' + esc(first.title) + ' (1회차 ~ ' + rounds.length + '회차)</h2>' +
            '<p>회차별 ' + first.questions.length + '문항 · 빠른 채점용 통합 정답표' + multiNote + '</p></div>' +
            '<span class="ans-date">' + formatToday() + '</span>' +
          '</div>' +
          '<table class="ans-matrix' + (maxQ >= 21 ? ' is-dense' : '') + '">' +
            '<thead><tr><th>번호</th>' + rounds.map(function (r) { return '<th>' + r.roundNo + '회차</th>'; }).join('') + '</tr></thead>' +
            '<tbody>' + rowsHTML + '</tbody>' +
          '</table>' +
          '<footer class="p-footer"><span>빠른 채점 정답지</span><span>정답표</span><span>' + esc(first.title) + '</span></footer>' +
        '</section>';
    } else if (isPureDrill && prefs.drillProcessAnswer !== false) {
      html += renderPureDrillProcessAnswerPages(first, theme, prefs, profile);
    } else {
      const qs = first.questions || [];
      const explainCandidates = qs.filter(function (q) { return !q.isPureDrill && q.kind !== 'calc'; });
      const explainList = isPureDrill
        ? []
        : (prefs.explainMode === 'all' ? explainCandidates : explainCandidates.filter(function (q) { return q.level >= 3 || q.misconception || q.isPrincipleDrill || q.paperOnly; }));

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

    if (rounds.length > 1 && !isPureDrill) {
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
        (q.scoringCriteria ? '<div class="ae-criteria">✅ <b>채점 기준:</b> ' + esc(q.scoringCriteria) + '</div>' : '') +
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
    html += renderAnswerSheets(list, prefs, profile);
    return html;
  }

  function renderAnswersOnlyHTML(rounds, prefs) {
    const list = Array.isArray(rounds) ? rounds : [rounds];
    return renderAnswerSheets(list, Object.assign({}, prefs || {}, { includeAnswers: true }), null);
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
    const imgs = Array.prototype.slice.call(printRoot.querySelectorAll('img'));
    const imgWait = imgs.length
      ? Promise.race([
          Promise.all(imgs.map(function (img) {
            const loaded = img.complete
              ? Promise.resolve()
              : new Promise(function (resolve) {
                  img.addEventListener('load', resolve, { once: true });
                  img.addEventListener('error', resolve, { once: true });
                });
            return loaded.then(function () {
              if (img.naturalWidth > 0 && typeof img.decode === 'function') {
                return img.decode().catch(function () {});
              }
            });
          })),
          new Promise(function (resolve) { setTimeout(resolve, 800); })
        ])
      : Promise.resolve();
    imgWait.then(function () {
      setTimeout(function () {
        global.print();
        setTimeout(function () { document.title = titlePrev; }, 500);
      }, 60);
    });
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
    renderQuestionCard: renderQuestionCard,
    renderBatchHTML: renderBatchHTML,
    renderAnswersOnlyHTML: renderAnswersOnlyHTML,
    triggerPrint: triggerPrint,
    triggerPrintAnswersOnly: triggerPrintAnswersOnly
  };
})(window);
