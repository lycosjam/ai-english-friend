/* =========================================================
 * js/town/town-models-ext-buildings.js · 배치 3 신규 건물·탈것 5종 3D 빌더
 * - 경찰서(3×3m, 파란 지붕+회전 경광등+입구 발판) · 경찰차(2×1m) · 소방차(2×1m)
 * - 시계탑(2×2m, 시계바늘 회전) · 대관람차(3×3m, 천천히 회전 애니메이션)
 * ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { toonMat, createLabelSprite } from '../world/three-utils.js?v=20261207l';

function addBox(parent, w, h, d, color, x, y, z, opts = {}) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toonMat(color, opts));
  mesh.position.set(x, y, z);
  if (opts.shadow !== false) mesh.castShadow = true;
  if (opts.receive) mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addWheels(parent, positions, radius = 0.19) {
  const wGeo = new THREE.CylinderGeometry(radius, radius, 0.14, 12);
  const wMat = toonMat(0x1E293B);
  const rGeo = new THREE.CylinderGeometry(radius * 0.48, radius * 0.48, 0.16, 10);
  const rMat = toonMat(0xE2E8F0);
  positions.forEach(([wx, wz]) => {
    const w = new THREE.Mesh(wGeo, wMat);
    w.rotation.x = Math.PI / 2;
    w.position.set(wx, radius, wz);
    const r = new THREE.Mesh(rGeo, rMat);
    r.rotation.x = Math.PI / 2;
    r.position.set(wx, radius, wz);
    parent.add(w, r);
  });
}

export function buildPoliceStationMesh() {
  const g = new THREE.Group();

  // 받침대 & 2층 경찰서 본체
  addBox(g, 2.86, 0.16, 2.66, 0xCBD5E1, 0, 0.08, -0.1, { receive: true });
  addBox(g, 2.66, 2.25, 2.38, 0xF1F5F9, 0, 1.28, -0.1);
  // 남색 하단 띠 & 파란 지붕
  addBox(g, 2.74, 0.42, 2.46, 0x1D4ED8, 0, 0.37, -0.1);
  addBox(g, 2.92, 0.26, 2.66, 0x2563EB, 0, 2.52, -0.1);
  addBox(g, 2.44, 0.24, 2.18, 0x1E40AF, 0, 2.74, -0.1);

  // 정면 유리문 & 파란 차양
  addBox(g, 0.98, 1.28, 0.1, 0x93C5FD, 0, 0.8, 1.11, { emissive: 0x3B82F6, emissiveIntensity: 0.25 });
  addBox(g, 0.06, 1.28, 0.12, 0xE2E8F0, 0, 0.8, 1.12);
  addBox(g, 1.44, 0.16, 0.52, 0x1D4ED8, 0, 1.56, 1.32);

  // 좌우 창문 4개
  const winOpts = { emissive: 0x93C5FD, emissiveIntensity: 0.32 };
  [[-0.86, 1.0], [0.86, 1.0], [-0.86, 1.85], [0.86, 1.85]].forEach(([wx, wy]) => {
    addBox(g, 0.48, 0.46, 0.08, 0xBFDBFE, wx, wy, 1.11, winOpts);
  });

  // 지붕 황금 경찰 방패 간판
  addBox(g, 0.84, 0.72, 0.18, 0x1E3A8A, 0, 3.16, 0.45);
  const badge = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.24, 0),
    toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.42 })
  );
  badge.scale.set(1, 1.15, 0.45);
  badge.position.set(0, 3.16, 0.58);
  g.add(badge);

  // 지붕 회전 경광등 유닛 (파랑/빨강 듀얼 회전)
  const sirenRig = new THREE.Group();
  sirenRig.position.set(0, 3.02, -0.35);
  const sirenBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.16, 12), toonMat(0x1E293B));
  const sirenDomeMat = toonMat(0x38BDF8, { transparent: true, opacity: 0.42, emissive: 0x2563EB, emissiveIntensity: 0.3 });
  const sirenDome = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.34, 14), sirenDomeMat);
  sirenDome.position.y = 0.24;
  const spinner = new THREE.Group();
  spinner.position.y = 0.24;
  const redBulbMat = toonMat(0xEF4444, { emissive: 0xEF4444, emissiveIntensity: 0.95 });
  const blueBulbMat = toonMat(0x3B82F6, { emissive: 0x3B82F6, emissiveIntensity: 0.95 });
  const redBulb = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.14), redBulbMat);
  redBulb.position.x = -0.1;
  const blueBulb = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.14), blueBulbMat);
  blueBulb.position.x = 0.1;
  spinner.add(redBulb, blueBulb);
  sirenRig.add(sirenBase, sirenDome, spinner);
  g.add(sirenRig);

  // 정면 상단 경찰서 라벨
  const label = createLabelSprite('🚓 경찰서', {
    bg: 'rgba(29, 78, 216, 0.94)',
    border: '#FACC15',
    w: 2.7,
    h: 0.68
  });
  label.position.set(0, 4.18, 0.2);
  g.add(label);

  // 경찰서 앞 빛나는 파란 입구 발판
  const padGroup = new THREE.Group();
  padGroup.position.set(0, 0.04, 2.05);
  const padRingMat = toonMat(0x3B82F6, { emissive: 0x2563EB, emissiveIntensity: 0.85 });
  const padRing = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.08, 8, 24), padRingMat);
  padRing.rotation.x = Math.PI / 2;
  const padGlowMat = new THREE.MeshBasicMaterial({
    color: 0x60A5FA,
    transparent: true,
    opacity: 0.34,
    side: THREE.DoubleSide
  });
  const padDisc = new THREE.Mesh(new THREE.CircleGeometry(0.72, 24), padGlowMat);
  padDisc.rotation.x = -Math.PI / 2;
  padDisc.position.y = 0.01;
  padGroup.add(padRing, padDisc);
  g.add(padGroup);

  return {
    group: g,
    update(t) {
      spinner.rotation.y = t * 6.4;
      const pulse = 1 + Math.sin(t * 4.0) * 0.07;
      padRing.scale.setScalar(pulse);
      padGlowMat.opacity = 0.24 + Math.sin(t * 4.0) * 0.14;
      const flash = Math.sin(t * 8.5) > 0;
      redBulbMat.emissiveIntensity = flash ? 1.0 : 0.25;
      blueBulbMat.emissiveIntensity = flash ? 0.25 : 1.0;
    }
  };
}

export function buildPoliceCarMesh() {
  const g = new THREE.Group();
  // 2×1m 세단형 경찰차 (X축 정면)
  addBox(g, 1.78, 0.42, 0.84, 0x1E293B, 0, 0.38, 0);
  addBox(g, 0.92, 0.36, 0.86, 0xF8FAFC, -0.02, 0.4, 0);
  addBox(g, 0.96, 0.36, 0.76, 0xF8FAFC, -0.05, 0.74, 0);
  // 유리창 & 옆 파란 줄
  addBox(g, 0.86, 0.24, 0.78, 0x38BDF8, -0.05, 0.76, 0, { emissive: 0x0EA5E9, emissiveIntensity: 0.2 });
  addBox(g, 1.8, 0.08, 0.87, 0x2563EB, 0, 0.32, 0);
  // 헤드라이트 & 테일라이트
  addBox(g, 0.06, 0.12, 0.18, 0xFEF08A, 0.9, 0.38, -0.24, { emissive: 0xFACC15, emissiveIntensity: 0.65 });
  addBox(g, 0.06, 0.12, 0.18, 0xFEF08A, 0.9, 0.38, 0.24, { emissive: 0xFACC15, emissiveIntensity: 0.65 });
  addBox(g, 0.06, 0.12, 0.18, 0xEF4444, -0.9, 0.38, -0.24, { emissive: 0xEF4444, emissiveIntensity: 0.5 });
  addBox(g, 0.06, 0.12, 0.18, 0xEF4444, -0.9, 0.38, 0.24, { emissive: 0xEF4444, emissiveIntensity: 0.5 });

  // 지붕 경광등 (빨강/파랑 반짝)
  const sRMat = toonMat(0xEF4444, { emissive: 0xEF4444, emissiveIntensity: 0.95 });
  const sBMat = toonMat(0x3B82F6, { emissive: 0x3B82F6, emissiveIntensity: 0.25 });
  const sR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.13, 0.24), sRMat);
  sR.position.set(-0.04, 0.98, -0.15);
  const sB = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.13, 0.24), sBMat);
  sB.position.set(-0.04, 0.98, 0.15);
  g.add(sR, sB);

  addWheels(g, [[-0.52, -0.4], [-0.52, 0.4], [0.52, -0.4], [0.52, 0.4]], 0.18);

  return {
    group: g,
    update(t) {
      const f = Math.sin(t * 9.0) > 0;
      sRMat.emissiveIntensity = f ? 1.0 : 0.15;
      sBMat.emissiveIntensity = f ? 0.15 : 1.0;
    }
  };
}

export function buildFireTruckMesh() {
  const g = new THREE.Group();
  // 2×1m 빨간 소방차 + 운전석 + 사다리
  addBox(g, 1.82, 0.72, 0.84, 0xDC2626, -0.02, 0.56, 0);
  addBox(g, 1.84, 0.14, 0.86, 0xF8FAFC, -0.02, 0.42, 0);
  addBox(g, 0.36, 0.32, 0.78, 0x7DD3FC, 0.72, 0.72, 0, { emissive: 0x38BDF8, emissiveIntensity: 0.2 });
  // 측면 셔터
  addBox(g, 0.76, 0.42, 0.87, 0xCBD5E1, -0.34, 0.58, 0);
  // 헤드라이트
  addBox(g, 0.06, 0.12, 0.16, 0xFEF08A, 0.9, 0.34, -0.25, { emissive: 0xFACC15, emissiveIntensity: 0.65 });
  addBox(g, 0.06, 0.12, 0.16, 0xFEF08A, 0.9, 0.34, 0.25, { emissive: 0xFACC15, emissiveIntensity: 0.65 });
  // 지붕 사다리
  const ladder = new THREE.Group();
  ladder.position.set(-0.22, 1.04, 0);
  ladder.rotation.z = 0.18;
  addBox(ladder, 1.32, 0.08, 0.07, 0xE2E8F0, 0, 0, -0.16);
  addBox(ladder, 1.32, 0.08, 0.07, 0xE2E8F0, 0, 0, 0.16);
  for (let i = -2; i <= 2; i++) {
    addBox(ladder, 0.06, 0.06, 0.34, 0xCBD5E1, i * 0.26, 0, 0);
  }
  g.add(ladder);

  // 지붕 빨간 경광등
  const sMat = toonMat(0xEF4444, { emissive: 0xEF4444, emissiveIntensity: 0.9 });
  const siren = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.46), sMat);
  siren.position.set(0.62, 0.99, 0);
  g.add(siren);

  addWheels(g, [[-0.55, -0.4], [-0.55, 0.4], [0.55, -0.4], [0.55, 0.4]], 0.2);

  return {
    group: g,
    update(t) {
      sMat.emissiveIntensity = 0.35 + Math.abs(Math.sin(t * 7.2)) * 0.75;
    }
  };
}

export function buildClockTowerMesh() {
  const g = new THREE.Group();
  // 2×2m 아기자기한 벽돌 시계탑
  addBox(g, 1.62, 0.22, 1.62, 0x94A3B8, 0, 0.11, 0, { receive: true });
  addBox(g, 1.24, 2.3, 1.24, 0xFEF3C7, 0, 1.36, 0);
  addBox(g, 1.34, 0.18, 1.34, 0xD97706, 0, 1.48, 0);
  addBox(g, 1.38, 0.18, 1.38, 0xD97706, 0, 2.52, 0);
  // 뾰족 지붕 & 첨탑
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.08, 1.15, 4), toonMat(0x1D4ED8));
  roof.position.y = 3.16;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  g.add(roof);
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 0.45, 8), toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.35 }));
  spire.position.y = 3.85;
  g.add(spire);
  // 정면 문
  addBox(g, 0.46, 0.76, 0.08, 0x92400E, 0, 0.6, 0.63);

  // 정면/후면 시계판 + 회전 바늘
  const hands = [];
  [1, -1].forEach((dir) => {
    const face = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 18), toonMat(0xFFFFFF, { emissive: 0xFEF9C3, emissiveIntensity: 0.25 }));
    face.rotation.x = Math.PI / 2;
    face.position.set(0, 2.02, dir * 0.63);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.055, 8, 20), toonMat(0xF59E0B));
    rim.position.set(0, 2.02, dir * 0.66);
    const minPivot = new THREE.Group();
    minPivot.position.set(0, 2.02, dir * 0.68);
    const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.3, 0.04), toonMat(0x0F172A));
    minHand.position.y = 0.13;
    minPivot.add(minHand);
    const hrPivot = new THREE.Group();
    hrPivot.position.set(0, 2.02, dir * 0.69);
    const hrHand = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.2, 0.04), toonMat(0xDC2626));
    hrHand.position.y = 0.08;
    hrPivot.add(hrHand);
    hands.push({ minPivot, hrPivot, dir });
    g.add(face, rim, minPivot, hrPivot);
  });

  return {
    group: g,
    update(t) {
      hands.forEach(({ minPivot, hrPivot, dir }) => {
        minPivot.rotation.z = -t * 0.9 * dir;
        hrPivot.rotation.z = -t * 0.12 * dir;
      });
    }
  };
}

export function buildFerrisWheelMesh() {
  const g = new THREE.Group();
  // 3×3m 대관람차 받침대 & A자 지지대
  addBox(g, 2.6, 0.18, 2.1, 0xE2E8F0, 0, 0.09, 0, { receive: true });
  const legMat = toonMat(0x2563EB);
  [[-0.75, -0.52, -0.26], [0.75, -0.52, 0.26], [-0.75, 0.52, -0.26], [0.75, 0.52, 0.26]].forEach(([lx, lz, rz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.55, 0.16), legMat);
    leg.position.set(lx * 0.62, 1.32, lz);
    leg.rotation.z = rz;
    leg.castShadow = true;
    g.add(leg);
  });
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.25, 12), toonMat(0xFACC15));
  axle.rotation.x = Math.PI / 2;
  axle.position.y = 2.48;
  g.add(axle);

  // 회전 휠 + 6개 알록달록 곤돌라
  const wheel = new THREE.Group();
  wheel.position.set(0, 2.48, 0);
  const rimF = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.075, 8, 28), toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.22 }));
  rimF.position.z = 0.26;
  const rimB = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.075, 8, 28), toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.22 }));
  rimB.position.z = -0.26;
  wheel.add(rimF, rimB);

  const cabCols = [0xEF4444, 0x38BDF8, 0x22C55E, 0xF97316, 0xA855F7, 0xEC4899];
  const cabins = [];
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.82, 0.06), toonMat(0xF8FAFC));
    spoke.rotation.z = ang;
    spoke.position.z = 0.24;
    wheel.add(spoke);

    const cab = new THREE.Group();
    cab.position.set(Math.cos(ang) * 1.42, Math.sin(ang) * 1.42, 0);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.56, 8), toonMat(0x94A3B8));
    bar.rotation.x = Math.PI / 2;
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.44), toonMat(cabCols[i]));
    box.position.y = -0.26;
    box.castShadow = true;
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.46), toonMat(0xFEF9C3, { emissive: 0xFDE047, emissiveIntensity: 0.35 }));
    win.position.y = -0.18;
    cab.add(bar, box, win);
    wheel.add(cab);
    cabins.push(cab);
  }
  g.add(wheel);

  return {
    group: g,
    update(t) {
      const a = t * 0.42;
      wheel.rotation.z = a;
      for (let i = 0; i < cabins.length; i++) {
        cabins[i].rotation.z = -a;
      }
    }
  };
}
