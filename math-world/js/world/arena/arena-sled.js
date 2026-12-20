/* =========================================================
 * js/world/arena/arena-sled.js · 눈썰매 롱 코스 (540m / 5구간 대장정)
 * - S자 커브(centerX(z)) + 언덕 웨이브/급경사 낙하(getSlopeY(z)) + InstancedMesh 최적화
 * - 5단계 테마 구간:
 *   1) 0~110m  출발 설원 & 소나무 숲 (깃발 게이트 4개, +15점)
 *   2) 110~220m 구불구불 S자 협곡 (하얀 눈 절벽 + 거대 굴러오는 눈덩이 3개)
 *   3) 220~330m 반짝 얼음 동굴 터널 (얼음 아치 11개 + 파랑 빙판 가속존 3곳)
 *   4) 330~440m 무지개 점프 파크 (3단 연속 무지개 점프대 + 공중 아치형 별 라인)
 *   5) 440~540m 라스트 급경사 스프린트 (연속 가속 패드 3곳 → 대형 피니시 아치)
 * ========================================================= */
import * as THREE from '../../../vendor/three.module.js';
import { toonMat, disposeObject3D } from '../three-utils.js?v=20261207l';
import { SLED_CONFIG, PODIUM_DURATION_SEC } from './arena-config.js?v=20261220b';
import {
  createArenaPokemonActor,
  createEmojiBubbleSprite,
  buildSledTubeMesh,
  buildStartFinishArch,
  buildSpectatorStand,
  buildCheerFlag,
  buildPodiumStage,
  computePodiumCamera
} from './arena-shared.js?v=20261220b';

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(1e-6, edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function envelope(d, a, b, fade = 18) {
  return smoothstep(a, a + fade, d) * (1 - smoothstep(b - fade, b, d));
}

export function getSledCenterX(z, cfg = SLED_CONFIG) {
  const d = Math.max(0, Math.min(cfg.slopeLength, -z));
  // 구간별 부드러운 S자 커브 및 지그재그 조합 (시작 d=0, 끝 d=540에서 x=0 복귀)
  const s1 = envelope(d, 0, 115, 22) * Math.sin((d / 110) * Math.PI * 1.15) * 2.4;
  const s2 = envelope(d, 102, 230, 22) * Math.sin(((d - 110) / 110) * Math.PI * 2.0) * 11.5;
  const s3 = envelope(d, 215, 338, 22) * Math.sin(((d - 220) / 110) * Math.PI * 1.5) * 4.5;
  const s4 = envelope(d, 322, 446, 22) * Math.sin(((d - 330) / 110) * Math.PI * 2.0) * 5.0;
  return s1 + s2 + s3 + s4;
}

export function getSlopeY(z, cfg = SLED_CONFIG) {
  const d = Math.max(0, Math.min(cfg.slopeLength, -z));
  // 전체 완만한 하강 + 구간별 언덕 웨이브 + 마지막 급경사 낙하
  const baseDrop = -0.115 * d;
  const wave1 = envelope(d, 15, 115, 20) * Math.sin(((d - 15) / 100) * Math.PI * 2) * 1.9;
  const wave2 = envelope(d, 110, 225, 20) * Math.sin(((d - 110) / 115) * Math.PI * 3) * 1.65;
  const tunnelDip = -envelope(d, 220, 335, 24) * 2.2;
  const wave4 = envelope(d, 330, 442, 20) * Math.sin(((d - 330) / 112) * Math.PI * 3) * 2.1;
  const finalDrop = -14.0 * smoothstep(440, 535, d);
  return baseDrop + wave1 + wave2 + tunnelDip + wave4 + finalDrop;
}

export function getSledPitch(z, cfg = SLED_CONFIG) {
  const z0 = Math.max(-cfg.slopeLength, Math.min(0, z + 1.0));
  const z1 = Math.max(-cfg.slopeLength, Math.min(0, z - 1.0));
  const dz = Math.max(0.1, z0 - z1);
  const dy = getSlopeY(z1, cfg) - getSlopeY(z0, cfg);
  // 내리막(dy < 0)이면 앞으로 살짝 숙이는 양(+)의 피치
  return Math.atan2(-dy, dz);
}

export function getSledYaw(z, cfg = SLED_CONFIG) {
  const z0 = Math.max(-cfg.slopeLength, Math.min(0, z + 1.5));
  const z1 = Math.max(-cfg.slopeLength, Math.min(0, z - 1.5));
  const dz = Math.max(0.1, z0 - z1);
  const dx = getSledCenterX(z1, cfg) - getSledCenterX(z0, cfg);
  // -Z 정면 기준 오른쪽(+X) 꺾임이면 rotation.y는 음(-)
  return Math.atan2(dx, -dz) + Math.PI;
}

export function getSledSectorIndex(z, cfg = SLED_CONFIG) {
  const d = Math.max(0, Math.min(cfg.slopeLength, -z));
  for (let i = 0; i < cfg.sectors.length; i++) {
    if (d < cfg.sectors[i].end) return i + 1;
  }
  return cfg.sectors.length;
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
    // 0: 안쪽 하단, 1: 안쪽 상단, 2: 바깥쪽 상단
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
  pL.position.set(-1.15, 1.4, 0);
  const pR = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.8, 8), poleMat);
  pR.position.set(1.15, 1.4, 0);
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.42, 0.14), bannerMat);
  top.position.set(0, 2.65, 0);
  const ringPad = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.06, 1.2),
    toonMat(colorHex, { emissive: colorHex, emissiveIntensity: 0.35, transparent: true, opacity: 0.65 })
  );
  ringPad.position.set(0, 0.05, 0);
  g.add(pL, pR, top, ringPad);
  return g;
}

function buildIceBoostZoneMesh() {
  const g = new THREE.Group();
  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(2.35, 0.07, 4.6),
    toonMat(0x0EA5E9, { emissive: 0x38BDF8, emissiveIntensity: 0.72, rough: 0.15, transparent: true, opacity: 0.88 })
  );
  pad.position.y = 0.04;
  g.add(pad);
  const chevMat = toonMat(0xFFFFFF, { emissive: 0xE0F2FE, emissiveIntensity: 0.8 });
  for (let i = 0; i < 3; i++) {
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.58, 0.72, 3), chevMat);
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
  const totalLen = 2.8;
  const segLen = totalLen / cols.length;
  for (let i = 0; i < cols.length; i++) {
    const h = 0.24 + i * 0.18;
    const mat = toonMat(cols[i], { emissive: cols[i], emissiveIntensity: 0.24 });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(2.1, h, segLen + 0.04), mat);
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
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 1.85, 10), toonMat(0x92400E, { rough: 0.82 }));
    log.rotation.z = Math.PI / 2;
    log.position.y = 0.42;
    const snowTop = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.14, 0.5), toonMat(0xF8FAFC));
    snowTop.position.set(0, 0.8, 0);
    g.add(log, snowTop);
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
    new THREE.IcosahedronGeometry(1.15, 1),
    toonMat(0xF1F5F9, { rough: 0.78 })
  );
  const band = new THREE.Mesh(
    new THREE.TorusGeometry(1.13, 0.12, 6, 14),
    toonMat(0x7DD3FC, { emissive: 0x38BDF8, emissiveIntensity: 0.25 })
  );
  ball.add(band);
  ball.position.y = 1.15;
  g.add(ball);
  return { group: g, ball };
}

export function createSledMode(ctx) {
  const { scene, playerPivot, heroRig, spawnBurst, onToast, petIds, isMobile } = ctx;
  const cfg = SLED_CONFIG;
  const slopeLen = cfg.slopeLength;
  const endY = getSlopeY(-slopeLen, cfg);

  const root = new THREE.Group();
  root.name = 'ArenaSledLongRoot';
  scene.add(root);

  const prevSky = scene.background;
  const prevFog = scene.fog;
  scene.background = new THREE.Color(0xBAE6FD);
  scene.fog = new THREE.Fog(0xE0F2FE, 48, 165);

  // 1) 곡선 설원 슬로프 단일 리본 메시 (vertexColors로 5구간 색감 전환)
  const ribbonSegs = 216;
  const slopeGeo = buildCurvedRibbonGeometry(
    ribbonSegs,
    (u) => {
      const z = -u * slopeLen;
      return { x: getSledCenterX(z, cfg), y: getSlopeY(z, cfg), z };
    },
    6.4,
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

  // 3레인 가이드 줄무늬 리본 (centerX(z) + [-2.8, 0, +2.8])
  const stripeMat = toonMat(0x38BDF8, { rough: 0.45, transparent: true, opacity: 0.48 });
  cfg.laneX.forEach((lx) => {
    const g = buildCurvedRibbonGeometry(
      ribbonSegs,
      (u) => {
        const z = -u * slopeLen;
        return { x: getSledCenterX(z, cfg) + lx, y: getSlopeY(z, cfg), z };
      },
      0.13,
      0.045,
      null
    );
    root.add(new THREE.Mesh(g, stripeMat));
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
  root.add(new THREE.Mesh(buildCurvedWallRibbon(ribbonSegs, -1, 5.25, 2.2, wallHeightFn, slopeLen, cfg, wallColorFn), wallMat));
  root.add(new THREE.Mesh(buildCurvedWallRibbon(ribbonSegs, 1, 5.25, 2.2, wallHeightFn, slopeLen, cfg, wallColorFn), wallMat));

  // 출발 & 결승 평지 광장
  const snowFlatMat = toonMat(0xF8FAFC, { rough: 0.72 });
  const startFlat = new THREE.Mesh(new THREE.BoxGeometry(18, 1.2, 14), snowFlatMat);
  startFlat.position.set(0, -0.6, 6.5);
  const finishFlat = new THREE.Mesh(new THREE.BoxGeometry(28, 1.2, 34), snowFlatMat);
  finishFlat.position.set(0, endY - 0.6, -slopeLen - 16);
  root.add(startFlat, finishFlat);

  // 2) InstancedMesh 경량 배경 소품 (모바일 60fps)
  const dummy = new THREE.Object3D();

  // 소나무 숲 (섹터 1 집중 + 섹터 4/5 외곽)
  const pineSpots = [];
  for (let d = 8; d <= 112; d += 9) {
    pineSpots.push({ d, side: -1, off: 7.8 + (d % 3) * 0.9, sc: 1.0 + (d % 5) * 0.08 });
    pineSpots.push({ d: d + 4, side: 1, off: 7.8 + (d % 4) * 0.7, sc: 0.95 + (d % 4) * 0.09 });
  }
  for (let d = 335; d <= 525; d += 18) {
    pineSpots.push({ d, side: -1, off: 8.6, sc: 1.05 });
    pineSpots.push({ d: d + 8, side: 1, off: 8.6, sc: 1.05 });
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

  // 섹터 2 S자 협곡 절벽 블록 (InstancedMesh)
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
    const x = getSledCenterX(z, cfg) + side * (8.4 + (i % 3) * 0.5);
    const y = getSlopeY(z, cfg) + 2.2 + (i % 3) * 0.8;
    dummy.position.set(x, y, z);
    dummy.rotation.set(i * 0.3, i * 0.9, 0);
    dummy.scale.set(1.1, 1.35 + (i % 2) * 0.4, 1.3);
    dummy.updateMatrix();
    cliffMesh.setMatrixAt(i, dummy.matrix);
  }
  root.add(cliffMesh);

  // 섹터 3 얼음 동굴 터널 (반원형 얼음 아치 11개 InstancedMesh)
  const archCount = 11;
  const iceArchMesh = new THREE.InstancedMesh(
    new THREE.TorusGeometry(6.0, 0.55, 7, 16, Math.PI),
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

  // 구간별 응원 깃발 기둥 (InstancedMesh)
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
      const x = getSledCenterX(z, cfg) + side * 5.6;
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

  // 스타트 / 피니시 아치 & 섹터 배너 아치
  const animatedRefs = [];
  const startArch = buildStartFinishArch('🛷 540m 눈썰매 대장정!', 11.4, 0x38BDF8);
  startArch.group.position.set(0, 0, -2);
  root.add(startArch.group);
  animatedRefs.push(startArch);

  const finishArch = buildStartFinishArch('🏁 피니시!', 11.8, 0xFACC15);
  finishArch.group.position.set(0, endY, -slopeLen);
  root.add(finishArch.group);
  animatedRefs.push(finishArch);

  const standL = buildSpectatorStand(14, 1);
  standL.group.position.set(-10.5, endY, -slopeLen - 9);
  const standR = buildSpectatorStand(14, -1);
  standR.group.position.set(10.5, endY, -slopeLen - 9);
  root.add(standL.group, standR.group);
  animatedRefs.push(standL, standR);

  const podium = buildPodiumStage({ x: 0, y: endY, z: -slopeLen - 14 }, 0);
  root.add(podium.group);

  // 눈송이 파티클
  const snowCount = isMobile ? 65 : 120;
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

  // 3) 5개 테마 구간별 인터랙티브 오브젝트 배치
  const items = [];
  const snowballs = [];

  const addStarAt = (d, lane, yExtra = 0.9) => {
    const z = -d;
    const x = getSledCenterX(z, cfg) + cfg.laneX[lane];
    const y = getSlopeY(z, cfg) + yExtra;
    const st = buildStarPickupMesh();
    st.group.position.set(x, y, z);
    root.add(st.group);
    items.push({ kind: 'star', d, z, x, y, lane, mesh: st.group, gem: st.gem, ring: st.ring, hit: false });
  };

  const addObstacleAt = (d, lane, variant = 'snowman') => {
    const z = -d;
    const x = getSledCenterX(z, cfg) + cfg.laneX[lane];
    const y = getSlopeY(z, cfg);
    const mesh = buildObstacleMesh(variant);
    mesh.position.set(x, y, z);
    root.add(mesh);
    items.push({ kind: 'obstacle', d, z, x, y, lane, mesh, hit: false });
  };

  // 섹터 1 (0~110m): 깃발 게이트 4개 (+15점) + 별 라인
  [28, 52, 76, 98].forEach((d, idx) => {
    const lane = [1, 0, 2, 1][idx];
    const z = -d;
    const x = getSledCenterX(z, cfg) + cfg.laneX[lane];
    const y = getSlopeY(z, cfg);
    const colors = [0xEF4444, 0xFACC15, 0x22C55E, 0xEC4899];
    const gate = buildFlagGateMesh(colors[idx]);
    gate.position.set(x, y, z);
    gate.rotation.y = getSledYaw(z, cfg) - Math.PI;
    root.add(gate);
    items.push({ kind: 'gate', d, z, x, y, lane, mesh: gate, hit: false });
    addStarAt(d - 8, lane);
  });
  [18, 40, 64, 88].forEach((d, i) => addStarAt(d, (i + 1) % 3));

  // 섹터 2 (110~220m): 거대 굴러오는 눈덩이 3개 + 협곡 별
  [135, 168, 200].forEach((d, idx) => {
    const z = -d;
    const built = buildRollingSnowballMesh();
    const y = getSlopeY(z, cfg);
    built.group.position.set(getSledCenterX(z, cfg), y, z);
    root.add(built.group);
    snowballs.push({
      d,
      z,
      y,
      phase: idx * 2.1,
      speed: 1.05 + idx * 0.16,
      x: getSledCenterX(z, cfg),
      mesh: built.group,
      ball: built.ball,
      cooldown: 0
    });
    addStarAt(d - 12, idx % 3);
    addStarAt(d + 12, (idx + 2) % 3);
  });

  // 섹터 3 (220~330m): 얼음 동굴 파랑 빙판 가속존 3곳 + 별 + 장애물
  [242, 276, 308].forEach((d, idx) => {
    const lane = [1, 0, 2][idx];
    const z = -d;
    const x = getSledCenterX(z, cfg) + cfg.laneX[lane];
    const y = getSlopeY(z, cfg);
    const pad = buildIceBoostZoneMesh();
    pad.position.set(x, y, z);
    pad.rotation.y = getSledYaw(z, cfg) - Math.PI;
    pad.rotation.x = getSledPitch(z, cfg);
    root.add(pad);
    items.push({ kind: 'ice_boost', d, z, x, y, lane, mesh: pad, hit: false });
    addObstacleAt(d + 14, (lane + 1) % 3, 'snowman');
    addStarAt(d - 10, lane);
  });

  // 섹터 4 (330~440m): 3단 연속 무지개 점프대 + 공중 아치형 별 5개 라인
  [345, 378, 411].forEach((d, idx) => {
    const lane = [1, 2, 0][idx];
    const z = -d;
    const x = getSledCenterX(z, cfg) + cfg.laneX[lane];
    const y = getSlopeY(z, cfg);
    const ramp = buildRainbowRampMesh();
    ramp.position.set(x, y, z);
    ramp.rotation.y = getSledYaw(z, cfg) - Math.PI;
    ramp.rotation.x = getSledPitch(z, cfg);
    root.add(ramp);
    items.push({ kind: 'ramp', d, z, x, y, lane, mesh: ramp, hit: false });

    // 점프 궤적을 따라 공중 아치형 별 5개
    for (let s = 0; s < 5; s++) {
      const sd = d + 3.2 + s * 2.8;
      const arcH = Math.sin(((s + 0.5) / 5) * Math.PI) * cfg.rampJumpHeight + 0.85;
      addStarAt(sd, lane, arcH);
    }
  });

  // 섹터 5 (440~540m): 라스트 급경사 스프린트 연속 가속 패드 3곳 + 별
  [456, 484, 512].forEach((d, idx) => {
    const lane = idx % 3;
    const z = -d;
    const x = getSledCenterX(z, cfg) + cfg.laneX[lane];
    const y = getSlopeY(z, cfg);
    const pad = buildIceBoostZoneMesh();
    pad.position.set(x, y, z);
    pad.rotation.x = getSledPitch(z, cfg);
    root.add(pad);
    items.push({ kind: 'ice_boost', d, z, x, y, lane, mesh: pad, hit: false });
    addStarAt(d + 10, lane);
    addObstacleAt(d + 6, (lane + 2) % 3, 'log');
  });

  // 4) 영웅 튜브 썰매 + 이모지 말풍선
  const heroTube = buildSledTubeMesh(cfg.tubeColors[0]);
  root.add(heroTube);

  const heroBubble = createEmojiBubbleSprite('😵');
  heroBubble.sprite.visible = false;
  root.add(heroBubble.sprite);

  const hero = {
    isHero: true,
    name: '나',
    laneIndex: 1,
    laneOffset: cfg.laneX[1],
    x: cfg.laneX[1],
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
    stunTimer: 0,
    graceTimer: 0,
    bubbleTimer: 0,
    laneCooldown: 0,
    prevInputDir: 0,
    starsCollected: 0,
    rampsHit: 0,
    gatesPassed: 0,
    starScore: 0,
    jumpScore: 0,
    gateScore: 0,
    lastSector: 1,
    finished: false,
    finishTime: null,
    rank: 1
  };

  // 5) 포켓몬 3마리 AI 튜브 썰매
  const aiRacers = petIds.slice(0, 3).map((pid, idx) => {
    const startLane = idx === 0 ? 0 : (idx === 1 ? 2 : 1);
    const startZ = idx === 2 ? 1.8 : 0.6;
    const holder = new THREE.Group();
    const tube = buildSledTubeMesh(cfg.tubeColors[idx + 1] || 0x38BDF8);
    const actor = createArenaPokemonActor(pid, { scale: 0.78 });
    actor.group.position.set(0, 0.2, 0);
    actor.group.rotation.y = Math.PI;
    holder.add(tube, actor.group);
    root.add(holder);

    return {
      isHero: false,
      id: pid,
      name: actor.name,
      actor,
      holder,
      tube,
      laneIndex: startLane,
      laneOffset: cfg.laneX[startLane],
      x: getSledCenterX(startZ, cfg) + cfg.laneX[startLane],
      z: startZ,
      y: getSlopeY(startZ, cfg),
      baseSpeed: cfg.baseSpeed * (0.95 + idx * 0.032),
      laneChangeCd: 0,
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

  function placeHeroOnTube() {
    const cx = getSledCenterX(hero.z, cfg);
    hero.x = cx + hero.laneOffset;
    hero.y = getSlopeY(hero.z, cfg);
    const pitch = getSledPitch(hero.z, cfg);
    const yaw = getSledYaw(hero.z, cfg);

    playerPivot.position.set(hero.x, hero.y + hero.jumpY + 0.24, hero.z);
    playerPivot.rotation.set(0, yaw, 0);
    heroTube.position.set(hero.x, hero.y + hero.jumpY, hero.z);
    heroTube.rotation.set(pitch, yaw - Math.PI, 0);

    if (hero.jumpIsFlip && hero.jumpTimer > 0) {
      const p = 1 - hero.jumpTimer / Math.max(0.01, hero.jumpDuration);
      heroRig.root.rotation.x = -p * Math.PI * 2;
    } else if (hero.stunTimer > 0) {
      heroRig.root.rotation.x = 0;
      heroRig.root.rotation.z = Math.sin(raceElapsed * 28) * 0.22;
    } else {
      heroRig.root.rotation.x = pitch * 0.65;
      heroRig.root.rotation.z = (cfg.laneX[hero.laneIndex] - hero.laneOffset) * 0.09;
    }

    if (hero.bubbleTimer > 0) {
      heroBubble.sprite.visible = true;
      heroBubble.sprite.position.set(hero.x, hero.y + hero.jumpY + 2.35, hero.z);
    } else {
      heroBubble.sprite.visible = false;
    }
  }

  function placeAiOnTube(ai) {
    ai.x = getSledCenterX(ai.z, cfg) + ai.laneOffset;
    ai.y = getSlopeY(ai.z, cfg);
    ai.holder.position.set(ai.x, ai.y, ai.z);
    ai.holder.rotation.set(getSledPitch(ai.z, cfg), getSledYaw(ai.z, cfg) - Math.PI, (cfg.laneX[ai.laneIndex] - ai.laneOffset) * 0.07);
  }

  placeHeroOnTube();
  aiRacers.forEach(placeAiOnTube);

  function shiftHeroLane(dir) {
    if (phase !== 'racing') return;
    const next = Math.max(0, Math.min(2, hero.laneIndex + (dir > 0 ? 1 : -1)));
    if (next !== hero.laneIndex) {
      hero.laneIndex = next;
      playSound('pop');
    }
  }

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
    const totalScore = hero.starScore + hero.jumpScore + hero.gateScore + rankBonus;

    finalResult = {
      mode: 'sled',
      score: totalScore,
      starScore: hero.starScore,
      jumpScore: hero.jumpScore,
      gateScore: hero.gateScore,
      rankBonus,
      starsCollected: hero.starsCollected,
      rampsHit: hero.rampsHit,
      gatesPassed: hero.gatesPassed,
      rank: hero.rank,
      standings: standings.map((s, idx) => ({ rank: idx + 1, name: s.name, isHero: s.isHero, id: s.id || null }))
    };

    heroTube.visible = false;
    heroBubble.sprite.visible = false;
    heroRig.root.rotation.set(0, 0, 0);
    standings.forEach((entry, rankIdx) => {
      const slot = podium.slots[Math.min(3, rankIdx)];
      if (entry.isHero) {
        playerPivot.position.set(slot.x, slot.y, slot.z);
        playerPivot.rotation.set(0, 0, 0);
        if (heroRig.playAnim) heroRig.playAnim('cheer', PODIUM_DURATION_SEC);
      } else {
        const ai = aiRacers.find((a, idx) => ('ai_' + idx) === entry.key);
        if (ai) {
          ai.tube.visible = false;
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
      if (!dir) return;
      shiftHeroLane(dir > 0 ? 1 : -1);
    },
    update(dt, inputX, elapsed, camera) {
      for (const ref of animatedRefs) {
        if (ref && typeof ref.update === 'function') ref.update(elapsed);
      }

      // 별 회전 애니메이션 (가까운 별만 갱신해 모바일 부하 감소)
      for (const it of items) {
        if (it.kind === 'star' && !it.hit && Math.abs(it.z - hero.z) < 75) {
          it.gem.rotation.y = elapsed * 2.8;
          it.ring.rotation.y = -elapsed * 2.2;
          it.ring.rotation.x = Math.sin(elapsed * 2.4) * 0.3;
        }
      }

      // 거대 눈덩이 좌우 굴림 애니메이션
      for (const sb of snowballs) {
        if (sb.cooldown > 0) sb.cooldown = Math.max(0, sb.cooldown - dt);
        const offset = Math.sin(elapsed * sb.speed + sb.phase) * 3.1;
        sb.x = getSledCenterX(sb.z, cfg) + offset;
        sb.mesh.position.set(sb.x, sb.y, sb.z);
        sb.ball.rotation.z = -elapsed * sb.speed * 1.4;
      }

      // 눈송이 업데이트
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
      if (hero.jumpCooldown > 0) hero.jumpCooldown = Math.max(0, hero.jumpCooldown - dt);
      if (hero.boostTimer > 0) hero.boostTimer = Math.max(0, hero.boostTimer - dt);
      if (hero.stunTimer > 0) hero.stunTimer = Math.max(0, hero.stunTimer - dt);
      if (hero.graceTimer > 0) hero.graceTimer = Math.max(0, hero.graceTimer - dt);
      if (hero.bubbleTimer > 0) hero.bubbleTimer = Math.max(0, hero.bubbleTimer - dt);
      if (hero.laneCooldown > 0) hero.laneCooldown = Math.max(0, hero.laneCooldown - dt);

      const dir = inputX > 0.35 ? 1 : (inputX < -0.35 ? -1 : 0);
      if (dir !== 0 && (dir !== hero.prevInputDir || hero.laneCooldown <= 0)) {
        shiftHeroLane(dir);
        hero.laneCooldown = 0.24;
      }
      hero.prevInputDir = dir;

      const targetOffset = cfg.laneX[hero.laneIndex];
      const lerpAlpha = Math.min(1, (dt / cfg.laneLerpSec) * 1.45);
      hero.laneOffset += (targetOffset - hero.laneOffset) * lerpAlpha;

      const curSector = getSledSectorIndex(hero.z, cfg);
      if (curSector > hero.lastSector) {
        hero.lastSector = curSector;
        const sInfo = cfg.sectors[curSector - 1];
        if (sInfo && onToast) onToast(`🛷 구간 ${curSector}/5 · ${sInfo.name}!`);
      }

      let speed = cfg.baseSpeed + (curSector === 5 ? cfg.sprintExtraSpeed : 0);
      if (hero.boostTimer > 0) speed = hero.boostSpeed;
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

      // 오브젝트 충돌 판정
      const heroCenterY = hero.y + hero.jumpY + 0.85;
      for (const it of items) {
        if (it.hit) continue;
        if (Math.abs(it.z - hero.z) > 1.75) continue;
        if (Math.abs(it.x - hero.x) > 1.38) continue;

        if (it.kind === 'star') {
          if (Math.abs(it.y - heroCenterY) < 1.85) {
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
          hero.boostTimer = cfg.iceBoostDuration;
          hero.boostSpeed = cfg.iceBoostSpeed;
          playSound('correct');
          spawnBurst(hero.x, hero.y + 0.6, hero.z, 0x38BDF8, 14);
          if (onToast) onToast('❄️ 빙판 가속! 슈웅~');
        } else if (it.kind === 'ramp') {
          it.hit = true;
          hero.rampsHit += 1;
          hero.jumpScore += cfg.rampBonusScore;
          hero.boostTimer = cfg.rampBoostDuration;
          hero.boostSpeed = cfg.rampBoostSpeed;
          hero.jumpTimer = cfg.rampJumpDuration;
          hero.jumpDuration = cfg.rampJumpDuration;
          hero.jumpHeight = cfg.rampJumpHeight;
          hero.jumpIsFlip = true;
          playSound('correct');
          spawnBurst(hero.x, hero.y + 0.8, hero.z, 0xFACC15, 14);
          spawnBurst(hero.x, hero.y + 1.2, hero.z, 0xEC4899, 10);
          if (onToast) onToast(`🌈 무지개 대점프! +${cfg.rampBonusScore}점!`);
        } else if (it.kind === 'obstacle') {
          if (hero.jumpY < 1.0 && hero.stunTimer <= 0 && hero.graceTimer <= 0) {
            it.hit = true;
            hero.stunTimer = cfg.obstacleStunSec;
            hero.graceTimer = cfg.obstacleStunSec + cfg.obstacleGraceSec;
            hero.bubbleTimer = 1.0;
            playSound('wrong');
            spawnBurst(hero.x, hero.y + 1.0, hero.z, 0xFFFFFF, 10);
          }
        }
      }

      // 거대 굴러오는 눈덩이 충돌
      for (const sb of snowballs) {
        if (sb.cooldown > 0 || hero.stunTimer > 0 || hero.graceTimer > 0) continue;
        if (Math.abs(sb.z - hero.z) < 1.55 && Math.abs(sb.x - hero.x) < 1.55 && hero.jumpY < 1.35) {
          sb.cooldown = 1.5;
          hero.stunTimer = cfg.obstacleStunSec;
          hero.graceTimer = cfg.obstacleStunSec + cfg.obstacleGraceSec;
          hero.bubbleTimer = 1.0;
          playSound('wrong');
          spawnBurst(hero.x, hero.y + 1.1, hero.z, 0xFFFFFF, 12);
          if (onToast) onToast('⛄ 눈덩이 쿵! 점프로 피하거나 옆 레인으로 가요!');
        }
      }

      // 포켓몬 3마리 AI
      aiRacers.forEach((ai) => {
        if (ai.laneChangeCd > 0) ai.laneChangeCd = Math.max(0, ai.laneChangeCd - dt);
        if (!ai.finished) {
          if (ai.laneChangeCd <= 0) {
            const aheadObs = items.some(
              (it) => it.kind === 'obstacle' && it.lane === ai.laneIndex && it.z < ai.z && ai.z - it.z < cfg.aiLaneLookAhead
            );
            if (aheadObs) {
              const candidates = [ai.laneIndex - 1, ai.laneIndex + 1].filter((l) => l >= 0 && l <= 2);
              for (const cand of candidates) {
                const blocked = items.some(
                  (it) => it.kind === 'obstacle' && it.lane === cand && it.z < ai.z && ai.z - it.z < cfg.aiLaneLookAhead
                );
                if (!blocked) {
                  ai.laneIndex = cand;
                  ai.laneChangeCd = 0.5;
                  break;
                }
              }
            }
          }

          let aiSpeed = ai.baseSpeed + (getSledSectorIndex(ai.z, cfg) === 5 ? cfg.sprintExtraSpeed : 0);
          const relDist = hero.z - ai.z;
          if (relDist > cfg.aiRubberBandRange) aiSpeed *= cfg.aiSlowFactor;
          else if (relDist < -cfg.aiRubberBandRange) aiSpeed *= cfg.aiFastFactor;

          ai.z = Math.max(-slopeLen, ai.z - aiSpeed * dt);
          if (ai.z <= -slopeLen && !ai.finished) {
            ai.finished = true;
            ai.finishTime = raceElapsed;
          }
        }
        ai.laneOffset += (cfg.laneX[ai.laneIndex] - ai.laneOffset) * Math.min(1, dt * 7.5);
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
      const liveScore = hero.starScore + hero.jumpScore + hero.gateScore;
      const dist = Math.max(0, Math.min(slopeLen, -hero.z));
      const sector = getSledSectorIndex(hero.z, cfg);
      const secInfo = cfg.sectors[sector - 1] || cfg.sectors[0];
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
        boostActive: hero.boostTimer > 0,
        boostReadyRatio: hero.jumpCooldown <= 0 ? 1 : Math.max(0, 1 - hero.jumpCooldown / cfg.manualJumpCooldown)
      };
    },
    getCameraTargets() {
      if (phase === 'podium' || phase === 'done') {
        return computePodiumCamera(podium, podiumElapsed);
      }
      const lookZ = Math.max(-slopeLen, hero.z - 14);
      const lookX = getSledCenterX(lookZ, cfg) * 0.6 + hero.x * 0.4;
      const lookY = getSlopeY(lookZ, cfg) + 0.8;
      return {
        pos: new THREE.Vector3(hero.x * 0.72 + getSledCenterX(hero.z, cfg) * 0.28, hero.y + hero.jumpY * 0.35 + 5.1, hero.z + 9.4),
        lookAt: new THREE.Vector3(lookX, lookY, lookZ),
        fov: hero.boostTimer > 0 ? 60 : 52,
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
