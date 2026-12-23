/* =========================================================
   js/core/engine.js · 초등 1~3학년 문제은행 조합 · 다중 단원/차시 혼합 · 변형/오개념 필터 엔진
   - 1·2학기 전체 다중 단원 + 단원별 다중 차시(unitLessonMap) 자유 조합
   - 기본/유형/응용/심화 및 기본변형/유형변형/응용변형/심화변형·오개념 필터 지원
   - 단원 균등 배분(balanceUnits) · 배열 순서(난이도순/완전섞기/단원순) 지원
   - 1~7회차 다회차 일괄 생성 시 회차 간 중복 최소화
   - 원리·전략 연산(isPrincipleDrill) 전폭(full) 레이아웃 보장 및 전략 교체(type reroll) 지원
   - v20261216c: unit→answerUnit 자동 보정 및 data-table/dot-graph/복합도판/신규도판 A4 폭 판정 보강
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

  function resolveGradeFromUnits(unitIds, fallbackGrade) {
    if (MathBank.curriculum && Array.isArray(unitIds) && unitIds.length) {
      const g = MathBank.curriculum.getGradeFromUnitId(unitIds[0]);
      if (g) return g;
    }
    return Number(fallbackGrade || 1);
  }
  function resolveDefaultUnitId(grade) {
    if (MathBank.curriculum && typeof MathBank.curriculum.getDefaultUnitId === 'function') {
      return MathBank.curriculum.getDefaultUnitId(grade);
    }
    return (Number(grade || 1)) + '-1-u1';
  }

  const templateMap = {};
  const unitTemplates = {};

  function getPaperOnlyInputTypes() {
    if (MathBank.curriculum && Array.isArray(MathBank.curriculum.PAPER_ONLY_INPUT_TYPES)) {
      return MathBank.curriculum.PAPER_ONLY_INPUT_TYPES;
    }
    return ['paper-draw', 'paper-write', 'paper-match'];
  }

  function isPaperOnlyTemplate(tpl) {
    if (!tpl || typeof tpl !== 'object') return false;
    if (tpl.paperOnly === true) return true;
    const itype = tpl.inputType || '';
    return !!itype && getPaperOnlyInputTypes().indexOf(itype) !== -1;
  }

  function isPaperOnlyQuestion(q) {
    if (!q || typeof q !== 'object') return false;
    if (q.paperOnly === true) return true;
    const itype = q.inputType || '';
    return !!itype && getPaperOnlyInputTypes().indexOf(itype) !== -1;
  }

  function getTemplateFamily(tpl) {
    if (!tpl || typeof tpl !== 'object') return '';
    return String(tpl.family || tpl.id || '');
  }

  function getTemplatePrimaryLesson(tpl, unitLessonMap) {
    if (!tpl) return '';
    const allowed = unitLessonMap && unitLessonMap[tpl.unitId];
    if (allowed && allowed.length && Array.isArray(tpl.lessonIds) && tpl.lessonIds.length) {
      for (let i = 0; i < tpl.lessonIds.length; i++) {
        if (allowed.indexOf(tpl.lessonIds[i]) !== -1) return tpl.lessonIds[i];
      }
    }
    if (tpl.lessonId) return String(tpl.lessonId);
    if (Array.isArray(tpl.lessonIds) && tpl.lessonIds.length) return String(tpl.lessonIds[0]);
    return '';
  }

  function findMobileFallbackTemplate(tpl, rng) {
    if (!tpl) return null;
    if (!isPaperOnlyTemplate(tpl)) return tpl;
    const uid = tpl.unitId || '';
    const pool = (uid && unitTemplates[uid]) ? unitTemplates[uid].filter(function (t) { return !isPaperOnlyTemplate(t); }) : [];
    if (!pool.length) return null;
    const fam = tpl.family || '';
    const pickOne = function (arr) {
      if (!arr.length) return null;
      return (rng && typeof rng.pick === 'function') ? rng.pick(arr) : arr[0];
    };
    if (fam) {
      const sameFam = pool.filter(function (t) { return t.family === fam; });
      if (sameFam.length) return pickOne(sameFam);
    }
    const lids = Array.isArray(tpl.lessonIds) && tpl.lessonIds.length ? tpl.lessonIds : (tpl.lessonId ? [tpl.lessonId] : []);
    if (lids.length) {
      const sameLessonLvl = pool.filter(function (t) {
        if (Number(t.level || 1) !== Number(tpl.level || 1)) return false;
        const tlids = Array.isArray(t.lessonIds) && t.lessonIds.length ? t.lessonIds : (t.lessonId ? [t.lessonId] : []);
        return tlids.some(function (id) { return lids.indexOf(id) !== -1; });
      });
      if (sameLessonLvl.length) return pickOne(sameLessonLvl);
    }
    const sameLvl = pool.filter(function (t) { return Number(t.level || 1) === Number(tpl.level || 1); });
    if (sameLvl.length) return pickOne(sameLvl);
    return pickOne(pool);
  }

  function registerTemplates(unitId, list) {
    if (!unitTemplates[unitId]) unitTemplates[unitId] = [];
    (list || []).forEach(function (tpl) {
      if (!tpl || !tpl.id) return;
      tpl.unitId = unitId;
      const existed = !!templateMap[tpl.id];
      templateMap[tpl.id] = tpl;
      if (existed) {
        const idx = unitTemplates[unitId].findIndex(function (x) { return x.id === tpl.id; });
        if (idx >= 0) unitTemplates[unitId][idx] = tpl;
        else unitTemplates[unitId].push(tpl);
      } else {
        unitTemplates[unitId].push(tpl);
      }
    });
  }

  function matchesUnitLesson(tpl, unitLessonMap, legacyLessonSet) {
    if (unitLessonMap) {
      const allowed = unitLessonMap[tpl.unitId];
      if (!allowed || !allowed.length) return true;
      const set = {};
      allowed.forEach(function (id) { set[id] = true; });
      if (tpl.lessonId) return !!set[tpl.lessonId];
      if (tpl.lessonIds && tpl.lessonIds.length) {
        return tpl.lessonIds.some(function (x) { return !!set[x]; });
      }
      return true;
    }
    if (legacyLessonSet) {
      if (tpl.lessonId) return !!legacyLessonSet[tpl.lessonId];
      if (tpl.lessonIds && tpl.lessonIds.length) {
        return tpl.lessonIds.some(function (x) { return !!legacyLessonSet[x]; });
      }
      return true;
    }
    return true;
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

    let legacyLessonSet = null;
    if (!filter.unitLessonMap && filter.lessonIds && filter.lessonIds.length) {
      legacyLessonSet = {};
      filter.lessonIds.forEach(function (id) { legacyLessonSet[id] = true; });
    }
    if (filter.unitLessonMap || legacyLessonSet) {
      pool = pool.filter(function (t) {
        return matchesUnitLesson(t, filter.unitLessonMap, legacyLessonSet);
      });
    }

    if (filter.level != null) {
      pool = pool.filter(function (t) { return t.level === Number(filter.level); });
    }

    const sm = filter.sourceMode || 'all';
    if (sm === 'base') {
      pool = pool.filter(function (t) { return !t.variant; });
    } else if (sm === 'variant') {
      pool = pool.filter(function (t) { return !!t.variant; });
    } else if (sm === 'misconception') {
      pool = pool.filter(function (t) { return !!t.misconception; });
    }

    const ch = filter.channel || 'all';
    const forbidPaper = (ch === 'inapp' || ch === 'world') || filter.includePaperOnly === false;
    if (forbidPaper) {
      pool = pool.filter(function (t) { return !isPaperOnlyTemplate(t); });
    }

    if (filter.drillOnly) {
      const drillPool = pool.filter(function (t) { return !!t.drillEligible; });
      if (drillPool.length > 0) pool = drillPool;
    }
    return pool;
  }

  function getPoolStats(filter) {
    filter = filter || {};
    const all = getTemplates({
      unitIds: filter.unitIds,
      unitLessonMap: filter.unitLessonMap,
      lessonIds: filter.lessonIds,
      sourceMode: filter.sourceMode || 'all',
      channel: filter.channel || 'all',
      includePaperOnly: filter.includePaperOnly
    });
    const totalFamSet = {};
    const lvlFamSets = { 1: {}, 2: {}, 3: {}, 4: {} };
    const stats = {
      total: 0,
      families: 0,
      baseTotal: 0,
      variantTotal: 0,
      miscTotal: 0,
      paperOnlyTotal: 0,
      byLevel: {
        1: { total: 0, families: 0, base: 0, variant: 0, misconception: 0, paperOnly: 0 },
        2: { total: 0, families: 0, base: 0, variant: 0, misconception: 0, paperOnly: 0 },
        3: { total: 0, families: 0, base: 0, variant: 0, misconception: 0, paperOnly: 0 },
        4: { total: 0, families: 0, base: 0, variant: 0, misconception: 0, paperOnly: 0 }
      }
    };
    all.forEach(function (t) {
      const row = stats.byLevel[t.level];
      if (!row) return;
      const fam = getTemplateFamily(t);
      row.total++;
      stats.total++;
      if (fam && !totalFamSet[fam]) {
        totalFamSet[fam] = true;
        stats.families++;
      }
      if (fam && !lvlFamSets[t.level][fam]) {
        lvlFamSets[t.level][fam] = true;
        row.families++;
      }
      if (t.variant) {
        row.variant++;
        stats.variantTotal++;
      } else {
        row.base++;
        stats.baseTotal++;
      }
      if (t.misconception) {
        row.misconception++;
        stats.miscTotal++;
      }
      if (isPaperOnlyTemplate(t)) {
        row.paperOnly++;
        stats.paperOnlyTotal++;
      }
    });
    return stats;
  }

  /* 데이터 밀도에 따라 초대형 도판만 1단(full), 나머지는 2단(half) 스마트 반폭 기본화 */
  function resolvePrintWidth(q) {
    if (q && q.isPrincipleDrill) return 'full';
    if (q && q.printWidth === 'full') return 'full';
    if (q && q.inputType === 'paper-match') return 'full';
    if (q && q.inputType === 'paper-write' && Number(q.writeLines || 2) >= 3) return 'full';
    const v = q && q.visual;
    if (!v || !v.type) return 'half';
    if (v.printWidth === 'full') return 'full';
    if (v.fullWidth === false || v.printWidth === 'half' || v.compact === true) return 'half';
    const t = v.type;

    if (t === 'hundred-chart') return 'full';
    if (t === 'number-line') {
      const ticks = Array.isArray(v.ticks) ? v.ticks : [];
      const jumps = Array.isArray(v.jumps) ? v.jumps : [];
      const maxLabelLen = ticks.reduce(function (mx, tk) {
        const txt = String(typeof tk === 'object' && tk ? (tk.label != null ? tk.label : (tk.value != null ? tk.value : '')) : (tk != null ? tk : ''));
        return Math.max(mx, txt.length);
      }, 0);
      return (ticks.length >= 9 || maxLabelLen >= 7 || jumps.length >= 5) ? 'full' : 'half';
    }
    if (t === 'skip-train') {
      const items = Array.isArray(v.items) ? v.items : [];
      return items.length >= 8 ? 'full' : 'half';
    }
    if (t === 'data-table') {
      const colsCnt = Array.isArray(v.cols)
        ? v.cols.length
        : (Array.isArray(v.headers) ? v.headers.length : (Array.isArray(v.items) ? v.items.length : 0));
      return colsCnt >= 6 ? 'full' : 'half';
    }
    if (t === 'dot-graph') {
      const catCnt = Array.isArray(v.categories)
        ? v.categories.length
        : (Array.isArray(v.items) ? v.items.length : 0);
      return catCnt >= 6 ? 'full' : 'half';
    }
    if (t === 'info-table') {
      return (Array.isArray(v.headers) && v.headers.length >= 6) ? 'full' : 'half';
    }
    if (t === 'ruler-measure') {
      const minV = v.minVal != null ? Number(v.minVal) : 0;
      const maxV = v.maxVal != null ? Number(v.maxVal) : 12;
      const stepV = Number(v.step) || 1;
      const tickCnt = Math.round(Math.max(1, maxV - minV) / stepV);
      return tickCnt >= 21 ? 'full' : 'half';
    }
    if (t === 'composite-pair') {
      const items = Array.isArray(v.items) ? v.items : [];
      if (items.length >= 3) return 'full';
      const hasUltraWide = items.some(function (it) {
        const cv = it && it.visual;
        if (!cv || !cv.type) return false;
        if (cv.type === 'hundred-chart') return true;
        if (cv.type === 'data-table' && Array.isArray(cv.cols) && cv.cols.length >= 6) return true;
        if (cv.type === 'info-table' && Array.isArray(cv.headers) && cv.headers.length >= 6) return true;
        return false;
      });
      return hasUltraWide ? 'full' : 'half';
    }
    if (t === 'number-strip') {
      return (Array.isArray(v.cells) && v.cells.length >= 11) ? 'full' : 'half';
    }
    if (t === 'ordinal-line') {
      return (Array.isArray(v.items) && v.items.length >= 11) ? 'full' : 'half';
    }
    if (t === 'icon-strip') {
      return (Array.isArray(v.items) && v.items.length >= 13) ? 'full' : 'half';
    }
    return 'half';
  }

  function getLayoutGroupKey(q) {
    if (!q) return '';
    if (q._reviewTag) return 'review';
    if (q.kind === 'calc' || q.isPureDrill) return 'calc';
    if (q.kind === 'principle' || q.isPrincipleDrill) return 'principle';
    return 'unit::' + String(q.unitId || '') + '::' + String(q.lessonId || '');
  }

  function packQuestionsForLayout(questions, opts) {
    const preserveGroups = !!(opts && opts.preserveLessonGroups);
    const out = [];
    let pendingHalf = null;
    let deferredFulls = [];
    let curGroupKey = null;

    function flushPending() {
      if (pendingHalf) {
        out.push(pendingHalf);
        pendingHalf = null;
      }
      if (deferredFulls.length) {
        deferredFulls.forEach(function (fq) { out.push(fq); });
        deferredFulls = [];
      }
    }

    (questions || []).forEach(function (q) {
      q.layoutWidth = resolvePrintWidth(q);
      if (preserveGroups) {
        const gk = getLayoutGroupKey(q);
        if (curGroupKey !== null && gk !== curGroupKey) {
          flushPending();
        }
        curGroupKey = gk;
      }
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

    if (preserveGroups) {
      flushPending();
    } else {
      if (deferredFulls.length) {
        deferredFulls.forEach(function (fq) { out.push(fq); });
      }
      if (pendingHalf) {
        out.push(pendingHalf);
      }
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
      if (MathBank.ko && typeof MathBank.ko.fixQuestion === 'function') MathBank.ko.fixQuestion(q);
      q.templateId = tpl.id;
      q.unitId = tpl.unitId;
      q.lessonId = q.lessonId || (ctx && ctx.lessonId) || tpl.lessonId || '';
      q.level = tpl.level;
      q.family = q.family || tpl.family || tpl.id;
      q.paperOnly = !!(q.paperOnly || tpl.paperOnly || isPaperOnlyQuestion(q));
      q.variant = !!(q.variant || tpl.variant);
      q.misconception = !!(q.misconception || tpl.misconception);
      q.misconceptionCode = q.misconceptionCode || tpl.misconceptionCode || '';
      q.patternType = q.patternType || tpl.patternType || '';
      q.sourceTag = q.sourceTag || tpl.sourceTag || '';
      q.answerUnit = q.answerUnit || q.unit || '';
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

  function pickLeastUsedLesson(candidates, rng, usedLessons) {
    if (!candidates || !candidates.length) return '';
    if (!usedLessons || candidates.length === 1) return rng.pick(candidates);
    const shuffled = rng.shuffle(candidates.slice());
    let best = shuffled[0];
    let bestCnt = usedLessons[best] || 0;
    for (let i = 1; i < shuffled.length; i++) {
      const c = usedLessons[shuffled[i]] || 0;
      if (c < bestCnt) {
        best = shuffled[i];
        bestCnt = c;
      }
    }
    return best;
  }

  function resolveLessonCtxForTemplate(tpl, rng, unitLessonMap, fallbackLessonId, usedLessons) {
    const allowed = unitLessonMap && unitLessonMap[tpl.unitId];
    if (allowed && allowed.length) {
      if (tpl.lessonIds && tpl.lessonIds.length) {
        const intersect = tpl.lessonIds.filter(function (id) { return allowed.indexOf(id) !== -1; });
        if (intersect.length) return { lessonId: pickLeastUsedLesson(intersect, rng, usedLessons) };
      }
      if (tpl.lessonId && allowed.indexOf(tpl.lessonId) !== -1) {
        return { lessonId: tpl.lessonId };
      }
      return { lessonId: pickLeastUsedLesson(allowed, rng, usedLessons) };
    }
    return { lessonId: fallbackLessonId || '' };
  }

  function sortQuestionsByLessonOrder(questions, unitIds, unitLessonMap) {
    const unitRank = {};
    (unitIds || []).forEach(function (id, idx) { unitRank[id] = idx; });
    const lessonRank = {};
    (unitIds || []).forEach(function (uid) {
      const u = MathBank.curriculum && typeof MathBank.curriculum.getUnit === 'function'
        ? MathBank.curriculum.getUnit(uid)
        : null;
      if (u && Array.isArray(u.lessons)) {
        u.lessons.forEach(function (l, idx) {
          lessonRank[l.id] = idx;
        });
      }
      const picked = unitLessonMap && unitLessonMap[uid];
      if (Array.isArray(picked)) {
        picked.forEach(function (lid, idx) {
          if (lessonRank[lid] == null) lessonRank[lid] = idx;
        });
      }
    });
    return (questions || []).slice().sort(function (a, b) {
      const ua = unitRank[a.unitId] != null ? unitRank[a.unitId] : 999;
      const ub = unitRank[b.unitId] != null ? unitRank[b.unitId] : 999;
      if (ua !== ub) return ua - ub;
      const la = lessonRank[a.lessonId] != null ? lessonRank[a.lessonId] : 999;
      const lb = lessonRank[b.lessonId] != null ? lessonRank[b.lessonId] : 999;
      if (la !== lb) return la - lb;
      return (a.level || 1) - (b.level || 1);
    });
  }

  function selectBestCandidateFromList(list, rng, state) {
    if (!list || !list.length) return null;
    const usedFamilies = state.usedFamilies;
    const usedTemplateIds = state.usedTemplateIds;
    const usedLessons = state.usedLessons;
    const unitLessonMap = state.unitLessonMap;
    const wantMisc = !!state.wantMisc;
    const forbidPaperNow = !!state.forbidPaperNow;

    let candidates = list;
    if (forbidPaperNow) {
      const nonPaper = list.filter(function (t) { return !isPaperOnlyTemplate(t); });
      if (nonPaper.length) candidates = nonPaper;
    }

    const shuffled = rng.shuffle(candidates.slice());
    let best = shuffled[0];
    let bestKey = null;

    for (let i = 0; i < shuffled.length; i++) {
      const t = shuffled[i];
      const fam = getTemplateFamily(t);
      const famLvlKey = fam ? (fam + '::' + Number(t.level || 1)) : '';
      const famUses = famLvlKey ? (usedFamilies[famLvlKey] || 0) : 0;
      const tplUses = usedTemplateIds[t.id] || 0;
      const lid = getTemplatePrimaryLesson(t, unitLessonMap);
      const lessonUses = lid ? (usedLessons[lid] || 0) : 0;
      const miscPen = wantMisc ? (t.misconception ? 0 : 1) : 0;
      const key = [tplUses, famUses, miscPen, lessonUses];
      if (!bestKey) {
        best = t;
        bestKey = key;
      } else {
        for (let k = 0; k < key.length; k++) {
          if (key[k] < bestKey[k]) {
            best = t;
            bestKey = key;
            break;
          } else if (key[k] > bestKey[k]) {
            break;
          }
        }
      }
    }
    return best;
  }

  function pickBalancedFromPool(pool, target, rng, usedFps, unitLessonMap, balanceUnits, fallbackLessonId, pickOpts) {
    const picked = [];
    if (!pool.length || target <= 0) return picked;
    pickOpts = pickOpts || {};

    const usedFamilies = pickOpts.usedFamilies || {};
    const usedTemplateIds = pickOpts.usedTemplateIds || {};
    const usedLessons = pickOpts.usedLessons || {};
    const paperRef = pickOpts.paperRef || { count: 0, max: 999 };
    const miscTarget = pickOpts.miscRatio != null && Number(pickOpts.miscRatio) > 0
      ? Math.round(target * Math.max(0, Math.min(1, Number(pickOpts.miscRatio))))
      : 0;
    let miscPicked = 0;

    function recordPick(tpl, q) {
      const fam = (q && q.family) || getTemplateFamily(tpl);
      const famLvlKey = fam ? (fam + '::' + Number((q && q.level) || tpl.level || 1)) : '';
      if (famLvlKey) usedFamilies[famLvlKey] = (usedFamilies[famLvlKey] || 0) + 1;
      usedTemplateIds[tpl.id] = (usedTemplateIds[tpl.id] || 0) + 1;
      const lid = (q && q.lessonId) || getTemplatePrimaryLesson(tpl, unitLessonMap);
      if (lid) usedLessons[lid] = (usedLessons[lid] || 0) + 1;
      if ((q && q.misconception) || tpl.misconception) miscPicked++;
      if ((q && isPaperOnlyQuestion(q)) || isPaperOnlyTemplate(tpl)) paperRef.count++;
    }

    if (!balanceUnits) {
      for (let i = 0; i < target; i++) {
        const tpl = selectBestCandidateFromList(pool, rng, {
          usedFamilies: usedFamilies,
          usedTemplateIds: usedTemplateIds,
          usedLessons: usedLessons,
          unitLessonMap: unitLessonMap,
          wantMisc: miscTarget > 0 && miscPicked < miscTarget,
          forbidPaperNow: paperRef.count >= paperRef.max
        });
        if (!tpl) break;
        const ctx = resolveLessonCtxForTemplate(tpl, rng, unitLessonMap, fallbackLessonId, usedLessons);
        const q = instantiateFromTemplate(tpl, rng, usedFps, 28, ctx);
        if (q) {
          recordPick(tpl, q);
          picked.push(q);
        }
      }
      return picked;
    }

    const bucketMap = {};
    pool.forEach(function (t) {
      const k = t.unitId || 'default';
      if (!bucketMap[k]) bucketMap[k] = [];
      bucketMap[k].push(t);
    });
    const unitKeys = rng.shuffle(Object.keys(bucketMap));

    for (let i = 0; i < target; i++) {
      const uk = unitKeys[i % unitKeys.length];
      const tpl = selectBestCandidateFromList(bucketMap[uk], rng, {
        usedFamilies: usedFamilies,
        usedTemplateIds: usedTemplateIds,
        usedLessons: usedLessons,
        unitLessonMap: unitLessonMap,
        wantMisc: miscTarget > 0 && miscPicked < miscTarget,
        forbidPaperNow: paperRef.count >= paperRef.max
      });
      if (!tpl) continue;
      const ctx = resolveLessonCtxForTemplate(tpl, rng, unitLessonMap, fallbackLessonId, usedLessons);
      const q = instantiateFromTemplate(tpl, rng, usedFps, 28, ctx);
      if (q) {
        recordPick(tpl, q);
        picked.push(q);
      }
    }
    return picked;
  }

  function normalizeUnitLessonMap(unitIds, lessonIds, unitLessonMap) {
    if (unitLessonMap && typeof unitLessonMap === 'object') {
      const clean = {};
      let hasAny = false;
      Object.keys(unitLessonMap).forEach(function (uid) {
        if (unitIds.indexOf(uid) === -1) return;
        const arr = Array.isArray(unitLessonMap[uid]) ? unitLessonMap[uid].filter(Boolean) : [];
        if (arr.length) {
          clean[uid] = arr.slice();
          hasAny = true;
        }
      });
      return hasAny ? clean : null;
    }
    if (lessonIds && lessonIds.length && unitIds.length === 1) {
      const m = {};
      m[unitIds[0]] = lessonIds.slice();
      return m;
    }
    return null;
  }

  function buildCustomSet(opts) {
    opts = opts || {};
    const seed = opts.seed || MathBank.prng.makeCode('MB');
    const rng = MathBank.prng.create(seed);
    const counts = opts.counts || { 1: 6, 2: 8, 3: 4, 4: 2 };
    const variantCounts = opts.variantCounts || { 1: 0, 2: 0, 3: 0, 4: 0 };
    const unitIds = opts.unitIds && opts.unitIds.length ? opts.unitIds.slice() : [resolveDefaultUnitId(typeof opts !== 'undefined' && opts ? opts.grade : null)];
    const lessonIds = opts.lessonIds && opts.lessonIds.length ? opts.lessonIds.slice() : null;
    const unitLessonMap = normalizeUnitLessonMap(unitIds, lessonIds, opts.unitLessonMap);
    const sourceMode = opts.sourceMode || 'all';
    const orderMode = opts.orderMode || 'level';
    const arrangeMode = opts.arrangeMode || '';
    const channel = opts.channel || 'all';
    const includePaperOnly = (channel === 'inapp' || channel === 'world') ? false : (opts.includePaperOnly !== false);
    const stageProf = (opts.stageMode && MathBank.curriculum && typeof MathBank.curriculum.getStageProfile === 'function')
      ? MathBank.curriculum.getStageProfile(opts.stageMode)
      : null;
    const miscRatio = opts.miscRatio != null ? Number(opts.miscRatio) : (stageProf ? stageProf.miscRatio : 0);
    const miscLevels = (stageProf && Array.isArray(stageProf.miscLevels)) ? stageProf.miscLevels : [1, 2, 3, 4];
    const balanceUnits = opts.balanceUnits !== false && unitIds.length > 1;
    const isDrill = opts.layout === 'drill';
    const usedFps = opts.sharedUsedFps || {};
    const fallbackLessonId = (lessonIds && lessonIds.length === 1) ? lessonIds[0] : '';

    const totalWanted = [1, 2, 3, 4].reduce(function (s, lv) {
      return s + Math.max(0, Number(counts[lv] || 0)) + (sourceMode === 'split' ? Math.max(0, Number(variantCounts[lv] || 0)) : 0);
    }, 0);
    const usedFamilies = {};
    const usedTemplateIds = {};
    const usedLessons = {};
    const paperRef = {
      count: 0,
      max: includePaperOnly ? Math.max(1, Math.floor(totalWanted * 0.4)) : 0
    };

    let questions = [];

    function drawFor(lvl, target, sm) {
      const n = Math.max(0, Math.min(40, Number(target || 0)));
      if (n === 0) return;
      let pool = getTemplates({
        unitIds: unitIds,
        lessonIds: unitLessonMap ? null : lessonIds,
        unitLessonMap: unitLessonMap,
        level: lvl,
        sourceMode: sm,
        channel: channel,
        includePaperOnly: includePaperOnly,
        drillOnly: isDrill
      });
      if (!pool.length && (lessonIds || unitLessonMap) && sm === 'all') {
        pool = getTemplates({
          unitIds: unitIds,
          level: lvl,
          sourceMode: sm,
          channel: channel,
          includePaperOnly: includePaperOnly,
          drillOnly: isDrill
        });
      }
      if (!pool.length && sm === 'all') {
        pool = getTemplates({
          unitIds: unitIds,
          lessonIds: unitLessonMap ? null : lessonIds,
          unitLessonMap: unitLessonMap,
          sourceMode: sm,
          channel: channel,
          includePaperOnly: includePaperOnly,
          drillOnly: isDrill
        });
      }
      if (!pool.length) return;
      const lvlMiscRatio = (miscRatio > 0 && miscLevels.indexOf(lvl) !== -1) ? miscRatio : 0;
      questions = questions.concat(
        pickBalancedFromPool(pool, n, rng, usedFps, unitLessonMap, balanceUnits, fallbackLessonId, {
          usedFamilies: usedFamilies,
          usedTemplateIds: usedTemplateIds,
          usedLessons: usedLessons,
          paperRef: paperRef,
          miscRatio: lvlMiscRatio
        })
      );
    }

    [1, 2, 3, 4].forEach(function (lvl) {
      if (sourceMode === 'split') {
        drawFor(lvl, counts[lvl], 'base');
        drawFor(lvl, variantCounts[lvl], 'variant');
      } else {
        drawFor(lvl, counts[lvl], sourceMode);
      }
    });

    const groupByLesson = !!opts.groupByLesson;
    if (groupByLesson && questions.length > 1) {
      questions = sortQuestionsByLessonOrder(questions, unitIds, unitLessonMap);
    } else if (arrangeMode === 'zigzag' && questions.length > 1) {
      questions = arrangeZigzag(questions, rng);
    } else if (orderMode === 'mixed' && questions.length > 1) {
      questions = rng.shuffle(questions);
    } else if (orderMode === 'unit' && questions.length > 1) {
      questions = sortQuestionsByLessonOrder(questions, unitIds, unitLessonMap);
    }

    if (!isDrill) {
      questions = packQuestionsForLayout(questions, { preserveLessonGroups: groupByLesson });
    } else {
      questions.forEach(function (q, idx) { q.num = idx + 1; });
    }

    const actualCounts = { 1: 0, 2: 0, 3: 0, 4: 0 };
    questions.forEach(function (q) {
      actualCounts[q.level || 1] = (actualCounts[q.level || 1] || 0) + 1;
    });

    const singleLessonIds = (unitIds.length === 1 && unitLessonMap && unitLessonMap[unitIds[0]] && unitLessonMap[unitIds[0]].length === 1)
      ? unitLessonMap[unitIds[0]]
      : lessonIds;

    return {
      seed: seed,
      roundNo: opts.roundNo || 1,
      title: opts.title || buildDefaultTitle(unitIds, singleLessonIds, actualCounts, unitLessonMap),
      subtitle: opts.subtitle || buildMixSummary(actualCounts, { sourceMode: sourceMode, orderMode: orderMode }),
      unitIds: unitIds,
      lessonIds: singleLessonIds,
      unitLessonMap: unitLessonMap,
      counts: actualCounts,
      sourceMode: sourceMode,
      orderMode: orderMode,
      showUnitBadge: opts.showUnitBadge != null ? !!opts.showUnitBadge : unitIds.length > 1,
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

  function buildLevelPracticeSet(opts) {
    opts = opts || {};
    rerollSeq += 1;
    const unitId = opts.unitId || resolveDefaultUnitId(typeof opts !== 'undefined' && opts ? opts.grade : null);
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
      sourceMode: opts.sourceMode || 'all',
      orderMode: 'level',
      layout: 'workbook',
      includeConcept: false,
      sharedUsedFps: sharedUsedFps,
      title: (lesson ? lesson.title : (unit ? unit.shortTitle : '')) + ' · ' + (lvlNames[level] || ''),
      subtitle: (lvlNames[level] || '') + ' ' + count + '문항'
    });
  }

  function buildMixedLessonSet(opts) {
    opts = opts || {};
    rerollSeq += 1;
    const unitId = opts.unitId || resolveDefaultUnitId(typeof opts !== 'undefined' && opts ? opts.grade : null);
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
      sourceMode: opts.sourceMode || 'all',
      orderMode: opts.orderMode || 'level',
      layout: 'workbook',
      includeConcept: false,
      sharedUsedFps: sharedUsedFps,
      title: opts.title || ((lesson ? lesson.title : (unit ? unit.shortTitle : '')) + ' · 오늘미션'),
      subtitle: opts.subtitle || buildMixSummary(counts)
    });
  }

  function getLessonRecommendedDays(unitId, lessonId) {
    let uid = unitId || '';
    if (!uid && lessonId && MathBank.curriculum && MathBank.curriculum.getUnitsBySemester) {
      const allUnits = (MathBank.curriculum && typeof MathBank.curriculum.getAllUnits === 'function')
        ? MathBank.curriculum.getAllUnits()
        : [];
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

  function buildMissionDaySet(opts) {
    opts = opts || {};
    const unitId = opts.unitId || resolveDefaultUnitId(typeof opts !== 'undefined' && opts ? opts.grade : null);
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
        orderMode: 'level',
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

    const sharedUsedFps = opts.avoidFps ? Object.assign({}, opts.avoidFps) : {};
    for (let d = 1; d <= dayNo; d++) {
      const plan = getMissionDayPlan(d, totalDays, baseCounts);
      const daySeed = 'MD-' + (lessonId || unitId) + '-T' + totalDays + '-D' + d;
      const built = buildCustomSet({
        seed: daySeed,
        unitIds: [unitId],
        lessonIds: lessonId ? [lessonId] : null,
        counts: plan.counts,
        orderMode: 'level',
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

  function buildWrongNoteVariantQuiz(wrongNotes, opts) {
    opts = opts || {};
    rerollSeq += 1;
    const list = (wrongNotes || []).slice();
    const s = opts.seed || ('WNV-' + Date.now().toString(36) + '-' + rerollSeq + '-' + Math.floor(1000 + Math.random() * 9000));
    const rng = MathBank.prng.create(s);
    const usedFps = {};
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
        const allowPaper = opts.channel !== 'inapp' && opts.channel !== 'world' && opts.includePaperOnly !== false;
        const targetTpl = allowPaper ? templateMap[tplId] : findMobileFallbackTemplate(templateMap[tplId], rng);
        if (targetTpl) {
          variant = instantiateFromTemplate(targetTpl, rng, usedFps, 32, { lessonId: lessonId });
        }
      } else if (drillTopicId && MathBank.principleDrill && MathBank.principleDrill.hasTopic(drillTopicId)) {
        variant = MathBank.principleDrill.makeVariant(w, rng, usedFps);
      } else if (drillTopicId && MathBank.drillBank && MathBank.drillBank.makeVariant) {
        variant = MathBank.drillBank.makeVariant(w, rng, usedFps);
      }

      if (!variant && w.question) {
        const allowPaperStatic = opts.channel !== 'inapp' && opts.channel !== 'world' && opts.includePaperOnly !== false;
        if (allowPaperStatic || !isPaperOnlyQuestion(w.question)) {
          variant = Object.assign({}, w.question);
        }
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
      unitIds: Object.keys(unitSet).length ? Object.keys(unitSet) : [resolveDefaultUnitId(typeof opts !== 'undefined' && opts ? opts.grade : null)],
      counts: counts,
      layout: 'workbook',
      includeConcept: false,
      questions: questions
    };
  }

  function buildLessonStarterSet(unitId, lessonId, seed) {
    const lesson = MathBank.curriculum.getLesson(unitId, lessonId);
    const unit = MathBank.curriculum.getUnit(unitId);
    const s = seed || ('L-' + lessonId + '-' + Math.floor(100 + Math.random() * 900));
    return buildCustomSet({
      seed: s,
      unitIds: [unitId],
      lessonIds: [lessonId],
      counts: { 1: 3, 2: 3, 3: 1, 4: 0 },
      orderMode: 'level',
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

    const allowPaper = opts.channel !== 'inapp' && opts.channel !== 'world' && opts.includePaperOnly !== false;
    const entries = [];
    const seenKeys = {};
    list.forEach(function (w) {
      if (w.fp) usedFps[w.fp] = true;
      if (w.key) usedFps[w.key] = true;
      if (w.question && w.question.fp) usedFps[w.question.fp] = true;
      const tplId = w.templateId || (w.question && w.question.templateId) || '';
      const drillTopicId = w.drillTopicId || (w.question && w.question.drillTopicId) || '';
      if (tplId && templateMap[tplId]) {
        const resolvedTpl = allowPaper ? templateMap[tplId] : findMobileFallbackTemplate(templateMap[tplId], rng);
        if (!resolvedTpl) return;
        const k = 'tpl:' + resolvedTpl.id + ':' + (w.lessonId || '');
        if (!seenKeys[k] || targetCount === 'exact') {
          seenKeys[k] = true;
          entries.push({ kind: 'tpl', tpl: resolvedTpl, lessonId: w.lessonId || '' });
        }
      } else if (drillTopicId && MathBank.principleDrill && MathBank.principleDrill.hasTopic(drillTopicId)) {
        const k = 'pdr:' + drillTopicId + ':' + (w.principleStrategy || '');
        if (!seenKeys[k] || targetCount === 'exact') {
          seenKeys[k] = true;
          entries.push({ kind: 'pdrill', wrong: w });
        }
      } else if (drillTopicId && MathBank.drillBank && MathBank.drillBank.makeVariant) {
        const k = 'dr:' + drillTopicId + ':' + (w.drillStyle || 'horiz');
        if (!seenKeys[k] || targetCount === 'exact') {
          seenKeys[k] = true;
          entries.push({ kind: 'drill', wrong: w });
        }
      } else if (w.question) {
        if (allowPaper || !isPaperOnlyQuestion(w.question)) {
          entries.push({ kind: 'static', wrong: w });
        }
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
      } else if (item.kind === 'pdrill') {
        q = MathBank.principleDrill.makeVariant(item.wrong, rng, usedFps);
      } else if (item.kind === 'drill') {
        q = MathBank.drillBank.makeVariant(item.wrong, rng, usedFps);
      } else if (item.kind === 'static' && item.wrong && item.wrong.question) {
        q = Object.assign({}, item.wrong.question);
      }
      if (q) {
        q.num = questions.length + 1;
        q.layoutWidth = resolvePrintWidth(q);
        q.isReviewVariant = true;
        questions.push(q);
        counts[q.level || 1] = (counts[q.level || 1] || 0) + 1;
        if (q.unitId) unitSet[q.unitId] = true;
      }
    }

    if (opts.mixReview && questions.length > 0) {
      const extraTarget = Math.max(2, Math.round(questions.length * 0.65));
      const revUnits = Object.keys(unitSet);
      const simPool = getTemplates({ unitIds: revUnits.length ? revUnits : [resolveDefaultUnitId(typeof opts !== 'undefined' && opts ? opts.grade : null)] }).filter(function (t) { return t.level <= 2; });
      if (simPool.length) {
        const simQs = pickBalancedFromPool(simPool, extraTarget, rng, usedFps, null, revUnits.length > 1, '');
        simQs.forEach(function (sq) {
          sq.isSimilarMix = true;
          sq.patternGroup = classifyTemplatePatternGroup(sq);
          sq.patternGroupLabel = '유사복습';
          questions.push(sq);
          counts[sq.level || 1] = (counts[sq.level || 1] || 0) + 1;
        });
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
      unitIds: Object.keys(unitSet).length ? Object.keys(unitSet) : [resolveDefaultUnitId(typeof opts !== 'undefined' && opts ? opts.grade : null)],
      counts: counts,
      theme: WRONG_REVIEW_THEME,
      isWrongReview: true,
      layout: 'workbook',
      includeConcept: false,
      questions: packedQuestions
    };
  }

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

  function buildDefaultTitle(unitIds, lessonIds, counts, unitLessonMap) {
    const targetGrade = resolveGradeFromUnits(unitIds, 1);
    const readyAll = MathBank.curriculum && MathBank.curriculum.getReadyUnitsByGrade
      ? MathBank.curriculum.getReadyUnitsByGrade(targetGrade)
      : (MathBank.curriculum && MathBank.curriculum.getReadyUnits ? MathBank.curriculum.getReadyUnits() : []);
    if (unitIds.length === 1) {
      const u = MathBank.curriculum.getUnit(unitIds[0]);
      if (!u) return unitIds[0];
      const chosenLs = (unitLessonMap && unitLessonMap[unitIds[0]]) || lessonIds || [];
      if (chosenLs.length === 1) {
        const l = MathBank.curriculum.getLesson(unitIds[0], chosenLs[0]);
        return u.shortTitle + ' · ' + (l ? l.title : '');
      }
      if (chosenLs.length > 1) {
        return u.semesterLabel + ' ' + u.shortTitle + ' (선택 ' + chosenLs.length + '개 차시)';
      }
      return u.semesterLabel + ' ' + u.shortTitle;
    }
    if (readyAll.length > 1 && unitIds.length >= readyAll.length) {
      return '초등 ' + targetGrade + '학년 전 단원 종합 평가';
    }
    const sems = {};
    unitIds.forEach(function (id) {
      const u = MathBank.curriculum.getUnit(id);
      if (u) sems[u.semester] = u.semesterLabel;
    });
    const semKeys = Object.keys(sems);
    if (semKeys.length === 1) {
      const semReady = MathBank.curriculum.getReadyUnits(semKeys[0]) || [];
      if (semReady.length > 1 && unitIds.length >= semReady.length) {
        return sems[semKeys[0]] + ' 전 단원 종합 평가';
      }
    }
    const names = unitIds.map(function (id) {
      const u = MathBank.curriculum.getUnit(id);
      return u ? (semKeys.length > 1 ? (u.semester + ' ' + u.shortTitle) : u.shortTitle) : id;
    });
    if (names.length <= 3) {
      return '누적 종합 평가 (' + names.join(' + ') + ')';
    }
    return '누적 종합 평가 (' + names.slice(0, 2).join(' · ') + ' 외 ' + (names.length - 2) + '단원)';
  }

  function buildMixSummary(counts, meta) {
    meta = meta || {};
    const parts = [];
    if (counts[1]) parts.push('개념 ' + counts[1]);
    if (counts[2]) parts.push('유형 ' + counts[2]);
    if (counts[3]) parts.push('응용 ' + counts[3]);
    if (counts[4]) parts.push('심화 ' + counts[4]);
    const total = (counts[1] || 0) + (counts[2] || 0) + (counts[3] || 0) + (counts[4] || 0);
    const extras = [];
    if (meta.sourceMode === 'base') extras.push('기존만');
    else if (meta.sourceMode === 'variant') extras.push('변형만');
    else if (meta.sourceMode === 'misconception') extras.push('오개념 집중');
    else if (meta.sourceMode === 'split') extras.push('기본+변형');
    if (meta.orderMode === 'mixed') extras.push('랜덤섞기');
    else if (meta.orderMode === 'unit') extras.push('단원순');
    const head = parts.length ? parts.join(' · ') : '문항 없음';
    return head + ' (총 ' + total + '문항' + (extras.length ? ' · ' + extras.join('/') : '') + ')';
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

  const PATTERN_GROUPS = [
    { id: 'concept', label: '교과 개념', short: '개념', emoji: '📘', color: '#2563EB' },
    { id: 'basic', label: '기본 유형', short: '유형', emoji: '✏️', color: '#059669' },
    { id: 'repr', label: '그림·표·식 전환', short: '표현전환', emoji: '🖼️', color: '#0284C7' },
    { id: 'misc', label: '오개념·함정 찾기', short: '오개념', emoji: '🔍', color: '#E11D48' },
    { id: 'word', label: '문장·거꾸로 풀기', short: '문장역산', emoji: '📖', color: '#D97706' },
    { id: 'adv', label: '응용·심화 추론', short: '응용심화', emoji: '⭐', color: '#7C3AED' }
  ];

  const REPR_PTYPES = ['repr-switch', 'blank-shift', 'composite-interpret'];
  const MISC_PTYPES = ['error-diag', 'extra-info', 'odd-one-out'];
  const WORD_PTYPES = ['reverse-word', 'condition-filter'];
  const ADV_PTYPES = ['case-count', 'cross-inference', 'cryptarithm'];

  function classifyTemplatePatternGroup(t) {
    if (!t) return 'basic';
    const pt = String(t.patternType || '');
    if (t.misconception || MISC_PTYPES.indexOf(pt) !== -1) return 'misc';
    if (REPR_PTYPES.indexOf(pt) !== -1) return 'repr';
    if (WORD_PTYPES.indexOf(pt) !== -1) return 'word';
    if (ADV_PTYPES.indexOf(pt) !== -1) return 'adv';
    if (Number(t.level || 1) >= 3) return 'adv';
    if (!t.variant && Number(t.level || 1) === 1) return 'concept';
    return 'basic';
  }

  function getPatternGroupMeta(gid) {
    return PATTERN_GROUPS.find(function (g) { return g.id === gid; }) || PATTERN_GROUPS[1];
  }

  function getPatternGroupStats(filter) {
    const all = getTemplates({
      unitIds: filter && filter.unitIds,
      unitLessonMap: filter && filter.unitLessonMap,
      lessonIds: filter && filter.lessonIds
    });
    const map = { concept: 0, basic: 0, repr: 0, misc: 0, word: 0, adv: 0 };
    all.forEach(function (t) {
      const g = classifyTemplatePatternGroup(t);
      map[g] = (map[g] || 0) + 1;
    });
    return map;
  }

  function arrangeZigzag(questions, rng) {
    const rem = rng.shuffle(questions.slice());
    const out = [];
    while (rem.length) {
      const prev = out[out.length - 1];
      let pickIdx = 0;
      if (prev) {
        const prevGrp = prev.patternGroup || classifyTemplatePatternGroup(prev);
        const prevVis = prev.visual && prev.visual.type ? prev.visual.type : '';
        let bestScore = -1;
        for (let i = 0; i < rem.length; i++) {
          const c = rem[i];
          const cGrp = c.patternGroup || classifyTemplatePatternGroup(c);
          const cVis = c.visual && c.visual.type ? c.visual.type : '';
          let score = 0;
          if (cGrp !== prevGrp) score += 2;
          if (!prevVis || cVis !== prevVis) score += 1;
          if (c.unitId && prev.unitId && c.unitId !== prev.unitId) score += 1;
          if (score > bestScore) {
            bestScore = score;
            pickIdx = i;
            if (score >= 4) break;
          }
        }
      }
      out.push(rem.splice(pickIdx, 1)[0]);
    }
    return out;
  }

  function arrangeQuestionsByMode(questions, arrangeMode, unitIds, rng) {
    if (!questions || questions.length <= 1) return (questions || []).slice();
    if (arrangeMode === 'mixed') {
      return rng.shuffle(questions.slice());
    }
    if (arrangeMode === 'unitBlock' || arrangeMode === 'unit') {
      const unitRank = {};
      (unitIds || []).forEach(function (id, idx) { unitRank[id] = idx; });
      return questions.slice().sort(function (a, b) {
        const ua = unitRank[a.unitId] != null ? unitRank[a.unitId] : 999;
        const ub = unitRank[b.unitId] != null ? unitRank[b.unitId] : 999;
        if (ua !== ub) return ua - ub;
        if (a.lessonId !== b.lessonId) return String(a.lessonId || '').localeCompare(String(b.lessonId || ''));
        return (a.level || 1) - (b.level || 1);
      });
    }
    if (arrangeMode === 'zigzag') {
      return arrangeZigzag(questions, rng);
    }
    const warm = [];
    const mid = [];
    const hard = [];
    questions.forEach(function (q) {
      const g = q.patternGroup || classifyTemplatePatternGroup(q);
      if (g === 'concept' || Number(q.level || 1) === 1) warm.push(q);
      else if (g === 'adv' || Number(q.level || 1) >= 4) hard.push(q);
      else mid.push(q);
    });
    return rng.shuffle(warm).concat(arrangeZigzag(mid, rng), rng.shuffle(hard));
  }

  function buildPatternSet(opts) {
    opts = opts || {};
    const seed = opts.seed || MathBank.prng.makeCode('WB');
    const rng = MathBank.prng.create(seed);
    const unitIds = opts.unitIds && opts.unitIds.length ? opts.unitIds.slice() : [resolveDefaultUnitId(typeof opts !== 'undefined' && opts ? opts.grade : null)];
    const unitLessonMap = normalizeUnitLessonMap(unitIds, opts.lessonIds, opts.unitLessonMap);
    const patternCounts = opts.patternCounts || { concept: 3, basic: 4, repr: 2, misc: 2, word: 1, adv: 2 };
    const arrangeMode = opts.arrangeMode || 'warmup';
    const balanceUnits = opts.balanceUnits !== false && unitIds.length > 1;
    const usedFps = opts.sharedUsedFps || {};

    const allPool = getTemplates({ unitIds: unitIds, unitLessonMap: unitLessonMap });
    const byGroup = { concept: [], basic: [], repr: [], misc: [], word: [], adv: [] };
    allPool.forEach(function (t) {
      const g = classifyTemplatePatternGroup(t);
      if (byGroup[g]) byGroup[g].push(t);
    });

    let questions = [];
    PATTERN_GROUPS.forEach(function (pg) {
      const target = Math.max(0, Math.min(30, Number(patternCounts[pg.id] || 0)));
      if (!target) return;
      let pool = byGroup[pg.id] || [];
      if (!pool.length) {
        const fbLvl = pg.id === 'concept' ? 1 : (pg.id === 'adv' ? 3 : 2);
        pool = allPool.filter(function (t) { return t.level === fbLvl; });
        if (!pool.length) pool = allPool;
      }
      if (!pool.length) return;
      const picked = pickBalancedFromPool(pool, target, rng, usedFps, unitLessonMap, balanceUnits, '');
      picked.forEach(function (q) {
        q.patternGroup = pg.id;
        q.patternGroupLabel = pg.short;
      });
      questions = questions.concat(picked);
    });

    questions = arrangeQuestionsByMode(questions, arrangeMode, unitIds, rng);
    questions = packQuestionsForLayout(questions);

    const actualCounts = { 1: 0, 2: 0, 3: 0, 4: 0 };
    questions.forEach(function (q) {
      if (!q.patternGroup) {
        q.patternGroup = classifyTemplatePatternGroup(q);
        q.patternGroupLabel = getPatternGroupMeta(q.patternGroup).short;
      }
      actualCounts[q.level || 1] = (actualCounts[q.level || 1] || 0) + 1;
    });

    const arrangeLbl = arrangeMode === 'warmup' ? '워밍업형'
      : arrangeMode === 'zigzag' ? '유형교차형'
      : arrangeMode === 'unitBlock' ? '단원블록형' : '완전섞기';

    return {
      seed: seed,
      roundNo: opts.roundNo || 1,
      title: opts.title || buildDefaultTitle(unitIds, null, actualCounts, unitLessonMap),
      subtitle: opts.subtitle || ('맞춤 유형 구성 ' + questions.length + '문항 · ' + arrangeLbl),
      unitIds: unitIds,
      unitLessonMap: unitLessonMap,
      counts: actualCounts,
      arrangeMode: arrangeMode,
      showUnitBadge: opts.showUnitBadge != null ? !!opts.showUnitBadge : unitIds.length > 1,
      layout: 'workbook',
      includeConcept: opts.includeConcept !== false,
      questions: questions
    };
  }

  function buildPatternMultiRoundBatch(opts, roundsCount) {
    const n = Math.max(1, Math.min(7, Number(roundsCount || 1)));
    const baseSeed = opts.seed || MathBank.prng.makeCode('WB');
    const sharedUsedFps = {};
    const rounds = [];
    for (let r = 1; r <= n; r++) {
      rounds.push(buildPatternSet(Object.assign({}, opts, {
        seed: n === 1 ? baseSeed : (baseSeed + '-R' + r),
        roundNo: r,
        sharedUsedFps: sharedUsedFps
      })));
    }
    return rounds;
  }

  function rerollSingleQuestion(currentQ, mode, opts) {
    opts = opts || {};
    if (!currentQ) return null;
    rerollSeq += 1;
    const rng = MathBank.prng.create('SLOT-' + Date.now().toString(36) + '-' + rerollSeq);
    const usedFps = Object.assign({}, opts.usedFps || {});
    if (currentQ.fp) usedFps[currentQ.fp] = true;

    if (mode === 'numbers') {
      if (currentQ.templateId && templateMap[currentQ.templateId]) {
        const nextQ = instantiateFromTemplate(templateMap[currentQ.templateId], rng, usedFps, 28, { lessonId: currentQ.lessonId || '' });
        if (nextQ) {
          nextQ.patternGroup = currentQ.patternGroup || classifyTemplatePatternGroup(nextQ);
          nextQ.patternGroupLabel = getPatternGroupMeta(nextQ.patternGroup).short;
          return nextQ;
        }
      }
      if (currentQ.drillTopicId && MathBank.principleDrill && MathBank.principleDrill.hasTopic(currentQ.drillTopicId)) {
        const nextP = MathBank.principleDrill.makeVariant(currentQ, rng, usedFps);
        if (nextP) nextP.layoutWidth = 'full';
        return nextP;
      }
      if (currentQ.drillTopicId && MathBank.drillBank && MathBank.drillBank.makeVariant) {
        return MathBank.drillBank.makeVariant(currentQ, rng, usedFps);
      }
      return null;
    }

    if (currentQ.isPrincipleDrill && currentQ.drillTopicId && MathBank.principleDrill && MathBank.principleDrill.hasTopic(currentQ.drillTopicId)) {
      const topic = MathBank.principleDrill.getTopic(currentQ.drillTopicId);
      const validIds = (topic && Array.isArray(topic.strategies)) ? topic.strategies.map(function (s) { return s.id; }) : [];
      const curStrats = String(currentQ.principleStrategy || '').split('+').filter(Boolean);
      let nextSpec = { drillTopicId: currentQ.drillTopicId, principleStrategy: currentQ.principleStrategy || '' };

      if (currentQ.compareMode && validIds.length >= 3) {
        const others = validIds.filter(function (id) { return curStrats.indexOf(id) === -1; });
        const keepOne = curStrats[0] || validIds[0];
        const nextTwo = [keepOne, rng.pick(others)];
        nextSpec.principleStrategy = nextTwo.join('+');
      } else if (!currentQ.compareMode && validIds.length >= 2) {
        const others = validIds.filter(function (id) { return curStrats.indexOf(id) === -1; });
        nextSpec.principleStrategy = others.length ? rng.pick(others) : validIds[0];
      } else if (topic) {
        const sameGradeTopics = MathBank.principleDrill.getTopicsByGrade(topic.grade).filter(function (t) { return t.id !== topic.id; });
        if (sameGradeTopics.length) {
          const altTopic = rng.pick(sameGradeTopics);
          nextSpec.drillTopicId = altTopic.id;
          nextSpec.principleStrategy = (altTopic.strategies && altTopic.strategies[0]) ? altTopic.strategies[0].id : '';
        }
      }
      const nextP = MathBank.principleDrill.makeVariant(nextSpec, rng, usedFps);
      if (nextP) {
        nextP.kind = 'principle';
        nextP.isPrincipleDrill = true;
        nextP.grade = currentQ.grade || (topic ? topic.grade : 1);
        nextP.layoutWidth = 'full';
        return nextP;
      }
    }

    const unitIds = (opts.unitIds && opts.unitIds.length) ? opts.unitIds : (currentQ.unitId ? [currentQ.unitId] : [resolveDefaultUnitId(typeof opts !== 'undefined' && opts ? opts.grade : null)]);
    const pool = getTemplates({ unitIds: unitIds, unitLessonMap: opts.unitLessonMap || null });
    if (!pool.length) return null;
    const curGroup = currentQ.patternGroup || classifyTemplatePatternGroup(currentQ);
    let candidates = pool.filter(function (t) {
      return t.id !== currentQ.templateId && classifyTemplatePatternGroup(t) !== curGroup;
    });
    if (!candidates.length) {
      candidates = pool.filter(function (t) { return t.id !== currentQ.templateId; });
    }
    if (!candidates.length) candidates = pool;
    const pickedTpl = rng.pick(candidates);
    const nextQ = instantiateFromTemplate(pickedTpl, rng, usedFps, 28, {});
    if (nextQ) {
      nextQ.patternGroup = classifyTemplatePatternGroup(pickedTpl);
      nextQ.patternGroupLabel = getPatternGroupMeta(nextQ.patternGroup).short;
    }
    return nextQ;
  }

  function generateSingleByType(unitId, templateId, opts) {
    opts = opts || {};
    rerollSeq += 1;
    const rng = MathBank.prng.create('REV1-' + Date.now().toString(36) + '-' + rerollSeq);
    const usedFps = Object.assign({}, opts.usedFps || {});
    let tpl = (templateId && templateMap[templateId]) ? templateMap[templateId] : null;
    if (!tpl && unitId) {
      const pool = getTemplates({ unitIds: [unitId] });
      if (templateId) {
        tpl = pool.find(function (t) { return t.id === templateId; }) || null;
      }
      if (!tpl && pool.length) tpl = rng.pick(pool);
    }
    if (!tpl) return null;
    const nextQ = instantiateFromTemplate(tpl, rng, usedFps, 28, { lessonId: opts.lessonId || '' });
    if (nextQ) {
      nextQ.patternGroup = classifyTemplatePatternGroup(tpl);
      nextQ.patternGroupLabel = getPatternGroupMeta(nextQ.patternGroup).short;
      nextQ.layoutWidth = resolvePrintWidth(nextQ);
    }
    return nextQ;
  }

  function getWrongGroupKey(w) {
    if (!w) return '';
    const q = w.question || {};
    const tplId = w.templateId || q.templateId || '';
    const drillId = w.drillTopicId || q.drillTopicId || '';
    const pStrat = w.principleStrategy || q.principleStrategy || '';
    if (tplId) return 'tpl:' + tplId + ':' + (w.lessonId || '');
    if (drillId && (w.isPrincipleDrill || q.isPrincipleDrill || (MathBank.principleDrill && MathBank.principleDrill.hasTopic(drillId)))) {
      return 'pdr:' + drillId + ':' + pStrat;
    }
    if (drillId) return 'dr:' + drillId + ':' + (w.drillStyle || 'horiz');
    return 'raw:' + (w.key || w.id || '');
  }

  function getGroupedWrongStats(wrongNotes) {
    const groupsMap = {};
    const groups = [];
    (wrongNotes || []).forEach(function (w) {
      if (!w) return;
      const gk = getWrongGroupKey(w);
      const q = w.question || {};
      const tpl = (w.templateId && templateMap[w.templateId]) ? templateMap[w.templateId] : null;
      const pGroup = classifyTemplatePatternGroup(tpl || w);
      const pMeta = getPatternGroupMeta(pGroup);
      const wCnt = Math.max(1, Number(w.wrongCount) || 1);
      const lastAt = w.lastWrongAt || w.addedAt || '';
      const stVal = w.status === 'unsure' ? 'unsure' : 'wrong';

      if (!groupsMap[gk]) {
        const entry = {
          groupKey: gk,
          unitId: w.unitId || q.unitId || '',
          lessonId: w.lessonId || q.lessonId || '',
          level: w.level || q.level || 1,
          templateId: w.templateId || q.templateId || '',
          drillTopicId: w.drillTopicId || q.drillTopicId || '',
          principleStrategy: w.principleStrategy || q.principleStrategy || '',
          isPrincipleDrill: !!(w.isPrincipleDrill || q.isPrincipleDrill || (MathBank.principleDrill && MathBank.principleDrill.hasTopic(w.drillTopicId || q.drillTopicId || ''))),
          patternGroup: pGroup,
          patternLabel: (w.isPrincipleDrill || q.isPrincipleDrill) ? ('원리·' + (q.stratLabel || '전략')) : (w.sourceTag || pMeta.label),
          misconception: !!(w.misconception || q.misconception || (tpl && tpl.misconception)),
          itemCount: 0,
          totalWrongCount: 0,
          totalPassCount: 0,
          hasWrong: false,
          hasUnsure: false,
          primaryStatus: stVal,
          lastWrongAt: lastAt,
          samplePrompt: String(w.prompt || q.prompt || q.expr || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
          items: []
        };
        groupsMap[gk] = entry;
        groups.push(entry);
      }
      const g = groupsMap[gk];
      g.itemCount += 1;
      g.totalWrongCount += wCnt;
      g.totalPassCount += Math.max(0, Number(w.passCount) || 0);
      if (stVal === 'unsure') g.hasUnsure = true; else g.hasWrong = true;
      g.primaryStatus = g.hasWrong ? 'wrong' : 'unsure';
      if (lastAt && (!g.lastWrongAt || lastAt > g.lastWrongAt)) g.lastWrongAt = lastAt;
      g.items.push(w);
    });

    groups.sort(function (a, b) {
      if (b.totalWrongCount !== a.totalWrongCount) return b.totalWrongCount - a.totalWrongCount;
      return String(b.lastWrongAt || '').localeCompare(String(a.lastWrongAt || ''));
    });
    return groups;
  }

  /* v4 통합 출제: 연산 + 원리연산 + 단원 + 오답을 하나의 A4 학습지로 결합 */
  function buildUnifiedSheetRound(opts) {
    opts = opts || {};
    const grade = Number(opts.grade || 1);
    const seed = opts.seed || MathBank.prng.makeCode('UNI');
    const sharedUsedFps = opts.sharedUsedFps || {};
    const blocks = [];

    const calcCfg = opts.calc || null;
    if (calcCfg && Number(calcCfg.count) > 0 && Array.isArray(calcCfg.topicIds) && calcCfg.topicIds.length && MathBank.drillBank) {
      const dr = MathBank.drillBank.buildRound({
        seed: seed + '-C',
        topicIds: calcCfg.topicIds,
        count: Number(calcCfg.count),
        styleMode: calcCfg.styleMode || 'mix'
      });
      ((dr && dr.questions) || []).forEach(function (q) {
        q.kind = 'calc';
        q.isPureDrill = true;
        q.sectionLabel = '연산';
        q.layoutWidth = 'half';
        blocks.push(q);
      });
    }

    const pCfg = opts.principle || null;
    if (pCfg && Number(pCfg.count) > 0 && pCfg.topicId && MathBank.principleDrill) {
      const wantP = Math.max(1, Math.min(12, Number(pCfg.count)));
      const pTopic = MathBank.principleDrill.getTopic(pCfg.topicId);
      const pRound = MathBank.principleDrill.buildRound({
        topicId: pCfg.topicId,
        strategyIds: pCfg.strategyIds || [],
        compareMode: !!pCfg.compareMode,
        showExample: false,
        count: Math.max(2, wantP),
        roundNo: 1,
        seed: seed + '-P',
        sharedUsedFps: sharedUsedFps
      });
      const pQs = ((pRound && pRound.questions) || []).slice(0, wantP);
      pQs.forEach(function (q) {
        q.kind = 'principle';
        q.grade = (pTopic && pTopic.grade) ? Number(pTopic.grade) : grade;
        q.isPrincipleDrill = true;
        q.sectionLabel = '원리연산';
        q.layoutWidth = 'full';
        blocks.push(q);
      });
    }

    const unitCfg = opts.unit || null;
    let usedUnitIds = [];
    let resolvedUnitLessonMap = null;
    let selectedLessonCount = 0;
    let useLessonConceptSections = false;
    if (unitCfg && Array.isArray(unitCfg.unitIds) && unitCfg.unitIds.length) {
      usedUnitIds = unitCfg.unitIds.slice();
      resolvedUnitLessonMap = normalizeUnitLessonMap(usedUnitIds, unitCfg.lessonIds || null, unitCfg.unitLessonMap || null);
      if (resolvedUnitLessonMap) {
        Object.keys(resolvedUnitLessonMap).forEach(function (uid) {
          selectedLessonCount += (resolvedUnitLessonMap[uid] || []).length;
        });
      }
      const hasCalcBlock = !!(calcCfg && Number(calcCfg.count) > 0) || !!(pCfg && Number(pCfg.count) > 0);
      useLessonConceptSections = !!(opts.includeConcept && !hasCalcBlock && selectedLessonCount >= 2);
      const wantGroupByLesson = !!(unitCfg.groupByLesson || useLessonConceptSections);
      const unitSet = unitCfg.patternCounts
        ? buildPatternSet({
            grade: grade,
            seed: seed + '-U',
            unitIds: usedUnitIds,
            unitLessonMap: resolvedUnitLessonMap,
            patternCounts: unitCfg.patternCounts,
            arrangeMode: unitCfg.arrangeMode || 'warmup',
            balanceUnits: unitCfg.balanceUnits !== false,
            showUnitBadge: unitCfg.showUnitBadge !== false,
            includeConcept: false,
            sharedUsedFps: sharedUsedFps
          })
        : buildCustomSet({
            grade: grade,
            seed: seed + '-U',
            unitIds: usedUnitIds,
            unitLessonMap: resolvedUnitLessonMap,
            counts: unitCfg.counts || { 1: 2, 2: 2, 3: 1, 4: 0 },
            stageMode: unitCfg.stageMode || '',
            miscRatio: unitCfg.miscRatio,
            channel: unitCfg.channel || opts.channel || 'pdf',
            includePaperOnly: unitCfg.includePaperOnly,
            sourceMode: unitCfg.sourceMode || 'all',
            orderMode: unitCfg.orderMode || 'level',
            arrangeMode: unitCfg.arrangeMode || '',
            groupByLesson: wantGroupByLesson,
            balanceUnits: unitCfg.balanceUnits !== false,
            showUnitBadge: unitCfg.showUnitBadge !== false,
            includeConcept: false,
            sharedUsedFps: sharedUsedFps
          });
      ((unitSet && unitSet.questions) || []).forEach(function (q) {
        q.kind = 'unit';
        q.sectionLabel = '단원';
        blocks.push(q);
      });
    }

    const wrongCfg = opts.wrong || null;
    const sheetChannel = (unitCfg && unitCfg.channel) || opts.channel || 'pdf';
    const sheetAllowPaper = (sheetChannel !== 'inapp' && sheetChannel !== 'world') && (unitCfg ? unitCfg.includePaperOnly !== false : true);
    if (wrongCfg && Number(wrongCfg.count) > 0 && Array.isArray(wrongCfg.notes) && wrongCfg.notes.length) {
      const revMode = wrongCfg.mode || 'variant';
      if (revMode === 'exact') {
        const wrongRng = MathBank.prng.create(seed + '-WX');
        let addedWrong = 0;
        const maxWrong = Number(wrongCfg.count);
        for (let wi = 0; wi < wrongCfg.notes.length && addedWrong < maxWrong; wi++) {
          const w = wrongCfg.notes[wi];
          const srcQ = w && (w.lastQuestion || w.question);
          if (!srcQ) continue;
          let copy = null;
          if (!sheetAllowPaper && isPaperOnlyQuestion(srcQ)) {
            const tplId = w.templateId || srcQ.templateId || '';
            const fbTpl = (tplId && templateMap[tplId]) ? findMobileFallbackTemplate(templateMap[tplId], wrongRng) : null;
            if (fbTpl) {
              copy = instantiateFromTemplate(fbTpl, wrongRng, sharedUsedFps, 24, { lessonId: w.lessonId || srcQ.lessonId || '' });
            }
            if (!copy) continue;
          } else {
            copy = JSON.parse(JSON.stringify(srcQ));
          }
          copy.kind = copy.isPrincipleDrill ? 'principle' : (copy.drillTopicId ? 'calc' : 'unit');
          copy.sectionLabel = '오답복습';
          copy._reviewTag = w.status === 'unsure' ? '△ 복습' : '✕ 복습';
          blocks.push(copy);
          addedWrong++;
        }
      } else {
        const revSet = buildWrongNoteReviewSet(wrongCfg.notes, Number(wrongCfg.count), seed + '-W', {
          grade: grade,
          channel: sheetChannel,
          includePaperOnly: sheetAllowPaper,
          sharedUsedFps: sharedUsedFps
        });
        ((revSet && revSet.questions) || []).forEach(function (q) {
          q.kind = q.isPrincipleDrill ? 'principle' : (q.drillTopicId ? 'calc' : 'unit');
          q.sectionLabel = '오답복습';
          q._reviewTag = q._reviewTag || '✕ 복습';
          blocks.push(q);
        });
      }
    }

    const hasOnlyPureDrill = blocks.length > 0 && blocks.every(function (q) { return q.isPureDrill && !q._reviewTag; });
    const finalQs = hasOnlyPureDrill
      ? blocks
      : packQuestionsForLayout(blocks, { preserveLessonGroups: useLessonConceptSections || !!(unitCfg && unitCfg.groupByLesson) });
    finalQs.forEach(function (q, idx) { q.num = idx + 1; });

    const counts = { 1: 0, 2: 0, 3: 0, 4: 0 };
    let calcN = 0, unitN = 0, wrongN = 0;
    finalQs.forEach(function (q) {
      if (q._reviewTag) wrongN++;
      else if (q.kind === 'calc' || q.kind === 'principle') calcN++;
      else unitN++;
      counts[q.level || 1] = (counts[q.level || 1] || 0) + 1;
    });

    const summaryParts = [];
    if (calcN) summaryParts.push('연산 ' + calcN);
    if (unitN) summaryParts.push('단원 ' + unitN);
    if (wrongN) summaryParts.push('복습 ' + wrongN);

    const resolvedSingleUnitLessons = (usedUnitIds.length === 1 && resolvedUnitLessonMap && Array.isArray(resolvedUnitLessonMap[usedUnitIds[0]]) && resolvedUnitLessonMap[usedUnitIds[0]].length)
      ? resolvedUnitLessonMap[usedUnitIds[0]].slice()
      : null;

    return {
      seed: seed,
      grade: grade,
      roundNo: opts.roundNo || 1,
      title: opts.title || ('초등 ' + grade + '학년 맞춤 일일학습지'),
      ribbonLabel: opts.ribbonLabel || (hasOnlyPureDrill ? ('초등 ' + grade + '학년 연산 드릴') : ('초등 ' + grade + '학년 통합 학습지')),
      subtitle: opts.subtitle || ((summaryParts.length ? summaryParts.join(' · ') : '문항 없음') + ' (총 ' + finalQs.length + '문항)'),
      unitIds: usedUnitIds,
      lessonIds: resolvedSingleUnitLessons,
      unitLessonMap: resolvedUnitLessonMap,
      lessonConceptSections: useLessonConceptSections && unitN > 0,
      counts: counts,
      isPureDrill: hasOnlyPureDrill,
      isMixedSheet: !hasOnlyPureDrill && calcN > 0 && (unitN > 0 || wrongN > 0),
      showUnitBadge: opts.showUnitBadge !== false,
      layout: hasOnlyPureDrill ? 'drill' : 'workbook',
      includeConcept: !!opts.includeConcept && unitN > 0 && !calcN && (usedUnitIds.length === 1 || useLessonConceptSections),
      questions: finalQs
    };
  }

  function getTemplateById(id) {
    return templateMap[id] || null;
  }

  function getAllTemplates() {
    return Object.keys(templateMap).map(function (k) { return templateMap[k]; });
  }

  MathBank.engine = {
    buildUnifiedSheetRound: buildUnifiedSheetRound,
    instantiateTemplate: instantiateFromTemplate,
    getTemplateById: getTemplateById,
    getAllTemplates: getAllTemplates,
    isPaperOnlyTemplate: isPaperOnlyTemplate,
    isPaperOnlyQuestion: isPaperOnlyQuestion,
    getTemplateFamily: getTemplateFamily,
    findMobileFallbackTemplate: findMobileFallbackTemplate,
    PATTERN_GROUPS: PATTERN_GROUPS,
    classifyTemplatePatternGroup: classifyTemplatePatternGroup,
    getPatternGroupMeta: getPatternGroupMeta,
    getPatternGroupStats: getPatternGroupStats,
    arrangeQuestionsByMode: arrangeQuestionsByMode,
    buildPatternSet: buildPatternSet,
    buildPatternMultiRoundBatch: buildPatternMultiRoundBatch,
    rerollSingleQuestion: rerollSingleQuestion,
    generateSingleByType: generateSingleByType,
    getWrongGroupKey: getWrongGroupKey,
    getGroupedWrongStats: getGroupedWrongStats,
    registerTemplates: registerTemplates,
    getTemplates: getTemplates,
    getPoolStats: getPoolStats,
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
