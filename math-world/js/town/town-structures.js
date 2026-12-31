/* =========================================================
 * js/town/town-structures.js · 3D 직업 마을 고정 구조물 빌더
 * - 20×20 격자 오버레이 · 남쪽 귀환 포털 · 외곽 나무 & 환영 간판
 * ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { toonMat, createLabelSprite, buildVoxelTree } from '../world/three-utils.js?v=20261207l';
import { TOWN_GRID_SIZE, TOWN_GRID_HALF, gridToWorldCenter } from './town-data.js?v=20261231c';
import { TOWN_PORTAL_KEEPOUT } from './town-store.js?v=20261231c';

export function buildTownGridOverlay() {
  const overlay = new THREE.Group();
  overlay.name = 'TownGridOverlay';
  overlay.visible = false;

  const half = TOWN_GRID_HALF;
  const positions = [];
  for (let i = 0; i <= TOWN_GRID_SIZE; i++) {
    const c = -half + i;
    positions.push(c, 0.03, -half, c, 0.03, half);
    positions.push(-half, 0.03, c, half, 0.03, c);
  }
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  overlay.add(new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({
    color: 0xFFFFFF,
    transparent: true,
    opacity: 0.44
  })));

  const borderPos = [
    -half, 0.04, -half, half, 0.04, -half,
    half, 0.04, -half, half, 0.04, half,
    half, 0.04, half, -half, 0.04, half,
    -half, 0.04, half, -half, 0.04, -half
  ];
  const borderGeo = new THREE.BufferGeometry();
  borderGeo.setAttribute('position', new THREE.Float32BufferAttribute(borderPos, 3));
  overlay.add(new THREE.LineSegments(borderGeo, new THREE.LineBasicMaterial({
    color: 0xFEF08A,
    transparent: true,
    opacity: 0.88
  })));

  const kw = TOWN_PORTAL_KEEPOUT.maxGx - TOWN_PORTAL_KEEPOUT.minGx + 1;
  const kd = TOWN_PORTAL_KEEPOUT.maxGz - TOWN_PORTAL_KEEPOUT.minGz + 1;
  const kc = gridToWorldCenter(TOWN_PORTAL_KEEPOUT.minGx, TOWN_PORTAL_KEEPOUT.minGz, kw, kd);
  const keepout = new THREE.Mesh(
    new THREE.PlaneGeometry(kw - 0.08, kd - 0.08),
    new THREE.MeshBasicMaterial({ color: 0xEF4444, transparent: true, opacity: 0.24, side: THREE.DoubleSide })
  );
  keepout.rotation.x = -Math.PI / 2;
  keepout.position.set(kc.wx, 0.035, kc.wz);
  overlay.add(keepout);

  return overlay;
}

export function buildTownExitPortal() {
  const portalGrp = new THREE.Group();
  portalGrp.name = 'TownExitPortal';
  portalGrp.position.set(0, 0, 10.65);

  const postMat = toonMat(0x92400E);
  const archMat = toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.35 });
  const padMat = toonMat(0x38BDF8, { emissive: 0x0EA5E9, emissiveIntensity: 0.72 });

  const postL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.0, 0.24), postMat);
  postL.position.set(-1.15, 1.0, 0);
  const postR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.0, 0.24), postMat);
  postR.position.set(1.15, 1.0, 0);
  const arch = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.16, 8, 22, Math.PI), archMat);
  arch.position.set(0, 1.85, 0);
  const pad = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.095, 8, 28), padMat);
  pad.rotation.x = Math.PI / 2;
  pad.position.set(0, 0.07, -1.25);

  const label = createLabelSprite('🏝️ 메인 월드로 돌아가기', {
    bg: 'rgba(14, 116, 144, 0.94)',
    border: '#FEF08A',
    w: 4.1
  });
  label.position.set(0, 3.65, 0);
  portalGrp.add(postL, postR, arch, pad, label);
  return { group: portalGrp, pad };
}

export function buildTownPerimeterDecor(grp) {
  const treeCoords = [
    [-11.3, -10.8, 0.95], [11.3, -10.8, 0.95],
    [-11.5, -4.5, 0.9], [11.5, -4.5, 0.9],
    [-11.5, 3.5, 0.92], [11.5, 3.5, 0.92],
    [-11.2, 10.6, 0.95], [11.2, 10.6, 0.95],
    [-5.5, -11.4, 0.88], [5.5, -11.4, 0.88]
  ];
  treeCoords.forEach(([x, z, sc], idx) => {
    grp.add(buildVoxelTree(x, z, sc, idx % 3 === 0));
  });

  const signGrp = new THREE.Group();
  signGrp.position.set(0, 0, -11.1);
  const pMat = toonMat(0x78350F);
  const pL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.1, 0.24), pMat);
  pL.position.set(-1.7, 1.05, 0);
  const pR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.1, 0.24), pMat);
  pR.position.set(1.7, 1.05, 0);
  const beam = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.34, 0.3), toonMat(0x0284C7));
  beam.position.set(0, 2.15, 0);
  const lbl = createLabelSprite('🏘️ 3D 직업 마을', {
    bg: 'rgba(2, 132, 199, 0.94)',
    border: '#FEF08A',
    w: 3.6
  });
  lbl.position.set(0, 3.2, 0);
  signGrp.add(pL, pR, beam, lbl);
  grp.add(signGrp);
}
