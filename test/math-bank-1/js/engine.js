/* =========================================================
   js/engine.js · 문제은행 조합 · 중복 제거 · 회차 시드 · 오답 변형 엔진
   - 기본/유형/응용/심화 자유 개수 조합 (예: 기본5+유형5+응용3+심화2, 심화만 20문항 등)
   - 단일 차시 / 단일 단원 / 다단원 누적 출제
   - 1~7회차 다회차 일괄 생성 시 회차 간 중복 최소화
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

  const templateMap = {};   // templateId -> templateObj
  const unitTemplates = {}; // unitId -> [templateObj...]

  function registerTemplates(unitId, list) {
    if (!unitTemplates[unitId]) unitTemplates[unitId] = [];
    (list || []).forEach(function (tpl) {
      tpl.unitId = unitId;
      templateMap[tpl.id] = tpl;
      unitTemplates[unitId].push(tpl);
    });
  }

  function getTemplates(filter) {
    filter = filter || {};
    const unitIds = filter.unitIds && filter.unitIds.length
      ? filter.unitIds
      : Object.keys(unitTemplates);
    let pool = [];
    unitIds.forEach(function (uid) {
      if (unitTemplates[uid]) pool = pool.concat(unitTemplates[uid]);
    });
    if (filter.lessonIds && filter.lessonIds.length) {
      const lessonSet = {};
      filter.lessonIds.forEach(function (id) { lessonSet[id] = true; });
      pool = pool.filter(function (t) {
        if (t.lessonId) return !!lessonSet[t.lessonId];
        if (t.lessonIds && t.lessonIds.length) {
          return t.lessonIds.some(function (x) { return !!lessonSet[x]; });
        }
        return true;
      });
    }
    if (filter.level != null) {
      pool = pool.filter(function (t) { return t.level === Number(filter.level); });
    }
    if (filter.drillOnly) {
      const drillPool = pool.filter(function (t) { return !!t.drillEligible; });
      if (drillPool.length > 0) pool = drillPool;
    }
    return pool;
  }

  /* 정말 가로로 넓은 대형 도판만 1단(full), 나머지는 균일한 2단(half)으로 자동 판정 */
  function resolvePrintWidth(q) {
    const v = q && q.visual;
    if (!v || !v.type) return 'half';
    const t = v.type;
    if (
      t === 'number-line' || t === 'interval-line' ||
      t === 'ruler-measure' || t === 'clip-measure' ||
      t === 'tape-overlap' || t === 'tape-part-whole' ||
      t === 'time-line' || t === 'pattern-strip' || t === 'block-steps'
    ) {
      return 'full';
    }
    if (t === 'analog-clock' && Array.isArray(v.clocks) && v.clocks.length >= 2) return 'full';
    if (t === 'data-table' && ((v.headers && v.headers.length >= 6) || (v.items && v.items.length >= 5))) return 'full';
    if (t === 'dot-graph' && v.items && v.items.length >= 5) return 'full';
    if (t === 'info-table' && v.headers && v.headers.length >= 5) return 'full';
    if (t === 'hundred-chart') return 'full';
    if (t === 'ten-frame' && v.total === 20) return 'full';
    if (t === 'number-strip' && Array.isArray(v.cells) && v.cells.length >= 6) return 'full';
    if (t === 'ordinal-line' && Array.isArray(v.items) && v.items.length >= 6) return 'full';
    if (t === 'icon-strip' && Array.isArray(v.items) && v.items.length >= 7) return 'full';
    return 'half';
  }

  /* 2단(half) 문항끼리 자동 짝맞춤해 옆칸이 비는 현상 제거 (난이도 흐름 유지 · 1..N 순차 번호 재부여) */
  function packQuestionsForLayout(questions) {
    const out = [];
    let pendingHalf = null;
    let deferredFulls = [];

    (questions || []).forEach(function (q) {
      q.layoutWidth = resolvePrintWidth(q);
      if (q.layoutWidth === 'full') {
        if (pendingHalf) {
          deferredFulls.push(q);
        } else {
          out.push(q);
        }
      } else {
        if (!pendingHalf) {
          pendingHalf = q;
        } else {
          out.push(pendingHalf);
          out.push(q);
          pendingHalf = null;
          if (deferredFulls.length) {
            deferredFulls.forEach(function (fq) { out.push(fq); });
            deferredFulls = [];
          }
        }
      }
    });

    if (deferredFulls.length) {
      deferredFulls.forEach(function (fq) { out.push(fq); });
    }
    if (pendingHalf) {
      out.push(pendingHalf);
    }
    out.forEach(function (q, idx) { q.num = idx + 1; });
    return out;
  }

  function instantiateFromTemplate(tpl, rng, usedFps, maxTries, ctx) {
    const tries = maxTries || 24;
    let lastQ = null;
    for (let attempt = 0; attempt < tries; attempt++) {
      const q = tpl.generate(rng, ctx || {});
      if (!q) continue;
      q.templateId = tpl.id;
      q.unitId = tpl.unitId;
      q.lessonId = q.lessonId || (ctx && ctx.lessonId) || tpl.lessonId || '';
      q.level = tpl.level;
      q.layoutWidth = resolvePrintWidth(q);
      q.printWeight = q.printWeight || tpl.printWeight || (tpl.level >= 3 ? 2.4 : 1.5);
      q.drillEligible = !!tpl.drillEligible;
      const fp = q.fp || (tpl.id + '::' + q.prompt + '::' + q.answer);
      q.fp = fp;
      lastQ = q;
      if (!usedFps || !usedFps[fp]) {
        if (usedFps) usedFps[fp] = true;
        return q;
      }
    }
    return lastQ;
  }

  function buildCustomSet(opts) {
    opts = opts || {};
    const seed = opts.seed || MathBank.prng.makeCode('MB');
    const rng = MathBank.prng.create(seed);
    const counts = opts.counts || { 1: 6, 2: 8, 3: 4, 4: 2 };
    const unitIds = opts.unitIds && opts.unitIds.length ? opts.unitIds : ['1-1-u1'];
    const lessonIds = opts.lessonIds && opts.lessonIds.length ? opts.lessonIds : null;
    const isDrill = opts.layout === 'drill';
    const usedFps = opts.sharedUsedFps || {};
    const genCtx = { lessonId: (lessonIds && lessonIds.length === 1) ? lessonIds[0] : '' };

    let questions = [];

    [1, 2, 3, 4].forEach(function (lvl) {
      const target = Math.max(0, Math.min(40, Number(counts[lvl] || 0)));
      if (target === 0) return;

      let pool = getTemplates({
        unitIds: unitIds,
        lessonIds: lessonIds,
        level: lvl,
        drillOnly: isDrill
      });

      if (!pool.length && lessonIds) {
        pool = getTemplates({ unitIds: unitIds, level: lvl, drillOnly: isDrill });
      }
      if (!pool.length) return;

      let order = rng.shuffle(pool);
      let cursor = 0;
      for (let i = 0; i < target; i++) {
        if (cursor >= order.length) {
          order = rng.shuffle(pool);
          cursor = 0;
        }
        const tpl = order[cursor++];
        const q = instantiateFromTemplate(tpl, rng, usedFps, 28, genCtx);
        if (q) {
          q.num = questions.length + 1;
          questions.push(q);
        }
      }
    });

    if (!isDrill) {
      questions = packQuestionsForLayout(questions);
    } else {
      questions.forEach(function (q, idx) { q.num = idx + 1; });
    }

    return {
      seed: seed,
      roundNo: opts.roundNo || 1,
      title: opts.title || buildDefaultTitle(unitIds, lessonIds, counts),
      subtitle: opts.subtitle || buildMixSummary(counts),
      unitIds: unitIds,
      lessonIds: lessonIds,
      counts: counts,
      layout: isDrill ? 'drill' : 'workbook',
      includeConcept: opts.includeConcept !== false,
      questions: questions
    };
  }

  function buildMultiRoundBatch(opts, roundsCount) {
    const n = Math.max(1, Math.min(7, Number(roundsCount || 1)));
    const baseSeed = opts.seed || MathBank.prng.makeCode('MB');
    const sharedUsedFps = {};
    const rounds = [];
    for (let r = 1; r <= n; r++) {
      const roundOpts = Object.assign({}, opts, {
        seed: n === 1 ? baseSeed : (baseSeed + '-R' + r),
        roundNo: r,
        sharedUsedFps: sharedUsedFps
      });
      rounds.push(buildCustomSet(roundOpts));
    }
    return rounds;
  }

  let rerollSeq = 0;

  /* 차시별 특정 난이도(개념/유형/응용/심화) 랜덤 웹앱 세트 생성 */
  function buildLevelPracticeSet(opts) {
    opts = opts || {};
    rerollSeq += 1;
    const unitId = opts.unitId || '1-1-u1';
    const lessonId = opts.lessonId || '';
    const level = Number(opts.level || 1);
    const count = Math.max(3, Math.min(20, Number(opts.count || 5)));
    const seed = opts.seed || ('RND-' + Date.now().toString(36) + '-' + rerollSeq + '-' + Math.floor(1000 + Math.random() * 9000));
    const counts = { 1: 0, 2: 0, 3: 0, 4: 0 };
    counts[level] = count;
    const lesson = lessonId ? MathBank.curriculum.getLesson(unitId, lessonId) : null;
    const unit = MathBank.curriculum.getUnit(unitId);
    const lvlNames = { 1: '개념문제', 2: '유형문제', 3: '응용문제', 4: '★심화문제' };
    const sharedUsedFps = opts.avoidFps ? Object.assign({}, opts.avoidFps) : {};
    return buildCustomSet({
      seed: seed,
      unitIds: [unitId],
      lessonIds: lessonId ? [lessonId] : null,
      counts: counts,
      layout: 'workbook',
      includeConcept: false,
      sharedUsedFps: sharedUsedFps,
      title: (lesson ? lesson.title : (unit ? unit.shortTitle : '')) + ' · ' + (lvlNames[level] || ''),
      subtitle: (lvlNames[level] || '') + ' ' + count + '문항'
    });
  }

  /* 차시별 커스텀 혼합 세트 (오늘미션 / 도전문제 등 자유 난이도 조합) */
  function buildMixedLessonSet(opts) {
    opts = opts || {};
    rerollSeq += 1;
    const unitId = opts.unitId || '1-1-u1';
    const lessonId = opts.lessonId || '';
    const counts = Object.assign({ 1: 0, 2: 0, 3: 0, 4: 0 }, opts.counts || { 1: 5, 2: 3, 3: 0, 4: 0 });
    const seed = opts.seed || ('MSN-' + Date.now().toString(36) + '-' + rerollSeq + '-' + Math.floor(1000 + Math.random() * 9000));
    const lesson = lessonId ? MathBank.curriculum.getLesson(unitId, lessonId) : null;
    const unit = MathBank.curriculum.getUnit(unitId);
    const sharedUsedFps = opts.avoidFps ? Object.assign({}, opts.avoidFps) : {};
    return buildCustomSet({
      seed: seed,
      unitIds: [unitId],
      lessonIds: lessonId ? [lessonId] : null,
      counts: counts,
      layout: 'workbook',
      includeConcept: false,
      sharedUsedFps: sharedUsedFps,
      title: opts.title || ((lesson ? lesson.title : (unit ? unit.shortTitle : '')) + ' · 오늘미션'),
      subtitle: opts.subtitle || buildMixSummary(counts)
    });
  }

  /* 차시별 교과서(Lv.1)+수학익힘(Lv.2) 유형 수에 따라 권장 완주 일수 자동 판정 (2~3일차) */
  function getLessonRecommendedDays(unitId, lessonId) {
    let uid = unitId || '';
    if (!uid && lessonId && MathBank.curriculum && MathBank.curriculum.getUnitsBySemester) {
      const allUnits = (MathBank.curriculum.getUnitsBySemester('1-1') || []).concat(
        MathBank.curriculum.getUnitsBySemester('1-2') || []
      );
      for (let i = 0; i < allUnits.length; i++) {
        const ls = allUnits[i].lessons || [];
        if (ls.some(function (x) { return x.id === lessonId; })) {
          uid = allUnits[i].id;
          break;
        }
      }
    }
    const c1 = getTemplates({ unitIds: uid ? [uid] : null, lessonIds: lessonId ? [lessonId] : null, level: 1 }).length;
    const c2 = getTemplates({ unitIds: uid ? [uid] : null, lessonIds: lessonId ? [lessonId] : null, level: 2 }).length;
    return (c1 + c2) >= 4 ? 3 : 2;
  }

  /* 차시별 다일차 오늘미션 계획(A안+B안: 교과서 개념 → 수학익힘 유형, Lv.3 응용 제외) */
  function getMissionDayPlan(dayNo, totalDays, baseCounts) {
    const total = Math.max(2, Math.min(5, Math.floor(Number(totalDays) || 3)));
    const day = Math.max(1, Math.min(total, Math.floor(Number(dayNo) || 1)));
    const base = Object.assign({ 1: 5, 2: 3, 3: 0, 4: 0 }, baseCounts || {});
    const isDefault8 = (
      Number(base[1]) === 5 &&
      Number(base[2]) === 3 &&
      Number(base[3]) === 0 &&
      Number(base[4]) === 0
    );

    if (isDefault8 && total === 2) {
      if (day === 1) return { dayNo: 1, totalDays: 2, counts: { 1: 5, 2: 3, 3: 0, 4: 0 }, stageLabel: '교과서 개념', shortStage: '교과서' };
      return { dayNo: 2, totalDays: 2, counts: { 1: 2, 2: 6, 3: 0, 4: 0 }, stageLabel: '수학익힘 마무리', shortStage: '익힘책' };
    }

    if (isDefault8 && total === 3) {
      if (day === 1) return { dayNo: 1, totalDays: 3, counts: { 1: 5, 2: 3, 3: 0, 4: 0 }, stageLabel: '교과서 개념', shortStage: '교과서' };
      if (day === 2) return { dayNo: 2, totalDays: 3, counts: { 1: 3, 2: 5, 3: 0, 4: 0 }, stageLabel: '수학익힘 기본', shortStage: '익힘 기본' };
      return { dayNo: 3, totalDays: 3, counts: { 1: 2, 2: 6, 3: 0, 4: 0 }, stageLabel: '수학익힘 마무리', shortStage: '익힘 마무리' };
    }

    const stageLabel = day === 1
      ? '교과서 개념'
      : day >= total
        ? '수학익힘 마무리'
        : '수학익힘 기본';
    const shortStage = day === 1 ? '교과서' : day >= total ? '익힘 마무리' : '익힘 기본';
    return {
      dayNo: day,
      totalDays: total,
      counts: {
        1: Number(base[1]) || 0,
        2: Number(base[2]) || 0,
        3: Number(base[3]) || 0,
        4: Number(base[4]) || 0
      },
      stageLabel: stageLabel,
      shortStage: shortStage
    };
  }

  /* 차시별 N일차 오늘미션 세트 생성 (1일차·2일차·3일차 간 동일 문제 중복 방지) */
  function buildMissionDaySet(opts) {
    opts = opts || {};
    const unitId = opts.unitId || '1-1-u1';
    const lessonId = opts.lessonId || '';
    const totalDays = Math.max(2, Math.min(5, Math.floor(Number(opts.totalDays) || getLessonRecommendedDays(unitId, lessonId))));
    const dayNo = Math.max(1, Math.min(totalDays, Math.floor(Number(opts.dayNo) || 1)));
    const baseCounts = opts.counts || { 1: 5, 2: 3, 3: 0, 4: 0 };
    const lesson = lessonId ? MathBank.curriculum.getLesson(unitId, lessonId) : null;
    const unit = MathBank.curriculum.getUnit(unitId);
    const lessonTitle = lesson ? lesson.title : (unit ? unit.shortTitle : '');

    let result = null;
    if (opts.fresh) {
      rerollSeq += 1;
      const plan = getMissionDayPlan(dayNo, totalDays, baseCounts);
      const seed = opts.seed || ('MD-' + Date.now().toString(36) + '-' + rerollSeq + '-D' + dayNo);
      const sharedUsedFps = opts.avoidFps ? Object.assign({}, opts.avoidFps) : {};
      result = buildCustomSet({
        seed: seed,
        unitIds: [unitId],
        lessonIds: lessonId ? [lessonId] : null,
        counts: plan.counts,
        layout: 'workbook',
        includeConcept: false,
        sharedUsedFps: sharedUsedFps,
        title: lessonTitle + ' · ' + dayNo + '일차',
        subtitle: '오늘미션 ' + dayNo + '/' + totalDays + '일차 (' + plan.stageLabel + ') · ' + buildMixSummary(plan.counts)
      });
      result.missionDay = dayNo;
      result.missionTotalDays = totalDays;
      result.missionStageLabel = plan.stageLabel;
      return result;
    }

    // 기본(안정) 출제: 1일차~dayNo까지 sharedUsedFps를 누적해 일차 간 문제 중복 최소화
    const sharedUsedFps = opts.avoidFps ? Object.assign({}, opts.avoidFps) : {};
    for (let d = 1; d <= dayNo; d++) {
      const plan = getMissionDayPlan(d, totalDays, baseCounts);
      const daySeed = 'MD-' + (lessonId || unitId) + '-T' + totalDays + '-D' + d;
      const built = buildCustomSet({
        seed: daySeed,
        unitIds: [unitId],
        lessonIds: lessonId ? [lessonId] : null,
        counts: plan.counts,
        layout: 'workbook',
        includeConcept: false,
        sharedUsedFps: sharedUsedFps,
        title: lessonTitle + ' · ' + d + '일차',
        subtitle: '오늘미션 ' + d + '/' + totalDays + '일차 (' + plan.stageLabel + ') · ' + buildMixSummary(plan.counts)
      });
      if (d === dayNo) {
        built.missionDay = dayNo;
        built.missionTotalDays = totalDays;
        built.missionStageLabel = plan.stageLabel;
        result = built;
      }
    }
    return result;
  }

  /* 인앱 오답노트: 틀렸던 각 문제를 "같은 유형 · 다른 숫자" 변형 문제로 1:1 생성 */
  function buildWrongNoteVariantQuiz(wrongNotes, opts) {
    opts = opts || {};
    rerollSeq += 1;
    const list = (wrongNotes || []).slice();
    const s = opts.seed || ('WNV-' + Date.now().toString(36) + '-' + rerollSeq + '-' + Math.floor(1000 + Math.random() * 9000));
    const rng = MathBank.prng.create(s);
    const usedFps = {};
    // 원래 틀렸던 문제들의 fp를 미리 등록해 같은 숫자가 다시 나오지 않도록 회피!
    list.forEach(function (w) {
      if (w.fp) usedFps[w.fp] = true;
      if (w.key) usedFps[w.key] = true;
      if (w.question && w.question.fp) usedFps[w.question.fp] = true;
    });

    const questions = [];
    const counts = { 1: 0, 2: 0, 3: 0, 4: 0 };
    const unitSet = {};

    list.forEach(function (w) {
      let variant = null;
      const tplId = w.templateId || (w.question && w.question.templateId) || '';
      const lessonId = w.lessonId || (w.question && w.question.lessonId) || '';
      const drillTopicId = w.drillTopicId || (w.question && w.question.drillTopicId) || '';

      if (tplId && templateMap[tplId]) {
        variant = instantiateFromTemplate(templateMap[tplId], rng, usedFps, 32, { lessonId: lessonId });
      } else if (drillTopicId && MathBank.drillBank && MathBank.drillBank.makeVariant) {
        variant = MathBank.drillBank.makeVariant(w, rng, usedFps);
      }

      if (!variant && w.question) {
        variant = Object.assign({}, w.question);
      }
      if (variant) {
        variant.num = questions.length + 1;
        variant.originWrongKey = w.id;
        variant.isReviewVariant = true;
        questions.push(variant);
        counts[variant.level || 1] = (counts[variant.level || 1] || 0) + 1;
        if (variant.unitId) unitSet[variant.unitId] = true;
      }
    });

    questions.forEach(function (q, i) { q.num = i + 1; });

    return {
      seed: s,
      roundNo: 1,
      title: opts.title || '오답노트 · 다른 숫자 변형 복습',
      subtitle: '틀렸던 유형을 새 숫자로 다시 풀어요 (' + questions.length + '문항)',
      unitIds: Object.keys(unitSet).length ? Object.keys(unitSet) : ['1-1-u1'],
      counts: counts,
      layout: 'workbook',
      includeConcept: false,
      questions: questions
    };
  }

  /* Track A: 처음 배우는 차시용 스몰 스텝 세트 */
  function buildLessonStarterSet(unitId, lessonId, seed) {
    const lesson = MathBank.curriculum.getLesson(unitId, lessonId);
    const unit = MathBank.curriculum.getUnit(unitId);
    const s = seed || ('L-' + lessonId + '-' + Math.floor(100 + Math.random() * 900));
    return buildCustomSet({
      seed: s,
      unitIds: [unitId],
      lessonIds: [lessonId],
      counts: { 1: 3, 2: 3, 3: 1, 4: 0 },
      layout: 'workbook',
      includeConcept: true,
      title: (unit ? unit.shortTitle : '') + ' · ' + (lesson ? lesson.title : '차시 학습'),
      subtitle: '기본 3 · 유형 3 · 응용 1'
    });
  }

  const WRONG_REVIEW_THEME = {
    main: '#E11D48',
    dark: '#BE123C',
    soft: '#FFF1F2',
    border: '#FDA4AF',
    light: '#FFE4E6'
  };

  /* 오답노트 기반 숫자 변형 복습 세트 생성 (PDF 용) */
  function buildWrongNoteReviewSet(wrongNotes, targetCount, seed, opts) {
    opts = opts || {};
    const list = wrongNotes || [];
    const rawCount = targetCount === 'exact'
      ? Math.max(1, list.length)
      : Number(targetCount || Math.min(20, Math.max(8, list.length * 2)));
    const count = Math.max(1, Math.min(30, rawCount));
    const s = seed || MathBank.prng.makeCode('REV');
    const rng = MathBank.prng.create(s);
    const usedFps = opts.sharedUsedFps || {};

    const entries = [];
    const seenKeys = {};
    list.forEach(function (w) {
      if (w.fp) usedFps[w.fp] = true;
      if (w.key) usedFps[w.key] = true;
      if (w.question && w.question.fp) usedFps[w.question.fp] = true;
      const tplId = w.templateId || (w.question && w.question.templateId) || '';
      const drillTopicId = w.drillTopicId || (w.question && w.question.drillTopicId) || '';
      if (tplId && templateMap[tplId]) {
        const k = 'tpl:' + tplId + ':' + (w.lessonId || '');
        if (!seenKeys[k] || targetCount === 'exact') {
          seenKeys[k] = true;
          entries.push({ kind: 'tpl', tpl: templateMap[tplId], lessonId: w.lessonId || '' });
        }
      } else if (drillTopicId && MathBank.drillBank && MathBank.drillBank.makeVariant) {
        const k = 'dr:' + drillTopicId + ':' + (w.drillStyle || 'horiz');
        if (!seenKeys[k] || targetCount === 'exact') {
          seenKeys[k] = true;
          entries.push({ kind: 'drill', wrong: w });
        }
      } else if (w.question) {
        entries.push({ kind: 'static', wrong: w });
      }
    });

    if (!entries.length) {
      return {
        seed: s, roundNo: opts.roundNo || 1,
        title: opts.title || '오답노트 유형 맞춤 학습지',
        ribbonLabel: '📝 오답노트 유형 맞춤 복습지',
        subtitle: '저장된 오답이 없어요',
        unitIds: [], counts: { 1: 0, 2: 0, 3: 0, 4: 0 },
        theme: WRONG_REVIEW_THEME,
        isWrongReview: true,
        layout: 'workbook', includeConcept: false, questions: []
      };
    }

    const questions = [];
    const counts = { 1: 0, 2: 0, 3: 0, 4: 0 };
    const unitSet = {};
    let order = rng.shuffle(entries);
    let cursor = 0;

    for (let i = 0; i < count; i++) {
      if (cursor >= order.length) {
        order = rng.shuffle(entries);
        cursor = 0;
      }
      const item = order[cursor++];
      let q = null;
      if (item.kind === 'tpl') {
        q = instantiateFromTemplate(item.tpl, rng, usedFps, 28, { lessonId: item.lessonId });
      } else if (item.kind === 'drill') {
        q = MathBank.drillBank.makeVariant(item.wrong, rng, usedFps);
      } else if (item.kind === 'static' && item.wrong && item.wrong.question) {
        q = Object.assign({}, item.wrong.question);
      }
      if (q) {
        q.num = questions.length + 1;
        q.layoutWidth = q.layoutWidth || 'half';
        q.isReviewVariant = true;
        questions.push(q);
        counts[q.level || 1] = (counts[q.level || 1] || 0) + 1;
        if (q.unitId) unitSet[q.unitId] = true;
      }
    }

    questions.sort(function (a, b) { return (a.level || 1) - (b.level || 1); });
    const packedQuestions = packQuestionsForLayout(questions);

    return {
      seed: s,
      roundNo: opts.roundNo || 1,
      title: opts.title || '오답노트 유형 맞춤 학습지',
      ribbonLabel: opts.ribbonLabel || '📝 오답노트 유형 맞춤 복습지',
      subtitle: '틀렸던 유형 ' + entries.length + '종 변형 출제 · ' + buildMixSummary(counts),
      unitIds: Object.keys(unitSet).length ? Object.keys(unitSet) : ['1-1-u1'],
      counts: counts,
      theme: WRONG_REVIEW_THEME,
      isWrongReview: true,
      layout: 'workbook',
      includeConcept: false,
      questions: packedQuestions
    };
  }

  /* 오답노트 유형 다회차(1~7회) 일괄 생성 */
  function buildWrongNoteMultiRoundBatch(wrongNotes, targetCount, roundsCount, opts) {
    opts = opts || {};
    const n = Math.max(1, Math.min(7, Number(roundsCount || 1)));
    const baseSeed = opts.seed || MathBank.prng.makeCode('REV');
    const sharedUsedFps = {};
    const rounds = [];
    for (let r = 1; r <= n; r++) {
      rounds.push(buildWrongNoteReviewSet(
        wrongNotes,
        targetCount,
        n === 1 ? baseSeed : (baseSeed + '-R' + r),
        Object.assign({}, opts, {
          roundNo: r,
          sharedUsedFps: sharedUsedFps
        })
      ));
    }
    return rounds;
  }

  function buildDefaultTitle(unitIds, lessonIds, counts) {
    if (unitIds.length === 1) {
      const u = MathBank.curriculum.getUnit(unitIds[0]);
      if (lessonIds && lessonIds.length === 1) {
        const l = MathBank.curriculum.getLesson(unitIds[0], lessonIds[0]);
        return u.shortTitle + ' · ' + (l ? l.title : '');
      }
      return u.semesterLabel + ' ' + u.shortTitle;
    }
    const names = unitIds.map(function (id) { return MathBank.curriculum.getUnit(id).shortTitle; });
    return '누적 종합 평가 (' + names.join(' + ') + ')';
  }

  function buildMixSummary(counts) {
    const parts = [];
    if (counts[1]) parts.push('개념 ' + counts[1]);
    if (counts[2]) parts.push('유형 ' + counts[2]);
    if (counts[3]) parts.push('응용 ' + counts[3]);
    if (counts[4]) parts.push('심화 ' + counts[4]);
    const total = (counts[1] || 0) + (counts[2] || 0) + (counts[3] || 0) + (counts[4] || 0);
    return parts.join(' · ') + ' (총 ' + total + '문항)';
  }

  function getStats(unitIds) {
    const counts = { 1: 0, 2: 0, 3: 0, 4: 0, total: 0 };
    const list = getTemplates({ unitIds: unitIds });
    list.forEach(function (t) {
      counts[t.level] = (counts[t.level] || 0) + 1;
      counts.total++;
    });
    return counts;
  }

  MathBank.engine = {
    registerTemplates: registerTemplates,
    getTemplates: getTemplates,
    resolvePrintWidth: resolvePrintWidth,
    packQuestionsForLayout: packQuestionsForLayout,
    buildCustomSet: buildCustomSet,
    buildMultiRoundBatch: buildMultiRoundBatch,
    buildLevelPracticeSet: buildLevelPracticeSet,
    buildMixedLessonSet: buildMixedLessonSet,
    getLessonRecommendedDays: getLessonRecommendedDays,
    getMissionDayPlan: getMissionDayPlan,
    buildMissionDaySet: buildMissionDaySet,
    buildWrongNoteVariantQuiz: buildWrongNoteVariantQuiz,
    buildLessonStarterSet: buildLessonStarterSet,
    buildWrongNoteReviewSet: buildWrongNoteReviewSet,
    buildWrongNoteMultiRoundBatch: buildWrongNoteMultiRoundBatch,
    buildMixSummary: buildMixSummary,
    getStats: getStats
  };
})(window);
