/* =========================================================
 * js/world/playground-catalog.js · 포켓몬 야외 놀이터 기구 9종 카탈로그 & 3D 빌더
 * - 완전 독립 모듈 (myhome/* 의존성 없음)
 * - 1:1 실측 비율 (치비 영웅 ~1.2m · 3D 포켓몬 1.05~1.65m 기준)
 * - 기본 5종: 트램펄린(무료 스타터) · 미끄럼틀 · 그네 · 볼풀장 · 벤치
 * - 확장 4종: 시소 · 회전 뺑뺑이 · 스프링 목마 · 미니 회전목마
 * ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { toonMat, disposeObject3D } from './three-utils.js?v=20261207l';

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

/* ---------- 3D 기구 개별 빌더 (실측 1:1 · 모바일 경량화) ---------- */

function buildTrampolineMesh() {
  const group = new THREE.Group();
  group.name = 'PG_Trampoline';

  const legMat = toonMat(0x334155, { metal: 0.35, rough: 0.4 });
  const padMat = toonMat(0x06B6D4);
  const stripeMat = toonMat(0xFACC15);
  const matMeshMat = toonMat(0x1E293B, { rough: 0.78 });
  const starMat = toonMat(0xFDE047, { emissive: 0xF59E0B, emissiveIntensity: 0.25 });

  // 6개의 튼튼한 다리
  const legGeo = new THREE.CylinderGeometry(0.055, 0.065, 0.42, 8);
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const leg = new THREE.Mesh(legGeo, legMat);
    leg.position.set(Math.cos(ang) * 0.78, 0.21, Math.sin(ang) * 0.78);
    leg.castShadow = true;
    group.add(leg);
  }

  // 안전 패드 테두리 (도넛 형태)
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.125, 10, 24), padMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.42;
  rim.castShadow = true;
  rim.receiveShadow = true;
  group.add(rim);

  // 노란 포인트 띠 4개
  const bandGeo = new THREE.BoxGeometry(0.16, 0.26, 0.26);
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const band = new THREE.Mesh(bandGeo, stripeMat);
    band.position.set(Math.cos(ang) * 0.84, 0.42, Math.sin(ang) * 0.84);
    band.rotation.y = -ang;
    group.add(band);
  }

  // 탄성 매트 (애니메이션 대상)
  const bounceGroup = new THREE.Group();
  bounceGroup.position.y = 0.41;
  const matDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.06, 20), matMeshMat);
  matDisc.receiveShadow = true;
  const starDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.072, 5), starMat);
  bounceGroup.add(matDisc, starDisc);
  group.add(bounceGroup);

  const animParts = { bounceGroup, pulse: 0 };
  const update = (t, dt, activeCount) => {
    if (activeCount > 0) {
      animParts.pulse = Math.min(1, animParts.pulse + dt * 5);
    } else {
      animParts.pulse = Math.max(0, animParts.pulse - dt * 3);
    }
    const dip = Math.sin(t * 9.5) * 0.055 * animParts.pulse;
    bounceGroup.position.y = 0.41 - Math.max(0, dip);
    bounceGroup.scale.set(1 + dip * 0.25, 1, 1 + dip * 0.25);
  };

  return { group, animParts, update };
}

function buildSlideMesh() {
  const group = new THREE.Group();
  group.name = 'PG_Slide';

  const frameMat = toonMat(0x2563EB);
  const deckMat = toonMat(0xFEF08A);
  const railMat = toonMat(0xEF4444);
  const chuteMat = toonMat(0xFACC15, { rough: 0.35 });
  const stepMat = toonMat(0x38BDF8);
  const padMat = toonMat(0x10B981);

  // 상단 플랫폼 기둥 4개 (중심 약간 뒤쪽 z = -0.45)
  const postGeo = new THREE.BoxGeometry(0.14, 1.85, 0.14);
  const postCoords = [
    [-0.58, 0.925, -0.82],
    [0.58, 0.925, -0.82],
    [-0.58, 0.925, -0.05],
    [0.58, 0.925, -0.05]
  ];
  for (const [px, py, pz] of postCoords) {
    const p = new THREE.Mesh(postGeo, frameMat);
    p.position.set(px, py, pz);
    p.castShadow = true;
    group.add(p);
  }

  // 상단 발판 (y = 1.42)
  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.14, 0.88), deckMat);
  deck.position.set(0, 1.42, -0.43);
  deck.castShadow = true;
  deck.receiveShadow = true;
  group.add(deck);

  // 상단 안전 난간 (좌/우)
  const topRailGeo = new THREE.BoxGeometry(0.1, 0.12, 0.88);
  for (const sx of [-0.58, 0.58]) {
    const r = new THREE.Mesh(topRailGeo, railMat);
    r.position.set(sx, 1.82, -0.43);
    group.add(r);
  }

  // 계단 (뒤쪽 -Z에서 올라감)
  const stairRailGeo = new THREE.BoxGeometry(0.1, 0.12, 1.45);
  for (const sx of [-0.46, 0.46]) {
    const sr = new THREE.Mesh(stairRailGeo, railMat);
    sr.position.set(sx, 0.78, -1.04);
    sr.rotation.x = 0.88;
    sr.castShadow = true;
    group.add(sr);
  }
  const stepGeo = new THREE.BoxGeometry(0.86, 0.09, 0.24);
  for (let i = 0; i < 4; i++) {
    const step = new THREE.Mesh(stepGeo, stepMat);
    const frac = (i + 1) / 5;
    step.position.set(0, frac * 1.38, -1.35 + frac * 0.62);
    step.castShadow = true;
    step.receiveShadow = true;
    group.add(step);
  }

  // 미끄럼 경사판 (+Z 방향으로 내려옴)
  const chuteLen = 1.98;
  const chuteAngle = 0.66;
  const chute = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.1, chuteLen), chuteMat);
  chute.position.set(0, 0.82, 0.62);
  chute.rotation.x = chuteAngle;
  chute.castShadow = true;
  chute.receiveShadow = true;
  group.add(chute);

  // 미끄럼틀 양옆 가드
  const guardGeo = new THREE.BoxGeometry(0.1, 0.24, chuteLen);
  for (const sx of [-0.48, 0.48]) {
    const g = new THREE.Mesh(guardGeo, railMat);
    g.position.set(sx, 0.9, 0.62);
    g.rotation.x = chuteAngle;
    g.castShadow = true;
    group.add(g);
  }

  // 하단 착지 매트 & 지지대
  const landSupport = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.26, 0.18), frameMat);
  landSupport.position.set(0, 0.13, 1.34);
  const landMat = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.06, 0.56), padMat);
  landMat.position.set(0, 0.03, 1.24);
  landMat.receiveShadow = true;
  group.add(landSupport, landMat);

  // 상단 장식 깃발
  const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 6), frameMat);
  flagPole.position.set(0.58, 2.12, -0.05);
  const flagCloth = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.04), toonMat(0xFB7185));
  flagCloth.position.set(0.78, 2.24, -0.05);
  group.add(flagPole, flagCloth);

  const animParts = { flagCloth };
  const update = (t) => {
    flagCloth.rotation.y = Math.sin(t * 3.8) * 0.22;
  };

  return { group, animParts, update };
}

function buildSwingMesh() {
  const group = new THREE.Group();
  group.name = 'PG_Swing';

  const poleMat = toonMat(0xEF4444);
  const barMat = toonMat(0xFACC15);
  const chainMat = toonMat(0x94A3B8, { metal: 0.45, rough: 0.35 });
  const seatMats = [toonMat(0x38BDF8), toonMat(0xFB7185)];

  const topY = 2.18;
  // 양쪽 A자 프레임 (x = -1.25, +1.25)
  const legGeo = new THREE.CylinderGeometry(0.065, 0.075, 2.38, 8);
  for (const sx of [-1.22, 1.22]) {
    const frontLeg = new THREE.Mesh(legGeo, poleMat);
    frontLeg.position.set(sx, 1.1, 0.42);
    frontLeg.rotation.x = -0.34;
    frontLeg.castShadow = true;

    const backLeg = new THREE.Mesh(legGeo, poleMat);
    backLeg.position.set(sx, 1.1, -0.42);
    backLeg.rotation.x = 0.34;
    backLeg.castShadow = true;

    const crossTie = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.1), barMat);
    crossTie.position.set(sx, 0.72, 0);

    group.add(frontLeg, backLeg, crossTie);
  }

  // 상단 가로대
  const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 2.7, 10), barMat);
  topBar.rotation.z = Math.PI / 2;
  topBar.position.y = topY;
  topBar.castShadow = true;
  group.add(topBar);

  // 2개 그네 좌석 피벗
  const seatPivots = [];
  const seatXs = [-0.62, 0.62];
  const drop = 1.56;
  const ropeGeo = new THREE.CylinderGeometry(0.024, 0.024, drop, 6);
  const seatGeo = new THREE.BoxGeometry(0.62, 0.09, 0.36);

  seatXs.forEach((sx, idx) => {
    const pivot = new THREE.Group();
    pivot.position.set(sx, topY, 0);

    const ropeL = new THREE.Mesh(ropeGeo, chainMat);
    ropeL.position.set(-0.24, -drop * 0.5, 0);
    const ropeR = new THREE.Mesh(ropeGeo, chainMat);
    ropeR.position.set(0.24, -drop * 0.5, 0);

    const seat = new THREE.Mesh(seatGeo, seatMats[idx % seatMats.length]);
    seat.position.set(0, -drop, 0);
    seat.castShadow = true;

    pivot.add(ropeL, ropeR, seat);
    group.add(pivot);
    seatPivots.push(pivot);
  });

  const animParts = {
    seatPivots,
    seatAngles: [0, 0],
    seatActive: [false, false]
  };

  const update = (t, dt, activeCount, seatStates) => {
    for (let i = 0; i < seatPivots.length; i++) {
      const isActive = Array.isArray(seatStates) ? !!seatStates[i] : (activeCount > i);
      const targetAmp = isActive ? 0.56 : 0.06;
      const freq = isActive ? 2.85 : 1.35;
      const targetRot = Math.sin(t * freq + i * 1.4) * targetAmp;
      animParts.seatAngles[i] += (targetRot - animParts.seatAngles[i]) * Math.min(1, dt * 8);
      seatPivots[i].rotation.x = animParts.seatAngles[i];
    }
  };

  return { group, animParts, update };
}

function buildBallpitMesh() {
  const group = new THREE.Group();
  group.name = 'PG_Ballpit';

  const wallMat = toonMat(0xF472B6);
  const rimMat = toonMat(0xFDF2F8);
  const floorMat = toonMat(0x38BDF8);

  // 바닥 쿠션
  const baseFloor = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.12, 2.68), floorMat);
  baseFloor.position.y = 0.06;
  baseFloor.receiveShadow = true;
  group.add(baseFloor);

  // 4면 푹신한 쿠션 벽
  const wallH = 0.54;
  const wallT = 0.24;
  const wallSpan = 2.82;
  const wallNSGeo = new THREE.BoxGeometry(wallSpan, wallH, wallT);
  const wallEWGeo = new THREE.BoxGeometry(wallT, wallH, wallSpan - wallT * 2);

  const wallN = new THREE.Mesh(wallNSGeo, wallMat);
  wallN.position.set(0, wallH * 0.5, -1.29);
  const wallS = new THREE.Mesh(wallNSGeo, wallMat);
  wallS.position.set(0, wallH * 0.5, 1.29);
  const wallW = new THREE.Mesh(wallEWGeo, wallMat);
  wallW.position.set(-1.29, wallH * 0.5, 0);
  const wallE = new THREE.Mesh(wallEWGeo, wallMat);
  wallE.position.set(1.29, wallH * 0.5, 0);

  // 상단 흰색 둥근 쿠션 림
  const rimNSGeo = new THREE.BoxGeometry(wallSpan + 0.04, 0.1, wallT + 0.04);
  const rimEWGeo = new THREE.BoxGeometry(wallT + 0.04, 0.1, wallSpan - wallT * 2);
  const rimN = new THREE.Mesh(rimNSGeo, rimMat);
  rimN.position.set(0, wallH + 0.03, -1.29);
  const rimS = new THREE.Mesh(rimNSGeo, rimMat);
  rimS.position.set(0, wallH + 0.03, 1.29);
  const rimW = new THREE.Mesh(rimEWGeo, rimMat);
  rimW.position.set(-1.29, wallH + 0.03, 0);
  const rimE = new THREE.Mesh(rimEWGeo, rimMat);
  rimE.position.set(1.29, wallH + 0.03, 0);

  [wallN, wallS, wallW, wallE].forEach((m) => { m.castShadow = true; m.receiveShadow = true; });
  group.add(wallN, wallS, wallW, wallE, rimN, rimS, rimW, rimE);

  // 알록달록 컬러 볼 36개 (경량 저폴리곤 구)
  const ballColors = [0xEF4444, 0xFACC15, 0x38BDF8, 0x4ADE80, 0xA855F7, 0xFB923C, 0xFFFFFF];
  const ballMats = ballColors.map((c) => toonMat(c, { rough: 0.32 }));
  const ballGeo = new THREE.SphereGeometry(0.165, 8, 6);
  const balls = [];
  for (let gx = 0; gx < 6; gx++) {
    for (let gz = 0; gz < 6; gz++) {
      const idx = gx * 6 + gz;
      const bx = -0.96 + gx * 0.385 + Math.sin(idx * 2.1) * 0.05;
      const bz = -0.96 + gz * 0.385 + Math.cos(idx * 1.7) * 0.05;
      const by = 0.24 + ((idx % 3) * 0.045);
      const b = new THREE.Mesh(ballGeo, ballMats[idx % ballMats.length]);
      b.position.set(bx, by, bz);
      b.userData._baseY = by;
      b.userData._phase = idx * 0.73;
      group.add(b);
      balls.push(b);
    }
  }

  const animParts = { balls };
  const update = (t, dt, activeCount) => {
    const amp = activeCount > 0 ? 0.075 : 0.014;
    const spd = activeCount > 0 ? 6.8 : 2.2;
    for (let i = 0; i < balls.length; i++) {
      const b = balls[i];
      b.position.y = b.userData._baseY + Math.sin(t * spd + b.userData._phase) * amp;
    }
  };

  return { group, animParts, update };
}

function buildBenchMesh() {
  const group = new THREE.Group();
  group.name = 'PG_Bench';

  const woodMat = toonMat(0xD97706);
  const woodLight = toonMat(0xF59E0B);
  const ironMat = toonMat(0x334155, { metal: 0.4, rough: 0.42 });

  // 좌판 나무 판자 2개
  const plankGeo = new THREE.BoxGeometry(1.74, 0.08, 0.26);
  const seat1 = new THREE.Mesh(plankGeo, woodLight);
  seat1.position.set(0, 0.44, 0.14);
  seat1.castShadow = true;
  seat1.receiveShadow = true;
  const seat2 = new THREE.Mesh(plankGeo, woodMat);
  seat2.position.set(0, 0.44, -0.14);
  seat2.castShadow = true;
  seat2.receiveShadow = true;

  // 등받이 나무 판자 2개 (-Z 쪽)
  const back1 = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.18, 0.07), woodLight);
  back1.position.set(0, 0.84, -0.34);
  back1.rotation.x = -0.16;
  back1.castShadow = true;
  const back2 = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.16, 0.07), woodMat);
  back2.position.set(0, 0.63, -0.30);
  back2.rotation.x = -0.16;
  back2.castShadow = true;

  group.add(seat1, seat2, back1, back2);

  // 양쪽 철제 다리 & 팔걸이
  const legGeo = new THREE.BoxGeometry(0.1, 0.44, 0.62);
  const backPostGeo = new THREE.BoxGeometry(0.09, 0.56, 0.09);
  const armGeo = new THREE.BoxGeometry(0.1, 0.07, 0.58);

  for (const sx of [-0.74, 0.74]) {
    const leg = new THREE.Mesh(legGeo, ironMat);
    leg.position.set(sx, 0.22, 0);
    leg.castShadow = true;

    const backPost = new THREE.Mesh(backPostGeo, ironMat);
    backPost.position.set(sx, 0.7, -0.31);
    backPost.rotation.x = -0.16;

    const arm = new THREE.Mesh(armGeo, ironMat);
    arm.position.set(sx, 0.64, -0.02);

    group.add(leg, backPost, arm);
  }

  return { group, animParts: {}, update: () => {} };
}

function buildSeesawMesh() {
  const group = new THREE.Group();
  group.name = 'PG_Seesaw';

  const baseMat = toonMat(0x334155, { metal: 0.3, rough: 0.48 });
  const fulcrumMat = toonMat(0x2563EB);
  const plankMat = toonMat(0xF97316);
  const stripeMat = toonMat(0xFDE047);
  const seatLMat = toonMat(0xEF4444);
  const seatRMat = toonMat(0x38BDF8);
  const handleMat = toonMat(0xF8FAFC, { metal: 0.35, rough: 0.35 });
  const bumperMat = toonMat(0x1E293B);

  // 바닥 지지대 + 중앙 삼각 받침대
  const basePlate = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.1, 0.72), baseMat);
  basePlate.position.y = 0.05;
  basePlate.receiveShadow = true;
  group.add(basePlate);

  const standL = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.62, 4), fulcrumMat);
  standL.position.set(0, 0.34, -0.22);
  standL.rotation.y = Math.PI / 4;
  standL.scale.set(1.0, 1.0, 0.35);
  standL.castShadow = true;
  const standR = standL.clone();
  standR.position.z = 0.22;
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.62, 10), handleMat);
  axle.rotation.x = Math.PI / 2;
  axle.position.y = 0.56;
  group.add(standL, standR, axle);

  // 양쪽 바닥 고무 완충 타이어
  const padGeo = new THREE.CylinderGeometry(0.18, 0.22, 0.14, 12);
  for (const sx of [-1.05, 1.05]) {
    const pad = new THREE.Mesh(padGeo, bumperMat);
    pad.position.set(sx, 0.07, 0);
    pad.receiveShadow = true;
    group.add(pad);
  }

  // 시소 판자 피벗 (y = 0.56)
  const beamPivot = new THREE.Group();
  beamPivot.position.set(0, 0.56, 0);

  const plank = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.11, 0.42), plankMat);
  plank.castShadow = true;
  plank.receiveShadow = true;
  const centerStripe = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.44), stripeMat);
  beamPivot.add(plank, centerStripe);

  // 좌·우 좌석, 손잡이, 탑승 앵커
  const seatAnchors = [];
  const sideSpecs = [
    { sx: -1.02, hx: -0.68, mat: seatLMat },
    { sx: 1.02, hx: 0.68, mat: seatRMat }
  ];
  const handlePostGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.36, 8);
  const handleBarGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.38, 8);

  sideSpecs.forEach((sp) => {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.09, 0.46), sp.mat);
    seat.position.set(sp.sx, 0.09, 0);
    seat.castShadow = true;
    beamPivot.add(seat);

    const hPost = new THREE.Mesh(handlePostGeo, handleMat);
    hPost.position.set(sp.hx, 0.22, 0);
    hPost.castShadow = true;
    const hBar = new THREE.Mesh(handleBarGeo, stripeMat);
    hBar.rotation.x = Math.PI / 2;
    hBar.position.set(sp.hx, 0.39, 0);
    beamPivot.add(hPost, hBar);

    const bumper = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 10), bumperMat);
    bumper.position.set(sp.sx, -0.09, 0);
    beamPivot.add(bumper);

    const anchor = new THREE.Object3D();
    anchor.position.set(sp.sx, 0.14, 0);
    beamPivot.add(anchor);
    seatAnchors.push(anchor);
  });

  group.add(beamPivot);

  const animParts = { beamPivot, seatAnchors, tiltAngle: 0 };
  const update = (t, dt, activeCount, seatStates) => {
    const leftOn = Array.isArray(seatStates) && !!seatStates[0];
    const rightOn = Array.isArray(seatStates) && !!seatStates[1];
    let target = Math.sin(t * 1.15) * 0.04;
    if (leftOn && rightOn) {
      target = Math.sin(t * 2.85) * 0.27;
    } else if (leftOn) {
      target = 0.17 + Math.sin(t * 3.8) * 0.095;
    } else if (rightOn) {
      target = -0.17 + Math.sin(t * 3.8) * 0.095;
    } else if (activeCount > 0) {
      target = Math.sin(t * 2.85) * 0.24;
    }
    animParts.tiltAngle += (target - animParts.tiltAngle) * Math.min(1, dt * 7.5);
    beamPivot.rotation.z = animParts.tiltAngle;
  };

  return { group, animParts, update };
}

function buildSpinnerMesh() {
  const group = new THREE.Group();
  group.name = 'PG_Spinner';

  const baseMat = toonMat(0x334155, { metal: 0.35, rough: 0.45 });
  const deckMat = toonMat(0xEDE9FE);
  const rimMat = toonMat(0x8B5CF6);
  const poleMat = toonMat(0xF8FAFC, { metal: 0.35, rough: 0.32 });
  const wheelMat = toonMat(0xEF4444);
  const wedgeColors = [0x38BDF8, 0xFACC15, 0xF472B6, 0x4ADE80, 0xFB923C, 0xA855F7];
  const seatColors = [0xEF4444, 0x38BDF8, 0xFACC15];

  // 바닥 고정 축 받침
  const basePedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.16, 14), baseMat);
  basePedestal.position.y = 0.08;
  basePedestal.receiveShadow = true;
  group.add(basePedestal);

  // 회전 원판 그룹
  const spinPivot = new THREE.Group();
  spinPivot.position.y = 0.16;

  const deck = new THREE.Mesh(new THREE.CylinderGeometry(1.26, 1.3, 0.12, 24), deckMat);
  deck.position.y = 0.06;
  deck.castShadow = true;
  deck.receiveShadow = true;
  spinPivot.add(deck);

  const outerRim = new THREE.Mesh(new THREE.TorusGeometry(1.26, 0.075, 8, 28), rimMat);
  outerRim.rotation.x = Math.PI / 2;
  outerRim.position.y = 0.11;
  spinPivot.add(outerRim);

  // 6분할 무지개 포인트 타일
  const tileGeo = new THREE.BoxGeometry(0.32, 0.03, 0.86);
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const tile = new THREE.Mesh(tileGeo, toonMat(wedgeColors[i]));
    tile.position.set(Math.sin(ang) * 0.68, 0.125, Math.cos(ang) * 0.68);
    tile.rotation.y = ang;
    spinPivot.add(tile);
  }

  // 중앙 핸들 기둥 + 원형 핸들
  const centerPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.86, 10), poleMat);
  centerPost.position.y = 0.48;
  centerPost.castShadow = true;
  const wheelRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.052, 8, 20), wheelMat);
  wheelRing.rotation.x = Math.PI / 2;
  wheelRing.position.y = 0.90;
  wheelRing.castShadow = true;
  const spokeA = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.045, 0.06), poleMat);
  spokeA.position.y = 0.90;
  const spokeB = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.045, 0.62), poleMat);
  spokeB.position.y = 0.90;
  spinPivot.add(centerPost, wheelRing, spokeA, spokeB);

  // 3개 외곽 안전 손잡이 + 3개 쿠션 좌석 & 앵커
  const seatAnchors = [];
  const railPostGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.62, 8);
  const seatGeo = new THREE.CylinderGeometry(0.28, 0.3, 0.08, 14);
  const slotAngles = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];

  slotAngles.forEach((ang, idx) => {
    const sx = Math.sin(ang) * 0.84;
    const sz = Math.cos(ang) * 0.84;
    const seat = new THREE.Mesh(seatGeo, toonMat(seatColors[idx]));
    seat.position.set(sx, 0.15, sz);
    seat.castShadow = true;
    spinPivot.add(seat);

    const anchor = new THREE.Object3D();
    anchor.position.set(sx, 0.18, sz);
    spinPivot.add(anchor);
    seatAnchors.push(anchor);

    // 좌석 사이 안전 바 (60도 오프셋)
    const railAng = ang + Math.PI / 3;
    const rx = Math.sin(railAng) * 1.15;
    const rz = Math.cos(railAng) * 1.15;
    const post = new THREE.Mesh(railPostGeo, poleMat);
    post.position.set(rx, 0.42, rz);
    post.castShadow = true;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.055, 0.055), toonMat(seatColors[idx]));
    bar.position.set(rx, 0.72, rz);
    bar.rotation.y = railAng;
    spinPivot.add(post, bar);
  });

  group.add(spinPivot);

  const animParts = { spinPivot, seatAnchors, spinAngle: 0, spinSpeed: 0.2 };
  const update = (t, dt, activeCount) => {
    const targetSpeed = activeCount > 0 ? (1.65 + Math.min(2, activeCount - 1) * 0.25) : 0.22;
    animParts.spinSpeed += (targetSpeed - animParts.spinSpeed) * Math.min(1, dt * 3.2);
    animParts.spinAngle = (animParts.spinAngle + animParts.spinSpeed * dt) % (Math.PI * 2);
    spinPivot.rotation.y = animParts.spinAngle;
  };

  return { group, animParts, update };
}

function buildSpringHorseMesh() {
  const group = new THREE.Group();
  group.name = 'PG_SpringHorse';

  const padMat = toonMat(0x10B981);
  const springMat = toonMat(0x94A3B8, { metal: 0.55, rough: 0.3 });
  const bodyMat = toonMat(0xFACC15);
  const earTipMat = toonMat(0x1E293B);
  const cheekMat = toonMat(0xEF4444);
  const saddleMat = toonMat(0xEF4444);
  const handleMat = toonMat(0x38BDF8);
  const eyeMat = toonMat(0x0F172A);

  // 바닥 안전 패드
  const basePad = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.08, 16), padMat);
  basePad.position.y = 0.04;
  basePad.receiveShadow = true;
  group.add(basePad);

  // 코일 스프링 3단
  const coilGeo = new THREE.TorusGeometry(0.14, 0.036, 8, 16);
  for (let i = 0; i < 3; i++) {
    const coil = new THREE.Mesh(coilGeo, springMat);
    coil.rotation.x = Math.PI / 2 + (i % 2 === 0 ? 0.08 : -0.08);
    coil.position.y = 0.13 + i * 0.085;
    group.add(coil);
  }

  // 흔들리는 피카츄 테마 목마 본체 피벗
  const rockPivot = new THREE.Group();
  rockPivot.position.set(0, 0.34, 0);

  // 몸통 & 안장
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.32, 0.68), bodyMat);
  body.position.set(0, 0.16, 0);
  body.castShadow = true;
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.08, 0.32), saddleMat);
  saddle.position.set(0, 0.31, -0.04);
  saddle.castShadow = true;
  rockPivot.add(body, saddle);

  // 발판 페그 (좌/우)
  const footBar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.56, 8), handleMat);
  footBar.rotation.z = Math.PI / 2;
  footBar.position.set(0, 0.06, 0.06);
  rockPivot.add(footBar);

  // 목 & 귀여운 머리 (+Z 앞쪽)
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.3), bodyMat);
  head.position.set(0, 0.44, 0.26);
  head.castShadow = true;
  rockPivot.add(head);

  // 눈 & 빨간 볼터치
  const eyeGeo = new THREE.SphereGeometry(0.032, 8, 6);
  const cheekGeo = new THREE.SphereGeometry(0.042, 8, 6);
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(eyeGeo, eyeMat);
    eye.position.set(sx * 0.09, 0.48, 0.41);
    const cheek = new THREE.Mesh(cheekGeo, cheekMat);
    cheek.position.set(sx * 0.13, 0.40, 0.39);
    rockPivot.add(eye, cheek);

    // 뾰족한 피카츄 귀 + 검정 끝부분
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.24, 6), bodyMat);
    ear.position.set(sx * 0.13, 0.67, 0.24);
    ear.rotation.z = -sx * 0.28;
    ear.castShadow = true;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.09, 6), earTipMat);
    tip.position.set(sx * 0.16, 0.76, 0.24);
    tip.rotation.z = -sx * 0.28;
    rockPivot.add(ear, tip);
  }

  // 앞 손잡이 바
  const gripBar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.48, 8), handleMat);
  gripBar.rotation.z = Math.PI / 2;
  gripBar.position.set(0, 0.45, 0.14);
  rockPivot.add(gripBar);

  // 번개 꼬리 (-Z 뒤쪽)
  const tailA = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.12), bodyMat);
  tailA.position.set(0, 0.30, -0.38);
  tailA.rotation.x = -0.45;
  const tailB = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 0.14), toonMat(0xF59E0B));
  tailB.position.set(0, 0.44, -0.46);
  tailB.rotation.x = 0.25;
  rockPivot.add(tailA, tailB);

  const seatAnchor = new THREE.Object3D();
  seatAnchor.position.set(0, 0.34, -0.04);
  rockPivot.add(seatAnchor);

  group.add(rockPivot);

  const animParts = { rockPivot, seatAnchor, rockAngle: 0, pulse: 0 };
  const update = (t, dt, activeCount) => {
    const targetPulse = activeCount > 0 ? 1 : 0;
    animParts.pulse += (targetPulse - animParts.pulse) * Math.min(1, dt * 6.0);
    const amp = 0.04 + animParts.pulse * 0.30;
    const freq = activeCount > 0 ? 5.2 : 1.9;
    const targetRot = Math.sin(t * freq) * amp;
    animParts.rockAngle += (targetRot - animParts.rockAngle) * Math.min(1, dt * 10);
    rockPivot.rotation.x = animParts.rockAngle;
    rockPivot.position.y = 0.34 + Math.abs(Math.sin(t * freq)) * 0.04 * animParts.pulse;
  };

  return { group, animParts, update };
}

function buildCarouselMesh() {
  const group = new THREE.Group();
  group.name = 'PG_Carousel';

  const stepMat = toonMat(0xF8FAFC);
  const goldMat = toonMat(0xFACC15, { metal: 0.35, rough: 0.32 });
  const floorMat = toonMat(0xFDE68A);
  const columnMat = toonMat(0xEC4899);
  const roofPinkMat = toonMat(0xF472B6);
  const roofWhiteMat = toonMat(0xFFFFFF);
  const bulbMat = toonMat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.85 });
  const poleMat = toonMat(0xFDE047, { metal: 0.45, rough: 0.28 });

  // 바닥 원형 계단 받침 (4x4m 랜드마크)
  const baseStep = new THREE.Mesh(new THREE.CylinderGeometry(1.88, 1.96, 0.22, 24), stepMat);
  baseStep.position.y = 0.11;
  baseStep.receiveShadow = true;
  baseStep.castShadow = true;
  const baseRim = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.06, 8, 28), goldMat);
  baseRim.rotation.x = Math.PI / 2;
  baseRim.position.y = 0.22;
  group.add(baseStep, baseRim);

  // 회전 본체 피벗
  const carouselPivot = new THREE.Group();
  carouselPivot.position.y = 0.22;

  const deck = new THREE.Mesh(new THREE.CylinderGeometry(1.78, 1.82, 0.08, 24), floorMat);
  deck.position.y = 0.04;
  deck.receiveShadow = true;
  carouselPivot.add(deck);

  // 중앙 화려한 기둥
  const centerCol = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 2.38, 12), columnMat);
  centerCol.position.y = 1.22;
  centerCol.castShadow = true;
  const colRingBot = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.055, 8, 18), goldMat);
  colRingBot.rotation.x = Math.PI / 2;
  colRingBot.position.y = 0.25;
  const colRingMid = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.05, 8, 18), goldMat);
  colRingMid.rotation.x = Math.PI / 2;
  colRingMid.position.y = 1.25;
  carouselPivot.add(centerCol, colRingBot, colRingMid);

  // 줄무늬 서커스 캐노피 지붕
  const canopyBaseY = 2.42;
  const roofCone = new THREE.Mesh(new THREE.ConeGeometry(1.94, 0.92, 16), roofPinkMat);
  roofCone.position.y = canopyBaseY + 0.46;
  roofCone.castShadow = true;
  carouselPivot.add(roofCone);

  const eaveBand = new THREE.Mesh(new THREE.CylinderGeometry(1.92, 1.94, 0.22, 20), roofWhiteMat);
  eaveBand.position.y = canopyBaseY - 0.06;
  eaveBand.castShadow = true;
  carouselPivot.add(eaveBand);

  // 지붕 장식 깃발/별 장식 & 8개 반짝 전구
  const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), bulbMat);
  finial.position.y = canopyBaseY + 1.04;
  carouselPivot.add(finial);

  const bulbGeo = new THREE.SphereGeometry(0.075, 8, 6);
  const bulbs = [];
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const b = new THREE.Mesh(bulbGeo, bulbMat);
    b.position.set(Math.sin(ang) * 1.93, canopyBaseY - 0.06, Math.cos(ang) * 1.93);
    carouselPivot.add(b);
    bulbs.push(b);

    // 처마 포인트 세모 장식
    const scallop = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.14, 0.08),
      i % 2 === 0 ? roofPinkMat : goldMat
    );
    scallop.position.set(Math.sin(ang) * 1.90, canopyBaseY - 0.20, Math.cos(ang) * 1.90);
    scallop.rotation.y = ang;
    carouselPivot.add(scallop);
  }

  // 4개 기둥 + 승강하는 파스텔 목마 4마리 + 탑승 앵커
  const horseSpecs = [
    { x: 0, z: 1.22, yaw: Math.PI / 2, body: 0xFB7185, mane: 0xFEF08A, saddle: 0x2563EB },
    { x: 1.22, z: 0, yaw: Math.PI, body: 0x38BDF8, mane: 0xFFFFFF, saddle: 0xEF4444 },
    { x: 0, z: -1.22, yaw: -Math.PI / 2, body: 0x4ADE80, mane: 0xFEF08A, saddle: 0x9333EA },
    { x: -1.22, z: 0, yaw: 0, body: 0xFACC15, mane: 0xFB7185, saddle: 0x10B981 }
  ];

  const poleGeo = new THREE.CylinderGeometry(0.042, 0.042, 2.34, 8);
  const horseGroups = [];
  const seatAnchors = [];

  horseSpecs.forEach((sp, idx) => {
    const pole = new THREE.Mesh(poleGeo, poleMat);
    pole.position.set(sp.x, 1.2, sp.z);
    pole.castShadow = true;
    carouselPivot.add(pole);

    const hGrp = new THREE.Group();
    hGrp.position.set(sp.x, 0.72, sp.z);
    hGrp.rotation.y = sp.yaw;

    const hBodyMat = toonMat(sp.body);
    const hManeMat = toonMat(sp.mane);
    const hSaddleMat = toonMat(sp.saddle);

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.68), hBodyMat);
    torso.castShadow = true;
    const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.08, 0.30), hSaddleMat);
    saddle.position.set(0, 0.14, -0.02);
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.32, 0.18), hBodyMat);
    neck.position.set(0, 0.24, 0.28);
    neck.rotation.x = 0.26;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.18, 0.28), hBodyMat);
    head.position.set(0, 0.40, 0.38);
    head.castShadow = true;
    const mane = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.30, 0.10), hManeMat);
    mane.position.set(0, 0.28, 0.18);
    mane.rotation.x = 0.26;
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.26, 0.12), hManeMat);
    tail.position.set(0, -0.04, -0.38);
    tail.rotation.x = 0.35;

    // 4개 말 다리 (앞다리 살짝 들고 뛰는 포즈)
    const legGeo = new THREE.BoxGeometry(0.08, 0.28, 0.08);
    for (const sx of [-0.1, 0.1]) {
      const fLeg = new THREE.Mesh(legGeo, hBodyMat);
      fLeg.position.set(sx, -0.22, 0.22);
      fLeg.rotation.x = -0.38;
      const bLeg = new THREE.Mesh(legGeo, hBodyMat);
      bLeg.position.set(sx, -0.24, -0.22);
      bLeg.rotation.x = 0.24;
      hGrp.add(fLeg, bLeg);
    }

    hGrp.add(torso, saddle, neck, head, mane, tail);

    const anchor = new THREE.Object3D();
    anchor.position.set(0, 0.20, -0.02);
    hGrp.add(anchor);

    carouselPivot.add(hGrp);
    horseGroups.push({ group: hGrp, phase: idx * (Math.PI * 0.5) });
    seatAnchors.push(anchor);
  });

  group.add(carouselPivot);

  const animParts = {
    carouselPivot,
    horseGroups,
    seatAnchors,
    spinAngle: 0,
    spinSpeed: 0.28
  };

  const update = (t, dt, activeCount) => {
    const targetSpeed = activeCount > 0 ? 0.92 : 0.28;
    animParts.spinSpeed += (targetSpeed - animParts.spinSpeed) * Math.min(1, dt * 3.0);
    animParts.spinAngle = (animParts.spinAngle + animParts.spinSpeed * dt) % (Math.PI * 2);
    carouselPivot.rotation.y = animParts.spinAngle;

    const bobAmp = activeCount > 0 ? 0.22 : 0.07;
    const bobFreq = activeCount > 0 ? 2.9 : 1.5;
    for (let i = 0; i < horseGroups.length; i++) {
      const hg = horseGroups[i];
      hg.group.position.y = 0.72 + Math.sin(t * bobFreq + hg.phase) * bobAmp;
    }
    bulbMat.emissiveIntensity = 0.65 + Math.sin(t * 4.5) * 0.28;
  };

  return { group, animParts, update };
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
