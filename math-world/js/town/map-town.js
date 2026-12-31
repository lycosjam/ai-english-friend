/* =========================================================
 * js/town/map-town.js · 3D 직업 마을 부지 빌더 & 탐험/건설 컨트롤러
 * - 포켓몬 놀이터와 동일한 3층 쌍둥이 섬 + 중앙 20×20 1m 격자 부지
 * - 병원 빛나는 입구 발판 트리거 존(jobType: 'clinic') → [🏥 병원 들어가기]
 * ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { toonMat, disposeObject3D } from '../world/three-utils.js?v=20261207l';
import {
  getTownItem,
  normalizeRotSteps,
  getRotatedFootprint,
  gridToWorldCenter,
  localToWorldPoint
} from './town-data.js?v=20261231c';
import { loadTownData } from './town-store.js?v=20261231c';
import { buildTownItemMesh } from './town-models.js?v=20261231c';
import { createTownDraftController } from './town-draft.js?v=20261231c';
import {
  buildTownGridOverlay,
  buildTownExitPortal,
  buildTownPerimeterDecor
} from './town-structures.js?v=20261231c';

export function buildTownGroup() {
  const grp = new THREE.Group();
  grp.name = 'TownWorld';

  const interactables = [];
  const animated = [];
  const platforms = [];
  const colliders = [];

  // 1) 포켓몬 놀이터와 동일한 3층 쌍둥이 섬 (바다 150 · 모래 27.5 · 잔디 25 · 중앙 부지 20×20)
  const ocean = new THREE.Mesh(
    new THREE.PlaneGeometry(150, 150),
    toonMat(0x38BDF8, { rough: 0.35, metal: 0.1 })
  );
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.y = -0.55;
  grp.add(ocean);

  const sandBase = new THREE.Mesh(new THREE.BoxGeometry(27.5, 1.1, 27.5), toonMat(0xFDE68A));
  sandBase.position.y = -0.62;
  sandBase.receiveShadow = true;
  grp.add(sandBase);

  const grassTop = new THREE.Mesh(new THREE.BoxGeometry(25, 0.5, 25), toonMat(0x4ADE80));
  grassTop.position.y = -0.25;
  grassTop.receiveShadow = true;
  grp.add(grassTop);

  const townLot = new THREE.Mesh(
    new THREE.BoxGeometry(20.1, 0.04, 20.1),
    toonMat(0x86EFAC, { rough: 0.8 })
  );
  townLot.position.y = 0.002;
  townLot.receiveShadow = true;
  grp.add(townLot);

  // 2) 외곽 나무·환영 간판·남쪽 귀환 포털
  buildTownPerimeterDecor(grp);
  const exitPortal = buildTownExitPortal();
  grp.add(exitPortal.group);

  animated.push((t) => {
    exitPortal.pad.scale.setScalar(1 + Math.sin(t * 3.4) * 0.06);
  });

  const EXIT_INTERACTABLE = {
    id: 'town-exit',
    type: 'exit_town',
    x: 0,
    z: 9.4,
    radius: 2.1,
    actionIco: '🏝️',
    actionLabel: '메인 월드로 돌아가기',
    guide: '🏝️ 메인 섬으로 돌아갈 수 있어요!',
    mesh: exitPortal.group
  };

  // 3) 20×20 격자 오버레이 + 설치 컨테이너 + 드래프트 컨테이너
  const gridOverlay = buildTownGridOverlay();
  grp.add(gridOverlay);

  const placedContainer = new THREE.Group();
  placedContainer.name = 'TownPlacedItems';
  grp.add(placedContainer);

  const draftContainer = new THREE.Group();
  draftContainer.name = 'TownDraftPreview';
  grp.add(draftContainer);

  const placedMap = new Map();
  let draft = null;

  function setGridVisible(flag) {
    gridOverlay.visible = !!flag;
  }

  function rebuildDerivedPhysics() {
    colliders.length = 0;
    interactables.length = 0;
    interactables.push(EXIT_INTERACTABLE);

    placedMap.forEach((rt) => {
      if (draft && draft.isMovingUid(rt.uid)) return;
      const def = rt.itemDef;
      const halfW = rt.fw * 0.5;
      const halfD = rt.fd * 0.5;

      if (!def.walkable && def.colliderHeight > 0) {
        const inset = 0.16;
        colliders.push({
          uid: rt.uid,
          minX: rt.wx - Math.max(0.25, halfW - inset),
          maxX: rt.wx + Math.max(0.25, halfW - inset),
          minZ: rt.wz - Math.max(0.25, halfD - inset),
          maxZ: rt.wz + Math.max(0.25, halfD - inset),
          topY: def.colliderHeight
        });
      }

      // 병원(jobType: 'clinic') 앞 빛나는 입구 발판 트리거 존 등록
      if (def.jobType === 'clinic') {
        const ep = localToWorldPoint(def.entranceLocalPos || [0, 0, 2.05], rt.wx, rt.wz, rt.rot);
        interactables.push({
          id: 'town-clinic-' + rt.uid,
          type: 'town_clinic',
          uid: rt.uid,
          jobType: 'clinic',
          x: ep.x,
          z: ep.z,
          radius: def.entranceRadius || 1.75,
          actionIco: '🏥',
          actionLabel: '병원 들어가기',
          guide: '🏥 병원 입구 발판에 섰어요! [🏥 병원 들어가기]를 눌러 보세요!',
          mesh: rt.built.group
        });
      } else if (def.jobType === 'police') {
        const ep = localToWorldPoint(def.entranceLocalPos || [0, 0, 2.05], rt.wx, rt.wz, rt.rot);
        interactables.push({
          id: 'town-police-' + rt.uid,
          type: 'town_police',
          uid: rt.uid,
          jobType: 'police',
          x: ep.x,
          z: ep.z,
          radius: def.entranceRadius || 1.85,
          actionIco: '🚓',
          actionLabel: '경찰서 들어가기',
          guide: '🚓 경찰서 입구 발판에 섰어요! [🚓 경찰서 들어가기]를 눌러 보세요!',
          mesh: rt.built.group
        });
      }
    });
  }

  function createRuntimeForEntry(entry) {
    const def = getTownItem(entry.itemId);
    if (!def) return null;
    const built = buildTownItemMesh(def.id, { uid: entry.uid });
    if (!built) return null;

    const rot = normalizeRotSteps(entry.rot);
    const fp = getRotatedFootprint(def, rot);
    const { wx, wz } = gridToWorldCenter(entry.gx, entry.gz, fp.w, fp.d);
    built.group.position.set(wx, 0, wz);
    built.group.rotation.y = rot * (Math.PI / 2);

    return {
      uid: entry.uid,
      itemId: def.id,
      itemDef: def,
      entry: Object.assign({}, entry),
      built,
      wx,
      wz,
      fw: fp.w,
      fd: fp.d,
      rot
    };
  }

  function syncFromStore(pid = null) {
    const data = loadTownData(pid);
    const nextIds = new Set();

    for (const entry of data.placed) {
      nextIds.add(entry.uid);
      const existing = placedMap.get(entry.uid);
      if (existing && existing.itemId === entry.itemId) {
        const changed =
          existing.entry.gx !== entry.gx ||
          existing.entry.gz !== entry.gz ||
          existing.entry.rot !== entry.rot;
        if (changed) {
          const rot = normalizeRotSteps(entry.rot);
          const fp = getRotatedFootprint(existing.itemDef, rot);
          const { wx, wz } = gridToWorldCenter(entry.gx, entry.gz, fp.w, fp.d);
          existing.entry = Object.assign({}, entry);
          existing.wx = wx;
          existing.wz = wz;
          existing.fw = fp.w;
          existing.fd = fp.d;
          existing.rot = rot;
          existing.built.group.position.set(wx, 0, wz);
          existing.built.group.rotation.y = rot * (Math.PI / 2);
        }
        existing.built.group.visible = !(draft && draft.isMovingUid(entry.uid));
      } else {
        if (existing) {
          placedContainer.remove(existing.built.group);
          existing.built.dispose();
          placedMap.delete(entry.uid);
        }
        const rt = createRuntimeForEntry(entry);
        if (rt) {
          placedContainer.add(rt.built.group);
          placedMap.set(entry.uid, rt);
        }
      }
    }

    Array.from(placedMap.keys()).forEach((uid) => {
      if (!nextIds.has(uid)) {
        const old = placedMap.get(uid);
        if (old) {
          placedContainer.remove(old.built.group);
          old.built.dispose();
        }
        placedMap.delete(uid);
      }
    });

    rebuildDerivedPhysics();
    return Array.from(placedMap.values());
  }

  draft = createTownDraftController({
    placedMap,
    draftContainer,
    setGridVisible,
    rebuildDerivedPhysics,
    syncFromStore
  });

  animated.push((t, dt) => {
    placedMap.forEach((rt) => {
      if (rt.built && rt.built.group.visible && typeof rt.built.update === 'function') {
        rt.built.update(t, dt || 0.016);
      }
    });
    draft.updatePadPulse(t);
    if (window.WorldApp && window.WorldApp.townPolice && window.WorldApp.townPolice.tickZone) {
      window.WorldApp.townPolice.tickZone('town', t, dt || 0.016);
    }
  });

  function getPlacedRaycastTargets() {
    const list = [];
    placedMap.forEach((rt) => {
      if (rt.built && rt.built.group.visible) list.push(rt.built.group);
    });
    return list;
  }

  function dispose() {
    draft.cancelDraft();
    placedMap.forEach((rt) => {
      placedContainer.remove(rt.built.group);
      rt.built.dispose();
    });
    placedMap.clear();
    disposeObject3D(grp);
  }

  syncFromStore();

  return {
    group: grp,
    interactables,
    animated,
    platforms,
    colliders,
    bounds: 11.4,
    spawnPos: { x: 0, y: 0, z: 7.2 },
    syncFromStore,
    setGridVisible,
    isDraftActive: draft.isDraftActive,
    getDraftState: draft.getDraftSummary,
    beginPlaceDraft: draft.beginPlaceDraft,
    beginMoveDraft: draft.beginMoveDraft,
    updateDraftFromWorldPoint: draft.updateDraftFromWorldPoint,
    rotateDraft: draft.rotateDraft,
    confirmDraft: draft.confirmDraft,
    cancelDraft: draft.cancelDraft,
    storeDraftToBag: draft.storeDraftToBag,
    raycastGround: draft.raycastGround,
    getPlacedRaycastTargets,
    getItemRuntime: (uid) => placedMap.get(uid) || null,
    dispose
  };
}
