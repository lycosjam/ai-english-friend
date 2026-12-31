/* =========================================================
   js/data/state.js · 멀티 가족 로컬 캐시 · 아이 프로필 · 회차 채점 · 오답 상태 머신
   - families/{familyId} 단위 로컬 스토리지 완전 격리
   - 비로그인(local_guest)과 클라우드(Firebase) 간 무중단 전환 및 병합 지원
   - 채점(O/△/✕) 시 오답노트 자동 갱신 + stats-engine용 solveEvent 자동 생성
   - [개선] 기본 학습 프리셋 3종(연산 / 연산+단원 / 단원) 통일 + 연산 최대 24문항 지원
   - [개선] 수학월드 산 던전 설정(mountainConfig)에 Lv.1~4 직접 문항 수(unitLevelCounts) 지원
   - [개선] 오답노트 「1유형 = 1카드」 고정 + 학습지 PDF 고정 회차 번호(sheetNo)
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

  const FAMILY_ID_KEY = 'mathbank_hub_family_id';
  const ACTIVE_CHILD_KEY = 'mathbank_hub_active_child';
  const DEVICE_ID_KEY = 'mathbank_hub_device_id';
  const CACHE_PREFIX = 'mathbank_hub_cache_v1_';
  const QUEUE_PREFIX = 'mathbank_hub_pending_queue_';
  const UI_STATE_KEY = 'mathbank_hub_ui_state_v1';

  const MAX_SHEETS = 200;
  const MAX_EVENTS = 600;
  const MAX_QUEUE = 200;

  const VALID_UNIT_MODES = ['concept', 'review', 'apply', 'unitTest', 'miscTrap'];

  const DEFAULT_RECIPES = [
    { id: 'preset_calc', ico: '🧮', name: '연산', calc: 16, calcStyle: 'mix', unit: 0, unitMode: 'review', levelCounts: { 1: 0, 2: 0, 3: 0, 4: 0 }, includePaperOnly: true, includeConcept: false, wrong: 0, wrongMode: 'variant' },
    { id: 'preset_mix', ico: '⚡', name: '연산+단원', calc: 8, calcStyle: 'mix', unit: 8, unitMode: 'review', levelCounts: { 1: 2, 2: 4, 3: 2, 4: 0 }, includePaperOnly: true, includeConcept: false, wrong: 0, wrongMode: 'variant' },
    { id: 'preset_unit', ico: '📘', name: '단원', calc: 0, calcStyle: 'mix', unit: 8, unitMode: 'review', levelCounts: { 1: 2, 2: 4, 3: 2, 4: 0 }, includePaperOnly: true, includeConcept: false, wrong: 0, wrongMode: 'variant' }
  ];

  function isUntouchedOldDefaultRecipes(list) {
    if (!Array.isArray(list) || list.length !== 5) return false;
    const ids = list.map(function (r) { return r && r.id; });
    if (ids[0] === 'routine' && ids[2] === 'unitReview') return true;
    if (
      ids[0] === 'stage1_concept' &&
      ids[1] === 'stage2_review' &&
      ids[2] === 'stage3_apply' &&
      ids[3] === 'stage4_test' &&
      ids[4] === 'stage5_clinic'
    ) {
      const expectedUnits = [8, 8, 8, 16, 8];
      const untouched = list.every(function (r, idx) {
        return Number(r.calc || 0) === 0 && Number(r.unit || 0) === expectedUnits[idx];
      });
      return untouched;
    }
    return false;
  }

  function normalizeSourceKey(src) {
    const s = String(src || '').trim();
    if (s === 'math_bank_inapp') return 'math_bank_inapp';
    if (s.indexOf('math_world') === 0) return 'math_world';
    if (s === 'paper_sheet') return 'paper_sheet';
    return 'paper_sheet';
  }

  function isCalcLikeItem(item) {
    if (!item || typeof item !== 'object') return false;
    if (item.kind === 'calc' || item.kind === 'principle') return true;
    if (item.isPureDrill || item.isPrincipleDrill) return true;
    const rawQ = item.lastQuestion || item.question || item.rawQuestion || null;
    if (rawQ && (rawQ.isPureDrill || rawQ.isPrincipleDrill || rawQ.kind === 'calc' || rawQ.kind === 'principle')) return true;
    if (!item.templateId && !item.unitId && item.drillTopicId) return true;
    return false;
  }

  function shouldRecordInWrongNotes(item, source) {
    const src = normalizeSourceKey(source);
    if ((src === 'math_world' || src === 'math_bank_inapp') && isCalcLikeItem(item)) {
      return false;
    }
    return true;
  }

  function fallbackAllocateLevelCounts(mode, total) {
    if (MathBank.curriculum && typeof MathBank.curriculum.allocateStageLevelCounts === 'function') {
      return MathBank.curriculum.allocateStageLevelCounts(mode, total);
    }
    const t = Math.max(0, Math.min(40, Math.floor(Number(total) || 0)));
    if (t <= 0) return { 1: 0, 2: 0, 3: 0, 4: 0 };
    if (mode === 'concept') return { 1: Math.ceil(t * 0.68), 2: t - Math.ceil(t * 0.68), 3: 0, 4: 0 };
    if (mode === 'apply') return { 1: 0, 2: Math.floor(t * 0.28), 3: t - Math.floor(t * 0.28) - Math.max(1, Math.floor(t * 0.16)), 4: Math.max(1, Math.floor(t * 0.16)) };
    if (mode === 'unitTest') return { 1: Math.max(1, Math.floor(t * 0.16)), 2: Math.floor(t * 0.38), 3: Math.floor(t * 0.30), 4: Math.max(0, t - Math.max(1, Math.floor(t * 0.16)) - Math.floor(t * 0.38) - Math.floor(t * 0.30)) };
    if (mode === 'miscTrap') return { 1: 0, 2: Math.floor(t * 0.18), 3: Math.floor(t * 0.44), 4: t - Math.floor(t * 0.18) - Math.floor(t * 0.44) };
    return { 1: Math.floor(t * 0.15), 2: Math.floor(t * 0.63), 3: t - Math.floor(t * 0.15) - Math.floor(t * 0.63), 4: 0 };
  }

  function normalizeLevelCountsSafe(raw, maxPerLevel) {
    const cap = maxPerLevel != null ? Number(maxPerLevel) : 20;
    if (cap === 20 && MathBank.curriculum && typeof MathBank.curriculum.normalizeLevelCounts === 'function') {
      return MathBank.curriculum.normalizeLevelCounts(raw);
    }
    const src = (raw && typeof raw === 'object') ? raw : {};
    const out = { 1: 0, 2: 0, 3: 0, 4: 0 };
    [1, 2, 3, 4].forEach(function (lvl) {
      const n = Math.floor(Number(src[lvl] != null ? src[lvl] : src[String(lvl)]) || 0);
      out[lvl] = Number.isFinite(n) ? Math.max(0, Math.min(cap, n)) : 0;
    });
    return out;
  }

  function formatLevelCountsSafe(counts) {
    if (MathBank.curriculum && typeof MathBank.curriculum.formatLevelCountsShort === 'function') {
      return MathBank.curriculum.formatLevelCountsShort(counts);
    }
    const tags = { 1: '기', 2: '유', 3: '응', 4: '심' };
    const parts = [];
    [1, 2, 3, 4].forEach(function (lvl) {
      if (counts[lvl] > 0) parts.push(tags[lvl] + counts[lvl]);
    });
    return parts.join('·');
  }

  function normalizeRecipe(rc, idx) {
    rc = rc || {};
    const calc = Math.max(0, Math.min(24, Math.floor(Number(rc.calc || 0))));
    const rawUnit = Math.max(0, Math.min(24, Math.floor(Number(rc.unit || 0))));
    const wrong = Math.max(0, Math.min(12, Math.floor(Number(rc.wrong || 0))));
    const unitMode = VALID_UNIT_MODES.indexOf(rc.unitMode) !== -1 ? rc.unitMode : 'review';
    const hasExplicitLevels = !!(rc.levelCounts && typeof rc.levelCounts === 'object');
    let levelCounts = hasExplicitLevels
      ? normalizeLevelCountsSafe(rc.levelCounts, 20)
      : fallbackAllocateLevelCounts(unitMode, rawUnit);
    let unit = levelCounts[1] + levelCounts[2] + levelCounts[3] + levelCounts[4];
    if (!hasExplicitLevels && unit !== rawUnit) {
      levelCounts = fallbackAllocateLevelCounts(unitMode, rawUnit);
      unit = levelCounts[1] + levelCounts[2] + levelCounts[3] + levelCounts[4];
    }
    if (unit > 24 && MathBank.curriculum && typeof MathBank.curriculum.rescaleLevelCounts === 'function') {
      levelCounts = MathBank.curriculum.rescaleLevelCounts(levelCounts, 24, unitMode);
      unit = levelCounts[1] + levelCounts[2] + levelCounts[3] + levelCounts[4];
    }
    const stageProf = (MathBank.curriculum && typeof MathBank.curriculum.getStageProfile === 'function')
      ? MathBank.curriculum.getStageProfile(unitMode)
      : null;
    const rawMisc = rc.miscRatio != null ? Number(rc.miscRatio) : (stageProf ? stageProf.miscRatio : 0.20);
    const miscRatio = Number.isFinite(rawMisc) ? Math.max(0, Math.min(1, Math.round(rawMisc * 100) / 100)) : 0.20;
    const includeConcept = rc.includeConcept != null ? !!rc.includeConcept : (unitMode === 'concept');
    const includePaperOnly = rc.includePaperOnly !== false;
    const parts = [];
    if (calc > 0) parts.push('연산 ' + calc);
    if (unit > 0) {
      const lvlStr = formatLevelCountsSafe(levelCounts);
      parts.push('단원 ' + unit + (lvlStr ? ' (' + lvlStr + ')' : ''));
    }
    if (wrong > 0) parts.push('오답 ' + wrong);
    return {
      id: String(rc.id || ('rc_' + (idx || 0) + '_' + Date.now().toString(36))),
      ico: String(rc.ico || '🎯'),
      name: String(rc.name || '맞춤 프리셋').trim() || '맞춤 프리셋',
      calc: calc,
      calcStyle: rc.calcStyle === 'horiz' || rc.calcStyle === 'vert' ? rc.calcStyle : 'mix',
      unit: unit,
      unitMode: unitMode,
      levelCounts: levelCounts,
      miscRatio: miscRatio,
      includePaperOnly: includePaperOnly,
      includeConcept: includeConcept,
      wrong: wrong,
      wrongMode: rc.wrongMode === 'exact' ? 'exact' : 'variant',
      desc: parts.length ? parts.join(' · ') : '문항 없음'
    };
  }

  function normalizeMountainLevelCounts(raw, targetUnitCount) {
    if (!raw || typeof raw !== 'object') return null;
    const lc = normalizeLevelCountsSafe(raw, 10);
    let sum = lc[1] + lc[2] + lc[3] + lc[4];
    const cap = targetUnitCount != null ? Math.max(0, Math.min(10, Math.floor(Number(targetUnitCount)))) : Math.min(10, sum);
    if (sum > cap) {
      let over = sum - cap;
      [4, 3, 2, 1].forEach(function (lv) {
        if (over <= 0) return;
        const take = Math.min(over, lc[lv]);
        lc[lv] -= take;
        over -= take;
      });
    } else if (sum < cap && targetUnitCount != null) {
      let need = cap - sum;
      const prefer = [2, 1, 3, 4];
      for (let i = 0; i < prefer.length && need > 0; i++) {
        const lv = prefer[i];
        if (lc[lv] > 0 || sum === 0) {
          const add = (sum === 0 && lv === 2) ? Math.min(need, Math.ceil(need * 0.6)) : need;
          lc[lv] += add;
          need -= add;
        }
      }
      if (need > 0) lc[2] += need;
    }
    return lc;
  }

  function normalizeMountainConfig(raw) {
    const src = (raw && typeof raw === 'object') ? raw : {};
    let calcCount = src.calcCount != null ? Math.max(0, Math.min(10, Math.floor(Number(src.calcCount)))) : 7;
    let unitCount = src.unitCount != null ? Math.max(0, Math.min(10, Math.floor(Number(src.unitCount)))) : 3;
    if (!Number.isFinite(calcCount)) calcCount = 7;
    if (!Number.isFinite(unitCount)) unitCount = 3;
    let unitLevelCounts = null;
    if (src.unitLevelCounts && typeof src.unitLevelCounts === 'object') {
      unitLevelCounts = normalizeMountainLevelCounts(src.unitLevelCounts, unitCount);
    }
    if (calcCount === 0 && unitCount === 0) {
      calcCount = 7;
      unitCount = 3;
      if (unitLevelCounts) {
        unitLevelCounts = normalizeMountainLevelCounts({ 1: 1, 2: 2, 3: 0, 4: 0 }, 3);
      }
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
    if (src.updatedAt) out.updatedAt = String(src.updatedAt);
    return out;
  }

  function normalizeDesertConfig(raw) {
    if (!raw || typeof raw !== 'object') return null;
    return deepClone(raw);
  }

  function normalizeInteropConfig(raw) {
    const src = (raw && typeof raw === 'object') ? raw : {};
    const out = {
      units: (src.units && typeof src.units === 'object') ? src.units : {},
      lessons: (src.lessons && typeof src.lessons === 'object') ? src.lessons : {},
      templates: (src.templates && typeof src.templates === 'object') ? src.templates : {},
      gameByGrade: (src.gameByGrade && typeof src.gameByGrade === 'object') ? src.gameByGrade : {},
      byChild: {}
    };
    if (src.byChild && typeof src.byChild === 'object') {
      Object.keys(src.byChild).forEach(function (cid) {
        const c = src.byChild[cid];
        if (!c || typeof c !== 'object') return;
        const entry = {
          units: (c.units && typeof c.units === 'object') ? c.units : {},
          lessons: (c.lessons && typeof c.lessons === 'object') ? c.lessons : {},
          templates: (c.templates && typeof c.templates === 'object') ? c.templates : {},
          gameByGrade: (c.gameByGrade && typeof c.gameByGrade === 'object') ? c.gameByGrade : {},
          mountain: normalizeMountainConfig(c.mountain)
        };
        if (c.desert && typeof c.desert === 'object') {
          entry.desert = normalizeDesertConfig(c.desert);
        }
        out.byChild[cid] = entry;
      });
    }
    return out;
  }

  /* 기존 랜덤 ID 클라우드 중복 solveEvents 자동 정화 (childId + source + sessionId 기준) */
  function dedupeSolveEvents(arr) {
    const map = {};
    (arr || []).forEach(function (ev) {
      if (!ev || typeof ev !== 'object') return;
      const key = (ev.childId && ev.source && ev.sessionId)
        ? (String(ev.childId) + '::' + String(ev.source) + '::' + String(ev.sessionId))
        : String(ev.id || makeId('ev'));
      const prev = map[key];
      if (!prev) {
        map[key] = ev;
        return;
      }
      const detId = (ev.source && ev.sessionId) ? ('ev_' + ev.source + '_' + ev.sessionId) : '';
      const evScore = (ev.id === detId ? 4 : 0) + (ev.title ? 2 : 0) + ((ev.items && ev.items.length) ? 1 : 0);
      const prevScore = (prev.id === detId ? 4 : 0) + (prev.title ? 2 : 0) + ((prev.items && prev.items.length) ? 1 : 0);
      if (evScore > prevScore) {
        map[key] = ev;
      } else if (evScore === prevScore) {
        const pt = String(prev.gradedAt || prev.playedAt || '');
        const nt = String(ev.gradedAt || ev.playedAt || '');
        if (nt >= pt) map[key] = ev;
      }
    });
    return Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) {
      return String(b.playedAt || b.gradedAt || '').localeCompare(String(a.playedAt || a.gradedAt || ''));
    }).slice(0, MAX_EVENTS);
  }

  /* ---------- 과거 수학월드('산 던전') 기록 단원명·unitId 자동 복원 마이그레이션 ---------- */
  function inferUnitIdSafe(item) {
    if (!item || typeof item !== 'object') return null;
    if (MathBank.interop && typeof MathBank.interop.inferUnitIdFromItem === 'function') {
      return MathBank.interop.inferUnitIdFromItem(item);
    }
    if (item.unitId && /^[1-3]-[12]-u[1-9]$/.test(String(item.unitId).trim())) {
      return String(item.unitId).trim();
    }
    if (item.lessonId) {
      const lm = String(item.lessonId).trim().match(/^([1-3]-[12]-u[1-9])(?:-l\d+)?/i);
      if (lm) return lm[1].toLowerCase();
    }
    const cands = [item.templateId, item.fp, item.uid];
    for (let i = 0; i < cands.length; i++) {
      const raw = cands[i] ? String(cands[i]).trim() : '';
      if (!raw) continue;
      const d = raw.match(/([1-3]-[12]-u[1-9])/i);
      if (d) return d[1].toLowerCase();
      const full = raw.match(/^u([1-3])([12])_([1-9])_/i);
      if (full) return full[1] + '-' + full[2] + '-u' + full[3];
      const leg = raw.match(/^u([1-6])_/i);
      if (leg) return '2-2-u' + leg[1];
    }
    return null;
  }

  function needsTitleRepair(title) {
    const t = String(title || '').trim();
    if (!t) return true;
    if (t.indexOf('산 던전') !== -1) return true;
    if (/^수학월드(?:\s*\d학년)?\s*(?:단원\s*퀴즈|단원\s*풀이|연산)?$/.test(t)) return true;
    return false;
  }

  function buildRepairedEventTitle(ev) {
    if (MathBank.interop && typeof MathBank.interop.buildSessionTitle === 'function') {
      return MathBank.interop.buildSessionTitle(ev.source, ev.items, ev.title, ev.grade);
    }
    const g = Number(ev.grade || 1);
    return ev.source === 'math_world_unit' ? (g + '학년 단원 풀이') : (g + '학년 연산 풀이');
  }

  function migrateMathWorldRecordsInData(targetData) {
    if (!targetData || typeof targetData !== 'object') return { changed: false, repairedEvents: [], repairedNotes: [] };
    let changed = false;
    const repairedEvents = [];
    const repairedNotes = [];

    (targetData.solveEvents || []).forEach(function (ev) {
      if (!ev || typeof ev !== 'object') return;
      const isWorld = String(ev.source || '').indexOf('math_world') === 0;
      if (!isWorld) return;

      let evChanged = false;
      (ev.items || []).forEach(function (it) {
        if (!it || typeof it !== 'object') return;
        const isUnitLike = it.kind === 'unit' || (ev.source === 'math_world_unit' && !it.drillTopicId);
        if (isUnitLike) {
          if (it.kind !== 'unit') { it.kind = 'unit'; evChanged = true; }
          if (!it.unitId || it.unitId === 'unit_unknown') {
            const inferred = inferUnitIdSafe(it);
            if (inferred) {
              it.unitId = inferred;
              const gFromUid = Number(inferred.split('-')[0]);
              if (gFromUid && !it.grade) it.grade = gFromUid;
              evChanged = true;
            }
          }
          if (it.lessonId === undefined) it.lessonId = null;
          if (it.drillTopicId === undefined) it.drillTopicId = null;
        } else {
          if (!it.drillTopicId && it.topicId) {
            it.drillTopicId = String(it.topicId);
            evChanged = true;
          }
          if (it.unitId === undefined) it.unitId = null;
          if (it.lessonId === undefined) it.lessonId = null;
        }
      });

      if (evChanged || needsTitleRepair(ev.title)) {
        const nextTitle = buildRepairedEventTitle(ev);
        if (nextTitle && nextTitle !== ev.title) {
          ev.title = nextTitle;
          evChanged = true;
        }
      }

      if (evChanged) {
        changed = true;
        repairedEvents.push(ev);
      }
    });

    (targetData.wrongNotes || []).forEach(function (w) {
      if (!w || typeof w !== 'object') return;
      if (w.kind === 'unit' && (!w.unitId || w.unitId === 'unit_unknown')) {
        const inferred = inferUnitIdSafe(w) || (w.lastQuestion ? inferUnitIdSafe(w.lastQuestion) : null);
        if (inferred) {
          w.unitId = inferred;
          changed = true;
          repairedNotes.push(w);
        }
      }
    });

    return { changed: changed, repairedEvents: repairedEvents, repairedNotes: repairedNotes };
  }

  /* ---------- 학습지 PDF 메타데이터(구성·고정 번호·생성일 고정 정렬) ---------- */
  function computeSheetComposition(rounds) {
    let totalCount = 0;
    let calcCount = 0;
    let principleCount = 0;
    let unitCount = 0;
    let wrongReviewCount = 0;
    const unitSet = {};
    let isWrongReview = false;

    (Array.isArray(rounds) ? rounds : []).forEach(function (r) {
      if (!r) return;
      if (r.isWrongReview) isWrongReview = true;
      (r.unitIds || []).forEach(function (uid) {
        if (uid) unitSet[uid] = true;
      });
      ((r && r.questions) || []).forEach(function (q) {
        if (!q) return;
        totalCount++;
        if (q.unitId) unitSet[q.unitId] = true;
        if (q._reviewTag || q.isReviewVariant || r.isWrongReview) {
          wrongReviewCount++;
        } else if (q.isPrincipleDrill || q.kind === 'principle') {
          principleCount++;
        } else if (q.isPureDrill || q.kind === 'calc' || (!q.unitId && !q.templateId && q.drillTopicId)) {
          calcCount++;
        } else {
          unitCount++;
        }
      });
    });

    return {
      totalCount: totalCount,
      calcCount: calcCount,
      principleCount: principleCount,
      unitCount: unitCount,
      wrongReviewCount: wrongReviewCount,
      unitIds: Object.keys(unitSet),
      isWrongReview: isWrongReview
    };
  }

  function ensureSheetNumbersAndSort(targetData) {
    if (!targetData || !Array.isArray(targetData.sheets)) return false;
    let changed = false;
    const byChild = {};

    targetData.sheets.forEach(function (s) {
      if (!s || typeof s !== 'object') return;
      const cid = String(s.childId || 'p1');
      if (!byChild[cid]) byChild[cid] = [];
      byChild[cid].push(s);

      if (s.calcCount == null || s.unitCount == null || s.wrongReviewCount == null || !Array.isArray(s.unitIds)) {
        const comp = computeSheetComposition(s.rounds);
        s.calcCount = comp.calcCount;
        s.principleCount = comp.principleCount;
        s.unitCount = comp.unitCount;
        s.wrongReviewCount = comp.wrongReviewCount;
        if (!Array.isArray(s.unitIds) || !s.unitIds.length) s.unitIds = comp.unitIds;
        if (s.isWrongReview == null) s.isWrongReview = comp.isWrongReview;
        if (!s.totalCount) s.totalCount = comp.totalCount;
        changed = true;
      }
      if (s.memo == null) s.memo = '';
    });

    Object.keys(byChild).forEach(function (cid) {
      const arr = byChild[cid].slice().sort(function (a, b) {
        const c = String(a.createdAt || '').localeCompare(String(b.createdAt || ''));
        if (c !== 0) return c;
        return String(a.id || '').localeCompare(String(b.id || ''));
      });
      let maxNo = 0;
      arr.forEach(function (s) {
        if (Number(s.sheetNo) > maxNo) maxNo = Number(s.sheetNo);
      });
      const hasMissing = arr.some(function (s) { return !(Number(s.sheetNo) > 0); });
      if (hasMissing) {
        if (maxNo === 0) {
          arr.forEach(function (s, idx) {
            s.sheetNo = idx + 1;
            changed = true;
          });
        } else {
          arr.forEach(function (s) {
            if (!(Number(s.sheetNo) > 0)) {
              maxNo += 1;
              s.sheetNo = maxNo;
              changed = true;
            }
          });
        }
      }
    });

    targetData.sheets.sort(function (a, b) {
      const cmp = String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
      if (cmp !== 0) return cmp;
      return Number(b.sheetNo || 0) - Number(a.sheetNo || 0);
    });

    return changed;
  }

  let activeFamilyId = 'local_guest';
  let activeChildId = 'p1';
  let data = null;
  const listeners = [];

  function nowISO() {
    return new Date().toISOString();
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function makeId(prefix) {
    return prefix + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }

  function detectDeviceKind() {
    try {
      if (typeof window === 'undefined') return 'phone';
      const w = Math.min(window.innerWidth || 400, window.screen ? window.screen.width : 400);
      if (w < 640) return 'phone';
      if (w < 1024) return 'tablet';
      return 'pc';
    } catch (_) {
      return 'phone';
    }
  }

  function getOrCreateDeviceId() {
    try {
      let id = global.localStorage && global.localStorage.getItem(DEVICE_ID_KEY);
      if (!id) {
        id = 'dev_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
        if (global.localStorage) global.localStorage.setItem(DEVICE_ID_KEY, id);
      }
      return id;
    } catch (_) {
      return 'dev_local';
    }
  }

  function createDefaultCache() {
    const devKind = detectDeviceKind();
    return {
      schemaVersion: 2,
      familyName: '우리 가족',
      children: [
        { id: 'p1', name: '아이 1', grade: 2, avatar: '🦁', presets: [], archived: false, updatedAt: nowISO() },
        { id: 'p2', name: '아이 2', grade: 1, avatar: '🐻', presets: [], archived: false, updatedAt: nowISO() }
      ],
      device: {
        id: getOrCreateDeviceId(),
        alias: devKind === 'phone' ? '내 스마트폰' : (devKind === 'tablet' ? '태블릿' : 'PC'),
        kind: devKind,
        defaultTab: 'builder',
        printMarginMm: 0,
        updatedAt: nowISO()
      },
      recipes: DEFAULT_RECIPES.map(normalizeRecipe),
      sheets: [],
      wrongNotes: [],
      solveEvents: [],
      interopConfig: normalizeInteropConfig(null),
      updatedAt: nowISO()
    };
  }

  function storageGet(key) {
    try {
      return global.localStorage ? global.localStorage.getItem(key) : null;
    } catch (_) {
      return null;
    }
  }

  function storageSet(key, val) {
    try {
      if (global.localStorage) global.localStorage.setItem(key, val);
    } catch (_) {}
  }

  function emitChange(reason) {
    listeners.forEach(function (cb) {
      try { cb({ reason: reason || 'update', familyId: activeFamilyId, childId: activeChildId }); } catch (_) {}
    });
  }

  function persistLocal() {
    if (!data) return;
    data.updatedAt = nowISO();
    storageSet(CACHE_PREFIX + activeFamilyId, JSON.stringify(data));
  }

  /* ---------- 오답 노트 「1유형 = 1카드」 키 & 회차 단위 결정론적 상태 머신 ---------- */
  function hashWrongNoteFallback(str) {
    let h1 = 0x811c9dc5;
    let h2 = 0x01000193;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      h1 ^= c;
      h1 = Math.imul(h1, 0x01000193) >>> 0;
      h2 ^= (c + i);
      h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
    }
    return h1.toString(36) + '_' + h2.toString(36);
  }

  function makeWrongNoteKey(item) {
    if (!item) return 'raw_unknown';
    const rawQ = item.lastQuestion || item.question || item.rawQuestion || null;
    const tplId = item.templateId || (rawQ && rawQ.templateId) || '';
    if (tplId) return 'tpl_' + String(tplId).trim();

    const drillId = item.drillTopicId || (rawQ && rawQ.drillTopicId) || '';
    if (drillId) {
      if (item.isPrincipleDrill || item.kind === 'principle' || (rawQ && rawQ.isPrincipleDrill)) {
        const strat = item.principleStrategy || (rawQ && rawQ.principleStrategy) || 'std';
        return 'pdr_' + String(drillId).trim() + '_' + String(strat).trim();
      }
      return 'dr_' + String(drillId).trim();
    }

    const fp = String(item.fp || (rawQ && rawQ.fp) || '').trim();
    if (fp && fp.indexOf('q_') !== 0 && fp.indexOf('mw_mtn_') !== 0) {
      return 'fp_' + fp.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64);
    }

    const sig = [
      String(item.grade || (rawQ && rawQ.grade) || ''),
      String(item.unitId || (rawQ && rawQ.unitId) || ''),
      String(item.lessonId || (rawQ && rawQ.lessonId) || ''),
      String(item.level || (rawQ && rawQ.level) || ''),
      String(item.prompt || item.expr || (rawQ && (rawQ.prompt || rawQ.expr)) || '').trim(),
      String(item.answer != null ? item.answer : (rawQ && rawQ.answer != null ? rawQ.answer : '')).trim()
    ].join('|');
    return 'h_' + hashWrongNoteFallback(sig);
  }

  function inferSessionSourceFromData(sid, targetData) {
    const s = String(sid || '').trim();
    if (!s) return null;
    if (targetData && Array.isArray(targetData.sheets)) {
      if (targetData.sheets.some(function (sh) { return sh && sh.id === s; })) {
        return 'paper_sheet';
      }
    }
    if (targetData && Array.isArray(targetData.solveEvents)) {
      const ev = targetData.solveEvents.find(function (e) {
        return e && (e.id === s || e.sessionId === s);
      });
      if (ev && ev.source) return normalizeSourceKey(ev.source);
    }
    if (s.indexOf('WS_') === 0 || s.indexOf('ev_sheet_') === 0) return 'paper_sheet';
    if (s.indexOf('INAPP-') === 0 || s.indexOf('ev_math_bank_inapp_') === 0) return 'math_bank_inapp';
    if (s.indexOf('ev_math_world') === 0 || s.indexOf('MW') === 0 || s.indexOf('EXT-') === 0) return 'math_world';
    return null;
  }

  function ensureNoteHistory(note, targetData) {
    if (note.history && typeof note.history === 'object') {
      Object.keys(note.history).forEach(function (sid) {
        const ent = note.history[sid];
        if (!ent || typeof ent !== 'object') return;
        if (!ent.source) {
          const inferred = inferSessionSourceFromData(sid, targetData) || (note.source ? normalizeSourceKey(note.source) : 'paper_sheet');
          ent.source = inferred;
        } else {
          ent.source = normalizeSourceKey(ent.source);
        }
      });
      return note.history;
    }
    const h = {};
    const baseAt = note.lastWrongAt || note.updatedAt || nowISO();
    const fallbackSrc = note.source ? normalizeSourceKey(note.source) : null;
    if (note.countedSheets && typeof note.countedSheets === 'object' && Object.keys(note.countedSheets).length) {
      Object.keys(note.countedSheets).forEach(function (sid) {
        const oc = note.countedSheets[sid] === 'unsure' ? 'unsure' : 'wrong';
        const src = inferSessionSourceFromData(sid, targetData) || fallbackSrc || 'paper_sheet';
        h[sid] = { outcome: oc, wrongN: oc === 'wrong' ? 1 : 0, unsureN: oc === 'unsure' ? 1 : 0, at: baseAt, source: src };
      });
    } else if (note.wrongCount > 0 || note.unsureCount > 0) {
      const sid = note.lastSheetId || 'legacy_init';
      const oc = note.wrongCount > 0 ? 'wrong' : 'unsure';
      const src = inferSessionSourceFromData(sid, targetData) || fallbackSrc || 'paper_sheet';
      h[sid] = { outcome: oc, wrongN: Number(note.wrongCount || 0), unsureN: Number(note.unsureCount || 0), at: baseAt, source: src };
    }
    note.history = h;
    return h;
  }

  function recomputeWrongNoteFromHistory(note, targetData) {
    const h = ensureNoteHistory(note, targetData);
    const entries = Object.keys(h).map(function (sid) {
      return Object.assign({ sid: sid }, h[sid]);
    }).sort(function (a, b) {
      return String(a.at || '').localeCompare(String(b.at || ''));
    });

    let wrongTotal = 0;
    let unsureTotal = 0;
    let passCount = 0;
    let consecutivePass = 0;
    let hasSeenBad = false;
    let lastBadOutcome = null;
    let lastWrongAt = note.lastWrongAt || '';
    let lastPassAt = '';
    let lastBadSource = null;
    const sourceCounts = { paper_sheet: 0, math_bank_inapp: 0, math_world: 0 };

    entries.forEach(function (e) {
      const wn = Number(e.wrongN || (e.outcome === 'wrong' ? 1 : 0));
      const un = Number(e.unsureN || (e.outcome === 'unsure' ? 1 : 0));
      const src = normalizeSourceKey(e.source || note.source || 'paper_sheet');

      if (e.outcome === 'wrong' || wn > 0) {
        const addW = Math.max(1, wn);
        const addU = Math.max(0, un);
        wrongTotal += addW;
        unsureTotal += addU;
        hasSeenBad = true;
        lastBadOutcome = 'wrong';
        lastBadSource = src;
        sourceCounts[src] = (sourceCounts[src] || 0) + addW + addU;
        consecutivePass = 0;
        lastWrongAt = e.at || lastWrongAt;
      } else if (e.outcome === 'unsure' || un > 0) {
        const addU2 = Math.max(1, un);
        unsureTotal += addU2;
        hasSeenBad = true;
        lastBadOutcome = 'unsure';
        lastBadSource = src;
        sourceCounts[src] = (sourceCounts[src] || 0) + addU2;
        consecutivePass = 0;
        lastWrongAt = e.at || lastWrongAt;
      } else if (e.outcome === 'correct' && hasSeenBad) {
        passCount++;
        consecutivePass++;
        lastPassAt = e.at || lastPassAt;
      }
    });

    note.wrongCount = wrongTotal;
    note.unsureCount = unsureTotal;
    note.passCount = passCount;
    note.consecutivePass = consecutivePass;
    note.sourceCounts = sourceCounts;
    note.sources = ['paper_sheet', 'math_bank_inapp', 'math_world'].filter(function (s) {
      return Number(sourceCounts[s] || 0) > 0;
    });
    note.source = lastBadSource || note.sources[0] || normalizeSourceKey(note.source || 'paper_sheet');
    if (lastWrongAt) note.lastWrongAt = lastWrongAt;

    if (wrongTotal === 0 && unsureTotal === 0) {
      return 'remove';
    }

    if (note.manualStatus === 'mastered') {
      note.status = 'mastered';
    } else if (consecutivePass >= 2) {
      note.status = 'mastered';
      note.masteredAt = lastPassAt || note.masteredAt || nowISO();
    } else if (consecutivePass === 1) {
      note.status = 'reviewing';
    } else {
      note.status = lastBadOutcome === 'unsure' ? 'unsure' : 'wrong';
    }
    return 'keep';
  }

  function mergeHistoryMaps(baseHist, addHist) {
    const out = Object.assign({}, baseHist || {});
    Object.keys(addHist || {}).forEach(function (sid) {
      const inc = addHist[sid];
      if (!inc || typeof inc !== 'object') return;
      const cur = out[sid];
      if (!cur) {
        out[sid] = Object.assign({}, inc);
      } else {
        const wn = Number(cur.wrongN || 0) + Number(inc.wrongN || 0);
        const un = Number(cur.unsureN || 0) + Number(inc.unsureN || 0);
        const oc = wn > 0 ? 'wrong' : (un > 0 ? 'unsure' : 'correct');
        const at = String(inc.at || '') >= String(cur.at || '') ? (inc.at || cur.at) : cur.at;
        out[sid] = {
          outcome: oc,
          wrongN: wn,
          unsureN: un,
          at: at,
          source: normalizeSourceKey(inc.source || cur.source || 'paper_sheet'),
          sheetNo: inc.sheetNo || cur.sheetNo || null,
          sheetTitle: inc.sheetTitle || cur.sheetTitle || ''
        };
      }
    });
    return out;
  }

  /* 기존 오답노트 정규화: 1유형 1카드 중복 병합 + 출처 보강 + 수학월드/인앱 연산 오답 제거 */
  function normalizeAndMigrateWrongNotes(targetData) {
    if (!targetData || !Array.isArray(targetData.wrongNotes)) {
      return { changed: false, updatedNotes: [], deletedIds: [] };
    }
    let changed = false;
    const mergedMap = {};
    const deletedSet = {};
    const updatedMap = {};

    targetData.wrongNotes.forEach(function (raw) {
      if (!raw || typeof raw !== 'object') return;
      const note = Object.assign({}, raw);
      const cid = String(note.childId || 'p1');
      const canonKey = makeWrongNoteKey(note);
      const canonId = cid + '__' + canonKey;
      const origId = String(note.id || '');
      const isCalc = isCalcLikeItem(note);

      const h = ensureNoteHistory(note, targetData);

      if (isCalc) {
        Object.keys(h).forEach(function (sid) {
          const src = normalizeSourceKey(h[sid] && h[sid].source);
          if (src === 'math_world' || src === 'math_bank_inapp') {
            delete h[sid];
            changed = true;
          }
        });
      }

      if (origId && origId !== canonId) {
        deletedSet[origId] = cid;
        changed = true;
      }

      if (!mergedMap[canonId]) {
        note.id = canonId;
        note.key = canonKey;
        note.history = h;
        if (!note.unitId && !isCalc) {
          const inf = inferUnitIdSafe(note) || (note.lastQuestion ? inferUnitIdSafe(note.lastQuestion) : null);
          if (inf) {
            note.unitId = inf;
            changed = true;
          }
        }
        mergedMap[canonId] = note;
        if (origId !== canonId) updatedMap[canonId] = true;
      } else {
        const dst = mergedMap[canonId];
        dst.history = mergeHistoryMaps(dst.history, h);
        const dstTime = String(dst.lastWrongAt || dst.updatedAt || '');
        const srcTime = String(note.lastWrongAt || note.updatedAt || '');
        if (srcTime > dstTime) {
          if (note.prompt) dst.prompt = note.prompt;
          if (note.answer != null && note.answer !== '') dst.answer = String(note.answer);
          if (note.lastQuestion) dst.lastQuestion = note.lastQuestion;
          if (note.lastSheetId) dst.lastSheetId = note.lastSheetId;
          dst.lastWrongAt = note.lastWrongAt || dst.lastWrongAt;
          dst.updatedAt = note.updatedAt || dst.updatedAt;
        }
        if (!dst.unitId && note.unitId) dst.unitId = note.unitId;
        if (!dst.lessonId && note.lessonId) dst.lessonId = note.lessonId;
        if (!dst.lastQuestion && note.lastQuestion) dst.lastQuestion = note.lastQuestion;
        if (!dst.explanation && note.explanation) dst.explanation = note.explanation;
        if (dst.manualStatus === 'mastered' && note.manualStatus !== 'mastered') {
          delete dst.manualStatus;
        }
        changed = true;
        updatedMap[canonId] = true;
      }
    });

    const nextNotes = [];
    Object.keys(mergedMap).forEach(function (nid) {
      const n = mergedMap[nid];
      const prevSrc = n.source;
      const prevSourcesLen = Array.isArray(n.sources) ? n.sources.length : -1;
      const prevWC = n.wrongCount;
      const prevUC = n.unsureCount;
      const action = recomputeWrongNoteFromHistory(n, targetData);
      if (action === 'remove') {
        deletedSet[nid] = n.childId || 'p1';
        changed = true;
        return;
      }
      if (prevSrc !== n.source || prevSourcesLen !== n.sources.length || prevWC !== n.wrongCount || prevUC !== n.unsureCount) {
        changed = true;
        updatedMap[nid] = true;
      }
      nextNotes.push(n);
    });

    nextNotes.sort(function (a, b) {
      return String(b.lastWrongAt || b.updatedAt || '').localeCompare(String(a.lastWrongAt || a.updatedAt || ''));
    });

    targetData.wrongNotes = nextNotes;

    const updatedNotes = nextNotes.filter(function (n) { return !!updatedMap[n.id]; });
    const deletedIds = Object.keys(deletedSet).filter(function (did) {
      return !nextNotes.some(function (n) { return n.id === did; });
    }).map(function (did) {
      return { id: did, childId: deletedSet[did] };
    });

    return { changed: changed, updatedNotes: updatedNotes, deletedIds: deletedIds };
  }

  function loadFamilyCache(familyId) {
    activeFamilyId = String(familyId || 'local_guest');
    storageSet(FAMILY_ID_KEY, activeFamilyId);

    const raw = storageGet(CACHE_PREFIX + activeFamilyId);
    const base = createDefaultCache();
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        data = Object.assign(base, parsed || {});
        if (!Array.isArray(data.children) || !data.children.length) data.children = base.children;
        data.device = Object.assign(base.device, data.device || {});
        data.device.id = getOrCreateDeviceId();
        if (!Array.isArray(data.recipes) || !data.recipes.length || isUntouchedOldDefaultRecipes(data.recipes)) {
          data.recipes = DEFAULT_RECIPES.map(normalizeRecipe);
        } else {
          data.recipes = data.recipes.map(normalizeRecipe);
        }
        if (!Array.isArray(data.sheets)) data.sheets = [];
        if (!Array.isArray(data.wrongNotes)) data.wrongNotes = [];
        data.solveEvents = dedupeSolveEvents(Array.isArray(data.solveEvents) ? data.solveEvents : []);
        data.interopConfig = normalizeInteropConfig(data.interopConfig);
        const mig = migrateMathWorldRecordsInData(data);
        const sheetChg = ensureSheetNumbersAndSort(data);
        const wnMig = normalizeAndMigrateWrongNotes(data);
        if (mig.changed || sheetChg || wnMig.changed) {
          persistLocal();
        }
      } catch (_) {
        data = base;
      }
    } else {
      data = base;
    }

    const storedChild = storageGet(ACTIVE_CHILD_KEY);
    const activeList = data.children.filter(function (c) { return !c.archived; });
    const found = activeList.find(function (c) { return c.id === storedChild; });
    activeChildId = found ? found.id : ((activeList[0] && activeList[0].id) || 'p1');
    storageSet(ACTIVE_CHILD_KEY, activeChildId);
    return data;
  }

  function ensureLoaded() {
    if (!data) {
      const savedFid = storageGet(FAMILY_ID_KEY) || 'local_guest';
      loadFamilyCache(savedFid);
    }
    return data;
  }

  function reloadFromLocal(reason) {
    const savedFid = storageGet(FAMILY_ID_KEY) || activeFamilyId || 'local_guest';
    loadFamilyCache(savedFid);
    if (reason) emitChange(reason);
    return data;
  }

  if (typeof global.addEventListener === 'function') {
    global.addEventListener('storage', function (e) {
      if (!e || !e.key) return;
      if (e.key === FAMILY_ID_KEY || e.key === (CACHE_PREFIX + activeFamilyId) || e.key.indexOf(CACHE_PREFIX) === 0) {
        reloadFromLocal('storage_sync');
      }
    });
  }

  /* ---------- 오프라인 대기열 ---------- */
  function readPendingQueue(familyId) {
    const fid = familyId || activeFamilyId;
    try {
      const raw = storageGet(QUEUE_PREFIX + fid);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function writePendingQueue(arr, familyId) {
    const fid = familyId || activeFamilyId;
    const trimmed = Array.isArray(arr) ? arr.slice(-MAX_QUEUE) : [];
    storageSet(QUEUE_PREFIX + fid, JSON.stringify(trimmed));
  }

  function enqueueCloudOp(type, payload) {
    const q = readPendingQueue(activeFamilyId);
    q.push({ type: type, queuedAt: nowISO(), payload: payload });
    writePendingQueue(q, activeFamilyId);
  }

  function notifyCloud(methodName, arg, queueType) {
    if (activeFamilyId === 'local_guest') return;
    if (MathBank.cloud && typeof MathBank.cloud[methodName] === 'function' && MathBank.cloud.getUid && MathBank.cloud.getUid()) {
      Promise.resolve(MathBank.cloud[methodName](arg)).catch(function () {
        if (queueType) enqueueCloudOp(queueType, arg);
      });
    } else if (queueType) {
      enqueueCloudOp(queueType, arg);
    }
  }

  /* ---------- 아이 프로필 관리 (1~N명 동적) ---------- */
  function getChildren(includeArchived) {
    ensureLoaded();
    return data.children.filter(function (c) {
      return includeArchived ? true : !c.archived;
    }).map(deepClone);
  }

  function getActiveChild() {
    ensureLoaded();
    const list = data.children.filter(function (c) { return !c.archived; });
    return deepClone(list.find(function (c) { return c.id === activeChildId; }) || list[0] || data.children[0]);
  }

  function setActiveChild(childId) {
    ensureLoaded();
    const hit = data.children.find(function (c) { return c.id === childId && !c.archived; });
    if (!hit) return getActiveChild();
    activeChildId = hit.id;
    storageSet(ACTIVE_CHILD_KEY, activeChildId);
    emitChange('child_switch');
    return deepClone(hit);
  }

  function nextChildId() {
    ensureLoaded();
    const used = {};
    data.children.forEach(function (c) { used[c.id] = true; });
    let n = 1;
    while (used['p' + n]) n++;
    return 'p' + n;
  }

  function addChild(opts) {
    ensureLoaded();
    opts = opts || {};
    const child = {
      id: opts.id || nextChildId(),
      name: String(opts.name || ('아이 ' + (data.children.length + 1))).trim(),
      grade: Math.max(1, Math.min(3, Number(opts.grade || 1))),
      avatar: String(opts.avatar || '🙂'),
      presets: Array.isArray(opts.presets) ? opts.presets : [],
      archived: false,
      updatedAt: nowISO()
    };
    data.children.push(child);
    persistLocal();
    notifyCloud('pushChild', child, 'child');
    emitChange('child_add');
    return deepClone(child);
  }

  function updateChild(childId, patch) {
    ensureLoaded();
    const target = data.children.find(function (c) { return c.id === childId; });
    if (!target) return null;
    if (patch.name != null) target.name = String(patch.name).trim() || target.name;
    if (patch.grade != null) target.grade = Math.max(1, Math.min(3, Number(patch.grade) || 1));
    if (patch.avatar != null) target.avatar = String(patch.avatar);
    if (Array.isArray(patch.presets)) target.presets = deepClone(patch.presets);
    if (patch.archived != null) target.archived = !!patch.archived;
    target.updatedAt = nowISO();
    persistLocal();
    notifyCloud('pushChild', target, 'child');
    emitChange('child_update');
    return deepClone(target);
  }

  /* ---------- 기기 설정 ---------- */
  function getDevice() {
    ensureLoaded();
    return deepClone(data.device);
  }

  function updateDevice(patch) {
    ensureLoaded();
    if (!patch || typeof patch !== 'object') return getDevice();
    if (patch.alias != null) data.device.alias = String(patch.alias).trim() || data.device.alias;
    if (patch.defaultTab != null) data.device.defaultTab = String(patch.defaultTab);
    if (patch.printMarginMm != null) {
      data.device.printMarginMm = Math.max(-3, Math.min(5, Number(patch.printMarginMm) || 0));
    }
    data.device.updatedAt = nowISO();
    persistLocal();
    notifyCloud('pushDevice', data.device, 'device');
    emitChange('device_update');
    return getDevice();
  }

  /* ---------- 오답노트 반영 (1유형 1카드 + 수학월드/인앱 연산 제외) ---------- */
  function applySessionGroupsToWrongNotes(childId, items, meta) {
    ensureLoaded();
    const sid = (meta && meta.sheetId) || ('sess_' + Date.now().toString(36));
    const ts = (meta && meta.at) || nowISO();
    const grade = Number((meta && meta.grade) || 1);
    const source = normalizeSourceKey((meta && meta.source) || 'paper_sheet');
    const sheetNo = (meta && meta.sheetNo) || null;
    const sheetTitle = (meta && meta.sheetTitle) || '';

    const eligibleItems = (items || []).filter(function (item) {
      return shouldRecordInWrongNotes(item, source);
    });
    if (!eligibleItems.length) return;

    const groups = {};
    eligibleItems.forEach(function (item) {
      const key = makeWrongNoteKey(item);
      if (!groups[key]) {
        groups[key] = { key: key, wrongN: 0, unsureN: 0, correctN: 0, sampleWrong: null, sampleUnsure: null, sampleAny: item };
      }
      const g = groups[key];
      if (item.result === 'wrong') {
        g.wrongN++;
        if (!g.sampleWrong) g.sampleWrong = item;
      } else if (item.result === 'unsure') {
        g.unsureN++;
        if (!g.sampleUnsure) g.sampleUnsure = item;
      } else {
        g.correctN++;
      }
    });

    Object.keys(groups).forEach(function (key) {
      const g = groups[key];
      const noteId = childId + '__' + key;
      const existingIdx = data.wrongNotes.findIndex(function (w) { return w.id === noteId; });
      const existing = existingIdx >= 0 ? data.wrongNotes[existingIdx] : null;
      const outcome = g.wrongN > 0 ? 'wrong' : (g.unsureN > 0 ? 'unsure' : 'correct');
      const rep = g.sampleWrong || g.sampleUnsure || g.sampleAny;

      if (outcome === 'wrong' || outcome === 'unsure') {
        let note = existing;
        const resolvedUnitId = rep.kind === 'unit'
          ? (rep.unitId || inferUnitIdSafe(rep) || '')
          : (rep.unitId || '');
        if (!note) {
          note = {
            id: noteId,
            childId: childId,
            key: key,
            kind: rep.kind === 'unit' ? 'unit' : (rep.isPrincipleDrill ? 'principle' : 'calc'),
            grade: Number(rep.grade || grade || 1),
            unitId: resolvedUnitId,
            lessonId: rep.lessonId || '',
            level: Number(rep.level || 1),
            templateId: rep.templateId || '',
            fp: rep.fp || (rep.rawQuestion && rep.rawQuestion.fp) || '',
            drillTopicId: rep.drillTopicId || '',
            drillStyle: rep.drillStyle || '',
            isPrincipleDrill: !!rep.isPrincipleDrill,
            principleStrategy: rep.principleStrategy || '',
            misconception: !!rep.misconception,
            patternType: rep.patternType || '',
            prompt: rep.prompt || rep.expr || '',
            answer: rep.answer != null ? String(rep.answer) : '',
            answerUnit: rep.answerUnit || '',
            explanation: rep.explanation || (rep.rawQuestion && rep.rawQuestion.explanation) || '',
            source: source,
            sources: [source],
            sourceCounts: { paper_sheet: 0, math_bank_inapp: 0, math_world: 0 },
            status: outcome,
            wrongCount: 0,
            unsureCount: 0,
            passCount: 0,
            consecutivePass: 0,
            lastSheetId: sid,
            history: {},
            lastWrongAt: ts,
            updatedAt: ts,
            lastQuestion: rep.rawQuestion || rep
          };
          data.wrongNotes.unshift(note);
        }
        const h = ensureNoteHistory(note, data);
        h[sid] = {
          outcome: outcome,
          wrongN: g.wrongN,
          unsureN: g.unsureN,
          at: (h[sid] && h[sid].at) || ts,
          source: source,
          sheetNo: sheetNo || (h[sid] && h[sid].sheetNo) || null,
          sheetTitle: sheetTitle || (h[sid] && h[sid].sheetTitle) || ''
        };
        delete note.manualStatus;
        note.lastSheetId = sid;
        note.updatedAt = ts;
        if (!note.unitId && resolvedUnitId) note.unitId = resolvedUnitId;
        if (rep.prompt) note.prompt = rep.prompt;
        if (rep.answer != null) note.answer = String(rep.answer);
        if (rep.explanation || (rep.rawQuestion && rep.rawQuestion.explanation)) {
          note.explanation = rep.explanation || rep.rawQuestion.explanation;
        }
        note.lastQuestion = rep.rawQuestion || rep;
        recomputeWrongNoteFromHistory(note, data);
        notifyCloud('pushWrongNote', note, 'wrong_note');
      } else if (existing) {
        const h = ensureNoteHistory(existing, data);
        if (!h[sid] && existing.status === 'mastered') return;
        h[sid] = {
          outcome: 'correct',
          wrongN: 0,
          unsureN: 0,
          at: (h[sid] && h[sid].at) || ts,
          source: source,
          sheetNo: sheetNo || (h[sid] && h[sid].sheetNo) || null,
          sheetTitle: sheetTitle || (h[sid] && h[sid].sheetTitle) || ''
        };
        existing.updatedAt = ts;
        const action = recomputeWrongNoteFromHistory(existing, data);
        if (action === 'remove') {
          data.wrongNotes.splice(existingIdx, 1);
          notifyCloud('deleteWrongNote', existing.id, 'wrong_note_delete');
        } else {
          notifyCloud('pushWrongNote', existing, 'wrong_note');
        }
      }
    });
  }

  function applyOutcomeToWrongNote(childId, item, outcome, meta) {
    const it = Object.assign({}, item, { result: outcome });
    applySessionGroupsToWrongNotes(childId, [it], meta);
    return data.wrongNotes.find(function (w) { return w.id === childId + '__' + makeWrongNoteKey(item); }) || null;
  }

  function getWrongNotesForChild(childId, opts) {
    ensureLoaded();
    opts = opts || {};
    const cid = childId || activeChildId;
    const srcFilter = opts.source && opts.source !== 'all' ? normalizeSourceKey(opts.source) : null;

    const list = data.wrongNotes.filter(function (w) {
      if (!w || w.childId !== cid) return false;
      if (!opts.includeMastered && w.status === 'mastered') return false;
      if (opts.grade != null && Number(w.grade) !== Number(opts.grade)) return false;
      if (opts.status && opts.status !== 'all' && w.status !== opts.status) return false;
      if (srcFilter) {
        const srcs = Array.isArray(w.sources) && w.sources.length ? w.sources : [normalizeSourceKey(w.source)];
        if (srcs.indexOf(srcFilter) === -1) return false;
      }
      if (opts.unitId && w.unitId !== opts.unitId) return false;
      return true;
    });

    if (opts.sortBy === 'wrongCount') {
      list.sort(function (a, b) {
        const ca = Number(a.wrongCount || 0) * 2 + Number(a.unsureCount || 0);
        const cb = Number(b.wrongCount || 0) * 2 + Number(b.unsureCount || 0);
        if (cb !== ca) return cb - ca;
        return String(b.lastWrongAt || b.updatedAt || '').localeCompare(String(a.lastWrongAt || a.updatedAt || ''));
      });
    } else {
      list.sort(function (a, b) {
        return String(b.lastWrongAt || b.updatedAt || '').localeCompare(String(a.lastWrongAt || a.updatedAt || ''));
      });
    }

    return list.map(deepClone);
  }

  function setWrongNoteStatus(noteId, status) {
    ensureLoaded();
    const hit = data.wrongNotes.find(function (w) { return w.id === noteId; });
    if (!hit) return null;
    hit.status = status;
    hit.updatedAt = nowISO();
    if (status === 'mastered') {
      hit.manualStatus = 'mastered';
      hit.masteredAt = hit.updatedAt;
    } else {
      delete hit.manualStatus;
      hit.consecutivePass = 0;
    }
    persistLocal();
    notifyCloud('pushWrongNote', hit, 'wrong_note');
    emitChange('wrong_note_update');
    return deepClone(hit);
  }

  function removeWrongNote(noteId) {
    ensureLoaded();
    const idx = data.wrongNotes.findIndex(function (w) { return w.id === noteId; });
    if (idx === -1) return false;
    data.wrongNotes.splice(idx, 1);
    persistLocal();
    notifyCloud('deleteWrongNote', noteId, 'wrong_note_delete');
    emitChange('wrong_note_delete');
    return true;
  }

  /* ---------- 학습지 발행 이력 & 원터치 채점 ---------- */
  function nextSheetNoForChild(childId) {
    let maxNo = 0;
    (data.sheets || []).forEach(function (s) {
      if (s && s.childId === childId && Number(s.sheetNo) > maxNo) {
        maxNo = Number(s.sheetNo);
      }
    });
    return maxNo + 1;
  }

  function savePrintedSheet(sheetInput) {
    ensureLoaded();
    const rounds = Array.isArray(sheetInput.rounds) ? sheetInput.rounds : [];
    const comp = computeSheetComposition(rounds);
    const cid = sheetInput.childId || activeChildId;
    const sheetNo = Number(sheetInput.sheetNo) > 0 ? Number(sheetInput.sheetNo) : nextSheetNoForChild(cid);

    const sheet = {
      id: sheetInput.id || makeId('WS'),
      sheetNo: sheetNo,
      childId: cid,
      grade: Number(sheetInput.grade || (rounds[0] && rounds[0].grade) || getActiveChild().grade || 1),
      title: String(sheetInput.title || (rounds[0] && rounds[0].title) || '맞춤 일일학습지').trim(),
      customTitle: !!sheetInput.customTitle,
      memo: String(sheetInput.memo || '').trim(),
      seed: sheetInput.seed || (rounds[0] && rounds[0].seed) || '',
      unitIds: comp.unitIds,
      totalCount: comp.totalCount,
      calcCount: comp.calcCount,
      principleCount: comp.principleCount,
      unitCount: comp.unitCount,
      wrongReviewCount: comp.wrongReviewCount,
      isWrongReview: comp.isWrongReview,
      rounds: deepClone(rounds),
      marks: sheetInput.marks || {},
      score: null,
      gradedAt: null,
      createdAt: sheetInput.createdAt || nowISO(),
      updatedAt: nowISO()
    };

    data.sheets.unshift(sheet);
    ensureSheetNumbersAndSort(data);
    if (data.sheets.length > MAX_SHEETS) data.sheets.length = MAX_SHEETS;
    persistLocal();
    notifyCloud('pushSheet', sheet, 'sheet');
    emitChange('sheet_saved');
    return deepClone(sheet);
  }

  function updateSheetMeta(sheetId, patch) {
    ensureLoaded();
    const sheet = data.sheets.find(function (s) { return s.id === sheetId; });
    if (!sheet || !patch || typeof patch !== 'object') return null;

    if (patch.title != null) {
      const nextTitle = String(patch.title).trim();
      if (nextTitle) {
        sheet.title = nextTitle;
        sheet.customTitle = true;
        if (Array.isArray(sheet.rounds) && sheet.rounds[0]) {
          sheet.rounds[0].title = nextTitle;
        }
      }
    }
    if (patch.memo != null) {
      sheet.memo = String(patch.memo).trim();
    }
    sheet.updatedAt = nowISO();

    const evId = 'ev_sheet_' + sheet.id;
    const ev = data.solveEvents.find(function (e) { return e && e.id === evId; });
    if (ev && patch.title != null && sheet.title) {
      ev.title = sheet.title;
      notifyCloud('pushSolveEvents', [ev], 'solve_event');
    }

    ensureSheetNumbersAndSort(data);
    persistLocal();
    notifyCloud('pushSheet', sheet, 'sheet');
    emitChange('sheet_updated');
    return deepClone(sheet);
  }

  function getSheetsForChild(childId) {
    ensureLoaded();
    const cid = childId || activeChildId;
    return data.sheets
      .filter(function (s) { return s.childId === cid; })
      .sort(function (a, b) {
        const cmp = String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
        if (cmp !== 0) return cmp;
        return Number(b.sheetNo || 0) - Number(a.sheetNo || 0);
      })
      .map(deepClone);
  }

  function getSheetById(sheetId) {
    ensureLoaded();
    const hit = data.sheets.find(function (s) { return s.id === sheetId; });
    return hit ? deepClone(hit) : null;
  }

  function purgeSessionFromWrongNotes(childId, sessionKeys) {
    const keyMap = {};
    (sessionKeys || []).forEach(function (k) {
      if (k != null && String(k).trim()) keyMap[String(k).trim()] = true;
    });
    const keys = Object.keys(keyMap);
    if (!keys.length) return 0;

    let touched = 0;
    for (let i = data.wrongNotes.length - 1; i >= 0; i--) {
      const w = data.wrongNotes[i];
      if (!w) continue;
      if (childId && w.childId !== childId) continue;
      const h = ensureNoteHistory(w, data);
      let removedAny = false;
      keys.forEach(function (k) {
        if (Object.prototype.hasOwnProperty.call(h, k)) {
          delete h[k];
          removedAny = true;
        }
      });
      if (removedAny) {
        touched++;
        w.updatedAt = nowISO();
        if (recomputeWrongNoteFromHistory(w, data) === 'remove') {
          data.wrongNotes.splice(i, 1);
          notifyCloud('deleteWrongNote', { id: w.id, childId: w.childId }, 'wrong_note_delete');
        } else {
          notifyCloud('pushWrongNote', w, 'wrong_note');
        }
      }
    }
    return touched;
  }

  function deleteSolveRecord(childId, recordId, source) {
    ensureLoaded();
    const cid = childId ? String(childId) : null;
    const rid = String(recordId || '').trim();
    const src = String(source || '').trim();
    if (!rid) return false;

    const isSheet = src === 'paper_sheet' || (!src && data.sheets.some(function (s) {
      return s && s.id === rid && (!cid || s.childId === cid);
    }));

    if (isSheet) {
      const sIdx = data.sheets.findIndex(function (s) {
        return s && s.id === rid && (!cid || s.childId === cid);
      });
      if (sIdx === -1) return false;
      const sheet = data.sheets[sIdx];
      const targetCid = sheet.childId || cid || activeChildId;
      data.sheets.splice(sIdx, 1);

      const evId = 'ev_sheet_' + rid;
      const removedEvents = [];
      const sessionKeys = [rid, evId];
      for (let i = data.solveEvents.length - 1; i >= 0; i--) {
        const e = data.solveEvents[i];
        if (!e) continue;
        if (e.id === evId || (e.source === 'paper_sheet' && e.sessionId === rid && (!targetCid || e.childId === targetCid))) {
          removedEvents.push(e);
          if (e.id) sessionKeys.push(e.id);
          if (e.sessionId) sessionKeys.push(e.sessionId);
          data.solveEvents.splice(i, 1);
        }
      }

      purgeSessionFromWrongNotes(targetCid, sessionKeys);
      persistLocal();
      notifyCloud('deleteSheet', { id: rid, childId: targetCid }, 'sheet_delete');
      removedEvents.forEach(function (e) {
        notifyCloud('deleteSolveEvent', { id: e.id, childId: e.childId || targetCid }, 'solve_event_delete');
      });
      emitChange('record_deleted');
      return true;
    }

    const removedEvents = [];
    const sessionKeys = [rid];
    for (let i = data.solveEvents.length - 1; i >= 0; i--) {
      const e = data.solveEvents[i];
      if (!e) continue;
      if (cid && e.childId !== cid) continue;
      const idMatch = e.id === rid || e.sessionId === rid;
      const srcMatch = !src || e.source === src || (src === 'math_world' && String(e.source || '').indexOf('math_world') === 0);
      if (idMatch && srcMatch) {
        removedEvents.push(e);
        if (e.id) sessionKeys.push(e.id);
        if (e.sessionId) sessionKeys.push(e.sessionId);
        data.solveEvents.splice(i, 1);
      }
    }

    if (!removedEvents.length) return false;

    const targetCid = (removedEvents[0] && removedEvents[0].childId) || cid || activeChildId;
    purgeSessionFromWrongNotes(targetCid, sessionKeys);
    persistLocal();
    removedEvents.forEach(function (e) {
      notifyCloud('deleteSolveEvent', { id: e.id, childId: e.childId || targetCid }, 'solve_event_delete');
    });
    emitChange('record_deleted');
    return true;
  }

  function deleteSheet(sheetId) {
    return deleteSolveRecord(null, sheetId, 'paper_sheet');
  }

  function saveSheetGrading(sheetId, marks) {
    ensureLoaded();
    const sheet = data.sheets.find(function (s) { return s.id === sheetId; });
    if (!sheet) return null;

    const cleanMarks = {};
    Object.keys(marks || {}).forEach(function (k) {
      if (marks[k] === 'wrong' || marks[k] === 'unsure') cleanMarks[k] = marks[k];
    });
    sheet.marks = cleanMarks;

    const ts = nowISO();
    const items = [];
    let wrongN = 0;
    let unsureN = 0;
    let totalN = 0;

    (sheet.rounds || []).forEach(function (round, rIdx) {
      const qs = (round && round.questions) || [];
      qs.forEach(function (q, qIdx) {
        totalN++;
        const markKey = 'r' + rIdx + '_q' + qIdx;
        const mk = cleanMarks[markKey] || 'correct';
        if (mk === 'wrong') wrongN++;
        else if (mk === 'unsure') unsureN++;

        const isCalc = !!(q.isPureDrill || q.drillTopicId || q.kind === 'calc' || q.isPrincipleDrill);
        items.push({
          kind: isCalc ? (q.isPrincipleDrill ? 'principle' : 'calc') : 'unit',
          grade: Number(q.grade || sheet.grade || 1),
          drillTopicId: q.drillTopicId || null,
          drillStyle: q.drillStyle || null,
          isPrincipleDrill: !!q.isPrincipleDrill,
          principleStrategy: q.principleStrategy || null,
          unitId: q.unitId || null,
          lessonId: q.lessonId || null,
          templateId: q.templateId || null,
          level: q.level != null ? Number(q.level) : 1,
          misconception: !!q.misconception,
          fp: q.fp || ('ws_' + sheet.id + '_' + rIdx + '_' + qIdx),
          result: mk,
          firstTry: mk === 'correct',
          prompt: q.prompt || q.expr || '',
          answer: q.answerDisplay != null ? String(q.answerDisplay) : String(q.answer != null ? q.answer : ''),
          explanation: q.explanation || '',
          rawQuestion: q
        });
      });
    });

    applySessionGroupsToWrongNotes(sheet.childId || activeChildId, items, {
      at: sheet.createdAt || ts,
      sheetId: sheet.id,
      grade: sheet.grade,
      source: 'paper_sheet',
      sheetNo: sheet.sheetNo || null,
      sheetTitle: sheet.title || ''
    });

    sheet.totalCount = totalN;
    sheet.wrongCount = wrongN;
    sheet.unsureCount = unsureN;
    sheet.correctCount = Math.max(0, totalN - wrongN - unsureN);
    sheet.score = totalN > 0 ? Math.round(((totalN - wrongN) / totalN) * 100) : 0;
    sheet.gradedAt = ts;
    sheet.updatedAt = ts;

    const evId = 'ev_sheet_' + sheet.id;
    const solveEvent = {
      id: evId,
      familyId: activeFamilyId,
      childId: sheet.childId,
      source: 'paper_sheet',
      sessionId: sheet.id,
      title: sheet.title,
      playedAt: sheet.createdAt || ts,
      gradedAt: ts,
      grade: sheet.grade,
      items: items.map(function (it) {
        const slim = Object.assign({}, it);
        delete slim.rawQuestion;
        return slim;
      })
    };

    const existingEvIdx = data.solveEvents.findIndex(function (e) { return e.id === evId; });
    if (existingEvIdx >= 0) data.solveEvents[existingEvIdx] = solveEvent;
    else data.solveEvents.unshift(solveEvent);
    if (data.solveEvents.length > MAX_EVENTS) data.solveEvents.length = MAX_EVENTS;

    ensureSheetNumbersAndSort(data);
    persistLocal();
    notifyCloud('pushSheet', sheet, 'sheet');
    notifyCloud('pushSolveEvents', [solveEvent], 'solve_event');
    emitChange('sheet_graded');
    return deepClone(sheet);
  }

  /* ---------- 외부 웹앱(math-world) · 인앱풀기 풀이 이벤트 수신 ---------- */
  function ingestExternalSolveEvent(normalized) {
    ensureLoaded();
    if (!normalized || !Array.isArray(normalized.items) || !normalized.items.length) return null;
    const evId = String(normalized.id || ('ev_' + String(normalized.source || 'ext') + '_' + String(normalized.sessionId || Date.now())));
    const rawItems = normalized.items.slice();
    const slimItems = rawItems.map(function (it) {
      const copy = Object.assign({}, it);
      delete copy.rawQuestion;
      return copy;
    });
    const ev = Object.assign({}, normalized, { id: evId, items: slimItems });

    const idx = data.solveEvents.findIndex(function (e) {
      return e.id === evId || (e.childId === ev.childId && e.source === ev.source && e.sessionId === ev.sessionId);
    });
    if (idx >= 0) data.solveEvents[idx] = ev;
    else data.solveEvents.unshift(ev);
    data.solveEvents = dedupeSolveEvents(data.solveEvents);

    applySessionGroupsToWrongNotes(ev.childId, rawItems, {
      at: ev.playedAt,
      sheetId: ev.sessionId || evId,
      grade: ev.grade,
      source: ev.source,
      sheetTitle: ev.title || ''
    });

    persistLocal();
    emitChange('external_event');
    return deepClone(ev);
  }

  function recordInAppSolveEvent(payload) {
    ensureLoaded();
    if (!payload || !Array.isArray(payload.items) || !payload.items.length) return null;
    const ts = payload.playedAt || nowISO();
    const sessionId = String(payload.sessionId || ('INAPP-' + Date.now().toString(36)));
    const cid = String(payload.childId || activeChildId || 'p1');
    const grade = Number(payload.grade || getActiveChild().grade || 1);

    const normalized = {
      id: 'ev_math_bank_inapp_' + sessionId,
      familyId: activeFamilyId,
      childId: cid,
      source: 'math_bank_inapp',
      sessionId: sessionId,
      title: String(payload.title || '인앱 문제 풀기'),
      playedAt: ts,
      gradedAt: ts,
      grade: grade,
      items: payload.items.map(function (it, idx) {
        const isCalc = !!(it.isPureDrill || it.drillTopicId || it.kind === 'calc' || it.isPrincipleDrill);
        return {
          kind: isCalc ? (it.isPrincipleDrill ? 'principle' : 'calc') : 'unit',
          grade: Number(it.grade || grade || 1),
          drillTopicId: it.drillTopicId || null,
          drillStyle: it.drillStyle || null,
          isPrincipleDrill: !!it.isPrincipleDrill,
          principleStrategy: it.principleStrategy || null,
          unitId: it.unitId || null,
          lessonId: it.lessonId || null,
          templateId: it.templateId || null,
          level: it.level != null ? Number(it.level) : 1,
          misconception: !!it.misconception,
          patternType: it.patternType || '',
          fp: it.fp || ('inapp_' + sessionId + '_' + idx),
          result: it.result === 'wrong' ? 'wrong' : (it.result === 'unsure' ? 'unsure' : 'correct'),
          firstTry: it.result === 'correct',
          prompt: it.prompt || '',
          answer: it.answer != null ? String(it.answer) : '',
          answerUnit: it.answerUnit || '',
          explanation: it.explanation || '',
          rawQuestion: it.rawQuestion || null
        };
      })
    };

    const savedEv = ingestExternalSolveEvent(normalized);
    if (savedEv) {
      notifyCloud('pushSolveEvents', [savedEv], 'solve_event');
    }
    return savedEv;
  }

  function getSolveEventsForChild(childId) {
    ensureLoaded();
    const cid = childId || activeChildId;
    return data.solveEvents.filter(function (e) { return e.childId === cid; }).map(deepClone);
  }

  /* ---------- 5번 탭(수학월드) 아이별(byChild) 오버라이드 & 산 던전 연산/비연산 설정 ---------- */
  function ensureChildInteropBucket(childId) {
    ensureLoaded();
    const cid = String(childId || activeChildId || 'p1');
    if (!data.interopConfig || typeof data.interopConfig !== 'object') {
      data.interopConfig = normalizeInteropConfig(null);
    }
    if (!data.interopConfig.byChild || typeof data.interopConfig.byChild !== 'object') {
      data.interopConfig.byChild = {};
    }
    if (!data.interopConfig.byChild[cid] || typeof data.interopConfig.byChild[cid] !== 'object') {
      data.interopConfig.byChild[cid] = {
        units: {},
        lessons: {},
        templates: {},
        gameByGrade: {},
        mountain: normalizeMountainConfig(null)
      };
    }
    const b = data.interopConfig.byChild[cid];
    if (!b.units || typeof b.units !== 'object') b.units = {};
    if (!b.lessons || typeof b.lessons !== 'object') b.lessons = {};
    if (!b.templates || typeof b.templates !== 'object') b.templates = {};
    if (!b.gameByGrade || typeof b.gameByGrade !== 'object') b.gameByGrade = {};
    b.mountain = normalizeMountainConfig(b.mountain);
    if (b.desert && typeof b.desert === 'object') b.desert = normalizeDesertConfig(b.desert);
    return { cid: cid, bucket: b };
  }

  function getInteropConfig() {
    ensureLoaded();
    return deepClone(data.interopConfig);
  }

  function getInteropConfigForChild(childId) {
    ensureLoaded();
    const cid = String(childId || activeChildId || 'p1');
    const rootCfg = data.interopConfig || {};
    const hasAnyByChild = !!(rootCfg.byChild && Object.keys(rootCfg.byChild).length > 0);
    const childCfg = (rootCfg.byChild && rootCfg.byChild[cid]) || {};
    const desertCfg = normalizeDesertConfig(childCfg.desert);
    if (hasAnyByChild) {
      const out = {
        units: Object.assign({}, childCfg.units || {}),
        lessons: Object.assign({}, childCfg.lessons || {}),
        templates: Object.assign({}, childCfg.templates || {}),
        gameByGrade: Object.assign({}, childCfg.gameByGrade || {}),
        mountain: normalizeMountainConfig(childCfg.mountain)
      };
      if (desertCfg) out.desert = desertCfg;
      return deepClone(out);
    }
    const out = {
      units: Object.assign({}, rootCfg.units || {}, childCfg.units || {}),
      lessons: Object.assign({}, rootCfg.lessons || {}, childCfg.lessons || {}),
      templates: Object.assign({}, rootCfg.templates || {}, childCfg.templates || {}),
      gameByGrade: Object.assign({}, rootCfg.gameByGrade || {}, childCfg.gameByGrade || {}),
      mountain: normalizeMountainConfig(childCfg.mountain)
    };
    if (desertCfg) out.desert = desertCfg;
    return deepClone(out);
  }

  function setInteropOverride(scope, key, patch, childId) {
    const validScopes = { units: 'units', lessons: 'lessons', templates: 'templates', gameByGrade: 'gameByGrade' };
    const targetScope = validScopes[scope] || 'templates';
    const res = ensureChildInteropBucket(childId);
    const cid = res.cid;
    const bucket = res.bucket[targetScope];
    bucket[key] = Object.assign({}, bucket[key] || {}, patch || {}, { updatedAt: nowISO() });
    persistLocal();
    notifyCloud('saveInteropOverride', { childId: cid, scope: targetScope, key: key, patch: bucket[key] }, 'interop_override');
    emitChange('interop_update');
    return deepClone(bucket[key]);
  }

  function setInteropBatch(sectionPatches, childId) {
    if (!sectionPatches || typeof sectionPatches !== 'object') return null;
    const res = ensureChildInteropBucket(childId);
    const cid = res.cid;
    const b = res.bucket;
    const ts = nowISO();
    const cloudPatch = {};
    ['units', 'lessons', 'templates', 'gameByGrade'].forEach(function (sc) {
      const map = sectionPatches[sc];
      if (!map || typeof map !== 'object') return;
      cloudPatch[sc] = {};
      Object.keys(map).forEach(function (k) {
        b[sc][k] = Object.assign({}, b[sc][k] || {}, map[k] || {}, { updatedAt: ts });
        cloudPatch[sc][k] = b[sc][k];
      });
    });
    if (sectionPatches.mountain && typeof sectionPatches.mountain === 'object') {
      b.mountain = normalizeMountainConfig(Object.assign({}, b.mountain, sectionPatches.mountain, { updatedAt: ts }));
      cloudPatch.mountain = b.mountain;
    }
    if (sectionPatches.desert && typeof sectionPatches.desert === 'object') {
      b.desert = normalizeDesertConfig(Object.assign({}, b.desert || {}, sectionPatches.desert, { updatedAt: ts }));
      cloudPatch.desert = b.desert;
    }
    persistLocal();
    notifyCloud('saveInteropChildPatch', { childId: cid, patch: cloudPatch }, 'interop_child_patch');
    emitChange('interop_update');
    return getInteropConfigForChild(cid);
  }

  function getInteropGameConfig(grade, childId) {
    const eff = getInteropConfigForChild(childId);
    const g = String(Number(grade || 1));
    const raw = (eff.gameByGrade && eff.gameByGrade[g]) || {};
    return {
      stageMode: raw.stageMode || 'review',
      prioritizeWrong: raw.prioritizeWrong !== false
    };
  }

  function setInteropGameConfig(grade, patch, childId) {
    const g = String(Number(grade || 1));
    return setInteropOverride('gameByGrade', g, patch, childId);
  }

  function getMountainConfig(childId) {
    ensureLoaded();
    const cid = String(childId || activeChildId || 'p1');
    const childCfg = (data.interopConfig.byChild && data.interopConfig.byChild[cid]) || {};
    return normalizeMountainConfig(childCfg.mountain);
  }

  function setMountainConfig(patch, childId) {
    const res = ensureChildInteropBucket(childId);
    const cid = res.cid;
    const next = normalizeMountainConfig(Object.assign({}, res.bucket.mountain, patch || {}, { updatedAt: nowISO() }));
    res.bucket.mountain = next;
    persistLocal();
    notifyCloud('saveInteropChildPatch', { childId: cid, patch: { mountain: next } }, 'interop_child_patch');
    emitChange('interop_update');
    return deepClone(next);
  }

  function getDesertConfig(childId) {
    ensureLoaded();
    const cid = String(childId || activeChildId || 'p1');
    const childCfg = (data.interopConfig.byChild && data.interopConfig.byChild[cid]) || {};
    return normalizeDesertConfig(childCfg.desert);
  }

  function setDesertConfig(patch, childId) {
    const res = ensureChildInteropBucket(childId);
    const cid = res.cid;
    const next = normalizeDesertConfig(Object.assign({}, res.bucket.desert || {}, patch || {}, {
      updatedAt: (patch && patch.updatedAt) ? String(patch.updatedAt) : nowISO()
    }));
    res.bucket.desert = next;
    persistLocal();
    notifyCloud('saveInteropChildPatch', { childId: cid, patch: { desert: next } }, 'interop_child_patch');
    emitChange('interop_update');
    return deepClone(next);
  }

  /* ---------- 1클릭 프리셋(레시피) 관리 ---------- */
  function getRecipes() {
    ensureLoaded();
    if (!Array.isArray(data.recipes) || !data.recipes.length) {
      data.recipes = DEFAULT_RECIPES.map(normalizeRecipe);
    }
    return deepClone(data.recipes);
  }

  function saveRecipes(list) {
    ensureLoaded();
    const cleaned = (Array.isArray(list) ? list : []).map(normalizeRecipe);
    if (!cleaned.length) return getRecipes();
    data.recipes = cleaned;
    persistLocal();
    notifyCloud('pushRecipes', data.recipes, 'recipes');
    emitChange('recipes_update');
    return deepClone(data.recipes);
  }

  function resetRecipes() {
    ensureLoaded();
    data.recipes = DEFAULT_RECIPES.map(normalizeRecipe);
    persistLocal();
    notifyCloud('pushRecipes', data.recipes, 'recipes');
    emitChange('recipes_update');
    return deepClone(data.recipes);
  }

  /* ---------- 앱 UI 상태 영속 저장 ---------- */
  function readAllUIState() {
    try {
      const raw = storageGet(UI_STATE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return (parsed && typeof parsed === 'object') ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function loadUIState(section, fallback) {
    const all = readAllUIState();
    return (section in all && all[section] !== undefined) ? deepClone(all[section]) : fallback;
  }

  function saveUIState(section, value) {
    try {
      const all = readAllUIState();
      all[section] = value;
      storageSet(UI_STATE_KEY, JSON.stringify(all));
    } catch (_) {}
  }

  /* ---------- 클라우드 스냅샷 적용 & 게스트 병합 ---------- */
  function mergeOverrideMap(localMap, remoteMap) {
    const out = Object.assign({}, localMap || {});
    Object.keys(remoteMap || {}).forEach(function (k) {
      const r = remoteMap[k];
      const l = out[k];
      if (!l) {
        out[k] = r;
      } else {
        const lt = String((l && l.updatedAt) || '');
        const rt = String((r && r.updatedAt) || '');
        if (rt >= lt) out[k] = r;
      }
    });
    return out;
  }

  function mergeByChildInterop(localByChild, remoteByChild) {
    const out = {};
    const ids = {};
    Object.keys(localByChild || {}).forEach(function (id) { ids[id] = true; });
    Object.keys(remoteByChild || {}).forEach(function (id) { ids[id] = true; });

    Object.keys(ids).forEach(function (cid) {
      const l = (localByChild && localByChild[cid]) || {};
      const r = (remoteByChild && remoteByChild[cid]) || {};
      const lM = l.mountain ? normalizeMountainConfig(l.mountain) : null;
      const rM = r.mountain ? normalizeMountainConfig(r.mountain) : null;
      let mergedMountain;
      if (!lM && !rM) mergedMountain = normalizeMountainConfig(null);
      else if (!lM) mergedMountain = rM;
      else if (!rM) mergedMountain = lM;
      else mergedMountain = String(rM.updatedAt || '') >= String(lM.updatedAt || '') ? rM : lM;

      const lD = normalizeDesertConfig(l.desert);
      const rD = normalizeDesertConfig(r.desert);
      let mergedDesert = null;
      if (lD && rD) {
        mergedDesert = String(rD.updatedAt || '') >= String(lD.updatedAt || '') ? rD : lD;
      } else {
        mergedDesert = rD || lD || null;
      }

      const mergedEntry = {
        units: mergeOverrideMap(l.units, r.units),
        lessons: mergeOverrideMap(l.lessons, r.lessons),
        templates: mergeOverrideMap(l.templates, r.templates),
        gameByGrade: mergeOverrideMap(l.gameByGrade, r.gameByGrade),
        mountain: mergedMountain
      };
      if (mergedDesert) mergedEntry.desert = mergedDesert;
      out[cid] = mergedEntry;
    });
    return out;
  }

  function mergeById(localArr, remoteArr, timeField, sortField) {
    const map = {};
    (localArr || []).forEach(function (item) {
      if (item && item.id) map[item.id] = item;
    });
    (remoteArr || []).forEach(function (item) {
      if (!item || !item.id) return;
      const prev = map[item.id];
      if (!prev) {
        map[item.id] = item;
      } else {
        const pt = String(prev[timeField] || prev.createdAt || '');
        const nt = String(item[timeField] || item.createdAt || '');
        if (nt >= pt) map[item.id] = item;
      }
    });
    const sf = sortField || timeField;
    return Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) {
      return String(b[sf] || b.createdAt || '').localeCompare(String(a[sf] || a.createdAt || ''));
    });
  }

  function applyRemoteSnapshot(remote) {
    ensureLoaded();
    if (!remote || typeof remote !== 'object') return;
    if (remote.familyName) data.familyName = remote.familyName;
    if (Array.isArray(remote.children) && remote.children.length) data.children = remote.children;
    if (Array.isArray(remote.recipes) && remote.recipes.length) {
      if (isUntouchedOldDefaultRecipes(remote.recipes)) {
        data.recipes = DEFAULT_RECIPES.map(normalizeRecipe);
      } else {
        data.recipes = remote.recipes.map(normalizeRecipe);
      }
    }
    if (Array.isArray(remote.sheets)) {
      data.sheets = mergeById(data.sheets, remote.sheets, 'updatedAt', 'createdAt').slice(0, MAX_SHEETS);
    }
    if (Array.isArray(remote.wrongNotes)) {
      data.wrongNotes = mergeById(data.wrongNotes, remote.wrongNotes, 'updatedAt');
    }
    if (Array.isArray(remote.solveEvents)) {
      data.solveEvents = dedupeSolveEvents(mergeById(data.solveEvents, remote.solveEvents, 'playedAt'));
    }
    const remMig = migrateMathWorldRecordsInData(data);
    ensureSheetNumbersAndSort(data);
    const wnMig = normalizeAndMigrateWrongNotes(data);
    if (remote.interopConfig && typeof remote.interopConfig === 'object') {
      const loc = normalizeInteropConfig(data.interopConfig);
      const rem = normalizeInteropConfig(remote.interopConfig);
      data.interopConfig = {
        units: mergeOverrideMap(loc.units, rem.units),
        lessons: mergeOverrideMap(loc.lessons, rem.lessons),
        templates: mergeOverrideMap(loc.templates, rem.templates),
        gameByGrade: mergeOverrideMap(loc.gameByGrade, rem.gameByGrade),
        byChild: mergeByChildInterop(loc.byChild, rem.byChild)
      };
    }
    persistLocal();
    if (remMig.changed && remMig.repairedEvents.length) {
      notifyCloud('pushSolveEvents', remMig.repairedEvents, 'solve_event');
    }
    if (wnMig.changed) {
      wnMig.updatedNotes.forEach(function (n) {
        notifyCloud('pushWrongNote', n, 'wrong_note');
      });
      if (wnMig.deletedIds.length > 0) {
        if (MathBank.cloud && typeof MathBank.cloud.deleteWrongNotesBatch === 'function' && MathBank.cloud.getUid && MathBank.cloud.getUid()) {
          Promise.resolve(MathBank.cloud.deleteWrongNotesBatch(wnMig.deletedIds)).catch(function () {});
        } else if (wnMig.deletedIds.length <= 50) {
          wnMig.deletedIds.forEach(function (d) {
            notifyCloud('deleteWrongNote', d, 'wrong_note_delete');
          });
        }
      }
    }
    emitChange('remote_sync');
  }

  function readGuestDataForMerge() {
    const raw = storageGet(CACHE_PREFIX + 'local_guest');
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      const hasData = (parsed.sheets && parsed.sheets.length) ||
        (parsed.wrongNotes && parsed.wrongNotes.length) ||
        (parsed.solveEvents && parsed.solveEvents.length);
      return hasData ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  function clearGuestCacheAfterMerge() {
    try {
      if (global.localStorage) {
        global.localStorage.removeItem(CACHE_PREFIX + 'local_guest');
        global.localStorage.removeItem(QUEUE_PREFIX + 'local_guest');
      }
    } catch (_) {}
  }

  function importLegacyLocalStorage(targetChildMap) {
    ensureLoaded();
    const map = Object.assign({ 1: 'p2', 2: 'p1' }, targetChildMap || {});
    let importedNotes = 0;
    [1, 2].forEach(function (g) {
      const raw = storageGet('mathbank' + g + '_state_v1');
      if (!raw) return;
      try {
        const old = JSON.parse(raw);
        const cid = map[g] || activeChildId;
        (old.wrongNotes || []).forEach(function (w) {
          applyOutcomeToWrongNote(cid, Object.assign({}, w, { grade: g }), w.status === 'unsure' ? 'unsure' : 'wrong', {
            at: w.lastWrongAt || w.addedAt || nowISO(),
            grade: g,
            source: 'paper_sheet'
          });
          importedNotes++;
        });
      } catch (_) {}
    });
    if (importedNotes > 0) {
      persistLocal();
      emitChange('legacy_import');
    }
    return { importedNotes: importedNotes };
  }

  function exportRawSnapshot() {
    ensureLoaded();
    return deepClone(data);
  }

  function replaceFullSnapshot(nextData) {
    ensureLoaded();
    data = Object.assign(createDefaultCache(), deepClone(nextData || {}));
    data.device.id = getOrCreateDeviceId();
    data.interopConfig = normalizeInteropConfig(data.interopConfig);
    data.solveEvents = dedupeSolveEvents(Array.isArray(data.solveEvents) ? data.solveEvents : []);
    migrateMathWorldRecordsInData(data);
    ensureSheetNumbersAndSort(data);
    normalizeAndMigrateWrongNotes(data);
    if (!Array.isArray(data.recipes) || !data.recipes.length || isUntouchedOldDefaultRecipes(data.recipes)) {
      data.recipes = DEFAULT_RECIPES.map(normalizeRecipe);
    } else {
      data.recipes = data.recipes.map(normalizeRecipe);
    }
    persistLocal();
    emitChange('restore_snapshot');
    return deepClone(data);
  }

  function resetChildData(childId) {
    ensureLoaded();
    const cid = childId || activeChildId;
    const removedSheets = data.sheets.filter(function (s) { return s.childId === cid; }).map(function (s) { return s.id; });
    const removedNotes = data.wrongNotes.filter(function (w) { return w.childId === cid; }).map(function (w) { return w.id; });
    const removedEvents = data.solveEvents.filter(function (e) { return e.childId === cid; }).map(function (e) { return e.id; });

    data.sheets = data.sheets.filter(function (s) { return s.childId !== cid; });
    data.wrongNotes = data.wrongNotes.filter(function (w) { return w.childId !== cid; });
    data.solveEvents = data.solveEvents.filter(function (e) { return e.childId !== cid; });

    persistLocal();
    removedSheets.forEach(function (sid) { notifyCloud('deleteSheet', { id: sid, childId: cid }, 'sheet_delete'); });
    removedNotes.forEach(function (nid) { notifyCloud('deleteWrongNote', { id: nid, childId: cid }, 'wrong_note_delete'); });
    removedEvents.forEach(function (eid) { notifyCloud('deleteSolveEvent', { id: eid, childId: cid }, 'solve_event_delete'); });
    emitChange('stats_reset');
    return true;
  }

  ensureLoaded();

  MathBank.state = {
    normalizeSourceKey: normalizeSourceKey,
    getFamilyId: function () { ensureLoaded(); return activeFamilyId; },
    getFamilyName: function () { ensureLoaded(); return data.familyName || '우리 가족'; },
    setFamilyName: function (name) { ensureLoaded(); data.familyName = String(name || '우리 가족').trim(); persistLocal(); emitChange('family_name'); },
    switchFamily: function (familyId) { const d = loadFamilyCache(familyId); emitChange('family_switch'); return deepClone(d); },
    getChildren: getChildren,
    getActiveChild: getActiveChild,
    getActiveChildId: function () { ensureLoaded(); return activeChildId; },
    setActiveChild: setActiveChild,
    addChild: addChild,
    updateChild: updateChild,
    getDevice: getDevice,
    updateDevice: updateDevice,
    getRecipes: getRecipes,
    saveRecipes: saveRecipes,
    resetRecipes: resetRecipes,
    loadUIState: loadUIState,
    saveUIState: saveUIState,
    getWrongNotesForChild: getWrongNotesForChild,
    setWrongNoteStatus: setWrongNoteStatus,
    removeWrongNote: removeWrongNote,
    savePrintedSheet: savePrintedSheet,
    updateSheetMeta: updateSheetMeta,
    getSheetsForChild: getSheetsForChild,
    getSheetById: getSheetById,
    deleteSheet: deleteSheet,
    deleteSolveRecord: deleteSolveRecord,
    saveSheetGrading: saveSheetGrading,
    resetChildData: resetChildData,
    ingestExternalSolveEvent: ingestExternalSolveEvent,
    recordInAppSolveEvent: recordInAppSolveEvent,
    getSolveEventsForChild: getSolveEventsForChild,
    getInteropConfig: getInteropConfig,
    getInteropConfigForChild: getInteropConfigForChild,
    setInteropOverride: setInteropOverride,
    setInteropBatch: setInteropBatch,
    getInteropGameConfig: getInteropGameConfig,
    setInteropGameConfig: setInteropGameConfig,
    getMountainConfig: getMountainConfig,
    setMountainConfig: setMountainConfig,
    getDesertConfig: getDesertConfig,
    setDesertConfig: setDesertConfig,
    applyRemoteSnapshot: applyRemoteSnapshot,
    reloadFromLocal: reloadFromLocal,
    readPendingQueue: readPendingQueue,
    writePendingQueue: writePendingQueue,
    readGuestDataForMerge: readGuestDataForMerge,
    clearGuestCacheAfterMerge: clearGuestCacheAfterMerge,
    importLegacyLocalStorage: importLegacyLocalStorage,
    exportRawSnapshot: exportRawSnapshot,
    replaceFullSnapshot: replaceFullSnapshot,
    onChange: function (cb) {
      if (typeof cb === 'function') listeners.push(cb);
      return function () {
        const idx = listeners.indexOf(cb);
        if (idx >= 0) listeners.splice(idx, 1);
      };
    }
  };
})(window);
