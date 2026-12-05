/* =========================================================
   js/curriculum.js · 2022 개정 초등 1학년 수학 전 11단원 마스터 정의 (1학기 5단원 + 2학기 6단원)
   단원 데이터는 각 js/bank-1-X-uN.js 파일이 MathBank.curriculum.registerUnit() 으로 등록합니다.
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

  function registerUnit(unit) {
    if (!unit || !unit.id) return;
    const idx = UNITS.findIndex(function (u) { return u.id === unit.id; });
    if (idx >= 0) UNITS[idx] = unit; else UNITS.push(unit);
    UNITS.sort(function (a, b) {
      if (a.semester !== b.semester) return String(a.semester).localeCompare(String(b.semester));
      return (a.num || 0) - (b.num || 0);
    });
  }

  MathBank.curriculum = {
    LEVELS: LEVELS,
    PRESETS: PRESETS,
    UNITS: UNITS,
    registerUnit: registerUnit,
    getLevel: function (id) {
      return LEVELS.find(function (l) { return l.id === Number(id); }) || LEVELS[0];
    },
    getUnit: function (id) {
      return UNITS.find(function (u) { return u.id === id; }) || UNITS[0];
    },
    getUnitsBySemester: function (sem) {
      return UNITS.filter(function (u) { return u.semester === sem; });
    },
    getReadyUnits: function (sem) {
      return UNITS.filter(function (u) { return u.ready && (!sem || u.semester === sem); });
    },
    getLesson: function (unitId, lessonId) {
      const u = this.getUnit(unitId);
      if (!u || !u.lessons) return null;
      return u.lessons.find(function (l) { return l.id === lessonId; }) || null;
    }
  };
})(window);
