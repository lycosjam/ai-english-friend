/* =========================================================
   js/data/stats-engine.js · 연산 유형별 / 단원·회차·난이도별 / 기간별 + 요약 대시보드 집계 엔진
   - 종이 학습지(paper_sheet), 인앱풀기(math_bank_inapp), 수학월드(math_world) 통합 및 출처 필터 지원
   - [개선] 한눈에 보는 요약 대시보드(getOverviewDashboard): KPI · 출처 비중 · 취약 TOP 3 · 단원 막대 · 추이 시리즈
   - [개선] 회차별 기록에 고정 sheetNo 반영
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

  function parseDateSafe(iso) {
    const d = new Date(iso || '');
    return isNaN(d.getTime()) ? null : d;
  }

  function cutoffDateForRange(range) {
    if (!range || range === 'all') return null;
    const days = range === '7d' ? 7 : (range === '14d' ? 14 : (range === '30d' ? 30 : (range === '90d' ? 90 : 0)));
    if (!days) return null;
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - (days - 1));
    return d;
  }

  function matchesSource(evSource, filter) {
    if (!filter || filter === 'all') return true;
    if (filter === 'paper_sheet') return evSource === 'paper_sheet';
    if (filter === 'math_bank_inapp') return evSource === 'math_bank_inapp';
    if (filter === 'math_world') return String(evSource || '').indexOf('math_world') === 0;
    return evSource === filter;
  }

  function filterEvents(childId, opts) {
    opts = opts || {};
    const events = (MathBank.state && MathBank.state.getSolveEventsForChild)
      ? MathBank.state.getSolveEventsForChild(childId)
      : [];
    const cutoff = cutoffDateForRange(opts.range || 'all');
    const sourceFilter = opts.source || 'all';
    const gradeFilter = opts.grade != null ? Number(opts.grade) : null;

    return events.filter(function (ev) {
      if (!matchesSource(ev.source, sourceFilter)) return false;
      if (gradeFilter != null && Number(ev.grade) !== gradeFilter) return false;
      if (cutoff) {
        const dt = parseDateSafe(ev.playedAt || ev.gradedAt);
        if (!dt || dt < cutoff) return false;
      }
      return true;
    }).sort(function (a, b) {
      return String(a.playedAt || '').localeCompare(String(b.playedAt || ''));
    });
  }

  function calcAcc(correct, total) {
    if (!total) return null;
    return Math.round((correct / total) * 100);
  }

  function resolveCalcMeta(topicId, isPrinciple) {
    if (isPrinciple && MathBank.principleDrill && MathBank.principleDrill.hasTopic && MathBank.principleDrill.hasTopic(topicId)) {
      const t = MathBank.principleDrill.getTopic(topicId);
      return {
        grade: t.grade || 1,
        category: '원리·전략 연산',
        label: t.label || t.shortLabel || topicId
      };
    }
    if (MathBank.drillBank && MathBank.drillBank.getTopic) {
      const t = MathBank.drillBank.getTopic(topicId);
      if (t && t.id === topicId) {
        return {
          grade: t.grade || 1,
          category: t.category || '순수 연산',
          label: t.label || t.shortLabel || topicId
        };
      }
    }
    return { grade: 1, category: '연산', label: topicId || '기타 연산' };
  }

  /* =========================================================
     1. 연산 유형별 통계 표 (출제 수 · O/△/✕ · 정답률 · 최근 3회 추이)
     ========================================================= */
  function getCalcTypeTable(childId, opts) {
    opts = opts || {};
    const events = filterEvents(childId, opts);
    const map = {};

    events.forEach(function (ev) {
      const sessionAgg = {};
      (ev.items || []).forEach(function (it) {
        if (it.kind !== 'calc' && it.kind !== 'principle') return;
        const tid = it.drillTopicId || 'calc_misc';
        const isP = it.kind === 'principle' || !!it.isPrincipleDrill;
        if (!map[tid]) {
          const meta = resolveCalcMeta(tid, isP);
          map[tid] = {
            topicId: tid,
            isPrinciple: isP,
            grade: Number(it.grade || meta.grade || 1),
            category: meta.category,
            label: meta.label,
            total: 0,
            correct: 0,
            unsure: 0,
            wrong: 0,
            sessionRates: []
          };
        }
        const row = map[tid];
        row.total++;
        if (it.result === 'wrong') row.wrong++;
        else if (it.result === 'unsure') row.unsure++;
        else row.correct++;

        if (!sessionAgg[tid]) sessionAgg[tid] = { total: 0, correct: 0 };
        sessionAgg[tid].total++;
        if (it.result === 'correct' || it.result === 'unsure') sessionAgg[tid].correct++;
      });

      Object.keys(sessionAgg).forEach(function (tid) {
        const sa = sessionAgg[tid];
        if (sa.total > 0 && map[tid]) {
          map[tid].sessionRates.push(Math.round((sa.correct / sa.total) * 100));
        }
      });
    });

    let totalAll = 0, correctAll = 0, unsureAll = 0, wrongAll = 0;
    const rows = Object.keys(map).map(function (k) {
      const r = map[k];
      totalAll += r.total;
      correctAll += r.correct;
      unsureAll += r.unsure;
      wrongAll += r.wrong;

      const accuracy = calcAcc(r.correct + r.unsure, r.total);
      let trend = 'new';
      if (r.sessionRates.length >= 2) {
        const recent = r.sessionRates.slice(-3);
        const diff = recent[recent.length - 1] - recent[0];
        trend = diff >= 5 ? 'up' : (diff <= -5 ? 'down' : 'flat');
      }

      return {
        topicId: r.topicId,
        isPrinciple: r.isPrinciple,
        grade: r.grade,
        category: r.category,
        label: r.label,
        total: r.total,
        correct: r.correct,
        unsure: r.unsure,
        wrong: r.wrong,
        accuracy: accuracy,
        recentTrend: trend,
        weakFlag: accuracy != null && accuracy < 75 && r.total >= 3
      };
    });

    rows.sort(function (a, b) {
      if (opts.sortBy === 'weak') {
        return (a.accuracy == null ? 999 : a.accuracy) - (b.accuracy == null ? 999 : b.accuracy);
      }
      if (a.grade !== b.grade) return a.grade - b.grade;
      if (a.category !== b.category) return a.category.localeCompare(b.category);
      return b.total - a.total;
    });

    return {
      rows: rows,
      summary: {
        total: totalAll,
        correct: correctAll,
        unsure: unsureAll,
        wrong: wrongAll,
        accuracy: calcAcc(correctAll + unsureAll, totalAll)
      }
    };
  }

  /* =========================================================
     2. 비연산(단원) 통계: 단원별 × 난이도별(Lv.1~4) 교차 표
     ========================================================= */
  function createEmptyBucket() {
    return { total: 0, correct: 0, unsure: 0, wrong: 0, accuracy: null };
  }

  function getUnitMatrixTable(childId, grade, opts) {
    opts = opts || {};
    const targetGrade = grade != null ? Number(grade) : null;
    const events = filterEvents(childId, Object.assign({}, opts, { grade: targetGrade }));
    const unitMap = {};

    if (opts.includeEmptyUnits && targetGrade != null && MathBank.curriculum && MathBank.curriculum.getUnitsByGrade) {
      MathBank.curriculum.getUnitsByGrade(targetGrade).forEach(function (u) {
        unitMap[u.id] = {
          unitId: u.id,
          grade: u.grade,
          semester: u.semester,
          shortTitle: u.shortTitle,
          byLevel: { 1: createEmptyBucket(), 2: createEmptyBucket(), 3: createEmptyBucket(), 4: createEmptyBucket() },
          total: 0,
          correct: 0,
          unsure: 0,
          wrong: 0
        };
      });
    }

    events.forEach(function (ev) {
      (ev.items || []).forEach(function (it) {
        if (it.kind !== 'unit') return;
        const inferredUid = (MathBank.interop && typeof MathBank.interop.inferUnitIdFromItem === 'function')
          ? MathBank.interop.inferUnitIdFromItem(it)
          : null;
        const uid = (it.unitId && it.unitId !== 'unit_unknown') ? it.unitId : (inferredUid || 'unit_unknown');
        if (!unitMap[uid]) {
          const uObj = MathBank.curriculum ? MathBank.curriculum.getUnit(uid) : null;
          const fallbackTitle = (MathBank.interop && typeof MathBank.interop.resolveUnitTitle === 'function')
            ? MathBank.interop.resolveUnitTitle(uid)
            : uid;
          const semFallback = /^[1-3]-[12]-u/.test(uid) ? uid.slice(0, 3) : '';
          unitMap[uid] = {
            unitId: uid,
            grade: (uObj && uObj.grade) || Number(it.grade || targetGrade || 1),
            semester: (uObj && uObj.semester) || semFallback,
            shortTitle: (uObj && (uObj.shortTitle || uObj.title)) || fallbackTitle || uid,
            byLevel: { 1: createEmptyBucket(), 2: createEmptyBucket(), 3: createEmptyBucket(), 4: createEmptyBucket() },
            total: 0,
            correct: 0,
            unsure: 0,
            wrong: 0
          };
        }
        const row = unitMap[uid];
        const lvl = Math.max(1, Math.min(4, Number(it.level || 1)));
        const cell = row.byLevel[lvl];
        row.total++;
        cell.total++;
        if (it.result === 'wrong') { row.wrong++; cell.wrong++; }
        else if (it.result === 'unsure') { row.unsure++; cell.unsure++; }
        else { row.correct++; cell.correct++; }
      });
    });

    const summary = {
      byLevel: { 1: createEmptyBucket(), 2: createEmptyBucket(), 3: createEmptyBucket(), 4: createEmptyBucket() },
      total: 0,
      correct: 0,
      unsure: 0,
      wrong: 0,
      accuracy: null
    };

    const rows = Object.keys(unitMap).map(function (uid) {
      const r = unitMap[uid];
      [1, 2, 3, 4].forEach(function (lv) {
        const c = r.byLevel[lv];
        c.accuracy = calcAcc(c.correct + c.unsure, c.total);
        summary.byLevel[lv].total += c.total;
        summary.byLevel[lv].correct += c.correct;
        summary.byLevel[lv].unsure += c.unsure;
        summary.byLevel[lv].wrong += c.wrong;
      });
      summary.total += r.total;
      summary.correct += r.correct;
      summary.unsure += r.unsure;
      summary.wrong += r.wrong;
      r.accuracy = calcAcc(r.correct + r.unsure, r.total);
      r.weakFlag = r.accuracy != null && r.accuracy < 75 && r.total >= 3;
      return r;
    });

    [1, 2, 3, 4].forEach(function (lv) {
      summary.byLevel[lv].accuracy = calcAcc(summary.byLevel[lv].correct + summary.byLevel[lv].unsure, summary.byLevel[lv].total);
    });
    summary.accuracy = calcAcc(summary.correct + summary.unsure, summary.total);

    rows.sort(function (a, b) {
      if (a.semester !== b.semester) return String(a.semester).localeCompare(String(b.semester));
      return String(a.unitId).localeCompare(String(b.unitId));
    });

    return { rows: rows, summary: summary };
  }

  /* =========================================================
     3. 난이도별(Lv.1~4) 단독 요약 표 (+ 오개념 문항 별도 집계)
     ========================================================= */
  function getDifficultySummaryTable(childId, grade, opts) {
    opts = opts || {};
    const events = filterEvents(childId, Object.assign({}, opts, { grade: grade != null ? Number(grade) : null }));
    const labels = {
      1: 'Lv.1 기본 (개념)',
      2: 'Lv.2 유형 (익힘)',
      3: 'Lv.3 응용 (복합)',
      4: 'Lv.4 심화 (추론)'
    };
    const buckets = {
      1: createEmptyBucket(),
      2: createEmptyBucket(),
      3: createEmptyBucket(),
      4: createEmptyBucket()
    };
    const misc = createEmptyBucket();

    events.forEach(function (ev) {
      (ev.items || []).forEach(function (it) {
        if (it.kind !== 'unit') return;
        const lv = Math.max(1, Math.min(4, Number(it.level || 1)));
        const b = buckets[lv];
        b.total++;
        if (it.result === 'wrong') b.wrong++;
        else if (it.result === 'unsure') b.unsure++;
        else b.correct++;

        if (it.misconception) {
          misc.total++;
          if (it.result === 'wrong') misc.wrong++;
          else if (it.result === 'unsure') misc.unsure++;
          else misc.correct++;
        }
      });
    });

    const rows = [1, 2, 3, 4].map(function (lv) {
      const b = buckets[lv];
      return {
        level: lv,
        label: labels[lv],
        total: b.total,
        correct: b.correct,
        unsure: b.unsure,
        wrong: b.wrong,
        accuracy: calcAcc(b.correct + b.unsure, b.total)
      };
    });
    misc.accuracy = calcAcc(misc.correct + misc.unsure, misc.total);

    return { rows: rows, misconception: misc };
  }

  /* =========================================================
     4. 회차별 통계 표 (발행된 학습지 + 인앱풀기 + 수학월드 통합 조회)
     ========================================================= */
  function formatDateMD(iso) {
    const d = parseDateSafe(iso);
    if (!d) return '-';
    return String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0');
  }

  function getRoundHistoryTable(childId, opts) {
    opts = opts || {};
    const cutoff = cutoffDateForRange(opts.range || 'all');
    const sourceFilter = opts.source || 'all';
    const sheets = (MathBank.state && MathBank.state.getSheetsForChild)
      ? MathBank.state.getSheetsForChild(childId)
      : [];
    const rows = [];

    if (sourceFilter === 'all' || sourceFilter === 'paper_sheet') {
      sheets.forEach(function (s, idx) {
        const dt = parseDateSafe(s.createdAt);
        if (cutoff && (!dt || dt < cutoff)) return;
        const graded = !!s.gradedAt;
        const total = Number(s.totalCount || 0);
        const wrong = Number(s.wrongCount || 0);
        const unsure = Number(s.unsureCount || 0);
        const correct = graded ? Math.max(0, total - wrong - unsure) : 0;
        rows.push({
          id: s.id,
          roundNo: Number(s.sheetNo) > 0 ? Number(s.sheetNo) : (sheets.length - idx),
          dateIso: s.createdAt,
          dateLabel: formatDateMD(s.createdAt),
          source: 'paper_sheet',
          sourceLabel: '학습지',
          grade: Number(s.grade || 1),
          title: s.title || '맞춤 학습지',
          total: total,
          correct: correct,
          unsure: unsure,
          wrong: wrong,
          accuracy: graded ? calcAcc(correct + unsure, total) : null,
          graded: graded
        });
      });
    }

    if (sourceFilter === 'all' || sourceFilter === 'math_bank_inapp') {
      const inappEvents = filterEvents(childId, { range: opts.range || 'all', source: 'math_bank_inapp' });
      inappEvents.forEach(function (ev) {
        const items = ev.items || [];
        let c = 0, u = 0, w = 0;
        items.forEach(function (it) {
          if (it.result === 'wrong') w++;
          else if (it.result === 'unsure') u++;
          else c++;
        });
        rows.push({
          id: ev.id,
          roundNo: null,
          dateIso: ev.playedAt,
          dateLabel: formatDateMD(ev.playedAt),
          source: 'math_bank_inapp',
          sourceLabel: '인앱풀기',
          grade: Number(ev.grade || 1),
          title: ev.title || '인앱 문제 풀기',
          total: items.length,
          correct: c,
          unsure: u,
          wrong: w,
          accuracy: calcAcc(c + u, items.length),
          graded: true
        });
      });
    }

    if (sourceFilter === 'all' || sourceFilter === 'math_world') {
      const extEvents = filterEvents(childId, { range: opts.range || 'all', source: 'math_world' });
      extEvents.forEach(function (ev) {
        const items = ev.items || [];
        let c = 0, u = 0, w = 0;
        items.forEach(function (it) {
          if (it.result === 'wrong') w++;
          else if (it.result === 'unsure') u++;
          else c++;
        });
        const evGrade = Number(ev.grade || 1);
        const resolvedTitle = (MathBank.interop && typeof MathBank.interop.buildSessionTitle === 'function')
          ? MathBank.interop.buildSessionTitle(ev.source, items, ev.title, evGrade)
          : (ev.title || (ev.source === 'math_world_unit' ? (evGrade + '학년 단원 풀이') : (evGrade + '학년 연산 풀이')));
        rows.push({
          id: ev.id,
          roundNo: null,
          dateIso: ev.playedAt,
          dateLabel: formatDateMD(ev.playedAt),
          source: ev.source,
          sourceLabel: '수학월드',
          isMathWorld: true,
          grade: evGrade,
          title: resolvedTitle,
          total: items.length,
          correct: c,
          unsure: u,
          wrong: w,
          accuracy: calcAcc(c + u, items.length),
          graded: true
        });
      });
    }

    rows.sort(function (a, b) {
      return String(b.dateIso || '').localeCompare(String(a.dateIso || ''));
    });

    return { rows: rows };
  }

  /* =========================================================
     5. 기간별 흐름 표 (일별 / 주간 / 월별)
     ========================================================= */
  function getPeriodBucketMeta(iso, granularity) {
    const d = parseDateSafe(iso);
    if (!d) return { key: '0000', label: '-' };
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');

    if (granularity === 'day') {
      return { key: y + '-' + m + '-' + day, label: Number(m) + '.' + Number(day) };
    }
    if (granularity === 'month') {
      return { key: y + '-' + m, label: y + '.' + m };
    }
    const tmp = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const dow = (tmp.getDay() + 6) % 7;
    tmp.setDate(tmp.getDate() - dow);
    const wy = tmp.getFullYear();
    const wm = String(tmp.getMonth() + 1).padStart(2, '0');
    const wd = String(tmp.getDate()).padStart(2, '0');
    const weekOfMonth = Math.ceil(tmp.getDate() / 7);
    return {
      key: wy + '-' + wm + '-W' + wd,
      label: Number(wm) + '월 ' + weekOfMonth + '주'
    };
  }

  function getPeriodTrendTable(childId, opts) {
    opts = opts || {};
    const granularity = opts.granularity || 'week';
    const scope = opts.scope || 'all';
    const events = filterEvents(childId, opts);
    const map = {};

    events.forEach(function (ev) {
      const pm = getPeriodBucketMeta(ev.playedAt || ev.gradedAt, granularity);
      if (!map[pm.key]) {
        map[pm.key] = {
          periodKey: pm.key,
          periodLabel: pm.label,
          sessionCount: 0,
          total: 0,
          correct: 0,
          calcTotal: 0,
          calcCorrect: 0,
          unitTotal: 0,
          unitCorrect: 0,
          resolvedWrongCount: 0
        };
      }
      const row = map[pm.key];
      let matchedAny = false;
      (ev.items || []).forEach(function (it) {
        const isCalc = it.kind === 'calc' || it.kind === 'principle';
        if (scope === 'calc' && !isCalc) return;
        if (scope === 'unit' && isCalc) return;
        matchedAny = true;
        row.total++;
        const isPass = it.result === 'correct' || it.result === 'unsure';
        if (isPass) row.correct++;
        if (isCalc) {
          row.calcTotal++;
          if (isPass) row.calcCorrect++;
        } else {
          row.unitTotal++;
          if (isPass) row.unitCorrect++;
        }
      });
      if (matchedAny) row.sessionCount++;
    });

    const allNotes = (MathBank.state && MathBank.state.getWrongNotesForChild)
      ? MathBank.state.getWrongNotesForChild(childId, { includeMastered: true })
      : [];
    allNotes.forEach(function (w) {
      if (w.status !== 'mastered' || !w.masteredAt) return;
      const pm = getPeriodBucketMeta(w.masteredAt, granularity);
      if (map[pm.key]) map[pm.key].resolvedWrongCount++;
    });

    const rows = Object.keys(map).sort().map(function (k) {
      const r = map[k];
      return {
        periodKey: r.periodKey,
        periodLabel: r.periodLabel,
        sessionCount: r.sessionCount,
        total: r.total,
        calcTotal: r.calcTotal,
        calcAccuracy: calcAcc(r.calcCorrect, r.calcTotal),
        unitTotal: r.unitTotal,
        unitAccuracy: calcAcc(r.unitCorrect, r.unitTotal),
        overallAccuracy: calcAcc(r.correct, r.total),
        resolvedWrongCount: r.resolvedWrongCount
      };
    });

    return { granularity: granularity, scope: scope, rows: rows };
  }

  /* =========================================================
     6. 한눈에 보는 요약 대시보드 (Overview)
     ========================================================= */
  function getOverviewDashboard(childId, grade, opts) {
    opts = opts || {};
    const range = opts.range || '30d';
    const source = opts.source || 'all';
    const targetGrade = grade != null ? Number(grade) : null;

    const filteredEvents = filterEvents(childId, { range: range, source: source });
    let total = 0, correct = 0, unsure = 0, wrong = 0;
    filteredEvents.forEach(function (ev) {
      (ev.items || []).forEach(function (it) {
        total++;
        if (it.result === 'wrong') wrong++;
        else if (it.result === 'unsure') unsure++;
        else correct++;
      });
    });

    const allRangeEvents = filterEvents(childId, { range: range, source: 'all' });
    const srcMap = {
      paper_sheet: { id: 'paper_sheet', label: '학습지 PDF', ico: '🖨️', color: '#2563EB', total: 0, correct: 0, unsure: 0, wrong: 0, sessions: 0 },
      math_bank_inapp: { id: 'math_bank_inapp', label: '인앱풀기', ico: '✏️', color: '#10B981', total: 0, correct: 0, unsure: 0, wrong: 0, sessions: 0 },
      math_world: { id: 'math_world', label: '수학월드', ico: '🏔️', color: '#8B5CF6', total: 0, correct: 0, unsure: 0, wrong: 0, sessions: 0 }
    };
    let allSrcTotal = 0;
    allRangeEvents.forEach(function (ev) {
      const k = ev.source === 'paper_sheet'
        ? 'paper_sheet'
        : (ev.source === 'math_bank_inapp' ? 'math_bank_inapp' : 'math_world');
      const b = srcMap[k];
      if (!b) return;
      const items = ev.items || [];
      if (!items.length) return;
      b.sessions++;
      items.forEach(function (it) {
        b.total++;
        allSrcTotal++;
        if (it.result === 'wrong') b.wrong++;
        else if (it.result === 'unsure') b.unsure++;
        else b.correct++;
      });
    });
    const sourceItems = ['paper_sheet', 'math_bank_inapp', 'math_world'].map(function (k) {
      const b = srcMap[k];
      return Object.assign({}, b, {
        accuracy: calcAcc(b.correct + b.unsure, b.total),
        pct: allSrcTotal > 0 ? Math.round((b.total / allSrcTotal) * 100) : 0
      });
    });

    const sheets = (MathBank.state && MathBank.state.getSheetsForChild)
      ? MathBank.state.getSheetsForChild(childId)
      : [];
    const pendingSheets = sheets.filter(function (s) { return !s.gradedAt; }).length;
    const activeWrongNotes = (MathBank.state && MathBank.state.getWrongNotesForChild)
      ? MathBank.state.getWrongNotesForChild(childId, { source: source })
      : [];
    const paperWrongNotes = (MathBank.state && MathBank.state.getWrongNotesForChild)
      ? MathBank.state.getWrongNotesForChild(childId, { source: 'paper_sheet' })
      : [];

    const unitTbl = getUnitMatrixTable(childId, targetGrade, { range: range, source: source, includeEmptyUnits: false });
    const calcTbl = getCalcTypeTable(childId, { range: range, source: source, sortBy: 'weak' });

    const unitBars = unitTbl.rows.map(function (r) {
      const acc = r.accuracy != null ? r.accuracy : 0;
      const st = r.accuracy == null ? 'none' : (acc >= 85 ? 'high' : (acc >= 70 ? 'mid' : 'low'));
      return Object.assign({}, r, { status: st });
    });

    const weakCandidates = [];
    unitTbl.rows.forEach(function (r) {
      if (r.total >= 2 && r.accuracy != null && (r.wrong > 0 || r.unsure > 0 || r.accuracy < 85)) {
        weakCandidates.push({
          kind: 'unit',
          id: r.unitId,
          unitId: r.unitId,
          topicId: null,
          grade: r.grade,
          label: r.shortTitle,
          subLabel: (r.semester || (r.grade + '학년')) + ' · 단원',
          total: r.total,
          wrong: r.wrong,
          unsure: r.unsure,
          accuracy: r.accuracy
        });
      }
    });
    calcTbl.rows.forEach(function (r) {
      if (r.total >= 3 && r.accuracy != null && (r.wrong > 0 || r.unsure > 0 || r.accuracy < 85)) {
        weakCandidates.push({
          kind: 'calc',
          id: r.topicId,
          unitId: null,
          topicId: r.topicId,
          grade: r.grade,
          label: r.label,
          subLabel: r.grade + '학년 · ' + r.category,
          total: r.total,
          wrong: r.wrong,
          unsure: r.unsure,
          accuracy: r.accuracy
        });
      }
    });
    weakCandidates.sort(function (a, b) {
      if (a.accuracy !== b.accuracy) return a.accuracy - b.accuracy;
      if (b.wrong !== a.wrong) return b.wrong - a.wrong;
      return b.total - a.total;
    });

    const trendGran = (range === '7d' || range === '14d') ? 'day' : 'week';
    const trendTbl = getPeriodTrendTable(childId, { range: range, source: source, granularity: trendGran, scope: 'all' });
    const trendSeries = trendTbl.rows.slice(-8).map(function (r) {
      return {
        label: r.periodLabel,
        total: r.total,
        accuracy: r.overallAccuracy,
        sessions: r.sessionCount
      };
    });

    return {
      kpi: {
        total: total,
        correct: correct,
        unsure: unsure,
        wrong: wrong,
        accuracy: calcAcc(correct + unsure, total),
        sessionCount: filteredEvents.length,
        pendingSheets: pendingSheets,
        activeWrongCount: activeWrongNotes.length,
        paperWrongCount: paperWrongNotes.length
      },
      sourceBreakdown: {
        allTotal: allSrcTotal,
        items: sourceItems
      },
      weakTop: weakCandidates.slice(0, 3),
      unitBars: unitBars,
      trendGranularity: trendGran,
      trendSeries: trendSeries
    };
  }

  MathBank.stats = {
    getCalcTypeTable: getCalcTypeTable,
    getUnitMatrixTable: getUnitMatrixTable,
    getDifficultySummaryTable: getDifficultySummaryTable,
    getRoundHistoryTable: getRoundHistoryTable,
    getPeriodTrendTable: getPeriodTrendTable,
    getOverviewDashboard: getOverviewDashboard
  };
})(window);
