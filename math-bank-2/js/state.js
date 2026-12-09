/* =========================================================
   js/state.js · 학습 프로필 · 별 · 차시 진도 · 오답노트 · 인쇄 설정 저장
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

  const STORE_KEY = 'mathbank2_state_v1';

  const DEFAULT_STATE = {
    profile: {
      name: '이시율',
      school: '초등 2학년',
      avatar: '🦁'
    },
    stars: 0,
    totalSolved: 0,
    totalCorrect: 0,
    lessonProgress: {}, // lessonId -> { completed, completedDays: [1,2,3], totalDays: 3, dayScores: {}, bestPct, attempts, updatedAt }
    wrongNotes: [],     // [{ id, key, fp, unitId, lessonId, level, templateId, drillTopicId, drillStyle, prompt, answer, answerUnit, explanation, addedAt, question, lastQuestion, status }]
    printedSheets: [],  // [{ id, createdAt, title, seed, unitIds, totalCount, rounds, marks, gradedAt, syncedAt, snapshotHash }]
    lastSheetSelection: null, // { semester, unitIds, lessonMap, savedAt }
    recentRounds: [],   // [{ id, title, seed, unitIds, counts, createdAt }]
    activeSessions: {}, // sessionKey -> { key, kind, title, mode, unitId, lessonId, lessonMode, missionDay, stepLevel, stepCount, roundSet, idx, total, firstTryCorrect, wrongInSession, firstTryWrong, hintLevel, updatedAt }
    missionCounts: { 1: 5, 2: 3, 3: 0, 4: 0 },   // 오늘미션 기본: 8문제 (교과서 개념 5 / 익힘 유형 3)
    missionTotalDays: 'auto',                    // 차시 클리어 필수 일수 기본: 'auto'(유형 수에 따라 2~3일차 자동) | 2..5
    challengeCounts: { 1: 0, 2: 0, 3: 3, 4: 2 }, // 도전문제 기본: 5문제 (응용 3 / 심화 2)
    unitQuizCounts: { 1: 6, 2: 8, 3: 4, 4: 2 },  // 단원 문제 풀기 기본: 20문제
    printPrefs: {
      includeConcept: true,
      includeAnswers: true,
      explainMode: 'hard', // 'hard' (응용·심화 상세해설) | 'all' (전체 해설)
      showLevelBadge: true,
      roundsCount: 1
    }
  };

  let state = null;

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function sanitizeCounts(raw, fallback) {
    const base = Object.assign({ 1: 0, 2: 0, 3: 0, 4: 0 }, fallback || {});
    if (!raw || typeof raw !== 'object') return base;
    const out = {
      1: Math.max(0, Math.min(30, Math.floor(Number(raw[1]) || 0))),
      2: Math.max(0, Math.min(30, Math.floor(Number(raw[2]) || 0))),
      3: Math.max(0, Math.min(30, Math.floor(Number(raw[3]) || 0))),
      4: Math.max(0, Math.min(30, Math.floor(Number(raw[4]) || 0)))
    };
    return (out[1] + out[2] + out[3] + out[4] > 0) ? out : base;
  }

  function sanitizeMissionDaysPref(val, fallback) {
    if (val === 'auto') return 'auto';
    const n = Math.floor(Number(val));
    if (Number.isFinite(n) && n >= 2 && n <= 5) return n;
    return fallback !== undefined ? fallback : 'auto';
  }

  function sanitizeNumericDays(val, fallback) {
    const n = Math.floor(Number(val));
    if (Number.isFinite(n) && n >= 2 && n <= 5) return n;
    return fallback || 3;
  }

  function load() {
    try {
      const raw = global.localStorage.getItem(STORE_KEY);
      if (!raw) {
        state = deepClone(DEFAULT_STATE);
        return state;
      }
      const parsed = JSON.parse(raw);
      state = Object.assign(deepClone(DEFAULT_STATE), parsed || {});
      state.profile = Object.assign(deepClone(DEFAULT_STATE.profile), state.profile || {});
      state.printPrefs = Object.assign(deepClone(DEFAULT_STATE.printPrefs), state.printPrefs || {});
      state.missionCounts = sanitizeCounts(state.missionCounts, DEFAULT_STATE.missionCounts);
      state.missionTotalDays = sanitizeMissionDaysPref(state.missionTotalDays, DEFAULT_STATE.missionTotalDays);
      state.challengeCounts = sanitizeCounts(state.challengeCounts, DEFAULT_STATE.challengeCounts);
      state.unitQuizCounts = sanitizeCounts(state.unitQuizCounts, DEFAULT_STATE.unitQuizCounts);
      if (!Array.isArray(state.wrongNotes)) state.wrongNotes = [];
      state.wrongNotes = state.wrongNotes.map(function (w) {
        if (!w || typeof w !== 'object') return w;
        const q = w.question || w.lastQuestion || {};
        return Object.assign({
          status: 'wrong',
          wrongCount: 1,
          passCount: 0,
          patternType: q.patternType || '',
          sourceTag: q.sourceTag || '',
          misconception: !!q.misconception,
          principleStrategy: q.principleStrategy || '',
          isPrincipleDrill: !!q.isPrincipleDrill,
          lastQuestion: w.lastQuestion || w.question || null,
          lastSheetId: w.lastSheetId || '',
          lastWrongAt: w.addedAt || new Date().toISOString()
        }, w, {
          status: w.status === 'unsure' ? 'unsure' : 'wrong'
        });
      }).filter(Boolean);
      if (!Array.isArray(state.printedSheets)) state.printedSheets = [];
      if (!Array.isArray(state.recentRounds)) state.recentRounds = [];
      if (!state.lessonProgress || typeof state.lessonProgress !== 'object') state.lessonProgress = {};
      if (!state.activeSessions || typeof state.activeSessions !== 'object') state.activeSessions = {};
      return state;
    } catch (_) {
      state = deepClone(DEFAULT_STATE);
      return state;
    }
  }

  function save() {
    try {
      global.localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function get() {
    if (!state) load();
    return state;
  }

  function updateProfile(patch) {
    const s = get();
    Object.assign(s.profile, patch || {});
    save();
  }

  function updatePrintPrefs(patch) {
    const s = get();
    Object.assign(s.printPrefs, patch || {});
    save();
  }

  function updateMissionCounts(counts) {
    const s = get();
    s.missionCounts = sanitizeCounts(counts, DEFAULT_STATE.missionCounts);
    save();
    return s.missionCounts;
  }

  function updateMissionTotalDays(days) {
    const s = get();
    s.missionTotalDays = sanitizeMissionDaysPref(days, DEFAULT_STATE.missionTotalDays);
    save();
    return s.missionTotalDays;
  }

  function updateChallengeCounts(counts) {
    const s = get();
    s.challengeCounts = sanitizeCounts(counts, DEFAULT_STATE.challengeCounts);
    save();
    return s.challengeCounts;
  }

  function updateUnitQuizCounts(counts) {
    const s = get();
    s.unitQuizCounts = sanitizeCounts(counts, DEFAULT_STATE.unitQuizCounts);
    save();
    return s.unitQuizCounts;
  }

  function upsertWrongEntry(s, wrongItem, opts) {
    if (!wrongItem) return null;
    opts = opts || {};
    const status = opts.status === 'unsure' ? 'unsure' : 'wrong';
    const sourceSheetId = opts.sourceSheetId || '';
    const key = wrongItem.fp || ((wrongItem.templateId || wrongItem.drillTopicId || 'q') + ':' + (wrongItem.prompt || wrongItem.expr || ''));
    const exists = s.wrongNotes.findIndex(function (w) { return w.key === key; });
    const nowIso = new Date().toISOString();
    const prev = exists >= 0 ? s.wrongNotes[exists] : null;
    const sameSheet = !!(prev && sourceSheetId && prev.lastSheetId === sourceSheetId);
    const snapshot = deepClone(wrongItem);
    const entry = {
      id: (prev && prev.id) || ('wn_' + Date.now() + '_' + Math.floor(Math.random() * 1000)),
      key: key,
      fp: wrongItem.fp || key,
      unitId: wrongItem.unitId || '',
      lessonId: wrongItem.lessonId || '',
      level: wrongItem.level || 1,
      templateId: wrongItem.templateId || '',
      drillTopicId: wrongItem.drillTopicId || '',
      drillStyle: wrongItem.drillStyle || 'horiz',
      principleStrategy: wrongItem.principleStrategy || '',
      isPrincipleDrill: !!wrongItem.isPrincipleDrill,
      patternType: wrongItem.patternType || '',
      sourceTag: wrongItem.sourceTag || '',
      misconception: !!wrongItem.misconception,
      status: status,
      lastSheetId: sourceSheetId || (prev && prev.lastSheetId) || '',
      prompt: wrongItem.prompt || wrongItem.expr || '',
      answer: wrongItem.answer,
      answerUnit: wrongItem.answerUnit || '',
      explanation: wrongItem.explanation || '',
      question: snapshot,
      lastQuestion: snapshot,
      wrongCount: prev ? ((Number(prev.wrongCount) || 1) + (sameSheet ? 0 : 1)) : 1,
      passCount: prev ? (Number(prev.passCount) || 0) : 0,
      addedAt: (prev && prev.addedAt) || nowIso,
      lastWrongAt: nowIso
    };
    if (exists >= 0) {
      s.wrongNotes.splice(exists, 1);
    }
    s.wrongNotes.unshift(entry);
    if (s.wrongNotes.length > 120) s.wrongNotes = s.wrongNotes.slice(0, 120);
    return entry;
  }

  function recordWrongBatch(questions) {
    const s = get();
    const saved = [];
    (questions || []).forEach(function (q) {
      const e = upsertWrongEntry(s, q);
      if (e) saved.push(e);
    });
    save();
    return saved;
  }

  function recordAnswer(isCorrect, wrongItem) {
    const s = get();
    s.totalSolved += 1;
    if (isCorrect) {
      s.totalCorrect += 1;
      s.stars += 1;
    } else if (wrongItem) {
      upsertWrongEntry(s, wrongItem);
    }
    save();
  }

  function removeWrongNote(idOrKey) {
    const s = get();
    s.wrongNotes = s.wrongNotes.filter(function (w) {
      return w.id !== idOrKey && w.key !== idOrKey && w.fp !== idOrKey;
    });
    save();
  }

  function clearWrongNotes() {
    const s = get();
    s.wrongNotes = [];
    save();
  }

  function resolveLessonTargetDays(lessonId, unitId) {
    const s = get();
    const pref = sanitizeMissionDaysPref(s.missionTotalDays, DEFAULT_STATE.missionTotalDays);
    if (pref !== 'auto') return pref;
    if (MathBank.engine && MathBank.engine.getLessonRecommendedDays) {
      return sanitizeNumericDays(MathBank.engine.getLessonRecommendedDays(unitId || '', lessonId || ''), 3);
    }
    return 3;
  }

  function getLessonMissionStatus(lessonId, unitId) {
    const s = get();
    const resolvedDays = resolveLessonTargetDays(lessonId, unitId);
    const prev = s.lessonProgress && s.lessonProgress[lessonId];

    // 기존 저장 데이터(일차 도입 전 completed:true) 호환: 이미 클리어된 차시는 완료 유지
    if (prev && prev.completed && !Array.isArray(prev.completedDays)) {
      const legacyDays = sanitizeNumericDays(prev.totalDays, resolvedDays);
      const allDays = [];
      for (let d = 1; d <= legacyDays; d++) allDays.push(d);
      return {
        totalDays: legacyDays,
        completedDays: allDays,
        daysDone: legacyDays,
        nextDay: legacyDays,
        completed: true,
        dayScores: prev.dayScores || {}
      };
    }

    // 이미 완료된 차시는 완료 당시 totalDays를 존중해 설정 변경으로 완료가 풀리지 않도록 보호
    const targetDays = (prev && prev.completed && prev.totalDays)
      ? sanitizeNumericDays(prev.totalDays, resolvedDays)
      : resolvedDays;

    const rawDays = (prev && Array.isArray(prev.completedDays)) ? prev.completedDays : [];
    const daySet = {};
    rawDays.forEach(function (d) {
      const n = Math.floor(Number(d));
      if (n >= 1 && n <= targetDays) daySet[n] = true;
    });
    const completedDays = Object.keys(daySet).map(Number).sort(function (a, b) { return a - b; });
    const completed = completedDays.length >= targetDays;

    let nextDay = targetDays;
    for (let d = 1; d <= targetDays; d++) {
      if (!daySet[d]) {
        nextDay = d;
        break;
      }
    }

    return {
      totalDays: targetDays,
      completedDays: completedDays,
      daysDone: completedDays.length,
      nextDay: nextDay,
      completed: completed,
      dayScores: (prev && prev.dayScores) ? prev.dayScores : {}
    };
  }

  function markMissionDayComplete(lessonId, dayNo, totalDays, pct, unitId) {
    const s = get();
    const prevStatus = getLessonMissionStatus(lessonId, unitId);
    const targetDays = prevStatus.completed
      ? prevStatus.totalDays
      : sanitizeNumericDays(totalDays, prevStatus.totalDays);
    const day = Math.max(1, Math.min(targetDays, Math.floor(Number(dayNo) || 1)));
    const prev = s.lessonProgress[lessonId] || {};

    const daySet = {};
    prevStatus.completedDays.forEach(function (d) {
      if (d >= 1 && d <= targetDays) daySet[d] = true;
    });

    const isNewDay = !daySet[day];
    daySet[day] = true;
    const completedDays = Object.keys(daySet).map(Number).sort(function (a, b) { return a - b; });
    const completed = completedDays.length >= targetDays;
    const isLessonNewlyCleared = completed && !prevStatus.completed;

    const dayScores = Object.assign({}, prevStatus.dayScores || {});
    dayScores[String(day)] = Math.max(pct || 0, Number(dayScores[String(day)] || 0));

    let nextDay = targetDays;
    for (let d = 1; d <= targetDays; d++) {
      if (!daySet[d]) {
        nextDay = d;
        break;
      }
    }

    s.lessonProgress[lessonId] = {
      completed: completed,
      completedDays: completedDays,
      totalDays: targetDays,
      dayScores: dayScores,
      bestPct: Math.max(pct || 0, prev.bestPct || 0),
      attempts: (prev.attempts || 0) + 1,
      updatedAt: new Date().toISOString()
    };

    let bonusStars = 0;
    if (isNewDay) bonusStars += 2;
    if (isLessonNewlyCleared) bonusStars += 5;
    if (bonusStars > 0) s.stars += bonusStars;

    save();
    return {
      dayNo: day,
      isNewDay: isNewDay,
      isLessonNewlyCleared: isLessonNewlyCleared,
      daysDone: completedDays.length,
      totalDays: targetDays,
      completed: completed,
      completedDays: completedDays,
      nextDay: nextDay,
      bonusStars: bonusStars
    };
  }

  function getUnitMissionSummary(unit) {
    const lessons = (unit && unit.lessons) || [];
    let clearedLessons = 0;
    let totalDaysDone = 0;
    let totalDaysAll = 0;
    lessons.forEach(function (l) {
      const ms = getLessonMissionStatus(l.id, unit && unit.id);
      if (ms.completed) clearedLessons++;
      totalDaysDone += ms.daysDone;
      totalDaysAll += ms.totalDays;
    });
    const totalLessons = lessons.length;
    return {
      clearedLessons: clearedLessons,
      totalLessons: totalLessons,
      totalDaysDone: totalDaysDone,
      totalDaysAll: totalDaysAll,
      unitCleared: totalLessons > 0 && clearedLessons === totalLessons,
      pct: totalDaysAll ? Math.round((totalDaysDone / totalDaysAll) * 100) : 0
    };
  }

  function markLessonComplete(lessonId, pct) {
    const s = get();
    const prevStatus = getLessonMissionStatus(lessonId);
    const targetDays = prevStatus.totalDays;
    const allDays = [];
    for (let d = 1; d <= targetDays; d++) allDays.push(d);
    const prev = s.lessonProgress[lessonId];
    const isNew = !prevStatus.completed;
    s.lessonProgress[lessonId] = {
      completed: true,
      completedDays: allDays,
      totalDays: targetDays,
      dayScores: (prev && prev.dayScores) || {},
      bestPct: Math.max(pct || 0, prev ? (prev.bestPct || 0) : 0),
      attempts: (prev ? (prev.attempts || 0) : 0) + 1,
      updatedAt: new Date().toISOString()
    };
    if (isNew) s.stars += 5;
    save();
    return isNew;
  }

  function addRecentRound(meta) {
    const s = get();
    s.recentRounds.unshift(Object.assign({ createdAt: new Date().toISOString() }, meta));
    if (s.recentRounds.length > 12) s.recentRounds = s.recentRounds.slice(0, 12);
    save();
  }

  /* ===================== 풀이 중 자동 임시저장 · 이어풀기 세션 관리 ===================== */
  function saveSession(key, data) {
    if (!key) return;
    const s = get();
    if (!s.activeSessions || typeof s.activeSessions !== 'object') s.activeSessions = {};
    const qs = data && data.roundSet && data.roundSet.questions;
    const total = Array.isArray(qs) ? qs.length : 0;
    const idx = Math.max(0, Number(data && data.idx) || 0);
    if (!data || !total || idx >= total) {
      delete s.activeSessions[key];
      save();
      return;
    }
    s.activeSessions[key] = Object.assign({}, data, {
      key: key,
      idx: idx,
      total: total,
      updatedAt: new Date().toISOString()
    });
    const keys = Object.keys(s.activeSessions);
    if (keys.length > 10) {
      keys.sort(function (a, b) {
        return String(s.activeSessions[b].updatedAt || '').localeCompare(String(s.activeSessions[a].updatedAt || ''));
      });
      keys.slice(10).forEach(function (oldK) { delete s.activeSessions[oldK]; });
    }
    save();
  }

  function getSession(key) {
    if (!key) return null;
    const s = get();
    const item = s.activeSessions && s.activeSessions[key];
    if (!item || !item.roundSet || !Array.isArray(item.roundSet.questions) || !item.roundSet.questions.length) {
      return null;
    }
    if (item.idx >= item.roundSet.questions.length) return null;
    return item;
  }

  function clearSession(key) {
    if (!key) return;
    const s = get();
    if (s.activeSessions && s.activeSessions[key]) {
      delete s.activeSessions[key];
      save();
    }
  }

  function getLatestSession(filterFn) {
    const s = get();
    const map = s.activeSessions || {};
    const list = Object.keys(map).map(function (k) { return map[k]; }).filter(function (item) {
      if (!item || !item.roundSet || !Array.isArray(item.roundSet.questions) || !item.roundSet.questions.length) return false;
      if (item.idx >= item.roundSet.questions.length) return false;
      if (item.idx <= 0 && !item.firstTryWrong && !item.hintLevel) return false;
      return filterFn ? !!filterFn(item) : true;
    });
    if (!list.length) return null;
    list.sort(function (a, b) {
      return String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
    });
    return list[0];
  }

  function getLessonSession(lessonId) {
    return getLatestSession(function (item) {
      return item.kind === 'lesson' && item.lessonId === lessonId;
    });
  }

  /* ===================== 발행 학습지 스냅샷 & 1:1 터치 채점 관리 ===================== */
  const MAX_PRINTED_SHEETS = 30;

  function makeSlotKey(roundIdx, qIdx) {
    return 'r' + roundIdx + '_q' + qIdx;
  }

  function makeSnapshotHash(title, seed, rounds) {
    const ids = [];
    (rounds || []).forEach(function (r) {
      const list = (r && (r.questions || r.items)) || [];
      list.forEach(function (q) {
        ids.push((q.unitId || '') + ':' + (q.templateId || q.id || '') + ':' + (q.answer != null ? q.answer : ''));
      });
    });
    return (title || '') + '|' + (seed || '') + '|' + ids.join(',');
  }

  function getPrintedSheets() {
    const s = get();
    if (!Array.isArray(s.printedSheets)) s.printedSheets = [];
    return s.printedSheets;
  }

  function getPrintedSheetById(id) {
    if (!id) return null;
    return getPrintedSheets().find(function (item) { return item.id === id; }) || null;
  }

  function savePrintedSheet(opts) {
    opts = opts || {};
    const s = get();
    if (!Array.isArray(s.printedSheets)) s.printedSheets = [];
    const clonedRounds = deepClone(opts.rounds || []);
    let totalCount = 0;
    clonedRounds.forEach(function (r) {
      totalCount += ((r && (r.questions || r.items)) || []).length;
    });
    if (totalCount <= 0) return null;

    const title = opts.title || (clonedRounds[0] && clonedRounds[0].title) || '맞춤 수학 학습지';
    const seed = opts.seed || (clonedRounds[0] && clonedRounds[0].seed) || '';
    const hash = makeSnapshotHash(title, seed, clonedRounds);
    const nowIso = new Date().toISOString();

    if (s.printedSheets[0] && s.printedSheets[0].snapshotHash === hash) {
      s.printedSheets[0].createdAt = nowIso;
      save();
      return s.printedSheets[0];
    }

    const record = {
      id: 'ps_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      createdAt: nowIso,
      title: title,
      seed: seed,
      unitIds: Array.isArray(opts.unitIds) ? opts.unitIds.slice() : [],
      totalCount: totalCount,
      rounds: clonedRounds,
      marks: {},
      gradedAt: null,
      syncedAt: null,
      snapshotHash: hash
    };

    s.printedSheets.unshift(record);
    if (s.printedSheets.length > MAX_PRINTED_SHEETS) {
      s.printedSheets = s.printedSheets.slice(0, MAX_PRINTED_SHEETS);
    }
    save();
    return record;
  }

  function deletePrintedSheet(id) {
    const s = get();
    if (!Array.isArray(s.printedSheets)) return;
    s.printedSheets = s.printedSheets.filter(function (item) { return item.id !== id; });
    save();
  }

  function saveSheetGrading(sheetId, marksMap) {
    const s = get();
    if (!Array.isArray(s.printedSheets)) return null;
    const sheet = s.printedSheets.find(function (item) { return item.id === sheetId; });
    if (!sheet) return null;

    const cleanMarks = {};
    Object.keys(marksMap || {}).forEach(function (k) {
      if (marksMap[k] === 'wrong' || marksMap[k] === 'unsure') {
        cleanMarks[k] = marksMap[k];
      }
    });
    const nowIso = new Date().toISOString();
    sheet.marks = cleanMarks;
    sheet.gradedAt = nowIso;
    sheet.syncedAt = nowIso;

    const activeKeys = {};
    const passedMatchIds = {};
    let passedCount = 0;

    (sheet.rounds || []).forEach(function (round, rIdx) {
      const list = (round && (round.questions || round.items)) || [];
      list.forEach(function (q, qIdx) {
        const slotKey = makeSlotKey(rIdx, qIdx);
        const stVal = cleanMarks[slotKey];
        const qKey = q.fp || ((q.templateId || q.drillTopicId || 'q') + ':' + (q.prompt || q.expr || ''));
        if (stVal === 'wrong' || stVal === 'unsure') {
          activeKeys[qKey] = true;
          upsertWrongEntry(s, q, { status: stVal, sourceSheetId: sheet.id });
        } else {
          // 체크하지 않은 문항(= 맞은 문항): 기존 오답 목록과 대조해 맞힘 횟수만 +1 (자동 삭제 안 함)
          let matched = (s.wrongNotes || []).find(function (w) {
            return w && w.key === qKey && w.lastSheetId !== sheet.id;
          });
          if (!matched && q.templateId) {
            matched = (s.wrongNotes || []).find(function (w) {
              return w && w.templateId === q.templateId && w.lastSheetId !== sheet.id && !passedMatchIds[w.id];
            });
          }
          if (matched) {
            if (!Array.isArray(matched.passedSheetIds)) matched.passedSheetIds = [];
            if (matched.passedSheetIds.indexOf(sheet.id) === -1) {
              matched.passCount = (Number(matched.passCount) || 0) + 1;
              matched.passedSheetIds.push(sheet.id);
              matched.lastPassedAt = nowIso;
              passedMatchIds[matched.id] = true;
              passedCount += 1;
            }
          }
        }
      });
    });

    // 같은 학습지에서 방금 체크 해제한 항목(다른 출처 이력이 없는 경우) 정리
    s.wrongNotes = (s.wrongNotes || []).filter(function (w) {
      if (w.lastSheetId === sheet.id && !activeKeys[w.key] && (Number(w.wrongCount) || 1) <= 1) {
        return false;
      }
      return true;
    });

    sheet._lastPassedCount = passedCount;
    save();
    return sheet;
  }

  function getNotesByStatus(filter) {
    const s = get();
    const f = filter || 'all';
    return (s.wrongNotes || []).map(function (w) {
      return Object.assign({}, w, { status: w.status === 'unsure' ? 'unsure' : 'wrong' });
    }).filter(function (w) {
      return f === 'all' ? true : w.status === f;
    });
  }

  function getLastSheetSelection() {
    const s = get();
    const sel = s.lastSheetSelection;
    if (!sel || !Array.isArray(sel.unitIds) || !sel.unitIds.length) return null;
    return deepClone(sel);
  }

  function saveLastSheetSelection(sel) {
    if (!sel || !Array.isArray(sel.unitIds) || !sel.unitIds.length) return;
    const s = get();
    s.lastSheetSelection = {
      semester: sel.semester || '',
      unitIds: sel.unitIds.slice(),
      lessonMap: sel.lessonMap ? deepClone(sel.lessonMap) : {},
      savedAt: new Date().toISOString()
    };
    save();
  }

  function exportJSON() {
    return JSON.stringify(get(), null, 2);
  }

  function importJSON(str) {
    const parsed = JSON.parse(str);
    if (!parsed || typeof parsed !== 'object') throw new Error('올바른 백업 파일이 아닙니다.');
    state = Object.assign(deepClone(DEFAULT_STATE), parsed);
    state.missionCounts = sanitizeCounts(state.missionCounts, DEFAULT_STATE.missionCounts);
    state.missionTotalDays = sanitizeMissionDaysPref(state.missionTotalDays, DEFAULT_STATE.missionTotalDays);
    if (!Array.isArray(state.printedSheets)) state.printedSheets = [];
    save();
    return state;
  }

  load();

  MathBank.state = {
    get: get,
    save: save,
    updateProfile: updateProfile,
    updatePrintPrefs: updatePrintPrefs,
    updateMissionCounts: updateMissionCounts,
    updateMissionTotalDays: updateMissionTotalDays,
    updateChallengeCounts: updateChallengeCounts,
    updateUnitQuizCounts: updateUnitQuizCounts,
    recordAnswer: recordAnswer,
    recordWrongBatch: recordWrongBatch,
    removeWrongNote: removeWrongNote,
    clearWrongNotes: clearWrongNotes,
    getPrintedSheets: getPrintedSheets,
    getPrintedSheetById: getPrintedSheetById,
    savePrintedSheet: savePrintedSheet,
    deletePrintedSheet: deletePrintedSheet,
    saveSheetGrading: saveSheetGrading,
    getNotesByStatus: getNotesByStatus,
    getLastSheetSelection: getLastSheetSelection,
    saveLastSheetSelection: saveLastSheetSelection,
    getLessonMissionStatus: getLessonMissionStatus,
    markMissionDayComplete: markMissionDayComplete,
    getUnitMissionSummary: getUnitMissionSummary,
    markLessonComplete: markLessonComplete,
    addRecentRound: addRecentRound,
    saveSession: saveSession,
    getSession: getSession,
    clearSession: clearSession,
    getLatestSession: getLatestSession,
    getLessonSession: getLessonSession,
    exportJSON: exportJSON,
    importJSON: importJSON
  };
})(window);
