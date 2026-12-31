/* =========================================================
 * js/town/town-data.js · 3D 직업 마을 1차 구조물 11종 카탈로그 & 격자 수학 유틸
 * - 탭 1: 건물·탈것 (4종) · 탭 2: 도로·꾸미기 (7종)
 * - 20×20 1m 격자 (포켓몬 놀이터와 동일 규격: 월드 -10 ~ +10)
 * ========================================================= */
const WorldApp = (window.WorldApp = window.WorldApp || {});

export const TOWN_GRID_SIZE = 20;
export const TOWN_GRID_HALF = TOWN_GRID_SIZE / 2;

export const TOWN_TABS = [
  { id: 'buildings', label: '건물·탈것', icon: '🏥' },
  { id: 'decor', label: '도로·꾸미기', icon: '🛣️' }
];

export const TOWN_CATALOG = [
  // ── 탭 1: 건물·탈것 (4종) ──
  {
    id: 'hospital',
    tab: 'buildings',
    name: '병원',
    icon: '🏥',
    price: 0,
    starterFree: true,
    starterQty: 1,
    maxOwned: 1,
    jobType: 'clinic',
    footprint: { w: 3, d: 3 },
    colliderHeight: 2.8,
    walkable: false,
    entranceLocalPos: [0, 0, 2.05],
    entranceRadius: 1.75
  },
  {
    id: 'ambulance',
    tab: 'buildings',
    name: '구급차',
    icon: '🚑',
    price: 120,
    starterFree: false,
    starterQty: 0,
    footprint: { w: 2, d: 1 },
    colliderHeight: 1.35,
    walkable: false
  },
  {
    id: 'kindergarten_bus',
    tab: 'buildings',
    name: '노란 유치원 버스',
    icon: '🚌',
    price: 180,
    starterFree: false,
    starterQty: 0,
    footprint: { w: 3, d: 1 },
    colliderHeight: 1.55,
    walkable: false
  },
  {
    id: 'fountain',
    tab: 'buildings',
    name: '마을 분수대',
    icon: '⛲',
    price: 220,
    starterFree: false,
    starterQty: 0,
    footprint: { w: 2, d: 2 },
    colliderHeight: 1.35,
    walkable: false
  },

  // ── 탭 2: 도로·꾸미기 (7종) ──
  {
    id: 'road_straight',
    tab: 'decor',
    name: '직선 도로',
    icon: '🛣️',
    price: 30,
    starterFree: false,
    starterQty: 0,
    footprint: { w: 2, d: 1 },
    colliderHeight: 0,
    walkable: true
  },
  {
    id: 'road_curve',
    tab: 'decor',
    name: '굽은 도로',
    icon: '↩️',
    price: 40,
    starterFree: false,
    starterQty: 0,
    footprint: { w: 2, d: 2 },
    colliderHeight: 0,
    walkable: true
  },
  {
    id: 'round_tree',
    tab: 'decor',
    name: '둥근 나무',
    icon: '🌳',
    price: 40,
    starterFree: false,
    starterQty: 0,
    footprint: { w: 1, d: 1 },
    colliderHeight: 2.2,
    walkable: false
  },
  {
    id: 'flower_bed',
    tab: 'decor',
    name: '알록달록 꽃밭',
    icon: '🌷',
    price: 50,
    starterFree: false,
    starterQty: 0,
    footprint: { w: 2, d: 1 },
    colliderHeight: 0,
    walkable: true
  },
  {
    id: 'street_lamp',
    tab: 'decor',
    name: '가로등',
    icon: '💡',
    price: 60,
    starterFree: false,
    starterQty: 0,
    footprint: { w: 1, d: 1 },
    colliderHeight: 2.4,
    walkable: false
  },
  {
    id: 'park_bench',
    tab: 'decor',
    name: '공원 벤치',
    icon: '🪑',
    price: 80,
    starterFree: false,
    starterQty: 0,
    footprint: { w: 2, d: 1 },
    colliderHeight: 0.9,
    walkable: false
  },
  {
    id: 'traffic_light',
    tab: 'decor',
    name: '신호등',
    icon: '🚦',
    price: 90,
    starterFree: false,
    starterQty: 0,
    footprint: { w: 1, d: 1 },
    colliderHeight: 2.5,
    walkable: false
  }
];

export const TOWN_CATALOG_MAP = Object.create(null);
for (const item of TOWN_CATALOG) {
  TOWN_CATALOG_MAP[item.id] = item;
}

export function getTownItem(itemId) {
  return TOWN_CATALOG_MAP[itemId] || null;
}

export function getTownItemsByTab(tabId) {
  return TOWN_CATALOG.filter((it) => it.tab === tabId);
}

export function normalizeRotSteps(rot) {
  const n = Math.floor(Number(rot) || 0);
  return ((n % 4) + 4) % 4;
}

export function getRotatedFootprint(itemOrId, rot = 0) {
  const item = typeof itemOrId === 'string' ? getTownItem(itemOrId) : itemOrId;
  const base = (item && item.footprint) || { w: 1, d: 1 };
  const r = normalizeRotSteps(rot);
  return (r % 2 === 1) ? { w: base.d, d: base.w } : { w: base.w, d: base.d };
}

export function gridToWorldCenter(gx, gz, fw, fd) {
  return {
    wx: -TOWN_GRID_HALF + gx + fw * 0.5,
    wz: -TOWN_GRID_HALF + gz + fd * 0.5
  };
}

export function worldToGridOrigin(wx, wz, fw, fd) {
  const rawGx = Math.round(wx + TOWN_GRID_HALF - fw * 0.5);
  const rawGz = Math.round(wz + TOWN_GRID_HALF - fd * 0.5);
  return {
    gx: Math.max(0, Math.min(TOWN_GRID_SIZE - fw, rawGx)),
    gz: Math.max(0, Math.min(TOWN_GRID_SIZE - fd, rawGz))
  };
}

export function localToWorldPoint(localPos, wx, wz, rot = 0) {
  const rad = normalizeRotSteps(rot) * (Math.PI / 2);
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const lx = localPos[0] || 0;
  const ly = localPos[1] || 0;
  const lz = localPos[2] || 0;
  return {
    x: wx + lx * cos + lz * sin,
    y: ly,
    z: wz - lx * sin + lz * cos
  };
}

WorldApp.townData = {
  GRID_SIZE: TOWN_GRID_SIZE,
  GRID_HALF: TOWN_GRID_HALF,
  TABS: TOWN_TABS,
  CATALOG: TOWN_CATALOG,
  MAP: TOWN_CATALOG_MAP,
  getItem: getTownItem,
  getByTab: getTownItemsByTab,
  normalizeRotSteps,
  getRotatedFootprint,
  gridToWorldCenter,
  worldToGridOrigin,
  localToWorldPoint
};
