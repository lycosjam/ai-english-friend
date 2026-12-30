/* =========================================================
 * js/world/arena/sled-track-mesh.js · 눈썰매 곡선 설원 슬로프·측벽·배경 InstancedMesh·눈 파티클 빌더
 * - buildCurvedRibbonGeometry, buildCurvedWallRibbon
 * - buildSledTrackScene, updateSledTrackDecor, disposeSledTrackInstanced
 * ========================================================= */
import * as THREE from '../../../vendor/three.module.js';
import { toonMat } from '../three-utils.js?v=20261207l';
import {
  buildStartFinishArch,
  buildSpectatorStand,
  buildPodiumStage
} from './arena-vehicles.js?v=20261230a';
import { buildTurnArrowSignMesh } from './arena-items-3d.js?v=20261230a';
import {
  envelope,
  getSledCenterX,
  getSlopeY,
  getSledYaw,
  getSledCurvature
} from './sled-math.js?v=20261230a';

export function buildCurvedRibbonGeometry(segs, getCenterPt, halfWidth, yOffset, colorFn) {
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

export function buildCurvedWallRibbon(segs, sideSign, innerOffset, width, heightFn, slopeLength, cfg, colorFn) {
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

export function buildSledTrackScene(root, cfg, { endY, isMobile }) {
  const slopeLen = cfg.slopeLength;
  const halfWidth = cfg.slopeHalfWidth || 6.8;
  const instancedMeshes = [];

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
  instancedMeshes.push(pineTrunks, pineC1, pineC2, pineCap);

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
  instancedMeshes.push(cliffMesh);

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
  instancedMeshes.push(iceArchMesh);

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
  instancedMeshes.push(flagPoles, flagCloths);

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

  return {
    animatedRefs,
    podium,
    snowCount,
    snowGeo,
    snowPoints,
    instancedMeshes
  };
}

export function updateSledTrackDecor(trackScene, dt, elapsed, hero) {
  for (const ref of trackScene.animatedRefs) {
    if (ref && typeof ref.update === 'function') ref.update(elapsed);
  }
  const posAttr = trackScene.snowGeo.getAttribute('position');
  for (let i = 0; i < trackScene.snowCount; i++) {
    let sy = posAttr.getY(i) - dt * 3.8;
    let sx = posAttr.getX(i) + Math.sin(elapsed + i) * dt * 0.6;
    if (sy < -4) sy = 10;
    if (sx < -13) sx = 13;
    if (sx > 13) sx = -13;
    posAttr.setXY(i, sx, sy);
  }
  posAttr.needsUpdate = true;
  trackScene.snowPoints.position.set(hero.x, hero.y, hero.z - 10);
}

export function disposeSledTrackInstanced(trackScene) {
  if (!trackScene || !Array.isArray(trackScene.instancedMeshes)) return;
  for (const inst of trackScene.instancedMeshes) {
    if (inst && typeof inst.dispose === 'function') {
      try { inst.dispose(); } catch (_) {}
    }
  }
  trackScene.instancedMeshes.length = 0;
}
