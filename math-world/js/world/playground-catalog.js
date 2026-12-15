/* =========================================================
 * js/world/playground-catalog.js · 포켓몬 야외 놀이터 1차 MVP 기구 6종 카탈로그 & 3D 빌더
 * - 완전 독립 모듈 (myhome/* 의존성 없음)
 * - 1:1 실측 비율 (치비 영웅 ~1.2m · 3D 포켓몬 1.05~1.65m 기준)
 * - 핵심 6종: 트램펄린(무료 스타터) · 미끄럼틀 · 그네 · 볼풀장 · 벤치 · 폼매트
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
    id: 'foam_mat',
    name: '폼매트',
    icon: '🧩',
    category: 'floor',
    layer: 'floor',
    price: 60,
    starterFree: false,
    starterQty: 0,
    footprint: { w: 2, d: 2 },
    colliderHeight: 0,
    walkable: true,
    accentColor: 0x8B5CF6,
    description: '알록달록 푹신한 퍼즐 놀이 매트! 위에 기구도 놓을 수 있어요.',
    interaction: {
      type: 'lounge',
      ico: '🧩',
      label: '매트에서 쉬기',
      guide: '🧩 푹신한 폼매트 위에서 뒹굴뒹굴 쉬어 보자!',
      radius: 1.9,
      duration: 5.5,
      surfaceY: 0.06,
      slots: [
        { id: 'm0', localPos: [-0.42, 0.06, -0.32], faceAngle: 0.3 },
        { id: 'm1', localPos: [0.42, 0.06, 0.32], faceAngle: -0.4 }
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

function buildFoamMatMesh() {
  const group = new THREE.Group();
  group.name = 'PG_FoamMat';

  const tileColors = [0xFDA4AF, 0x93C5FD, 0xFDE047, 0x86EFAC];
  const tileGeo = new THREE.BoxGeometry(0.95, 0.06, 0.95);
  const coords = [
    [-0.49, -0.49],
    [0.49, -0.49],
    [-0.49, 0.49],
    [0.49, 0.49]
  ];

  coords.forEach(([tx, tz], i) => {
    const tile = new THREE.Mesh(tileGeo, toonMat(tileColors[i], { rough: 0.8 }));
    tile.position.set(tx, 0.03, tz);
    tile.receiveShadow = true;
    group.add(tile);
  });

  // 중앙 흰색 별 쿠션 장식
  const centerStar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.068, 5),
    toonMat(0xFFFFFF, { rough: 0.75 })
  );
  centerStar.position.y = 0.034;
  centerStar.receiveShadow = true;
  group.add(centerStar);

  return { group, animParts: {}, update: () => {} };
}

const BUILDERS = {
  trampoline: buildTrampolineMesh,
  slide: buildSlideMesh,
  swing: buildSwingMesh,
  ballpit: buildBallpitMesh,
  bench: buildBenchMesh,
  foam_mat: buildFoamMatMesh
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
