/* =========================================================
 * js/world/arena/sled-math.js · 눈썰매 540m S자 슬로프 곡선 수학 & 미니맵·순위 계산
 * - getSledCenterX, getSlopeY, getSledPitch, getSledYaw, getSledCurvature
 * - getSledSectorIndex, stepSledSmartSteer, buildSledMinimapData, computeSledStandings
 * ========================================================= */
import { SLED_CONFIG } from './arena-config.js?v=20261220e';

export function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(1e-6, edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function envelope(d, a, b, fade = 18) {
  return smoothstep(a, a + fade, d) * (1 - smoothstep(b - fade, b, d));
}

export function getSledCenterX(z, cfg = SLED_CONFIG) {
  const d = Math.max(0, Math.min(cfg.slopeLength, -z));
  // 출발 15m부터 바로 시작되는 다이나믹 연속 S자 슬라롬 (d=0, d=540에서 x=0 복귀)
  const s1 = envelope(d, 6, 118, 16) * Math.sin(((d - 8) / 96) * Math.PI * 2.2) * 9.2;
  const s2 = envelope(d, 102, 234, 20) * Math.sin(((d - 110) / 115) * Math.PI * 2.4) * 15.0;
  const s3 = envelope(d, 215, 342, 20) * Math.sin(((d - 220) / 112) * Math.PI * 2.0) * 9.8;
  const s4 = envelope(d, 322, 448, 20) * Math.sin(((d - 330) / 110) * Math.PI * 2.0) * 8.2;
  const s5 = envelope(d, 434, 536, 18) * Math.sin(((d - 438) / 92) * Math.PI * 2.0) * 5.5;
  return s1 + s2 + s3 + s4 + s5;
}

export function getSlopeY(z, cfg = SLED_CONFIG) {
  const d = Math.max(0, Math.min(cfg.slopeLength, -z));
  const baseDrop = -0.115 * d;
  const wave1 = envelope(d, 15, 115, 20) * Math.sin(((d - 15) / 100) * Math.PI * 2) * 2.0;
  const wave2 = envelope(d, 110, 225, 20) * Math.sin(((d - 110) / 115) * Math.PI * 3) * 1.85;
  const tunnelDip = -envelope(d, 220, 335, 24) * 2.3;
  const wave4 = envelope(d, 330, 442, 20) * Math.sin(((d - 330) / 112) * Math.PI * 3) * 2.2;
  const finalDrop = -14.5 * smoothstep(440, 535, d);
  return baseDrop + wave1 + wave2 + tunnelDip + wave4 + finalDrop;
}

export function getSledPitch(z, cfg = SLED_CONFIG) {
  const z0 = Math.max(-cfg.slopeLength, Math.min(0, z + 1.0));
  const z1 = Math.max(-cfg.slopeLength, Math.min(0, z - 1.0));
  const dz = Math.max(0.1, z0 - z1);
  const dy = getSlopeY(z1, cfg) - getSlopeY(z0, cfg);
  // 내리막(dy < 0)이면 정면(+Z 로컬이 -Z 월드 향할 때) 앞코가 아래로 숙이는 양(+) 피치
  return Math.atan2(-dy, dz);
}

export function getSledYaw(z, cfg = SLED_CONFIG) {
  const z0 = Math.max(-cfg.slopeLength, Math.min(0, z + 1.5));
  const z1 = Math.max(-cfg.slopeLength, Math.min(0, z - 1.5));
  const dz = Math.max(0.1, z0 - z1);
  const dx = getSledCenterX(z1, cfg) - getSledCenterX(z0, cfg);
  // heroRig & 포켓몬 3D 모델 정면 = +Z (rotation.y = 0)
  // 직진 -Z(dx=0, -dz<0)일 때 Math.atan2(0, -dz) = Math.PI → 앞(-Z)을 바라봄
  return Math.atan2(dx, -dz);
}

export function getSledCurvature(z, cfg = SLED_CONFIG) {
  const zPrev = Math.max(-cfg.slopeLength, Math.min(0, z + 2.5));
  const zNext = Math.max(-cfg.slopeLength, Math.min(0, z - 2.5));
  let dYaw = getSledYaw(zNext, cfg) - getSledYaw(zPrev, cfg);
  while (dYaw > Math.PI) dYaw -= Math.PI * 2;
  while (dYaw < -Math.PI) dYaw += Math.PI * 2;
  return dYaw / Math.max(0.5, zPrev - zNext);
}

export function getSledSectorIndex(z, cfg = SLED_CONFIG) {
  const d = Math.max(0, Math.min(cfg.slopeLength, -z));
  for (let i = 0; i < cfg.sectors.length; i++) {
    if (d < cfg.sectors[i].end) return i + 1;
  }
  return cfg.sectors.length;
}

export function stepSledSmartSteer(lateralOffset, inputX, dt, cfg = SLED_CONFIG, curvature = 0) {
  const threshold = cfg.smartSteerThreshold != null ? cfg.smartSteerThreshold : 4.35;
  const maxOff = cfg.maxLateralOffset != null ? cfg.maxLateralOffset : 5.15;
  const steerSpeed = cfg.steerLateralSpeed != null ? cfg.steerLateralSpeed : 8.6;
  const restore = cfg.smartSteerRestore != null ? cfg.smartSteerRestore : 6.2;

  let next = lateralOffset + inputX * steerSpeed * dt;

  // 큰 S커브에서 손을 떼고 있을 때 자연스러운 코너링 보조
  if (Math.abs(curvature) > 0.012 && Math.abs(inputX) < 0.22) {
    // curvature < 0 (우회전) → 오른쪽(+X) 방향과 반대쪽으로 살짝 밀리지 않도록 보조
    const assistDir = curvature > 0 ? -1 : 1;
    next += assistDir * Math.min(2.0, Math.abs(curvature) * 34) * dt * 0.38;
  }

  // 양쪽 눈벽 이탈 방지 자석 복원력
  if (next > threshold) {
    next -= (next - threshold) * restore * dt;
  } else if (next < -threshold) {
    next += (-threshold - next) * restore * dt;
  }

  // 무조작 시 중앙 안전폭(±3.0m)으로 부드럽게 정렬
  if (Math.abs(inputX) < 0.08) {
    if (next > 3.0) next -= (next - 3.0) * 1.45 * dt;
    else if (next < -3.0) next += (-3.0 - next) * 1.45 * dt;
  }

  return Math.max(-maxOff, Math.min(maxOff, next));
}

export function buildSledMinimapData(cfg = SLED_CONFIG) {
  const slopeLen = cfg.slopeLength;
  const samples = 72;
  let minX = Infinity;
  let maxX = -Infinity;
  const pts = [];
  for (let i = 0; i <= samples; i++) {
    const d = (i / samples) * slopeLen;
    const wx = getSledCenterX(-d, cfg);
    minX = Math.min(minX, wx);
    maxX = Math.max(maxX, wx);
    pts.push({ d, wx });
  }
  const spanX = Math.max(24, maxX - minX + 12);
  const midX = (minX + maxX) * 0.5;
  const norm = (wx, wz) => {
    const d = Math.max(0, Math.min(slopeLen, -wz));
    return {
      nx: Math.max(0.1, Math.min(0.9, 0.5 + ((wx - midX) / spanX) * 0.78)),
      ny: 0.90 - (d / slopeLen) * 0.80
    };
  };
  const outline = pts.map((p) => norm(p.wx, -p.d));
  return {
    closed: false,
    outline,
    startPt: outline[0],
    finishPt: outline[outline.length - 1],
    worldToMinimap: norm
  };
}

export function computeSledStandings(hero, aiRacers) {
  const list = [
    { key: 'hero', isHero: true, name: '나', progress: -hero.z, finished: hero.finished, finishTime: hero.finishTime }
  ];
  aiRacers.forEach((ai, idx) => {
    list.push({
      key: 'ai_' + idx,
      isHero: false,
      id: ai.id,
      name: ai.name,
      progress: -ai.z,
      finished: ai.finished,
      finishTime: ai.finishTime
    });
  });
  list.sort((a, b) => {
    if (a.finished && b.finished) return (a.finishTime || 0) - (b.finishTime || 0);
    if (a.finished) return -1;
    if (b.finished) return 1;
    return b.progress - a.progress;
  });
  return list;
}
