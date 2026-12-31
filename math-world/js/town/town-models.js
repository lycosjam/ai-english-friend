/* =========================================================
 * js/town/town-models.js · 3D 직업 마을 구조물 11종 빌더 퍼사드
 * - town-models-buildings.js (4종) + town-models-decor.js (7종) 통합
 * - 배치 고스트 프리뷰 모드(valid / invalid / normal) & 안전한 dispose 제공
 * ========================================================= */
import { disposeObject3D } from '../world/three-utils.js?v=20261207l';
import { getTownItem } from './town-data.js?v=20261231a';
import {
  buildHospitalMesh,
  buildAmbulanceMesh,
  buildKindergartenBusMesh,
  buildFountainMesh
} from './town-models-buildings.js?v=20261231a';
import {
  buildRoadStraightMesh,
  buildRoadCurveMesh,
  buildRoundTreeMesh,
  buildFlowerBedMesh,
  buildStreetLampMesh,
  buildParkBenchMesh,
  buildTrafficLightMesh
} from './town-models-decor.js?v=20261231a';

const BUILDERS = {
  hospital: buildHospitalMesh,
  ambulance: buildAmbulanceMesh,
  kindergarten_bus: buildKindergartenBusMesh,
  fountain: buildFountainMesh,
  road_straight: buildRoadStraightMesh,
  road_curve: buildRoadCurveMesh,
  round_tree: buildRoundTreeMesh,
  flower_bed: buildFlowerBedMesh,
  street_lamp: buildStreetLampMesh,
  park_bench: buildParkBenchMesh,
  traffic_light: buildTrafficLightMesh
};

export function buildTownItemMesh(itemId, opts = {}) {
  const def = getTownItem(itemId);
  const builder = def && BUILDERS[def.id];
  if (!builder) return null;

  const built = builder();
  const root = built.group;
  root.userData.townItemId = def.id;
  if (opts.uid) root.userData.townUid = opts.uid;

  const matOriginals = new Map();
  root.traverse((obj) => {
    if (!obj.isMesh || !obj.material) return;
    obj.userData.townItemId = def.id;
    if (opts.uid) obj.userData.townUid = opts.uid;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    mats.forEach((m) => {
      if (!m || matOriginals.has(m)) return;
      matOriginals.set(m, {
        transparent: !!m.transparent,
        opacity: m.opacity != null ? m.opacity : 1,
        emissiveHex: m.emissive ? m.emissive.getHex() : 0x000000,
        emissiveIntensity: m.emissiveIntensity || 0
      });
    });
  });

  function setPreviewMode(mode) {
    matOriginals.forEach((orig, mat) => {
      if (mode === 'valid') {
        mat.transparent = true;
        mat.opacity = 0.78;
        if (mat.emissive) {
          mat.emissive.setHex(0x22C55E);
          mat.emissiveIntensity = 0.38;
        }
      } else if (mode === 'invalid') {
        mat.transparent = true;
        mat.opacity = 0.65;
        if (mat.emissive) {
          mat.emissive.setHex(0xEF4444);
          mat.emissiveIntensity = 0.52;
        }
      } else {
        mat.transparent = orig.transparent;
        mat.opacity = orig.opacity;
        if (mat.emissive) {
          mat.emissive.setHex(orig.emissiveHex);
          mat.emissiveIntensity = orig.emissiveIntensity;
        }
      }
      mat.needsUpdate = true;
    });
  }

  return {
    itemDef: def,
    group: root,
    update: built.update,
    setPreviewMode,
    dispose() {
      disposeObject3D(root);
    }
  };
}
