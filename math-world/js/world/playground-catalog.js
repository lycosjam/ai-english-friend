/* =========================================================
 * js/world/playground-catalog.js · 포켓몬 야외 놀이터 기구 9종 카탈로그 & 3D 빌더 퍼사드
 * - 하위 빌더: js/world/playground/(items-active.js, items-play.js, items-carousel.js)
 * - 완전 독립 모듈 (myhome/* 의존성 없음)
 * - 1:1 실측 비율 (치비 영웅 ~1.2m · 3D 포켓몬 1.05~1.65m 기준)
 * - 기본 5종: 트램펄린(무료 스타터) · 미끄럼틀 · 그네 · 볼풀장 · 벤치
 * - 확장 4종: 시소 · 회전 뺑뺑이 · 스프링 목마 · 미니 회전목마
 * ========================================================= */
import { disposeObject3D } from './three-utils.js?v=20261207l';
import {
  buildTrampolineMesh,
  buildSlideMesh,
  buildSwingMesh,
  buildBallpitMesh
} from './playground/items-active.js?v=20261230a';
import {
  buildBenchMesh,
  buildSeesawMesh,
  buildSpinnerMesh,
  buildSpringHorseMesh
} from './playground/items-play.js?v=20261230a';
import { buildCarouselMesh } from './playground/items-carousel.js?v=20261230a';

const WorldApp = (window.WorldApp = window.WorldApp || {});

export const PLAYGROUND_GRID_SIZE = 20;
export const PLAYGROUND_GRID_HALF = PLAYGROUND_GRID_SIZE / 2;

export const PLAYGROUND_CATALOG = [
  {
    id: 'trampoline',
    name: '트램펄린',
    icon: '🤸',
    category: 'play',
    layer: 'object',
    price: 0,
    starterFree: true,
    starterQty: 1,
    footprint: { w: 2, d: 2 },
    colliderHeight: 0.44,
    walkable: false,
    accentColor: 0x06B6D4,
    description: '통통 높이 점프하는 신나는 원형 트램펄린!',
    interaction: {
      type: 'bounce',
      ico: '🤸',
      label: '트램펄린 타기!',
      guide: '🤸 트램펄린 위에서 통통 점프하며 놀아 보자!',
      radius: 2.15,
      duration: 6.5,
      surfaceY: 0.44,
      jumpHeight: 1.35,
      slots: [
        { id: 'center', localPos: [0, 0.44, 0], faceAngle: 0 },
        { id: 'side', localPos: [0.42, 0.44, -0.25], faceAngle: 0.4 }
      ]
    }
  },
  {
    id: 'slide',
    name: '미끄럼틀',
    icon: '🛝',
    category: 'play',
    layer: 'object',
    price: 150,
    starterFree: false,
    starterQty: 0,
    footprint: { w: 2, d: 3 },
    colliderHeight: 1.85,
    walkable: false,
    accentColor: 0xF59E0B,
    description: '계단으로 올라가 슝~ 미끄러지는 무지개 미끄럼틀!',
    interaction: {
      type: 'slide',
      ico: '🛝',
      label: '미끄럼틀 타기!',
      guide: '🛝 계단으로 올라가 슝~ 미끄럼틀을 타 보자!',
      radius: 2.55,
      duration: 5.5,
      climbStart: [0, 0, -1.25],
      topPos: [0, 1.48, -0.42],
      slideEnd: [0, 0.16, 1.28],
      exitPos: [0, 0, 1.65],
      slots: [
        { id: 'chute', localPos: [0, 1.48, -0.42], faceAngle: 0 }
      ]
    }
  },
  {
    id: 'swing',
    name: '그네',
    icon: '🎠',
    category: 'play',
    layer: 'object',
    price: 200,
    starterFree: false,
    starterQty: 0,
    footprint: { w: 3, d: 2 },
    colliderHeight: 2.3,
    walkable: false,
    accentColor: 0xEF4444,
    description: '바람을 가르며 흔들흔들 2인용 그네!',
    interaction: {
      type: 'swing',
      ico: '🎠',
      label: '그네 타기!',
      guide: '🎠 그네에 앉아 앞뒤로 신나게 흔들어 보자!',
      radius: 2.45,
      duration: 7.5,
      pivotY: 2.18,
      seatDrop: 1.56,
      maxSwingRad: 0.56,
      slots: [
        { id: 'left', seatIndex: 0, localPos: [-0.62, 0.62, 0], faceAngle: 0 },
        { id: 'right', seatIndex: 1, localPos: [0.62, 0.62, 0], faceAngle: 0 }
      ]
    }
  },
  {
    id: 'ballpit',
    name: '볼풀장',
    icon: '🎈',
    category: 'play',
    layer: 'object',
    price: 250,
    starterFree: false,
    starterQty: 0,
    footprint: { w: 3, d: 3 },
    colliderHeight: 0.6,
    walkable: false,
    accentColor: 0xEC4899,
    description: '알록달록 공이 가득한 말랑말랑 볼풀장!',
    interaction: {
      type: 'swim',
      ico: '🎈',
      label: '볼풀장 들어가기!',
      guide: '🎈 알록달록 공 속으로 풍덩 들어가 놀아 보자!',
      radius: 2.65,
      duration: 7.5,
      surfaceY: 0.24,
      slots: [
        { id: 'p0', localPos: [-0.58, 0.24, -0.42], faceAngle: 0.5 },
        { id: 'p1', localPos: [0.58, 0.24, -0.22], faceAngle: -0.6 },
        { id: 'p2', localPos: [0.02, 0.24, 0.55], faceAngle: Math.PI }
      ]
    }
  },
  {
    id: 'bench',
    name: '벤치',
    icon: '🪑',
    category: 'rest',
    layer: 'object',
    price: 80,
    starterFree: false,
    starterQty: 0,
    footprint: { w: 2, d: 1 },
    colliderHeight: 0.92,
    walkable: false,
    accentColor: 0xD97706,
    description: '잠시 앉아 쉬면서 친구들과 수다 떠는 나무 벤치!',
    interaction: {
      type: 'sit',
      ico: '🪑',
      label: '벤치에 앉기',
      guide: '🪑 나무 벤치에 앉아 잠시 숨을 고르며 쉬어 보자!',
      radius: 1.95,
      duration: 6.5,
      slots: [
        { id: 'left', localPos: [-0.46, 0.48, 0.06], faceAngle: 0 },
        { id: 'right', localPos: [0.46, 0.48, 0.06], faceAngle: 0 }
      ]
    }
  },
  {
    id: 'seesaw',
    name: '시소',
    icon: '⚖️',
    category: 'play',
    layer: 'object',
    price: 180,
    starterFree: false,
    starterQty: 0,
    footprint: { w: 3, d: 1 },
    colliderHeight: 0.96,
    walkable: false,
    accentColor: 0xF97316,
    description: '친구와 마주 앉아 오르락내리락 신나는 시소!',
    interaction: {
      type: 'seesaw',
      ico: '⚖️',
      label: '시소 타기!',
      guide: '⚖️ 친구와 마주 앉아 오르락내리락 시소를 타 보자!',
      radius: 2.35,
      duration: 7.5,
      pivotY: 0.56,
      slots: [
        { id: 'left', seatIndex: 0, localPos: [-1.02, 0.66, 0], faceAngle: Math.PI / 2 },
        { id: 'right', seatIndex: 1, localPos: [1.02, 0.66, 0], faceAngle: -Math.PI / 2 }
      ]
    }
  },
  {
    id: 'spinner',
    name: '회전 뺑뺑이',
    icon: '🌀',
    category: 'play',
    layer: 'object',
    price: 320,
    starterFree: false,
    starterQty: 0,
    footprint: { w: 3, d: 3 },
    colliderHeight: 1.05,
    walkable: false,
    accentColor: 0x8B5CF6,
    description: '손잡이를 잡고 빙글빙글 돌아가는 3인용 회전 뺑뺑이!',
    interaction: {
      type: 'spin',
      ico: '🌀',
      label: '회전 뺑뺑이 타기!',
      guide: '🌀 손잡이를 꼭 잡고 빙글빙글 회전 뺑뺑이를 타 보자!',
      radius: 2.65,
      duration: 7.5,
      slots: [
        { id: 's0', seatIndex: 0, localPos: [0, 0.32, 0.84], faceAngle: Math.PI },
        { id: 's1', seatIndex: 1, localPos: [0.73, 0.32, -0.42], faceAngle: -Math.PI / 3 },
        { id: 's2', seatIndex: 2, localPos: [-0.73, 0.32, -0.42], faceAngle: Math.PI / 3 }
      ]
    }
  },
  {
    id: 'springhorse',
    name: '스프링 목마',
    icon: '🐴',
    category: 'play',
    layer: 'object',
    price: 120,
    starterFree: false,
    starterQty: 0,
    footprint: { w: 1, d: 1 },
    colliderHeight: 1.05,
    walkable: false,
    accentColor: 0xFACC15,
    description: '피카츄 귀가 달린 앞뒤로 까딱까딱 스프링 흔들목마!',
    interaction: {
      type: 'rock',
      ico: '🐴',
      label: '스프링 목마 타기!',
      guide: '🐴 앞뒤로 까딱까딱 신나는 스프링 목마를 타 보자!',
      radius: 1.85,
      duration: 6.5,
      slots: [
        { id: 'saddle', seatIndex: 0, localPos: [0, 0.62, -0.04], faceAngle: 0 }
      ]
    }
  },
  {
    id: 'carousel',
    name: '미니 회전목마',
    icon: '🎪',
    category: 'play',
    layer: 'object',
    price: 450,
    starterFree: false,
    starterQty: 0,
    footprint: { w: 4, d: 4 },
    colliderHeight: 2.85,
    walkable: false,
    accentColor: 0xEC4899,
    description: '반짝이는 지붕 아래 최대 4명이 함께 타는 미니 회전목마!',
    interaction: {
      type: 'carousel',
      ico: '🎪',
      label: '회전목마 타기!',
      guide: '🎪 반짝이는 미니 회전목마에 올라 친구들과 함께 돌아 보자!',
      radius: 3.15,
      duration: 8.5,
      slots: [
        { id: 'h0', seatIndex: 0, localPos: [0, 0.96, 1.22], faceAngle: Math.PI / 2 },
        { id: 'h1', seatIndex: 1, localPos: [1.22, 0.96, 0], faceAngle: Math.PI },
        { id: 'h2', seatIndex: 2, localPos: [0, 0.96, -1.22], faceAngle: -Math.PI / 2 },
        { id: 'h3', seatIndex: 3, localPos: [-1.22, 0.96, 0], faceAngle: 0 }
      ]
    }
  }
];

export const PLAYGROUND_CATALOG_MAP = Object.create(null);
for (const item of PLAYGROUND_CATALOG) {
  PLAYGROUND_CATALOG_MAP[item.id] = item;
}

export function getPlaygroundItem(itemId) {
  return PLAYGROUND_CATALOG_MAP[String(itemId || '')] || null;
}

export function getPlaygroundCatalogList() {
  return PLAYGROUND_CATALOG.slice();
}

export function normalizeRotSteps(rot) {
  const n = Math.floor(Number(rot) || 0);
  return ((n % 4) + 4) % 4;
}

export function getRotatedFootprint(itemOrId, rot = 0) {
  const item = typeof itemOrId === 'string' ? getPlaygroundItem(itemOrId) : itemOrId;
  if (!item) return { w: 1, d: 1 };
  const r = normalizeRotSteps(rot);
  const baseW = Math.max(1, Math.floor(item.footprint.w || 1));
  const baseD = Math.max(1, Math.floor(item.footprint.d || 1));
  return (r % 2 === 1) ? { w: baseD, d: baseW } : { w: baseW, d: baseD };
}

export function gridToWorldCenter(gx, gz, fw, fd) {
  return {
    wx: -PLAYGROUND_GRID_HALF + gx + fw * 0.5,
    wz: -PLAYGROUND_GRID_HALF + gz + fd * 0.5
  };
}

export function worldToGridOrigin(wx, wz, fw, fd) {
  const rawGx = Math.round(wx + PLAYGROUND_GRID_HALF - fw * 0.5);
  const rawGz = Math.round(wz + PLAYGROUND_GRID_HALF - fd * 0.5);
  return {
    gx: Math.max(0, Math.min(PLAYGROUND_GRID_SIZE - fw, rawGx)),
    gz: Math.max(0, Math.min(PLAYGROUND_GRID_SIZE - fd, rawGz))
  };
}

export function localToWorldPoint(localArr, centerWx, centerWz, rotSteps) {
  const lx = Number(localArr[0]) || 0;
  const ly = Number(localArr[1]) || 0;
  const lz = Number(localArr[2]) || 0;
  const rad = normalizeRotSteps(rotSteps) * (Math.PI / 2);
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  // Three.js rotation.y convention: x' = x*cos + z*sin, z' = -x*sin + z*cos
  return {
    x: centerWx + lx * cos + lz * sin,
    y: ly,
    z: centerWz - lx * sin + lz * cos
  };
}

export function getItemWorldSlots(itemOrId, placement) {
  const item = typeof itemOrId === 'string' ? getPlaygroundItem(itemOrId) : itemOrId;
  if (!item || !placement) return [];
  const rot = normalizeRotSteps(placement.rot);
  const fp = getRotatedFootprint(item, rot);
  const { wx, wz } = gridToWorldCenter(placement.gx, placement.gz, fp.w, fp.d);
  const rad = rot * (Math.PI / 2);
  const slots = (item.interaction && item.interaction.slots) || [];
  return slots.map((slot, idx) => {
    const p = localToWorldPoint(slot.localPos, wx, wz, rot);
    return {
      index: idx,
      id: slot.id || ('slot_' + idx),
      seatIndex: slot.seatIndex,
      x: p.x,
      y: p.y,
      z: p.z,
      faceAngle: (slot.faceAngle || 0) + rad
    };
  });
}

export function getItemWorldMeta(itemOrId, placement) {
  const item = typeof itemOrId === 'string' ? getPlaygroundItem(itemOrId) : itemOrId;
  if (!item || !placement) return null;
  const rot = normalizeRotSteps(placement.rot);
  const fp = getRotatedFootprint(item, rot);
  const { wx, wz } = gridToWorldCenter(placement.gx, placement.gz, fp.w, fp.d);
  const inter = item.interaction || {};
  const meta = {
    itemId: item.id,
    wx,
    wz,
    fw: fp.w,
    fd: fp.d,
    rot,
    rotRad: rot * (Math.PI / 2),
    slots: getItemWorldSlots(item, placement)
  };
  if (inter.climbStart) meta.climbStart = localToWorldPoint(inter.climbStart, wx, wz, rot);
  if (inter.topPos) meta.topPos = localToWorldPoint(inter.topPos, wx, wz, rot);
  if (inter.slideEnd) meta.slideEnd = localToWorldPoint(inter.slideEnd, wx, wz, rot);
  if (inter.exitPos) meta.exitPos = localToWorldPoint(inter.exitPos, wx, wz, rot);
  return meta;
}

const BUILDERS = {
  trampoline: buildTrampolineMesh,
  slide: buildSlideMesh,
  swing: buildSwingMesh,
  ballpit: buildBallpitMesh,
  bench: buildBenchMesh,
  seesaw: buildSeesawMesh,
  spinner: buildSpinnerMesh,
  springhorse: buildSpringHorseMesh,
  carousel: buildCarouselMesh
};

export function buildPlaygroundItemMesh(itemId, opts = {}) {
  const def = getPlaygroundItem(itemId);
  const builder = def && BUILDERS[def.id];
  if (!builder) return null;

  const built = builder();
  const root = built.group;
  root.userData.playgroundItemId = def.id;
  if (opts.uid) root.userData.playgroundUid = opts.uid;

  // 재질 원본 상태 백업 (프리뷰 고스트 모드 복원용)
  const matOriginals = new Map();
  root.traverse((obj) => {
    if (!obj.isMesh || !obj.material) return;
    obj.userData.playgroundItemId = def.id;
    if (opts.uid) obj.userData.playgroundUid = opts.uid;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    mats.forEach((m) => {
      if (!m || matOriginals.has(m)) return;
      matOriginals.set(m, {
        transparent: !!m.transparent,
        opacity: m.opacity != null ? m.opacity : 1,
        emissiveHex: m.emissive ? m.emissive.getHex() : 0x000000,
        emissiveIntensity: m.emissiveIntensity || 0
      });
    });
  });

  function setPreviewMode(mode) {
    matOriginals.forEach((orig, mat) => {
      if (mode === 'valid') {
        mat.transparent = true;
        mat.opacity = 0.76;
        if (mat.emissive) {
          mat.emissive.setHex(0x22C55E);
          mat.emissiveIntensity = 0.38;
        }
      } else if (mode === 'invalid') {
        mat.transparent = true;
        mat.opacity = 0.65;
        if (mat.emissive) {
          mat.emissive.setHex(0xEF4444);
          mat.emissiveIntensity = 0.52;
        }
      } else {
        mat.transparent = orig.transparent;
        mat.opacity = orig.opacity;
        if (mat.emissive) {
          mat.emissive.setHex(orig.emissiveHex);
          mat.emissiveIntensity = orig.emissiveIntensity;
        }
      }
      mat.needsUpdate = true;
    });
  }

  return {
    itemDef: def,
    group: root,
    animParts: built.animParts,
    update: built.update,
    setPreviewMode,
    dispose() {
      disposeObject3D(root);
    }
  };
}

WorldApp.playgroundCatalog = {
  GRID_SIZE: PLAYGROUND_GRID_SIZE,
  GRID_HALF: PLAYGROUND_GRID_HALF,
  ITEMS: PLAYGROUND_CATALOG,
  MAP: PLAYGROUND_CATALOG_MAP,
  getItem: getPlaygroundItem,
  getList: getPlaygroundCatalogList,
  normalizeRotSteps,
  getRotatedFootprint,
  gridToWorldCenter,
  worldToGridOrigin,
  localToWorldPoint,
  getItemWorldSlots,
  getItemWorldMeta,
  buildMesh: buildPlaygroundItemMesh
};
