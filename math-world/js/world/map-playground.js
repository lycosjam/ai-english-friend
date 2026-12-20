/* =========================================================
 * js/world/map-playground.js · 포켓몬 야외 놀이터 3D 맵 빌더 & 설치/상호작용 컨트롤러
 * - 완전 독립 모듈 (myhome/* 의존성 없음)
 * - map-hub.js와 동일한 3층 쌍둥이 섬 (바다 150×150 · 모래 27.5×27.5 · 잔디 25×25 · bounds 11.4)
 * - 중앙 20×20 1m 격자 배치 · 기구 9종 실시간 렌더링 · 임시 배치/바닥 드래그/회전/완료 UX
 * - 영웅 & 포켓몬 공용 기구 슬롯 예약 및 실시간 기구 애니메이션 연동
 * ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { createLabelSprite, toonMat, buildVoxelTree, disposeObject3D } from './three-utils.js?v=20261207l';
import {
  PLAYGROUND_GRID_SIZE,
  PLAYGROUND_GRID_HALF,
  getPlaygroundItem,
  normalizeRotSteps,
  getRotatedFootprint,
  gridToWorldCenter,
  getItemWorldMeta,
  buildPlaygroundItemMesh
} from './playground-catalog.js?v=20261218c';
import {
  PORTAL_KEEPOUT_RECT,
  HOUSE_KEEPOUT_RECT,
  loadPlaygroundData,
  canPlaceAt,
  findNearestValidGrid,
  snapWorldToGrid,
  placePlaygroundItem,
  movePlacedItem,
  removePlacedItem
} from './playground-store.js?v=20261220a';

const GROUND_PLANE = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const _tmpRaycaster = new THREE.Raycaster();
const _tmpNdc = new THREE.Vector2();
const _tmpHit = new THREE.Vector3();

function buildGridOverlay() {
  const overlay = new THREE.Group();
  overlay.name = 'PlaygroundGridOverlay';
  overlay.visible = false;

  const half = PLAYGROUND_GRID_HALF;
  const positions = [];
  for (let i = 0; i <= PLAYGROUND_GRID_SIZE; i++) {
    const coord = -half + i;
    // Z 방향 선 (x 고정)
    positions.push(coord, 0.03, -half, coord, 0.03, half);
    // X 방향 선 (z 고정)
    positions.push(-half, 0.03, coord, half, 0.03, coord);
  }
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  const lineMat = new THREE.LineBasicMaterial({
    color: 0xFFFFFF,
    transparent: true,
    opacity: 0.42
  });
  const lines = new THREE.LineSegments(lineGeo, lineMat);
  overlay.add(lines);

  // 외곽 테두리 강조
  const borderPositions = [
    -half, 0.04, -half, half, 0.04, -half,
    half, 0.04, -half, half, 0.04, half,
    half, 0.04, half, -half, 0.04, half,
    -half, 0.04, half, -half, 0.04, -half
  ];
  const borderGeo = new THREE.BufferGeometry();
  borderGeo.setAttribute('position', new THREE.Float32BufferAttribute(borderPositions, 3));
  const borderMat = new THREE.LineBasicMaterial({
    color: 0xFEF08A,
    transparent: true,
    opacity: 0.85
  });
  overlay.add(new THREE.LineSegments(borderGeo, borderMat));

  // 남쪽 귀환 포털 배치 금지 구역 표시
  const kw = PORTAL_KEEPOUT_RECT.maxGx - PORTAL_KEEPOUT_RECT.minGx + 1;
  const kd = PORTAL_KEEPOUT_RECT.maxGz - PORTAL_KEEPOUT_RECT.minGz + 1;
  const kc = gridToWorldCenter(PORTAL_KEEPOUT_RECT.minGx, PORTAL_KEEPOUT_RECT.minGz, kw, kd);
  const keepoutPad = new THREE.Mesh(
    new THREE.PlaneGeometry(kw - 0.08, kd - 0.08),
    new THREE.MeshBasicMaterial({
      color: 0xEF4444,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide
    })
  );
  keepoutPad.rotation.x = -Math.PI / 2;
  keepoutPad.position.set(kc.wx, 0.035, kc.wz);
  overlay.add(keepoutPad);

  // 북서쪽 포켓몬 집 배치 금지 구역 표시
  const hw = HOUSE_KEEPOUT_RECT.maxGx - HOUSE_KEEPOUT_RECT.minGx + 1;
  const hd = HOUSE_KEEPOUT_RECT.maxGz - HOUSE_KEEPOUT_RECT.minGz + 1;
  const hc = gridToWorldCenter(HOUSE_KEEPOUT_RECT.minGx, HOUSE_KEEPOUT_RECT.minGz, hw, hd);
  const houseKeepoutPad = new THREE.Mesh(
    new THREE.PlaneGeometry(hw - 0.08, hd - 0.08),
    new THREE.MeshBasicMaterial({
      color: 0xEF4444,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide
    })
  );
  houseKeepoutPad.rotation.x = -Math.PI / 2;
  houseKeepoutPad.position.set(hc.wx, 0.035, hc.wz);
  overlay.add(houseKeepoutPad);

  return overlay;
}

function buildExitPortal() {
  const portalGrp = new THREE.Group();
  portalGrp.name = 'PlaygroundExitPortal';
  portalGrp.position.set(0, 0, 10.65);

  const postMat = toonMat(0x92400E);
  const archMat = toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.35 });
  const padMat = toonMat(0x38BDF8, { emissive: 0x0EA5E9, emissiveIntensity: 0.72 });

  const postL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.0, 0.24), postMat);
  postL.position.set(-1.15, 1.0, 0);
  postL.castShadow = true;
  const postR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.0, 0.24), postMat);
  postR.position.set(1.15, 1.0, 0);
  postR.castShadow = true;

  const arch = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.16, 8, 22, Math.PI), archMat);
  arch.position.set(0, 1.85, 0);

  const pad = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.095, 8, 28), padMat);
  pad.rotation.x = Math.PI / 2;
  pad.position.set(0, 0.07, -1.25);

  const label = createLabelSprite('🏝️ 메인 월드로 돌아가기', {
    bg: 'rgba(14, 116, 144, 0.94)',
    border: '#FEF08A',
    w: 4.1
  });
  label.position.set(0, 3.65, 0);

  portalGrp.add(postL, postR, arch, pad, label);
  return { group: portalGrp, pad };
}

function buildPokemonHouse() {
  const hw = HOUSE_KEEPOUT_RECT.maxGx - HOUSE_KEEPOUT_RECT.minGx + 1;
  const hd = HOUSE_KEEPOUT_RECT.maxGz - HOUSE_KEEPOUT_RECT.minGz + 1;
  const center = gridToWorldCenter(HOUSE_KEEPOUT_RECT.minGx, HOUSE_KEEPOUT_RECT.minGz, hw, hd);
  const hx = center.wx; // -8.0
  const hz = center.wz; // -8.0

  const grp = new THREE.Group();
  grp.name = 'PlaygroundPokemonHouse';
  grp.position.set(hx, 0, hz);

  const deckMat = toonMat(0xD97706, { rough: 0.75 });
  const trimWoodMat = toonMat(0x92400E, { rough: 0.78 });
  const wallMat = toonMat(0xFFFBEB, { rough: 0.72 });
  const roofRedMat = toonMat(0xEF4444, { rough: 0.55 });
  const roofWhiteMat = toonMat(0xF8FAFC, { rough: 0.5 });
  const winGlowMat = toonMat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.55 });
  const rugMat = toonMat(0xFDE68A, { rough: 0.85 });

  // 1) 포근한 나무 데크 바닥 (3.6 × 3.5)
  const deck = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.14, 3.5), deckMat);
  deck.position.set(0, 0.07, 0.05);
  deck.receiveShadow = true;
  deck.castShadow = true;
  grp.add(deck);

  // 실내 포근한 러그
  const rug = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.03, 1.9), rugMat);
  rug.position.set(0, 0.155, -0.35);
  rug.receiveShadow = true;
  grp.add(rug);

  // 2) 개방형 3면 벽 (포켓몬들이 쉬는 모습이 정면에서 잘 보이도록 앞면 오픈)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.85, 0.2), wallMat);
  backWall.position.set(0, 1.06, -1.38);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  grp.add(backWall);

  const sideWallGeo = new THREE.BoxGeometry(0.2, 1.85, 2.3);
  const leftWall = new THREE.Mesh(sideWallGeo, wallMat);
  leftWall.position.set(-1.5, 1.06, -0.32);
  leftWall.castShadow = true;
  leftWall.receiveShadow = true;
  const rightWall = new THREE.Mesh(sideWallGeo, wallMat);
  rightWall.position.set(1.5, 1.06, -0.32);
  rightWall.castShadow = true;
  rightWall.receiveShadow = true;
  grp.add(leftWall, rightWall);

  // 좌·우 노란 불빛 창문
  const winGeo = new THREE.BoxGeometry(0.24, 0.58, 0.68);
  const winL = new THREE.Mesh(winGeo, winGlowMat);
  winL.position.set(-1.5, 1.18, -0.42);
  const winR = new THREE.Mesh(winGeo, winGlowMat);
  winR.position.set(1.5, 1.18, -0.42);
  grp.add(winL, winR);

  // 앞쪽 테라스 기둥 2개 + 상단 들보
  const postGeo = new THREE.BoxGeometry(0.22, 1.85, 0.22);
  const postL = new THREE.Mesh(postGeo, trimWoodMat);
  postL.position.set(-1.5, 1.06, 0.92);
  postL.castShadow = true;
  const postR = new THREE.Mesh(postGeo, trimWoodMat);
  postR.position.set(1.5, 1.06, 0.92);
  postR.castShadow = true;
  const beam = new THREE.Mesh(new THREE.BoxGeometry(3.26, 0.2, 0.24), trimWoodMat);
  beam.position.set(0, 1.94, 0.92);
  beam.castShadow = true;
  grp.add(postL, postR, beam);

  // 3) 빨간 몬스터볼 박공 지붕
  const roofSlopeGeo = new THREE.BoxGeometry(2.15, 0.16, 3.05);
  const roofL = new THREE.Mesh(roofSlopeGeo, roofRedMat);
  roofL.position.set(-0.92, 2.48, -0.2);
  roofL.rotation.z = 0.52;
  roofL.castShadow = true;
  const roofR = new THREE.Mesh(roofSlopeGeo, roofRedMat);
  roofR.position.set(0.92, 2.48, -0.2);
  roofR.rotation.z = -0.52;
  roofR.castShadow = true;
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.22, 3.12), roofWhiteMat);
  ridge.position.set(0, 2.98, -0.2);
  grp.add(roofL, roofR, ridge);

  // 앞면 박공 삼각판 + 몬스터볼 엠블럼
  const gable = new THREE.Mesh(new THREE.ConeGeometry(1.52, 0.95, 4), wallMat);
  gable.rotation.y = Math.PI / 4;
  gable.scale.set(1.05, 1.0, 0.12);
  gable.position.set(0, 2.42, 0.95);
  grp.add(gable);

  const badge = new THREE.Group();
  badge.position.set(0, 2.42, 1.12);
  const bTop = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 16, 1, false, 0, Math.PI), roofRedMat);
  bTop.rotation.x = Math.PI / 2;
  bTop.rotation.z = Math.PI / 2;
  const bBot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 16, 1, false, Math.PI, Math.PI), roofWhiteMat);
  bBot.rotation.x = Math.PI / 2;
  bBot.rotation.z = Math.PI / 2;
  const bBand = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.08, 0.095), toonMat(0x1E293B));
  const bDot = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.11, 12), roofWhiteMat);
  bDot.rotation.x = Math.PI / 2;
  badge.add(bTop, bBot, bBand, bDot);
  grp.add(badge);

  // 4) 굴뚝 + 모락모락 연기 구슬 2개
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.95, 0.42), toonMat(0xB45309));
  chimney.position.set(0.95, 2.85, -0.95);
  chimney.castShadow = true;
  grp.add(chimney);

  const smokeMat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.65 });
  const smokeGeo = new THREE.SphereGeometry(0.18, 8, 6);
  const smokes = [0, 1].map((idx) => {
    const sm = new THREE.Mesh(smokeGeo, smokeMat.clone());
    sm.position.set(0.95, 3.45 + idx * 0.45, -0.95);
    sm.userData._phase = idx * 0.5;
    grp.add(sm);
    return sm;
  });

  // 5) 포근한 둥근 쿠션 침대 3개 (실내 좌/우 + 앞쪽 햇살 테라스)
  const cushionSpecs = [
    { id: 'bed_left', lx: -0.78, lz: -0.48, color: 0xFDA4AF, faceAngle: 0.25 },
    { id: 'bed_right', lx: 0.78, lz: -0.48, color: 0x93C5FD, faceAngle: -0.25 },
    { id: 'bed_porch', lx: 0.0, lz: 0.52, color: 0xFDE047, faceAngle: 0 }
  ];
  const restSlots = [];
  cushionSpecs.forEach((sp, idx) => {
    const cush = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.58, 0.14, 16), toonMat(sp.color, { rough: 0.85 }));
    cush.position.set(sp.lx, 0.21, sp.lz);
    cush.receiveShadow = true;
    const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.4, 0.15, 14), toonMat(0xFFFFFF, { rough: 0.85 }));
    inner.position.set(sp.lx, 0.215, sp.lz);
    grp.add(cush, inner);
    restSlots.push({
      index: idx,
      id: sp.id,
      x: hx + sp.lx,
      y: 0.26,
      z: hz + sp.lz,
      faceAngle: sp.faceAngle
    });
  });

  // 영웅 전용 앞마당 휴식 매트 (포켓몬 3마리가 다 자고 있어도 영웅이 함께 쉴 수 있음)
  const heroRestSlot = {
    index: 3,
    id: 'hero_porch',
    x: hx,
    y: 0.18,
    z: hz + 1.28,
    faceAngle: 0
  };

  // 입구 환영 링 + 간판 라벨
  const porchRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.92, 0.075, 8, 24),
    toonMat(0xFBBF24, { emissive: 0xF59E0B, emissiveIntensity: 0.55 })
  );
  porchRing.rotation.x = Math.PI / 2;
  porchRing.position.set(0, 0.06, 2.08);
  grp.add(porchRing);

  const label = createLabelSprite('🏠 포켓몬 집', {
    bg: 'rgba(220, 38, 38, 0.92)',
    border: '#FEF08A',
    w: 3.1
  });
  label.position.set(0, 3.9, 0);
  grp.add(label);

  const houseColliders = [
    // 뒷벽
    { minX: hx - 1.72, maxX: hx + 1.72, minZ: hz - 1.62, maxZ: hz - 1.15, topY: 2.2 },
    // 왼쪽 벽
    { minX: hx - 1.72, maxX: hx - 1.28, minZ: hz - 1.6, maxZ: hz + 1.05, topY: 2.2 },
    // 오른쪽 벽
    { minX: hx + 1.28, maxX: hx + 1.72, minZ: hz - 1.6, maxZ: hz + 1.05, topY: 2.2 }
  ];

  const meta = {
    wx: hx,
    wz: hz,
    doorPos: { x: hx, z: hz + 2.15 },
    restSlots,
    heroRestSlot,
    colliders: houseColliders
  };

  const update = (t) => {
    porchRing.scale.setScalar(1 + Math.sin(t * 2.8) * 0.05);
    for (const sm of smokes) {
      const cyc = ((t * 0.42 + sm.userData._phase) % 1);
      sm.position.set(
        0.95 + Math.sin(t * 1.6 + sm.userData._phase * 6) * 0.14,
        3.42 + cyc * 1.15,
        -0.95 + Math.cos(t * 1.3) * 0.08
      );
      const sc = 0.65 + cyc * 0.9;
      sm.scale.setScalar(sc);
      sm.material.opacity = Math.sin(cyc * Math.PI) * 0.62;
    }
  };

  return { group: grp, meta, update };
}

function buildPerimeterDecor(parent) {
  // 중앙 20×20 격자(-10 ~ +10) 바깥쪽 외곽(±10.7 ~ ±11.6)에만 나무·꽃·울타리 배치
  const treeCoords = [
    [-11.1, -11.0, 1.05, true],
    [11.1, -11.0, 1.08, true],
    [-11.2, -3.5, 0.92, false],
    [11.2, -3.5, 0.95, false],
    [-11.2, 4.5, 0.95, false],
    [11.2, 4.5, 0.92, false],
    [-11.0, 11.0, 1.0, false],
    [11.0, 11.0, 1.02, false],
    [-4.8, -11.2, 0.92, true],
    [4.8, -11.2, 0.94, true]
  ];
  for (const [tx, tz, sc, pine] of treeCoords) {
    parent.add(buildVoxelTree(tx, tz, sc, pine));
  }

  // 외곽 꽃 장식 (격자 바깥 띠 영역)
  const flowerCols = [0xF472B6, 0xFACC15, 0xFFFFFF, 0xC084FC, 0x38BDF8];
  const flowerGeo = new THREE.BoxGeometry(0.22, 0.22, 0.22);
  const flowerMats = flowerCols.map((c) => toonMat(c));
  const spots = [
    [-10.6, -7.2], [10.6, -7.2], [-10.6, 0.6], [10.6, 0.6],
    [-10.6, 8.2], [10.6, 8.2], [-7.5, -10.7], [7.5, -10.7],
    [-2.4, -10.7], [2.4, -10.7], [-6.8, 10.7], [6.8, 10.7]
  ];
  spots.forEach(([fx, fz], idx) => {
    const fl = new THREE.Mesh(flowerGeo, flowerMats[idx % flowerMats.length]);
    fl.position.set(fx, 0.11, fz);
    parent.add(fl);
  });
}

function buildArenaEntrance() {
  const gateGrp = new THREE.Group();
  gateGrp.name = 'PlaygroundArenaEntrance';
  gateGrp.position.set(0, 0, -10.65);

  const pillarBlue = toonMat(0x2563EB, { rough: 0.42 });
  const pillarWhite = toonMat(0xF8FAFC, { rough: 0.45 });
  const goldMat = toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.48, rough: 0.3, metal: 0.25 });
  const padMat = toonMat(0xF59E0B, { emissive: 0xFACC15, emissiveIntensity: 0.72 });

  // 좌/우 줄무늬 기둥
  [-1.65, 1.65].forEach((px) => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.28, 0.62), goldMat);
    base.position.set(px, 0.14, 0);
    base.castShadow = true;
    const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.85, 0.42), pillarBlue);
    p1.position.set(px, 0.7, 0);
    p1.castShadow = true;
    const p2 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.55, 0.42), pillarWhite);
    p2.position.set(px, 1.4, 0);
    p2.castShadow = true;
    const p3 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.85, 0.42), pillarBlue);
    p3.position.set(px, 2.1, 0);
    p3.castShadow = true;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.22, 0.56), goldMat);
    cap.position.set(px, 2.6, 0);
    gateGrp.add(base, p1, p2, p3, cap);
  });

  // 반짝이는 황금 아치
  const arch = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.2, 10, 26, Math.PI), goldMat);
  arch.position.set(0, 2.55, 0);
  arch.castShadow = true;
  gateGrp.add(arch);

  const innerArch = new THREE.Mesh(
    new THREE.TorusGeometry(1.38, 0.08, 8, 24, Math.PI),
    toonMat(0x38BDF8, { emissive: 0x0EA5E9, emissiveIntensity: 0.6 })
  );
  innerArch.position.set(0, 2.55, 0.08);
  gateGrp.add(innerArch);

  // 아치 상단 트로피 엠블럼
  const trophy = new THREE.Group();
  trophy.position.set(0, 4.32, 0);
  const tCup = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.16, 0.36, 12), goldMat);
  tCup.position.y = 0.22;
  const tBase = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.28), toonMat(0x78350F));
  tBase.position.y = 0.02;
  trophy.add(tCup, tBase);
  gateGrp.add(trophy);

  // 좌/우 응원 깃발
  const flags = [];
  [[-1.85, 0xEF4444], [1.85, 0x38BDF8]].forEach(([fx, col], idx) => {
    const fGrp = new THREE.Group();
    fGrp.position.set(fx, 2.7, 0);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 1.35, 8), pillarWhite);
    pole.position.y = 0.675;
    const pivot = new THREE.Group();
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.36, 0.05), toonMat(col, { emissive: col, emissiveIntensity: 0.2 }));
    cloth.position.set(idx === 0 ? -0.34 : 0.34, 1.12, 0);
    pivot.add(cloth);
    fGrp.add(pole, pivot);
    gateGrp.add(fGrp);
    flags.push(pivot);
  });

  // 바닥 입장 패드 (z = +1.15 -> 월드 z = -9.5)
  const pad = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.1, 8, 28), padMat);
  pad.rotation.x = Math.PI / 2;
  pad.position.set(0, 0.07, 1.15);
  gateGrp.add(pad);

  const padFill = new THREE.Mesh(
    new THREE.CircleGeometry(1.22, 24),
    toonMat(0xFEF08A, { emissive: 0xF59E0B, emissiveIntensity: 0.32, transparent: true, opacity: 0.42 })
  );
  padFill.rotation.x = -Math.PI / 2;
  padFill.position.set(0, 0.045, 1.15);
  gateGrp.add(padFill);

  // 반짝이 별 3개 (상단 회전)
  const stars = [];
  const starGeo = new THREE.OctahedronGeometry(0.18, 0);
  const starMat = toonMat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.85 });
  [-1.05, 0, 1.05].forEach((sx, i) => {
    const sm = new THREE.Mesh(starGeo, starMat);
    sm.position.set(sx, 3.6 + (i === 1 ? 0.38 : 0.15), 0.32);
    sm.userData._baseY = sm.position.y;
    sm.userData._phase = i * 1.4;
    gateGrp.add(sm);
    stars.push(sm);
  });

  const label = createLabelSprite('🏆 포켓몬 챌린지 경기장', {
    bg: 'rgba(30, 58, 138, 0.94)',
    border: '#FACC15',
    w: 4.5
  });
  label.position.set(0, 5.25, 0);
  gateGrp.add(label);

  // 레이캐스트 태그
  gateGrp.traverse((obj) => {
    if (obj.isMesh) obj.userData.isPlaygroundArenaGate = true;
  });

  const update = (t) => {
    pad.scale.setScalar(1 + Math.sin(t * 3.8) * 0.06);
    padFill.material.opacity = 0.32 + Math.sin(t * 3.8) * 0.14;
    trophy.rotation.y = t * 1.6;
    flags.forEach((fp, idx) => {
      fp.rotation.y = Math.sin(t * 5.0 + idx * 1.5) * 0.32;
    });
    stars.forEach((sm) => {
      sm.rotation.y = t * 2.8 + sm.userData._phase;
      sm.position.y = sm.userData._baseY + Math.sin(t * 3.6 + sm.userData._phase) * 0.12;
    });
  };

  return { group: gateGrp, pad, update };
}

export function buildPlaygroundGroup() {
  const grp = new THREE.Group();
  grp.name = 'PlaygroundWorld';

  const interactables = [];
  const animated = [];
  const platforms = [];
  const colliders = [];

  // 1) map-hub.js와 동일한 3층 쌍둥이 섬 (바다 150×150 · 모래 27.5×27.5 · 잔디 25×25)
  const ocean = new THREE.Mesh(
    new THREE.PlaneGeometry(150, 150),
    toonMat(0x38BDF8, { rough: 0.35, metal: 0.1 })
  );
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.y = -0.55;
  grp.add(ocean);

  const sandBase = new THREE.Mesh(new THREE.BoxGeometry(27.5, 1.1, 27.5), toonMat(0xFDE68A));
  sandBase.position.y = -0.62;
  sandBase.receiveShadow = true;
  grp.add(sandBase);

  const grassTop = new THREE.Mesh(new THREE.BoxGeometry(25, 0.5, 25), toonMat(0x4ADE80));
  grassTop.position.y = -0.25;
  grassTop.receiveShadow = true;
  grp.add(grassTop);

  // 중앙 20×20 잔디 톤 살짝 밝은 밭/잔디광장 마감 (경계 인지 보조)
  const playLawn = new THREE.Mesh(
    new THREE.BoxGeometry(20.1, 0.04, 20.1),
    toonMat(0x5EE892, { rough: 0.78 })
  );
  playLawn.position.y = 0.002;
  playLawn.receiveShadow = true;
  grp.add(playLawn);

  // 2) 외곽 공원 소품 + 남쪽 귀환 포털 + 북서쪽 포켓몬 집 + 북쪽 챌린지 경기장 아치
  buildPerimeterDecor(grp);
  const exitPortal = buildExitPortal();
  grp.add(exitPortal.group);

  const arenaEntrance = buildArenaEntrance();
  grp.add(arenaEntrance.group);

  const pokemonHouse = buildPokemonHouse();
  grp.add(pokemonHouse.group);
  const houseActiveActors = new Map(); // actorId -> slotIndex

  animated.push((t) => {
    exitPortal.pad.scale.setScalar(1 + Math.sin(t * 3.4) * 0.06);
    arenaEntrance.update(t);
    pokemonHouse.update(t);
  });

  const EXIT_INTERACTABLE = {
    id: 'playground-exit',
    type: 'exit_playground',
    x: 0,
    z: 9.4,
    radius: 2.1,
    actionIco: '🏝️',
    actionLabel: '메인 월드로 돌아가기',
    guide: '🏝️ 메인 월드(올림포스 허브 섬)로 돌아갈 수 있어!',
    mesh: exitPortal.group
  };

  const ARENA_GATE_INTERACTABLE = {
    id: 'playground-arena-gate',
    type: 'playground_arena_gate',
    x: 0,
    z: -9.5,
    radius: 2.4,
    actionIco: '🏆',
    actionLabel: '챌린지 경기장 (30캐시)',
    guide: '🏆 포켓몬 챌린지 경기장! 눈썰매 & 레이싱에 도전해 보자! (30캐시)',
    mesh: arenaEntrance.group
  };

  const HOUSE_INTERACTABLE = {
    id: 'playground-house',
    type: 'playground_house',
    x: pokemonHouse.meta.doorPos.x,
    z: pokemonHouse.meta.doorPos.z,
    radius: 2.35,
    actionIco: '🏠',
    actionLabel: '포켓몬 집에서 쉬기',
    guide: '🏠 포켓몬 집이야! 포켓몬 친구들이 쉬었다가 놀러 나오는 곳이야!',
    mesh: pokemonHouse.group
  };

  // 3) 20×20 격자 오버레이
  const gridOverlay = buildGridOverlay();
  grp.add(gridOverlay);

  // 4) 설치 기구 컨테이너 & 드래프트 고스트 컨테이너
  const placedContainer = new THREE.Group();
  placedContainer.name = 'PlaygroundPlacedItems';
  grp.add(placedContainer);

  const draftContainer = new THREE.Group();
  draftContainer.name = 'PlaygroundDraftPreview';
  grp.add(draftContainer);

  // 런타임 맵: uid -> runtime
  const placedMap = new Map();
  // 현재 임시 배치(신규/이동) 드래프트 상태
  let draftState = null;

  function rebuildDerivedPhysics() {
    colliders.length = 0;
    platforms.length = 0;
    interactables.length = 0;

    for (const hc of pokemonHouse.meta.colliders) {
      colliders.push(hc);
    }
    interactables.push(EXIT_INTERACTABLE, ARENA_GATE_INTERACTABLE, HOUSE_INTERACTABLE);

    placedMap.forEach((rt) => {
      if (draftState && draftState.mode === 'move' && draftState.uid === rt.uid) {
        return;
      }
      const def = rt.itemDef;
      const halfW = rt.fw * 0.5;
      const halfD = rt.fd * 0.5;

      // 비-보행 기구 충돌 박스 (가장자리 0.16m 여유로 이동 걸림 완화)
      if (!def.walkable && def.colliderHeight > 0) {
        const inset = 0.16;
        colliders.push({
          uid: rt.uid,
          minX: rt.wx - Math.max(0.25, halfW - inset),
          maxX: rt.wx + Math.max(0.25, halfW - inset),
          minZ: rt.wz - Math.max(0.25, halfD - inset),
          maxZ: rt.wz + Math.max(0.25, halfD - inset),
          topY: def.colliderHeight
        });
      }

      // 트램펄린은 점프로 직접 올라설 수도 있게 플랫폼 등록
      if (def.id === 'trampoline') {
        platforms.push({
          uid: rt.uid,
          minX: rt.wx - 0.72,
          maxX: rt.wx + 0.72,
          minZ: rt.wz - 0.72,
          maxZ: rt.wz + 0.72,
          topY: def.interaction ? def.interaction.surfaceY : 0.44
        });
      }

      const inter = def.interaction || {};
      interactables.push({
        id: 'pg-item-' + rt.uid,
        type: 'playground_item',
        uid: rt.uid,
        itemId: def.id,
        interactionType: inter.type || 'play',
        x: rt.wx,
        z: rt.wz,
        radius: inter.radius || 2.1,
        actionIco: inter.ico || def.icon,
        actionLabel: inter.label || (def.name + ' 놀기!'),
        guide: inter.guide || (def.icon + ' ' + def.name + '에서 놀아 보자!'),
        mesh: rt.built.group
      });
    });
  }

  function createRuntimeForEntry(entry) {
    const def = getPlaygroundItem(entry.itemId);
    if (!def) return null;
    const built = buildPlaygroundItemMesh(def.id, { uid: entry.uid });
    if (!built) return null;

    const rot = normalizeRotSteps(entry.rot);
    const fp = getRotatedFootprint(def, rot);
    const { wx, wz } = gridToWorldCenter(entry.gx, entry.gz, fp.w, fp.d);
    built.group.position.set(wx, 0, wz);
    built.group.rotation.y = rot * (Math.PI / 2);

    const meta = getItemWorldMeta(def, entry);
    return {
      uid: entry.uid,
      itemId: def.id,
      itemDef: def,
      entry: Object.assign({}, entry),
      built,
      meta,
      wx,
      wz,
      fw: fp.w,
      fd: fp.d,
      rot,
      activeActors: new Map()
    };
  }

  function syncFromStore(pid = null) {
    const data = loadPlaygroundData(pid);
    const nextIds = new Set();

    for (const entry of data.placed) {
      nextIds.add(entry.uid);
      const existing = placedMap.get(entry.uid);
      if (existing && existing.itemId === entry.itemId) {
        const changed =
          existing.entry.gx !== entry.gx ||
          existing.entry.gz !== entry.gz ||
          existing.entry.rot !== entry.rot;
        if (changed) {
          const rot = normalizeRotSteps(entry.rot);
          const fp = getRotatedFootprint(existing.itemDef, rot);
          const { wx, wz } = gridToWorldCenter(entry.gx, entry.gz, fp.w, fp.d);
          existing.entry = Object.assign({}, entry);
          existing.wx = wx;
          existing.wz = wz;
          existing.fw = fp.w;
          existing.fd = fp.d;
          existing.rot = rot;
          existing.meta = getItemWorldMeta(existing.itemDef, entry);
          existing.built.group.position.set(wx, 0, wz);
          existing.built.group.rotation.y = rot * (Math.PI / 2);
        }
        existing.built.group.visible = !(draftState && draftState.mode === 'move' && draftState.uid === entry.uid);
      } else {
        if (existing) {
          placedContainer.remove(existing.built.group);
          existing.built.dispose();
          placedMap.delete(entry.uid);
        }
        const rt = createRuntimeForEntry(entry);
        if (rt) {
          placedContainer.add(rt.built.group);
          placedMap.set(entry.uid, rt);
        }
      }
    }

    // 삭제된 기구 정리
    Array.from(placedMap.keys()).forEach((uid) => {
      if (!nextIds.has(uid)) {
        const old = placedMap.get(uid);
        if (old) {
          placedContainer.remove(old.built.group);
          old.built.dispose();
        }
        placedMap.delete(uid);
      }
    });

    rebuildDerivedPhysics();
    return Array.from(placedMap.values());
  }

  // 기구 애니메이션 프레임 업데이트 (전 슬롯 기반 좌석 상태 전달)
  animated.push((t, dt) => {
    placedMap.forEach((rt) => {
      if (!rt.built || !rt.built.group.visible || typeof rt.built.update !== 'function') return;
      const count = rt.activeActors.size;
      let seatStates = null;
      const totalSlots = (rt.meta && rt.meta.slots && rt.meta.slots.length) || 0;
      if (totalSlots > 0) {
        seatStates = new Array(totalSlots).fill(false);
        rt.activeActors.forEach((info) => {
          if (info && typeof info.seatIndex === 'number' && info.seatIndex >= 0 && info.seatIndex < totalSlots) {
            seatStates[info.seatIndex] = true;
          }
        });
      }
      rt.built.update(t, dt || 0.016, count, seatStates);
    });
    if (draftState && draftState.padMesh) {
      draftState.padMesh.material.opacity = 0.34 + Math.sin(t * 6.0) * 0.1;
    }
  });

  /* ---------- 영웅 & 포켓몬 공용 슬롯 예약 API ---------- */

  function claimItemSlot(uid, actorId) {
    const rt = placedMap.get(uid);
    if (!rt || !rt.meta || !rt.built.group.visible) return null;

    const slots = rt.meta.slots || [];
    if (!slots.length) return null;

    // 이미 예약 중인 actor면 기존 슬롯 반환
    if (rt.activeActors.has(actorId)) {
      const prev = rt.activeActors.get(actorId);
      const slot = slots[prev.slotIndex] || slots[0];
      return Object.assign({}, slot, {
        uid: rt.uid,
        itemId: rt.itemId,
        itemDef: rt.itemDef,
        meta: rt.meta,
        animParts: rt.built.animParts
      });
    }

    const usedSlotIndices = new Set();
    rt.activeActors.forEach((info) => usedSlotIndices.add(info.slotIndex));

    let chosenIdx = -1;
    for (let i = 0; i < slots.length; i++) {
      if (!usedSlotIndices.has(i)) {
        chosenIdx = i;
        break;
      }
    }
    if (chosenIdx < 0) return null;

    const chosen = slots[chosenIdx];
    rt.activeActors.set(actorId, {
      slotIndex: chosenIdx,
      seatIndex: typeof chosen.seatIndex === 'number' ? chosen.seatIndex : chosenIdx,
      startedAt: performance.now()
    });

    return Object.assign({}, chosen, {
      uid: rt.uid,
      itemId: rt.itemId,
      itemDef: rt.itemDef,
      meta: rt.meta,
      animParts: rt.built.animParts
    });
  }

  function releaseItemSlot(uid, actorId) {
    const rt = placedMap.get(uid);
    if (!rt) return false;
    return rt.activeActors.delete(actorId);
  }

  function claimHouseRestSlot(actorId) {
    if (actorId === 'hero') {
      return Object.assign({}, pokemonHouse.meta.heroRestSlot, {
        doorPos: pokemonHouse.meta.doorPos,
        houseWx: pokemonHouse.meta.wx,
        houseWz: pokemonHouse.meta.wz
      });
    }
    const slots = pokemonHouse.meta.restSlots;
    if (houseActiveActors.has(actorId)) {
      const idx = houseActiveActors.get(actorId);
      const sl = slots[idx] || slots[0];
      return Object.assign({}, sl, {
        doorPos: pokemonHouse.meta.doorPos,
        houseWx: pokemonHouse.meta.wx,
        houseWz: pokemonHouse.meta.wz
      });
    }
    const used = new Set(houseActiveActors.values());
    for (let i = 0; i < slots.length; i++) {
      if (!used.has(i)) {
        houseActiveActors.set(actorId, i);
        return Object.assign({}, slots[i], {
          doorPos: pokemonHouse.meta.doorPos,
          houseWx: pokemonHouse.meta.wx,
          houseWz: pokemonHouse.meta.wz
        });
      }
    }
    return null;
  }

  function releaseHouseRestSlot(actorId) {
    return houseActiveActors.delete(actorId);
  }

  function releaseActorFromAll(actorId) {
    houseActiveActors.delete(actorId);
    placedMap.forEach((rt) => {
      rt.activeActors.delete(actorId);
    });
  }

  function getAvailablePlayTargets(excludeUid = null) {
    const list = [];
    placedMap.forEach((rt) => {
      if (excludeUid && rt.uid === excludeUid) return;
      if (!rt.built.group.visible) return;
      const totalSlots = (rt.meta && rt.meta.slots && rt.meta.slots.length) || 0;
      if (totalSlots > 0 && rt.activeActors.size < totalSlots) {
        list.push(rt);
      }
    });
    return list;
  }

  /* ---------- 바닥 레이캐스트 & 임시 배치/드래그/회전 UX ---------- */

  function raycastGround(clientX, clientY, domElement, camera) {
    if (!domElement || !camera) return null;
    const rect = domElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    _tmpNdc.set(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    _tmpRaycaster.setFromCamera(_tmpNdc, camera);
    const hit = _tmpRaycaster.ray.intersectPlane(GROUND_PLANE, _tmpHit);
    return hit ? { x: hit.x, z: hit.z } : null;
  }

  function raycastScreenCenterGround(camera) {
    if (!camera) return null;
    _tmpNdc.set(0, 0);
    _tmpRaycaster.setFromCamera(_tmpNdc, camera);
    const hit = _tmpRaycaster.ray.intersectPlane(GROUND_PLANE, _tmpHit);
    if (!hit) return null;
    const lim = PLAYGROUND_GRID_HALF;
    return {
      x: Math.max(-lim, Math.min(lim, hit.x)),
      z: Math.max(-lim, Math.min(lim, hit.z))
    };
  }

  function disposeDraftVisuals() {
    if (!draftState) return;
    if (draftState.built) {
      draftContainer.remove(draftState.built.group);
      draftState.built.dispose();
    }
    if (draftState.padMesh) {
      draftContainer.remove(draftState.padMesh);
      disposeObject3D(draftState.padMesh);
    }
  }

  function updateDraftVisuals() {
    if (!draftState) return;
    const check = canPlaceAt(
      draftState.itemId,
      draftState.gx,
      draftState.gz,
      draftState.rot,
      draftState.mode === 'move' ? draftState.uid : null
    );
    draftState.valid = !!check.ok;
    draftState.reason = check.reason || '';
    draftState.wx = check.wx;
    draftState.wz = check.wz;
    draftState.fw = check.fw;
    draftState.fd = check.fd;

    if (draftState.built) {
      draftState.built.group.position.set(check.wx, 0.02, check.wz);
      draftState.built.group.rotation.y = draftState.rot * (Math.PI / 2);
      draftState.built.setPreviewMode(draftState.valid ? 'valid' : 'invalid');
    }

    if (draftState.padMesh) {
      draftContainer.remove(draftState.padMesh);
      disposeObject3D(draftState.padMesh);
      draftState.padMesh = null;
    }
    const padColor = draftState.valid ? 0x22C55E : 0xEF4444;
    const padMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(check.fw - 0.06, check.fd - 0.06),
      new THREE.MeshBasicMaterial({
        color: padColor,
        transparent: true,
        opacity: 0.38,
        side: THREE.DoubleSide
      })
    );
    padMesh.rotation.x = -Math.PI / 2;
    padMesh.position.set(check.wx, 0.045, check.wz);
    draftContainer.add(padMesh);
    draftState.padMesh = padMesh;
  }

  function getDraftSummary() {
    if (!draftState) return null;
    return {
      mode: draftState.mode,
      uid: draftState.uid || null,
      itemId: draftState.itemId,
      gx: draftState.gx,
      gz: draftState.gz,
      rot: draftState.rot,
      fw: draftState.fw,
      fd: draftState.fd,
      wx: draftState.wx,
      wz: draftState.wz,
      valid: draftState.valid,
      reason: draftState.reason
    };
  }

  function setGridVisible(flag) {
    gridOverlay.visible = !!flag;
  }

  function cancelDraft() {
    if (!draftState) {
      setGridVisible(false);
      return false;
    }
    const prevMoveUid = draftState.mode === 'move' ? draftState.uid : null;
    disposeDraftVisuals();
    draftState = null;
    if (prevMoveUid) {
      const rt = placedMap.get(prevMoveUid);
      if (rt) rt.built.group.visible = true;
    }
    setGridVisible(false);
    rebuildDerivedPhysics();
    return true;
  }

  function beginPlaceDraft(itemId, camera = null, fallbackWorldPos = null) {
    const def = getPlaygroundItem(itemId);
    if (!def) return null;
    cancelDraft();

    const focus = raycastScreenCenterGround(camera)
      || (fallbackWorldPos ? { x: fallbackWorldPos.x || 0, z: fallbackWorldPos.z || 0 } : { x: 0, z: 0 });

    const nearest = findNearestValidGrid(def.id, focus.x, focus.z, 0, null);
    const snapped = nearest || snapWorldToGrid(def.id, focus.x, focus.z, 0);
    const built = buildPlaygroundItemMesh(def.id);
    if (!built) return null;

    draftContainer.add(built.group);
    draftState = {
      mode: 'new',
      uid: null,
      itemId: def.id,
      gx: snapped.gx,
      gz: snapped.gz,
      rot: nearest ? nearest.rot : 0,
      fw: snapped.fw,
      fd: snapped.fd,
      wx: snapped.wx,
      wz: snapped.wz,
      valid: false,
      reason: '',
      built,
      padMesh: null
    };

    setGridVisible(true);
    updateDraftVisuals();
    return getDraftSummary();
  }

  function beginMoveDraft(uid) {
    const rt = placedMap.get(uid);
    if (!rt) return null;
    cancelDraft();

    rt.built.group.visible = false;
    rt.activeActors.clear();

    const built = buildPlaygroundItemMesh(rt.itemId, { uid });
    if (!built) {
      rt.built.group.visible = true;
      return null;
    }

    draftContainer.add(built.group);
    draftState = {
      mode: 'move',
      uid,
      itemId: rt.itemId,
      gx: rt.entry.gx,
      gz: rt.entry.gz,
      rot: rt.rot,
      fw: rt.fw,
      fd: rt.fd,
      wx: rt.wx,
      wz: rt.wz,
      valid: true,
      reason: 'ok',
      built,
      padMesh: null
    };

    setGridVisible(true);
    rebuildDerivedPhysics();
    updateDraftVisuals();
    return getDraftSummary();
  }

  function updateDraftFromWorldPoint(wx, wz) {
    if (!draftState) return null;
    const snapped = snapWorldToGrid(draftState.itemId, wx, wz, draftState.rot);
    if (snapped.gx !== draftState.gx || snapped.gz !== draftState.gz) {
      draftState.gx = snapped.gx;
      draftState.gz = snapped.gz;
      updateDraftVisuals();
    }
    return getDraftSummary();
  }

  function updateDraftFromScreenPoint(clientX, clientY, domElement, camera) {
    if (!draftState) return null;
    const pt = raycastGround(clientX, clientY, domElement, camera);
    if (!pt) return getDraftSummary();
    return updateDraftFromWorldPoint(pt.x, pt.z);
  }

  function rotateDraft() {
    if (!draftState) return null;
    const nextRot = (draftState.rot + 1) % 4;
    // 현재 중심 좌표 기준으로 회전 후 격자 경계 자동 스냅
    const snapped = snapWorldToGrid(draftState.itemId, draftState.wx, draftState.wz, nextRot);
    draftState.rot = nextRot;
    draftState.gx = snapped.gx;
    draftState.gz = snapped.gz;
    updateDraftVisuals();
    return getDraftSummary();
  }

  function confirmDraft() {
    if (!draftState) return { ok: false, reason: 'no_draft' };
    if (!draftState.valid) {
      return { ok: false, reason: draftState.reason || 'invalid_placement', draft: getDraftSummary() };
    }

    let res;
    if (draftState.mode === 'new') {
      res = placePlaygroundItem(draftState.itemId, draftState.gx, draftState.gz, draftState.rot);
    } else {
      res = movePlacedItem(draftState.uid, draftState.gx, draftState.gz, draftState.rot);
    }

    if (!res || !res.ok) {
      updateDraftVisuals();
      return Object.assign({ ok: false }, res);
    }

    disposeDraftVisuals();
    draftState = null;
    setGridVisible(false);
    syncFromStore();
    return res;
  }

  function storeDraftToBag() {
    if (!draftState || draftState.mode !== 'move' || !draftState.uid) {
      cancelDraft();
      return { ok: false, reason: 'not_placed_item' };
    }
    const uid = draftState.uid;
    disposeDraftVisuals();
    draftState = null;
    setGridVisible(false);
    const res = removePlacedItem(uid);
    syncFromStore();
    return res;
  }

  function getPlacedRaycastTargets() {
    const list = [];
    placedMap.forEach((rt) => {
      if (rt.built && rt.built.group.visible) {
        list.push(rt.built.group);
      }
    });
    return list;
  }

  function getItemRuntime(uid) {
    return placedMap.get(uid) || null;
  }

  function getAllItemRuntimes() {
    return Array.from(placedMap.values());
  }

  function isDraftActive() {
    return !!draftState;
  }

  function dispose() {
    cancelDraft();
    placedMap.forEach((rt) => {
      placedContainer.remove(rt.built.group);
      rt.built.dispose();
    });
    placedMap.clear();
    disposeObject3D(grp);
  }

  // 초기 스토어 동기화
  syncFromStore();

  return {
    group: grp,
    interactables,
    animated,
    platforms,
    colliders,
    bounds: 11.4,
    spawnPos: { x: 0, y: 0, z: 7.2 },
    syncFromStore,
    setGridVisible,
    isDraftActive,
    getDraftState: getDraftSummary,
    beginPlaceDraft,
    beginMoveDraft,
    updateDraftFromWorldPoint,
    updateDraftFromScreenPoint,
    rotateDraft,
    confirmDraft,
    cancelDraft,
    storeDraftToBag,
    raycastGround,
    getPlacedRaycastTargets,
    getArenaGateRaycastTargets: () => [arenaEntrance.group],
    getItemRuntime,
    getAllItemRuntimes,
    houseMeta: pokemonHouse.meta,
    claimHouseRestSlot,
    releaseHouseRestSlot,
    claimItemSlot,
    releaseItemSlot,
    releaseActorFromAll,
    getAvailablePlayTargets,
    dispose
  };
}
