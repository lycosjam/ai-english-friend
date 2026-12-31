/* =========================================================
 * js/town/town-models-buildings.js · 3D 직업 마을 건물·탈것 4종 빌더
 * - 병원(3×3m + 빛나는 입구 발판) · 구급차(2×1m) · 노란 유치원 버스(3×1m) · 마을 분수대(2×2m 물줄기)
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

export function buildHospitalMesh() {
  const g = new THREE.Group();

  // 건물 받침대 + 본체
  addBox(g, 2.84, 0.16, 2.66, 0xCBD5E1, 0, 0.08, -0.1, { receive: true });
  addBox(g, 2.66, 2.25, 2.38, 0xFFFFFF, 0, 1.28, -0.1);
  // 하늘색 하단 띠 & 지붕 테두리
  addBox(g, 2.72, 0.34, 2.44, 0x38BDF8, 0, 0.34, -0.1);
  addBox(g, 2.88, 0.22, 2.62, 0xEF4444, 0, 2.5, -0.1);
  addBox(g, 2.52, 0.22, 2.24, 0xF8FAFC, 0, 2.7, -0.1);

  // 정면 유리 출입문 & 차양
  addBox(g, 0.96, 1.28, 0.1, 0x7DD3FC, 0, 0.8, 1.11, { emissive: 0x38BDF8, emissiveIntensity: 0.22 });
  addBox(g, 0.06, 1.28, 0.12, 0xE2E8F0, 0, 0.8, 1.12);
  addBox(g, 1.38, 0.14, 0.52, 0xEF4444, 0, 1.54, 1.32);

  // 좌우 창문 4개
  const winOpts = { emissive: 0xBAE6FD, emissiveIntensity: 0.32 };
  [[-0.86, 1.0], [0.86, 1.0], [-0.86, 1.85], [0.86, 1.85]].forEach(([wx, wy]) => {
    addBox(g, 0.48, 0.46, 0.08, 0xBAE6FD, wx, wy, 1.11, winOpts);
  });

  // 지붕 위 십자 간판 (3D 빨간 십자가)
  addBox(g, 1.1, 0.86, 0.22, 0xFFFFFF, 0, 3.16, 0.35);
  const crossMat = toonMat(0xEF4444, { emissive: 0xDC2626, emissiveIntensity: 0.35 });
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.62, 0.28), crossMat);
  crossV.position.set(0, 3.16, 0.36);
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.22, 0.28), crossMat);
  crossH.position.set(0, 3.16, 0.36);
  g.add(crossV, crossH);

  // 정면 상단 병원 라벨
  const label = createLabelSprite('🏥 병원', {
    bg: 'rgba(220, 38, 38, 0.92)',
    border: '#FFFFFF',
    w: 2.6,
    h: 0.68
  });
  label.position.set(0, 4.15, 0.2);
  g.add(label);

  // 병원 앞 빛나는 입구 발판 (트리거 존 시각 표시)
  const padGroup = new THREE.Group();
  padGroup.position.set(0, 0.04, 2.05);
  const padRingMat = toonMat(0x10B981, { emissive: 0x10B981, emissiveIntensity: 0.78 });
  const padRing = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.08, 8, 24), padRingMat);
  padRing.rotation.x = Math.PI / 2;
  const padGlowMat = new THREE.MeshBasicMaterial({
    color: 0x34D399,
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
      const pulse = 1 + Math.sin(t * 3.8) * 0.07;
      padRing.scale.setScalar(pulse);
      padGlowMat.opacity = 0.26 + Math.sin(t * 3.8) * 0.12;
      crossMat.emissiveIntensity = 0.28 + Math.sin(t * 2.4) * 0.14;
    }
  };
}

export function buildAmbulanceMesh() {
  const g = new THREE.Group();

  // 본체 (가로 2m × 세로 1m 기준 X축 진행 방향)
  addBox(g, 1.72, 0.74, 0.84, 0xF8FAFC, -0.06, 0.56, 0);
  addBox(g, 0.42, 0.44, 0.8, 0xF8FAFC, 0.68, 0.42, 0);
  // 빨간 라인 & 창문
  addBox(g, 1.76, 0.14, 0.86, 0xEF4444, -0.06, 0.42, 0);
  addBox(g, 0.26, 0.28, 0.72, 0x38BDF8, 0.56, 0.72, 0, { emissive: 0x0EA5E9, emissiveIntensity: 0.18 });
  // 양옆 빨간 십자
  addBox(g, 0.34, 0.1, 0.88, 0xEF4444, -0.25, 0.68, 0);
  addBox(g, 0.1, 0.34, 0.88, 0xEF4444, -0.25, 0.68, 0);
  // 헤드라이트
  addBox(g, 0.06, 0.12, 0.18, 0xFEF08A, 0.9, 0.36, -0.24, { emissive: 0xFACC15, emissiveIntensity: 0.6 });
  addBox(g, 0.06, 0.12, 0.18, 0xFEF08A, 0.9, 0.36, 0.24, { emissive: 0xFACC15, emissiveIntensity: 0.6 });

  // 지붕 경광등 (빨강/파랑 교차 점멸)
  const sirenRMat = toonMat(0xEF4444, { emissive: 0xEF4444, emissiveIntensity: 0.8 });
  const sirenBMat = toonMat(0x3B82F6, { emissive: 0x3B82F6, emissiveIntensity: 0.2 });
  const sirenR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.22), sirenRMat);
  sirenR.position.set(0.32, 1.0, -0.15);
  const sirenB = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.22), sirenBMat);
  sirenB.position.set(0.32, 1.0, 0.15);
  g.add(sirenR, sirenB);

  // 바퀴 4개
  const wheelGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.14, 12);
  const wheelMat = toonMat(0x1E293B);
  const rimGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.16, 10);
  const rimMat = toonMat(0xCBD5E1);
  [[-0.5, -0.4], [-0.5, 0.4], [0.54, -0.4], [0.54, 0.4]].forEach(([wx, wz]) => {
    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.rotation.x = Math.PI / 2;
    w.position.set(wx, 0.19, wz);
    const r = new THREE.Mesh(rimGeo, rimMat);
    r.rotation.x = Math.PI / 2;
    r.position.set(wx, 0.19, wz);
    g.add(w, r);
  });

  return {
    group: g,
    update(t) {
      const flip = Math.sin(t * 10) > 0;
      sirenRMat.emissiveIntensity = flip ? 0.95 : 0.15;
      sirenBMat.emissiveIntensity = flip ? 0.15 : 0.95;
    }
  };
}

export function buildKindergartenBusMesh() {
  const g = new THREE.Group();

  // 노란 버스 차체 (3×1m)
  addBox(g, 2.38, 0.92, 0.86, 0xFACC15, -0.14, 0.68, 0);
  addBox(g, 0.48, 0.52, 0.8, 0xFACC15, 1.16, 0.48, 0);
  // 주황/검정 띠
  addBox(g, 2.42, 0.1, 0.88, 0xF97316, -0.14, 0.46, 0);
  addBox(g, 0.14, 0.14, 0.86, 0x334155, 1.38, 0.24, 0);
  addBox(g, 0.12, 0.14, 0.86, 0x334155, -1.34, 0.24, 0);

  // 앞유리 & 측면 창문 4칸
  addBox(g, 0.14, 0.36, 0.72, 0x38BDF8, 1.02, 0.88, 0, { emissive: 0x0EA5E9, emissiveIntensity: 0.18 });
  [-0.96, -0.44, 0.08, 0.6].forEach((wx) => {
    addBox(g, 0.38, 0.32, 0.89, 0x1E3A8A, wx, 0.84, 0, { emissive: 0x38BDF8, emissiveIntensity: 0.15 });
  });

  // 지붕 귀여운 유치원 표시판
  addBox(g, 0.9, 0.16, 0.48, 0xFFFFFF, 0.1, 1.22, 0);
  addBox(g, 0.2, 0.12, 0.22, 0xEF4444, 0.78, 1.2, 0, { emissive: 0xEF4444, emissiveIntensity: 0.35 });

  // 헤드라이트
  addBox(g, 0.06, 0.12, 0.16, 0xFEF08A, 1.4, 0.42, -0.24, { emissive: 0xFACC15, emissiveIntensity: 0.55 });
  addBox(g, 0.06, 0.12, 0.16, 0xFEF08A, 1.4, 0.42, 0.24, { emissive: 0xFACC15, emissiveIntensity: 0.55 });

  // 바퀴 4개
  const wheelGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.14, 12);
  const wheelMat = toonMat(0x1E293B);
  const hubGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.16, 10);
  const hubMat = toonMat(0xFACC15);
  [[-0.82, -0.42], [-0.82, 0.42], [0.84, -0.42], [0.84, 0.42]].forEach(([wx, wz]) => {
    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.rotation.x = Math.PI / 2;
    w.position.set(wx, 0.21, wz);
    const h = new THREE.Mesh(hubGeo, hubMat);
    h.rotation.x = Math.PI / 2;
    h.position.set(wx, 0.21, wz);
    g.add(w, h);
  });

  return { group: g, update: null };
}

export function buildFountainMesh() {
  const g = new THREE.Group();

  const stoneMat = toonMat(0xE2E8F0, { rough: 0.72 });
  const rimMat = toonMat(0xCBD5E1, { rough: 0.68 });
  const waterMat = toonMat(0x38BDF8, {
    rough: 0.2,
    metal: 0.1,
    emissive: 0x0EA5E9,
    emissiveIntensity: 0.28,
    transparent: true,
    opacity: 0.88
  });

  // 8각 석조 수조
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.96, 0.34, 8), stoneMat);
  base.position.y = 0.17;
  base.castShadow = true;
  base.receiveShadow = true;
  const water = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.08, 12), waterMat);
  water.position.y = 0.32;

  // 중앙 기둥 & 상단 접시
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 0.9, 8), rimMat);
  pillar.position.y = 0.66;
  pillar.castShadow = true;
  const upperBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.24, 0.2, 8), stoneMat);
  upperBowl.position.y = 1.08;
  upperBowl.castShadow = true;
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 0.24, 8), rimMat);
  nozzle.position.y = 1.24;

  // 중앙 물기둥
  const jetCol = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.09, 0.56, 8),
    toonMat(0xBAE6FD, { emissive: 0x38BDF8, emissiveIntensity: 0.45, transparent: true, opacity: 0.82 })
  );
  jetCol.position.y = 1.56;

  g.add(base, water, pillar, upperBowl, nozzle, jetCol);

  // 사방 포물선 물방울 12개 애니메이션
  const dropGeo = new THREE.SphereGeometry(0.075, 8, 8);
  const dropMat = toonMat(0xE0F2FE, { emissive: 0x7DD3FC, emissiveIntensity: 0.55 });
  const drops = [];
  for (let i = 0; i < 12; i++) {
    const m = new THREE.Mesh(dropGeo, dropMat);
    g.add(m);
    drops.push({
      mesh: m,
      ang: (i / 6) * Math.PI * 2,
      phase: (i % 6) / 6 + (i >= 6 ? 0.5 : 0)
    });
  }

  return {
    group: g,
    update(t) {
      jetCol.scale.y = 0.88 + Math.sin(t * 7.5) * 0.16;
      water.position.y = 0.31 + Math.sin(t * 3.2) * 0.015;
      for (const d of drops) {
        const p = (t * 1.15 + d.phase) % 1;
        const r = 0.08 + p * 0.64;
        const y = 1.38 + p * 0.52 - p * p * 1.56;
        d.mesh.position.set(Math.cos(d.ang) * r, Math.max(0.34, y), Math.sin(d.ang) * r);
        const s = Math.sin(p * Math.PI) * 1.15 + 0.25;
        d.mesh.scale.setScalar(s);
      }
    }
  };
}
