/* =========================================================
 * js/world/arena/arena-sled.js · 눈썰매 롱 코스 (540m · 마리오카트 S자 슬라롬)
 * - 캐릭터/포켓몬 정면 주행 수정 (getSledYaw = Math.atan2(dx, -dz))
 * - 3레인 스냅 폐지 → 연속 아날로그 좌우 조향 + Smart Steer + 카빙 틸트
 * - 출발 직후부터 큰 S자 슬라롬, 대협곡 좌/우 갈림길, 얼음동굴, 점프파크, 급경사
 * - 바나나 껍질(360° 스핀아웃), 무지개 ? 아이템 박스(자동 발동),
 *   AI 포켓몬 바나나/터보/몬스터볼 발사, 우측 상단 코스 미니맵 지원
 * ========================================================= */
import * as THREE from '../../../vendor/three.module.js';
import { toonMat, disposeObject3D } from '../three-utils.js?v=20261207l';
import { SLED_CONFIG, ARENA_ITEM_CONFIG, PODIUM_DURATION_SEC } from './arena-config.js?v=20261220e';
import {
  createArenaPokemonActor,
  createEmojiBubbleSprite,
  buildSledTubeMesh,
  buildStartFinishArch,
  buildSpectatorStand,
  buildPodiumStage,
  computePodiumCamera,
  buildBananaPeelMesh,
  buildItemBoxMesh,
  buildPokeballProjectileMesh,
  buildStarShieldMesh,
  buildTurnArrowSignMesh,
  rollAutoArenaItem
} from './arena-shared.js?v=20261225j';

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(1e-6, edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function envelope(d, a, b, fade = 18) {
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

function buildCurvedRibbonGeometry(segs, getCenterPt, halfWidth, yOffset, colorFn) {
  const positions = [];
  const colors = [];
  const indices = [];
  const tmpCol = new THREE.Color();

  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const pt = getCenterPt(u);
    const hw = typeof halfWidth === 'function' ? halfWidth(u) : halfWidth;
    const lx = pt.x - hw;
    const rx = pt.x + hw;
    const y = pt.y + (typeof yOffset === 'function' ? yOffset(u) : yOffset);
    positions.push(lx, y, pt.z, rx, y, pt.z);
    if (colorFn) {
      tmpCol.setHex(colorFn(u, pt));
      colors.push(tmpCol.r, tmpCol.g, tmpCol.b, tmpCol.r, tmpCol.g, tmpCol.b);
    }
    if (i < segs) {
      const b = i * 2;
      indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  if (colorFn) {
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  }
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildCurvedWallRibbon(segs, sideSign, innerOffset, width, heightFn, slopeLength, cfg, colorFn) {
  const positions = [];
  const colors = [];
  const indices = [];
  const tmpCol = new THREE.Color();

  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const d = u * slopeLength;
    const z = -d;
    const cx = getSledCenterX(z, cfg);
    const cy = getSlopeY(z, cfg);
    const h = heightFn(d);
    const innerX = cx + sideSign * innerOffset;
    const outerX = cx + sideSign * (innerOffset + width);
    positions.push(innerX, cy - 0.5, z, innerX, cy + h, z, outerX, cy + h * 0.85, z);
    tmpCol.setHex(colorFn(d));
    colors.push(tmpCol.r, tmpCol.g, tmpCol.b, tmpCol.r, tmpCol.g, tmpCol.b, tmpCol.r, tmpCol.g, tmpCol.b);
    if (i < segs) {
      const b = i * 3;
      if (sideSign < 0) {
        indices.push(b, b + 3, b + 1, b + 1, b + 3, b + 4);
        indices.push(b + 1, b + 4, b + 2, b + 2, b + 4, b + 5);
      } else {
        indices.push(b, b + 1, b + 3, b + 1, b + 4, b + 3);
        indices.push(b + 1, b + 2, b + 4, b + 2, b + 5, b + 4);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildSledMinimapData(cfg) {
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

function buildStarPickupMesh() {
  const g = new THREE.Group();
  const gem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.55, 0),
    toonMat(0x38BDF8, { emissive: 0x0EA5E9, emissiveIntensity: 0.65, rough: 0.25 })
  );
  const core = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.32, 0),
    toonMat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.72 })
  );
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.68, 0.06, 8, 16),
    toonMat(0xFEF08A, { emissive: 0xF59E0B, emissiveIntensity: 0.5 })
  );
  g.add(gem, core, ring);
  return { group: g, gem, ring };
}

function buildFlagGateMesh(colorHex = 0xEF4444) {
  const g = new THREE.Group();
  const poleMat = toonMat(0xFFFFFF, { rough: 0.4 });
  const bannerMat = toonMat(colorHex, { emissive: colorHex, emissiveIntensity: 0.25 });
  const pL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.8, 8), poleMat);
  pL.position.set(-1.3, 1.4, 0);
  const pR = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.8, 8), poleMat);
  pR.position.set(1.3, 1.4, 0);
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.78, 0.42, 0.14), bannerMat);
  top.position.set(0, 2.65, 0);
  const ringPad = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 0.06, 1.25),
    toonMat(colorHex, { emissive: colorHex, emissiveIntensity: 0.35, transparent: true, opacity: 0.65 })
  );
  ringPad.position.set(0, 0.05, 0);
  g.add(pL, pR, top, ringPad);
  return g;
}

function buildIceBoostZoneMesh() {
  const g = new THREE.Group();
  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(2.55, 0.07, 4.8),
    toonMat(0x0EA5E9, { emissive: 0x38BDF8, emissiveIntensity: 0.72, rough: 0.15, transparent: true, opacity: 0.88 })
  );
  pad.position.y = 0.04;
  g.add(pad);
  const chevMat = toonMat(0xFFFFFF, { emissive: 0xE0F2FE, emissiveIntensity: 0.8 });
  for (let i = 0; i < 3; i++) {
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.76, 3), chevMat);
    c.rotation.x = -Math.PI / 2;
    c.scale.set(1.2, 1.0, 0.2);
    c.position.set(0, 0.11, 1.4 - i * 1.4);
    g.add(c);
  }
  return g;
}

function buildRainbowRampMesh() {
  const g = new THREE.Group();
  const cols = [0xEF4444, 0xF97316, 0xFACC15, 0x22C55E, 0x38BDF8, 0xA855F7];
  const totalLen = 2.9;
  const segLen = totalLen / cols.length;
  for (let i = 0; i < cols.length; i++) {
    const h = 0.24 + i * 0.18;
    const mat = toonMat(cols[i], { emissive: cols[i], emissiveIntensity: 0.24 });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(2.4, h, segLen + 0.04), mat);
    bar.position.set(0, h * 0.5, totalLen * 0.5 - segLen * (i + 0.5));
    g.add(bar);
  }
  const arrow = new THREE.Mesh(
    new THREE.ConeGeometry(0.42, 0.72, 3),
    toonMat(0xFFFFFF, { emissive: 0xFEF08A, emissiveIntensity: 0.6 })
  );
  arrow.rotation.x = -Math.PI / 2;
  arrow.position.set(0, 1.56, -0.5);
  g.add(arrow);
  return g;
}

function buildObstacleMesh(variant) {
  const g = new THREE.Group();
  if (variant === 'log') {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 1.9, 10), toonMat(0x92400E, { rough: 0.82 }));
    log.rotation.z = Math.PI / 2;
    log.position.y = 0.42;
    const snowTop = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.14, 0.5), toonMat(0xF8FAFC));
    snowTop.position.set(0, 0.8, 0);
    g.add(log, snowTop);
  } else if (variant === 'rock') {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05, 0), toonMat(0x94A3B8, { rough: 0.86 }));
    rock.scale.set(1.0, 1.15, 1.2);
    rock.position.y = 0.85;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.75, 10, 6), toonMat(0xF8FAFC));
    cap.scale.set(1.1, 0.42, 1.2);
    cap.position.y = 1.62;
    g.add(rock, cap);
  } else {
    const snowMat = toonMat(0xF8FAFC, { rough: 0.72 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.62, 10, 8), snowMat);
    body.position.y = 0.58;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), snowMat);
    head.position.y = 1.42;
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.09, 6, 12), toonMat(0xEF4444));
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = 1.05;
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.42, 6), toonMat(0xF97316));
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, 1.42, 0.48);
    const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.42, 8), toonMat(0x1E293B));
    hat.position.y = 1.9;
    g.add(body, head, scarf, nose, hat);
  }
  return g;
}

function buildRollingSnowballMesh() {
  const g = new THREE.Group();
  const ball = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.12, 1),
    toonMat(0xF1F5F9, { rough: 0.78 })
  );
  const band = new THREE.Mesh(
    new THREE.TorusGeometry(1.1, 0.12, 6, 14),
    toonMat(0x7DD3FC, { emissive: 0x38BDF8, emissiveIntensity: 0.25 })
  );
  ball.add(band);
  ball.position.y = 1.12;
  g.add(ball);
  return { group: g, ball };
}

export function createSledMode(ctx) {
  const { scene, playerPivot, heroRig, spawnBurst, onToast, petIds, isMobile } = ctx;
  const cfg = SLED_CONFIG;
  const itemCfg = ARENA_ITEM_CONFIG;
  const slopeLen = cfg.slopeLength;
  const halfWidth = cfg.slopeHalfWidth || 6.8;
  const endY = getSlopeY(-slopeLen, cfg);
  const minimapData = buildSledMinimapData(cfg);

  const root = new THREE.Group();
  root.name = 'ArenaSledLongRoot';
  scene.add(root);

  const prevSky = scene.background;
  const prevFog = scene.fog;
  scene.background = new THREE.Color(0xBAE6FD);
  scene.fog = new THREE.Fog(0xE0F2FE, 52, 175);

  // 1) 곡선 설원 슬로프 단일 리본 메시 (파란 3레인 가이드 제거 → 자유로운 봅슬레이 활강감)
  const ribbonSegs = 230;
  const slopeGeo = buildCurvedRibbonGeometry(
    ribbonSegs,
    (u) => {
      const z = -u * slopeLen;
      return { x: getSledCenterX(z, cfg), y: getSlopeY(z, cfg), z };
    },
    halfWidth + 0.3,
    0,
    (u) => {
      const d = u * slopeLen;
      for (const sec of cfg.sectors) {
        if (d < sec.end) return sec.tint;
      }
      return 0xF8FAFC;
    }
  );
  const slopeMat = toonMat(0xFFFFFF, { rough: 0.74 });
  slopeMat.vertexColors = true;
  const slopeMesh = new THREE.Mesh(slopeGeo, slopeMat);
  slopeMesh.receiveShadow = true;
  root.add(slopeMesh);

  // 양쪽 빨강/파랑 봅슬레이 엣지 경계선 (코스 곡선이 선명하게 읽힘)
  const edgeMatL = toonMat(0xEF4444, { rough: 0.45, transparent: true, opacity: 0.78 });
  const edgeMatR = toonMat(0x3B82F6, { rough: 0.45, transparent: true, opacity: 0.78 });
  [-1, 1].forEach((side) => {
    const eg = buildCurvedRibbonGeometry(
      ribbonSegs,
      (u) => {
        const z = -u * slopeLen;
        return { x: getSledCenterX(z, cfg) + side * (halfWidth - 0.85), y: getSlopeY(z, cfg), z };
      },
      0.16,
      0.045,
      null
    );
    root.add(new THREE.Mesh(eg, side < 0 ? edgeMatL : edgeMatR));
  });

  // 좌·우 곡선 눈벽 / S자 협곡 절벽 리본
  const wallMat = toonMat(0xFFFFFF, { rough: 0.8 });
  wallMat.vertexColors = true;
  const wallHeightFn = (d) => {
    const canyonBoost = envelope(d, 105, 228, 18) * 3.8;
    const tunnelWall = envelope(d, 218, 332, 16) * 1.4;
    return 1.35 + canyonBoost + tunnelWall;
  };
  const wallColorFn = (d) => {
    if (d >= 220 && d < 330) return 0x7DD3FC;
    if (d >= 110 && d < 220) return 0xF1F5F9;
    return 0xE0F2FE;
  };
  root.add(new THREE.Mesh(buildCurvedWallRibbon(ribbonSegs, -1, 6.2, 2.3, wallHeightFn, slopeLen, cfg, wallColorFn), wallMat));
  root.add(new THREE.Mesh(buildCurvedWallRibbon(ribbonSegs, 1, 6.2, 2.3, wallHeightFn, slopeLen, cfg, wallColorFn), wallMat));

  // 출발 & 결승 평지 광장
  const snowFlatMat = toonMat(0xF8FAFC, { rough: 0.72 });
  const startFlat = new THREE.Mesh(new THREE.BoxGeometry(20, 1.2, 14), snowFlatMat);
  startFlat.position.set(0, -0.6, 6.5);
  const finishFlat = new THREE.Mesh(new THREE.BoxGeometry(30, 1.2, 34), snowFlatMat);
  finishFlat.position.set(0, endY - 0.6, -slopeLen - 16);
  root.add(startFlat, finishFlat);

  // 2) InstancedMesh 경량 배경 소품
  const dummy = new THREE.Object3D();

  const pineSpots = [];
  for (let d = 8; d <= 116; d += 9) {
    pineSpots.push({ d, side: -1, off: 9.0 + (d % 3) * 0.9, sc: 1.0 + (d % 5) * 0.08 });
    pineSpots.push({ d: d + 4, side: 1, off: 9.0 + (d % 4) * 0.7, sc: 0.95 + (d % 4) * 0.09 });
  }
  for (let d = 335; d <= 525; d += 17) {
    pineSpots.push({ d, side: -1, off: 9.6, sc: 1.05 });
    pineSpots.push({ d: d + 8, side: 1, off: 9.6, sc: 1.05 });
  }
  const pCount = pineSpots.length;
  const pineTrunks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.45, 1.3, 0.45), toonMat(0x78350F), pCount);
  const pineC1 = new THREE.InstancedMesh(new THREE.ConeGeometry(1.4, 1.7, 6), toonMat(0x15803D), pCount);
  const pineC2 = new THREE.InstancedMesh(new THREE.ConeGeometry(1.0, 1.4, 6), toonMat(0x16A34A), pCount);
  const pineCap = new THREE.InstancedMesh(new THREE.ConeGeometry(0.66, 0.85, 6), toonMat(0xF8FAFC, { rough: 0.7 }), pCount);
  pineSpots.forEach((sp, i) => {
    const z = -sp.d;
    const x = getSledCenterX(z, cfg) + sp.side * sp.off;
    const y = getSlopeY(z, cfg);
    const sc = sp.sc;
    dummy.position.set(x, y + 0.65 * sc, z);
    dummy.rotation.set(0, i * 0.7, 0);
    dummy.scale.setScalar(sc);
    dummy.updateMatrix();
    pineTrunks.setMatrixAt(i, dummy.matrix);
    dummy.position.set(x, y + 1.9 * sc, z);
    dummy.updateMatrix();
    pineC1.setMatrixAt(i, dummy.matrix);
    dummy.position.set(x, y + 2.8 * sc, z);
    dummy.updateMatrix();
    pineC2.setMatrixAt(i, dummy.matrix);
    dummy.position.set(x, y + 3.22 * sc, z);
    dummy.updateMatrix();
    pineCap.setMatrixAt(i, dummy.matrix);
  });
  root.add(pineTrunks, pineC1, pineC2, pineCap);

  // 섹터 2 협곡 절벽 블록
  const cliffCount = 24;
  const cliffMesh = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(2.6, 0),
    toonMat(0xF1F5F9, { rough: 0.82 }),
    cliffCount
  );
  for (let i = 0; i < cliffCount; i++) {
    const d = 112 + Math.floor(i / 2) * 9.5;
    const side = i % 2 === 0 ? -1 : 1;
    const z = -d;
    const x = getSledCenterX(z, cfg) + side * (9.5 + (i % 3) * 0.5);
    const y = getSlopeY(z, cfg) + 2.2 + (i % 3) * 0.8;
    dummy.position.set(x, y, z);
    dummy.rotation.set(i * 0.3, i * 0.9, 0);
    dummy.scale.set(1.1, 1.35 + (i % 2) * 0.4, 1.3);
    dummy.updateMatrix();
    cliffMesh.setMatrixAt(i, dummy.matrix);
  }
  root.add(cliffMesh);

  // 섹터 3 얼음 동굴 터널 (반원형 얼음 아치 11개)
  const archCount = 11;
  const iceArchMesh = new THREE.InstancedMesh(
    new THREE.TorusGeometry(6.9, 0.55, 7, 16, Math.PI),
    toonMat(0x38BDF8, { emissive: 0x0EA5E9, emissiveIntensity: 0.38, rough: 0.2, transparent: true, opacity: 0.86 }),
    archCount
  );
  for (let i = 0; i < archCount; i++) {
    const d = 228 + i * 9.5;
    const z = -d;
    dummy.position.set(getSledCenterX(z, cfg), getSlopeY(z, cfg) - 0.1, z);
    dummy.rotation.set(0, getSledYaw(z, cfg) - Math.PI, 0);
    dummy.scale.set(1, 1.05, 1.15);
    dummy.updateMatrix();
    iceArchMesh.setMatrixAt(i, dummy.matrix);
  }
  root.add(iceArchMesh);

  // 큰 S커브 바깥쪽 화살표 유도 표지판 (시각 가이드)
  let lastSignD = -30;
  for (let d = 24; d < slopeLen - 25; d += 12) {
    const curv = getSledCurvature(-d, cfg);
    if (Math.abs(curv) > 0.017 && d - lastSignD >= 26) {
      lastSignD = d;
      const isLeftTurn = curv > 0;
      const outSide = isLeftTurn ? 1 : -1;
      const z = -d;
      const sign = buildTurnArrowSignMesh(isLeftTurn ? -1 : 1);
      sign.position.set(getSledCenterX(z, cfg) + outSide * 6.45, getSlopeY(z, cfg) + 0.5, z);
      sign.rotation.y = getSledYaw(z, cfg) - Math.PI;
      root.add(sign);
    }
  }

  // 응원 깃발 기둥 (InstancedMesh)
  const flagD = [];
  for (let d = 16; d < slopeLen; d += 22) {
    if (d >= 222 && d <= 328) continue;
    flagD.push(d);
  }
  const flagPoles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.07, 2.3, 6), toonMat(0xF8FAFC), flagD.length * 2);
  const flagCloths = new THREE.InstancedMesh(new THREE.BoxGeometry(0.9, 0.48, 0.08), toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.2 }), flagD.length * 2);
  flagD.forEach((d, idx) => {
    [-1, 1].forEach((side, sIdx) => {
      const k = idx * 2 + sIdx;
      const z = -d;
      const x = getSledCenterX(z, cfg) + side * 6.6;
      const y = getSlopeY(z, cfg) + 1.0;
      dummy.position.set(x, y + 1.15, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      flagPoles.setMatrixAt(k, dummy.matrix);
      dummy.position.set(x + side * 0.45, y + 2.0, z);
      dummy.updateMatrix();
      flagCloths.setMatrixAt(k, dummy.matrix);
    });
  });
  root.add(flagPoles, flagCloths);

  // 스타트 / 피니시 아치 & 관중석 & 시상대
  const animatedRefs = [];
  const startArch = buildStartFinishArch('🛷 540m S자 눈썰매!', 13.4, 0x38BDF8);
  startArch.group.position.set(0, 0, -2);
  root.add(startArch.group);
  animatedRefs.push(startArch);

  const finishArch = buildStartFinishArch('🏁 피니시!', 13.8, 0xFACC15);
  finishArch.group.position.set(0, endY, -slopeLen);
  root.add(finishArch.group);
  animatedRefs.push(finishArch);

  const standL = buildSpectatorStand(14, 1);
  standL.group.position.set(-11.5, endY, -slopeLen - 9);
  const standR = buildSpectatorStand(14, -1);
  standR.group.position.set(11.5, endY, -slopeLen - 9);
  root.add(standL.group, standR.group);
  animatedRefs.push(standL, standR);

  const podium = buildPodiumStage({ x: 0, y: endY, z: -slopeLen - 14 }, 0);
  root.add(podium.group);

  // 눈송이 파티클
  const snowCount = isMobile ? 60 : 110;
  const snowPos = new Float32Array(snowCount * 3);
  for (let i = 0; i < snowCount; i++) {
    snowPos[i * 3] = (Math.random() - 0.5) * 26;
    snowPos[i * 3 + 1] = Math.random() * 14;
    snowPos[i * 3 + 2] = (Math.random() - 0.5) * 36;
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  const snowPoints = new THREE.Points(
    snowGeo,
    new THREE.PointsMaterial({ color: 0xFFFFFF, size: 0.28, transparent: true, opacity: 0.88 })
  );
  root.add(snowPoints);

  // 3) 인터랙티브 오브젝트, 바나나 껍질, 무지개 ? 아이템 박스
  const items = [];
  const itemBoxes = [];
  const snowballs = [];
  const droppedBananas = [];
  const projectiles = [];

  const addStarAt = (d, offset, yExtra = 0.9) => {
    const z = -d;
    const x = getSledCenterX(z, cfg) + offset;
    const y = getSlopeY(z, cfg) + yExtra;
    const st = buildStarPickupMesh();
    st.group.position.set(x, y, z);
    root.add(st.group);
    items.push({ kind: 'star', d, z, x, y, offset, mesh: st.group, gem: st.gem, ring: st.ring, hit: false });
  };

  const addObstacleAt = (d, offset, variant = 'snowman') => {
    const z = -d;
    const x = getSledCenterX(z, cfg) + offset;
    const y = getSlopeY(z, cfg);
    const mesh = buildObstacleMesh(variant);
    mesh.position.set(x, y, z);
    root.add(mesh);
    items.push({ kind: 'obstacle', d, z, x, y, offset, mesh, hit: false, variant });
  };

  const addBananaAt = (d, offset, isDropped = false) => {
    const z = -Math.max(4, Math.min(slopeLen - 6, d));
    const clampedOff = Math.max(-4.5, Math.min(4.5, offset));
    const x = getSledCenterX(z, cfg) + clampedOff;
    const y = getSlopeY(z, cfg);
    const mesh = buildBananaPeelMesh();
    mesh.position.set(x, y, z);
    mesh.rotation.order = 'YXZ';
    mesh.rotation.set(-getSledPitch(z, cfg), getSledYaw(z, cfg) - Math.PI, 0);
    root.add(mesh);
    const entry = { kind: 'banana', d: -z, z, x, y, offset: clampedOff, mesh, hit: false, cooldown: 0 };
    if (isDropped) {
      droppedBananas.push(entry);
      while (droppedBananas.length > itemCfg.maxDroppedBananas) {
        const old = droppedBananas.shift();
        if (old && old.mesh) {
          if (old.mesh.parent) old.mesh.parent.remove(old.mesh);
          disposeObject3D(old.mesh);
        }
      }
    } else {
      items.push(entry);
    }
    return entry;
  };

  const addIceBoostAt = (d, offset) => {
    const z = -d;
    const x = getSledCenterX(z, cfg) + offset;
    const y = getSlopeY(z, cfg);
    const pad = buildIceBoostZoneMesh();
    pad.position.set(x, y, z);
    pad.rotation.order = 'YXZ';
    pad.rotation.set(-getSledPitch(z, cfg), getSledYaw(z, cfg) - Math.PI, 0);
    root.add(pad);
    items.push({ kind: 'ice_boost', d, z, x, y, offset, mesh: pad, hit: false });
  };

  // 섹터 1 (0~110m): 깃발 게이트 4개 + 별 라인
  [28, 52, 76, 98].forEach((d, idx) => {
    const offset = [0, -2.6, 2.6, 0][idx];
    const z = -d;
    const x = getSledCenterX(z, cfg) + offset;
    const y = getSlopeY(z, cfg);
    const colors = [0xEF4444, 0xFACC15, 0x22C55E, 0xEC4899];
    const gate = buildFlagGateMesh(colors[idx]);
    gate.position.set(x, y, z);
    gate.rotation.y = getSledYaw(z, cfg) - Math.PI;
    root.add(gate);
    items.push({ kind: 'gate', d, z, x, y, offset, mesh: gate, hit: false });
    addStarAt(d - 8, offset);
  });
  [18, 40, 64, 88].forEach((d, i) => addStarAt(d, [-2.2, 2.2, -1.8, 1.8][i]));

  // 섹터 2 (110~220m): 거대 눈덩이 3개 + 좌/우 갈림길 바위 중앙 분리대 (d=154..182)
  [132, 198].forEach((d, idx) => {
    const z = -d;
    const built = buildRollingSnowballMesh();
    const y = getSlopeY(z, cfg);
    built.group.position.set(getSledCenterX(z, cfg), y, z);
    root.add(built.group);
    snowballs.push({
      d, z, y,
      phase: idx * 2.2,
      speed: 1.05 + idx * 0.2,
      x: getSledCenterX(z, cfg),
      mesh: built.group,
      ball: built.ball,
      cooldown: 0
    });
  });

  // 갈림길 중앙 눈바위 분리대: 왼쪽 = 안전한 넓은 길, 오른쪽 = 부스터+별 스릴 길!
  [154, 166, 178].forEach((d) => addObstacleAt(d, 0, 'rock'));
  addIceBoostAt(162, 3.1);
  [154, 160, 166, 174].forEach((d) => addStarAt(d, 3.1));
  addStarAt(166, -3.0);

  // 섹터 3 (220~330m): 얼음 동굴 파랑 빙판 가속존 3곳 + 눈사람 + 별
  [242, 276, 308].forEach((d, idx) => {
    const offset = [0, -2.8, 2.8][idx];
    addIceBoostAt(d, offset);
    addObstacleAt(d + 14, offset > 0 ? -2.4 : 2.4, 'snowman');
    addStarAt(d - 10, offset);
  });

  // 섹터 4 (330~440m): 3단 연속 무지개 점프대 + 공중 아치형 별 5개
  [345, 378, 411].forEach((d, idx) => {
    const offset = [0, 2.7, -2.7][idx];
    const z = -d;
    const x = getSledCenterX(z, cfg) + offset;
    const y = getSlopeY(z, cfg);
    const ramp = buildRainbowRampMesh();
    ramp.position.set(x, y, z);
    ramp.rotation.order = 'YXZ';
    ramp.rotation.set(-getSledPitch(z, cfg), getSledYaw(z, cfg) - Math.PI, 0);
    root.add(ramp);
    items.push({ kind: 'ramp', d, z, x, y, offset, mesh: ramp, hit: false });

    for (let s = 0; s < 5; s++) {
      const sd = d + 3.2 + s * 2.8;
      const arcH = Math.sin(((s + 0.5) / 5) * Math.PI) * cfg.rampJumpHeight + 0.85;
      addStarAt(sd, offset, arcH);
    }
  });

  // 섹터 5 (440~540m): 라스트 급경사 연속 가속 패드 3곳 + 통나무 + 별
  [456, 484, 512].forEach((d, idx) => {
    const offset = [-2.5, 0, 2.5][idx];
    addIceBoostAt(d, offset);
    addStarAt(d + 10, offset);
    addObstacleAt(d + 7, idx === 1 ? -2.8 : -offset, 'log');
  });

  // 트랙 곳곳 바나나 껍질 18개 배치 (출발 직후 ~ 피니시 직전까지 고르게!)
  const bananaSpecs = [
    [22, 2.6], [36, -2.3], [60, 0.2], [82, -2.8], [104, 2.1],
    [122, -2.1], [144, 2.6], [170, 2.9], [186, -2.4], [210, 0.5],
    [236, 2.6], [262, -2.2], [294, 0.4], [322, -2.6],
    [360, -2.1], [396, 2.4], [430, 0.0], [472, 2.2], [500, -1.9], [522, 0.8]
  ];
  bananaSpecs.forEach(([d, off]) => addBananaAt(d, off, false));

  // 무지개 ? 아이템 박스 6줄 × 3개 (통과 시 즉시 자동 발동!)
  [46, 126, 206, 286, 366, 448].forEach((d) => {
    const z = -d;
    const cy = getSlopeY(z, cfg);
    const cx = getSledCenterX(z, cfg);
    [-2.8, 0, 2.8].forEach((off) => {
      const built = buildItemBoxMesh();
      built.group.position.set(cx + off, cy, z);
      root.add(built.group);
      itemBoxes.push({ d, z, x: cx + off, y: cy, offset: off, mesh: built.group, box: built.box, core: built.core, respawnTimer: 0 });
    });
  });

  // 4) 영웅 튜브 썰매 + 무적 스타 쉴드 + 이모지 말풍선
  const heroTube = buildSledTubeMesh(cfg.tubeColors[0]);
  heroTube.rotation.order = 'YXZ';
  root.add(heroTube);

  const heroStarShield = buildStarShieldMesh();
  root.add(heroStarShield.group);

  const heroBubble = createEmojiBubbleSprite('😵');
  heroBubble.sprite.visible = false;
  root.add(heroBubble.sprite);

  if (playerPivot) playerPivot.rotation.order = 'YXZ';

  const hero = {
    isHero: true,
    name: '나',
    lateralOffset: 0,
    smoothSteer: 0,
    swipeNudge: 0,
    x: 0,
    z: 0,
    y: 0,
    jumpY: 0,
    jumpTimer: 0,
    jumpDuration: cfg.manualJumpDuration,
    jumpHeight: cfg.manualJumpHeight,
    jumpIsFlip: false,
    jumpCooldown: 0,
    boostTimer: 0,
    boostSpeed: cfg.iceBoostSpeed,
    starTimer: 0,
    spinTimer: 0,
    spinDuration: cfg.spinOutSec,
    stunTimer: 0,
    graceTimer: 0,
    bubbleTimer: 0,
    itemBanner: null,
    itemBannerSeq: 0,
    starsCollected: 0,
    rampsHit: 0,
    gatesPassed: 0,
    starScore: 0,
    jumpScore: 0,
    gateScore: 0,
    smashScore: 0,
    lastSector: 1,
    finished: false,
    finishTime: null,
    rank: 1
  };

  // 5) 포켓몬 3마리 AI 튜브 썰매 (actor.group.rotation.y = 0 → 정면 주행!)
  const aiRacers = petIds.slice(0, 3).map((pid, idx) => {
    const startOff = idx === 0 ? -2.8 : (idx === 1 ? 2.8 : 0);
    const startZ = idx === 2 ? 1.8 : 0.6;
    const holder = new THREE.Group();
    holder.rotation.order = 'YXZ';
    const tube = buildSledTubeMesh(cfg.tubeColors[idx + 1] || 0x38BDF8);
    const actor = createArenaPokemonActor(pid, { scale: 0.78 });
    actor.group.position.set(0, 0.2, 0);
    actor.group.rotation.y = 0; // 정면(+Z 로컬) 고정 → holder.rotation.y = getSledYaw()로 -Z 주행!
    holder.add(tube, actor.group);
    root.add(holder);

    return {
      isHero: false,
      id: pid,
      name: actor.name,
      actor,
      holder,
      tube,
      lateralOffset: startOff,
      targetOffset: startOff,
      x: getSledCenterX(startZ, cfg) + startOff,
      z: startZ,
      y: getSlopeY(startZ, cfg),
      baseSpeed: cfg.baseSpeed * (0.95 + idx * 0.032),
      dodgeCd: 0,
      spinTimer: 0,
      spinDuration: cfg.spinOutSec,
      boostTimer: 0,
      graceTimer: 0,
      itemCd: 5.5 + idx * 2.8,
      finished: false,
      finishTime: null,
      rank: idx + 2
    };
  });

  let phase = 'countdown';
  let raceElapsed = 0;
  let podiumElapsed = 0;
  let finalResult = null;
  let lastFireworkAt = -1;
  let aiGlobalHeroAttackCd = 4.0;

  function triggerItemBanner(text, kind) {
    hero.itemBannerSeq += 1;
    hero.itemBanner = { seq: hero.itemBannerSeq, text, kind };
  }

  function spawnPokeballProjectile(ownerIsHero, ownerAi, startZ, startOff, targetAi = null) {
    const built = buildPokeballProjectileMesh(!ownerIsHero);
    const x = getSledCenterX(startZ, cfg) + startOff;
    const y = getSlopeY(startZ, cfg);
    built.group.position.set(x, y, startZ);
    root.add(built.group);
    projectiles.push({
      ownerIsHero,
      ownerAi,
      targetAi,
      z: startZ,
      lateralOffset: startOff,
      speed: ownerIsHero ? itemCfg.pokeballSpeedHero : itemCfg.pokeballSpeedAi,
      life: itemCfg.pokeballLifeSec,
      mesh: built.group,
      ball: built.ball,
      ring: built.ring,
      alive: true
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
    spawnBurst(hero.x, hero.y + hero.jumpY + 1.0, hero.z, 0xFACC15, 12);
    if (msg && onToast) onToast(msg);
    return true;
  }

  function activateAutoHeroItem(heroRank) {
    const aheadList = aiRacers
      .filter((ai) => !ai.finished && ai.z < hero.z && (hero.z - ai.z) < itemCfg.pokeballLockRange)
      .sort((a, b) => (hero.z - a.z) - (hero.z - b.z));
    const rolled = rollAutoArenaItem(heroRank, aheadList.length > 0);
    playSound('correct');
    triggerItemBanner(rolled.label, rolled.kind);

    if (rolled.id === 'turbo') {
      hero.boostTimer = Math.max(hero.boostTimer, itemCfg.turboDuration);
      hero.boostSpeed = itemCfg.turboSpeedSled;
      spawnBurst(hero.x, hero.y + 0.8, hero.z, 0xFB923C, 14);
    } else if (rolled.id === 'star') {
      hero.starTimer = Math.max(hero.starTimer, itemCfg.starDuration);
      hero.spinTimer = 0;
      hero.stunTimer = 0;
      spawnBurst(hero.x, hero.y + 1.2, hero.z, 0xFACC15, 16);
    } else if (rolled.id === 'banana') {
      addBananaAt(-hero.z - 2.6, hero.lateralOffset, true);
      spawnBurst(hero.x, hero.y + 0.6, hero.z + 2.2, 0xFACC15, 10);
    } else if (rolled.id === 'pokeball') {
      spawnPokeballProjectile(true, null, hero.z - 1.6, hero.lateralOffset, aheadList[0] || null);
      spawnBurst(hero.x, hero.y + 0.9, hero.z - 1.2, 0xEF4444, 10);
    }
  }

  function placeHeroOnTube() {
    const cx = getSledCenterX(hero.z, cfg);
    hero.x = cx + hero.lateralOffset;
    hero.y = getSlopeY(hero.z, cfg);
    const pitch = getSledPitch(hero.z, cfg);
    const yaw = getSledYaw(hero.z, cfg);
    const spinYaw = hero.spinTimer > 0
      ? (1 - hero.spinTimer / Math.max(0.05, hero.spinDuration)) * Math.PI * 4
      : 0;
    const tiltZ = hero.spinTimer > 0
      ? Math.sin(raceElapsed * 24) * 0.16
      : hero.smoothSteer * 0.24;

    if (playerPivot) {
      playerPivot.rotation.order = 'YXZ';
      playerPivot.position.set(hero.x, hero.y + hero.jumpY + 0.24, hero.z);
      playerPivot.rotation.set(0, yaw + spinYaw, 0);
    }
    heroTube.position.set(hero.x, hero.y + hero.jumpY, hero.z);
    heroTube.rotation.set(pitch, yaw + spinYaw, tiltZ);

    heroStarShield.group.visible = hero.starTimer > 0;
    if (hero.starTimer > 0) {
      heroStarShield.group.position.set(hero.x, hero.y + hero.jumpY, hero.z);
      heroStarShield.update(raceElapsed);
    }

    if (heroRig && heroRig.root) {
      if (hero.jumpIsFlip && hero.jumpTimer > 0) {
        const p = 1 - hero.jumpTimer / Math.max(0.01, hero.jumpDuration);
        heroRig.root.rotation.x = -p * Math.PI * 2;
        heroRig.root.rotation.z = 0;
      } else {
        heroRig.root.rotation.x = pitch * 0.65;
        heroRig.root.rotation.z = tiltZ;
      }
    }

    if (hero.bubbleTimer > 0) {
      heroBubble.sprite.visible = true;
      heroBubble.sprite.position.set(hero.x, hero.y + hero.jumpY + 2.35, hero.z);
    } else {
      heroBubble.sprite.visible = false;
    }
  }

  function placeAiOnTube(ai) {
    ai.x = getSledCenterX(ai.z, cfg) + ai.lateralOffset;
    ai.y = getSlopeY(ai.z, cfg);
    const spinYaw = ai.spinTimer > 0
      ? (1 - ai.spinTimer / Math.max(0.05, ai.spinDuration)) * Math.PI * 4
      : 0;
    const tiltZ = ai.spinTimer > 0
      ? Math.sin(raceElapsed * 22) * 0.14
      : Math.max(-0.22, Math.min(0.22, (ai.targetOffset - ai.lateralOffset) * 0.1));
    ai.holder.position.set(ai.x, ai.y, ai.z);
    ai.holder.rotation.set(getSledPitch(ai.z, cfg), getSledYaw(ai.z, cfg) + spinYaw, tiltZ);
  }

  placeHeroOnTube();
  aiRacers.forEach(placeAiOnTube);

  function computeLiveStandings() {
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

  function enterPodiumPhase() {
    phase = 'podium';
    podiumElapsed = 0;
    lastFireworkAt = -1;

    const standings = computeLiveStandings();
    const heroIdx = standings.findIndex((r) => r.isHero);
    hero.rank = heroIdx >= 0 ? heroIdx + 1 : 1;
    const rankBonus = cfg.rankBonusScores[Math.min(3, hero.rank - 1)] || 5;
    const totalScore = hero.starScore + hero.jumpScore + hero.gateScore + hero.smashScore + rankBonus;

    finalResult = {
      mode: 'sled',
      score: totalScore,
      starScore: hero.starScore,
      jumpScore: hero.jumpScore + hero.smashScore,
      gateScore: hero.gateScore,
      rankBonus,
      starsCollected: hero.starsCollected,
      rampsHit: hero.rampsHit,
      gatesPassed: hero.gatesPassed,
      rank: hero.rank,
      standings: standings.map((s, idx) => ({ rank: idx + 1, name: s.name, isHero: s.isHero, id: s.id || null }))
    };

    heroTube.visible = false;
    heroStarShield.group.visible = false;
    heroBubble.sprite.visible = false;
    if (heroRig && heroRig.root) heroRig.root.rotation.set(0, 0, 0);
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
          ai.tube.visible = false;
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
    spawnBurst(podium.origin.x, podium.origin.y + 3.2, podium.origin.z, 0xFACC15, 22);
    spawnBurst(podium.origin.x - 1.8, podium.origin.y + 2.8, podium.origin.z, 0x38BDF8, 16);
  }

  return {
    mode: 'sled',
    getPhase: () => phase,
    setPhase(nextPhase) {
      if (phase === 'countdown' && nextPhase === 'racing') {
        phase = 'racing';
      }
    },
    triggerAction() {
      if (phase !== 'racing') return false;
      if (hero.jumpTimer > 0 || hero.jumpCooldown > 0) return false;
      hero.jumpTimer = cfg.manualJumpDuration;
      hero.jumpDuration = cfg.manualJumpDuration;
      hero.jumpHeight = cfg.manualJumpHeight;
      hero.jumpIsFlip = false;
      hero.jumpCooldown = cfg.manualJumpCooldown;
      playSound('pop');
      spawnBurst(hero.x, hero.y + 0.3, hero.z, 0xFFFFFF, 8);
      return true;
    },
    triggerSwipe(dir) {
      if (phase !== 'racing' || !dir) return;
      hero.swipeNudge = (dir > 0 ? 1 : -1) * 0.72;
    },
    update(dt, inputX, elapsed, camera) {
      for (const ref of animatedRefs) {
        if (ref && typeof ref.update === 'function') ref.update(elapsed);
      }

      for (const it of items) {
        if (it.kind === 'star' && !it.hit && Math.abs(it.z - hero.z) < 75) {
          it.gem.rotation.y = elapsed * 2.8;
          it.ring.rotation.y = -elapsed * 2.2;
          it.ring.rotation.x = Math.sin(elapsed * 2.4) * 0.3;
        }
      }

      for (const ib of itemBoxes) {
        if (ib.respawnTimer > 0) {
          ib.respawnTimer = Math.max(0, ib.respawnTimer - dt);
          if (ib.respawnTimer === 0) ib.mesh.visible = true;
        } else if (Math.abs(ib.z - hero.z) < 85) {
          ib.box.rotation.y = elapsed * 2.0;
          ib.box.rotation.x = Math.sin(elapsed * 1.5) * 0.2;
          ib.box.position.y = 1.25 + Math.sin(elapsed * 3.8 + ib.d) * 0.16;
          ib.core.rotation.y = -elapsed * 3.4;
          ib.core.position.y = ib.box.position.y;
        }
      }

      for (const sb of snowballs) {
        if (sb.cooldown > 0) sb.cooldown = Math.max(0, sb.cooldown - dt);
        const offset = Math.sin(elapsed * sb.speed + sb.phase) * 3.8;
        sb.x = getSledCenterX(sb.z, cfg) + offset;
        sb.mesh.position.set(sb.x, sb.y, sb.z);
        sb.ball.rotation.z = -elapsed * sb.speed * 1.4;
      }

      const posAttr = snowGeo.getAttribute('position');
      for (let i = 0; i < snowCount; i++) {
        let sy = posAttr.getY(i) - dt * 3.8;
        let sx = posAttr.getX(i) + Math.sin(elapsed + i) * dt * 0.6;
        if (sy < -4) sy = 10;
        if (sx < -13) sx = 13;
        if (sx > 13) sx = -13;
        posAttr.setXY(i, sx, sy);
      }
      posAttr.needsUpdate = true;
      snowPoints.position.set(hero.x, hero.y, hero.z - 10);

      if (phase === 'countdown') {
        placeHeroOnTube();
        aiRacers.forEach((ai) => ai.actor.update(dt, elapsed, false, 'idle', camera));
        return;
      }

      if (phase === 'podium') {
        podiumElapsed += dt;
        if (podiumElapsed - lastFireworkAt >= 0.72) {
          lastFireworkAt = podiumElapsed;
          const colors = [0xFACC15, 0xEC4899, 0x38BDF8, 0x4ADE80];
          const col = colors[Math.floor(podiumElapsed * 2) % colors.length];
          spawnBurst(
            podium.origin.x + (Math.random() - 0.5) * 4.5,
            podium.origin.y + 3.0 + Math.random() * 1.4,
            podium.origin.z + (Math.random() - 0.5) * 1.5,
            col,
            16
          );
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
      if (hero.jumpCooldown > 0) hero.jumpCooldown = Math.max(0, hero.jumpCooldown - dt);
      if (hero.boostTimer > 0) hero.boostTimer = Math.max(0, hero.boostTimer - dt);
      if (hero.starTimer > 0) hero.starTimer = Math.max(0, hero.starTimer - dt);
      if (hero.spinTimer > 0) hero.spinTimer = Math.max(0, hero.spinTimer - dt);
      if (hero.stunTimer > 0) hero.stunTimer = Math.max(0, hero.stunTimer - dt);
      if (hero.graceTimer > 0) hero.graceTimer = Math.max(0, hero.graceTimer - dt);
      if (hero.bubbleTimer > 0) hero.bubbleTimer = Math.max(0, hero.bubbleTimer - dt);

      const effInput = Math.max(-1, Math.min(1, inputX + hero.swipeNudge));
      hero.swipeNudge *= Math.max(0, 1 - dt * 8);
      hero.smoothSteer += (effInput - hero.smoothSteer) * Math.min(1, dt * 10);

      const steerInput = hero.spinTimer > 0 ? effInput * 0.25 : effInput;
      const curCurv = getSledCurvature(hero.z, cfg);
      hero.lateralOffset = stepSledSmartSteer(hero.lateralOffset, steerInput, dt, cfg, curCurv);

      const curSector = getSledSectorIndex(hero.z, cfg);
      if (curSector > hero.lastSector) {
        hero.lastSector = curSector;
        const sInfo = cfg.sectors[curSector - 1];
        if (sInfo && onToast) onToast(`🛷 구간 ${curSector}/5 · ${sInfo.name}!`);
      }

      let speed = cfg.baseSpeed + (curSector === 5 ? cfg.sprintExtraSpeed : 0);
      if (hero.starTimer > 0) speed = Math.max(speed * itemCfg.starSpeedMult, cfg.baseSpeed * 1.24);
      if (hero.boostTimer > 0) speed = Math.max(speed, hero.boostSpeed);
      else if (hero.spinTimer > 0) speed *= cfg.spinSlowFactor;
      else if (hero.stunTimer > 0) speed *= cfg.obstacleSlowFactor;

      hero.z = Math.max(-slopeLen, hero.z - speed * dt);

      if (hero.jumpTimer > 0) {
        hero.jumpTimer = Math.max(0, hero.jumpTimer - dt);
        const p = 1 - hero.jumpTimer / Math.max(0.01, hero.jumpDuration);
        hero.jumpY = Math.sin(p * Math.PI) * hero.jumpHeight;
        if (hero.jumpTimer === 0) {
          hero.jumpY = 0;
          hero.jumpIsFlip = false;
        }
      } else {
        hero.jumpY = 0;
      }

      placeHeroOnTube();

      // ? 아이템 박스 (통과 시 즉시 자동 발동!)
      for (const ib of itemBoxes) {
        if (ib.respawnTimer > 0) continue;
        if (Math.abs(ib.z - hero.z) < 1.85 && Math.abs(ib.x - hero.x) < 1.75) {
          ib.respawnTimer = itemCfg.itemBoxRespawnSec;
          ib.mesh.visible = false;
          const standings = computeLiveStandings();
          const heroRank = standings.findIndex((s) => s.isHero) + 1;
          activateAutoHeroItem(heroRank);
        }
      }

      // 기본 오브젝트 충돌 판정
      const heroCenterY = hero.y + hero.jumpY + 0.85;
      for (const it of items) {
        if (it.hit) continue;
        if (Math.abs(it.z - hero.z) > 1.8) continue;
        if (Math.abs(it.x - hero.x) > (it.kind === 'rock' || it.variant === 'rock' ? 1.55 : 1.45)) continue;

        if (it.kind === 'star') {
          if (Math.abs(it.y - heroCenterY) < 1.9) {
            it.hit = true;
            it.mesh.visible = false;
            hero.starsCollected += 1;
            hero.starScore += cfg.starScore;
            playSound('pop');
            spawnBurst(hero.x, hero.y + hero.jumpY + 1.1, hero.z, 0x38BDF8, 8);
          }
        } else if (it.kind === 'gate') {
          it.hit = true;
          hero.gatesPassed += 1;
          hero.gateScore += cfg.flagGateScore;
          playSound('correct');
          spawnBurst(hero.x, hero.y + 1.4, hero.z, 0xFACC15, 12);
          if (onToast) onToast(`🚩 깃발 게이트! +${cfg.flagGateScore}점!`);
        } else if (it.kind === 'ice_boost') {
          it.hit = true;
          hero.boostTimer = Math.max(hero.boostTimer, cfg.iceBoostDuration);
          hero.boostSpeed = cfg.iceBoostSpeed;
          playSound('correct');
          spawnBurst(hero.x, hero.y + 0.6, hero.z, 0x38BDF8, 14);
          if (onToast) onToast('❄️ 빙판 가속! 슈웅~');
        } else if (it.kind === 'ramp') {
          it.hit = true;
          hero.rampsHit += 1;
          hero.jumpScore += cfg.rampBonusScore;
          hero.boostTimer = Math.max(hero.boostTimer, cfg.rampBoostDuration);
          hero.boostSpeed = cfg.rampBoostSpeed;
          hero.jumpTimer = cfg.rampJumpDuration;
          hero.jumpDuration = cfg.rampJumpDuration;
          hero.jumpHeight = cfg.rampJumpHeight;
          hero.jumpIsFlip = true;
          playSound('correct');
          spawnBurst(hero.x, hero.y + 0.8, hero.z, 0xFACC15, 14);
          spawnBurst(hero.x, hero.y + 1.2, hero.z, 0xEC4899, 10);
          if (onToast) onToast(`🌈 무지개 대점프! +${cfg.rampBonusScore}점!`);
        } else if (it.kind === 'banana') {
          if (hero.jumpY < 0.85) {
            if (hero.starTimer > 0) {
              it.hit = true;
              it.mesh.visible = false;
              hero.smashScore += cfg.smashBonusScore;
              spawnBurst(it.x, it.y + 0.6, it.z, 0xFACC15, 10);
            } else if (applyHeroSpinOut('🍌 바나나에 미끄러졌어요! 빙글빙글~', '😵')) {
              it.hit = true;
              it.mesh.visible = false;
            }
          }
        } else if (it.kind === 'obstacle') {
          if (hero.jumpY < 1.0) {
            if (hero.starTimer > 0) {
              it.hit = true;
              if (it.variant !== 'rock') it.mesh.visible = false;
              hero.smashScore += cfg.smashBonusScore;
              spawnBurst(it.x, it.y + 1.0, it.z, 0xFACC15, 12);
            } else {
              it.hit = true;
              applyHeroSpinOut(it.variant === 'rock' ? '🪨 갈림길 바위 쿵!' : '⛄ 장애물 쿵! 점프로 뛰어넘어요!', '😵');
            }
          }
        }
      }

      // 드롭된 바나나 충돌
      for (const bn of droppedBananas) {
        if (bn.hit) continue;
        if (bn.cooldown > 0) bn.cooldown = Math.max(0, bn.cooldown - dt);
        if (bn.cooldown > 0) continue;
        if (Math.abs(bn.z - hero.z) < 1.6 && Math.abs(bn.x - hero.x) < 1.35 && hero.jumpY < 0.85) {
          if (hero.starTimer > 0) {
            bn.hit = true;
            bn.mesh.visible = false;
            hero.smashScore += cfg.smashBonusScore;
            spawnBurst(bn.x, bn.y + 0.6, bn.z, 0xFACC15, 8);
          } else if (applyHeroSpinOut('🍌 바나나 껍질 밟고 빙글빙글!', '😵')) {
            bn.hit = true;
            bn.mesh.visible = false;
          }
        }
      }

      // 거대 눈덩이 충돌
      for (const sb of snowballs) {
        if (sb.cooldown > 0) continue;
        if (Math.abs(sb.z - hero.z) < 1.55 && Math.abs(sb.x - hero.x) < 1.55 && hero.jumpY < 1.35) {
          sb.cooldown = 1.5;
          if (hero.starTimer > 0) {
            hero.smashScore += cfg.smashBonusScore;
            spawnBurst(sb.x, sb.y + 1.0, sb.z, 0x38BDF8, 12);
          } else {
            applyHeroSpinOut('⛄ 거대 눈덩이 쿵! 점프로 피하세요!', '😵');
          }
        }
      }

      // 몬스터볼 투사체 이동 및 충돌 (영웅 발사 + AI 발사)
      for (let i = projectiles.length - 1; i >= 0; i--) {
        const pr = projectiles[i];
        pr.life -= dt;
        pr.z -= pr.speed * dt;
        if (pr.ownerIsHero) {
          if (pr.targetAi && !pr.targetAi.finished) {
            pr.lateralOffset += (pr.targetAi.lateralOffset - pr.lateralOffset) * Math.min(1, dt * 4.5);
          }
        } else {
          // 적 AI 몬스터볼은 영웅을 부드럽게 유도하되 좌우로 피할 수 있는 여지 유지
          if (hero.z < pr.z && pr.z - hero.z < 38) {
            pr.lateralOffset += Math.max(-2.6, Math.min(2.6, hero.lateralOffset - pr.lateralOffset)) * dt * 1.15;
          }
        }
        const px = getSledCenterX(pr.z, cfg) + pr.lateralOffset;
        const py = getSlopeY(pr.z, cfg);
        pr.mesh.position.set(px, py, pr.z);
        pr.ball.rotation.x -= dt * 14;
        pr.ring.rotation.z += dt * 8;

        let consumed = pr.life <= 0 || pr.z < -slopeLen - 5;
        if (!consumed && pr.ownerIsHero) {
          for (const ai of aiRacers) {
            if (ai.finished || ai.graceTimer > 0) continue;
            if (Math.abs(ai.z - pr.z) < 2.0 && Math.abs(ai.x - px) < 1.85) {
              ai.spinTimer = ai.spinDuration;
              ai.graceTimer = 2.0;
              ai.actor.showBubble('😵', 1.2);
              playSound('correct');
              spawnBurst(ai.x, ai.y + 1.0, ai.z, 0xEF4444, 14);
              if (onToast) onToast(`🔴 ${ai.name}에게 몬스터볼 명중!`);
              consumed = true;
              break;
            }
          }
        } else if (!consumed && !pr.ownerIsHero) {
          if (Math.abs(hero.z - pr.z) < 1.85 && Math.abs(hero.x - px) < 1.45 && hero.jumpY < 0.95) {
            if (hero.starTimer > 0) {
              spawnBurst(px, py + 0.8, pr.z, 0xFACC15, 12);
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

      // 포켓몬 3마리 AI (부드러운 조향 + 바나나 회피/미끄럼 + 몬스터볼 발사!)
      aiRacers.forEach((ai) => {
        if (ai.dodgeCd > 0) ai.dodgeCd = Math.max(0, ai.dodgeCd - dt);
        if (ai.spinTimer > 0) ai.spinTimer = Math.max(0, ai.spinTimer - dt);
        if (ai.boostTimer > 0) ai.boostTimer = Math.max(0, ai.boostTimer - dt);
        if (ai.graceTimer > 0) ai.graceTimer = Math.max(0, ai.graceTimer - dt);
        if (ai.itemCd > 0) ai.itemCd = Math.max(0, ai.itemCd - dt);

        if (!ai.finished) {
          // 전방 장애물/바나나 부분 회피 (65% 확률 → AI도 바나나에 미끄러짐!)
          if (ai.dodgeCd <= 0) {
            const ahead = items.find(
              (it) => !it.hit && (it.kind === 'obstacle' || it.kind === 'banana') &&
                it.z < ai.z && ai.z - it.z < cfg.aiLaneLookAhead && Math.abs(it.offset - ai.targetOffset) < 1.6
            );
            if (ahead && Math.random() < 0.65) {
              ai.targetOffset = ahead.offset >= 0 ? -3.0 : 3.0;
              ai.dodgeCd = 0.75;
            } else if (Math.random() < dt * 0.6) {
              ai.targetOffset = (Math.random() - 0.5) * 6.2;
              ai.dodgeCd = 1.4;
            }
          }

          // AI 아이템 사용 (몬스터볼 발사 / 바나나 투척 / 미니 터보)
          if (ai.itemCd <= 0 && ai.spinTimer <= 0) {
            const distBehindHero = ai.z - hero.z; // > 0 이면 AI가 영웅 뒤에 있음
            if (distBehindHero > 4.5 && distBehindHero < 32 && aiGlobalHeroAttackCd <= 0 && hero.graceTimer <= 0 && !hero.finished) {
              aiGlobalHeroAttackCd = itemCfg.aiGlobalHeroAttackCd;
              spawnPokeballProjectile(false, ai, ai.z - 1.8, ai.lateralOffset, null);
              ai.actor.showBubble('🔴', 1.1);
              ai.itemCd = itemCfg.aiFireMinCd + Math.random() * (itemCfg.aiFireMaxCd - itemCfg.aiFireMinCd);
              if (onToast) onToast(`⚠️ ${ai.name}이(가) 몬스터볼을 쐈어요!`);
            } else if (Math.random() < 0.5) {
              const b = addBananaAt(-ai.z - 2.6, ai.lateralOffset, true);
              b.cooldown = 0.8;
              ai.actor.showBubble('🍌', 0.9);
              ai.itemCd = 7.5 + Math.random() * 5.0;
            } else {
              ai.boostTimer = 1.25;
              ai.actor.showBubble('🔥', 0.9);
              ai.itemCd = 8.0 + Math.random() * 4.5;
            }
          }

          // AI 바나나 충돌 체크
          if (ai.spinTimer <= 0 && ai.graceTimer <= 0) {
            for (const list of [items, droppedBananas]) {
              for (const bn of list) {
                if (bn.hit || bn.kind !== 'banana') continue;
                if (bn.cooldown > 0) continue;
                if (Math.abs(bn.z - ai.z) < 1.3 && Math.abs(bn.x - ai.x) < 1.25) {
                  bn.hit = true;
                  bn.mesh.visible = false;
                  ai.spinTimer = ai.spinDuration;
                  ai.graceTimer = 1.5;
                  ai.actor.showBubble('😵', 1.1);
                  spawnBurst(ai.x, ai.y + 0.8, ai.z, 0xFACC15, 8);
                  break;
                }
              }
              if (ai.spinTimer > 0) break;
            }
          }

          let aiSpeed = ai.baseSpeed + (getSledSectorIndex(ai.z, cfg) === 5 ? cfg.sprintExtraSpeed : 0);
          if (ai.boostTimer > 0) aiSpeed *= 1.28;
          if (ai.spinTimer > 0) aiSpeed *= cfg.spinSlowFactor;
          const relDist = hero.z - ai.z;
          if (relDist > cfg.aiRubberBandRange) aiSpeed *= cfg.aiSlowFactor;
          else if (relDist < -cfg.aiRubberBandRange) aiSpeed *= cfg.aiFastFactor;

          ai.z = Math.max(-slopeLen, ai.z - aiSpeed * dt);
          if (ai.z <= -slopeLen && !ai.finished) {
            ai.finished = true;
            ai.finishTime = raceElapsed;
          }
        }
        ai.lateralOffset += (ai.targetOffset - ai.lateralOffset) * Math.min(1, dt * 4.8);
        placeAiOnTube(ai);
        ai.actor.update(dt, elapsed, true, ai.finished ? 'happy' : 'idle', camera);
      });

      if (hero.z <= -slopeLen && !hero.finished) {
        hero.finished = true;
        hero.finishTime = raceElapsed;
        enterPodiumPhase();
      }
    },
    getHudState() {
      const standings = computeLiveStandings();
      const heroRank = standings.findIndex((s) => s.isHero) + 1;
      const liveScore = hero.starScore + hero.jumpScore + hero.gateScore + hero.smashScore;
      const dist = Math.max(0, Math.min(slopeLen, -hero.z));
      const sector = getSledSectorIndex(hero.z, cfg);
      const secInfo = cfg.sectors[sector - 1] || cfg.sectors[0];
      const incomingWarning = projectiles.some(
        (pr) => !pr.ownerIsHero && pr.z > hero.z && (pr.z - hero.z) < 26
      );

      const racers = aiRacers.map((ai) => {
        const pt = minimapData.worldToMinimap(ai.x, ai.z);
        return { nx: pt.nx, ny: pt.ny, isHero: false };
      });
      const hpt = minimapData.worldToMinimap(hero.x, hero.z);
      racers.push({ nx: hpt.nx, ny: hpt.ny, isHero: true });

      return {
        mode: 'sled',
        phase,
        score: finalResult ? finalResult.score : liveScore,
        timeSec: Math.round(raceElapsed * 100) / 100,
        remainMeters: Math.max(0, Math.round(slopeLen - dist)),
        progressPct: Math.min(100, Math.round((dist / slopeLen) * 100)),
        sector,
        totalSectors: cfg.sectors.length,
        sectorName: secInfo ? secInfo.short : '',
        rank: finalResult ? finalResult.rank : (heroRank || 1),
        totalRacers: 4,
        boostActive: hero.boostTimer > 0 || hero.starTimer > 0,
        starActive: hero.starTimer > 0,
        incomingWarning,
        itemBanner: hero.itemBanner,
        boostReadyRatio: hero.jumpCooldown <= 0 ? 1 : Math.max(0, 1 - hero.jumpCooldown / cfg.manualJumpCooldown),
        minimap: {
          closed: false,
          outline: minimapData.outline,
          startPt: minimapData.startPt,
          finishPt: minimapData.finishPt,
          racers
        }
      };
    },
    getCameraTargets() {
      if (phase === 'podium' || phase === 'done') {
        return computePodiumCamera(podium, podiumElapsed);
      }
      const lookZ = Math.max(-slopeLen, hero.z - 15);
      const lookX = getSledCenterX(lookZ, cfg) * 0.55 + hero.x * 0.45;
      const lookY = getSlopeY(lookZ, cfg) + 0.85;
      return {
        pos: new THREE.Vector3(hero.x * 0.72 + getSledCenterX(hero.z, cfg) * 0.28, hero.y + hero.jumpY * 0.35 + 5.2, hero.z + 9.4),
        lookAt: new THREE.Vector3(lookX, lookY, lookZ),
        fov: (hero.boostTimer > 0 || hero.starTimer > 0) ? 60 : 53,
        lerpSpeed: 8.0,
        lookLerp: 9.5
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
      droppedBananas.length = 0;
      projectiles.length = 0;
      if (playerPivot) {
        playerPivot.rotation.order = 'XYZ';
        playerPivot.rotation.set(0, 0, 0);
      }
      if (heroRig && heroRig.root) {
        heroRig.root.rotation.set(0, 0, 0);
      }
      disposeObject3D(root);
      if (root.parent) root.parent.remove(root);
      scene.background = prevSky;
      scene.fog = prevFog;
    }
  };
}
