/* =========================================================
 * js/world/playground/map-structures.js · 놀이터 고정 구조물 3D 빌더
 * - 20×20 격자 오버레이, 남쪽 귀환 포털, 북서쪽 개방형 포켓몬 집, 외곽 공원 소품, 북쪽 챌린지 경기장 아치
 * ========================================================= */
import * as THREE from '../../../vendor/three.module.js';
import { createLabelSprite, toonMat, buildVoxelTree } from '../three-utils.js?v=20261207l';
import {
  PLAYGROUND_GRID_SIZE,
  PLAYGROUND_GRID_HALF,
  gridToWorldCenter
} from '../playground-catalog.js?v=20261230a';
import {
  PORTAL_KEEPOUT_RECT,
  HOUSE_KEEPOUT_RECT
} from '../playground-store.js?v=20261230a';

export function buildGridOverlay() {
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

export function buildExitPortal() {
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

export function buildPokemonHouse() {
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

export function buildPerimeterDecor(parent) {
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

export function buildArenaEntrance() {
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
