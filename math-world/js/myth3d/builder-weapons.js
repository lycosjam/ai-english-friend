/* =========================================================
   js/myth3d/builder-weapons.js · 47종 3D 무기 빌더 디스패처
   - 세트 무기 27종(weapons-set.js) + 푸드 무기 20종(weapons-food.js) 조합
   ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { mat, applyGroupOutlines } from './cel-materials.js?v=20261230a';
import { buildSetWeaponParts3D } from './weapons-set.js?v=20261230a';
import { buildFoodWeaponParts3D } from './weapons-food.js?v=20261230a';

export function buildWeapon3D(weaponId) {
  const g = new THREE.Group();
  g.name = 'CustomWeapon3D';
  if (!weaponId) return g;

  const sharedMats = {
    woodM: mat(0xB45309),
    darkWood: mat(0x78350F),
    goldM: mat(0xFACC15, { emissive: 0xB45309, emissiveIntensity: 0.08 }),
    bronzeM: mat(0xD97706),
    silverM: mat(0xE2E8F0),
    whiteM: mat(0xFFFFFF),
    blackM: mat(0x1E293B),
    cyanGlow: mat(0x38BDF8, { emissive: 0x38BDF8, emissiveIntensity: 0.72 }),
    fireGlow: mat(0xF97316, { emissive: 0xF97316, emissiveIntensity: 0.65 })
  };

  if (weaponId.startsWith('weapon_food_')) {
    buildFoodWeaponParts3D(g, weaponId, sharedMats);
  } else {
    buildSetWeaponParts3D(g, weaponId, sharedMats);
  }

  applyGroupOutlines(g, 1.042, 0.10);
  return g;
}
