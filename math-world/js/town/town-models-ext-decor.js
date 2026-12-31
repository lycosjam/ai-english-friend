/* =========================================================
 * js/town/town-models-ext-decor.js · 배치 3 신규 도로·꾸미기 6종 3D 빌더
 * - 안전 콘(1×1) · 사거리·횡단보도(2×2) · 빨간 우체통(1×1)
 * - 벚꽃 나무(2×2) · 파라솔 테이블(2×2) · 버스 정류장(2×1)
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

export function buildSafetyConeMesh() {
  const g = new THREE.Group();
  const baseMat = toonMat(0xEA580C);
  const coneMat = toonMat(0xF97316, { emissive: 0xEA580C, emissiveIntensity: 0.14 });
  const stripeMat = toonMat(0xFFFFFF, { emissive: 0xF8FAFC, emissiveIntensity: 0.2 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.08, 0.58), baseMat);
  base.position.y = 0.04;
  base.receiveShadow = true;
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.62, 10), coneMat);
  cone.position.y = 0.39;
  cone.castShadow = true;
  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.155, 0.14, 10), stripeMat);
  stripe.position.y = 0.38;
  g.add(base, cone, stripe);
  return { group: g, update: null };
}

export function buildCrosswalkMesh() {
  const g = new THREE.Group();
  // 2×2m 사거리 아스팔트 + 4코너 연석 + 4방향 흰 횡단보도
  addBox(g, 1.98, 0.05, 1.98, 0x334155, 0, 0.025, 0, { receive: true });
  // 4모서리 인도 코너
  [[-0.78, -0.78], [0.78, -0.78], [-0.78, 0.78], [0.78, 0.78]].forEach(([cx, cz]) => {
    addBox(g, 0.42, 0.075, 0.42, 0xCBD5E1, cx, 0.038, cz, { receive: true });
  });
  // 북·남 횡단보도 줄무늬
  [-0.36, -0.12, 0.12, 0.36].forEach((sx) => {
    addBox(g, 0.13, 0.058, 0.34, 0xF8FAFC, sx, 0.03, -0.74);
    addBox(g, 0.13, 0.058, 0.34, 0xF8FAFC, sx, 0.03, 0.74);
  });
  // 서·동 횡단보도 줄무늬
  [-0.36, -0.12, 0.12, 0.36].forEach((sz) => {
    addBox(g, 0.34, 0.058, 0.13, 0xF8FAFC, -0.74, 0.03, sz);
    addBox(g, 0.34, 0.058, 0.13, 0xF8FAFC, 0.74, 0.03, sz);
  });
  return { group: g, update: null };
}

export function buildMailboxMesh() {
  const g = new THREE.Group();
  // 1×1m 빨간 우체통
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.1, 10), toonMat(0x475569));
  foot.position.y = 0.05;
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.56, 10), toonMat(0x334155));
  post.position.y = 0.36;
  post.castShadow = true;
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.58, 0.34), toonMat(0xEF4444));
  box.position.y = 0.92;
  box.castShadow = true;
  const dome = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.42, 12), toonMat(0xDC2626));
  dome.rotation.z = Math.PI / 2;
  dome.position.y = 1.2;
  // 투입구 & 흰 편지 마크
  addBox(g, 0.28, 0.07, 0.06, 0x1E293B, 0, 1.04, 0.16);
  addBox(g, 0.24, 0.15, 0.04, 0xFFFFFF, 0, 0.8, 0.17);
  g.add(foot, post, box, dome);
  return { group: g, update: null };
}

export function buildCherryTreeMesh() {
  const g = new THREE.Group();
  // 2×2m 풍성한 벚꽃 나무
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.22, 10), toonMat(0x78350F));
  trunk.position.y = 0.61;
  trunk.castShadow = true;
  g.add(trunk);

  const crown = new THREE.Group();
  crown.position.y = 1.65;
  const puffs = [
    [0, 0.18, 0, 0.78, 0xF9A8D4],
    [-0.52, -0.05, 0.22, 0.54, 0xF472B6],
    [0.54, 0.02, -0.18, 0.56, 0xFBCFE8],
    [0.14, 0.42, -0.35, 0.48, 0xF472B6],
    [-0.22, 0.32, 0.46, 0.46, 0xFBCFE8]
  ];
  puffs.forEach(([px, py, pz, r, col]) => {
    const b = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), toonMat(col));
    b.position.set(px, py, pz);
    b.castShadow = true;
    crown.add(b);
  });
  g.add(crown);

  // 바닥에 떨어진 분홍 꽃잎 몇 조각
  const petalMat = toonMat(0xF9A8D4);
  [[-0.58, 0.42], [0.64, -0.35], [0.22, 0.68], [-0.4, -0.58]].forEach(([px, pz]) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.14), petalMat);
    p.position.set(px, 0.02, pz);
    p.rotation.y = px * 2;
    g.add(p);
  });

  return {
    group: g,
    update(t) {
      crown.rotation.z = Math.sin(t * 1.6) * 0.045;
      crown.rotation.x = Math.cos(t * 1.3) * 0.03;
    }
  };
}

export function buildParasolTableMesh() {
  const g = new THREE.Group();
  // 2×2m 야외 카페 파라솔 테이블 + 의자 2개
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.72, 10), toonMat(0x94A3B8));
  leg.position.y = 0.36;
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.09, 16), toonMat(0xFDE68A));
  top.position.y = 0.74;
  top.castShadow = true;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.45, 8), toonMat(0xCBD5E1));
  pole.position.y = 1.42;
  const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.06, 0.46, 8), toonMat(0xFB7185));
  canopy.position.y = 2.04;
  canopy.castShadow = true;
  const canopyStripe = new THREE.Mesh(new THREE.ConeGeometry(1.08, 0.44, 4), toonMat(0xFFFFFF));
  canopyStripe.position.y = 2.05;
  canopyStripe.rotation.y = Math.PI / 4;
  g.add(leg, top, pole, canopy, canopyStripe);

  // 좌우 작은 의자 2개
  [-0.76, 0.76].forEach((cx) => {
    const cLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.42, 8), toonMat(0x64748B));
    cLeg.position.set(cx, 0.21, 0);
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.07, 12), toonMat(0x38BDF8));
    seat.position.set(cx, 0.44, 0);
    g.add(cLeg, seat);
  });

  return { group: g, update: null };
}

export function buildBusStopMesh() {
  const g = new THREE.Group();
  // 2×1m 버스 정류장 (바닥 + 기둥 + 유리벽 + 파란 지붕 + 벤치 + 표지판)
  addBox(g, 1.92, 0.1, 0.92, 0xCBD5E1, 0, 0.05, 0, { receive: true });
  addBox(g, 0.1, 1.75, 0.1, 0x1D4ED8, -0.78, 0.95, -0.32, { shadow: true });
  addBox(g, 0.1, 1.75, 0.1, 0x1D4ED8, 0.56, 0.95, -0.32, { shadow: true });
  // 뒷면 투명 유리
  addBox(g, 1.24, 1.32, 0.05, 0xBAE6FD, -0.11, 0.94, -0.32, { transparent: true, opacity: 0.55 });
  // 지붕
  addBox(g, 1.56, 0.14, 0.82, 0x2563EB, -0.11, 1.88, 0, { shadow: true });
  addBox(g, 1.58, 0.06, 0.84, 0xFACC15, -0.11, 1.96, 0);
  // 대기 벤치
  addBox(g, 1.06, 0.08, 0.34, 0xF59E0B, -0.11, 0.46, -0.1);
  addBox(g, 0.08, 0.38, 0.26, 0x475569, -0.52, 0.24, -0.1);
  addBox(g, 0.08, 0.38, 0.26, 0x475569, 0.3, 0.24, -0.1);
  // 오른쪽 버스 정류장 표지판
  const signPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.68, 8), toonMat(0x475569));
  signPole.position.set(0.82, 0.88, 0.22);
  const signDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 14), toonMat(0x0284C7, { emissive: 0x0EA5E9, emissiveIntensity: 0.25 }));
  signDisc.rotation.x = Math.PI / 2;
  signDisc.position.set(0.82, 1.72, 0.22);
  g.add(signPole, signDisc);
  return { group: g, update: null };
}
