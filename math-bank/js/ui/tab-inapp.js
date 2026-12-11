/* =========================================================
   js/ui/tab-inapp.js · 2탭: 인앱풀기 (학습 단계 프리셋 바로 풀기 · 랜덤 출제 · 중도 종료 시 푼 문제 자동 저장)
   - 매 실행마다 새로운 랜덤 시드로 문항 생성 (학습지 PDF 출제와 동일 엔진)
   - choice / compare / keypad(숫자 키패드 + 텍스트 폴백) 전 문항 유형 지원
   - 완료 또는 중도 종료 시 지금까지 제출·채점한 문항만 오답노트와 통계 표에 자동 기록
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
    return String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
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
  let pendingScrollY = null;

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
      { id: 'stage1_concept', ico: '🌱', name: '1. 차시 개념', desc: '단원 8', calc: 0, calcStyle: 'mix', unit: 8, unitMode: 'concept', includeConcept: true, wrong: 0, wrongMode: 'variant' }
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
        ? {
            unitIds: scope.unitIds.slice(),
            unitLessonMap: cleanLessonMap,
            patternCounts: buildPatternCounts(recipe.unitMode || 'review', unitCount),
            arrangeMode: (recipe.unitMode === 'unitTest' || recipe.unitMode === 'miscTrap') ? 'zigzag' : 'warmup'
          }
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

  function buildConceptHTML(session) {
    if (!session.includeConcept || !session.unitIds || session.unitIds.length !== 1 || !MathBank.curriculum) return '';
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
    const u = normalizeAns(userAns);
    if (!u) return false;
    const a1 = normalizeAns(q.answer);
    const a2 = normalizeAns(q.answerDisplay);
    if (u === a1 || (a2 && u === a2)) return true;
    if (/^\d+$/.test(u) && /^\d+$/.test(a1) && Number(u) === Number(a1)) return true;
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
      answerUnit: q.answerUnit || '',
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
      if (UI.showToast) UI.showToast('출제할 문제가 없습니다. 단원·연산 범위를 확인해 주세요.');
      return;
    }

    const sessionId = 'INAPP-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
    const playedAt = new Date().toISOString();
    const solvedRecords = [];
    let flushedCount = 0;
    let qIdx = 0;
    let closed = false;
    let showConcept = false;
    let onKeyDownRef = null;

    function stopSpeech() {
      try { if (MathBank.speech && MathBank.speech.stop) MathBank.speech.stop(); } catch (_) {}
    }

    function speakText(text) {
      if (!text || !MathBank.speech || typeof MathBank.speech.speak !== 'function') return;
      MathBank.speech.speak(text, true);
    }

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
      if (onKeyDownRef) {
        global.removeEventListener('keydown', onKeyDownRef);
        onKeyDownRef = null;
      }
    }

    function close(fromPopState) {
      if (closed) return;
      closed = true;
      stopSpeech();
      detachKeyListener();
      global.removeEventListener('pagehide', onPageHide);
      flushSolvedRecords(false);
      root.innerHTML = '';
      if (UI.history && UI.history.unregisterModal) {
        UI.history.unregisterModal('inapp_solve', !!fromPopState);
      }
      if (opts.onDone) opts.onDone();
    }

    if (UI.history && UI.history.registerModal) {
      UI.history.registerModal('inapp_solve', close);
    }

    function renderSummary() {
      stopSpeech();
      detachKeyListener();
      flushSolvedRecords(true);

      let okN = 0, unsureN = 0, wrongN = 0;
      const wrongList = [];
      solvedRecords.forEach(function (r, idx) {
        if (r.result === 'wrong') {
          wrongN++;
          wrongList.push({ no: idx + 1, rec: r });
        } else if (r.result === 'unsure') {
          unsureN++;
          wrongList.push({ no: idx + 1, rec: r });
        } else {
          okN++;
        }
      });
      const total = solvedRecords.length || 1;
      const acc = Math.round(((okN + unsureN) / total) * 100);

      if (MathBank.sound) {
        if (acc >= 60 && MathBank.sound.playVictory) MathBank.sound.playVictory();
        if (acc >= 80 && MathBank.sound.burstConfetti) MathBank.sound.burstConfetti(32);
      }

      const wrongReviewHTML = !wrongList.length
        ? '<div class="ia-fb is-ok">🎉 모든 문제를 힌트 없이 한 번에 맞혔어요!</div>'
        : (
          '<div style="font-size:13px;font-weight:800;color:var(--ink-700);">🔁 오답노트 자동 등록 (' + wrongList.length + '문제)</div>' +
          '<div class="ia-wrong-review-list">' +
            wrongList.map(function (item) {
              const tag = item.rec.result === 'wrong' ? '✕ 틀림' : '△ 힌트 사용';
              const tagStyle = item.rec.result === 'wrong'
                ? 'background:var(--err-bg);color:var(--err-ink);'
                : 'background:var(--warn-bg);color:var(--warn-ink);';
              return (
                '<div class="ia-wrong-review-item">' +
                  '<div style="display:flex;justify-content:space-between;gap:6px;margin-bottom:3px;">' +
                    '<b>' + item.no + '번 문제</b>' +
                    '<span style="font-size:11px;font-weight:800;padding:1px 7px;border-radius:999px;' + tagStyle + '">' + tag + '</span>' +
                  '</div>' +
                  '<div style="color:var(--ink-700);">' + esc(stripHtml(item.rec.prompt).slice(0, 72)) + '</div>' +
                  '<div style="margin-top:3px;font-weight:800;color:var(--brand-700);">정답: ' + esc(item.rec.answer) + (item.rec.answerUnit ? (' ' + esc(item.rec.answerUnit)) : '') + '</div>' +
                '</div>'
              );
            }).join('') +
          '</div>'
        );

      root.innerHTML =
        '<div class="mb-modal-backdrop" id="ia-backdrop">' +
          '<div class="ia-modal-sheet" role="dialog" aria-modal="true" aria-label="인앱풀기 결과">' +
            '<div class="ia-modal-head">' +
              '<div class="ia-modal-head-row">' +
                '<h2 class="ia-modal-title">🎓 인앱풀기 완료 · ' + esc(child.name) + '</h2>' +
                '<button type="button" class="mb-icon-btn" id="ia-close-btn" aria-label="닫기">✕</button>' +
              '</div>' +
              '<div class="ia-prog-track"><div class="ia-prog-fill" style="width:100%;"></div></div>' +
            '</div>' +
            '<div class="ia-modal-body">' +
              '<div class="ia-res-hero">' +
                '<div style="font-size:13px;font-weight:700;color:var(--ink-500);">' + esc(session.title) + '</div>' +
                '<div class="ia-res-score tnum">' + acc + '점</div>' +
                '<div style="font-size:13px;color:var(--ink-700);font-weight:700;">' +
                  '총 ' + total + '문제 · O ' + okN + ' · △ ' + unsureN + ' · ✕ ' + wrongN +
                '</div>' +
                '<div style="font-size:12px;color:var(--ok-ink);font-weight:700;">✓ 오답노트와 통계 표에 자동 기록되었습니다.</div>' +
              '</div>' +
              wrongReviewHTML +
              '<div class="set-btn-row" style="margin-top:4px;">' +
                '<button type="button" class="mb-btn-soft" id="ia-btn-reroll">🎲 새 랜덤 문제 풀기</button>' +
                '<button type="button" class="mb-btn-primary" id="ia-btn-stats">📊 통계 보기</button>' +
              '</div>' +
              '<button type="button" class="mb-btn-surface mb-btn-block" id="ia-btn-done">닫기</button>' +
            '</div>' +
          '</div>' +
        '</div>';

      document.getElementById('ia-close-btn').addEventListener('click', function () { close(false); });
      document.getElementById('ia-btn-done').addEventListener('click', function () { close(false); });
      document.getElementById('ia-btn-stats').addEventListener('click', function () {
        close(false);
        if (opts.onGoStats) opts.onGoStats();
      });
      document.getElementById('ia-btn-reroll').addEventListener('click', function () {
        close(false);
        if (opts.onReplayRandom) opts.onReplayRandom();
      });
    }

    function renderQuestion() {
      stopSpeech();
      detachKeyListener();

      const q = qs[qIdx];
      let answered = false;
      let selectedVal = null;
      let typed = '';
      let hintIdx = 0;

      const pct = Math.round(((qIdx) / qs.length) * 100);
      const isChoice = q.inputType === 'choice' && Array.isArray(q.choices) && q.choices.length >= 2;
      const isCompare = q.inputType === 'compare';
      const isPureDigits = !isChoice && !isCompare && /^\d+$/.test(normalizeAns(q.answer));

      const visualHTML = (q.visual && MathBank.visuals && MathBank.visuals.render)
        ? MathBank.visuals.render(q.visual)
        : (q.drillHTML || '');

      const conceptHTML = buildConceptHTML(session);
      const hints = Array.isArray(q.hints) ? q.hints.filter(Boolean) : [];
      const unitObj = (q.unitId && MathBank.curriculum && MathBank.curriculum.getUnit)
        ? MathBank.curriculum.getUnit(q.unitId)
        : null;

      let inputHTML = '';
      if (isChoice) {
        inputHTML =
          '<div class="ia-choice-list" id="ia-choices">' +
            q.choices.map(function (c, i) {
              return (
                '<button type="button" class="ia-choice-btn" data-ia-choice="' + esc(c) + '">' +
                  '<span class="ia-choice-num">' + (CIRCLED_NUMS[i] || (i + 1)) + '</span>' +
                  '<span>' + esc(c) + '</span>' +
                '</button>'
              );
            }).join('') +
          '</div>' +
          '<button type="button" class="mb-btn-primary mb-btn-block" id="ia-submit-btn" disabled>✅ 정답 확인</button>';
      } else if (isCompare) {
        const cmpChoices = (Array.isArray(q.choices) && q.choices.length >= 2) ? q.choices : ['>', '=', '<'];
        inputHTML =
          '<div class="ia-compare-grid" id="ia-choices" style="grid-template-columns:repeat(' + cmpChoices.length + ',1fr);">' +
            cmpChoices.map(function (sym) {
              return '<button type="button" class="ia-compare-btn" data-ia-choice="' + esc(sym) + '">' + esc(sym) + '</button>';
            }).join('') +
          '</div>' +
          '<button type="button" class="mb-btn-primary mb-btn-block" id="ia-submit-btn" disabled>✅ 정답 확인</button>';
      } else if (isPureDigits) {
        inputHTML =
          '<div class="ia-num-display is-empty tnum" id="ia-num-disp">' +
            '<span id="ia-num-val">정답 입력</span>' +
            (q.answerUnit ? '<span class="ia-num-unit">' + esc(q.answerUnit) + '</span>' : '') +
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
            '<input type="text" class="mb-input" id="ia-text-input" placeholder="정답을 입력하세요' + (q.answerUnit ? (' (' + esc(q.answerUnit) + ')') : '') + '" autocomplete="off" />' +
          '</div>' +
          '<button type="button" class="mb-btn-primary mb-btn-block" id="ia-submit-btn">✅ 정답 확인</button>';
      }

      root.innerHTML =
        '<div class="mb-modal-backdrop" id="ia-backdrop">' +
          '<div class="ia-modal-sheet" role="dialog" aria-modal="true" aria-label="인앱 문제 풀기">' +
            '<div class="ia-modal-head">' +
              '<div class="ia-modal-head-row">' +
                '<h2 class="ia-modal-title">' + esc(session.title) + ' (' + (qIdx + 1) + ' / ' + qs.length + ')</h2>' +
                '<button type="button" class="mb-btn-surface mb-btn-sm" id="ia-close-btn" style="min-height:34px;padding:0 10px;font-size:12px;">✕ 끝내기</button>' +
              '</div>' +
              '<div class="ia-prog-track"><div class="ia-prog-fill" style="width:' + pct + '%;"></div></div>' +
            '</div>' +
            '<div class="ia-modal-body">' +
              '<div class="ia-meta-bar">' +
                '<div class="ia-tags">' +
                  '<span class="ia-tag">' + (q.sectionLabel || (q.isPureDrill ? '연산' : '단원')) + '</span>' +
                  (q.level ? '<span class="ia-tag">Lv.' + q.level + '</span>' : '') +
                  (unitObj ? '<span class="ia-tag">' + esc(unitObj.shortTitle) + '</span>' : '') +
                  (q._reviewTag ? '<span class="ia-tag is-wrong">🔁 ' + esc(q._reviewTag) + '</span>' : '') +
                '</div>' +
                '<button type="button" class="ia-tts-btn" id="ia-tts-btn">🔊 문제 듣기</button>' +
              '</div>' +
              (conceptHTML
                ? '<button type="button" class="mb-btn-soft mb-btn-sm" id="ia-concept-toggle" style="align-self:flex-start;">' + (showConcept ? '▲ 핵심 개념 접기' : '💡 핵심 개념 보기') + '</button>' +
                  '<div id="ia-concept-wrap"' + (showConcept ? '' : ' style="display:none;"') + '>' + conceptHTML + '</div>'
                : '') +
              '<div class="ia-q-card">' +
                '<div class="ia-q-prompt">' + (q.prompt || '문제를 풀어 보세요.') + '</div>' +
                (visualHTML ? '<div class="ia-q-visual">' + visualHTML + '</div>' : '') +
              '</div>' +
              (hints.length
                ? '<button type="button" class="mb-btn-surface mb-btn-sm" id="ia-hint-btn" style="align-self:flex-start;">💡 힌트 보기 (0/' + hints.length + ')</button>' +
                  '<div class="ia-hint-box" id="ia-hint-box" style="display:none;"></div>'
                : '') +
              '<div id="ia-input-area" style="display:flex;flex-direction:column;gap:8px;">' + inputHTML + '</div>' +
              '<div id="ia-result-area" style="display:none;flex-direction:column;gap:8px;">' +
                '<div class="ia-fb" id="ia-fb"></div>' +
                '<div class="ia-exp-box" id="ia-exp"></div>' +
                '<button type="button" class="mb-btn-primary mb-btn-block" id="ia-next-btn">' + (qIdx + 1 < qs.length ? '➡️ 다음 문제' : '🎓 결과 보기') + '</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      document.getElementById('ia-close-btn').addEventListener('click', function () { close(false); });
      document.getElementById('ia-backdrop').addEventListener('click', function (e) {
        if (e.target.id === 'ia-backdrop') close(false);
      });

      document.getElementById('ia-tts-btn').addEventListener('click', function () {
        speakText(q.speechText || stripHtml(q.prompt));
      });

      const conceptBtn = document.getElementById('ia-concept-toggle');
      const conceptWrap = document.getElementById('ia-concept-wrap');
      if (conceptBtn && conceptWrap) {
        conceptBtn.addEventListener('click', function () {
          showConcept = !showConcept;
          conceptWrap.style.display = showConcept ? 'block' : 'none';
          conceptBtn.textContent = showConcept ? '▲ 핵심 개념 접기' : '💡 핵심 개념 보기';
        });
      }

      const hintBtn = document.getElementById('ia-hint-btn');
      const hintBox = document.getElementById('ia-hint-box');
      if (hintBtn && hintBox && hints.length) {
        hintBtn.addEventListener('click', function () {
          if (answered) return;
          const h = hints[Math.min(hintIdx, hints.length - 1)];
          if (hintIdx < hints.length) hintIdx++;
          hintBtn.textContent = '💡 힌트 보기 (' + hintIdx + '/' + hints.length + ')';
          hintBox.style.display = 'block';
          hintBox.textContent = '💡 ' + h;
          if (MathBank.sound && MathBank.sound.playHint) MathBank.sound.playHint();
        });
      }

      function gradeSubmission(userAns) {
        if (answered) return;
        if (!normalizeAns(userAns)) return;
        answered = true;
        stopSpeech();

        const ok = isCorrectAnswer(userAns, q);
        const usedHint = hintIdx > 0;
        const outcome = ok ? (usedHint ? 'unsure' : 'correct') : 'wrong';

        // 제출·채점이 완료된 문항만 즉시 기록 (중도 종료 시 이 배열만 저장됨)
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

        const ansDisp = (q.answerDisplay != null && q.answerDisplay !== '') ? String(q.answerDisplay) : String(q.answer || '');
        const ansWithUnit = ansDisp + (q.answerUnit && ansDisp.indexOf(q.answerUnit) === -1 ? (' ' + q.answerUnit) : '');

        if (outcome === 'correct') {
          if (MathBank.sound && MathBank.sound.playCorrect) MathBank.sound.playCorrect();
          fbEl.className = 'ia-fb is-ok';
          fbEl.textContent = '🎉 정답이에요!';
        } else if (outcome === 'unsure') {
          if (MathBank.sound && MathBank.sound.playCorrect) MathBank.sound.playCorrect();
          fbEl.className = 'ia-fb is-unsure';
          fbEl.textContent = '👏 힌트를 보고 맞혔어요! (복습 대상 △ 기록)';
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
        });
        submitBtn.addEventListener('click', function () {
          gradeSubmission(selectedVal);
        });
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
      }

      document.getElementById('ia-next-btn').addEventListener('click', function () {
        qIdx++;
        if (qIdx >= qs.length) renderSummary();
        else renderQuestion();
      });
    }

    renderQuestion();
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

    if (sc.unitGrade !== grade && MathBank.gradeLoader && !MathBank.gradeLoader.isLoaded(sc.unitGrade) && loadingUnitGrade !== sc.unitGrade) {
      loadingUnitGrade = sc.unitGrade;
      MathBank.gradeLoader.ensureGrade(sc.unitGrade).finally(function () {
        loadingUnitGrade = null;
        ctx.rerender();
      });
    }

    const uGrade = Number(sc.unitGrade || grade);
    const sem1 = uGrade + '-1';
    const sem2 = uGrade + '-2';
    const allUnits = MathBank.curriculum ? MathBank.curriculum.getReadyUnitsByGrade(uGrade) : [];
    const semUnits = allUnits.filter(function (u) { return u.semester === sc.unitSemester; });
    const selectedUnitObjs = sc.unitIds.map(function (uid) {
      return MathBank.curriculum ? MathBank.curriculum.getUnit(uid) : null;
    }).filter(Boolean);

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

    const activeWrongNotes = MathBank.state.getWrongNotesForChild(child.id, { grade: grade, status: 'all' });
    const recentInApp = (MathBank.state.getSolveEventsForChild(child.id) || [])
      .filter(function (ev) { return ev && ev.source === 'math_bank_inapp'; })
      .slice(0, 5);

    const selectedLessonCount = (sc.unitIds || []).reduce(function (sum, uid) {
      const arr = sc.unitLessonMap && Array.isArray(sc.unitLessonMap[uid]) ? sc.unitLessonMap[uid] : [];
      return sum + arr.length;
    }, 0);
    const scopeSummary = selectedUnitObjs.length
      ? (uGrade + '학년 · ' + selectedUnitObjs.length + '단원' + (selectedLessonCount > 0 ? (' · ' + selectedLessonCount + '차시') : ' · 전체차시'))
      : '단원 미선택';

    function launchPreset(rc) {
      const session = buildInAppRoundForPreset(child, sc, rc);
      openInAppSolveModal({
        child: child,
        session: session,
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

    function launchCalcOnly() {
      if (!sc.calcTopicIds.length) {
        if (UI.showToast) UI.showToast('연산 유형을 1개 이상 선택해 주세요.');
        return;
      }
      const rc = {
        id: 'calc_quick',
        ico: '🧮',
        name: grade + '학년 연산 드릴',
        calc: 10,
        calcStyle: sc.calcStyle || 'mix',
        unit: 0,
        wrong: 0,
        includeConcept: false
      };
      launchPreset(rc);
    }

    const presetsHTML = recipes.map(function (rc) {
      return (
        '<button type="button" class="ia-preset-btn" data-ia-preset="' + esc(rc.id) + '">' +
          '<div class="ia-preset-top">' +
            '<span class="ia-preset-ico">' + esc(rc.ico) + '</span>' +
            '<span class="ia-preset-play">▶ 풀기</span>' +
          '</div>' +
          '<div class="ia-preset-name">' + esc(rc.name) + '</div>' +
          '<div class="ia-preset-desc">' + esc(rc.desc) + '</div>' +
        '</button>'
      );
    }).join('');

    const lessonsSectionHTML = !selectedUnitObjs.length ? '' : (
      '<div class="sb-step-box">' +
        '<div class="sb-step-cap"><span>차시 선택</span><span>미선택 시 단원 전체</span></div>' +
        selectedUnitObjs.map(function (u) {
          const lessons = Array.isArray(u.lessons) ? u.lessons : [];
          if (!lessons.length) return '';
          const picked = (sc.unitLessonMap && Array.isArray(sc.unitLessonMap[u.id])) ? sc.unitLessonMap[u.id] : [];
          const isAll = picked.length === 0;
          return (
            '<div class="sb-lesson-group">' +
              '<div class="sb-lesson-hd">' +
                '<span>' + esc(u.semester + ' · ' + u.shortTitle) + '</span>' +
                '<button type="button" class="mb-chip' + (isAll ? ' is-selected' : '') + '" data-ia-lesson-all="' + esc(u.id) + '" style="min-height:28px;padding:0 9px;font-size:11.5px;">전체 차시</button>' +
              '</div>' +
              '<div class="sb-chip-wrap">' +
                lessons.map(function (l, lIdx) {
                  const on = picked.indexOf(l.id) !== -1;
                  return '<button type="button" class="sb-lesson-chip' + (on ? ' is-selected' : '') + '" data-ia-lesson-uid="' + esc(u.id) + '" data-ia-lesson-id="' + esc(l.id) + '">' + (lIdx + 1) + '차시 · ' + esc(l.title) + '</button>';
                }).join('') +
              '</div>' +
            '</div>'
          );
        }).join('') +
      '</div>'
    );

    const calcBodyHTML = !sc.openCalcPanel ? '' : (
      '<div class="sb-acc-body">' +
        '<div class="mb-seg" style="margin-top:8px;">' +
          [['mix', '가로·세로 혼합'], ['horiz', '가로셈'], ['vert', '세로셈']].map(function (pair) {
            return '<button type="button" class="mb-seg-btn' + (sc.calcStyle === pair[0] ? ' is-active' : '') + '" data-ia-cstyle="' + pair[0] + '">' + pair[1] + '</button>';
          }).join('') +
        '</div>' +
        catOrder.map(function (cat) {
          return (
            '<div>' +
              '<div class="sb-cat-title">' + esc(cat) + '</div>' +
              '<div class="sb-chip-wrap">' +
                calcByCat[cat].map(function (t) {
                  const sel = sc.calcTopicIds.indexOf(t.id) !== -1;
                  return '<button type="button" class="mb-chip' + (sel ? ' is-selected' : '') + '" data-ia-ctopic="' + esc(t.id) + '">' + esc(t.shortLabel || t.label) + '</button>';
                }).join('') +
              '</div>' +
            '</div>'
          );
        }).join('') +
        '<button type="button" class="mb-btn-primary mb-btn-block" id="ia-btn-calc-only" style="margin-top:4px;">🧮 선택한 연산 10문제 바로 풀기</button>' +
      '</div>'
    );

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

    container.innerHTML =
      '<section class="mb-card">' +
        '<div class="mb-card-head">' +
          '<h2 class="mb-card-title">🎯 학습 단계 프리셋 바로 풀기</h2>' +
          '<button type="button" class="mb-btn-surface mb-btn-sm" id="ia-edit-recipes" style="min-height:28px;padding:0 9px;font-size:11.5px;">⚙️ 편집</button>' +
        '</div>' +
        '<div style="font-size:12.5px;color:var(--ink-500);line-height:1.45;margin-bottom:10px;">' +
          '프리셋을 누르면 <b>매번 새로운 랜덤 문제</b>로 바로 풀기를 시작합니다. 중간에 닫아도 푼 문제까지 오답노트·통계에 자동 저장됩니다.' +
        '</div>' +
        '<div class="ia-preset-grid">' + presetsHTML + '</div>' +
        (activeWrongNotes.length > 0
          ? '<button type="button" class="ia-wrong-banner" id="ia-btn-wrong-only">' +
              '<span>🔁 ' + esc(child.name) + ' 오답노트 집중 풀기 (보유 ' + activeWrongNotes.length + '건)</span>' +
              '<span>▶ 시작</span>' +
            '</button>'
          : '') +
      '</section>' +

      '<section class="mb-card">' +
        '<div class="mb-card-head">' +
          '<h2 class="mb-card-title">📘 단원 · 차시 범위</h2>' +
          '<span class="mb-card-sub tnum">' + esc(scopeSummary) + '</span>' +
        '</div>' +
        '<div class="sb-step-box" style="margin-bottom:8px;">' +
          '<div class="sb-step-cap"><span>학년 · 학기</span></div>' +
          '<div class="mb-seg">' +
            [1, 2, 3].map(function (g) {
              return '<button type="button" class="mb-seg-btn' + (uGrade === g ? ' is-active' : '') + '" data-ia-ugrade="' + g + '">' + g + '학년</button>';
            }).join('') +
          '</div>' +
          '<div class="mb-seg">' +
            '<button type="button" class="mb-seg-btn' + (sc.unitSemester === sem1 ? ' is-active' : '') + '" data-ia-usem="' + sem1 + '">' + uGrade + '학년 1학기</button>' +
            '<button type="button" class="mb-seg-btn' + (sc.unitSemester === sem2 ? ' is-active' : '') + '" data-ia-usem="' + sem2 + '">' + uGrade + '학년 2학기</button>' +
          '</div>' +
        '</div>' +
        '<div class="sb-step-box" style="margin-bottom:8px;">' +
          '<div class="sb-step-cap"><span>단원 선택 (복수 선택 가능)</span><span class="tnum">' + sc.unitIds.length + '개 선택</span></div>' +
          (loadingUnitGrade === uGrade
            ? '<div class="mb-empty-box" style="padding:14px;">⏳ ' + uGrade + '학년 단원을 불러오는 중입니다...</div>'
            : (semUnits.length
                ? '<div class="sb-chip-wrap">' +
                    semUnits.map(function (u) {
                      const sel = sc.unitIds.indexOf(u.id) !== -1;
                      const pickedCnt = (sc.unitLessonMap && Array.isArray(sc.unitLessonMap[u.id])) ? sc.unitLessonMap[u.id].length : 0;
                      const badge = sel && pickedCnt > 0 ? (' (' + pickedCnt + '차시)') : '';
                      return '<button type="button" class="mb-chip' + (sel ? ' is-selected' : '') + '" data-ia-uid="' + esc(u.id) + '">' + esc(u.shortTitle) + badge + '</button>';
                    }).join('') +
                  '</div>'
                : '<div class="mb-empty-box" style="padding:14px;">' + uGrade + '학년 단원 데이터 준비 중입니다. (연산 풀기는 아래에서 바로 가능해요)</div>')) +
        '</div>' +
        lessonsSectionHTML +
      '</section>' +

      '<section class="sb-acc">' +
        '<button type="button" class="sb-acc-head" id="ia-toggle-calc">' +
          '<div class="sb-acc-left">' +
            '<span class="sb-acc-title">🧮 연산 유형 설정 · 연산만 풀기</span>' +
            '<span class="sb-acc-badge tnum">' + sc.calcTopicIds.length + '유형 선택</span>' +
          '</div>' +
          '<span>' + (sc.openCalcPanel ? '▲' : '▼') + '</span>' +
        '</button>' +
        calcBodyHTML +
      '</section>' +

      historyHTML;

    restoreScrollLock();

    container.querySelectorAll('[data-ia-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const rc = recipes.find(function (x) { return x.id === btn.getAttribute('data-ia-preset'); });
        if (rc) launchPreset(rc);
      });
    });

    const wrongBtn = document.getElementById('ia-btn-wrong-only');
    if (wrongBtn) wrongBtn.addEventListener('click', launchWrongOnly);

    const calcOnlyBtn = document.getElementById('ia-btn-calc-only');
    if (calcOnlyBtn) calcOnlyBtn.addEventListener('click', launchCalcOnly);

    const editBtn = document.getElementById('ia-edit-recipes');
    if (editBtn) {
      editBtn.addEventListener('click', function () {
        if (UI.settingsModal && UI.settingsModal.open) UI.settingsModal.open({ onDone: ctx.rerender });
      });
    }

    container.querySelectorAll('[data-ia-ugrade]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        captureScrollLock();
        const nextG = Number(btn.getAttribute('data-ia-ugrade'));
        if (nextG === sc.unitGrade) return;
        sc.unitGrade = nextG;
        sc.unitSemester = nextG + '-1';
        sc.unitIds = [];
        sc.unitLessonMap = {};
        persistScopeStore();
        if (MathBank.gradeLoader && !MathBank.gradeLoader.isLoaded(nextG)) {
          loadingUnitGrade = nextG;
          ctx.rerender();
          MathBank.gradeLoader.ensureGrade(nextG).finally(function () {
            loadingUnitGrade = null;
            const list = MathBank.curriculum ? MathBank.curriculum.getReadyUnitsByGrade(nextG) : [];
            if (list.length) {
              sc.unitIds = [list[0].id];
              sc.unitSemester = list[0].semester;
              persistScopeStore();
            }
            ctx.rerender();
          });
        } else {
          const list = MathBank.curriculum ? MathBank.curriculum.getReadyUnitsByGrade(nextG) : [];
          if (list.length) {
            sc.unitIds = [list[0].id];
            sc.unitSemester = list[0].semester;
          }
          persistScopeStore();
          ctx.rerender();
        }
      });
    });

    container.querySelectorAll('[data-ia-usem]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        captureScrollLock();
        sc.unitSemester = btn.getAttribute('data-ia-usem');
        persistScopeStore();
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-ia-uid]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        captureScrollLock();
        const uid = btn.getAttribute('data-ia-uid');
        const idx = sc.unitIds.indexOf(uid);
        if (idx >= 0) {
          sc.unitIds.splice(idx, 1);
          if (sc.unitLessonMap) delete sc.unitLessonMap[uid];
        } else {
          sc.unitIds.push(uid);
        }
        persistScopeStore();
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-ia-lesson-all]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        captureScrollLock();
        const uid = btn.getAttribute('data-ia-lesson-all');
        if (sc.unitLessonMap) delete sc.unitLessonMap[uid];
        persistScopeStore();
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-ia-lesson-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        captureScrollLock();
        const uid = btn.getAttribute('data-ia-lesson-uid');
        const lid = btn.getAttribute('data-ia-lesson-id');
        if (!sc.unitLessonMap) sc.unitLessonMap = {};
        if (!Array.isArray(sc.unitLessonMap[uid])) sc.unitLessonMap[uid] = [];
        const arr = sc.unitLessonMap[uid];
        const idx = arr.indexOf(lid);
        if (idx >= 0) arr.splice(idx, 1);
        else arr.push(lid);
        if (!arr.length) delete sc.unitLessonMap[uid];
        persistScopeStore();
        ctx.rerender();
      });
    });

    const toggleCalcBtn = document.getElementById('ia-toggle-calc');
    if (toggleCalcBtn) {
      toggleCalcBtn.addEventListener('click', function () {
        captureScrollLock();
        sc.openCalcPanel = !sc.openCalcPanel;
        persistScopeStore();
        ctx.rerender();
      });
    }

    container.querySelectorAll('[data-ia-cstyle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        captureScrollLock();
        sc.calcStyle = btn.getAttribute('data-ia-cstyle');
        persistScopeStore();
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-ia-ctopic]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        captureScrollLock();
        const tid = btn.getAttribute('data-ia-ctopic');
        const idx = sc.calcTopicIds.indexOf(tid);
        if (idx >= 0) sc.calcTopicIds.splice(idx, 1);
        else sc.calcTopicIds.push(tid);
        persistScopeStore();
        ctx.rerender();
      });
    });
  }

  UI.tabInApp = {
    render: renderInAppTab,
    openModal: openInAppSolveModal
  };
})(window);
