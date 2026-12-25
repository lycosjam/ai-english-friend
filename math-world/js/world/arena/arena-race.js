/* =========================================================
 * js/world/arena/arena-race.js · 레이싱 롱 코스 (540m · 마리오카트 그랑프리 1바퀴)
 * - 21개 제어점 CatmullRomCurve3 폐곡선 (큰 3단 S자 시케인 + 무지개 고가다리 + 180° 급헤어핀 + 역S자 피니시)
 * - 코너 외곽 화살표 유도 표지판 (>>> / <<<)
 * - 바나나 껍질(360° 스핀아웃), 기름 웅덩이, 무지개 ? 아이템 박스(자동 발동),
 *   AI 포켓몬 바나나/터보/몬스터볼 발사, 드리프트 스파크 & 실시간 미니맵
 * ========================================================= */
import * as THREE from '../../../vendor/three.module.js';
import { toonMat, disposeObject3D } from '../three-utils.js?v=20261207l';
import { RACE_CONFIG, ARENA_ITEM_CONFIG, PODIUM_DURATION_SEC } from './arena-config.js?v=20261220e';
import {
  createArenaPokemonActor,
  createEmojiBubbleSprite,
  buildMiniKartMesh,
  buildStartFinishArch,
  buildSpectatorStand,
  buildPodiumStage,
  computePodiumCamera,
  buildBananaPeelMesh,
  buildOilSlickMesh,
  buildItemBoxMesh,
  buildPokeballProjectileMesh,
  buildStarShieldMesh,
  buildTurnArrowSignMesh,
  rollAutoArenaItem
} from './arena-shared.js?v=20261225j';

// 검증 완료 21개 3D 제어점 (총 540.5m, curbRatio 0.64, 인필드 여유 34.8m, 최소 비인접 거리 27.7m)
const BASE_CONTROL_POINTS = [
  // Sector 1: 스타디움 홈 직선 (-Z 진행) & 고속 북동 스윕
  [76, 0.0, 34],
  [76, 0.0, -4],
  [76, 0.0, -44],
  [66, 0.0, -80],
  // Sector 2: 연속 3단 S자 시케인 (북쪽 깊고 다이나믹한 지그재그)
  [36, 0.4, -92],
  [20, 0.7, -58],
  [-6, 0.9, -46],
  [-24, 1.1, -84],
  [-50, 1.4, -88],
  [-64, 1.8, -56],
  // Sector 3: 언덕 오르막 & 무지개 고가 다리 (서쪽, u=0.50~0.67, 최고 9.3m)
  [-86, 4.4, -34],
  [-92, 8.8, -2],
  [-84, 9.0, 32],
  [-66, 5.2, 62],
  // Sector 4: 180° 급헤어핀 (안쪽 지름길 u=0.68~0.80)
  [-42, 2.2, 90],
  [-12, 1.2, 88],
  [-2, 1.0, 56],
  [18, 1.2, 46],
  // Sector 5: 내리막 역S자 & 파이널 스프린트
  [38, 2.6, 70],
  [58, 2.4, 82],
  [74, 1.0, 62]
];

const BRIDGE_START_U = 0.50;
const BRIDGE_END_U = 0.67;

export function createGrandPrixTrack(cfg = RACE_CONFIG) {
  const rawPts = BASE_CONTROL_POINTS.map(([x, y, z]) => new THREE.Vector3(x, y, z));
  const rawCurve = new THREE.CatmullRomCurve3(rawPts, true, 'catmullrom', 0.5);
  const rawLen = rawCurve.getLength();
  const targetLen = cfg.targetLength || 540;
  const xzScale = Math.max(0.7, Math.min(1.35, targetLen / Math.max(1, rawLen)));

  const scaledPts = BASE_CONTROL_POINTS.map(([x, y, z]) => new THREE.Vector3(x * xzScale, y, z * xzScale));
  const curve = new THREE.CatmullRomCurve3(scaledPts, true, 'catmullrom', 0.5);
  const length = curve.getLength();

  const lutCount = 280;
  const lut = [];
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;

  for (let i = 0; i < lutCount; i++) {
    const u = i / lutCount;
    const p = curve.getPointAt(u);
    const t = curve.getTangentAt(u).normalize();

    const hLen = Math.hypot(t.x, t.z) || 1;
    const txH = t.x / hLen;
    const tzH = t.z / hLen;
    // rx, rz는 진행방향 기준 오른쪽(+X when heading -Z)
    const rx = -tzH;
    const rz = txH;
    const yaw = Math.atan2(txH, tzH);
    const pitch = Math.atan2(-t.y, Math.hypot(t.x, t.z));

    minX = Math.min(minX, p.x);
    maxX = Math.max(maxX, p.x);
    minZ = Math.min(minZ, p.z);
    maxZ = Math.max(maxZ, p.z);

    lut.push({ u, x: p.x, y: p.y, z: p.z, tx: t.x, ty: t.y, tz: t.z, rx, rz, yaw, pitch, curvature: 0 });
  }

  for (let i = 0; i < lutCount; i++) {
    const prev = lut[(i - 2 + lutCount) % lutCount];
    const next = lut[(i + 2) % lutCount];
    let dYaw = next.yaw - prev.yaw;
    while (dYaw > Math.PI) dYaw -= Math.PI * 2;
    while (dYaw < -Math.PI) dYaw += Math.PI * 2;
    const segDist = (4 / lutCount) * length;
    lut[i].curvature = dYaw / Math.max(0.1, segDist);
  }

  const spanX = Math.max(1, maxX - minX);
  const spanZ = Math.max(1, maxZ - minZ);
  const maxSpan = Math.max(spanX, spanZ);
  const padX = (maxSpan - spanX) * 0.5;
  const padZ = (maxSpan - spanZ) * 0.5;
  const norm = (wx, wz) => ({
    nx: 0.09 + ((wx - minX + padX) / maxSpan) * 0.82,
    ny: 0.09 + ((wz - minZ + padZ) / maxSpan) * 0.82
  });

  const outline = [];
  for (let i = 0; i < lutCount; i += 3) {
    outline.push(norm(lut[i].x, lut[i].z));
  }

  const shortcutOutline = [];
  const scMin = cfg.shortcutMinT || 0.68;
  const scMax = cfg.shortcutMaxT || 0.80;
  for (let i = 0; i <= 14; i++) {
    const u = scMin + (scMax - scMin) * (i / 14);
    const p = curve.getPointAt(u);
    const t = curve.getTangentAt(u).normalize();
    const hLen = Math.hypot(t.x, t.z) || 1;
    const rx = -t.z / hLen;
    const rz = t.x / hLen;
    const off = -Math.sin((i / 14) * Math.PI) * 5.2 - 1.2;
    shortcutOutline.push(norm(p.x + rx * off, p.z + rz * off));
  }

  const startPt = norm(lut[0].x, lut[0].z);

  return {
    curve,
    length,
    lut,
    lutCount,
    xzScale,
    bounds: { minX, maxX, minZ, maxZ },
    minimap: { closed: true, outline, shortcutOutline, startPt },
    worldToMinimap: norm
  };
}

export function sampleCircuitTrack(track, rawS) {
  const P = track.length;
  const s = ((rawS % P) + P) % P;
  const u = s / P;
  const f = u * track.lutCount;
  const i0 = Math.floor(f) % track.lutCount;
  const i1 = (i0 + 1) % track.lutCount;
  const a = f - Math.floor(f);

  const p0 = track.lut[i0];
  const p1 = track.lut[i1];
  const lerp = (v0, v1) => v0 + (v1 - v0) * a;
  let dyaw = p1.yaw - p0.yaw;
  while (dyaw > Math.PI) dyaw -= Math.PI * 2;
  while (dyaw < -Math.PI) dyaw += Math.PI * 2;

  return {
    x: lerp(p0.x, p1.x),
    y: lerp(p0.y, p1.y),
    z: lerp(p0.z, p1.z),
    tx: lerp(p0.tx, p1.tx),
    ty: lerp(p0.ty, p1.ty),
    tz: lerp(p0.tz, p1.tz),
    rx: lerp(p0.rx, p1.rx),
    rz: lerp(p0.rz, p1.rz),
    yaw: p0.yaw + dyaw * a,
    pitch: lerp(p0.pitch, p1.pitch),
    curvature: lerp(p0.curvature, p1.curvature),
    progress: u,
    perimeter: P
  };
}

export function stepSmartSteer(lateralOffset, inputX, dt, cfg = RACE_CONFIG, sample = null, progress = 0) {
  const inShortcut = progress >= (cfg.shortcutMinT || 0.68) && progress <= (cfg.shortcutMaxT || 0.80);
  const innerLimit = inShortcut ? (cfg.shortcutMaxInnerOffset || -6.3) : -cfg.maxLateralOffset;
  const outerLimit = cfg.maxLateralOffset;
  const innerThreshold = inShortcut ? (innerLimit + 0.55) : -cfg.smartSteerThreshold;
  const outerThreshold = cfg.smartSteerThreshold;

  let next = lateralOffset + inputX * cfg.steerLateralSpeed * dt;

  // 급커브(S자 시케인 / 180° 헤어핀) 무조작 시 부드러운 코너링 보조
  if (sample && Math.abs(sample.curvature) > 0.016 && Math.abs(inputX) < 0.24) {
    const assistDir = sample.curvature > 0 ? 1 : -1;
    next -= assistDir * Math.min(2.3, Math.abs(sample.curvature) * 42) * dt * 0.42;
  }

  // 트랙 이탈 방지 자석 복원력
  if (next > outerThreshold) {
    next -= (next - outerThreshold) * cfg.smartSteerRestore * dt;
  } else if (next < innerThreshold) {
    next += (innerThreshold - next) * cfg.smartSteerRestore * dt;
  }

  // 무조작 시 안전 중앙 범위로 정렬
  if (Math.abs(inputX) < 0.08 && !inShortcut) {
    if (next > 2.2) next -= (next - 2.2) * 1.45 * dt;
    else if (next < -2.2) next += (-2.2 - next) * 1.45 * dt;
  }

  return Math.max(innerLimit, Math.min(outerLimit, next));
}

function playSound(kind) {
  try {
    const s = window.MathBank && window.MathBank.sound;
    if (!s) return;
    if (kind === 'pop') s.playPop();
    else if (kind === 'correct') s.playCorrect();
    else if (kind === 'wrong') s.playWrong();
    else if (kind === 'victory') s.playVictory();
  } catch (_) {}
}

function buildCircuitRibbonGeometry(track, halfWidth, yOffset, colorFn) {
  const N = track.lutCount;
  const positions = [];
  const colors = [];
  const indices = [];
  const tmpCol = new THREE.Color();

  for (let i = 0; i <= N; i++) {
    const sp = track.lut[i % N];
    const lx = sp.x - sp.rx * halfWidth;
    const lz = sp.z - sp.rz * halfWidth;
    const rx = sp.x + sp.rx * halfWidth;
    const rz = sp.z + sp.rz * halfWidth;
    const y = sp.y + yOffset;
    positions.push(lx, y, lz, rx, y, rz);

    if (colorFn) {
      const [colL, colR] = colorFn(sp.u);
      tmpCol.setHex(colL);
      colors.push(tmpCol.r, tmpCol.g, tmpCol.b);
      tmpCol.setHex(colR);
      colors.push(tmpCol.r, tmpCol.g, tmpCol.b);
    }

    if (i < N) {
      const b = i * 2;
      indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  if (colorFn) geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildShortcutRibbonGeometry(track, cfg) {
  const scMin = cfg.shortcutMinT || 0.68;
  const scMax = cfg.shortcutMaxT || 0.80;
  const segs = 28;
  const positions = [];
  const indices = [];
  for (let i = 0; i <= segs; i++) {
    const f = i / segs;
    const u = scMin + (scMax - scMin) * f;
    const sp = sampleCircuitTrack(track, u * track.length);
    const bulge = Math.sin(f * Math.PI) * 3.8;
    const innerOff = -4.2 - bulge;
    const outerOff = -2.2 - bulge * 0.3;
    positions.push(
      sp.x + sp.rx * innerOff, sp.y + 0.04, sp.z + sp.rz * innerOff,
      sp.x + sp.rx * outerOff, sp.y + 0.04, sp.z + sp.rz * outerOff
    );
    if (i < segs) {
      const b = i * 2;
      indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildBoostPadMesh() {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.07, 2.5),
    toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.48 })
  );
  base.position.y = 0.04;
  g.add(base);
  const chevMat = toonMat(0xFFFFFF, { emissive: 0xFEF08A, emissiveIntensity: 0.7 });
  for (let i = 0; i < 2; i++) {
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.65, 0.76, 3), chevMat);
    c.rotation.x = Math.PI / 2;
    c.scale.set(1.2, 1.0, 0.2);
    c.position.set(0, 0.1, -0.45 + i * 0.95);
    g.add(c);
  }
  return g;
}

export function createRaceMode(ctx) {
  const { scene, playerPivot, heroRig, spawnBurst, onToast, petIds } = ctx;
  const cfg = RACE_CONFIG;
  const itemCfg = ARENA_ITEM_CONFIG;
  const track = createGrandPrixTrack(cfg);
  const perimeter = track.length;
  const halfTrack = cfg.trackWidth * 0.5;

  const root = new THREE.Group();
  root.name = 'ArenaRaceGrandPrixRoot';
  scene.add(root);

  const prevSky = scene.background;
  const prevFog = scene.fog;
  scene.background = new THREE.Color(0x60A5FA);
  scene.fog = new THREE.Fog(0xBAE6FD, 58, 195);

  // 1) 초록 경기장 잔디
  const grass = new THREE.Mesh(
    new THREE.PlaneGeometry(360, 360),
    toonMat(0x4ADE80, { rough: 0.86 })
  );
  grass.rotation.x = -Math.PI / 2;
  grass.position.y = -0.05;
  grass.receiveShadow = true;
  root.add(grass);

  // 2) 단일 3D 입체 아스팔트 도로 (섹터 3 무지개 고가 다리 포함)
  const bridgeColors = [0xEF4444, 0xF97316, 0xFACC15, 0x22C55E, 0x38BDF8, 0xA855F7];
  const asphaltGeo = buildCircuitRibbonGeometry(track, halfTrack, 0.02, (u) => {
    if (u >= BRIDGE_START_U && u <= BRIDGE_END_U) {
      const idx = Math.floor(((u - BRIDGE_START_U) / (BRIDGE_END_U - BRIDGE_START_U)) * bridgeColors.length) % bridgeColors.length;
      return [bridgeColors[idx], bridgeColors[(idx + 2) % bridgeColors.length]];
    }
    return [0x334155, 0x3B475C];
  });
  const asphaltMat = toonMat(0xFFFFFF, { rough: 0.82 });
  asphaltMat.vertexColors = true;
  const asphalt = new THREE.Mesh(asphaltGeo, asphaltMat);
  asphalt.receiveShadow = true;
  root.add(asphalt);

  // 섹터 4 헤어핀 안쪽 지름길
  const shortcutMesh = new THREE.Mesh(
    buildShortcutRibbonGeometry(track, cfg),
    toonMat(0x0284C7, { emissive: 0x0EA5E9, emissiveIntensity: 0.25, rough: 0.65 })
  );
  root.add(shortcutMesh);

  // 3) InstancedMesh 중앙 점선 / 연석 / 타이어 / 조경 나무
  const dummy = new THREE.Object3D();

  const dashCount = 135;
  const dashInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.24, 0.03, 1.8),
    toonMat(0xF8FAFC, { emissive: 0xFFFFFF, emissiveIntensity: 0.12 }),
    dashCount
  );
  for (let i = 0; i < dashCount; i++) {
    const sp = sampleCircuitTrack(track, (i / dashCount) * perimeter);
    dummy.position.set(sp.x, sp.y + 0.05, sp.z);
    dummy.rotation.set(sp.pitch, sp.yaw, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    dashInst.setMatrixAt(i, dummy.matrix);
  }
  root.add(dashInst);

  const curbSegs = 165;
  const redMatrices = [];
  const whiteMatrices = [];
  const tireMatrices = [];

  for (let i = 0; i < curbSegs; i++) {
    const u = i / curbSegs;
    const sp = sampleCircuitTrack(track, u * perimeter);
    const inSc = u >= cfg.shortcutMinT && u <= cfg.shortcutMaxT;
    const onBridge = u >= BRIDGE_START_U && u <= BRIDGE_END_U;

    [-1, 1].forEach((side) => {
      if (side === -1 && inSc) return;
      const cDist = halfTrack + 0.28;
      dummy.position.set(sp.x + sp.rx * side * cDist, sp.y + 0.09, sp.z + sp.rz * side * cDist);
      dummy.rotation.set(sp.pitch, sp.yaw, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      if (i % 2 === 0) redMatrices.push(dummy.matrix.clone());
      else whiteMatrices.push(dummy.matrix.clone());

      if (!onBridge && i % 2 === 0) {
        const tDist = halfTrack + 1.05;
        dummy.position.set(sp.x + sp.rx * side * tDist, sp.y + 0.3, sp.z + sp.rz * side * tDist);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        tireMatrices.push(dummy.matrix.clone());
      }
    });
  }

  const curbGeo = new THREE.BoxGeometry(0.62, 0.16, 2.25);
  const redCurbInst = new THREE.InstancedMesh(curbGeo, toonMat(0xEF4444, { rough: 0.58 }), redMatrices.length);
  redMatrices.forEach((m, i) => redCurbInst.setMatrixAt(i, m));
  const whiteCurbInst = new THREE.InstancedMesh(curbGeo, toonMat(0xFFFFFF, { rough: 0.58 }), whiteMatrices.length);
  whiteMatrices.forEach((m, i) => whiteCurbInst.setMatrixAt(i, m));
  const tireInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.45, 0.45, 0.6, 8),
    toonMat(0x0F172A, { rough: 0.9 }),
    tireMatrices.length
  );
  tireMatrices.forEach((m, i) => tireInst.setMatrixAt(i, m));
  root.add(redCurbInst, whiteCurbInst, tireInst);

  // 무지개 고가 다리 교각 + 황금 아치
  const pillarMat = toonMat(0xE2E8F0, { rough: 0.72 });
  for (let u = BRIDGE_START_U + 0.01; u <= BRIDGE_END_U - 0.01; u += 0.032) {
    const sp = sampleCircuitTrack(track, u * perimeter);
    if (sp.y > 1.2) {
      [-3.5, 3.5].forEach((sideOff) => {
        const pil = new THREE.Mesh(new THREE.BoxGeometry(0.9, sp.y + 0.5, 0.9), pillarMat);
        pil.position.set(sp.x + sp.rx * sideOff, sp.y * 0.5 - 0.25, sp.z + sp.rz * sideOff);
        root.add(pil);
      });
      const rib = new THREE.Mesh(
        new THREE.TorusGeometry(halfTrack + 0.6, 0.34, 7, 16, Math.PI),
        toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.28 })
      );
      rib.position.set(sp.x, sp.y, sp.z);
      rib.rotation.y = sp.yaw;
      root.add(rib);
    }
  }

  // 급커브 바깥쪽 화살표 유도 표지판 (시케인 / 헤어핀 / 역S자)
  let lastSignIdx = -30;
  for (let i = 0; i < track.lutCount; i++) {
    const sp = track.lut[i];
    if (Math.abs(sp.curvature) > 0.036 && i - lastSignIdx >= 18) {
      lastSignIdx = i;
      const isLeftTurn = sp.curvature > 0;
      const outSide = isLeftTurn ? 1 : -1;
      const sign = buildTurnArrowSignMesh(isLeftTurn ? -1 : 1);
      sign.position.set(sp.x + sp.rx * outSide * (halfTrack + 1.45), sp.y + 0.35, sp.z + sp.rz * outSide * (halfTrack + 1.45));
      sign.rotation.y = sp.yaw - Math.PI;
      root.add(sign);
    }
  }

  // 외곽 나무
  const treeCount = 46;
  const treeTrunks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.65, 2.2, 0.65), toonMat(0x78350F), treeCount);
  const treeLeaves = new THREE.InstancedMesh(new THREE.ConeGeometry(2.1, 4.2, 6), toonMat(0x16A34A), treeCount);
  for (let i = 0; i < treeCount; i++) {
    const u = i / treeCount;
    const sp = sampleCircuitTrack(track, u * perimeter);
    const side = i % 2 === 0 ? 1 : -1;
    const dist = halfTrack + 6.4 + (i % 3) * 1.4;
    const tx = sp.x + sp.rx * side * dist;
    const tz = sp.z + sp.rz * side * dist;
    dummy.position.set(tx, 1.1, tz);
    dummy.rotation.set(0, i, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    treeTrunks.setMatrixAt(i, dummy.matrix);
    dummy.position.set(tx, 3.6, tz);
    dummy.updateMatrix();
    treeLeaves.setMatrixAt(i, dummy.matrix);
  }
  root.add(treeTrunks, treeLeaves);

  // 4) 부스터 패드 5개
  const boostPadSpecs = [
    { u: 0.55, laneOff: 0 },     // 무지개 고가 다리 1
    { u: 0.62, laneOff: 0 },     // 무지개 고가 다리 2
    { u: 0.74, laneOff: -5.2 },  // 헤어핀 안쪽 지름길
    { u: 0.88, laneOff: -1.6 },  // 다운힐 1
    { u: 0.94, laneOff: 1.5 }    // 피니시 직선 2
  ];
  const boostPads = boostPadSpecs.map((spec) => {
    const sPos = spec.u * perimeter;
    const sp = sampleCircuitTrack(track, sPos);
    const padMesh = buildBoostPadMesh();
    padMesh.position.set(sp.x + sp.rx * spec.laneOff, sp.y + 0.02, sp.z + sp.rz * spec.laneOff);
    padMesh.rotation.order = 'YXZ';
    padMesh.rotation.set(sp.pitch, sp.yaw, 0);
    root.add(padMesh);
    return { s: sPos, laneOff: spec.laneOff, mesh: padMesh, cooldown: 0 };
  });

  // 5) 트랙 곳곳 바나나 껍질 20개 & 기름 웅덩이 6개 & ? 아이템 박스 6줄×3개
  const bananas = [];
  const addBananaAtS = (rawS, laneOff, isDropped = false) => {
    const s = ((rawS % perimeter) + perimeter) % perimeter;
    const clampedOff = Math.max(-3.6, Math.min(3.6, laneOff));
    const sp = sampleCircuitTrack(track, s);
    const mesh = buildBananaPeelMesh();
    mesh.position.set(sp.x + sp.rx * clampedOff, sp.y + 0.02, sp.z + sp.rz * clampedOff);
    mesh.rotation.order = 'YXZ';
    mesh.rotation.set(sp.pitch, sp.yaw, 0);
    root.add(mesh);
    const entry = { s, laneOff: clampedOff, mesh, active: true, respawnTimer: 0, cooldown: 0, isDropped };
    bananas.push(entry);
    if (isDropped) {
      const droppedOnly = bananas.filter((b) => b.isDropped);
      if (droppedOnly.length > itemCfg.maxDroppedBananas) {
        const old = droppedOnly[0];
        const idx = bananas.indexOf(old);
        if (idx >= 0) bananas.splice(idx, 1);
        if (old.mesh && old.mesh.parent) old.mesh.parent.remove(old.mesh);
        if (old.mesh) disposeObject3D(old.mesh);
      }
    }
    return entry;
  };

  const preBananaSpecs = [
    [0.06, 2.2], [0.11, -2.0], [0.16, 0.8], [0.21, -2.4], [0.26, 2.1],
    [0.31, -0.8], [0.35, 2.3], [0.39, -2.2], [0.44, 0.4], [0.48, 2.5],
    [0.53, -2.4], [0.59, 2.4], [0.65, -1.8], [0.71, 1.9], [0.76, -2.2],
    [0.81, 0.6], [0.85, -2.3], [0.90, 2.1], [0.93, -1.4], [0.97, 0.2]
  ];
  preBananaSpecs.forEach(([u, off]) => addBananaAtS(u * perimeter, off, false));

  const oilSlicks = [
    [0.14, 0.0], [0.29, 1.8], [0.46, -1.6], [0.69, 0.4], [0.83, 1.9], [0.92, -0.8]
  ].map(([u, off]) => {
    const s = u * perimeter;
    const sp = sampleCircuitTrack(track, s);
    const mesh = buildOilSlickMesh();
    mesh.position.set(sp.x + sp.rx * off, sp.y + 0.015, sp.z + sp.rz * off);
    mesh.rotation.order = 'YXZ';
    mesh.rotation.set(sp.pitch, sp.yaw, 0);
    root.add(mesh);
    return { s, laneOff: off, mesh };
  });

  const itemBoxes = [];
  [0.09, 0.24, 0.40, 0.56, 0.72, 0.87].forEach((u) => {
    const s = u * perimeter;
    const sp = sampleCircuitTrack(track, s);
    [-2.5, 0, 2.5].forEach((laneOff) => {
      const built = buildItemBoxMesh();
      built.group.position.set(sp.x + sp.rx * laneOff, sp.y + 0.02, sp.z + sp.rz * laneOff);
      built.group.rotation.y = sp.yaw;
      root.add(built.group);
      itemBoxes.push({ s, laneOff, mesh: built.group, box: built.box, core: built.core, respawnTimer: 0 });
    });
  });

  const projectiles = [];

  // 6) 스타트/피니시 아치 & 관중석 & 인필드 시상대
  const sp0 = sampleCircuitTrack(track, 0);
  const startArch = buildStartFinishArch('🏁 FINISH · S자 그랑프리', cfg.trackWidth + 1.8, 0xFACC15);
  startArch.group.position.set(sp0.x, sp0.y, sp0.z);
  startArch.group.rotation.y = sp0.yaw;
  root.add(startArch.group);

  const animatedRefs = [startArch];
  const standR = buildSpectatorStand(18, -1);
  standR.group.position.set(sp0.x + sp0.rx * (halfTrack + 7.2), 0, sp0.z + sp0.rz * (halfTrack + 7.2));
  standR.group.rotation.y = sp0.yaw;
  const standL = buildSpectatorStand(18, 1);
  standL.group.position.set(sp0.x - sp0.rx * (halfTrack + 7.2), 0, sp0.z - sp0.rz * (halfTrack + 7.2));
  standL.group.rotation.y = sp0.yaw;
  root.add(standR.group, standL.group);
  animatedRefs.push(standR, standL);

  const podium = buildPodiumStage({ x: 0, y: 0, z: 0 }, 0);
  root.add(podium.group);

  // 7) 영웅 & 포켓몬 3마리 미니 카트 + 무적 스타 쉴드 + 말풍선
  const heroKart = buildMiniKartMesh(cfg.kartColors[0]);
  heroKart.group.rotation.order = 'YXZ';
  root.add(heroKart.group);

  const heroStarShield = buildStarShieldMesh();
  root.add(heroStarShield.group);

  const heroBubble = createEmojiBubbleSprite('😵');
  heroBubble.sprite.visible = false;
  root.add(heroBubble.sprite);

  if (playerPivot) playerPivot.rotation.order = 'YXZ';

  const hero = {
    isHero: true,
    name: '나',
    s: -2.0,
    totalDist: 0,
    lateralOffset: 0,
    lastSector: 1,
    highestSector: 1,
    boostTimer: 0,
    boostSpeed: cfg.boostSpeed,
    boostCooldown: 0,
    starTimer: 0,
    spinTimer: 0,
    spinDuration: cfg.spinOutSec,
    oilTimer: 0,
    graceTimer: 0,
    bubbleTimer: 0,
    itemBanner: null,
    itemBannerSeq: 0,
    finished: false,
    finishTime: null,
    rank: 1,
    lastSparkAt: 0,
    driftYaw: 0
  };

  const aiRacers = petIds.slice(0, 3).map((pid, idx) => {
    const laneOffset = cfg.aiLaneOffsets[idx % cfg.aiLaneOffsets.length];
    const holder = new THREE.Group();
    holder.rotation.order = 'YXZ';
    const kart = buildMiniKartMesh(cfg.kartColors[idx + 1] || 0x38BDF8);
    const actor = createArenaPokemonActor(pid, { scale: 0.72 });
    actor.group.position.set(0, 0.44, -0.05);
    holder.add(kart.group, actor.group);
    root.add(holder);

    return {
      isHero: false,
      id: pid,
      name: actor.name,
      actor,
      kart,
      holder,
      laneOffset,
      targetLaneOffset: laneOffset,
      baseSpeed: cfg.baseSpeed * (0.94 + idx * 0.04),
      s: -2.0 - idx * 1.1,
      totalDist: 0,
      dodgeCd: 0,
      spinTimer: 0,
      spinDuration: cfg.spinOutSec,
      boostTimer: 0,
      graceTimer: 0,
      itemCd: 5.5 + idx * 2.8,
      finished: false,
      finishTime: null
    };
  });

  let phase = 'countdown';
  let raceElapsed = 0;
  let podiumElapsed = 0;
  let finalResult = null;
  let lastFireworkAt = -1;
  let aiGlobalHeroAttackCd = 4.0;

  function wrapDeltaS(sA, sB) {
    let d = ((sA - sB) % perimeter + perimeter) % perimeter;
    if (d > perimeter * 0.5) d -= perimeter;
    return d;
  }

  function triggerItemBanner(text, kind) {
    hero.itemBannerSeq += 1;
    hero.itemBanner = { seq: hero.itemBannerSeq, text, kind };
  }

  function spawnPokeballProjectile(ownerIsHero, ownerAi, startS, startOff, targetAi = null) {
    const built = buildPokeballProjectileMesh(!ownerIsHero);
    const sp = sampleCircuitTrack(track, startS);
    built.group.position.set(sp.x + sp.rx * startOff, sp.y, sp.z + sp.rz * startOff);
    root.add(built.group);
    projectiles.push({
      ownerIsHero,
      ownerAi,
      targetAi,
      s: startS,
      totalDistTraveled: 0,
      laneOff: startOff,
      speed: ownerIsHero ? itemCfg.pokeballSpeedHero : itemCfg.pokeballSpeedAi,
      life: itemCfg.pokeballLifeSec,
      mesh: built.group,
      ball: built.ball,
      ring: built.ring
    });
  }

  function applyHeroSpinOut(msg, emoji = '😵') {
    if (hero.starTimer > 0) return false;
    if (hero.graceTimer > 0 || hero.spinTimer > 0) return false;
    hero.spinTimer = cfg.spinOutSec;
    hero.spinDuration = cfg.spinOutSec;
    hero.graceTimer = cfg.hitGraceSec;
    hero.bubbleTimer = 1.15;
    heroBubble.setEmoji(emoji);
    playSound('wrong');
    const sp = sampleCircuitTrack(track, hero.s);
    spawnBurst(sp.x + sp.rx * hero.lateralOffset, sp.y + 0.9, sp.z + sp.rz * hero.lateralOffset, 0xFACC15, 12);
    if (msg && onToast) onToast(msg);
    return true;
  }

  function activateAutoHeroItem(heroRank) {
    const aheadList = aiRacers
      .filter((ai) => !ai.finished && ai.totalDist > hero.totalDist && (ai.totalDist - hero.totalDist) < itemCfg.pokeballLockRange)
      .sort((a, b) => (a.totalDist - hero.totalDist) - (b.totalDist - hero.totalDist));
    const rolled = rollAutoArenaItem(heroRank, aheadList.length > 0);
    playSound('correct');
    triggerItemBanner(rolled.label, rolled.kind);
    const sp = sampleCircuitTrack(track, hero.s);
    const wx = sp.x + sp.rx * hero.lateralOffset;
    const wz = sp.z + sp.rz * hero.lateralOffset;

    if (rolled.id === 'turbo') {
      hero.boostTimer = Math.max(hero.boostTimer, itemCfg.turboDuration);
      hero.boostSpeed = itemCfg.turboSpeedRace;
      spawnBurst(wx, sp.y + 0.65, wz, 0xFB923C, 14);
    } else if (rolled.id === 'star') {
      hero.starTimer = Math.max(hero.starTimer, itemCfg.starDuration);
      hero.spinTimer = 0;
      hero.oilTimer = 0;
      spawnBurst(wx, sp.y + 1.0, wz, 0xFACC15, 16);
    } else if (rolled.id === 'banana') {
      const b = addBananaAtS(hero.s - 2.6, hero.lateralOffset, true);
      b.cooldown = 0.8;
      spawnBurst(wx - sp.tx * 2.0, sp.y + 0.55, wz - sp.tz * 2.0, 0xFACC15, 10);
    } else if (rolled.id === 'pokeball') {
      spawnPokeballProjectile(true, null, hero.s + 1.8, hero.lateralOffset, aheadList[0] || null);
      spawnBurst(wx + sp.tx * 1.4, sp.y + 0.75, wz + sp.tz * 1.4, 0xEF4444, 10);
    }
  }

  function placeHeroOnTrack(dt = 0) {
    const sp = sampleCircuitTrack(track, hero.s);
    const wx = sp.x + sp.rx * hero.lateralOffset;
    const wz = sp.z + sp.rz * hero.lateralOffset;
    const spinYaw = hero.spinTimer > 0
      ? (1 - hero.spinTimer / Math.max(0.05, hero.spinDuration)) * Math.PI * 4
      : 0;

    heroKart.group.position.set(wx, sp.y, wz);
    heroKart.group.rotation.set(sp.pitch, sp.yaw + hero.driftYaw + spinYaw, 0);
    heroKart.setBoosting(hero.boostTimer > 0 || hero.starTimer > 0);
    if (dt > 0 && phase === 'racing') {
      const wheelSpin = (hero.boostTimer > 0 || hero.starTimer > 0 ? 18 : 12) * dt;
      heroKart.wheels.forEach((w) => { w.rotation.x += wheelSpin; });
    }

    heroStarShield.group.visible = hero.starTimer > 0;
    if (hero.starTimer > 0) {
      heroStarShield.group.position.set(wx, sp.y + 0.25, wz);
      heroStarShield.update(raceElapsed);
    }

    if (playerPivot) {
      playerPivot.rotation.order = 'YXZ';
      playerPivot.position.set(wx, sp.y + 0.46, wz);
      playerPivot.rotation.set(0, sp.yaw + hero.driftYaw + spinYaw, 0);
    }
    if (heroRig) {
      if (heroRig.legL) heroRig.legL.rotation.x = -1.1;
      if (heroRig.legR) heroRig.legR.rotation.x = -1.1;
      if (heroRig.armL) heroRig.armL.rotation.x = -0.85;
      if (heroRig.armR) heroRig.armR.rotation.x = -0.85;
      if (heroRig.root) heroRig.root.rotation.set(sp.pitch * 0.45, 0, 0);
    }

    if (hero.bubbleTimer > 0) {
      heroBubble.sprite.visible = true;
      heroBubble.sprite.position.set(wx, sp.y + 2.55, wz);
    } else {
      heroBubble.sprite.visible = false;
    }

    return { wx, wy: sp.y, wz, sp };
  }

  function placeAiOnTrack(ai, dt = 0) {
    const sp = sampleCircuitTrack(track, ai.s);
    const wx = sp.x + sp.rx * ai.laneOffset;
    const wz = sp.z + sp.rz * ai.laneOffset;
    const spinYaw = ai.spinTimer > 0
      ? (1 - ai.spinTimer / Math.max(0.05, ai.spinDuration)) * Math.PI * 4
      : 0;
    ai.holder.position.set(wx, sp.y, wz);
    ai.holder.rotation.set(sp.pitch, sp.yaw + spinYaw, 0);
    ai.kart.setBoosting(ai.boostTimer > 0);
    if (dt > 0 && phase === 'racing') {
      ai.kart.wheels.forEach((w) => { w.rotation.x += (ai.boostTimer > 0 ? 18 : 12) * dt; });
    }
  }

  placeHeroOnTrack(0);
  aiRacers.forEach((ai) => placeAiOnTrack(ai, 0));

  function computeLiveStandings() {
    const list = [
      { key: 'hero', isHero: true, name: '나', totalDist: hero.totalDist, finished: hero.finished, finishTime: hero.finishTime }
    ];
    aiRacers.forEach((ai, idx) => {
      list.push({
        key: 'ai_' + idx,
        isHero: false,
        id: ai.id,
        name: ai.name,
        totalDist: ai.totalDist,
        finished: ai.finished,
        finishTime: ai.finishTime
      });
    });
    list.sort((a, b) => {
      if (a.finished && b.finished) return (a.finishTime || 0) - (b.finishTime || 0);
      if (a.finished) return -1;
      if (b.finished) return 1;
      return b.totalDist - a.totalDist;
    });
    return list;
  }

  function activateHeroBoost(fromPad = false) {
    hero.boostTimer = Math.max(hero.boostTimer, cfg.boostDuration);
    hero.boostSpeed = cfg.boostSpeed;
    playSound('correct');
    const sp = sampleCircuitTrack(track, hero.s);
    spawnBurst(sp.x + sp.rx * hero.lateralOffset, sp.y + 0.55, sp.z + sp.rz * hero.lateralOffset, 0xFB923C, 12);
    spawnBurst(sp.x + sp.rx * hero.lateralOffset, sp.y + 0.78, sp.z + sp.rz * hero.lateralOffset, 0xFACC15, 8);
    if (fromPad && onToast) onToast('⚡ 부스터 패드! 초고속 가속!');
  }

  function enterPodiumPhase() {
    phase = 'podium';
    podiumElapsed = 0;
    lastFireworkAt = -1;

    const standings = computeLiveStandings();
    const heroIdx = standings.findIndex((r) => r.isHero);
    hero.rank = heroIdx >= 0 ? heroIdx + 1 : 1;
    const timeSec = Math.round((hero.finishTime || raceElapsed) * 100) / 100;

    finalResult = {
      mode: 'race',
      timeSec,
      rank: hero.rank,
      totalLaps: 1,
      trackLength: Math.round(perimeter),
      standings: standings.map((s, idx) => ({ rank: idx + 1, name: s.name, isHero: s.isHero, id: s.id || null }))
    };

    heroKart.group.visible = false;
    heroStarShield.group.visible = false;
    heroBubble.sprite.visible = false;
    if (heroRig) {
      if (heroRig.legL) heroRig.legL.rotation.x = 0;
      if (heroRig.legR) heroRig.legR.rotation.x = 0;
      if (heroRig.armL) heroRig.armL.rotation.x = 0;
      if (heroRig.armR) heroRig.armR.rotation.x = 0;
      if (heroRig.root) heroRig.root.rotation.set(0, 0, 0);
    }

    standings.forEach((entry, rankIdx) => {
      const slot = podium.slots[Math.min(3, rankIdx)];
      if (entry.isHero) {
        playerPivot.rotation.order = 'XYZ';
        playerPivot.position.set(slot.x, slot.y, slot.z);
        playerPivot.rotation.set(0, 0, 0);
        if (heroRig && heroRig.playAnim) heroRig.playAnim('cheer', PODIUM_DURATION_SEC);
      } else {
        const ai = aiRacers.find((a, idx) => ('ai_' + idx) === entry.key);
        if (ai) {
          ai.kart.group.visible = false;
          ai.holder.rotation.order = 'XYZ';
          ai.holder.rotation.set(0, 0, 0);
          ai.holder.position.set(slot.x, slot.y, slot.z);
          ai.actor.group.position.set(0, 0, 0);
          ai.actor.group.rotation.y = 0;
          ai.actor.showBubble(rankIdx === 0 ? '🏆' : '🎉', PODIUM_DURATION_SEC);
        }
      }
    });

    playSound('victory');
    spawnBurst(0, 3.2, 0, 0xFACC15, 24);
    spawnBurst(-1.8, 2.8, 0, 0xEC4899, 16);
  }

  return {
    mode: 'race',
    getPhase: () => phase,
    setPhase(nextPhase) {
      if (phase === 'countdown' && nextPhase === 'racing') phase = 'racing';
    },
    triggerAction() {
      if (phase !== 'racing') return false;
      if (hero.boostCooldown > 0) return false;
      hero.boostCooldown = cfg.boostCooldown;
      activateHeroBoost(false);
      return true;
    },
    triggerSwipe() {},
    update(dt, inputX, elapsed, camera) {
      for (const ref of animatedRefs) {
        if (ref && typeof ref.update === 'function') ref.update(elapsed);
      }

      for (const ib of itemBoxes) {
        if (ib.respawnTimer > 0) {
          ib.respawnTimer = Math.max(0, ib.respawnTimer - dt);
          if (ib.respawnTimer === 0) ib.mesh.visible = true;
        } else {
          ib.box.rotation.y = elapsed * 2.0;
          ib.box.rotation.x = Math.sin(elapsed * 1.5) * 0.2;
          ib.box.position.y = 1.25 + Math.sin(elapsed * 3.8 + ib.s) * 0.16;
          ib.core.rotation.y = -elapsed * 3.4;
          ib.core.position.y = ib.box.position.y;
        }
      }

      if (phase === 'countdown') {
        placeHeroOnTrack(0);
        aiRacers.forEach((ai) => {
          placeAiOnTrack(ai, 0);
          ai.actor.update(dt, elapsed, false, 'idle', camera);
        });
        return;
      }

      if (phase === 'podium') {
        podiumElapsed += dt;
        if (podiumElapsed - lastFireworkAt >= 0.72) {
          lastFireworkAt = podiumElapsed;
          const colors = [0xFACC15, 0xEC4899, 0x38BDF8, 0x4ADE80];
          const col = colors[Math.floor(podiumElapsed * 2) % colors.length];
          spawnBurst((Math.random() - 0.5) * 4.6, 3.0 + Math.random() * 1.4, (Math.random() - 0.5) * 1.6, col, 16);
        }
        aiRacers.forEach((ai) => ai.actor.update(dt, elapsed, false, 'happy', camera));
        if (podiumElapsed >= PODIUM_DURATION_SEC && phase !== 'done') {
          phase = 'done';
          if (ctx.onFinish) ctx.onFinish(finalResult);
        }
        return;
      }

      if (phase === 'done') return;

      // ---- racing ----
      raceElapsed += dt;
      if (aiGlobalHeroAttackCd > 0) aiGlobalHeroAttackCd = Math.max(0, aiGlobalHeroAttackCd - dt);
      if (hero.boostTimer > 0) hero.boostTimer = Math.max(0, hero.boostTimer - dt);
      if (hero.boostCooldown > 0) hero.boostCooldown = Math.max(0, hero.boostCooldown - dt);
      if (hero.starTimer > 0) hero.starTimer = Math.max(0, hero.starTimer - dt);
      if (hero.spinTimer > 0) hero.spinTimer = Math.max(0, hero.spinTimer - dt);
      if (hero.oilTimer > 0) hero.oilTimer = Math.max(0, hero.oilTimer - dt);
      if (hero.graceTimer > 0) hero.graceTimer = Math.max(0, hero.graceTimer - dt);
      if (hero.bubbleTimer > 0) hero.bubbleTimer = Math.max(0, hero.bubbleTimer - dt);

      const curSample = sampleCircuitTrack(track, hero.s);
      const inShortcutLane =
        curSample.progress >= cfg.shortcutMinT &&
        curSample.progress <= cfg.shortcutMaxT &&
        hero.lateralOffset < -3.7;

      let speed = cfg.baseSpeed;
      if (hero.starTimer > 0) speed = Math.max(speed * itemCfg.starSpeedMult, cfg.baseSpeed * 1.24);
      if (hero.boostTimer > 0) speed = Math.max(speed, hero.boostSpeed);
      else if (hero.spinTimer > 0) speed *= cfg.spinSlowFactor;
      else if (hero.oilTimer > 0) speed *= cfg.oilSlowFactor;
      if (inShortcutLane) speed *= cfg.shortcutSpeedFactor;

      hero.s += speed * dt;
      hero.totalDist += speed * dt;
      const steerInput = hero.spinTimer > 0 ? inputX * 0.25 : inputX;
      hero.lateralOffset = stepSmartSteer(hero.lateralOffset, steerInput, dt, cfg, curSample, curSample.progress);

      // 드리프트 연출 & 스파크
      const isDrifting = hero.spinTimer <= 0 && Math.abs(curSample.curvature) > 0.022 && Math.abs(inputX) > 0.22;
      const targetDrift = isDrifting ? -Math.sign(inputX) * 0.16 : 0;
      hero.driftYaw += (targetDrift - hero.driftYaw) * Math.min(1, dt * 8.5);

      // 부스터 패드
      for (const pad of boostPads) {
        if (pad.cooldown > 0) pad.cooldown = Math.max(0, pad.cooldown - dt);
        if (pad.cooldown <= 0 && Math.abs(wrapDeltaS(hero.s, pad.s)) < 2.2 && Math.abs(hero.lateralOffset - pad.laneOff) < 1.95) {
          pad.cooldown = 1.6;
          activateHeroBoost(true);
        }
      }

      // ? 아이템 박스 (통과 시 즉시 자동 발동!)
      for (const ib of itemBoxes) {
        if (ib.respawnTimer > 0) continue;
        if (Math.abs(wrapDeltaS(hero.s, ib.s)) < 1.9 && Math.abs(hero.lateralOffset - ib.laneOff) < 1.75) {
          ib.respawnTimer = itemCfg.itemBoxRespawnSec;
          ib.mesh.visible = false;
          const standings = computeLiveStandings();
          const heroRank = standings.findIndex((s) => s.isHero) + 1;
          activateAutoHeroItem(heroRank);
        }
      }

      // 바나나 껍질 (영웅 충돌)
      for (let i = bananas.length - 1; i >= 0; i--) {
        const bn = bananas[i];
        if (!bn.active) {
          if (!bn.isDropped && bn.respawnTimer > 0) {
            bn.respawnTimer = Math.max(0, bn.respawnTimer - dt);
            if (bn.respawnTimer === 0) {
              bn.active = true;
              bn.mesh.visible = true;
            }
          }
          continue;
        }
        if (bn.cooldown > 0) {
          bn.cooldown = Math.max(0, bn.cooldown - dt);
          continue;
        }
        if (Math.abs(wrapDeltaS(hero.s, bn.s)) < 1.6 && Math.abs(hero.lateralOffset - bn.laneOff) < 1.35) {
          if (hero.starTimer > 0) {
            bn.active = false;
            bn.mesh.visible = false;
            bn.respawnTimer = 6.0;
            const bsp = sampleCircuitTrack(track, bn.s);
            spawnBurst(bsp.x + bsp.rx * bn.laneOff, bsp.y + 0.5, bsp.z + bsp.rz * bn.laneOff, 0xFACC15, 10);
          } else if (applyHeroSpinOut('🍌 바나나에 미끄러졌어요! 빙글빙글~', '😵')) {
            bn.active = false;
            bn.mesh.visible = false;
            bn.respawnTimer = 7.0;
          }
        }
      }

      // 기름 웅덩이 (영웅 감속)
      for (const oil of oilSlicks) {
        if (hero.starTimer > 0) continue;
        if (Math.abs(wrapDeltaS(hero.s, oil.s)) < 1.7 && Math.abs(hero.lateralOffset - oil.laneOff) < 1.55) {
          if (hero.oilTimer <= 0.1) {
            hero.oilTimer = cfg.oilSlowSec;
            hero.bubbleTimer = 0.8;
            heroBubble.setEmoji('😵');
            playSound('wrong');
            if (onToast) onToast('🛢️ 기름 웅덩이! 미끄러져요~');
          }
        }
      }

      // 몬스터볼 투사체 (영웅 + AI 발사)
      for (let i = projectiles.length - 1; i >= 0; i--) {
        const pr = projectiles[i];
        pr.life -= dt;
        pr.s += pr.speed * dt;
        pr.totalDistTraveled += pr.speed * dt;

        if (pr.ownerIsHero) {
          if (pr.targetAi && !pr.targetAi.finished) {
            pr.laneOff += (pr.targetAi.laneOffset - pr.laneOff) * Math.min(1, dt * 4.5);
          }
        } else {
          const behindDist = wrapDeltaS(hero.s, pr.s);
          if (behindDist > 0 && behindDist < 38) {
            pr.laneOff += Math.max(-2.6, Math.min(2.6, hero.lateralOffset - pr.laneOff)) * dt * 1.1;
          }
        }
        pr.laneOff = Math.max(-3.6, Math.min(3.6, pr.laneOff));

        const psp = sampleCircuitTrack(track, pr.s);
        const px = psp.x + psp.rx * pr.laneOff;
        const pz = psp.z + psp.rz * pr.laneOff;
        pr.mesh.position.set(px, psp.y, pz);
        pr.ball.rotation.x += dt * 14;
        pr.ring.rotation.z += dt * 8;

        let consumed = pr.life <= 0;
        if (!consumed && pr.ownerIsHero) {
          for (const ai of aiRacers) {
            if (ai.finished || ai.graceTimer > 0) continue;
            if (Math.abs(wrapDeltaS(ai.s, pr.s)) < 2.1 && Math.abs(ai.laneOffset - pr.laneOff) < 1.8) {
              ai.spinTimer = ai.spinDuration;
              ai.graceTimer = 2.0;
              ai.actor.showBubble('😵', 1.2);
              playSound('correct');
              spawnBurst(px, psp.y + 0.9, pz, 0xEF4444, 14);
              if (onToast) onToast(`🔴 ${ai.name}에게 몬스터볼 명중!`);
              consumed = true;
              break;
            }
          }
        } else if (!consumed && !pr.ownerIsHero) {
          if (Math.abs(wrapDeltaS(hero.s, pr.s)) < 1.9 && Math.abs(hero.lateralOffset - pr.laneOff) < 1.45) {
            if (hero.starTimer > 0) {
              spawnBurst(px, psp.y + 0.8, pz, 0xFACC15, 12);
              consumed = true;
            } else if (applyHeroSpinOut('🔴 몬스터볼에 맞았어요! 빙글빙글~', '😵')) {
              hero.graceTimer = itemCfg.heroPokeballGraceSec;
              consumed = true;
            }
          }
        }

        if (consumed) {
          if (pr.mesh.parent) pr.mesh.parent.remove(pr.mesh);
          disposeObject3D(pr.mesh);
          projectiles.splice(i, 1);
        }
      }

      const heroPos = placeHeroOnTrack(dt);
      if ((hero.boostTimer > 0 || hero.starTimer > 0 || isDrifting) && raceElapsed - hero.lastSparkAt > 0.085) {
        hero.lastSparkAt = raceElapsed;
        const sparkCol = hero.starTimer > 0 ? 0x38BDF8 : (hero.boostTimer > 0 ? 0xFB923C : 0xFACC15);
        spawnBurst(heroPos.wx - heroPos.sp.tx * 1.15, heroPos.wy + 0.35, heroPos.wz - heroPos.sp.tz * 1.15, sparkCol, 4);
      }

      // 5섹터 체크포인트 & 완주 판정 (1바퀴 대장정)
      const normP = Math.max(0, Math.min(0.9999, hero.totalDist / perimeter));
      const sector = Math.min(cfg.totalSectors, Math.floor(normP * cfg.totalSectors) + 1);
      if (sector > hero.lastSector) {
        hero.lastSector = sector;
        hero.highestSector = Math.max(hero.highestSector, sector);
        const secInfo = cfg.sectors[sector - 1];
        if (secInfo && onToast) onToast(`🏎️ 섹터 ${sector}/5 · ${secInfo.name}!`);
      }

      if (hero.totalDist >= perimeter && hero.highestSector >= cfg.totalSectors && !hero.finished) {
        hero.finished = true;
        hero.finishTime = raceElapsed;
        enterPodiumPhase();
        return;
      }

      // 포켓몬 3마리 고무줄 AI (바나나 회피/미끄럼 + 몬스터볼 발사/바나나 투척/터보!)
      aiRacers.forEach((ai) => {
        if (ai.dodgeCd > 0) ai.dodgeCd = Math.max(0, ai.dodgeCd - dt);
        if (ai.spinTimer > 0) ai.spinTimer = Math.max(0, ai.spinTimer - dt);
        if (ai.boostTimer > 0) ai.boostTimer = Math.max(0, ai.boostTimer - dt);
        if (ai.graceTimer > 0) ai.graceTimer = Math.max(0, ai.graceTimer - dt);
        if (ai.itemCd > 0) ai.itemCd = Math.max(0, ai.itemCd - dt);

        if (!ai.finished) {
          if (ai.dodgeCd <= 0) {
            const aheadBanana = bananas.find((bn) => {
              if (!bn.active) return false;
              const ds = wrapDeltaS(bn.s, ai.s);
              return ds > 1.5 && ds < 14 && Math.abs(bn.laneOff - ai.targetLaneOffset) < 1.35;
            });
            if (aheadBanana && Math.random() < 0.62) {
              ai.targetLaneOffset = aheadBanana.laneOff >= 0 ? -2.2 : 2.2;
              ai.dodgeCd = 0.85;
            }
          }

          if (ai.itemCd <= 0 && ai.spinTimer <= 0) {
            const distBehindHero = hero.totalDist - ai.totalDist;
            if (distBehindHero > 4.5 && distBehindHero < 32 && aiGlobalHeroAttackCd <= 0 && hero.graceTimer <= 0 && !hero.finished) {
              aiGlobalHeroAttackCd = itemCfg.aiGlobalHeroAttackCd;
              spawnPokeballProjectile(false, ai, ai.s + 1.8, ai.laneOffset, null);
              ai.actor.showBubble('🔴', 1.1);
              ai.itemCd = itemCfg.aiFireMinCd + Math.random() * (itemCfg.aiFireMaxCd - itemCfg.aiFireMinCd);
              if (onToast) onToast(`⚠️ ${ai.name}이(가) 몬스터볼을 쐈어요!`);
            } else if (Math.random() < 0.5) {
              const b = addBananaAtS(ai.s - 2.6, ai.laneOffset, true);
              b.cooldown = 0.8;
              ai.actor.showBubble('🍌', 0.9);
              ai.itemCd = 7.5 + Math.random() * 5.0;
            } else {
              ai.boostTimer = 1.25;
              ai.actor.showBubble('🔥', 0.9);
              ai.itemCd = 8.0 + Math.random() * 4.5;
            }
          }

          if (ai.spinTimer <= 0 && ai.graceTimer <= 0) {
            for (const bn of bananas) {
              if (!bn.active || bn.cooldown > 0) continue;
              if (Math.abs(wrapDeltaS(ai.s, bn.s)) < 1.35 && Math.abs(ai.laneOffset - bn.laneOff) < 1.2) {
                bn.active = false;
                bn.mesh.visible = false;
                bn.respawnTimer = 7.0;
                ai.spinTimer = ai.spinDuration;
                ai.graceTimer = 1.5;
                ai.actor.showBubble('😵', 1.1);
                const bsp = sampleCircuitTrack(track, ai.s);
                spawnBurst(bsp.x + bsp.rx * ai.laneOffset, bsp.y + 0.7, bsp.z + bsp.rz * ai.laneOffset, 0xFACC15, 8);
                break;
              }
            }
          }

          let aiSpeed = ai.baseSpeed;
          if (ai.boostTimer > 0) aiSpeed *= 1.28;
          if (ai.spinTimer > 0) aiSpeed *= cfg.spinSlowFactor;
          const distDiff = ai.totalDist - hero.totalDist;
          if (distDiff > cfg.aiRubberBandDist) aiSpeed *= cfg.aiSlowFactor;
          else if (distDiff < -cfg.aiRubberBandDist) aiSpeed *= cfg.aiFastFactor;

          ai.s += aiSpeed * dt;
          ai.totalDist += aiSpeed * dt;
          if (ai.totalDist >= perimeter) {
            ai.finished = true;
            ai.finishTime = raceElapsed;
          }
        }
        ai.laneOffset += (ai.targetLaneOffset - ai.laneOffset) * Math.min(1, dt * 4.2);
        placeAiOnTrack(ai, dt);
        ai.actor.update(dt, elapsed, true, ai.finished ? 'happy' : 'idle', camera);
      });
    },
    getHudState() {
      const standings = computeLiveStandings();
      const heroRank = standings.findIndex((s) => s.isHero) + 1;
      const progressPct = Math.min(100, Math.round((hero.totalDist / perimeter) * 100));
      const sector = Math.min(cfg.totalSectors, Math.floor(Math.min(0.999, hero.totalDist / perimeter) * cfg.totalSectors) + 1);
      const secInfo = cfg.sectors[sector - 1] || cfg.sectors[0];
      const incomingWarning = projectiles.some((pr) => {
        if (pr.ownerIsHero) return false;
        const behind = wrapDeltaS(hero.s, pr.s);
        return behind > 0 && behind < 26;
      });

      const racers = [];
      aiRacers.forEach((ai) => {
        const sp = sampleCircuitTrack(track, ai.s);
        const pt = track.worldToMinimap(sp.x + sp.rx * ai.laneOffset, sp.z + sp.rz * ai.laneOffset);
        racers.push({ nx: pt.nx, ny: pt.ny, isHero: false });
      });
      const hsp = sampleCircuitTrack(track, hero.s);
      const hpt = track.worldToMinimap(hsp.x + hsp.rx * hero.lateralOffset, hsp.z + hsp.rz * hero.lateralOffset);
      racers.push({ nx: hpt.nx, ny: hpt.ny, isHero: true });

      return {
        mode: 'race',
        phase,
        timeSec: Math.round((hero.finishTime || raceElapsed) * 100) / 100,
        lap: 1,
        totalLaps: 1,
        progressPct,
        sector,
        totalSectors: cfg.totalSectors,
        sectorName: secInfo ? secInfo.short : '',
        remainMeters: Math.max(0, Math.round(perimeter - hero.totalDist)),
        rank: finalResult ? finalResult.rank : (heroRank || 1),
        totalRacers: 4,
        boostActive: hero.boostTimer > 0 || hero.starTimer > 0,
        starActive: hero.starTimer > 0,
        incomingWarning,
        itemBanner: hero.itemBanner,
        boostReadyRatio: hero.boostCooldown <= 0 ? 1 : Math.max(0, 1 - hero.boostCooldown / cfg.boostCooldown),
        minimap: {
          closed: true,
          outline: track.minimap.outline,
          shortcutOutline: track.minimap.shortcutOutline,
          startPt: track.minimap.startPt,
          racers
        }
      };
    },
    getCameraTargets() {
      if (phase === 'podium' || phase === 'done') {
        return computePodiumCamera(podium, podiumElapsed);
      }
      const sp = sampleCircuitTrack(track, hero.s);
      const wx = sp.x + sp.rx * hero.lateralOffset;
      const wz = sp.z + sp.rz * hero.lateralOffset;
      const backX = -sp.tx * 8.6;
      const backZ = -sp.tz * 8.6;
      return {
        pos: new THREE.Vector3(wx + backX, sp.y + 5.1, wz + backZ),
        lookAt: new THREE.Vector3(wx + sp.tx * 9.5, sp.y + 1.0 + sp.ty * 3.0, wz + sp.tz * 9.5),
        fov: (hero.boostTimer > 0 || hero.starTimer > 0) ? 62 : 54,
        lerpSpeed: 7.5,
        lookLerp: 9.0
      };
    },
    dispose() {
      aiRacers.forEach((ai) => {
        if (ai.actor) {
          ai.actor.dispose();
          ai.actor = null;
        }
      });
      heroBubble.dispose();
      bananas.length = 0;
      projectiles.length = 0;
      if (playerPivot) {
        playerPivot.rotation.order = 'XYZ';
        playerPivot.rotation.set(0, 0, 0);
      }
      if (heroRig) {
        if (heroRig.legL) heroRig.legL.rotation.x = 0;
        if (heroRig.legR) heroRig.legR.rotation.x = 0;
        if (heroRig.armL) heroRig.armL.rotation.x = 0;
        if (heroRig.armR) heroRig.armR.rotation.x = 0;
        if (heroRig.root) heroRig.root.rotation.set(0, 0, 0);
      }
      disposeObject3D(root);
      if (root.parent) root.parent.remove(root);
      scene.background = prevSky;
      scene.fog = prevFog;
    }
  };
}
