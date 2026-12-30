/* =========================================================
   js/world/pokemon-3d-catalog.js · 허브 섬 다마고치 3D 포켓몬 카탈로그 퍼사드 (11계열 27종)
   - 하위 코어/빌더/애니메이션 모듈(pets/pokemon-3d-*.js) 및 확장 A/B(pets/pokemon-3d-ext-a/b.js) 통합
   - 공개 API: CURATED_EGG_POOL, POKEMON_3D_IDS, hasPokemon3D, buildPokemon3D, animatePokemon3D, disposePokemon3D
   ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import {
  CATALOG_HELPERS,
  recordBasePose,
  disposePokemon3D
} from './pets/pokemon-3d-core.js?v=20261230a';
import { ELECTRIC_WATER_BUILDERS } from './pets/pokemon-3d-gen-electric-water.js?v=20261230a';
import { FIRE_BUILDERS } from './pets/pokemon-3d-gen-fire.js?v=20261230a';
import { FIGHT_ETC_BUILDERS } from './pets/pokemon-3d-gen-fight-etc.js?v=20261230a';
import { animatePokemon3D } from './pets/pokemon-3d-animate.js?v=20261230a';
import { createPokemon3DExtA } from './pets/pokemon-3d-ext-a.js?v=20261225h';
import { createPokemon3DExtB } from './pets/pokemon-3d-ext-b.js?v=20261225h';

export const CURATED_EGG_POOL = [656, 4, 447, 813, 132, 1, 7, 92, 133, 446];
export const POKEMON_3D_IDS = new Set([
  25, 26,
  656, 657, 658,
  4, 5, 6,
  447, 448,
  813, 814, 815,
  132,
  1, 2, 3,
  7, 8, 9,
  92, 93, 94,
  133, 134,
  446, 143
]);

const BUILDERS = {
  ...ELECTRIC_WATER_BUILDERS,
  ...FIRE_BUILDERS,
  ...FIGHT_ETC_BUILDERS,
  ...createPokemon3DExtA(THREE, CATALOG_HELPERS),
  ...createPokemon3DExtB(THREE, CATALOG_HELPERS)
};

export function hasPokemon3D(id) {
  return POKEMON_3D_IDS.has(Number(id));
}

export function buildPokemon3D(id) {
  const numId = Number(id);
  const fn = BUILDERS[numId];
  if (typeof fn !== 'function') return null;
  const built = fn();
  recordBasePose(built.animParts.body);
  return built;
}

export { animatePokemon3D, disposePokemon3D };
