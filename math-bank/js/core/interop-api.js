/* =========================================================
   js/core/interop-api.js · 외부 웹앱(math-world 등) 통합 브리지 API
   - 멀티 가족 격리(familyId / childId) + 비로그인 로컬 체험(local_guest) 지원
   - 4번 탭(DB·연동)의 부모 오버라이드(enabled, levelOverride, weight) 반영
   - 단원 문제 visualHTML 사전 렌더링 & 풀이 결과 Firebase/로컬 큐 전송
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

  const FAMILY_ID_KEY = 'mathbank_hub_family_id';
  const ACTIVE_CHILD_KEY = 'mathbank_hub_active_child';
  const CACHE_PREFIX = 'mathbank_hub_cache_v1_';
  const QUEUE_PREFIX = 'mathbank_hub_pending_queue_';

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
      if (global.localStorage) {
        global.localStorage.setItem(key, JSON.stringify(value));
      }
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

  function readFamilyCache(familyId) {
    return safeReadJSON(CACHE_PREFIX + familyId, {});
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
        return {
          id: c.id,
          name: c.name,
          grade: Number(c.grade || 1),
          avatar: c.avatar || '🙂'
        };
      })
    });
  }

  function loadParentOverrides(familyId) {
    const fid = resolveFamilyId(familyId);
    if (MathBank.cloud && typeof MathBank.cloud.loadInteropOverrides === 'function') {
      return Promise.resolve(MathBank.cloud.loadInteropOverrides(fid)).then(function (cfg) {
        return normalizeOverrides(cfg);
      }).catch(function () {
        return normalizeOverrides(readFamilyCache(fid).interopConfig);
      });
    }
    if (MathBank.state && typeof MathBank.state.getInteropConfig === 'function') {
      return Promise.resolve(normalizeOverrides(MathBank.state.getInteropConfig()));
    }
    return Promise.resolve(normalizeOverrides(readFamilyCache(fid).interopConfig));
  }

  function normalizeOverrides(raw) {
    const src = (raw && typeof raw === 'object') ? raw : {};
    return {
      units: (src.units && typeof src.units === 'object') ? src.units : {},
      templates: (src.templates && typeof src.templates === 'object') ? src.templates : {}
    };
  }

  function getActiveWrongNotes(familyId, childId) {
    if (!childId) return [];
    let notes = [];
    if (MathBank.state && typeof MathBank.state.getWrongNotesForChild === 'function') {
      notes = MathBank.state.getWrongNotesForChild(childId) || [];
    } else {
      const cache = readFamilyCache(familyId);
      const map = cache.wrongNotesByChild || {};
      notes = Array.isArray(map[childId]) ? map[childId] : (Array.isArray(cache.wrongNotes) ? cache.wrongNotes : []);
    }
    return notes.filter(function (w) {
      return w && w.status !== 'mastered';
    });
  }

  function renderVisualSafe(visual) {
    if (!visual || !MathBank.visuals || typeof MathBank.visuals.render !== 'function') return '';
    try {
      return MathBank.visuals.render(visual) || '';
    } catch (_) {
      return '';
    }
  }

  function requestDrillQuestions(opts) {
    opts = opts || {};
    if (!MathBank.drillBank || typeof MathBank.drillBank.buildRound !== 'function') {
      return Promise.reject(new Error('MathBank.drillBank.buildRound가 로드되지 않았습니다.'));
    }
    const seed = opts.seed || (MathBank.prng ? MathBank.prng.makeCode('EXTDR') : ('EXTDR-' + Date.now()));
    const round = MathBank.drillBank.buildRound({
      seed: seed,
      topicIds: opts.topicIds || ['g1-add-1d-nc'],
      count: Number(opts.count || 15),
      styleMode: opts.styleMode || 'mix'
    });
    return Promise.resolve({
      schemaVersion: '1.0',
      familyId: resolveFamilyId(opts.familyId),
      childId: opts.childId || 'p1',
      seed: seed,
      grade: Number(opts.grade || 1),
      questions: (round && round.questions) || []
    });
  }

  function getInteropCatalog(grade, familyId) {
    const g = Number(grade || 1);
    const fid = resolveFamilyId(familyId);
    const ensure = (MathBank.gradeLoader && typeof MathBank.gradeLoader.ensureGrade === 'function')
      ? MathBank.gradeLoader.ensureGrade(g)
      : Promise.resolve();

    return Promise.all([ensure, loadParentOverrides(fid)]).then(function (pair) {
      const overrides = pair[1];
      const units = MathBank.curriculum ? MathBank.curriculum.getUnitsByGrade(g) : [];
      const resultUnits = units.map(function (u) {
        const uOv = overrides.units[u.id] || {};
        const unitEnabled = uOv.enabled !== false;
        const tpls = MathBank.engine ? MathBank.engine.getTemplates({ unitIds: [u.id] }) : [];
        const tplList = tpls.map(function (t) {
          const tOv = overrides.templates[t.id] || {};
          const effLevel = Number(tOv.levelOverride || t.level || 1);
          return {
            id: t.id,
            unitId: u.id,
            lessonId: t.lessonId || (t.lessonIds && t.lessonIds[0]) || '',
            baseLevel: Number(t.level || 1),
            effectiveLevel: effLevel,
            variant: !!t.variant,
            misconception: !!t.misconception,
            patternType: t.patternType || '',
            enabled: unitEnabled && tOv.enabled !== false,
            weight: Number(tOv.weight || 1)
          };
        });
        return {
          id: u.id,
          grade: u.grade,
          semester: u.semester,
          title: u.title,
          shortTitle: u.shortTitle,
          ready: !!u.ready,
          enabled: unitEnabled,
          weight: Number(uOv.weight || 1),
          templateCount: tplList.length,
          enabledTemplateCount: tplList.filter(function (x) { return x.enabled; }).length,
          templates: tplList
        };
      });
      return {
        grade: g,
        familyId: fid,
        units: resultUnits
      };
    });
  }

  function requestUnitQuestions(opts) {
    opts = opts || {};
    const grade = Number(opts.grade || 1);
    const familyId = resolveFamilyId(opts.familyId);
    const childId = opts.childId || 'p1';
    const count = Math.max(1, Math.min(30, Number(opts.count || 10)));
    const applyOv = opts.applyParentOverrides !== false;
    const inputTypes = Array.isArray(opts.inputTypes) && opts.inputTypes.length ? opts.inputTypes : ['all'];
    const wantAllInput = inputTypes.indexOf('all') !== -1;
    const levels = Array.isArray(opts.levels) && opts.levels.length ? opts.levels.map(Number) : [1, 2, 3, 4];
    const seed = opts.seed || (MathBank.prng ? MathBank.prng.makeCode('MWU') : ('MWU-' + Date.now()));
    const rng = MathBank.prng.create(seed);

    const ensure = (MathBank.gradeLoader && typeof MathBank.gradeLoader.ensureGrade === 'function')
      ? MathBank.gradeLoader.ensureGrade(grade)
      : Promise.resolve();

    return Promise.all([ensure, applyOv ? loadParentOverrides(familyId) : Promise.resolve({ units: {}, templates: {} })])
      .then(function (pair) {
        const overrides = pair[1];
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
          sourceMode: opts.sourceMode || 'all'
        });

        const eligible = rawPool.filter(function (tpl) {
          const tOv = applyOv ? (overrides.templates[tpl.id] || {}) : {};
          if (tOv.enabled === false) return false;
          const effLvl = Number(tOv.levelOverride || tpl.level || 1);
          return levels.indexOf(effLvl) !== -1;
        });

        if (!eligible.length) {
          return { schemaVersion: '1.0', familyId: familyId, childId: childId, seed: seed, grade: grade, questions: [] };
        }

        // 가중치 반영 후보 리스트 구성
        const weightedPool = [];
        eligible.forEach(function (tpl) {
          const tOv = applyOv ? (overrides.templates[tpl.id] || {}) : {};
          const w = Math.max(1, Math.min(3, Math.round(Number(tOv.weight || 1))));
          for (let i = 0; i < w; i++) weightedPool.push(tpl);
        });

        const usedFps = {};
        const out = [];

        function tryBuildFromTemplate(tpl, isWrongPrio) {
          const tOv = applyOv ? (overrides.templates[tpl.id] || {}) : {};
          const effLevel = Number(tOv.levelOverride || tpl.level || 1);
          const q = MathBank.engine.instantiateTemplate(tpl, rng, usedFps, 20, {});
          if (!q) return null;
          const itype = q.inputType || 'choice';
          if (!wantAllInput && inputTypes.indexOf(itype) === -1) return null;
          if (itype === 'choice' && (!Array.isArray(q.choices) || q.choices.length < 2)) return null;

          return {
            uid: (q.unitId || '') + '::' + (q.templateId || tpl.id) + '::' + (q.fp || out.length),
            grade: grade,
            kind: 'unit',
            unitId: q.unitId || tpl.unitId,
            lessonId: q.lessonId || '',
            templateId: q.templateId || tpl.id,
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
            answer: String(q.answer != null ? q.answer : ''),
            answerDisplay: q.answerDisplay != null ? String(q.answerDisplay) : String(q.answer != null ? q.answer : ''),
            answerUnit: q.answerUnit || '',
            visual: q.visual || null,
            visualHTML: renderVisualSafe(q.visual),
            hints: Array.isArray(q.hints) ? q.hints.slice() : [],
            explanation: q.explanation || ''
          };
        }

        // 1) 오답 우선 배정 (옵션 활성화 시)
        const wrongRate = Number(opts.prioritizeWrongRate || 0);
        if (wrongRate > 0 && childId) {
          const wrongTarget = Math.min(count, Math.round(count * wrongRate));
          const wrongNotes = getActiveWrongNotes(familyId, childId);
          const eligibleById = {};
          eligible.forEach(function (t) { eligibleById[t.id] = t; });
          const wrongTpls = rng.shuffle(wrongNotes)
            .map(function (w) { return eligibleById[w.templateId]; })
            .filter(Boolean);

          for (let i = 0; i < wrongTpls.length && out.length < wrongTarget; i++) {
            const built = tryBuildFromTemplate(wrongTpls[i], true);
            if (built) out.push(built);
          }
        }

        // 2) 나머지 일반 추출
        let order = rng.shuffle(weightedPool);
        let cursor = 0;
        let guard = 0;
        while (out.length < count && guard < count * 8) {
          guard++;
          if (cursor >= order.length) {
            order = rng.shuffle(weightedPool);
            cursor = 0;
          }
          const built = tryBuildFromTemplate(order[cursor++], false);
          if (built) out.push(built);
        }

        out.forEach(function (item, idx) { item.num = idx + 1; });

        return {
          schemaVersion: '1.0',
          familyId: familyId,
          childId: childId,
          seed: seed,
          grade: grade,
          questions: out
        };
      });
  }

  function appendPendingExternalEvent(familyId, eventPayload) {
    const qKey = QUEUE_PREFIX + familyId;
    const queue = safeReadJSON(qKey, []);
    queue.push({
      type: 'solve_event',
      queuedAt: new Date().toISOString(),
      payload: eventPayload
    });
    // 큐 과다 누적 방지 (최근 200건 유지)
    if (queue.length > 200) queue.splice(0, queue.length - 200);
    safeWriteJSON(qKey, queue);
  }

  function reportExternalResult(payload) {
    if (!payload || !Array.isArray(payload.items) || !payload.items.length) {
      return Promise.resolve({ ok: false, reason: 'empty_items' });
    }
    const familyId = resolveFamilyId(payload.familyId);
    const normalized = {
      familyId: familyId,
      childId: String(payload.childId || 'p1'),
      source: String(payload.source || 'math_world_calc'),
      sessionId: String(payload.sessionId || ('EXT-' + Date.now())),
      playedAt: payload.playedAt || new Date().toISOString(),
      grade: Number(payload.grade || 1),
      items: payload.items.map(function (it) {
        return {
          kind: it.kind === 'unit' ? 'unit' : 'calc',
          drillTopicId: it.drillTopicId || null,
          drillStyle: it.drillStyle || null,
          unitId: it.unitId || null,
          lessonId: it.lessonId || null,
          templateId: it.templateId || null,
          level: it.level != null ? Number(it.level) : null,
          fp: it.fp || '',
          result: it.result === 'wrong' ? 'wrong' : (it.result === 'unsure' ? 'unsure' : 'correct'),
          firstTry: it.firstTry !== false,
          prompt: it.prompt || '',
          answer: it.answer != null ? String(it.answer) : '',
          visual: it.visual || null
        };
      })
    };

    if (MathBank.state && typeof MathBank.state.ingestExternalSolveEvent === 'function') {
      try { MathBank.state.ingestExternalSolveEvent(normalized); } catch (_) {}
    }

    if (MathBank.cloud && typeof MathBank.cloud.pushSolveEvents === 'function') {
      return Promise.resolve(MathBank.cloud.pushSolveEvents([normalized]))
        .then(function () { return { ok: true, synced: true, familyId: familyId }; })
        .catch(function () {
          appendPendingExternalEvent(familyId, normalized);
          return { ok: true, synced: false, queued: true, familyId: familyId };
        });
    }

    appendPendingExternalEvent(familyId, normalized);
    return Promise.resolve({ ok: true, synced: false, queued: true, familyId: familyId });
  }

  MathBank.interop = {
    getActiveContext: getActiveContext,
    getInteropCatalog: getInteropCatalog,
    requestDrillQuestions: requestDrillQuestions,
    requestUnitQuestions: requestUnitQuestions,
    reportExternalResult: reportExternalResult
  };
})(window);
