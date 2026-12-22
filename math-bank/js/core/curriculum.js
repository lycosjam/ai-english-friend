/* =========================================================
   js/core/curriculum.js · 초등 1~3학년 통합 단원 레지스트리
   - 1학년(bank-1-*.js 자가 등록), 2학년(curriculum-g2.js 일괄 등록), 3학년(확장 슬롯) 공용
   - 전 영역 공용 4단계 난이도(LEVELS) 루브릭 & 5단계 학습 프리셋(STAGE_PROFILES) 단일 원천
   - 기존 MathBank.curriculum 인터페이스 100% 하위 호환 유지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

  const LEVELS = [
    {
      id: 1,
      key: 'basic',
      name: '기본',
      shortName: '기본',
      shortTag: '기',
      badge: 'Lv.1 기본',
      desc: '교과서 개념 확인 · 직접 읽기·세기 · 1단계 기본',
      rubric: [
        '용어·기호·단위의 뜻 확인',
        '도판·도구를 보고 바로 읽기·세기·고르기',
        '1단계 직접 계산 또는 단순 비교'
      ],
      color: '#10B981',
      soft: '#ECFDF5',
      dark: '#047857'
    },
    {
      id: 2,
      key: 'type',
      name: '유형',
      shortName: '유형',
      shortTag: '유',
      badge: 'Lv.2 유형',
      desc: '수학익힘 핵심 유형 · 원리 1회 적용 · 1단계 문장제',
      rubric: [
        '교과서 핵심 원리·규칙을 1회 적용·변환',
        '기준 이동 읽기(비0 눈금 등) · 표·그림 기본 해석',
        '1단계 문장제 및 기본 역산(1회 가감)'
      ],
      color: '#3B82F6',
      soft: '#EFF6FF',
      dark: '#1D4ED8'
    },
    {
      id: 3,
      key: 'apply',
      name: '응용',
      shortName: '응용',
      shortTag: '응',
      badge: 'Lv.3 응용',
      desc: '2단계 복합 풀이 · 역산·역비교 · 인과형 오개념',
      rubric: [
        '2단계 복합 풀이(구한 값으로 다시 비교·계산)',
        '역비교·조건 거르기·표현 전환',
        '잘못 잰·푼 결과의 대소·증감 방향을 따지는 인과형 오개념'
      ],
      color: '#F59E0B',
      soft: '#FEF3C7',
      dark: '#B45309'
    },
    {
      id: 4,
      key: 'advanced',
      name: '심화',
      shortName: '심화',
      shortTag: '심',
      badge: 'Lv.4 ★심화',
      desc: '다단계 추론 · 조건 교차 해석 · 사고력·경시 입문',
      rubric: [
        '3단계 이상 또는 2개 이상 조건의 교차 추론',
        '비정형 문제 해결(경우의 수, 역추론, 도구 제약 극복)',
        '한 단원 내 동일 사고 패밀리 최대 2종 상한'
      ],
      color: '#EC4899',
      soft: '#FDF2F8',
      dark: '#BE185D'
    }
  ];

  const STAGE_ORDER = ['concept', 'review', 'apply', 'unitTest', 'miscTrap'];

  const STAGE_PROFILES = {
    concept: {
      id: 'concept',
      order: 1,
      name: '1. 차시 개념',
      shortName: '1.개념',
      shortLabel: '1.차시개념',
      ico: '🌱',
      includeConcept: true,
      ratios: { 1: 0.68, 2: 0.32, 3: 0, 4: 0 },
      levels: [1, 2],
      miscRatio: 0.10,
      miscLevels: [1, 2],
      preferBase: true,
      preferMisc: false,
      arrangeMode: 'warmup'
    },
    review: {
      id: 'review',
      order: 2,
      name: '2. 차시 유형',
      shortName: '2.유형',
      shortLabel: '2.차시유형',
      ico: '✏️',
      includeConcept: false,
      ratios: { 1: 0.15, 2: 0.63, 3: 0.22, 4: 0 },
      levels: [1, 2, 3],
      miscRatio: 0.20,
      miscLevels: [2, 3],
      preferBase: false,
      preferMisc: false,
      arrangeMode: 'warmup'
    },
    apply: {
      id: 'apply',
      order: 3,
      name: '3. 차시 응용',
      shortName: '3.응용',
      shortLabel: '3.차시응용',
      ico: '🔥',
      includeConcept: false,
      ratios: { 1: 0, 2: 0.28, 3: 0.54, 4: 0.18 },
      levels: [2, 3, 4],
      miscRatio: 0.20,
      miscLevels: [2, 3],
      preferBase: false,
      preferMisc: false,
      arrangeMode: 'warmup'
    },
    unitTest: {
      id: 'unitTest',
      order: 4,
      name: '4. 단원 평가',
      shortName: '4.평가',
      shortLabel: '4.단원평가',
      ico: '🏆',
      includeConcept: false,
      ratios: { 1: 0.16, 2: 0.38, 3: 0.30, 4: 0.16 },
      levels: [1, 2, 3, 4],
      miscRatio: 0.20,
      miscLevels: [1, 2, 3, 4],
      preferBase: false,
      preferMisc: false,
      arrangeMode: 'zigzag'
    },
    miscTrap: {
      id: 'miscTrap',
      order: 5,
      name: '5. 심화 클리닉',
      shortName: '5.심화',
      shortLabel: '5.심화클리닉',
      ico: '💎',
      includeConcept: false,
      ratios: { 1: 0, 2: 0.18, 3: 0.44, 4: 0.38 },
      levels: [2, 3, 4],
      miscRatio: 0.35,
      miscLevels: [2, 3, 4],
      preferBase: false,
      preferMisc: true,
      arrangeMode: 'zigzag'
    }
  };

  const PAPER_ONLY_INPUT_TYPES = ['paper-draw', 'paper-write', 'paper-match'];

  const PRESETS = [
    {
      id: 'standard',
      name: '표준 20',
      emoji: '📘',
      desc: '기본 6 · 유형 8 · 응용 4 · 심화 2',
      counts: { 1: 6, 2: 8, 3: 4, 4: 2 },
      layout: 'workbook',
      includeConcept: true
    },
    {
      id: 'basic20',
      name: '기본만 20',
      emoji: '🌱',
      desc: '처음 배우는 단원 · 기본 20문항',
      counts: { 1: 20, 2: 0, 3: 0, 4: 0 },
      layout: 'workbook',
      includeConcept: true
    },
    {
      id: 'advanced20',
      name: '심화만 20',
      emoji: '🔥',
      desc: '상위권 도전 · 심화 20문항',
      counts: { 1: 0, 2: 0, 3: 0, 4: 20 },
      layout: 'workbook',
      includeConcept: false
    },
    {
      id: 'mix15',
      name: '알찬 15',
      emoji: '🎯',
      desc: '기본 5 · 유형 5 · 응용 3 · 심화 2',
      counts: { 1: 5, 2: 5, 3: 3, 4: 2 },
      layout: 'workbook',
      includeConcept: true
    }
  ];

  const UNITS = [];

  function getStageProfile(mode) {
    return STAGE_PROFILES[mode] || STAGE_PROFILES.review;
  }

  function normalizeLevelCounts(raw) {
    const src = (raw && typeof raw === 'object') ? raw : {};
    const out = { 1: 0, 2: 0, 3: 0, 4: 0 };
    [1, 2, 3, 4].forEach(function (lvl) {
      const n = Math.floor(Number(src[lvl] != null ? src[lvl] : src[String(lvl)]) || 0);
      out[lvl] = Number.isFinite(n) ? Math.max(0, Math.min(40, n)) : 0;
    });
    return out;
  }

  function sumLevelCounts(counts) {
    const c = normalizeLevelCounts(counts);
    return c[1] + c[2] + c[3] + c[4];
  }

  function allocateByWeights(weights, total) {
    const target = Math.max(0, Math.min(40, Math.floor(Number(total) || 0)));
    const out = { 1: 0, 2: 0, 3: 0, 4: 0 };
    if (target <= 0) return out;
    const w = [1, 2, 3, 4].map(function (lvl) {
      const val = Number((weights && (weights[lvl] != null ? weights[lvl] : weights[String(lvl)])) || 0);
      return { lvl: lvl, w: val > 0 ? val : 0 };
    });
    const wSum = w.reduce(function (s, it) { return s + it.w; }, 0);
    if (wSum <= 0) {
      out[2] = target;
      return out;
    }
    let assigned = 0;
    const rems = w.map(function (it) {
      const exact = target * (it.w / wSum);
      const fl = Math.floor(exact);
      out[it.lvl] = fl;
      assigned += fl;
      return { lvl: it.lvl, rem: Math.round((exact - fl) * 1e9) / 1e9, w: it.w };
    });
    const active = rems.filter(function (r) { return r.w > 0; });
    active.sort(function (a, b) {
      if (b.rem !== a.rem) return b.rem - a.rem;
      if (b.w !== a.w) return b.w - a.w;
      return a.lvl - b.lvl;
    });
    let idx = 0;
    while (assigned < target && active.length > 0) {
      out[active[idx % active.length].lvl] += 1;
      assigned++;
      idx++;
    }
    return out;
  }

  function allocateStageLevelCounts(mode, total) {
    const prof = getStageProfile(mode);
    return allocateByWeights(prof.ratios, total);
  }

  function rescaleLevelCounts(counts, nextTotal, fallbackMode) {
    const target = Math.max(0, Math.min(40, Math.floor(Number(nextTotal) || 0)));
    if (target <= 0) return { 1: 0, 2: 0, 3: 0, 4: 0 };
    const norm = normalizeLevelCounts(counts);
    const curSum = norm[1] + norm[2] + norm[3] + norm[4];
    if (curSum <= 0) return allocateStageLevelCounts(fallbackMode || 'review', target);
    if (curSum === target) return norm;
    return allocateByWeights(norm, target);
  }

  function formatLevelCountsShort(counts) {
    const c = normalizeLevelCounts(counts);
    const parts = [];
    LEVELS.forEach(function (lv) {
      if (c[lv.id] > 0) parts.push(lv.shortTag + c[lv.id]);
    });
    return parts.length ? parts.join('·') : '0문항';
  }

  function parseGradeFromCode(code) {
    const m = /^(\d+)-/.exec(String(code || '').trim());
    if (m) return Number(m[1]);
    return null;
  }

  function normalizeUnit(unit) {
    if (!unit || !unit.id) return null;
    if (unit.grade == null) {
      const g = parseGradeFromCode(unit.semester) || parseGradeFromCode(unit.id) || 1;
      unit.grade = g;
    } else {
      unit.grade = Number(unit.grade);
    }
    if (!unit.semester) {
      unit.semester = unit.grade + '-1';
    }
    if (!unit.semesterLabel) {
      const parts = String(unit.semester).split('-');
      unit.semesterLabel = unit.grade + '학년 ' + (parts[1] || '1') + '학기';
    }
    return unit;
  }

  function sortUnits() {
    UNITS.sort(function (a, b) {
      if ((a.grade || 1) !== (b.grade || 1)) return (a.grade || 1) - (b.grade || 1);
      if (a.semester !== b.semester) return String(a.semester).localeCompare(String(b.semester));
      return (a.num || 0) - (b.num || 0);
    });
  }

  function registerUnit(unit) {
    const norm = normalizeUnit(unit);
    if (!norm) return;
    const idx = UNITS.findIndex(function (u) { return u.id === norm.id; });
    if (idx >= 0) UNITS[idx] = norm;
    else UNITS.push(norm);
    sortUnits();
  }

  function registerUnits(list) {
    if (!Array.isArray(list)) return;
    list.forEach(function (u) {
      const norm = normalizeUnit(u);
      if (!norm) return;
      const idx = UNITS.findIndex(function (x) { return x.id === norm.id; });
      if (idx >= 0) UNITS[idx] = norm;
      else UNITS.push(norm);
    });
    sortUnits();
  }

  function getGradeFromUnitId(unitId) {
    if (!unitId) return null;
    const u = UNITS.find(function (x) { return x.id === unitId; });
    if (u && u.grade != null) return Number(u.grade);
    return parseGradeFromCode(unitId);
  }

  function getUnitsByGrade(grade) {
    const g = Number(grade);
    return UNITS.filter(function (u) { return Number(u.grade) === g; });
  }

  function getReadyUnitsByGrade(grade) {
    const g = Number(grade);
    return UNITS.filter(function (u) { return u.ready && Number(u.grade) === g; });
  }

  function getSemestersByGrade(grade) {
    const g = Number(grade || 1);
    return [g + '-1', g + '-2'];
  }

  function getDefaultUnitId(grade) {
    const g = grade != null ? Number(grade) : null;
    if (g != null) {
      const ready = getReadyUnitsByGrade(g);
      if (ready.length) return ready[0].id;
      const all = getUnitsByGrade(g);
      if (all.length) return all[0].id;
      return g + '-1-u1';
    }
    const anyReady = UNITS.find(function (u) { return u.ready; });
    return anyReady ? anyReady.id : (UNITS[0] ? UNITS[0].id : '1-1-u1');
  }

  MathBank.curriculum = {
    LEVELS: LEVELS,
    STAGE_ORDER: STAGE_ORDER,
    STAGE_PROFILES: STAGE_PROFILES,
    PAPER_ONLY_INPUT_TYPES: PAPER_ONLY_INPUT_TYPES,
    PRESETS: PRESETS,
    UNITS: UNITS,
    getStageProfile: getStageProfile,
    normalizeLevelCounts: normalizeLevelCounts,
    sumLevelCounts: sumLevelCounts,
    allocateStageLevelCounts: allocateStageLevelCounts,
    rescaleLevelCounts: rescaleLevelCounts,
    formatLevelCountsShort: formatLevelCountsShort,
    registerUnit: registerUnit,
    registerUnits: registerUnits,
    getLevel: function (id) {
      return LEVELS.find(function (l) { return l.id === Number(id); }) || LEVELS[0];
    },
    getAllUnits: function () {
      return UNITS.slice();
    },
    getUnit: function (id) {
      if (!id) return UNITS[0] || null;
      return UNITS.find(function (u) { return u.id === id; }) || null;
    },
    getUnitsByGrade: getUnitsByGrade,
    getReadyUnitsByGrade: getReadyUnitsByGrade,
    getSemestersByGrade: getSemestersByGrade,
    getGradeFromUnitId: getGradeFromUnitId,
    getDefaultUnitId: getDefaultUnitId,
    getUnitsBySemester: function (sem) {
      return UNITS.filter(function (u) { return u.semester === sem; });
    },
    getReadyUnits: function (semOrGrade) {
      if (semOrGrade == null || semOrGrade === '') {
        return UNITS.filter(function (u) { return u.ready; });
      }
      if (typeof semOrGrade === 'number' || /^\d+$/.test(String(semOrGrade))) {
        return getReadyUnitsByGrade(Number(semOrGrade));
      }
      return UNITS.filter(function (u) { return u.ready && u.semester === semOrGrade; });
    },
    getLesson: function (unitId, lessonId) {
      const u = this.getUnit(unitId);
      if (!u || !u.lessons) return null;
      return u.lessons.find(function (l) { return l.id === lessonId; }) || null;
    }
  };
})(window);
