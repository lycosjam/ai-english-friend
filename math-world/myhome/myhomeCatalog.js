/**
 * myhome/myhomeCatalog.js
 * 올림포스 3D 수학 월드 - 마이홈(집 꾸미기) 카탈로그 & 설정
 * - 1차 20종 아이템 + 기본 무료 벽지/바닥재 2종 + 방 확장 3단계
 * - 기존 math-bank-1·2, math-myth-2 자산과 독립 운용
 */

export const MYHOME_CONFIG = {
  GRID_UNIT: 0.5, // 격자 1칸 = 0.5m
  WALL_HEIGHT_M: 2.6, // 방 벽 높이(m)
  WALL_Y_PRESETS: [1.1, 1.55, 1.95], // 벽걸이 높이 순환(낮음 / 중간 / 높음)
  DEFAULT_WALLPAPER_ID: 'wall_cream',
  DEFAULT_FLOOR_ID: 'floor_oak',
  DEFAULT_BEDDING_ID: 'blanket_white',
  MAX_ROOM_HEROES: 3, // 마이홈에서 자유롭게 노는 획득 캐릭터 최대 수
};

/**
 * 방 확장 단계 (원점 gx=0, gz=0 은 북벽·서벽 교차 모서리로 고정)
 */
export const ROOM_LEVELS = [
  {
    level: 1,
    name: '아담한 올림포스 방',
    gridSize: 6, // 6x6 (3.0m x 3.0m)
    price: 0,
    cameraDist: 6.2,
    desc: '기본으로 주어지는 아늑한 방',
  },
  {
    level: 2,
    name: '넓은 영웅의 방',
    gridSize: 8, // 8x8 (4.0m x 4.0m)
    price: 1500,
    cameraDist: 7.8,
    desc: '가구를 넉넉하게 둘 수 있는 8×8 확장 방',
  },
  {
    level: 3,
    name: '올림포스 대저택',
    gridSize: 10, // 10x10 (5.0m x 5.0m)
    price: 3500,
    cameraDist: 9.5,
    desc: '신전처럼 넓은 10×10 최고급 방',
  },
];

/**
 * 상점 탭 / 하단 인벤토리 서랍 탭 정의
 */
export const SHOP_TABS = [
  { id: 'bedroom', label: '침실', icon: '🛏️' },
  { id: 'bedding', label: '이불', icon: '✨' },
  { id: 'furniture', label: '가구', icon: '🪑' },
  { id: 'wall', label: '벽장식', icon: '🖼️' },
  { id: 'theme', label: '테마·확장', icon: '🏠' },
];

export const DRAWER_TABS = [
  { id: 'all', label: '전체' },
  { id: 'floor', label: '바닥' },
  { id: 'wall', label: '벽' },
  { id: 'bedding', label: '이불' },
  { id: 'theme', label: '테마' },
];

/**
 * 전체 아이템 카탈로그
 * - layer: 'floor' | 'rug' | 'wall' | 'bedding' | 'wallpaper' | 'flooring'
 * - unique: true면 1회 구매 영구 해금(이불·벽지·바닥재), false면 다중 구매 가능
 * - interact: Phase 5 구경 모드 상호작용 ('bounce' | 'chime' | 'sparkle' | null)
 * - style: myhomeMeshes.js 프로시저럴 생성용 색상/패턴 파라미터 (추후 glbUrl 추가 대응)
 */
export const MYHOME_ITEMS = [
  // ======================== 1. 침실 (3종) ========================
  {
    id: 'bed_basic',
    name: '나무 침대',
    icon: '🛏️',
    category: 'bedroom',
    drawerTab: 'floor',
    layer: 'floor',
    price: 150,
    unique: false,
    isBed: true,
    gridW: 2,
    gridD: 3,
    heightM: 0.55,
    interact: 'bounce',
    style: { meshType: 'bed_wood', primary: '#b57b4a', accent: '#8c5a32', pillow: '#ffffff' },
  },
  {
    id: 'bed_cloud',
    name: '구름 침대',
    icon: '☁️',
    category: 'bedroom',
    drawerTab: 'floor',
    layer: 'floor',
    price: 450,
    unique: false,
    isBed: true,
    gridW: 2,
    gridD: 3,
    heightM: 0.6,
    interact: 'bounce',
    style: { meshType: 'bed_cloud', primary: '#eef7ff', accent: '#9bd0ff', pillow: '#fff6d6' },
  },
  {
    id: 'bed_gold',
    name: '황금 왕자 침대',
    icon: '👑',
    category: 'bedroom',
    drawerTab: 'floor',
    layer: 'floor',
    price: 1200,
    unique: false,
    isBed: true,
    gridW: 2,
    gridD: 3,
    heightM: 0.72,
    interact: 'bounce',
    style: { meshType: 'bed_royal', primary: '#f2c14e', accent: '#c92a2a', pillow: '#fff3bf' },
  },

  // ======================== 2. 이불 스킨 (4종) ========================
  {
    id: 'blanket_white',
    name: '기본 하양 이불',
    icon: '⬜',
    category: 'bedding',
    drawerTab: 'bedding',
    layer: 'bedding',
    price: 0,
    unique: true,
    isDefault: true,
    style: { pattern: 'solid', primary: '#f8f9fa', accent: '#dee2e6' },
  },
  {
    id: 'blanket_star',
    name: '별빛 이불',
    icon: '🌟',
    category: 'bedding',
    drawerTab: 'bedding',
    layer: 'bedding',
    price: 150,
    unique: true,
    style: { pattern: 'stars', primary: '#2b4c8c', accent: '#ffd43b' },
  },
  {
    id: 'blanket_dino',
    name: '공룡 이불',
    icon: '🦕',
    category: 'bedding',
    drawerTab: 'bedding',
    layer: 'bedding',
    price: 250,
    unique: true,
    style: { pattern: 'stripes', primary: '#40a05b', accent: '#b2f2bb' },
  },
  {
    id: 'blanket_phoenix',
    name: '불사조 이불',
    icon: '🔥',
    category: 'bedding',
    drawerTab: 'bedding',
    layer: 'bedding',
    price: 600,
    unique: true,
    style: { pattern: 'flame', primary: '#d9480f', accent: '#ffd43b' },
  },

  // ======================== 3. 수납·가구 (5종) ========================
  {
    id: 'wardrobe_wood',
    name: '나무 장농',
    icon: '🚪',
    category: 'furniture',
    drawerTab: 'floor',
    layer: 'floor',
    price: 250,
    unique: false,
    gridW: 2,
    gridD: 1,
    heightM: 1.65,
    interact: null,
    style: { meshType: 'wardrobe', primary: '#a66d3f', accent: '#ffd43b', doorLine: '#7a4d28' },
  },
  {
    id: 'wardrobe_marble',
    name: '올림포스 대리석 장농',
    icon: '🏛️',
    category: 'furniture',
    drawerTab: 'floor',
    layer: 'floor',
    price: 700,
    unique: false,
    gridW: 2,
    gridD: 1,
    heightM: 1.75,
    interact: 'sparkle',
    style: { meshType: 'wardrobe_temple', primary: '#f1f3f5', accent: '#f5b82e', doorLine: '#ced4da' },
  },
  {
    id: 'desk_study',
    name: '공부 책상',
    icon: '📚',
    category: 'furniture',
    drawerTab: 'floor',
    layer: 'floor',
    price: 200,
    unique: false,
    gridW: 2,
    gridD: 1,
    heightM: 0.78,
    interact: null,
    style: { meshType: 'desk', primary: '#d4a373', accent: '#4dabf7', bookColor: '#ff6b6b' },
  },
  {
    id: 'sofa_mini',
    name: '미니 소파',
    icon: '🛋️',
    category: 'furniture',
    drawerTab: 'floor',
    layer: 'floor',
    price: 350,
    unique: false,
    gridW: 2,
    gridD: 1,
    heightM: 0.72,
    interact: 'bounce',
    style: { meshType: 'sofa', primary: '#ff8787', accent: '#ffe3e3', legColor: '#6b4423' },
  },
  {
    id: 'trophy_case',
    name: '트로피 진열장',
    icon: '🏆',
    category: 'furniture',
    drawerTab: 'floor',
    layer: 'floor',
    price: 900,
    unique: false,
    gridW: 2,
    gridD: 1,
    heightM: 1.5,
    interact: 'sparkle',
    style: { meshType: 'trophy_case', primary: '#5c4033', accent: '#ffd43b', glass: '#d0ebff' },
  },

  // ======================== 4. 벽장식 (5종) ========================
  {
    id: 'clock_round',
    name: '원형 벽시계',
    icon: '🕒',
    category: 'wall',
    drawerTab: 'wall',
    layer: 'wall',
    price: 120,
    unique: false,
    gridW: 1,
    gridD: 1,
    heightM: 0.45,
    defaultY: 1.55,
    interact: 'chime',
    style: { meshType: 'clock_round', primary: '#ffffff', accent: '#339af0', handColor: '#212529' },
  },
  {
    id: 'clock_cuckoo',
    name: '뻐꾸기 시계',
    icon: '🕰️',
    category: 'wall',
    drawerTab: 'wall',
    layer: 'wall',
    price: 350,
    unique: false,
    gridW: 1,
    gridD: 1,
    heightM: 0.6,
    defaultY: 1.55,
    interact: 'chime',
    style: { meshType: 'clock_cuckoo', primary: '#9c5a2d', accent: '#ff922b', roof: '#c92a2a' },
  },
  {
    id: 'mirror_oval',
    name: '타원 벽거울',
    icon: '🪞',
    category: 'wall',
    drawerTab: 'wall',
    layer: 'wall',
    price: 180,
    unique: false,
    gridW: 1,
    gridD: 1,
    heightM: 0.68,
    defaultY: 1.55,
    interact: 'sparkle',
    style: { meshType: 'mirror_oval', primary: '#d8b4fe', glassTop: '#e7f5ff', glassBottom: '#a5d8ff' },
  },
  {
    id: 'mirror_gold',
    name: '황금 신전 거울',
    icon: '✨',
    category: 'wall',
    drawerTab: 'wall',
    layer: 'wall',
    price: 550,
    unique: false,
    gridW: 1,
    gridD: 1,
    heightM: 0.85,
    defaultY: 1.55,
    interact: 'sparkle',
    style: { meshType: 'mirror_gold', primary: '#f5b82e', glassTop: '#fff9db', glassBottom: '#74c0fc' },
  },
  {
    id: 'window_olympus',
    name: '올림포스 창문',
    icon: '🪟',
    category: 'wall',
    drawerTab: 'wall',
    layer: 'wall',
    price: 300,
    unique: false,
    gridW: 2,
    gridD: 1,
    heightM: 0.85,
    defaultY: 1.55,
    interact: null,
    style: { meshType: 'window_arch', primary: '#ffffff', skyTop: '#74c0fc', skyBottom: '#d0ebff' },
  },

  // ======================== 5. 러그·벽지·바닥재 (유료 3종 + 기본 2종) ========================
  {
    id: 'rug_cloud',
    name: '구름 러그',
    icon: '🫧',
    category: 'theme',
    drawerTab: 'floor',
    layer: 'rug',
    price: 200,
    unique: false,
    gridW: 3,
    gridD: 2,
    heightM: 0.02,
    interact: null,
    style: { meshType: 'rug_cloud', primary: '#e7f5ff', accent: '#a5d8ff' },
  },
  {
    id: 'wall_cream',
    name: '기본 크림 벽지',
    icon: '🧱',
    category: 'theme',
    drawerTab: 'theme',
    layer: 'wallpaper',
    price: 0,
    unique: true,
    isDefault: true,
    style: { pattern: 'stripe_soft', primary: '#fff4e6', accent: '#ffe8cc' },
  },
  {
    id: 'wall_space',
    name: '우주 벽지',
    icon: '🌌',
    category: 'theme',
    drawerTab: 'theme',
    layer: 'wallpaper',
    price: 400,
    unique: true,
    style: { pattern: 'space', primary: '#1b1f4b', accent: '#ffd43b' },
  },
  {
    id: 'floor_oak',
    name: '기본 오크 바닥',
    icon: '🪵',
    category: 'theme',
    drawerTab: 'theme',
    layer: 'flooring',
    price: 0,
    unique: true,
    isDefault: true,
    style: { pattern: 'wood_plank', primary: '#d9a97c', accent: '#b88454' },
  },
  {
    id: 'floor_marble',
    name: '대리석 바닥',
    icon: '⬜',
    category: 'theme',
    drawerTab: 'theme',
    layer: 'flooring',
    price: 450,
    unique: true,
    style: { pattern: 'marble_tile', primary: '#f8f9fa', accent: '#ced4da' },
  },
];

// 빠른 ID 조회용 맵
export const ITEM_MAP = Object.fromEntries(MYHOME_ITEMS.map((item) => [item.id, item]));

export function getItemById(itemId) {
  return ITEM_MAP[itemId] || null;
}

export function getItemsByShopTab(tabId) {
  return MYHOME_ITEMS.filter((item) => item.category === tabId);
}

export function getItemsByDrawerTab(tabId) {
  if (tabId === 'all') return MYHOME_ITEMS;
  return MYHOME_ITEMS.filter((item) => item.drawerTab === tabId);
}

export function getRoomLevelConfig(level) {
  return ROOM_LEVELS.find((r) => r.level === level) || ROOM_LEVELS[0];
}

/**
 * 회전값(rot: 0~3)을 반영한 실제 점유 격자 크기 반환
 * rot 1(90°) 또는 3(270°)일 때 가로·깊이 스왑
 */
export function getFootprint(itemId, rot = 0) {
  const item = getItemById(itemId);
  if (!item || !item.gridW) return { w: 1, d: 1 };
  const isRotated = rot % 2 === 1;
  return {
    w: isRotated ? item.gridD : item.gridW,
    d: isRotated ? item.gridW : item.gridD,
  };
}

/**
 * 신규 유저 기본 세이브 상태 (초기 무료 테마·이불 + 웰컴 선물 1세트 지급 옵션)
 */
export function createInitialMyHomeState(includeStarterGift = true) {
  const inventory = {
    blanket_white: 1,
    wall_cream: 1,
    floor_oak: 1,
  };

  if (includeStarterGift) {
    inventory.bed_basic = 1;
    inventory.clock_round = 1;
  }

  return {
    roomLevel: 1,
    wallpaperId: MYHOME_CONFIG.DEFAULT_WALLPAPER_ID,
    floorId: MYHOME_CONFIG.DEFAULT_FLOOR_ID,
    inventory,
    roomHeroes: [],
    placed: includeStarterGift
      ? [
          {
            uid: 'starter_bed',
            itemId: 'bed_basic',
            surface: 'floor',
            gx: 0,
            gz: 0,
            gy: 0,
            rot: 0,
            skinId: MYHOME_CONFIG.DEFAULT_BEDDING_ID,
          },
          {
            uid: 'starter_clock',
            itemId: 'clock_round',
            surface: 'wall_north',
            gx: 3,
            gz: 0,
            gy: 1.55,
            rot: 0,
          },
        ]
      : [],
  };
}
