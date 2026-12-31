/* =========================================================
 * js/town/town-models-decor.js · 3D 직업 마을 도로·꾸미기 7종 빌더
 * - 직선 도로(2×1) · 굽은 도로(2×2) · 둥근 나무(1×1) · 알록달록 꽃밭(2×1)
 * - 가로등(1×1) · 공원 벤치(2×1) · 신호등(1×1 신호 애니메이션)
 * ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { toonMat } from '../world/three-utils.js?v=20261207l';

function addBox(parent, w, h, d, color, x, y, z, opts = {}) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toonMat(color, opts));
  mesh.position.set(x, y, z);
  if (opts.shadow) mesh.castShadow = true;
  if (opts.receive) mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function buildRoadStraightMesh() {
  const g = new THREE.Group();
  // 2×1m 아스팔트 도로 + 양쪽 연석 + 노란 중앙 점선
  addBox(g, 1.98, 0.05, 0.96, 0x334155, 0, 0.025, 0, { receive: true });
  addBox(g, 1.98, 0.07, 0.09, 0xCBD5E1, 0, 0.035, -0.45, { receive: true });
  addBox(g, 1.98, 0.07, 0.09, 0xCBD5E1, 0, 0.035, 0.45, { receive: true });
  addBox(g, 0.56, 0.056, 0.07, 0xFACC15, -0.5, 0.03, 0);
  addBox(g, 0.56, 0.056, 0.07, 0xFACC15, 0.5, 0.03, 0);
  return { group: g, update: null };
}

export function buildRoadCurveMesh() {
  const g = new THREE.Group();
  // 2×2m L자형 굽은 도로 (서쪽 -X 입구 ↔ 남쪽 +Z 출구)
  addBox(g, 1.48, 0.05, 0.96, 0x334155, -0.25, 0.025, 0, { receive: true });
  addBox(g, 0.96, 0.05, 1.48, 0x334155, 0, 0.025, 0.25, { receive: true });
  // 바깥쪽 연석 (북쪽·동쪽)
  addBox(g, 1.52, 0.07, 0.09, 0xCBD5E1, -0.24, 0.035, -0.45, { receive: true });
  addBox(g, 0.09, 0.07, 1.52, 0xCBD5E1, 0.45, 0.035, 0.24, { receive: true });
  // 안쪽 코너 연석
  addBox(g, 0.52, 0.07, 0.09, 0xCBD5E1, -0.73, 0.035, 0.45, { receive: true });
  addBox(g, 0.09, 0.07, 0.52, 0xCBD5E1, -0.45, 0.035, 0.73, { receive: true });
  // 중앙 노란 커브 점선 3조각
  addBox(g, 0.42, 0.056, 0.07, 0xFACC15, -0.62, 0.03, 0);
  const diag = addBox(g, 0.34, 0.056, 0.07, 0xFACC15, -0.1, 0.03, 0.1);
  diag.rotation.y = -Math.PI / 4;
  addBox(g, 0.07, 0.056, 0.42, 0xFACC15, 0, 0.03, 0.62);
  return { group: g, update: null };
}

export function buildRoundTreeMesh() {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.18, 0.92, 8), toonMat(0x92400E));
  trunk.position.y = 0.46;
  trunk.castShadow = true;
  g.add(trunk);

  const crown = new THREE.Group();
  crown.position.y = 1.28;
  const mainBall = new THREE.Mesh(new THREE.DodecahedronGeometry(0.52, 1), toonMat(0x22C55E));
  mainBall.castShadow = true;
  const puffA = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 1), toonMat(0x4ADE80));
  puffA.position.set(0.24, 0.18, 0.14);
  const puffB = new THREE.Mesh(new THREE.DodecahedronGeometry(0.3, 1), toonMat(0x16A34A));
  puffB.position.set(-0.24, 0.1, -0.16);
  crown.add(mainBall, puffA, puffB);

  // 귀여운 작은 빨간 열매 3개
  const fruitMat = toonMat(0xF43F5E);
  [[0.36, 0.02, 0.28], [-0.32, 0.18, 0.26], [0.06, -0.1, -0.44]].forEach(([fx, fy, fz]) => {
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 6), fruitMat);
    f.position.set(fx, fy, fz);
    crown.add(f);
  });
  g.add(crown);

  return {
    group: g,
    update(t) {
      crown.rotation.z = Math.sin(t * 1.8) * 0.04;
    }
  };
}

export function buildFlowerBedMesh() {
  const g = new THREE.Group();
  // 2×1m 나무 화단 테두리 + 흙 + 알록달록 꽃 10송이
  addBox(g, 1.88, 0.14, 0.88, 0xD97706, 0, 0.07, 0, { receive: true });
  addBox(g, 1.72, 0.15, 0.72, 0x78350F, 0, 0.08, 0, { receive: true });

  const leafMat = toonMat(0x22C55E);
  const flowerCols = [0xF472B6, 0xFACC15, 0xFB7185, 0xC084FC, 0x38BDF8];
  const blooms = [];
  for (let i = 0; i < 10; i++) {
    const row = i < 5 ? -0.18 : 0.18;
    const col = -0.68 + (i % 5) * 0.34 + (row > 0 ? 0.05 : -0.05);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.24, 6), leafMat);
    stem.position.set(col, 0.24, row);
    const bud = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.1, 0),
      toonMat(flowerCols[i % flowerCols.length], { emissive: flowerCols[i % flowerCols.length], emissiveIntensity: 0.12 })
    );
    bud.position.set(col, 0.38, row);
    g.add(stem, bud);
    blooms.push({ bud, idx: i });
  }

  return {
    group: g,
    update(t) {
      for (const b of blooms) {
        b.bud.position.y = 0.38 + Math.sin(t * 2.4 + b.idx * 0.7) * 0.015;
      }
    }
  };
}

export function buildStreetLampMesh() {
  const g = new THREE.Group();
  const ironMat = toonMat(0x334155, { metal: 0.25, rough: 0.5 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.24, 8), ironMat);
  base.position.y = 0.12;
  base.castShadow = true;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.0, 8), ironMat);
  pole.position.y = 1.18;
  pole.castShadow = true;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.07, 0.07), ironMat);
  arm.position.set(0.2, 2.15, 0);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.14, 8), ironMat);
  cap.position.set(0.38, 2.14, 0);

  const bulbMat = toonMat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.85 });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), bulbMat);
  bulb.position.set(0.38, 1.98, 0);

  g.add(base, pole, arm, cap, bulb);
  return {
    group: g,
    update(t) {
      bulbMat.emissiveIntensity = 0.72 + Math.sin(t * 2.6) * 0.18;
    }
  };
}

export function buildParkBenchMesh() {
  const g = new THREE.Group();
  // 2×1m 공원 벤치 (원목 좌판 + 등받이 + 철제 다리)
  addBox(g, 1.66, 0.09, 0.44, 0xD97706, 0, 0.44, 0.06, { shadow: true });
  addBox(g, 1.66, 0.16, 0.07, 0xB45309, 0, 0.72, -0.17, { shadow: true });
  addBox(g, 1.66, 0.14, 0.07, 0xD97706, 0, 0.9, -0.19, { shadow: true });
  // 철제 다리 & 팔걸이
  [-0.66, 0.66].forEach((lx) => {
    addBox(g, 0.08, 0.44, 0.42, 0x334155, lx, 0.22, 0.04, { shadow: true });
    addBox(g, 0.08, 0.52, 0.08, 0x334155, lx, 0.68, -0.16);
    addBox(g, 0.08, 0.06, 0.42, 0x334155, lx, 0.6, 0.06);
  });
  return { group: g, update: null };
}

export function buildTrafficLightMesh() {
  const g = new THREE.Group();
  const poleMat = toonMat(0x475569, { metal: 0.25, rough: 0.5 });
  const boxMat = toonMat(0x1E293B);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.18, 8), poleMat);
  base.position.y = 0.09;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 2.05, 8), poleMat);
  pole.position.y = 1.12;
  pole.castShadow = true;

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.78, 0.26), boxMat);
  head.position.set(0, 2.08, 0.06);
  head.castShadow = true;

  const redMat = toonMat(0xEF4444, { emissive: 0xEF4444, emissiveIntensity: 0.1 });
  const yelMat = toonMat(0xFACC15, { emissive: 0xFACC15, emissiveIntensity: 0.1 });
  const grnMat = toonMat(0x22C55E, { emissive: 0x22C55E, emissiveIntensity: 0.9 });

  const lensGeo = new THREE.SphereGeometry(0.085, 8, 8);
  const redL = new THREE.Mesh(lensGeo, redMat);
  redL.position.set(0, 2.3, 0.18);
  const yelL = new THREE.Mesh(lensGeo, yelMat);
  yelL.position.set(0, 2.08, 0.18);
  const grnL = new THREE.Mesh(lensGeo, grnMat);
  grnL.position.set(0, 1.86, 0.18);

  g.add(base, pole, head, redL, yelL, grnL);
  return {
    group: g,
    update(t) {
      const cyc = t % 6;
      grnMat.emissiveIntensity = cyc < 3.0 ? 0.95 : 0.08;
      yelMat.emissiveIntensity = (cyc >= 3.0 && cyc < 4.0) ? 0.95 : 0.08;
      redMat.emissiveIntensity = cyc >= 4.0 ? 0.95 : 0.08;
    }
  };
}
