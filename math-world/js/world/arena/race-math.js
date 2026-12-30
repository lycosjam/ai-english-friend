/* =========================================================
 * js/world/arena/race-math.js · 레이싱 540m 그랑프리 서킷 수학·랩 래핑·미니맵·순위 계산
 * - createGrandPrixTrack, sampleCircuitTrack, stepSmartSteer
 * - wrapDeltaS, computeLiveStandings, BRIDGE_START_U, BRIDGE_END_U
 * ========================================================= */
import * as THREE from '../../../vendor/three.module.js';
import { RACE_CONFIG } from './arena-config.js?v=20261220e';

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

export const BRIDGE_START_U = 0.50;
export const BRIDGE_END_U = 0.67;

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

export function wrapDeltaS(sA, sB, perimeter) {
  let d = ((sA - sB) % perimeter + perimeter) % perimeter;
  if (d > perimeter * 0.5) d -= perimeter;
  return d;
}

export function computeLiveStandings(hero, aiRacers) {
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
