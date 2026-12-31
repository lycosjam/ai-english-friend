/* =========================================================
   math-world/js/bridge/bank-report-unit.js · math-bank 외부 결과 분리 전송 & 단원 퀴즈 폴백 모달
   - WorldApp._bridgeParts.reportUnit 등록 (bank-cloud.js 직후, bank-bridge.js 직전 로드)
   - [추가] reportSingleQuestion: 마을 직업탐험 1문제 풀이를 아이별·일별 1건으로 누적 집계 전송
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const parts = (WorldApp._bridgeParts = WorldApp._bridgeParts || {});

  const dailySingleFallbackStore = {};

  function getCloud() {
    return parts.cloud || {};
  }

  function escHtml(s) {
    const cloud = getCloud();
    if (typeof cloud.escHtml === 'function') return cloud.escHtml(s);
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getActiveChildId() {
    const cloud = getCloud();
    if (typeof cloud.getActiveChildId === 'function') return cloud.getActiveChildId();
    return 'p1';
  }

  function getLocalYMD(dateObj) {
    const d = dateObj || new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return String(y) + m + day;
  }

  function sendExternalReport(payload) {
    const MB = global.MathBank;
    if (!MB || !MB.interop || typeof MB.interop.reportExternalResult !== 'function') {
      return Promise.resolve({ ok: false, reason: 'interop_unavailable' });
    }
    return Promise.resolve(MB.interop.reportExternalResult(payload)).catch(function () {
      return { ok: false, reason: 'report_error' };
    });
  }

  function reportMountainClear(session) {
    if (!session || !Array.isArray(session.questions) || !session.questions.length) {
      return Promise.resolve({ ok: false, reason: 'empty_session' });
    }
    const stage = session.stage || {};
    const wrongMap = session.wrongMap || {};
    const childId = session.profileId || getActiveChildId();
    const grade = Number(session.bankGrade || session.grade || stage.grade || 1);
    const playedAt = new Date().toISOString();
    const baseSid = String(session.createdAt || Date.now());

    const calcItems = [];
    const unitItems = [];

    const MB = global.MathBank;
    const inferUnitId = (MB && MB.interop && typeof MB.interop.inferUnitIdFromItem === 'function')
      ? MB.interop.inferUnitIdFromItem
      : function (it) { return (it && it.unitId) || null; };
    const buildTitle = (MB && MB.interop && typeof MB.interop.buildSessionTitle === 'function')
      ? MB.interop.buildSessionTitle
      : function (src, items, fb, g) { return fb || (g + '학년 풀이'); };

    session.questions.forEach(function (q, idx) {
      const wasWrong = !!wrongMap[idx];
      if (q.kind === 'unit') {
        // 임시 대체(오프라인/오류) 문항은 실제 단원 통계를 오염시키지 않도록 제외
        if (q.isFallbackUnit || String(q.unitId || '').indexOf('fallback_') === 0) return;
        const resolvedUnitId = inferUnitId(q) || q.unitId || null;
        const resolvedLessonId = q.lessonId || (Array.isArray(q.lessonIds) && q.lessonIds[0]) || null;
        unitItems.push({
          kind: 'unit',
          grade: Number(q.grade || (resolvedUnitId ? String(resolvedUnitId).split('-')[0] : grade) || grade),
          drillTopicId: null,
          drillStyle: null,
          unitId: resolvedUnitId,
          lessonId: resolvedLessonId,
          templateId: q.templateId || null,
          level: Number(q.level || 1),
          misconception: !!q.misconception,
          patternType: q.patternType || '',
          fp: q.fp || ('mw_mtn_u_' + idx),
          result: wasWrong ? 'wrong' : 'correct',
          firstTry: !wasWrong,
          prompt: q.prompt || '',
          answer: q.answerDisplay != null && q.answerDisplay !== '' ? String(q.answerDisplay) : (q.answer != null ? String(q.answer) : ''),
          answerUnit: q.answerUnit || '',
          explanation: q.explanation || '',
          visual: q.visual || null
        });
      } else {
        calcItems.push({
          kind: 'calc',
          grade: Number(q.grade || grade),
          drillTopicId: q.drillTopicId || stage.topicId || 'calc_unknown',
          drillStyle: q.drillStyle || stage.styleMode || 'mix',
          unitId: null,
          lessonId: null,
          templateId: null,
          level: null,
          misconception: false,
          fp: q.fp || ('mw_mtn_c_' + idx),
          result: wasWrong ? 'wrong' : 'correct',
          firstTry: !wasWrong,
          prompt: q.prompt || '',
          answer: q.answer != null ? String(q.answer) : '',
          visual: q.visual || null
        });
      }
    });

    const tasks = [];
    if (calcItems.length > 0) {
      const calcFallback = stage.shortLabel || (grade + '학년 연산');
      const calcTitle = buildTitle('math_world_calc', calcItems, calcFallback, grade);
      tasks.push(sendExternalReport({
        childId: childId,
        source: 'math_world_calc',
        sessionId: 'MW-MTN-C-' + baseSid,
        title: calcTitle,
        playedAt: playedAt,
        grade: grade,
        items: calcItems
      }));
    }
    if (unitItems.length > 0) {
      const unitTitle = buildTitle('math_world_unit', unitItems, grade + '학년 단원 풀이', grade);
      tasks.push(sendExternalReport({
        childId: childId,
        source: 'math_world_unit',
        sessionId: 'MW-MTN-U-' + baseSid,
        title: unitTitle,
        playedAt: playedAt,
        grade: grade,
        items: unitItems
      }));
    }
    return Promise.all(tasks);
  }

  function reportSingleQuestion(opts) {
    opts = opts || {};
    const q = opts.question || null;
    if (!q || typeof q !== 'object') {
      return Promise.resolve({ ok: false, reason: 'empty_question' });
    }

    const stage = opts.stage || {};
    const childId = String(opts.profileId || opts.childId || getActiveChildId() || 'p1');
    const grade = Number(opts.bankGrade || opts.grade || q.grade || stage.grade || 1);
    const isCorrect = !!opts.correct;
    const isUnit = q.kind === 'unit';

    if (isUnit && (q.isFallbackUnit || String(q.unitId || '').indexOf('fallback_') === 0)) {
      return Promise.resolve({ ok: false, reason: 'fallback_unit_skipped' });
    }

    const MB = global.MathBank;
    const inferUnitId = (MB && MB.interop && typeof MB.interop.inferUnitIdFromItem === 'function')
      ? MB.interop.inferUnitIdFromItem
      : function (it) { return (it && it.unitId) || null; };
    const buildTitle = (MB && MB.interop && typeof MB.interop.buildSessionTitle === 'function')
      ? MB.interop.buildSessionTitle
      : function (src, items, fb, g) { return fb || (g + '학년 풀이'); };

    const now = new Date();
    const ymd = getLocalYMD(now);
    const playedAt = now.toISOString();
    const safeCid = childId.replace(/[^a-zA-Z0-9_-]/g, '_');
    const source = isUnit ? 'math_world_unit' : 'math_world_calc';
    const sessionId = 'MW-TOWN-' + (isUnit ? 'U-' : 'C-') + safeCid + '-' + ymd;
    const evId = 'ev_' + source + '_' + sessionId;

    let prevItems = [];
    if (MB && MB.state && typeof MB.state.getSolveEventsForChild === 'function') {
      try {
        const list = MB.state.getSolveEventsForChild(childId) || [];
        const existing = list.find(function (e) {
          return e && (e.id === evId || (e.source === source && e.sessionId === sessionId));
        });
        if (existing && Array.isArray(existing.items)) {
          prevItems = existing.items.slice();
        }
      } catch (_) {}
    } else if (Array.isArray(dailySingleFallbackStore[evId])) {
      prevItems = dailySingleFallbackStore[evId].slice();
    }

    const nextIdx = prevItems.length;
    let newItem;
    if (isUnit) {
      const resolvedUnitId = inferUnitId(q) || q.unitId || null;
      const resolvedLessonId = q.lessonId || (Array.isArray(q.lessonIds) && q.lessonIds[0]) || null;
      newItem = {
        kind: 'unit',
        grade: Number(q.grade || (resolvedUnitId ? String(resolvedUnitId).split('-')[0] : grade) || grade),
        drillTopicId: null,
        drillStyle: null,
        unitId: resolvedUnitId,
        lessonId: resolvedLessonId,
        templateId: q.templateId || null,
        level: Number(q.effectiveLevel || q.level || 1),
        misconception: !!q.misconception,
        patternType: q.patternType || '',
        fp: q.fp || ('mw_town_u_' + ymd + '_' + nextIdx),
        result: isCorrect ? 'correct' : 'wrong',
        firstTry: isCorrect,
        prompt: q.prompt || '',
        answer: q.answerDisplay != null && q.answerDisplay !== '' ? String(q.answerDisplay) : (q.answer != null ? String(q.answer) : ''),
        answerUnit: q.answerUnit || '',
        explanation: q.explanation || '',
        visual: q.visual || null
      };
    } else {
      newItem = {
        kind: 'calc',
        grade: Number(q.grade || grade),
        drillTopicId: q.drillTopicId || stage.topicId || 'calc_unknown',
        drillStyle: q.drillStyle || stage.styleMode || 'mix',
        unitId: null,
        lessonId: null,
        templateId: null,
        level: null,
        misconception: false,
        fp: q.fp || ('mw_town_c_' + ymd + '_' + nextIdx),
        result: isCorrect ? 'correct' : 'wrong',
        firstTry: isCorrect,
        prompt: q.prompt || '',
        answer: q.answer != null ? String(q.answer) : '',
        visual: q.visual || null
      };
    }

    let nextItems = prevItems.concat([newItem]);
    if (nextItems.length > 100) nextItems = nextItems.slice(-100);
    dailySingleFallbackStore[evId] = nextItems.slice();

    const fallbackTitle = isUnit
      ? (grade + '학년 마을 단원 풀이')
      : (stage.shortLabel || (grade + '학년 마을 연산'));
    const resolvedTitle = buildTitle(source, nextItems, fallbackTitle, grade);

    return sendExternalReport({
      id: evId,
      childId: childId,
      source: source,
      sessionId: sessionId,
      title: resolvedTitle,
      playedAt: playedAt,
      grade: grade,
      items: nextItems
    });
  }

  function reportTimeAttack(grade, stage, records) {
    if (!Array.isArray(records) || !records.length) {
      return Promise.resolve({ ok: false, reason: 'empty_records' });
    }
    const st = stage || {};
    const g = Number(grade || st.grade || 1);
    const items = records.map(function (rec, idx) {
      const q = rec.q || {};
      return {
        kind: 'calc',
        grade: Number(q.grade || g),
        drillTopicId: q.drillTopicId || st.topicId || 'calc_unknown',
        drillStyle: q.drillStyle || st.styleMode || 'mix',
        unitId: null,
        lessonId: null,
        templateId: null,
        level: null,
        fp: q.fp || ('mw_ta_' + idx),
        result: rec.correct ? 'correct' : 'wrong',
        firstTry: !!rec.correct,
        prompt: q.prompt || '',
        answer: q.answer != null ? String(q.answer) : '',
        visual: q.visual || null
      };
    });

    const MB = global.MathBank;
    const taTitle = (MB && MB.interop && typeof MB.interop.buildSessionTitle === 'function')
      ? MB.interop.buildSessionTitle('math_world_calc', items, st.shortLabel || (g + '학년 연산'), g)
      : (st.shortLabel || (g + '학년 연산'));

    return sendExternalReport({
      childId: getActiveChildId(),
      source: 'math_world_calc',
      sessionId: 'MW-TA-' + Date.now(),
      title: taTitle,
      playedAt: new Date().toISOString(),
      grade: g,
      items: items
    });
  }

  function openUnitQuizModal(opts) {
    opts = opts || {};
    if (typeof parts.injectBridgeStyles === 'function') {
      parts.injectBridgeStyles();
    }

    const root = document.getElementById('world-modal-root');
    const MB = global.MathBank;
    const cloud = getCloud();
    const onRewardCash = typeof opts.onRewardCash === 'function' ? opts.onRewardCash : function () {};
    const onClosed = typeof opts.onClosed === 'function' ? opts.onClosed : function () {};

    if (!root) {
      onClosed();
      return;
    }
    if (!MB || !MB.interop || typeof MB.interop.requestUnitQuestions !== 'function') {
      root.innerHTML = '';
      onClosed();
      return;
    }

    const childId = opts.childId || getActiveChildId();
    const grade = Number(opts.grade || (WorldApp.state && WorldApp.state.getBankGrade ? WorldApp.state.getBankGrade() : (WorldApp.state && WorldApp.state.getGrade ? WorldApp.state.getGrade() : 1)));
    const count = Math.max(3, Math.min(10, Number(opts.count || 5)));

    root.innerHTML =
      '<div class="w-backdrop">' +
        '<div class="w-modal" role="dialog" aria-modal="true" aria-label="단원 퀴즈 불러오는 중">' +
          '<div class="w-modal-head"><h2 class="w-modal-title">📘 ' + grade + '학년 단원 퀴즈</h2></div>' +
          '<div class="w-modal-body" style="text-align:center;padding:28px 16px;font-weight:800;color:#1D4ED8;">' +
            '문제은행에서 ' + grade + '학년 단원 문제를 불러오는 중이에요...' +
          '</div>' +
        '</div>' +
      '</div>';

    const syncP = typeof cloud.syncFromCloudWithTimeout === 'function'
      ? cloud.syncFromCloudWithTimeout(true, 1500)
      : Promise.resolve({ synced: false });

    syncP.then(function () {
      return MB.interop.requestUnitQuestions({
        childId: childId,
        grade: grade,
        levels: Array.isArray(opts.levels) && opts.levels.length ? opts.levels : [1, 2, 3],
        inputTypes: ['choice', 'number'],
        count: count,
        prioritizeWrongRate: 0.3,
        applyParentOverrides: true
      });
    }).then(function (pack) {
      const qs = (pack && Array.isArray(pack.questions)) ? pack.questions : [];
      if (!qs.length) {
        root.innerHTML =
          '<div class="w-backdrop">' +
            '<div class="w-modal" role="dialog" aria-modal="true" aria-label="단원 퀴즈 안내">' +
              '<div class="w-modal-head">' +
                '<h2 class="w-modal-title">📘 ' + grade + '학년 단원 퀴즈</h2>' +
                '<button type="button" class="w-close-btn" id="uq-empty-close">✕</button>' +
              '</div>' +
              '<div class="w-modal-body" style="text-align:center;padding:22px 14px;line-height:1.6;">' +
                '<div style="font-size:30px;margin-bottom:8px;">🗂️</div>' +
                '<b>출제할 단원 문제가 아직 없어요.</b><br/>' +
                '문제은행 앱의 <b>[수학월드]</b> 탭에서 ' + grade + '학년 단원 연동을 켜 주세요.' +
                '<button type="button" class="w-primary-btn is-blue" id="uq-empty-ok" style="width:100%;margin-top:14px;">돌아가기</button>' +
              '</div>' +
            '</div>' +
          '</div>';
        const closeEmpty = function () { root.innerHTML = ''; onClosed(); };
        document.getElementById('uq-empty-close').addEventListener('click', closeEmpty);
        document.getElementById('uq-empty-ok').addEventListener('click', closeEmpty);
        return;
      }

      runUnitQuizSession(root, {
        childId: childId,
        grade: grade,
        seed: pack.seed,
        questions: qs,
        onRewardCash: onRewardCash,
        onClosed: onClosed
      });
    }).catch(function () {
      root.innerHTML = '';
      onClosed();
    });
  }

  function runUnitQuizSession(root, session) {
    const qs = session.questions;
    const records = [];
    let qIdx = 0;
    let totalCash = 0;
    let firstTryCorrectCount = 0;

    function speakText(text, force) {
      if (global.MathBank && global.MathBank.speech && text) {
        global.MathBank.speech.speak(text, !!force);
      }
    }

    function stopSpeech() {
      if (global.MathBank && global.MathBank.speech) global.MathBank.speech.stop();
    }

    function finishSession(completedAll) {
      stopSpeech();
      if (records.length > 0) {
        const MB = global.MathBank;
        const quizTitle = (MB && MB.interop && typeof MB.interop.buildSessionTitle === 'function')
          ? MB.interop.buildSessionTitle('math_world_unit', records, session.grade + '학년 단원 풀이', session.grade)
          : (session.grade + '학년 단원 풀이');
        sendExternalReport({
          childId: session.childId,
          source: 'math_world_unit',
          sessionId: 'MW-UNIT-' + (session.seed || Date.now()),
          title: quizTitle,
          playedAt: new Date().toISOString(),
          grade: session.grade,
          items: records
        });
      }

      if (!completedAll) {
        root.innerHTML = '';
        session.onClosed();
        return;
      }

      if (global.MathBank && global.MathBank.sound) {
        global.MathBank.sound.playVictory();
        if (global.MathBank.sound.burstConfetti) global.MathBank.sound.burstConfetti(28);
      }

      root.innerHTML =
        '<div class="w-backdrop">' +
          '<div class="w-modal" role="dialog" aria-modal="true" aria-label="단원 퀴즈 완료">' +
            '<div class="w-modal-head"><h2 class="w-modal-title">📘 ' + session.grade + '학년 단원 퀴즈 완료!</h2></div>' +
            '<div class="w-modal-body">' +
              '<div class="result-box">' +
                '<div class="result-big-ico">🎓</div>' +
                '<h3 class="result-headline">' + firstTryCorrectCount + ' / ' + qs.length + ' 문제 첫 시도 정답!</h3>' +
                '<div class="result-stat-grid">' +
                  '<div class="result-stat-card"><div class="result-stat-label">정답 수</div><div class="result-stat-val">⭕ ' + firstTryCorrectCount + '개</div></div>' +
                  '<div class="result-stat-card"><div class="result-stat-label">획득 캐쉬</div><div class="result-stat-val">💰 +' + totalCash + '</div></div>' +
                '</div>' +
                '<div style="font-size:12.5px;color:#475569;margin-bottom:10px;">풀이 기록과 오답은 부모님 문제은행 통계 표에 자동 반영됩니다.</div>' +
                '<button type="button" class="w-primary-btn is-green" id="uq-retry" style="width:100%;">📘 새 단원 문제 한 번 더!</button>' +
                '<button type="button" class="w-primary-btn is-blue" id="uq-exit" style="width:100%;margin-top:6px;">🏝️ 메인 섬으로 돌아가기</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      document.getElementById('uq-retry').addEventListener('click', function () {
        openUnitQuizModal({
          childId: session.childId,
          grade: session.grade,
          count: qs.length,
          onRewardCash: session.onRewardCash,
          onClosed: session.onClosed
        });
      });
      document.getElementById('uq-exit').addEventListener('click', function () {
        root.innerHTML = '';
        session.onClosed();
      });
    }

    function renderCurrent() {
      const q = qs[qIdx];
      let answered = false;
      let selectedAns = null;
      let hintIdx = 0;

      const isChoice = q.inputType === 'choice' && Array.isArray(q.choices) && q.choices.length >= 2;
      const answerHtml = isChoice
        ? '<div class="desert-choices" id="uq-choices">' +
            q.choices.map(function (c, i) {
              return (
                '<div class="desert-choice-row">' +
                  '<button type="button" class="desert-choice-btn" data-uq-ans="' + escHtml(c) + '">' +
                    '<span class="dc-num">' + (i + 1) + '</span>' +
                    '<span class="dc-text">' + escHtml(c) + '</span>' +
                  '</button>' +
                '</div>'
              );
            }).join('') +
          '</div>'
        : '<div class="mw-unit-input-row">' +
            '<input type="text" inputmode="numeric" class="mw-unit-text-input" id="uq-num-input" placeholder="답을 입력하세요" autocomplete="off" />' +
          '</div>';

      root.innerHTML =
        '<div class="w-backdrop">' +
          '<div class="w-modal desert-modal" role="dialog" aria-modal="true" aria-label="단원 퀴즈">' +
            '<div class="w-modal-head">' +
              '<h2 class="w-modal-title">📘 단원 퀴즈 (' + (qIdx + 1) + ' / ' + qs.length + ')</h2>' +
              '<button type="button" class="w-close-btn" id="uq-close" aria-label="닫기">✕</button>' +
            '</div>' +
            '<div class="w-modal-body">' +
              '<div class="mw-unit-meta">' +
                '<div style="display:flex;gap:5px;flex-wrap:wrap;">' +
                  '<span class="mw-unit-badge">Lv.' + (q.effectiveLevel || q.level || 1) + ' · ' + escHtml(q.unitId || '') + '</span>' +
                  (q.fromWrongNote ? '<span class="mw-unit-badge is-wrong">🔁 오답 복습</span>' : '') +
                '</div>' +
                '<button type="button" class="quiz-tts-btn" id="uq-tts">🔊 문제 듣기</button>' +
              '</div>' +
              '<div class="quiz-card" id="uq-card">' +
                '<div class="mw-unit-prompt">' + (q.prompt || '') + '</div>' +
                (q.visualHTML ? '<div class="mw-unit-visual">' + q.visualHTML + '</div>' : '') +
              '</div>' +
              (Array.isArray(q.hints) && q.hints.length
                ? '<button type="button" class="desert-hint-btn" id="uq-hint-btn" style="margin-top:6px;">💡 힌트 보기 (0/' + q.hints.length + ')</button><div class="mw-unit-hint-box is-hidden" id="uq-hint-box"></div>'
                : '') +
              answerHtml +
              '<button type="button" class="w-primary-btn is-blue" id="uq-submit" style="width:100%;margin-top:8px;"' + (isChoice ? ' disabled' : '') + '>✅ 정답 확인</button>' +
              '<div class="quiz-feedback" id="uq-fb"></div>' +
              '<div class="mw-unit-exp-box is-hidden" id="uq-exp"></div>' +
              '<button type="button" class="w-primary-btn is-green is-hidden" id="uq-next" style="width:100%;margin-top:8px;">' + (qIdx + 1 < qs.length ? '➡️ 다음 문제' : '🎓 결과 보기') + '</button>' +
            '</div>' +
          '</div>' +
        '</div>';

      function getPromptSpeechText() {
        if (global.MathBank && global.MathBank.speech && typeof global.MathBank.speech.getPromptSpeechText === 'function') {
          return global.MathBank.speech.getPromptSpeechText(q);
        }
        return String(q.prompt || '').replace(/<[^>]+>/g, ' ').trim() || q.speechText || '';
      }

      const st = (WorldApp.state && WorldApp.state.get) ? WorldApp.state.get().settings : {};
      const promptSpeech = getPromptSpeechText();
      if (st && st.autoRead && !st.muted && promptSpeech) {
        setTimeout(function () { speakText(promptSpeech, false); }, 150);
      }

      document.getElementById('uq-close').addEventListener('click', function () {
        finishSession(false);
      });

      document.getElementById('uq-tts').addEventListener('click', function () {
        speakText(getPromptSpeechText(), true);
      });

      const hintBtn = document.getElementById('uq-hint-btn');
      const hintBox = document.getElementById('uq-hint-box');
      if (hintBtn && hintBox && Array.isArray(q.hints) && q.hints.length) {
        hintBtn.addEventListener('click', function () {
          const curHint = q.hints[Math.min(hintIdx, q.hints.length - 1)];
          if (hintIdx < q.hints.length) hintIdx++;
          hintBtn.textContent = '💡 힌트 보기 (' + hintIdx + '/' + q.hints.length + ')';
          hintBox.textContent = '💡 ' + curHint;
          hintBox.classList.remove('is-hidden');
          speakText(curHint, true);
        });
      }

      const submitBtn = document.getElementById('uq-submit');
      const fbEl = document.getElementById('uq-fb');
      const expEl = document.getElementById('uq-exp');
      const nextBtn = document.getElementById('uq-next');

      if (isChoice) {
        const wrap = document.getElementById('uq-choices');
        wrap.addEventListener('click', function (e) {
          if (answered) return;
          const btn = e.target.closest('[data-uq-ans]');
          if (!btn) return;
          selectedAns = btn.getAttribute('data-uq-ans');
          wrap.querySelectorAll('[data-uq-ans]').forEach(function (b) {
            b.classList.toggle('is-selected', b === btn);
          });
          submitBtn.disabled = false;
          if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playTap();
          const curSt = (WorldApp.state && WorldApp.state.get) ? WorldApp.state.get().settings : {};
          if (!(curSt && curSt.muted) && global.MathBank && global.MathBank.speech && typeof global.MathBank.speech.speakChoice === 'function') {
            global.MathBank.speech.speakChoice(selectedAns);
          }
        });
      }

      function normalizeAns(v) {
        return String(v == null ? '' : v).replace(/\s+/g, '').trim();
      }

      submitBtn.addEventListener('click', function () {
        if (answered) return;
        const userAns = isChoice
          ? selectedAns
          : (document.getElementById('uq-num-input') ? document.getElementById('uq-num-input').value : '');
        if (!normalizeAns(userAns)) return;

        answered = true;
        stopSpeech();
        const isCorrect = normalizeAns(userAns) === normalizeAns(q.answer) ||
          (q.answerDisplay && normalizeAns(userAns) === normalizeAns(q.answerDisplay));

        submitBtn.classList.add('is-hidden');
        if (isChoice) {
          root.querySelectorAll('[data-uq-ans]').forEach(function (b) {
            b.disabled = true;
            const v = b.getAttribute('data-uq-ans');
            if (normalizeAns(v) === normalizeAns(q.answer) || normalizeAns(v) === normalizeAns(q.answerDisplay)) {
              b.classList.add('is-correct');
            } else if (v === selectedAns && !isCorrect) {
              b.classList.add('is-wrong');
            }
          });
        }

        const usedHints = hintIdx > 0;
        const outcome = isCorrect ? (usedHints ? 'unsure' : 'correct') : 'wrong';

        if (isCorrect) {
          if (!usedHints) firstTryCorrectCount++;
          const gain = Number(session.onRewardCash(5) || 5);
          totalCash += gain;
          if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playCorrect();
          fbEl.className = 'quiz-feedback is-ok';
          fbEl.textContent = usedHints ? ('👏 힌트로 해결했어요! +' + gain + ' 캐쉬') : ('🎉 정답이에요! +' + gain + ' 캐쉬!');
        } else {
          if (global.MythRPG && global.MythRPG.audio) global.MythRPG.audio.playGentleWrong();
          else if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playWrong();
          fbEl.className = 'quiz-feedback is-bad';
          fbEl.textContent = '아쉬워요! 정답은 「' + (q.answerDisplay || q.answer) + '」 이에요.';
        }

        records.push({
          kind: 'unit',
          grade: session.grade,
          drillTopicId: null,
          drillStyle: null,
          unitId: q.unitId || null,
          lessonId: q.lessonId || null,
          templateId: q.templateId || null,
          level: Number(q.effectiveLevel || q.level || 1),
          misconception: !!q.misconception,
          patternType: q.patternType || '',
          fp: q.fp || ('mw_u_' + qIdx),
          result: outcome,
          firstTry: isCorrect && !usedHints,
          prompt: q.prompt || '',
          answer: String(q.answerDisplay || q.answer || ''),
          answerUnit: q.answerUnit || '',
          explanation: q.explanation || '',
          visual: q.visual || null
        });

        expEl.innerHTML = '<b>해설:</b> ' + (q.explanation || ('정답은 ' + escHtml(q.answerDisplay || q.answer) + '입니다.'));
        expEl.classList.remove('is-hidden');
        nextBtn.classList.remove('is-hidden');
      });

      nextBtn.addEventListener('click', function () {
        qIdx++;
        if (qIdx >= qs.length) finishSession(true);
        else renderCurrent();
      });
    }

    renderCurrent();
  }

  parts.reportUnit = {
    sendExternalReport: sendExternalReport,
    reportMountainClear: reportMountainClear,
    reportSingleQuestion: reportSingleQuestion,
    reportTimeAttack: reportTimeAttack,
    openUnitQuizModal: openUnitQuizModal,
    runUnitQuizSession: runUnitQuizSession
  };
})(window);
