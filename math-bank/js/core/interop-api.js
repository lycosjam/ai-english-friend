/* =========================================================
   js/core/interop-api.js · 외부 웹앱(math-world 등) 통합 브리지 API
   - 5번 탭(수학월드) 아이별(byChild) 단원·차시·Lv.1~4 직접 문항 수 + 산 던전 연산/비연산 설정 완전 격리
   - [개선] getInteropCatalog: 단원/차시별 모바일 출제 가능 난이도 보유 수(byLevel) & 활성 범위 합계(activePoolByLevel) 제공
   - [개선] requestUnitQuestions: mountainConfig.unitLevelCounts 기반 난이도별 정확한 문항 수 출제 지원 (하위 호환 유지)
   - getScopeSignature(childId, grade)에 unitLevelCounts 반영으로 산 던전 범위 변경 즉시 감지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

  const FAMILY_ID_KEY = 'mathbank_hub_family_id';
  const ACTIVE_CHILD_KEY = 'mathbank_hub_active_child';
  const CACHE_PREFIX = 'mathbank_hub_cache_v1_';
  const QUEUE_PREFIX = 'mathbank_hub_pending_queue_';

  const STAGE_RULES = {
    concept: { levels: [1, 2], preferBase: true, preferMisc: false },
    review: { levels: [1, 2, 3], preferBase: false, preferMisc: false },
    apply: { levels: [2, 3, 4], preferBase: false, preferMisc: false },
    unitTest: { levels: [1, 2, 3, 4], preferBase: false, preferMisc: false },
    miscTrap: { levels: [2, 3, 4], preferBase: false, preferMisc: true }
  };

  function resolveStageRule(stageMode) {
    if (!stageMode) return null;
    if (MathBank.curriculum && MathBank.curriculum.STAGE_PROFILES && MathBank.curriculum.STAGE_PROFILES[stageMode]) {
      const p = MathBank.curriculum.STAGE_PROFILES[stageMode];
      return {
        levels: Array.isArray(p.levels) ? p.levels.slice() : [1, 2, 3, 4],
        preferBase: !!p.preferBase,
        preferMisc: !!p.preferMisc
      };
    }
    return STAGE_RULES[stageMode] || null;
  }

  function isPaperOnlyItem(obj) {
    if (!obj || typeof obj !== 'object') return false;
    if (MathBank.engine && typeof MathBank.engine.isPaperOnlyQuestion === 'function') {
      return MathBank.engine.isPaperOnlyQuestion(obj);
    }
    if (obj.paperOnly === true) return true;
    const itype = obj.inputType || '';
    return itype === 'paper-draw' || itype === 'paper-write' || itype === 'paper-match';
  }

  function safeReadJSON(key, fallback) {
    try {
      const raw = global.localStorage && global.localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed != null ? parsed : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function safeWriteJSON(key, value) {
    try {
      if (global.localStorage) global.localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {}
  }

  function resolveFamilyId(explicitFamilyId) {
    if (explicitFamilyId) return String(explicitFamilyId);
    if (MathBank.cloud && typeof MathBank.cloud.getFamilyContext === 'function') {
      const fctx = MathBank.cloud.getFamilyContext();
      if (fctx && fctx.familyId) return String(fctx.familyId);
    }
    try {
      const stored = global.localStorage && global.localStorage.getItem(FAMILY_ID_KEY);
      if (stored) return stored;
    } catch (_) {}
    return 'local_guest';
  }

  function resolveChildId(explicitChildId) {
    if (explicitChildId) return String(explicitChildId);
    if (MathBank.state && typeof MathBank.state.getActiveChildId === 'function') {
      const active = MathBank.state.getActiveChildId();
      if (active) return String(active);
    }
    try {
      const stored = global.localStorage && global.localStorage.getItem(ACTIVE_CHILD_KEY);
      if (stored) return stored;
    } catch (_) {}
    return 'p1';
  }

  function readFamilyCache(familyId) {
    return safeReadJSON(CACHE_PREFIX + familyId, {});
  }

  function normalizeLevelCountsObj(raw, cap) {
    if (!raw || typeof raw !== 'object') return null;
    const maxV = cap != null ? Number(cap) : 10;
    const out = { 1: 0, 2: 0, 3: 0, 4: 0 };
    [1, 2, 3, 4].forEach(function (lv) {
      const n = Math.floor(Number(raw[lv] != null ? raw[lv] : raw[String(lv)]) || 0);
      out[lv] = Number.isFinite(n) ? Math.max(0, Math.min(maxV, n)) : 0;
    });
    return out;
  }

  function rescaleLevelCountsPreserveZero(raw, targetTotal) {
    const t = Math.max(0, Math.min(30, Math.floor(Number(targetTotal) || 0)));
    const lc = normalizeLevelCountsObj(raw, 30);
    if (!lc || t <= 0) return { 1: 0, 2: 0, 3: 0, 4: 0 };
    const curSum = lc[1] + lc[2] + lc[3] + lc[4];
    if (curSum <= 0) return null;
    if (curSum === t) return lc;
    const activeLvs = [1, 2, 3, 4].filter(function (lv) { return lc[lv] > 0; });
    const out = { 1: 0, 2: 0, 3: 0, 4: 0 };
    let assigned = 0;
    const rems = [];
    activeLvs.forEach(function (lv) {
      const exact = (lc[lv] / curSum) * t;
      const fl = Math.floor(exact);
      out[lv] = fl;
      assigned += fl;
      rems.push({ lv: lv, rem: exact - fl, base: lc[lv] });
    });
    rems.sort(function (a, b) {
      if (b.rem !== a.rem) return b.rem - a.rem;
      return b.base - a.base;
    });
    let idx = 0;
    while (assigned < t && rems.length) {
      out[rems[idx % rems.length].lv] += 1;
      assigned++;
      idx++;
    }
    return out;
  }

  function normalizeMountainConfig(raw) {
    const src = (raw && typeof raw === 'object') ? raw : {};
    let calcCount = src.calcCount != null ? Math.max(0, Math.min(10, Math.floor(Number(src.calcCount)))) : 7;
    let unitCount = src.unitCount != null ? Math.max(0, Math.min(10, Math.floor(Number(src.unitCount)))) : 3;
    if (!Number.isFinite(calcCount)) calcCount = 7;
    if (!Number.isFinite(unitCount)) unitCount = 3;
    let unitLevelCounts = null;
    if (src.unitLevelCounts && typeof src.unitLevelCounts === 'object') {
      unitLevelCounts = normalizeLevelCountsObj(src.unitLevelCounts, 10);
      if (unitLevelCounts) {
        const s = unitLevelCounts[1] + unitLevelCounts[2] + unitLevelCounts[3] + unitLevelCounts[4];
        if (s !== unitCount) {
          unitLevelCounts = unitCount === 0
            ? { 1: 0, 2: 0, 3: 0, 4: 0 }
            : (rescaleLevelCountsPreserveZero(unitLevelCounts, unitCount) || { 1: 0, 2: unitCount, 3: 0, 4: 0 });
        }
      }
    }
    if (calcCount === 0 && unitCount === 0) {
      calcCount = 7;
      unitCount = 3;
      if (unitLevelCounts) unitLevelCounts = { 1: 1, 2: 2, 3: 0, 4: 0 };
    }
    const calcSource = src.calcSource === 'world_stage' ? 'world_stage' : 'bank_custom';
    const calcStyle = (src.calcStyle === 'horiz' || src.calcStyle === 'vert') ? src.calcStyle : 'mix';
    const seen = {};
    const calcTopicIds = Array.isArray(src.calcTopicIds)
      ? src.calcTopicIds.map(String).filter(function (id) {
          if (!id || seen[id]) return false;
          seen[id] = true;
          return true;
        })
      : [];
    const out = {
      calcCount: calcCount,
      unitCount: unitCount,
      calcSource: calcSource,
      calcTopicIds: calcTopicIds,
      calcStyle: calcStyle
    };
    if (unitLevelCounts) out.unitLevelCounts = unitLevelCounts;
    return out;
  }

  function normalizeOverrides(raw) {
    const src = (raw && typeof raw === 'object') ? raw : {};
    return {
      units: (src.units && typeof src.units === 'object') ? src.units : {},
      lessons: (src.lessons && typeof src.lessons === 'object') ? src.lessons : {},
      templates: (src.templates && typeof src.templates === 'object') ? src.templates : {},
      gameByGrade: (src.gameByGrade && typeof src.gameByGrade === 'object') ? src.gameByGrade : {},
      byChild: (src.byChild && typeof src.byChild === 'object') ? src.byChild : {}
    };
  }

  /* 아이별(byChild) 완전 격리: byChild 구조가 활성화되어 있으면 구버전 공용 root.units/lessons를 상속하지 않음 */
  function resolveChildOverrides(rawOverrides, childId) {
    const norm = normalizeOverrides(rawOverrides);
    const cid = resolveChildId(childId);
    const hasAnyByChild = !!(norm.byChild && Object.keys(norm.byChild).length > 0);
    const childBucket = (norm.byChild && norm.byChild[cid] && typeof norm.byChild[cid] === 'object')
      ? norm.byChild[cid]
      : {};

    if (hasAnyByChild) {
      return {
        units: Object.assign({}, childBucket.units || {}),
        lessons: Object.assign({}, childBucket.lessons || {}),
        templates: Object.assign({}, childBucket.templates || {}),
        gameByGrade: Object.assign({}, childBucket.gameByGrade || {}),
        mountain: normalizeMountainConfig(childBucket.mountain)
      };
    }

    return {
      units: Object.assign({}, norm.units, childBucket.units || {}),
      lessons: Object.assign({}, norm.lessons, childBucket.lessons || {}),
      templates: Object.assign({}, norm.templates, childBucket.templates || {}),
      gameByGrade: Object.assign({}, norm.gameByGrade, childBucket.gameByGrade || {}),
      mountain: normalizeMountainConfig(childBucket.mountain)
    };
  }

  function loadParentOverrides(familyId, opts) {
    const fid = resolveFamilyId(familyId);
    const preferCloud = !!(opts && opts.preferCloud);
    if (preferCloud && MathBank.cloud && typeof MathBank.cloud.loadInteropOverrides === 'function') {
      return Promise.resolve(MathBank.cloud.loadInteropOverrides(fid))
        .then(normalizeOverrides)
        .catch(function () {
          if (MathBank.state && typeof MathBank.state.getInteropConfig === 'function') {
            return normalizeOverrides(MathBank.state.getInteropConfig());
          }
          return normalizeOverrides(readFamilyCache(fid).interopConfig);
        });
    }
    if (MathBank.state && typeof MathBank.state.getInteropConfig === 'function') {
      return Promise.resolve(normalizeOverrides(MathBank.state.getInteropConfig()));
    }
    if (MathBank.cloud && typeof MathBank.cloud.loadInteropOverrides === 'function') {
      return Promise.resolve(MathBank.cloud.loadInteropOverrides(fid)).then(normalizeOverrides).catch(function () {
        return normalizeOverrides(readFamilyCache(fid).interopConfig);
      });
    }
    return Promise.resolve(normalizeOverrides(readFamilyCache(fid).interopConfig));
  }

  function getActiveContext() {
    const familyId = resolveFamilyId();
    const isCloud = familyId !== 'local_guest' && !!(MathBank.cloud && typeof MathBank.cloud.getUid === 'function' && MathBank.cloud.getUid());
    const cache = readFamilyCache(familyId);

    let children = [];
    if (MathBank.state && typeof MathBank.state.getChildren === 'function') {
      children = MathBank.state.getChildren();
    } else if (Array.isArray(cache.children) && cache.children.length) {
      children = cache.children;
    } else {
      children = [
        { id: 'p1', name: '아이 1', grade: 2, avatar: '🦁' },
        { id: 'p2', name: '아이 2', grade: 1, avatar: '🐻' }
      ];
    }

    let activeChildId = 'p1';
    try {
      activeChildId = (global.localStorage && global.localStorage.getItem(ACTIVE_CHILD_KEY)) || (children[0] && children[0].id) || 'p1';
    } catch (_) {}

    return Promise.resolve({
      mode: isCloud ? 'cloud' : 'guest',
      familyId: familyId,
      activeChildId: activeChildId,
      children: children.map(function (c) {
        return { id: c.id, name: c.name, grade: Number(c.grade || 1), avatar: c.avatar || '🙂' };
      })
    });
  }

  function getActiveWrongNotes(familyId, childId) {
    if (!childId) return [];
    let notes = [];
    if (MathBank.state && typeof MathBank.state.getWrongNotesForChild === 'function') {
      notes = MathBank.state.getWrongNotesForChild(childId) || [];
    } else {
      const cache = readFamilyCache(familyId);
      notes = Array.isArray(cache.wrongNotes) ? cache.wrongNotes : [];
    }
    return notes.filter(function (w) { return w && w.status !== 'mastered'; });
  }

  function renderVisualSafe(visual) {
    if (!visual || !MathBank.visuals || typeof MathBank.visuals.render !== 'function') return '';
    try { return MathBank.visuals.render(visual) || ''; } catch (_) { return ''; }
  }

  function getTemplateLessonIds(tpl) {
    if (Array.isArray(tpl.lessonIds) && tpl.lessonIds.length) return tpl.lessonIds.slice();
    if (tpl.lessonId) return [tpl.lessonId];
    return [];
  }

  function isTemplateEnabledByLessons(tpl, overrides, unitEnabled) {
    if (!unitEnabled) return false;
    const tOv = overrides.templates[tpl.id] || {};
    if (tOv.enabled === false) return false;
    const lids = getTemplateLessonIds(tpl);
    if (!lids.length) return true;
    return lids.some(function (lid) {
      const lOv = overrides.lessons[lid];
      return !lOv || lOv.enabled !== false;
    });
  }

  function getMountainConfig(childId, familyId) {
    const cid = resolveChildId(childId);
    const fid = resolveFamilyId(familyId);
    return loadParentOverrides(fid).then(function (rawOv) {
      const eff = resolveChildOverrides(rawOv, cid);
      return Object.assign({}, eff.mountain, {
        childId: cid,
        familyId: fid
      });
    });
  }

  /* 연산 + 단원·차시·문항·Lv.1~4 설정 서명 (산 던전 변경 즉시 감지용) */
  function buildScopeSignatureFromOverrides(eff, grade) {
    const g = String(Number(grade || 1));
    const prefix = g + '-';
    const m = eff.mountain || normalizeMountainConfig(null);
    const gm = (eff.gameByGrade && eff.gameByGrade[g]) || {};
    const lcPart = m.unitLevelCounts
      ? ('lc:' + [1, 2, 3, 4].map(function (lv) { return Number(m.unitLevelCounts[lv] || 0); }).join('-'))
      : 'lc:auto';

    const mPart = [
      m.calcCount, m.unitCount, m.calcSource, m.calcStyle, lcPart,
      (m.calcTopicIds || []).slice().sort().join(',')
    ].join('|');

    const gPart = [
      gm.stageMode || 'review',
      gm.prioritizeWrong !== false ? '1' : '0'
    ].join('|');

    const uPart = Object.keys(eff.units || {})
      .filter(function (k) { return k.indexOf(prefix) === 0; })
      .sort()
      .map(function (k) { return k + ':' + (eff.units[k] && eff.units[k].enabled === false ? '0' : '1'); })
      .join(',');

    const lPart = Object.keys(eff.lessons || {})
      .filter(function (k) { return k.indexOf(prefix) === 0; })
      .sort()
      .map(function (k) { return k + ':' + (eff.lessons[k] && eff.lessons[k].enabled === false ? '0' : '1'); })
      .join(',');

    const tPart = Object.keys(eff.templates || {})
      .sort()
      .filter(function (k) {
        const tv = eff.templates[k];
        return tv && (tv.enabled === false || tv.levelOverride != null || tv.weight != null);
      })
      .map(function (k) {
        const tv = eff.templates[k];
        return k + ':' + (tv.enabled === false ? '0' : '1') + ':' + (tv.levelOverride || '') + ':' + (tv.weight || '');
      })
      .join(',');

    return 'V3##' + g + '##' + mPart + '##' + gPart + '##' + uPart + '##' + lPart + '##' + tPart;
  }

  function getScopeSignature(childId, grade, familyId) {
    const cid = resolveChildId(childId);
    const fid = resolveFamilyId(familyId);
    const g = Number(grade || 1);
    return loadParentOverrides(fid).then(function (rawOv) {
      const eff = resolveChildOverrides(rawOv, cid);
      return buildScopeSignatureFromOverrides(eff, g);
    });
  }

  function requestDrillQuestions(opts) {
    opts = opts || {};
    const familyId = resolveFamilyId(opts.familyId);
    const childId = resolveChildId(opts.childId);
    const grade = Number(opts.grade || 1);
    const rawCount = opts.count != null ? Math.floor(Number(opts.count)) : 10;
    const reqCount = Math.max(0, Math.min(20, Number.isFinite(rawCount) ? rawCount : 10));
    const seed = opts.seed || (MathBank.prng ? MathBank.prng.makeCode('EXTDR') : ('EXTDR-' + Date.now()));

    if (reqCount === 0) {
      return Promise.resolve({
        schemaVersion: '1.0',
        familyId: familyId,
        childId: childId,
        seed: seed,
        grade: grade,
        questions: []
      });
    }

    if (!MathBank.drillBank || typeof MathBank.drillBank.buildRound !== 'function') {
      return Promise.reject(new Error('MathBank.drillBank.buildRound가 로드되지 않았습니다.'));
    }

    const needParent = (!Array.isArray(opts.topicIds) || !opts.topicIds.length) && opts.applyParentOverrides !== false;
    const prep = needParent ? getMountainConfig(childId, familyId) : Promise.resolve(null);

    return prep.then(function (mCfg) {
      let topicIds = (Array.isArray(opts.topicIds) && opts.topicIds.length)
        ? opts.topicIds.slice()
        : (mCfg && Array.isArray(mCfg.calcTopicIds) && mCfg.calcTopicIds.length ? mCfg.calcTopicIds.slice() : []);

      if (!topicIds.length) {
        const gradeTopics = MathBank.drillBank.getTopicsByGrade ? MathBank.drillBank.getTopicsByGrade(grade) : [];
        topicIds = gradeTopics.length ? [gradeTopics[0].id] : ['g1-add-1d-nc'];
      }

      const styleMode = opts.styleMode || (mCfg && mCfg.calcStyle) || 'mix';
      const round = MathBank.drillBank.buildRound({
        seed: seed,
        topicIds: topicIds,
        count: Math.max(4, reqCount),
        styleMode: styleMode
      });

      const list = ((round && round.questions) || []).slice(0, reqCount).map(function (q, idx) {
        const tMeta = (MathBank.drillBank.getTopic && q.drillTopicId)
          ? MathBank.drillBank.getTopic(q.drillTopicId)
          : null;
        return Object.assign({}, q, {
          num: idx + 1,
          kind: 'calc',
          grade: (tMeta && tMeta.grade) ? Number(tMeta.grade) : grade
        });
      });

      return {
        schemaVersion: '1.0',
        familyId: familyId,
        childId: childId,
        seed: seed,
        grade: grade,
        topicIds: topicIds,
        styleMode: styleMode,
        questions: list
      };
    });
  }

  function getInteropCatalog(grade, familyIdOrOpts, maybeChildId) {
    const g = Number(grade || 1);
    let explicitFamilyId = null;
    let explicitChildId = null;
    if (familyIdOrOpts && typeof familyIdOrOpts === 'object') {
      explicitFamilyId = familyIdOrOpts.familyId || null;
      explicitChildId = familyIdOrOpts.childId || null;
    } else {
      explicitFamilyId = familyIdOrOpts || null;
      explicitChildId = maybeChildId || null;
    }
    const fid = resolveFamilyId(explicitFamilyId);
    const cid = resolveChildId(explicitChildId);
    const ensure = (MathBank.gradeLoader && typeof MathBank.gradeLoader.ensureGrade === 'function')
      ? MathBank.gradeLoader.ensureGrade(g)
      : Promise.resolve();

    return Promise.all([ensure, loadParentOverrides(fid)]).then(function (pair) {
      const overrides = resolveChildOverrides(pair[1], cid);
      const rawGame = (overrides.gameByGrade && overrides.gameByGrade[String(g)]) || {};
      const gameConfig = {
        stageMode: rawGame.stageMode || 'review',
        prioritizeWrong: rawGame.prioritizeWrong !== false
      };

      const activePoolByLevel = { 1: 0, 2: 0, 3: 0, 4: 0 };
      const activeSeenTpl = {};
      const units = MathBank.curriculum ? MathBank.curriculum.getUnitsByGrade(g) : [];
      const resultUnits = units.map(function (u) {
        const uOv = overrides.units[u.id] || {};
        const unitEnabled = uOv.enabled !== false;
        const tpls = MathBank.engine ? MathBank.engine.getTemplates({ unitIds: [u.id] }) : [];

        const tplList = tpls.map(function (t) {
          const tOv = overrides.templates[t.id] || {};
          const effLevel = Math.max(1, Math.min(4, Number(tOv.levelOverride || t.level || 1)));
          const paperOnly = isPaperOnlyItem(t);
          const enabled = isTemplateEnabledByLessons(t, overrides, unitEnabled);
          return {
            id: t.id,
            unitId: u.id,
            lessonId: t.lessonId || (t.lessonIds && t.lessonIds[0]) || '',
            lessonIds: getTemplateLessonIds(t),
            baseLevel: Number(t.level || 1),
            effectiveLevel: effLevel,
            variant: !!t.variant,
            misconception: !!t.misconception,
            patternType: t.patternType || '',
            family: t.family || t.id,
            paperOnly: paperOnly,
            enabled: enabled,
            templateExplicitEnabled: tOv.enabled !== false,
            weight: Number(tOv.weight || 1)
          };
        });

        const unitByLevel = { 1: 0, 2: 0, 3: 0, 4: 0 };
        let unitMobileCount = 0;
        tplList.forEach(function (t) {
          if (!t.paperOnly) {
            unitMobileCount++;
            unitByLevel[t.effectiveLevel] = (unitByLevel[t.effectiveLevel] || 0) + 1;
            if (t.enabled && !activeSeenTpl[t.id]) {
              activeSeenTpl[t.id] = true;
              activePoolByLevel[t.effectiveLevel] = (activePoolByLevel[t.effectiveLevel] || 0) + 1;
            }
          }
        });

        const lessonsList = (Array.isArray(u.lessons) ? u.lessons : []).map(function (l, idx) {
          const lOv = overrides.lessons[l.id] || {};
          const lEnabled = unitEnabled && lOv.enabled !== false;
          const matched = tplList.filter(function (t) {
            return t.lessonIds.indexOf(l.id) !== -1;
          });
          const lByLevel = { 1: 0, 2: 0, 3: 0, 4: 0 };
          let lMobileCount = 0;
          matched.forEach(function (t) {
            if (!t.paperOnly) {
              lMobileCount++;
              lByLevel[t.effectiveLevel] = (lByLevel[t.effectiveLevel] || 0) + 1;
            }
          });
          return {
            id: l.id,
            order: l.order || (idx + 1),
            title: l.title || ((idx + 1) + '차시'),
            enabled: lEnabled,
            templateCount: matched.length,
            mobileCount: lMobileCount,
            byLevel: lByLevel
          };
        });

        const enabledLessonCount = lessonsList.filter(function (x) { return x.enabled; }).length;
        return {
          id: u.id,
          grade: u.grade,
          semester: u.semester,
          title: u.title,
          shortTitle: u.shortTitle,
          ready: !!u.ready,
          enabled: unitEnabled && (lessonsList.length === 0 || enabledLessonCount > 0),
          unitExplicitEnabled: unitEnabled,
          lessonCount: lessonsList.length,
          enabledLessonCount: enabledLessonCount,
          lessons: lessonsList,
          templateCount: tplList.length,
          enabledTemplateCount: tplList.filter(function (x) { return x.enabled; }).length,
          mobileCount: unitMobileCount,
          byLevel: unitByLevel,
          templates: tplList
        };
      });

      const activePoolTotal = activePoolByLevel[1] + activePoolByLevel[2] + activePoolByLevel[3] + activePoolByLevel[4];

      return {
        grade: g,
        familyId: fid,
        childId: cid,
        gameConfig: gameConfig,
        mountainConfig: overrides.mountain,
        activePoolByLevel: activePoolByLevel,
        activePoolTotal: activePoolTotal,
        scopeSignature: buildScopeSignatureFromOverrides(overrides, g),
        units: resultUnits
      };
    });
  }

  function requestUnitQuestions(opts) {
    opts = opts || {};
    const grade = Number(opts.grade || 1);
    const familyId = resolveFamilyId(opts.familyId);
    const childId = resolveChildId(opts.childId);
    const rawCount = opts.count != null ? Math.floor(Number(opts.count)) : 10;
    const count = Math.max(0, Math.min(30, Number.isFinite(rawCount) ? rawCount : 10));
    const seed = opts.seed || (MathBank.prng ? MathBank.prng.makeCode('MWU') : ('MWU-' + Date.now()));

    if (count === 0) {
      return Promise.resolve({
        schemaVersion: '1.0',
        familyId: familyId,
        childId: childId,
        seed: seed,
        grade: grade,
        stageMode: opts.stageMode || null,
        allUnitsDisabled: false,
        questions: []
      });
    }

    const applyOv = opts.applyParentOverrides !== false;
    const inputTypes = Array.isArray(opts.inputTypes) && opts.inputTypes.length ? opts.inputTypes : ['all'];
    const wantAllInput = inputTypes.indexOf('all') !== -1;
    const rng = MathBank.prng.create(seed);

    const ensure = (MathBank.gradeLoader && typeof MathBank.gradeLoader.ensureGrade === 'function')
      ? MathBank.gradeLoader.ensureGrade(grade)
      : Promise.resolve();

    return Promise.all([ensure, applyOv ? loadParentOverrides(familyId) : Promise.resolve(normalizeOverrides(null))])
      .then(function (pair) {
        const overrides = applyOv
          ? resolveChildOverrides(pair[1], childId)
          : { units: {}, lessons: {}, templates: {}, gameByGrade: {}, mountain: normalizeMountainConfig(null) };
        const savedGame = (overrides.gameByGrade && overrides.gameByGrade[String(grade)]) || {};
        const stageMode = opts.stageMode || (applyOv ? savedGame.stageMode : null) || null;
        const stageRule = resolveStageRule(stageMode);

        const rawLevelCounts = opts.levelCounts || (applyOv && overrides.mountain && overrides.mountain.unitLevelCounts ? overrides.mountain.unitLevelCounts : null);
        const targetLevelCounts = rawLevelCounts ? rescaleLevelCountsPreserveZero(rawLevelCounts, count) : null;
        const useExplicitLevelCounts = !!(targetLevelCounts && (targetLevelCounts[1] + targetLevelCounts[2] + targetLevelCounts[3] + targetLevelCounts[4]) > 0);

        const levels = useExplicitLevelCounts
          ? [1, 2, 3, 4].filter(function (lv) { return targetLevelCounts[lv] > 0; })
          : (stageRule
            ? stageRule.levels
            : (Array.isArray(opts.levels) && opts.levels.length ? opts.levels.map(Number) : [1, 2, 3, 4]));

        const allGradeUnits = MathBank.curriculum ? MathBank.curriculum.getReadyUnitsByGrade(grade) : [];
        let targetUnitIds = (Array.isArray(opts.unitIds) && opts.unitIds.length)
          ? opts.unitIds.slice()
          : allGradeUnits.map(function (u) { return u.id; });

        if (applyOv) {
          targetUnitIds = targetUnitIds.filter(function (uid) {
            const uOv = overrides.units[uid];
            return !uOv || uOv.enabled !== false;
          });
        }

        const rawPool = MathBank.engine.getTemplates({
          unitIds: targetUnitIds,
          sourceMode: opts.sourceMode || 'all',
          channel: 'world',
          includePaperOnly: false
        }).filter(function (tpl) { return !isPaperOnlyItem(tpl); });

        const explicitLessonIds = Array.isArray(opts.lessonIds) && opts.lessonIds.length ? opts.lessonIds : null;

        const baseEligible = rawPool.filter(function (tpl) {
          if (applyOv && !isTemplateEnabledByLessons(tpl, overrides, true)) return false;
          if (explicitLessonIds) {
            const lids = getTemplateLessonIds(tpl);
            if (!lids.some(function (id) { return explicitLessonIds.indexOf(id) !== -1; })) return false;
          }
          return true;
        });

        let eligible = baseEligible.filter(function (tpl) {
          const tOv = applyOv ? (overrides.templates[tpl.id] || {}) : {};
          const effLvl = Math.max(1, Math.min(4, Number(tOv.levelOverride || tpl.level || 1)));
          return levels.indexOf(effLvl) !== -1;
        });

        if (!eligible.length) {
          eligible = baseEligible.slice();
        }

        if (!eligible.length) {
          return {
            schemaVersion: '1.0',
            familyId: familyId,
            childId: childId,
            seed: seed,
            grade: grade,
            stageMode: stageMode,
            allUnitsDisabled: targetUnitIds.length === 0 || eligible.length === 0,
            questions: []
          };
        }

        const getEffLevel = function (tpl) {
          const tOv = applyOv ? (overrides.templates[tpl.id] || {}) : {};
          return Math.max(1, Math.min(4, Number(tOv.levelOverride || tpl.level || 1)));
        };

        const weightedPool = [];
        eligible.forEach(function (tpl) {
          const tOv = applyOv ? (overrides.templates[tpl.id] || {}) : {};
          let w = Math.max(1, Math.min(3, Math.round(Number(tOv.weight || 1))));
          if (!useExplicitLevelCounts && stageRule) {
            if (stageRule.preferBase && !tpl.variant && Number(tpl.level || 1) === 1) w += 2;
            if (stageRule.preferMisc && (tpl.misconception || Number(tpl.level || 1) >= 3)) w += 2;
          }
          for (let i = 0; i < w; i++) weightedPool.push(tpl);
        });

        const usedFps = {};
        const usedFamilies = {};
        const out = [];

        function tryBuildFromTemplate(tpl, isWrongPrio) {
          if (!tpl || isPaperOnlyItem(tpl)) return null;
          const effLevel = getEffLevel(tpl);
          const q = MathBank.engine.instantiateTemplate(tpl, rng, usedFps, 20, {});
          if (!q || isPaperOnlyItem(q)) return null;
          const itype = q.inputType || 'choice';
          if (!wantAllInput && inputTypes.indexOf(itype) === -1) return null;
          if (itype === 'choice' && (!Array.isArray(q.choices) || q.choices.length < 2)) return null;
          const fam = q.family || tpl.family || tpl.id;
          usedFamilies[fam] = (usedFamilies[fam] || 0) + 1;

          return {
            uid: (q.unitId || '') + '::' + (q.templateId || tpl.id) + '::' + (q.fp || out.length),
            grade: grade,
            kind: 'unit',
            unitId: q.unitId || tpl.unitId,
            lessonId: q.lessonId || '',
            templateId: q.templateId || tpl.id,
            family: q.family || tpl.family || tpl.id,
            fp: q.fp,
            level: Number(q.level || tpl.level || 1),
            effectiveLevel: effLevel,
            misconception: !!q.misconception,
            patternType: q.patternType || '',
            fromWrongNote: !!isWrongPrio,
            prompt: q.prompt || '',
            speechText: q.speechText || '',
            inputType: itype,
            choices: Array.isArray(q.choices) ? q.choices.slice() : [],
            answer: Array.isArray(q.answer) ? q.answer.slice() : String(q.answer != null ? q.answer : ''),
            answerDisplay: q.answerDisplay != null ? String(q.answerDisplay) : (Array.isArray(q.answer) ? q.answer.join(', ') : String(q.answer != null ? q.answer : '')),
            answerUnit: q.answerUnit || '',
            slots: Array.isArray(q.slots) ? q.slots.slice() : undefined,
            fractionFocus: q.fractionFocus || undefined,
            allowEquivalent: q.allowEquivalent === true ? true : undefined,
            chips: Array.isArray(q.chips) ? q.chips.slice() : undefined,
            acceptAnswers: Array.isArray(q.acceptAnswers) ? q.acceptAnswers.slice() : undefined,
            chipSeparator: q.chipSeparator != null ? q.chipSeparator : undefined,
            ops: Array.isArray(q.ops) ? q.ops.slice() : undefined,
            maxLen: q.maxLen != null ? Number(q.maxLen) : undefined,
            visual: q.visual || null,
            visualHTML: renderVisualSafe(q.visual),
            hints: Array.isArray(q.hints) ? q.hints.slice() : [],
            explanation: q.explanation || ''
          };
        }

        const allowWrongPrio = applyOv ? (savedGame.prioritizeWrong !== false) : true;
        const wrongRate = allowWrongPrio ? Number(opts.prioritizeWrongRate || 0) : 0;

        if (useExplicitLevelCounts) {
          const rem = {
            1: targetLevelCounts[1] || 0,
            2: targetLevelCounts[2] || 0,
            3: targetLevelCounts[3] || 0,
            4: targetLevelCounts[4] || 0
          };

          if (wrongRate > 0 && childId) {
            const wrongTarget = Math.min(count, Math.round(count * wrongRate));
            const wrongNotes = getActiveWrongNotes(familyId, childId);
            const eligibleById = {};
            eligible.forEach(function (t) { eligibleById[t.id] = t; });
            const wrongTpls = rng.shuffle(wrongNotes)
              .map(function (w) {
                if (!w || !w.templateId) return null;
                if (eligibleById[w.templateId]) return eligibleById[w.templateId];
                if (MathBank.engine && typeof MathBank.engine.getTemplateById === 'function' && typeof MathBank.engine.findMobileFallbackTemplate === 'function') {
                  const origTpl = MathBank.engine.getTemplateById(w.templateId);
                  if (origTpl && isPaperOnlyItem(origTpl)) {
                    const fb = MathBank.engine.findMobileFallbackTemplate(origTpl, rng);
                    if (fb && eligibleById[fb.id]) return eligibleById[fb.id];
                  }
                }
                return null;
              })
              .filter(Boolean);

            for (let i = 0; i < wrongTpls.length && out.length < wrongTarget; i++) {
              const wt = wrongTpls[i];
              const wlv = getEffLevel(wt);
              if (rem[wlv] <= 0) continue;
              const wfam = wt.family || wt.id;
              if (usedFamilies[wfam]) continue;
              const built = tryBuildFromTemplate(wt, true);
              if (built) {
                out.push(built);
                rem[wlv] -= 1;
              }
            }
          }

          [1, 2, 3, 4].forEach(function (lv) {
            const want = rem[lv] || 0;
            if (want <= 0) return;
            const lvPool = weightedPool.filter(function (t) { return getEffLevel(t) === lv; });
            if (!lvPool.length) return;
            let picked = 0;
            let order = rng.shuffle(lvPool);
            let cursor = 0;
            let guard = 0;
            let allowRepeatFamily = false;
            while (picked < want && out.length < count && guard < want * 12) {
              guard++;
              if (cursor >= order.length) {
                order = rng.shuffle(lvPool);
                cursor = 0;
                allowRepeatFamily = true;
              }
              const cand = order[cursor++];
              const cfam = cand.family || cand.id;
              if (!allowRepeatFamily && usedFamilies[cfam]) continue;
              const built = tryBuildFromTemplate(cand, false);
              if (built) {
                out.push(built);
                picked++;
              }
            }
          });

          if (out.length < count && baseEligible.length) {
            let order = rng.shuffle(baseEligible);
            let cursor = 0;
            let guard = 0;
            let allowRepeatFamily = false;
            while (out.length < count && guard < count * 10) {
              guard++;
              if (cursor >= order.length) {
                order = rng.shuffle(baseEligible);
                cursor = 0;
                allowRepeatFamily = true;
              }
              const cand = order[cursor++];
              const cfam = cand.family || cand.id;
              if (!allowRepeatFamily && usedFamilies[cfam]) continue;
              const built = tryBuildFromTemplate(cand, false);
              if (built) out.push(built);
            }
          }

          out.sort(function (a, b) {
            return Number(a.effectiveLevel || a.level || 1) - Number(b.effectiveLevel || b.level || 1);
          });
        } else {
          if (wrongRate > 0 && childId) {
            const wrongTarget = Math.min(count, Math.round(count * wrongRate));
            const wrongNotes = getActiveWrongNotes(familyId, childId);
            const eligibleById = {};
            eligible.forEach(function (t) { eligibleById[t.id] = t; });
            const wrongTpls = rng.shuffle(wrongNotes)
              .map(function (w) {
                if (!w || !w.templateId) return null;
                if (eligibleById[w.templateId]) return eligibleById[w.templateId];
                if (MathBank.engine && typeof MathBank.engine.getTemplateById === 'function' && typeof MathBank.engine.findMobileFallbackTemplate === 'function') {
                  const origTpl = MathBank.engine.getTemplateById(w.templateId);
                  if (origTpl && isPaperOnlyItem(origTpl)) {
                    const fb = MathBank.engine.findMobileFallbackTemplate(origTpl, rng);
                    if (fb && eligibleById[fb.id]) return eligibleById[fb.id];
                  }
                }
                return null;
              })
              .filter(Boolean);

            for (let i = 0; i < wrongTpls.length && out.length < wrongTarget; i++) {
              const wt = wrongTpls[i];
              const wfam = wt.family || wt.id;
              if (usedFamilies[wfam]) continue;
              const built = tryBuildFromTemplate(wt, true);
              if (built) out.push(built);
            }
          }

          let order = rng.shuffle(weightedPool);
          let cursor = 0;
          let guard = 0;
          let allowRepeatFamily = false;
          while (out.length < count && guard < count * 10) {
            guard++;
            if (cursor >= order.length) {
              order = rng.shuffle(weightedPool);
              cursor = 0;
              allowRepeatFamily = true;
            }
            const cand = order[cursor++];
            const cfam = cand.family || cand.id;
            if (!allowRepeatFamily && usedFamilies[cfam]) continue;
            const built = tryBuildFromTemplate(cand, false);
            if (built) out.push(built);
          }
        }

        out.forEach(function (item, idx) { item.num = idx + 1; });

        return {
          schemaVersion: '1.0',
          familyId: familyId,
          childId: childId,
          seed: seed,
          grade: grade,
          stageMode: stageMode,
          allUnitsDisabled: false,
          questions: out
        };
      });
  }

  function appendPendingExternalEvent(familyId, eventPayload) {
    const qKey = QUEUE_PREFIX + familyId;
    const queue = safeReadJSON(qKey, []);
    queue.push({ type: 'solve_event', queuedAt: new Date().toISOString(), payload: eventPayload });
    if (queue.length > 200) queue.splice(0, queue.length - 200);
    safeWriteJSON(qKey, queue);
  }

  const FALLBACK_UNIT_TITLES = {
    '1-1-u1': '1. 9까지의 수', '1-1-u2': '2. 여러 가지 모양', '1-1-u3': '3. 덧셈과 뺄셈',
    '1-1-u4': '4. 비교하기', '1-1-u5': '5. 50까지의 수',
    '1-2-u1': '1. 100까지의 수', '1-2-u2': '2. 덧셈과 뺄셈(1)', '1-2-u3': '3. 모양과 시각',
    '1-2-u4': '4. 덧셈과 뺄셈(2)', '1-2-u5': '5. 규칙 찾기', '1-2-u6': '6. 덧셈과 뺄셈(3)',
    '2-1-u1': '1. 세 자리 수', '2-1-u2': '2. 여러 가지 도형', '2-1-u3': '3. 덧셈과 뺄셈',
    '2-1-u4': '4. 길이 재기', '2-1-u5': '5. 분류하기', '2-1-u6': '6. 곱셈',
    '2-2-u1': '1. 네 자리 수', '2-2-u2': '2. 곱셈구구', '2-2-u3': '3. 길이 재기',
    '2-2-u4': '4. 시각과 시간', '2-2-u5': '5. 표와 그래프', '2-2-u6': '6. 규칙 찾기'
  };

  function inferUnitIdFromItem(it) {
    if (!it || typeof it !== 'object') return null;
    if (it.unitId && /^[1-3]-[12]-u[1-9]$/.test(String(it.unitId).trim())) {
      return String(it.unitId).trim();
    }
    if (it.lessonId) {
      const lm = String(it.lessonId).trim().match(/^([1-3]-[12]-u[1-9])(?:-l\d+)?/i);
      if (lm) return lm[1].toLowerCase();
    }
    const candidates = [it.templateId, it.fp, it.uid];
    for (let i = 0; i < candidates.length; i++) {
      const raw = candidates[i] ? String(candidates[i]).trim() : '';
      if (!raw) continue;
      const direct = raw.match(/([1-3]-[12]-u[1-9])/i);
      if (direct) return direct[1].toLowerCase();
      const full = raw.match(/^u([1-3])([12])_([1-9])_/i);
      if (full) return full[1] + '-' + full[2] + '-u' + full[3];
      const legacy22 = raw.match(/^u([1-6])_/i);
      if (legacy22) return '2-2-u' + legacy22[1];
    }
    return null;
  }

  function resolveUnitTitle(unitId) {
    if (!unitId) return '';
    const uid = String(unitId).trim();
    if (MathBank.curriculum && typeof MathBank.curriculum.getUnit === 'function') {
      const u = MathBank.curriculum.getUnit(uid);
      if (u && (u.shortTitle || u.title)) return u.shortTitle || u.title;
    }
    return FALLBACK_UNIT_TITLES[uid] || uid;
  }

  function resolveCalcTopicTitle(topicId, isPrinciple) {
    if (!topicId) return '';
    const tid = String(topicId).trim();
    if (isPrinciple && MathBank.principleDrill && typeof MathBank.principleDrill.getTopic === 'function') {
      const pt = MathBank.principleDrill.getTopic(tid);
      if (pt && (pt.label || pt.shortLabel)) return pt.label || pt.shortLabel;
    }
    if (MathBank.drillBank && typeof MathBank.drillBank.getTopic === 'function') {
      const dt = MathBank.drillBank.getTopic(tid);
      if (dt && dt.id === tid && (dt.label || dt.shortLabel)) return dt.label || dt.shortLabel;
    }
    return tid === 'calc_unknown' || tid === 'calc_misc' ? '' : tid;
  }

  function isGenericWorldTitle(title) {
    const t = String(title || '').trim();
    if (!t) return true;
    if (t.indexOf('산 던전') !== -1) return true;
    if (/^수학월드(?:\s*\d학년)?\s*(?:단원\s*퀴즈|단원\s*풀이|연산)?$/.test(t)) return true;
    return false;
  }

  function buildSessionTitle(source, items, explicitTitle, evGrade) {
    const g = Number(evGrade || 1);
    const list = Array.isArray(items) ? items : [];
    const unitTitles = [];
    const unitSeen = {};
    const calcTitles = [];
    const calcSeen = {};

    list.forEach(function (it) {
      if (!it) return;
      if (it.kind === 'unit' || it.unitId) {
        const uid = inferUnitIdFromItem(it);
        const lbl = resolveUnitTitle(uid);
        if (lbl && !unitSeen[lbl]) {
          unitSeen[lbl] = true;
          unitTitles.push(lbl);
        }
      } else {
        const lbl = resolveCalcTopicTitle(it.drillTopicId, it.kind === 'principle' || !!it.isPrincipleDrill);
        if (lbl && !calcSeen[lbl]) {
          calcSeen[lbl] = true;
          calcTitles.push(lbl);
        }
      }
    });

    const preferDerived = String(source || '').indexOf('math_world') === 0 || isGenericWorldTitle(explicitTitle);
    if (!preferDerived && explicitTitle && String(explicitTitle).trim()) {
      return String(explicitTitle).trim();
    }

    if (unitTitles.length === 1) return unitTitles[0];
    if (unitTitles.length === 2) return unitTitles[0] + ' · ' + unitTitles[1];
    if (unitTitles.length > 2) return unitTitles[0] + ' 외 ' + (unitTitles.length - 1) + '단원';

    if (calcTitles.length === 1) return calcTitles[0];
    if (calcTitles.length >= 2) return calcTitles[0] + ' 외 ' + (calcTitles.length - 1) + '유형';

    if (explicitTitle && !isGenericWorldTitle(explicitTitle)) return String(explicitTitle).trim();
    return source === 'math_world_unit' ? (g + '학년 단원 풀이') : (g + '학년 연산 풀이');
  }

  function reportExternalResult(payload) {
    if (!payload || !Array.isArray(payload.items) || !payload.items.length) {
      return Promise.resolve({ ok: false, reason: 'empty_items' });
    }
    const familyId = resolveFamilyId(payload.familyId);
    const source = String(payload.source || 'math_world_calc');
    const sessionId = String(payload.sessionId || ('EXT-' + Date.now()));
    const playedAt = payload.playedAt || new Date().toISOString();
    const evGrade = Number(payload.grade || 1);
    const evId = String(payload.id || ('ev_' + source + '_' + sessionId));

    const normalizedItems = payload.items.map(function (it) {
      const kind = it.kind === 'unit' ? 'unit' : (it.kind === 'principle' || it.isPrincipleDrill ? 'principle' : 'calc');
      const resolvedUnitId = kind === 'unit' ? inferUnitIdFromItem(it) : (it.unitId || null);
      const resolvedLessonId = it.lessonId || (Array.isArray(it.lessonIds) && it.lessonIds[0]) || null;
      const resolvedDrillTopicId = kind !== 'unit' ? (it.drillTopicId || 'calc_unknown') : (it.drillTopicId || null);
      const inferredGrade = resolvedUnitId ? Number(String(resolvedUnitId).split('-')[0]) : null;
      return {
        kind: kind,
        grade: Number(it.grade || inferredGrade || evGrade || 1),
        drillTopicId: resolvedDrillTopicId,
        drillStyle: it.drillStyle || null,
        isPrincipleDrill: !!it.isPrincipleDrill,
        principleStrategy: it.principleStrategy || null,
        unitId: resolvedUnitId,
        lessonId: resolvedLessonId,
        templateId: it.templateId || null,
        level: it.level != null ? Number(it.level) : null,
        misconception: !!it.misconception,
        patternType: it.patternType || '',
        fp: it.fp || '',
        result: it.result === 'wrong' ? 'wrong' : (it.result === 'unsure' ? 'unsure' : 'correct'),
        firstTry: it.firstTry !== false,
        prompt: it.prompt || '',
        answer: it.answer != null ? String(it.answer) : '',
        answerUnit: it.answerUnit || '',
        explanation: it.explanation || '',
        visual: it.visual || null
      };
    });

    const resolvedTitle = buildSessionTitle(source, normalizedItems, payload.title, evGrade);

    const normalized = {
      id: evId,
      familyId: familyId,
      childId: String(payload.childId || 'p1'),
      source: source,
      sessionId: sessionId,
      title: resolvedTitle,
      playedAt: playedAt,
      gradedAt: payload.gradedAt || playedAt,
      grade: evGrade,
      items: normalizedItems
    };

    if (MathBank.state && typeof MathBank.state.ingestExternalSolveEvent === 'function') {
      try { MathBank.state.ingestExternalSolveEvent(normalized); } catch (_) {}
    }

    if (MathBank.cloud && typeof MathBank.cloud.pushSolveEvents === 'function') {
      return Promise.resolve(MathBank.cloud.pushSolveEvents([normalized]))
        .then(function () { return { ok: true, synced: true, id: evId, familyId: familyId }; })
        .catch(function () {
          appendPendingExternalEvent(familyId, normalized);
          return { ok: true, synced: false, queued: true, id: evId, familyId: familyId };
        });
    }

    appendPendingExternalEvent(familyId, normalized);
    return Promise.resolve({ ok: true, synced: false, queued: true, id: evId, familyId: familyId });
  }

  MathBank.interop = {
    getActiveContext: getActiveContext,
    getInteropCatalog: getInteropCatalog,
    getMountainConfig: getMountainConfig,
    getScopeSignature: getScopeSignature,
    requestDrillQuestions: requestDrillQuestions,
    requestUnitQuestions: requestUnitQuestions,
    reportExternalResult: reportExternalResult,
    inferUnitIdFromItem: inferUnitIdFromItem,
    resolveUnitTitle: resolveUnitTitle,
    resolveCalcTopicTitle: resolveCalcTopicTitle,
    buildSessionTitle: buildSessionTitle
  };
})(window);
