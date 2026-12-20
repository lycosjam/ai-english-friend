/* =========================================================
 * js/world/arena/arena-race.js · 레이싱 롱 코스 (520~560m 그랑프리 1바퀴 대장정)
 * - THREE.CatmullRomCurve3 기반 폐곡선 입체 서킷 (트랙 폭 9.0m, totalLaps = 1)
 * - 5개 섹터:
 *   1) 스타디움 직선 & 고속 커브
 *   2) 연속 S자 시케인 (연석 + 타이어 방호벽)
 *   3) 언덕 오르막 & 무지개 고가 다리 (부스터 패드 2개)
 *   4) 와이드 헤어핀 & 안쪽 지름길(숏컷, 부스터 패드 1개)
 *   5) 파이널 다운힐 & 피니시 (부스터 패드 2개)
 * - InstancedMesh 경량화 · 강화 Smart Steer · 드리프트 스파크 · Canvas 2D 미니맵 데이터
 * ========================================================= */
import * as THREE from '../../../vendor/three.module.js';
import { toonMat, disposeObject3D } from '../three-utils.js?v=20261207l';
import { RACE_CONFIG, PODIUM_DURATION_SEC } from './arena-config.js?v=20261220b';
import {
  createArenaPokemonActor,
  buildMiniKartMesh,
  buildStartFinishArch,
  buildSpectatorStand,
  buildPodiumStage,
  computePodiumCamera
} from './arena-shared.js?v=20261220b';

// 20개 3D 제어점 (원점 (0,0,0) 주변 인필드를 비워 시상대 배치, 비자기교차 폐곡선)
const BASE_CONTROL_POINTS = [
  // Sector 1 (0~20%): 스타디움 홈 직선 (-Z 진행) & 고속 우커브
  [54, 0.0, 32],
  [54, 0.0, 0],
  [54, 0.0, -34],
  [48, 0.0, -64],
  [26, 0.4, -78],
  // Sector 2 (20~40%): 연속 S자 시케인 (좌 → 우 → 좌)
  [4, 0.8, -68],
  [-12, 1.0, -82],
  [-32, 1.2, -74],
  [-52, 1.8, -60],
  // Sector 3 (40~60%): 언덕 오르막 & 무지개 고가 다리 (y 최대 ~9m)
  [-68, 4.4, -36],
  [-74, 8.6, -6],
  [-70, 8.8, 22],
  [-56, 5.2, 46],
  // Sector 4 (60~80%): 와이드 헤어핀 (안쪽 지름길 통로 연결)
  [-34, 2.2, 68],
  [-8, 1.2, 82],
  [18, 1.0, 74],
  [30, 2.8, 54],
  // Sector 5 (80~100%): 파이널 다운힐 & 피니시 복귀
  [42, 4.4, 62],
  [56, 2.2, 62],
  [56, 0.5, 48]
];

export function createGrandPrixTrack(cfg = RACE_CONFIG) {
  const rawPts = BASE_CONTROL_POINTS.map(([x, y, z]) => new THREE.Vector3(x, y, z));
  const rawCurve = new THREE.CatmullRomCurve3(rawPts, true, 'catmullrom', 0.48);
  const rawLen = rawCurve.getLength();
  const targetLen = cfg.targetLength || 540;
  const xzScale = Math.max(0.75, Math.min(1.35, targetLen / Math.max(1, rawLen)));

  const scaledPts = BASE_CONTROL_POINTS.map(([x, y, z]) => new THREE.Vector3(x * xzScale, y, z * xzScale));
  const curve = new THREE.CatmullRomCurve3(scaledPts, true, 'catmullrom', 0.48);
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

    // 수평 오른쪽 벡터(월드 Up = (0,1,0)) → 오르막/고가다리에서 트랙이 비틀리지 않음
    const hLen = Math.hypot(t.x, t.z) || 1;
    const txH = t.x / hLen;
    const tzH = t.z / hLen;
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

  // 곡률 계산 (부호 포함: + 오른쪽 회전, - 왼쪽 회전)
  for (let i = 0; i < lutCount; i++) {
    const prev = lut[(i - 2 + lutCount) % lutCount];
    const next = lut[(i + 2) % lutCount];
    let dYaw = next.yaw - prev.yaw;
    while (dYaw > Math.PI) dYaw -= Math.PI * 2;
    while (dYaw < -Math.PI) dYaw += Math.PI * 2;
    const segDist = (4 / lutCount) * length;
    lut[i].curvature = dYaw / Math.max(0.1, segDist);
  }

  // 미니맵 정규화 (여유 패딩 포함 [0.08, 0.92])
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
  for (let i = 0; i < lutCount; i += 4) {
    outline.push(norm(lut[i].x, lut[i].z));
  }

  const shortcutOutline = [];
  const scMin = cfg.shortcutMinT || 0.64;
  const scMax = cfg.shortcutMaxT || 0.77;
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
    minimap: { outline, shortcutOutline, startPt },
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
  const inShortcut = progress >= (cfg.shortcutMinT || 0.64) && progress <= (cfg.shortcutMaxT || 0.77);
  const innerLimit = inShortcut ? (cfg.shortcutMaxInnerOffset || -6.3) : -cfg.maxLateralOffset;
  const outerLimit = cfg.maxLateralOffset;
  const innerThreshold = inShortcut ? (innerLimit + 0.55) : -cfg.smartSteerThreshold;
  const outerThreshold = cfg.smartSteerThreshold;

  let next = lateralOffset + inputX * cfg.steerLateralSpeed * dt;

  // 급커브(헤어핀/S자)에서 무조작 시 자연스러운 코너링 보조
  if (sample && Math.abs(sample.curvature) > 0.015 && Math.abs(inputX) < 0.25) {
    const assistDir = sample.curvature > 0 ? 1 : -1;
    next -= assistDir * Math.min(2.2, Math.abs(sample.curvature) * 48) * dt * 0.45;
  }

  // 트랙 외곽/내곽 이탈 방지 자석 복원력
  if (next > outerThreshold) {
    next -= (next - outerThreshold) * cfg.smartSteerRestore * dt;
  } else if (next < innerThreshold) {
    next += (innerThreshold - next) * cfg.smartSteerRestore * dt;
  }

  // 손을 떼고 있을 때 안전 범위 안쪽으로 부드럽게 정렬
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
  const scMin = cfg.shortcutMinT || 0.64;
  const scMax = cfg.shortcutMaxT || 0.77;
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

  // 1) 넓은 초록 경기장 잔디 바닥
  const grass = new THREE.Mesh(
    new THREE.PlaneGeometry(340, 340),
    toonMat(0x4ADE80, { rough: 0.86 })
  );
  grass.rotation.x = -Math.PI / 2;
  grass.position.y = -0.05;
  grass.receiveShadow = true;
  root.add(grass);

  // 2) 단일 3D 입체 아스팔트 도로 리본 (섹터 3 무지개 고가 다리 색상 포함)
  const bridgeColors = [0xEF4444, 0xF97316, 0xFACC15, 0x22C55E, 0x38BDF8, 0xA855F7];
  const asphaltGeo = buildCircuitRibbonGeometry(track, halfTrack, 0.02, (u) => {
    if (u >= 0.42 && u <= 0.58) {
      const idx = Math.floor(((u - 0.42) / 0.16) * bridgeColors.length) % bridgeColors.length;
      return [bridgeColors[idx], bridgeColors[(idx + 2) % bridgeColors.length]];
    }
    return [0x334155, 0x3B475C];
  });
  const asphaltMat = toonMat(0xFFFFFF, { rough: 0.82 });
  asphaltMat.vertexColors = true;
  const asphalt = new THREE.Mesh(asphaltGeo, asphaltMat);
  asphalt.receiveShadow = true;
  root.add(asphalt);

  // 섹터 4 안쪽 지름길(숏컷) 통로 메시
  const shortcutMesh = new THREE.Mesh(
    buildShortcutRibbonGeometry(track, cfg),
    toonMat(0x0284C7, { emissive: 0x0EA5E9, emissiveIntensity: 0.25, rough: 0.65 })
  );
  root.add(shortcutMesh);

  // 3) InstancedMesh 중앙선 점선 / 빨강·하양 연석 / 타이어 방호벽 / 외곽 나무 (모바일 60fps)
  const dummy = new THREE.Object3D();

  // 중앙선 점선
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

  // 연석 (빨강 / 하양) & 타이어 방호벽
  const curbSegs = 160;
  const redMatrices = [];
  const whiteMatrices = [];
  const tireMatrices = [];

  for (let i = 0; i < curbSegs; i++) {
    const u = i / curbSegs;
    const sp = sampleCircuitTrack(track, u * perimeter);
    const inSc = u >= cfg.shortcutMinT && u <= cfg.shortcutMaxT;
    const onBridge = u >= 0.42 && u <= 0.58;

    [-1, 1].forEach((side) => {
      // 숏컷 안쪽 구간에는 연석·타이어 생략해 지름길 진입 허용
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

  // 무지개 고가 다리 교각 + 아치 리브 (섹터 3)
  const pillarMat = toonMat(0xE2E8F0, { rough: 0.72 });
  for (let u = 0.43; u <= 0.57; u += 0.035) {
    const sp = sampleCircuitTrack(track, u * perimeter);
    if (sp.y > 1.0) {
      [-3.4, 3.4].forEach((sideOff) => {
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

  // 외곽 조경 나무 (InstancedMesh)
  const treeCount = 44;
  const treeTrunks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.65, 2.2, 0.65), toonMat(0x78350F), treeCount);
  const treeLeaves = new THREE.InstancedMesh(new THREE.ConeGeometry(2.1, 4.2, 6), toonMat(0x16A34A), treeCount);
  for (let i = 0; i < treeCount; i++) {
    const u = i / treeCount;
    const sp = sampleCircuitTrack(track, u * perimeter);
    const side = i % 2 === 0 ? 1 : -1;
    const dist = halfTrack + 5.8 + (i % 3) * 1.4;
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

  // 4) 구간별 부스터 패드 배치 (다리 위 2개 + 숏컷 1개 + 파이널 다운힐 2개 = 총 5개)
  const boostPadSpecs = [
    { u: 0.47, laneOff: 0 },     // 섹터 3 고가 다리 1
    { u: 0.53, laneOff: 0 },     // 섹터 3 고가 다리 2
    { u: 0.705, laneOff: -5.2 }, // 섹터 4 안쪽 지름길
    { u: 0.85, laneOff: -1.4 },  // 섹터 5 다운힐 1
    { u: 0.92, laneOff: 1.4 }    // 섹터 5 다운힐 2
  ];
  const boostPads = boostPadSpecs.map((spec) => {
    const sPos = spec.u * perimeter;
    const sp = sampleCircuitTrack(track, sPos);
    const padMesh = buildBoostPadMesh();
    padMesh.position.set(sp.x + sp.rx * spec.laneOff, sp.y + 0.02, sp.z + sp.rz * spec.laneOff);
    padMesh.rotation.set(sp.pitch, sp.yaw, 0);
    root.add(padMesh);
    return { s: sPos, laneOff: spec.laneOff, mesh: padMesh, cooldown: 0 };
  });

  // 5) 스타트/피니시 아치 & 관중석 & 인필드 시상대
  const sp0 = sampleCircuitTrack(track, 0);
  const startArch = buildStartFinishArch('🏁 FINISH · 1바퀴 대장정', cfg.trackWidth + 1.8, 0xFACC15);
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

  // 6) 영웅 & 포켓몬 3마리 미니 카트
  const heroKart = buildMiniKartMesh(cfg.kartColors[0]);
  root.add(heroKart.group);

  const hero = {
    isHero: true,
    name: '나',
    s: -2.0,
    totalDist: 0,
    lateralOffset: 0,
    lastSector: 1,
    highestSector: 1,
    boostTimer: 0,
    boostCooldown: 0,
    finished: false,
    finishTime: null,
    rank: 1,
    lastSparkAt: 0,
    driftYaw: 0
  };

  const aiRacers = petIds.slice(0, 3).map((pid, idx) => {
    const laneOffset = cfg.aiLaneOffsets[idx % cfg.aiLaneOffsets.length];
    const holder = new THREE.Group();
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
      baseSpeed: cfg.baseSpeed * (0.94 + idx * 0.04),
      s: -2.0 - idx * 1.1,
      totalDist: 0,
      finished: false,
      finishTime: null
    };
  });

  let phase = 'countdown';
  let raceElapsed = 0;
  let podiumElapsed = 0;
  let finalResult = null;
  let lastFireworkAt = -1;

  function placeHeroOnTrack(dt = 0) {
    const sp = sampleCircuitTrack(track, hero.s);
    const wx = sp.x + sp.rx * hero.lateralOffset;
    const wz = sp.z + sp.rz * hero.lateralOffset;

    heroKart.group.position.set(wx, sp.y, wz);
    heroKart.group.rotation.set(sp.pitch, sp.yaw + hero.driftYaw, 0);
    heroKart.setBoosting(hero.boostTimer > 0);
    if (dt > 0 && phase === 'racing') {
      const wheelSpin = (hero.boostTimer > 0 ? 18 : 12) * dt;
      heroKart.wheels.forEach((w) => { w.rotation.x += wheelSpin; });
    }

    playerPivot.position.set(wx, sp.y + 0.46, wz);
    playerPivot.rotation.set(0, sp.yaw + hero.driftYaw, 0);
    if (heroRig) {
      if (heroRig.legL) heroRig.legL.rotation.x = -1.1;
      if (heroRig.legR) heroRig.legR.rotation.x = -1.1;
      if (heroRig.armL) heroRig.armL.rotation.x = -0.85;
      if (heroRig.armR) heroRig.armR.rotation.x = -0.85;
      if (heroRig.root) heroRig.root.rotation.set(sp.pitch * 0.45, 0, 0);
    }
    return { wx, wy: sp.y, wz, sp };
  }

  function placeAiOnTrack(ai, dt = 0) {
    const sp = sampleCircuitTrack(track, ai.s);
    const wx = sp.x + sp.rx * ai.laneOffset;
    const wz = sp.z + sp.rz * ai.laneOffset;
    ai.holder.position.set(wx, sp.y, wz);
    ai.holder.rotation.set(sp.pitch, sp.yaw, 0);
    if (dt > 0 && phase === 'racing') {
      ai.kart.wheels.forEach((w) => { w.rotation.x += 12 * dt; });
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
    hero.boostTimer = cfg.boostDuration;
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
        playerPivot.position.set(slot.x, slot.y, slot.z);
        playerPivot.rotation.set(0, 0, 0);
        if (heroRig && heroRig.playAnim) heroRig.playAnim('cheer', PODIUM_DURATION_SEC);
      } else {
        const ai = aiRacers.find((a, idx) => ('ai_' + idx) === entry.key);
        if (ai) {
          ai.kart.group.visible = false;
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
      if (hero.boostTimer > 0) hero.boostTimer = Math.max(0, hero.boostTimer - dt);
      if (hero.boostCooldown > 0) hero.boostCooldown = Math.max(0, hero.boostCooldown - dt);

      const curSample = sampleCircuitTrack(track, hero.s);
      const inShortcutLane =
        curSample.progress >= cfg.shortcutMinT &&
        curSample.progress <= cfg.shortcutMaxT &&
        hero.lateralOffset < -3.7;

      let speed = hero.boostTimer > 0 ? cfg.boostSpeed : cfg.baseSpeed;
      if (inShortcutLane) speed *= cfg.shortcutSpeedFactor;

      hero.s += speed * dt;
      hero.totalDist += speed * dt;
      hero.lateralOffset = stepSmartSteer(hero.lateralOffset, inputX, dt, cfg, curSample, curSample.progress);

      // 드리프트 연출 및 스파크 파티클 (급커브 조향 시)
      const isDrifting = Math.abs(curSample.curvature) > 0.016 && Math.abs(inputX) > 0.22;
      const targetDrift = isDrifting ? -Math.sign(inputX) * 0.16 : 0;
      hero.driftYaw += (targetDrift - hero.driftYaw) * Math.min(1, dt * 8.5);

      // 부스터 패드 통과 판정
      const sMod = ((hero.s % perimeter) + perimeter) % perimeter;
      for (const pad of boostPads) {
        if (pad.cooldown > 0) pad.cooldown = Math.max(0, pad.cooldown - dt);
        const ds = Math.abs(sMod - pad.s);
        const wrapDs = Math.min(ds, perimeter - ds);
        if (pad.cooldown <= 0 && wrapDs < 2.1 && Math.abs(hero.lateralOffset - pad.laneOff) < 1.9) {
          pad.cooldown = 1.6;
          activateHeroBoost(true);
        }
      }

      const heroPos = placeHeroOnTrack(dt);
      if ((hero.boostTimer > 0 || isDrifting) && raceElapsed - hero.lastSparkAt > 0.085) {
        hero.lastSparkAt = raceElapsed;
        const sparkCol = hero.boostTimer > 0 ? 0xFB923C : 0xFACC15;
        spawnBurst(heroPos.wx - heroPos.sp.tx * 1.15, heroPos.wy + 0.35, heroPos.wz - heroPos.sp.tz * 1.15, sparkCol, 4);
      }

      // 5섹터 순차 체크포인트 & 완주 판정 (totalLaps = 1)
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

      // 포켓몬 3마리 고무줄 AI
      aiRacers.forEach((ai) => {
        if (!ai.finished) {
          let aiSpeed = ai.baseSpeed;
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

      // 미니맵 실시간 레이서 좌표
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
        boostActive: hero.boostTimer > 0,
        boostReadyRatio: hero.boostCooldown <= 0 ? 1 : Math.max(0, 1 - hero.boostCooldown / cfg.boostCooldown),
        minimap: {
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
        fov: hero.boostTimer > 0 ? 62 : 54,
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
