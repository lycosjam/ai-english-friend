/* =========================================================
 * js/town/town-hub-portal.js · 메인 허브 섬 [🏘️ 마을] 3D 랜드마크 포털 빌더
 * - 위치: 서쪽 길 끝 (-8.6, 0, -1.4) · 기존 허브 건물과 동일한 0.5 스케일 보정
 * - 잠금 상태(townUnlocked: false)에서는 🔒 라벨 & 회색 패드, 해제 시 빛나는 하늘색 패드
 * ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { createLabelSprite, toonMat } from '../world/three-utils.js?v=20261207l';
import { isTownUnlocked } from './town-store.js?v=20261231a';

export function buildTownHubPortal({ grp, interactables, animated, colliders }) {
  const townGrp = new THREE.Group();
  townGrp.name = 'HubTownPortal';
  townGrp.position.set(-8.6, 0, -1.4);

  // 아기자기한 미니 타운 기단 + 미니 병원 + 미니 집 + 아치
  const base = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.24, 2.8), toonMat(0xE0F2FE));
  base.position.y = 0.12;
  base.receiveShadow = true;

  const hBody = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.8, 1.4), toonMat(0xFFFFFF));
  hBody.position.set(-0.75, 1.14, -0.35);
  hBody.castShadow = true;
  const hRoof = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.22, 1.56), toonMat(0xEF4444));
  hRoof.position.set(-0.75, 2.12, -0.35);
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.52, 0.14), toonMat(0xEF4444));
  crossV.position.set(-0.75, 1.38, 0.36);
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.18, 0.14), toonMat(0xEF4444));
  crossH.position.set(-0.75, 1.38, 0.36);

  const bBody = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.35, 1.25), toonMat(0xFEF08A));
  bBody.position.set(0.82, 0.9, -0.35);
  bBody.castShadow = true;
  const bRoof = new THREE.Mesh(new THREE.ConeGeometry(1.05, 0.85, 4), toonMat(0x0284C7));
  bRoof.position.set(0.82, 1.98, -0.35);
  bRoof.rotation.y = Math.PI / 4;

  const archMat = toonMat(0x38BDF8, { emissive: 0x0284C7, emissiveIntensity: 0.45 });
  const arch = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.18, 10, 24, Math.PI), archMat);
  arch.position.set(0, 1.5, 0.72);

  const padOpenMat = toonMat(0x0EA5E9, { emissive: 0x0284C7, emissiveIntensity: 0.75 });
  const padLockMat = toonMat(0x64748B);
  const pad = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.11, 8, 28), padLockMat);
  pad.rotation.x = Math.PI / 2;
  pad.position.set(0, 0.08, 2.25);

  const lblOpen = createLabelSprite('🏘️ 마을 · 직업 탐험', {
    bg: 'rgba(2, 132, 199, 0.94)',
    border: '#FEF08A',
    w: 3.9
  });
  lblOpen.position.set(0, 4.2, 0);

  const lblLocked = createLabelSprite('🏘️ 마을 🔒', {
    bg: 'rgba(51, 65, 85, 0.94)',
    border: '#94A3B8',
    fg: '#E2E8F0',
    w: 3.2
  });
  lblLocked.position.set(0, 4.2, 0);

  townGrp.add(base, hBody, hRoof, crossV, crossH, bBody, bRoof, arch, pad, lblOpen, lblLocked);

  // 기존 허브 건물과 동일한 0.5 스케일 + 라벨 보정
  townGrp.scale.setScalar(0.5);
  [lblOpen, lblLocked].forEach((lbl) => {
    lbl.scale.multiplyScalar(1.65);
    lbl.position.y += 1.1;
  });

  grp.add(townGrp);

  let townUnlocked = false;
  function setTownUnlocked(unlocked) {
    townUnlocked = !!unlocked;
    lblOpen.visible = townUnlocked;
    lblLocked.visible = !townUnlocked;
    pad.material = townUnlocked ? padOpenMat : padLockMat;
    if (!townUnlocked) pad.scale.setScalar(1);
    archMat.emissiveIntensity = townUnlocked ? 0.55 : 0.1;
  }
  setTownUnlocked(isTownUnlocked());

  animated.push((t) => {
    if (townUnlocked) {
      pad.scale.setScalar(1 + Math.sin(t * 3.5 + 0.9) * 0.07);
    }
  });

  colliders.push({
    minX: -9.52,
    maxX: -7.68,
    minZ: -2.12,
    maxZ: -0.68,
    topY: 1.6
  });

  interactables.push({
    id: 'portal-town',
    type: 'town',
    x: -8.6,
    z: -0.27,
    radius: 2.25,
    actionIco: '🏘️',
    actionLabel: '직업 마을 가기!',
    guide: '🏘️ 3D 직업 마을에서 내 마을을 꾸미고 탐험해 보자!',
    mesh: townGrp
  });

  return { setTownUnlocked };
}
