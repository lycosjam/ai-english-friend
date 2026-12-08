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
    if (!ss.activeTab) ss.activeTab = ss.source === 'wrong' ? 'wrong' : 'quick';
    // 외부 진입(오답노트 버튼 / 단원학습 버튼)과의 source <-> activeTab 동기화
    if (ss.source === 'wrong' && ss.activeTab !== 'wrong') ss.activeTab = 'wrong';
    if (ss.source !== 'wrong' && ss.activeTab === 'wrong') ss.activeTab = 'quick';

    if (!ss.quickRecipe) ss.quickRecipe = 'review';
    if (!ss.quickCount) ss.quickCount = 12;
    if (!ss.patternCounts) ss.patternCounts = { concept: 3, basic: 4, repr: 2, misc: 2, word: 1, adv: 2 };
    if (!ss.arrangeMode) ss.arrangeMode = 'warmup';
    if (!ss.wrongFilter) ss.wrongFilter = 'all';
    if (!Array.isArray(ss.selectedWrongKeys)) ss.selectedWrongKeys = [];
    if (!ss.wrongRepeatMult) ss.wrongRepeatMult = 2;
    if (ss.wrongMixReview == null) ss.wrongMixReview = false;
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
    const ss = S.sheetState;
    const isWrongTab = ss.activeTab === 'wrong';
    const isCustomTab = ss.activeTab === 'custom';
    const isQuickTab = !isWrongTab && !isCustomTab;

    let rounds = [];
    let pdfPrefs = {
      includeConcept: ss.includeConcept,
      includeAnswers: ss.includeAnswers,
      explainMode: 'hard',
      showLevelBadge: true,
      showUnitBadge: ss.showUnitBadge && ss.unitIds.length > 1,
      enableSlotTools: !isWrongTab
    };
    let sidebarBlocksHTML = '';
    let emptyPreviewHTML = '<div class="empty-preview">문항 수를 1개 이상 선택해 주세요.</div>';
    let toolbarTitle = '📄 A4 컬러 학습지 미리보기';
    let currentSig = '';
    let activeLessonMap = null;

    if (isWrongTab) {
      toolbarTitle = '🎯 오답 유형 분석 · 맞춤 재출제 미리보기';
      const allGroups = MathBank.engine.getGroupedWrongStats(allWrong);
      const nowMs = Date.now();
      const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;

      const filteredGroups = allGroups.filter(function (g) {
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
      // 선택 키 목록 정리 (비어있으면 필터된 그룹 전체 자동 선택)
      let activeSelectedKeys = ss.selectedWrongKeys.filter(function (k) { return validGroupKeys.indexOf(k) !== -1; });
      if (!activeSelectedKeys.length && validGroupKeys.length > 0 && !ss._explicitEmptyWrong) {
        activeSelectedKeys = validGroupKeys.slice();
        ss.selectedWrongKeys = activeSelectedKeys.slice();
      }

      const chosenGroups = filteredGroups.filter(function (g) { return activeSelectedKeys.indexOf(g.groupKey) !== -1; });
      const chosenNotes = [];
      chosenGroups.forEach(function (g) {
        if (g.items && g.items.length) chosenNotes.push(g.items[0]);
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

      const repeatCnt = allGroups.filter(function (g) { return g.totalWrongCount >= 2; }).length;
      const miscCnt = allGroups.filter(function (g) { return g.misconception; }).length;

      emptyPreviewHTML =
        '<div class="empty-preview empty-wrong-preview">' +
          '<div class="ec-ico">🎯</div>' +
          '<h3>' + (allWrong.length === 0 ? '아직 저장된 오답이 없어요!' : '재출제할 오답 유형을 체크해 주세요.') + '</h3>' +
          '<p>인앱에서 틀린 문제나 <b>[👩‍👧 부모 확인용 정답표]</b>에서 체크한 틀린 번호가<br/>여기에 유형별로 자동 집계되어 <b>같은 유형 · 다른 숫자</b>로 재출제돼요.</p>' +
          (allWrong.length === 0 ? '<div style="margin-top:14px;"><button class="btn btn-primary" id="sh-go-learn">📘 단원 학습하러 가기</button></div>' : '') +
        '</div>';

      const groupCardsHTML = filteredGroups.length
        ? '<div class="sh3-wlist">' +
            filteredGroups.map(function (g) {
              const checked = activeSelectedKeys.indexOf(g.groupKey) !== -1;
              const u = g.unitId ? MathBank.curriculum.getUnit(g.unitId) : null;
              const unitLbl = u ? (u.emoji + ' ' + u.shortTitle) : (g.isPrincipleDrill ? '🧠 원리 연산' : '⚡ 순수 연산');
              const isHot = g.totalWrongCount >= 2;
              return (
                '<label class="sh3-wcard' + (checked ? ' is-checked' : '') + '">' +
                  '<input type="checkbox" data-w-gkey="' + A.esc(g.groupKey) + '"' + (checked ? ' checked' : '') + '/>' +
                  '<div class="sh3-wc-body">' +
                    '<div class="sh3-wc-meta">' +
                      '<span class="sh3-wc-unit">' + A.esc(unitLbl) + '</span>' +
                      '<span class="sh3-wc-pat">' + A.esc(g.patternLabel) + '</span>' +
                      '<span class="sh3-wc-cnt' + (isHot ? ' is-hot' : '') + '">' + (isHot ? '🔥 ' : '') + '오답 ' + g.totalWrongCount + '회</span>' +
                    '</div>' +
                    '<div class="sh3-wc-prompt">' + A.esc(g.samplePrompt || '유형 문제') + '</div>' +
                  '</div>' +
                '</label>'
              );
            }).join('') +
          '</div>'
        : '<div class="cs-empty-hint">선택한 필터 조건에 맞는 오답 유형이 없어요.</div>';

      sidebarBlocksHTML = allWrong.length > 0
        ? '<div class="cs-block">' +
            '<div class="cs-label-row">' +
              '<span class="cs-label">1. 취약 유형 필터</span>' +
              '<span class="total-badge rose">' + chosenGroups.length + ' / ' + filteredGroups.length + '종 선택</span>' +
            '</div>' +
            '<div class="simple-chip-wrap">' +
              '<button class="simple-chip sm' + (ss.wrongFilter === 'all' ? ' active' : '') + '" data-sh-wflt="all">전체 (' + allGroups.length + ')</button>' +
              '<button class="simple-chip sm' + (ss.wrongFilter === 'repeat' ? ' active' : '') + '" data-sh-wflt="repeat">🔥 2회+ 반복 (' + repeatCnt + ')</button>' +
              '<button class="simple-chip sm' + (ss.wrongFilter === 'misc' ? ' active' : '') + '" data-sh-wflt="misc">🔍 오개념 (' + miscCnt + ')</button>' +
              '<button class="simple-chip sm' + (ss.wrongFilter === 'recent' ? ' active' : '') + '" data-sh-wflt="recent">🆕 최근 7일</button>' +
            '</div>' +
            '<div class="sh-quick-row">' +
              '<button type="button" class="sh-quick-btn" id="sh-w-selall">현재 목록 전체 선택</button>' +
              '<button type="button" class="sh-quick-btn" id="sh-w-clear">선택 해제</button>' +
            '</div>' +
            groupCardsHTML +
          '</div>' +

          '<div class="cs-block">' +
            '<div class="cs-label">2. 유형당 변형 출제 배수</div>' +
            '<div class="seg2" style="grid-template-columns:repeat(4,1fr);">' +
              [1, 2, 3, 'exact'].map(function (m) {
                const active = ss.wrongRepeatMult === m;
                const lbl = m === 'exact' ? '1배(그대로)' : ('×' + m + '배수');
                return '<button class="seg-btn' + (active ? ' active' : '') + '" data-sh-wmult="' + m + '">' + lbl + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +

          '<div class="sh3-wmix-box">' +
            '<label class="sh3-wmix-lbl"><input type="checkbox" id="sh-wmix"' + (ss.wrongMixReview ? ' checked' : '') + '/> 오답 60% + 유사 단원 복습 40% 혼합</label>' +
            '<div class="sh3-wmix-sub">틀린 유형만 계속 풀며 지치지 않도록 같은 단원 기본 문제를 섞어줘요.</div>' +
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
        : '<div class="cs-block"><div class="cs-empty-hint">아직 저장된 오답이 없어요.<br/>단원 학습에서 틀리거나 정답표에서 체크한 오답이 유형별로 모여요.</div></div>';
    } else {
      const allReady = MathBank.curriculum.getReadyUnits() || [];
      if (!ss.unitIds.length && allReady.length) ss.unitIds = [allReady[0].id];
      ss.unitIds = getOrderedUnitIds(ss.unitIds);
      activeLessonMap = buildActiveLessonMap(ss.unitIds, ss.lessonMap);

      const activePatternCounts = isQuickTab
        ? buildCountsFromRecipe(ss.quickRecipe, ss.quickCount)
        : Object.assign({}, ss.patternCounts);
      const activeRecipeObj = QUICK_RECIPES.find(function (r) { return r.id === ss.quickRecipe; }) || QUICK_RECIPES[1];
      const activeArrange = isQuickTab ? activeRecipeObj.arrangeMode : ss.arrangeMode;
      const totalQ = sumPatternCounts(activePatternCounts);

      currentSig = makeConfigSig(ss, activePatternCounts, activeArrange);

      if (totalQ > 0) {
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
        toolbarTitle = '⚡ 빠른 구성 A4 학습지 미리보기';
        sidebarBlocksHTML =
          renderUnitSelectorHTML(ss) +
          '<div class="cs-block">' +
            '<div class="cs-label">2. 학습 목적 레시피 (원클릭 구성)</div>' +
            '<div class="sh3-recipe-grid">' +
              QUICK_RECIPES.map(function (r) {
                return '<button type="button" class="sh3-recipe-card' + (ss.quickRecipe === r.id ? ' active' : '') + '" data-sh-recipe="' + r.id + '">' +
                  '<span class="sh3-rc-title">' + r.emoji + ' ' + A.esc(r.name) + '</span>' +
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
            '<button class="btn btn-soft btn-sm" id="sh-reroll">🎲 새 조합' + (lockedCount ? ' (🔒' + lockedCount + ')' : '') + '</button>' +
          '</div>';
      } else {
        toolbarTitle = '🧩 유형 맞춤 배치 A4 학습지 미리보기';
        const patStats = MathBank.engine.getPatternGroupStats({
          unitIds: ss.unitIds,
          unitLessonMap: activeLessonMap
        });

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
                      '<span class="sh3-pal-name">' + pg.emoji + ' ' + A.esc(pg.label) + '</span>' +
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
            '<div class="cs-label">3. 직관적 문제 배치 흐름</div>' +
            '<div class="sh3-arr-grid">' +
              ARRANGE_MODES.map(function (m) {
                return '<button type="button" class="sh3-arr-btn' + (ss.arrangeMode === m.id ? ' active' : '') + '" data-sh-arr="' + m.id + '">' + m.label + '</button>';
              }).join('') +
            '</div>' +
            '<div class="cs-mini-note" style="margin-top:5px;">미리보기 문항 우측 상단 <b>🔒/🔄/🔀/↑↓/✕</b>로 개별 고정·교체할 수 있어요.</div>' +
          '</div>' +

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
            '<button class="btn btn-soft btn-sm" id="sh-reroll">🎲 새 조합' + (lockedCount ? ' (🔒' + lockedCount + ')' : '') + '</button>' +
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
              '<h1>🖨️ 학습지 만들기</h1>' +
              '<p>빠른 원클릭 구성부터 유형 맞춤 배치·오답 분석 재출제까지 한곳에서 제작해요.</p>' +
            '</div>' +

            '<div class="sh3-tabs">' +
              '<button class="sh3-tab' + (isQuickTab ? ' active' : '') + '" data-sh-tab="quick">⚡ 빠른 구성</button>' +
              '<button class="sh3-tab' + (isCustomTab ? ' active is-custom' : '') + '" data-sh-tab="custom">🧩 유형 배치</button>' +
              '<button class="sh3-tab' + (isWrongTab ? ' active is-wrong' : '') + '" data-sh-tab="wrong">🎯 오답 분석' + (allWrong.length ? '(' + allWrong.length + ')' : '') + '</button>' +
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
                (rounds.length ? '<button class="btn btn-gold btn-sm" id="sh-parent-ans">👩‍👧 정답표 · 채점</button>' : '') +
                '<span class="ptb-tip">인쇄 시 [PDF로 저장] · [배경 그래픽 켜기]</span>' +
              '</div>' +
            '</div>' +
            '<div class="preview-paper-stream" id="preview-stream">' + previewHTML + '</div>' +
          '</section>' +
        '</div>' +
      '</div>';

    A.bindTopNav();
    if (A.bindPreviewZoom) A.bindPreviewZoom();

    /* 상단 3탭 전환 */
    A.appRoot.querySelectorAll('[data-sh-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextTab = btn.getAttribute('data-sh-tab');
        if (!nextTab || nextTab === ss.activeTab) return;
        MathBank.sound.playTap();
        ss.activeTab = nextTab;
        ss.source = nextTab === 'wrong' ? 'wrong' : 'curriculum';
        if (nextTab === 'wrong') ss._explicitEmptyWrong = false;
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
        const list = ss.semester === 'all' ? MathBank.curriculum.getReadyUnits() : MathBank.curriculum.getReadyUnits(ss.semester);
        ss.unitIds = list.length ? [list[0].id] : [DEFAULT_UNIT];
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
          if (ss.unitIds.length > 1) {
            ss.unitIds.splice(idx, 1);
            delete ss.lessonMap[uid];
          }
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
        if (!isWrongTab && ss.customSlots && ss.customSlots.lockedMap && ss.customSlots.questions) {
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
      MathBank.pdfSheet.triggerPrint(rounds, st.profile, pdfPrefs);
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
