/* =========================================================
   js/world/pets/pet-accessories-3d.js · 파트너 포켓몬 3D 머리 장식 5종 빌더
   - toonMat 기반 셀 셰이딩 5종: ribbon, sunglasses, explorer, starband, crown
   - HEAD_OFFSET_BY_ID (27종 미세 오프셋, 기본 y = baseHeight * 0.96) & 안전 dispose
   ========================================================= */
import * as THREE from '../../../vendor/three.module.js';
import { toonMat, disposeObject3D } from '../three-utils.js?v=20261207l';

// 포켓몬 ID별 머리 장식 미세 보정 (dy는 baseHeight*0.96 기준 상대 보정, z는 +Z 정면 방향)
export const HEAD_OFFSET_BY_ID = {
  25:  { x: 0, y: -0.22, z: 0.06, scale: 0.96 }, // 피카츄 (귀 사이 정수리)
  26:  { x: 0, y: -0.24, z: 0.08, scale: 1.04 }, // 라이츄
  656: { x: 0, y: -0.06, z: 0.04, scale: 0.96 }, // 개구마르
  657: { x: 0, y: -0.08, z: 0.05, scale: 1.02 }, // 개굴반장
  658: { x: 0, y: -0.10, z: 0.06, scale: 1.06 }, // 개굴닌자
  4:   { x: 0, y: -0.04, z: 0.06, scale: 0.96 }, // 파이리
  5:   { x: 0, y: -0.06, z: 0.08, scale: 1.02 }, // 리자드
  6:   { x: 0, y: -0.08, z: 0.14, scale: 1.08 }, // 리자몽
  447: { x: 0, y: -0.12, z: 0.05, scale: 0.96 }, // 리오르
  448: { x: 0, y: -0.16, z: 0.07, scale: 1.06 }, // 루카리오
  813: { x: 0, y: -0.26, z: 0.05, scale: 0.94 }, // 염버니 (긴 토끼귀)
  814: { x: 0, y: -0.26, z: 0.06, scale: 1.00 }, // 래비풋
  815: { x: 0, y: -0.28, z: 0.08, scale: 1.06 }, // 에이스번
  132: { x: 0, y: -0.06, z: 0.04, scale: 0.98 }, // 메타몽
  1:   { x: 0, y: -0.20, z: 0.24, scale: 0.96 }, // 이상해씨 (4족 · 머리 전방)
  2:   { x: 0, y: -0.24, z: 0.28, scale: 1.04 }, // 이상해풀
  3:   { x: 0, y: -0.30, z: 0.34, scale: 1.16 }, // 이상해꽃
  7:   { x: 0, y: -0.04, z: 0.08, scale: 0.96 }, // 꼬부기
  8:   { x: 0, y: -0.08, z: 0.09, scale: 1.02 }, // 어니부기
  9:   { x: 0, y: -0.10, z: 0.12, scale: 1.14 }, // 거북왕
  92:  { x: 0, y: -0.12, z: 0.04, scale: 1.04 }, // 고오스
  93:  { x: 0, y: -0.14, z: 0.06, scale: 1.08 }, // 고우스트
  94:  { x: 0, y: -0.14, z: 0.08, scale: 1.14 }, // 팬텀
  133: { x: 0, y: -0.20, z: 0.12, scale: 0.94 }, // 이브이 (큰 귀)
  134: { x: 0, y: -0.18, z: 0.14, scale: 1.02 }, // 샤미드
  446: { x: 0, y: -0.12, z: 0.06, scale: 0.98 }, // 먹고자
  143: { x: 0, y: -0.14, z: 0.10, scale: 1.20 }  // 잠만보
};

export function getAccessoryHeadOffset(pokemonId, baseHeight, accId) {
  const id = Math.floor(Number(pokemonId) || 25);
  const bh = Number(baseHeight) > 0 ? Number(baseHeight) : 1.25;
  const ov = HEAD_OFFSET_BY_ID[id] || { x: 0, y: 0, z: 0.04, scale: 1.0 };
  const sc = Number(ov.scale) || 1.0;
  let x = Number(ov.x) || 0;
  let y = bh * 0.96 + (Number(ov.y) || 0);
  let z = Number(ov.z) || 0.04;

  // 선글라스는 정수리가 아닌 얼굴 눈높이(+Z 전방)로 미세 배치
  if (accId === 'sunglasses') {
    y -= 0.22 * sc;
    z += 0.22 * sc;
  }
  return { x, y, z, scale: sc };
}

function buildRibbon() {
  const grp = new THREE.Group();
  const redMat = toonMat(0xEF4444, { emissive: 0xB91C1C, emissiveIntensity: 0.16 });
  const deepRedMat = toonMat(0xDC2626, { rough: 0.5 });
  const sheenMat = toonMat(0xFECACA, { emissive: 0xFFFFFF, emissiveIntensity: 0.2 });

  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), deepRedMat);
  knot.scale.set(1.05, 0.9, 0.85);
  knot.position.set(0, 0.06, 0.02);
  grp.add(knot);

  for (const side of [-1, 1]) {
    const loop = new THREE.Mesh(new THREE.ConeGeometry(0.145, 0.24, 12), redMat);
    loop.scale.set(1.0, 1.0, 0.48);
    loop.rotation.z = side * (Math.PI / 2 - 0.18);
    loop.rotation.y = side * -0.18;
    loop.position.set(side * 0.155, 0.09, 0.01);
    grp.add(loop);

    const fold = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), sheenMat);
    fold.scale.set(1.2, 0.55, 0.5);
    fold.position.set(side * 0.14, 0.12, 0.055);
    grp.add(fold);

    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.18, 0.024), deepRedMat);
    tail.position.set(side * 0.085, -0.02, -0.02);
    tail.rotation.z = side * 0.34;
    tail.rotation.x = 0.22;
    grp.add(tail);
  }
  return grp;
}

function buildSunglasses() {
  const grp = new THREE.Group();
  const frameMat = toonMat(0x1E293B, { rough: 0.4 });
  const lensMat = toonMat(0x0F172A, { emissive: 0x0284C7, emissiveIntensity: 0.22 });
  const shineMat = toonMat(0xBAE6FD, { emissive: 0x7DD3FC, emissiveIntensity: 0.45 });
  const goldMat = toonMat(0xFACC15, { emissive: 0xD97706, emissiveIntensity: 0.25 });

  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.032, 0.03), goldMat);
  bridge.position.set(0, 0.02, 0.02);
  grp.add(bridge);

  for (const side of [-1, 1]) {
    const rim = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.125, 0.032), frameMat);
    rim.position.set(side * 0.135, 0, 0.015);
    rim.rotation.z = side * -0.06;
    grp.add(rim);

    const lens = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.092, 0.038), lensMat);
    lens.position.set(side * 0.135, -0.002, 0.018);
    lens.rotation.z = side * -0.06;
    grp.add(lens);

    const shine = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.072, 0.042), shineMat);
    shine.position.set(side * 0.135 - 0.032, 0.005, 0.021);
    shine.rotation.z = -0.55;
    grp.add(shine);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.026, 0.24), frameMat);
    arm.position.set(side * 0.22, 0.024, -0.10);
    grp.add(arm);
  }
  return grp;
}

function buildExplorerHat() {
  const grp = new THREE.Group();
  const hatMat = toonMat(0xD97706, { rough: 0.65 });
  const brimMat = toonMat(0xB45309, { rough: 0.7 });
  const bandMat = toonMat(0x78350F, { rough: 0.6 });
  const goldMat = toonMat(0xFACC15, { emissive: 0xD97706, emissiveIntensity: 0.28 });
  const leafMat = toonMat(0x22C55E, { emissive: 0x15803D, emissiveIntensity: 0.2 });

  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.39, 0.038, 18), brimMat);
  brim.scale.set(1.02, 1.0, 1.12);
  brim.position.y = 0.02;
  grp.add(brim);

  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.21, 16), hatMat);
  crown.position.y = 0.13;
  grp.add(crown);

  const dent = new THREE.Mesh(new THREE.SphereGeometry(0.175, 14, 10), hatMat);
  dent.scale.set(1.0, 0.42, 1.0);
  dent.position.y = 0.23;
  grp.add(dent);

  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.228, 0.242, 0.055, 16), bandMat);
  band.position.y = 0.068;
  grp.add(band);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.06, 0.035), goldMat);
  buckle.position.set(0, 0.072, 0.235);
  grp.add(buckle);

  const feather = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.18, 8), leafMat);
  feather.position.set(0.22, 0.16, -0.02);
  feather.rotation.z = -0.45;
  feather.rotation.x = -0.2;
  grp.add(feather);
  return grp;
}

function buildStarMesh(radius, mat) {
  const starGrp = new THREE.Group();
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(radius, 0), mat);
  core.scale.set(1.0, 1.0, 0.48);
  starGrp.add(core);
  for (let i = 0; i < 5; i++) {
    const ang = (i * Math.PI * 2) / 5 + Math.PI / 2;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(radius * 0.42, radius * 1.05, 5), mat);
    tip.position.set(Math.cos(ang) * radius * 0.85, Math.sin(ang) * radius * 0.85, 0);
    tip.rotation.z = ang - Math.PI / 2;
    starGrp.add(tip);
  }
  return starGrp;
}

function buildStarband() {
  const grp = new THREE.Group();
  const bandMat = toonMat(0xF472B6, { emissive: 0xDB2777, emissiveIntensity: 0.18 });
  const starMat = toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.55 });
  const miniStarMat = toonMat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.5 });

  const arch = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.032, 10, 20, Math.PI), bandMat);
  arch.position.set(0, -0.10, 0.01);
  grp.add(arch);

  const mainStar = buildStarMesh(0.095, starMat);
  mainStar.position.set(0, 0.24, 0.04);
  grp.add(mainStar);

  for (const side of [-1, 1]) {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.10, 8), bandMat);
    stem.position.set(side * 0.13, 0.14, 0.02);
    stem.rotation.z = side * -0.28;
    grp.add(stem);

    const subStar = buildStarMesh(0.052, miniStarMat);
    subStar.position.set(side * 0.155, 0.21, 0.03);
    subStar.rotation.z = side * -0.22;
    grp.add(subStar);
  }
  return grp;
}

function buildCrown() {
  const grp = new THREE.Group();
  const goldMat = toonMat(0xFACC15, { emissive: 0xD97706, emissiveIntensity: 0.32 });
  const velvetMat = toonMat(0xB91C1C, { rough: 0.65 });
  const rubyMat = toonMat(0xEF4444, { emissive: 0xDC2626, emissiveIntensity: 0.55 });
  const sapphireMat = toonMat(0x3B82F6, { emissive: 0x2563EB, emissiveIntensity: 0.5 });
  const emeraldMat = toonMat(0x22C55E, { emissive: 0x16A34A, emissiveIntensity: 0.45 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.175, 0.11, 16), goldMat);
  base.position.y = 0.06;
  grp.add(base);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.026, 8, 20), goldMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.015;
  grp.add(rim);

  const velvet = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), velvetMat);
  velvet.scale.set(1.0, 0.62, 1.0);
  velvet.position.y = 0.11;
  grp.add(velvet);

  const spireCount = 5;
  for (let i = 0; i < spireCount; i++) {
    const ang = (i * Math.PI * 2) / spireCount + Math.PI / 2;
    const isFront = i === 0;
    const sx = Math.cos(ang) * 0.185;
    const sz = Math.sin(ang) * 0.185;
    const h = isFront ? 0.17 : 0.135;

    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.055, h, 8), goldMat);
    spire.position.set(sx, 0.11 + h * 0.45, sz);
    grp.add(spire);

    const pearl = new THREE.Mesh(new THREE.SphereGeometry(isFront ? 0.032 : 0.025, 8, 8), goldMat);
    pearl.position.set(sx, 0.11 + h * 0.92, sz);
    grp.add(pearl);
  }

  const ruby = new THREE.Mesh(new THREE.OctahedronGeometry(0.044, 0), rubyMat);
  ruby.position.set(0, 0.072, 0.195);
  grp.add(ruby);

  const gemL = new THREE.Mesh(new THREE.OctahedronGeometry(0.032, 0), sapphireMat);
  gemL.position.set(-0.145, 0.07, 0.13);
  const gemR = new THREE.Mesh(new THREE.OctahedronGeometry(0.032, 0), emeraldMat);
  gemR.position.set(0.145, 0.07, 0.13);
  grp.add(gemL, gemR);
  return grp;
}

const ACCESSORY_BUILDERS = {
  ribbon: buildRibbon,
  sunglasses: buildSunglasses,
  explorer: buildExplorerHat,
  starband: buildStarband,
  crown: buildCrown
};

export function buildPetAccessory3D(accId) {
  const key = String(accId || '').trim();
  const fn = ACCESSORY_BUILDERS[key];
  if (!fn) return null;
  const grp = fn();
  grp.name = 'PetAccessory_' + key;
  grp.userData._isAccessory = true;
  grp.userData.accId = key;
  grp.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.userData._isAccessory = true;
    }
  });
  return grp;
}

export function disposePetAccessory3D(obj) {
  if (!obj) return;
  if (obj.parent) obj.parent.remove(obj);
  disposeObject3D(obj);
}
