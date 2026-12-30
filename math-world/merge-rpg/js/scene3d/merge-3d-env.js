/**
 * merge-rpg/js/scene3d/merge-3d-env.js (v3.4)
 * 프로시저럴 3D 아레나 환경 빌더 퍼사드 (총 8종 경기장 + 보스전 변형) + 5x3(15칸) 아군 기지 격자 빌더
 * - 공용 소품(merge-env-props.js) 및 전장 테마 데코(merge-env-themes.js) 조합
 */
import { BOARD_SLOTS } from '../data/merge-config.js?v=20261228b';
import { disposeObject3D } from './merge-3d-actors.js?v=20261228b';
import {
  makeArenaFloorTexture,
  buildSkyDome,
  buildCloudSea,
  buildFloatingParticles
} from './merge-env-props.js?v=20261230a';
import { buildArenaThemeDecor } from './merge-env-themes.js?v=20261230a';

const SUN_COLORS = {
  olympus: 0xFEF08A,
  scroll: 0xFEF08A,
  red_cliff: 0xF97316,
  stark_tower: 0xE0F2FE,
  titan_ruins: 0xA855F7,
  colosseum: 0xFEF08A,
  atlantis: 0x67E8F9,
  tartarus: 0xEF4444
};

const RIM_COLORS = {
  olympus: 0xF59E0B,
  scroll: 0xD97706,
  red_cliff: 0xDC2626,
  stark_tower: 0x38BDF8,
  titan_ruins: 0xA855F7,
  colosseum: 0xB45309,
  atlantis: 0x22D3EE,
  tartarus: 0xEF4444
};

const BASE_COLORS = {
  olympus: 0x94A3B8,
  scroll: 0x78502A,
  red_cliff: 0x450A0A,
  stark_tower: 0x1E293B,
  titan_ruins: 0x7C2D12,
  colosseum: 0xA16207,
  atlantis: 0x0E7490,
  tartarus: 0x18181B
};

export function buildArenaEnvironment(THREE, theme, isBoss) {
  const grp = new THREE.Group();
  const animList = [];

  grp.add(buildSkyDome(THREE, theme, isBoss));

  const sunOrb = new THREE.Mesh(
    new THREE.SphereGeometry(isBoss || theme === 'titan_ruins' ? 2.8 : 2.1, 16, 12),
    new THREE.MeshBasicMaterial({ color: isBoss && theme === 'olympus' ? 0xF97316 : (SUN_COLORS[theme] || 0xFEF08A) })
  );
  sunOrb.position.set(isBoss ? 0 : 7.5, isBoss ? 7.2 : 10.5, -24);
  grp.add(sunOrb);

  // 5x3 기지 격자가 여유롭게 들어오도록 가로 폭 살짝 확장
  const floorTex = makeArenaFloorTexture(THREE, theme, isBoss);
  const arenaTop = new THREE.Mesh(
    new THREE.CylinderGeometry(6.3, 6.6, 0.28, 40),
    new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: theme === 'stark_tower' ? 0.32 : 0.55,
      metalness: theme === 'stark_tower' ? 0.35 : 0.08
    })
  );
  arenaTop.scale.set(0.92, 1, 1.06);
  arenaTop.position.set(0, -0.14, 0.15);
  arenaTop.receiveShadow = true;
  grp.add(arenaTop);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(6.48, 0.16, 10, 48),
    new THREE.MeshToonMaterial({ color: isBoss ? 0xEF4444 : (RIM_COLORS[theme] || 0xF59E0B) })
  );
  rim.rotation.x = Math.PI / 2;
  rim.scale.set(0.92, 1.06, 1);
  rim.position.set(0, 0.02, 0.15);
  grp.add(rim);

  const islandBase = new THREE.Mesh(
    new THREE.CylinderGeometry(6.4, 4.1, 1.85, 16),
    new THREE.MeshToonMaterial({ color: BASE_COLORS[theme] || 0x94A3B8 })
  );
  islandBase.scale.set(0.92, 1, 1.06);
  islandBase.position.set(0, -1.2, 0.15);
  grp.add(islandBase);

  if (theme === 'olympus' || theme === 'scroll' || theme === 'colosseum') {
    grp.add(buildCloudSea(THREE, isBoss, animList));
  }

  buildArenaThemeDecor(THREE, grp, theme, isBoss, animList);

  grp.add(buildFloatingParticles(THREE, theme, isBoss, animList));

  return {
    group: grp,
    update(elapsed, dt) {
      for (const fn of animList) fn(elapsed, dt);
    },
    dispose() {
      disposeObject3D(grp);
    }
  };
}

export function buildBoardGrid(THREE) {
  const group = new THREE.Group();
  const tileMeshes = [];
  const tileGeo = new THREE.PlaneGeometry(1.02, 1.02);
  const borderGeo = new THREE.EdgesGeometry(new THREE.PlaneGeometry(1.02, 1.02));

  BOARD_SLOTS.forEach((slot) => {
    const fillMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.26,
      side: THREE.DoubleSide
    });
    const tile = new THREE.Mesh(tileGeo, fillMat);
    tile.rotation.x = -Math.PI / 2;
    tile.position.set(slot.x, 0.025, slot.z);

    const borderMat = new THREE.LineBasicMaterial({
      color: 0xd97706,
      transparent: true,
      opacity: 0.72
    });
    const border = new THREE.LineSegments(borderGeo, borderMat);
    tile.add(border);

    tile.userData = { slotIdx: slot.idx, fillMat, borderMat };
    group.add(tile);
    tileMeshes.push(tile);
  });

  return { group, tileMeshes };
}
