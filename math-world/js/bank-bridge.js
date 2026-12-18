/* =========================================================
   math-world/js/bank-bridge.js · 통합 math-bank(C안) 멀티 가족 연동 브리지
   - 클라우드 가족 프로필 · 아이별 DB·연동(연산/단원) 자동 동기화
   - 산 던전 입장 전 클라우드 최신 설정 대기(최대 1.8초 타임아웃) + 통합 범위 서명(getScopeSignature) 제공
   - 산 던전(연산 + 단원풀이) 풀이 결과를 연산/단원 통계로 분리 전송 (임시 대체 문제 통계 오염 차단)
   - 신기록 타임어택(3문항) & 단원 퀴즈 모달 연동
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function injectBridgeStyles() {
    if (typeof document === 'undefined' || document.getElementById('mw-bank-bridge-style')) return;
    const style = document.createElement('style');
    style.id = 'mw-bank-bridge-style';
    style.textContent = [
      '.mw-unit-meta { display:flex; align-items:center; justify-content:space-between; gap:6px; margin-bottom:8px; flex-wrap:wrap; }',
      '.mw-unit-badge { display:inline-flex; align-items:center; gap:4px; padding:4px 10px; border-radius:999px; background:#EFF6FF; border:1px solid #93C5FD; color:#1D4ED8; font-size:12px; font-weight:800; }',
      '.mw-unit-badge.is-wrong { background:#FFF1F2; border-color:#FDA4AF; color:#BE123C; }',
      '.mw-unit-visual { margin:8px 0 4px; padding:10px; border-radius:12px; background:#F8FAFC; border:1px solid #E2E8F0; overflow-x:auto; text-align:center; }',
      '.mw-unit-visual svg { max-width:100%; height:auto; }',
      '.mw-unit-prompt { font-size:15.5px; font-weight:800; color:#0F172A; line-height:1.5; word-break:keep-all; }',
      '.mw-unit-input-row { display:flex; gap:8px; margin-top:8px; }',
      '.mw-unit-text-input { flex:1 1 auto; min-height:48px; padding:0 12px; border-radius:12px; border:2px solid #93C5FD; font-size:18px; font-weight:800; text-align:center; color:#0F172A; background:#FFFFFF; }',
      '.mw-unit-hint-box { margin-top:8px; padding:10px 12px; border-radius:12px; background:#FFFBEB; border:1px solid #FCD34D; color:#92400E; font-size:13px; font-weight:700; line-height:1.45; }',
      '.mw-unit-exp-box { margin-top:8px; padding:10px 12px; border-radius:12px; background:#F0FDF4; border:1px solid #86EFAC; color:#166534; font-size:13px; font-weight:700; line-height:1.5; }'
    ].join('\n');
    document.head.appendChild(style);
  }

  function getActiveChildId() {
    if (WorldApp.state && typeof WorldApp.state.getActiveProfileId === 'function') {
      return String(WorldApp.state.getActiveProfileId() || 'p1');
    }
    return 'p1';
  }

  let cloudSyncInFlight = null;
  let lastCloudSyncAt = 0;
  let cloudListenersBound = false;

  function applyProfilesSyncAndNotify() {
    if (WorldApp.state && typeof WorldApp.state.syncFromMathBank === 'function') {
      WorldApp.state.syncFromMathBank();
    }
    try {
      global.dispatchEvent(new CustomEvent('mathworld:bank-synced'));
    } catch (_) {}
  }

  function syncFromCloud(force) {
    const MB = global.MathBank;
    if (!MB || !MB.cloud || typeof MB.cloud.syncAll !== 'function') {
      applyProfilesSyncAndNotify();
      return Promise.resolve({ synced: false });
    }
    const now = Date.now();
    if (!force && now - lastCloudSyncAt < 30000) {
      return Promise.resolve({ synced: true, cached: true });
    }
    if (cloudSyncInFlight) return cloudSyncInFlight;
    cloudSyncInFlight = Promise.resolve(MB.cloud.syncAll())
      .then(function (res) {
        lastCloudSyncAt = Date.now();
        applyProfilesSyncAndNotify();
        return res || { synced: true };
      })
      .catch(function () {
        applyProfilesSyncAndNotify();
        return { synced: false };
      })
      .finally(function () {
        cloudSyncInFlight = null;
      });
    return cloudSyncInFlight;
  }

  /* 산 던전 입장 전 최신 설정 수신 (1) 같은 기기 다른 탭 localStorage 즉시 재로딩 -> (2) Firestore interopConfig 단일 문서 고속 조회 */
  function syncInteropFromCloud(timeoutMs) {
    const ms = Math.max(400, Math.min(5000, Number(timeoutMs) || 2200));
    const MB = global.MathBank;
    if (MB && MB.state && typeof MB.state.reloadFromLocal === 'function') {
      try { MB.state.reloadFromLocal(); } catch (_) {}
    }
    if (!MB || !MB.cloud || typeof MB.cloud.loadInteropOverrides !== 'function' || !MB.state || typeof MB.state.applyRemoteSnapshot !== 'function') {
      return Promise.resolve({ synced: false, localReloaded: true });
    }
    const fetchP = Promise.resolve(MB.cloud.loadInteropOverrides())
      .then(function (remoteInterop) {
        if (remoteInterop && typeof remoteInterop === 'object') {
          MB.state.applyRemoteSnapshot({ interopConfig: remoteInterop });
        }
        applyProfilesSyncAndNotify();
        return { synced: true, fastInterop: true };
      })
      .catch(function () {
        applyProfilesSyncAndNotify();
        return { synced: false, localReloaded: true };
      });
    const timerP = new Promise(function (resolve) {
      setTimeout(function () { resolve({ synced: false, timedOut: true, localReloaded: true }); }, ms);
    });
    return Promise.race([fetchP, timerP]);
  }

  /* 산/사막 던전 입장 전 최신 클라우드 설정 수신 대기 (오프라인/지연 시 timeoutMs 후 즉시 로컬 진행) */
  function syncFromCloudWithTimeout(force, timeoutMs) {
    const ms = Math.max(400, Math.min(5000, Number(timeoutMs) || 2200));
    const MB = global.MathBank;
    if (MB && MB.state && typeof MB.state.reloadFromLocal === 'function') {
      try { MB.state.reloadFromLocal(); } catch (_) {}
    }
    if (!MB || !MB.cloud) {
      applyProfilesSyncAndNotify();
      return Promise.resolve({ synced: false });
    }
    // 1.5초 이내에 방금 동기화했고 강제(force)가 아닐 때만 중복 요청 생략
    if (!force && Date.now() - lastCloudSyncAt < 1500 && !cloudSyncInFlight) {
      return Promise.resolve({ synced: true, recent: true });
    }
    // 던전 입장 시에는 300+ 문서 전체 syncAll을 중복 호출하지 않고 단일 설정 문서(interopConfig/default)만 고속 조회
    return syncInteropFromCloud(ms);
  }

  function bindCloudSyncListeners() {
    if (cloudListenersBound) return;
    cloudListenersBound = true;
    const MB = global.MathBank;
    if (MB && MB.state && typeof MB.state.onChange === 'function') {
      MB.state.onChange(function (ev) {
        if (!ev) return;
        if (ev.reason === 'remote_sync' || ev.reason === 'family_switch' || ev.reason === 'restore_snapshot' || ev.reason === 'interop_update') {
          applyProfilesSyncAndNotify();
        }
      });
    }
    let authAttached = false;
    function tryAttachAuth() {
      if (authAttached) return true;
      const c = global.MathBank && global.MathBank.cloud;
      if (c && typeof c.onAuthChange === 'function') {
        authAttached = true;
        c.onAuthChange(function (fctx) {
          if (fctx && fctx.signedIn && fctx.familyId && fctx.familyId !== 'local_guest') {
            syncInteropFromCloud(2200);
          }
        });
        return true;
      }
      return false;
    }
    if (!tryAttachAuth()) {
      setTimeout(tryAttachAuth, 600);
      setTimeout(tryAttachAuth, 1800);
    }
  }

  function getMountainConfig(childId) {
    const cid = String(childId || getActiveChildId());
    const fallback = {
      childId: cid,
      calcCount: 7,
      unitCount: 3,
      calcSource: 'world_stage',
      calcTopicIds: [],
      calcStyle: 'mix'
    };
    const MB = global.MathBank;
    if (!MB || !MB.interop || typeof MB.interop.getMountainConfig !== 'function') {
      return Promise.resolve(fallback);
    }
    return Promise.resolve(MB.interop.getMountainConfig(cid)).then(function (cfg) {
      return Object.assign({}, fallback, cfg || {});
    }).catch(function () {
      return fallback;
    });
  }

  function getDesertConfig(childId) {
    const cid = String(childId || getActiveChildId());
    const MB = global.MathBank;
    if (!MB || !MB.state || typeof MB.state.getDesertConfig !== 'function') {
      return null;
    }
    try {
      return MB.state.getDesertConfig(cid);
    } catch (_) {
      return null;
    }
  }

  function saveDesertConfig(childId, cfg) {
    const cid = String(childId || getActiveChildId());
    const MB = global.MathBank;
    if (!MB || !MB.state || typeof MB.state.setDesertConfig !== 'function') {
      return null;
    }
    try {
      return MB.state.setDesertConfig(cfg || {}, cid);
    } catch (_) {
      return null;
    }
  }

  function getScopeSignature(childId, grade) {
    const cid = String(childId || getActiveChildId());
    const g = Number(grade || (WorldApp.state && WorldApp.state.getBankGrade ? WorldApp.state.getBankGrade() : 1));
    const MB = global.MathBank;
    if (!MB || !MB.interop || typeof MB.interop.getScopeSignature !== 'function') {
      return Promise.resolve('');
    }
    return Promise.resolve(MB.interop.getScopeSignature(cid, g)).catch(function () {
      return '';
    });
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
    injectBridgeStyles();

    const root = document.getElementById('world-modal-root');
    const MB = global.MathBank;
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

    syncFromCloudWithTimeout(true, 1500).then(function () {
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
                '문제은행 앱의 <b>[DB·연동]</b> 탭에서 ' + grade + '학년 단원 연동을 켜 주세요.' +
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

  bindCloudSyncListeners();

  WorldApp.bankBridge = {
    syncFromCloud: syncFromCloud,
    syncInteropFromCloud: syncInteropFromCloud,
    syncFromCloudWithTimeout: syncFromCloudWithTimeout,
    getMountainConfig: getMountainConfig,
    getDesertConfig: getDesertConfig,
    saveDesertConfig: saveDesertConfig,
    getScopeSignature: getScopeSignature,
    reportMountainClear: reportMountainClear,
    reportTimeAttack: reportTimeAttack,
    openUnitQuizModal: openUnitQuizModal
  };

  WorldApp.quiz = Object.assign(WorldApp.quiz || {}, {
    openUnitQuizModal: openUnitQuizModal
  });
})(window);
