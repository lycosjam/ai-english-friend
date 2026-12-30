/* =========================================================
 * js/world/arena/race-track-mesh.js · 그랑프리 서킷 도로·고가다리·연석·나무·관중석·시상대 메시 빌더
 * - buildCircuitRibbonGeometry, buildShortcutRibbonGeometry
 * - buildRaceTrackScene, disposeRaceTrackInstanced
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
  BRIDGE_START_U,
  BRIDGE_END_U,
  sampleCircuitTrack
} from './race-math.js?v=20261230a';

export function buildCircuitRibbonGeometry(track, halfWidth, yOffset, colorFn) {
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

export function buildShortcutRibbonGeometry(track, cfg) {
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

export function buildRaceTrackScene(root, track, cfg) {
  const perimeter = track.length;
  const halfTrack = cfg.trackWidth * 0.5;
  const instancedMeshes = [];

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
  instancedMeshes.push(dashInst);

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
  instancedMeshes.push(redCurbInst, whiteCurbInst, tireInst);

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
  instancedMeshes.push(treeTrunks, treeLeaves);

  // 스타트/피니시 아치 & 관중석 & 인필드 시상대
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

  return {
    animatedRefs,
    podium,
    instancedMeshes
  };
}

export function disposeRaceTrackInstanced(trackScene) {
  if (!trackScene || !Array.isArray(trackScene.instancedMeshes)) return;
  for (const inst of trackScene.instancedMeshes) {
    if (inst && typeof inst.dispose === 'function') {
      try { inst.dispose(); } catch (_) {}
    }
  }
  trackScene.instancedMeshes.length = 0;
}
