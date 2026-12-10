/* =========================================================
   js/core/curriculum.js · 초등 1~3학년 통합 단원 레지스트리
   - 1학년(bank-1-*.js 자가 등록), 2학년(curriculum-g2.js 일괄 등록), 3학년(확장 슬롯) 공용
   - 기존 MathBank.curriculum 인터페이스 100% 하위 호환 유지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

  const LEVELS = [
    { id: 1, key: 'basic', name: '기본', badge: 'Lv.1 기본', desc: '교과서 개념 확인 · 기본 읽기·연산', color: '#10B981', soft: '#ECFDF5', dark: '#047857' },
    { id: 2, key: 'type', name: '유형', badge: 'Lv.2 유형', desc: '수학익힘 핵심 유형 · □ 구하기 · 1단계 문장제', color: '#3B82F6', soft: '#EFF6FF', dark: '#1D4ED8' },
    { id: 3, key: 'apply', name: '응용', badge: 'Lv.3 응용', desc: '2단계 복합 문장제 · 역산 · 조건 해석', color: '#F59E0B', soft: '#FEF3C7', dark: '#B45309' },
    { id: 4, key: 'advanced', name: '심화', badge: 'Lv.4 ★심화', desc: '사고력 · 경시 입문 · 조건 추론', color: '#EC4899', soft: '#FDF2F8', dark: '#BE185D' }
  ];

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
    PRESETS: PRESETS,
    UNITS: UNITS,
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
