/* =========================================================
 * js/world/map-playground.js · 포켓몬 야외 놀이터 3D 맵 빌더 & 설치/상호작용 컨트롤러 (ESM 퍼사드)
 * - 완전 독립 모듈 (myhome/* 의존성 없음)
 * - map-hub.js와 동일한 3층 쌍둥이 섬 (바다 150×150 · 모래 27.5×27.5 · 잔디 25×25 · bounds 11.4)
 * - 중앙 20×20 1m 격자 배치 · 기구 9종 실시간 렌더링 · 임시 배치/바닥 드래그/회전/완료 UX
 * - 영웅 & 포켓몬 공용 기구 슬롯 예약 및 실시간 기구 애니메이션 연동
 * ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { toonMat, disposeObject3D } from './three-utils.js?v=20261207l';
import {
  getPlaygroundItem,
  normalizeRotSteps,
  getRotatedFootprint,
  gridToWorldCenter,
  getItemWorldMeta,
  buildPlaygroundItemMesh
} from './playground-catalog.js?v=20261230a';
import { loadPlaygroundData } from './playground-store.js?v=20261230a';
import {
  buildGridOverlay,
  buildExitPortal,
  buildPokemonHouse,
  buildPerimeterDecor,
  buildArenaEntrance
} from './playground/map-structures.js?v=20261230a';
import { createPlaygroundSlotManager } from './playground/map-slots.js?v=20261230a';
import { createPlaygroundDraftController } from './playground/map-draft.js?v=20261230a';

export function buildPlaygroundGroup() {
  const grp = new THREE.Group();
  grp.name = 'PlaygroundWorld';

  const interactables = [];
  const animated = [];
  const platforms = [];
  const colliders = [];

  // 1) map-hub.js와 동일한 3층 쌍둥이 섬 (바다 150×150 · 모래 27.5×27.5 · 잔디 25×25)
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

  // 중앙 20×20 잔디 톤 살짝 밝은 밭/잔디광장 마감 (경계 인지 보조)
  const playLawn = new THREE.Mesh(
    new THREE.BoxGeometry(20.1, 0.04, 20.1),
    toonMat(0x5EE892, { rough: 0.78 })
  );
  playLawn.position.y = 0.002;
  playLawn.receiveShadow = true;
  grp.add(playLawn);

  // 2) 외곽 공원 소품 + 남쪽 귀환 포털 + 북서쪽 포켓몬 집 + 북쪽 챌린지 경기장 아치
  buildPerimeterDecor(grp);
  const exitPortal = buildExitPortal();
  grp.add(exitPortal.group);

  const arenaEntrance = buildArenaEntrance();
  grp.add(arenaEntrance.group);

  const pokemonHouse = buildPokemonHouse();
  grp.add(pokemonHouse.group);
  const houseActiveActors = new Map(); // actorId -> slotIndex

  animated.push((t) => {
    exitPortal.pad.scale.setScalar(1 + Math.sin(t * 3.4) * 0.06);
    arenaEntrance.update(t);
    pokemonHouse.update(t);
  });

  const EXIT_INTERACTABLE = {
    id: 'playground-exit',
    type: 'exit_playground',
    x: 0,
    z: 9.4,
    radius: 2.1,
    actionIco: '🏝️',
    actionLabel: '메인 월드로 돌아가기',
    guide: '🏝️ 메인 월드(올림포스 허브 섬)로 돌아갈 수 있어!',
    mesh: exitPortal.group
  };

  const ARENA_GATE_INTERACTABLE = {
    id: 'playground-arena-gate',
    type: 'playground_arena_gate',
    x: 0,
    z: -9.5,
    radius: 2.4,
    actionIco: '🏆',
    actionLabel: '챌린지 경기장 (30캐시)',
    guide: '🏆 포켓몬 챌린지 경기장! 눈썰매 & 레이싱에 도전해 보자! (30캐시)',
    mesh: arenaEntrance.group
  };

  const HOUSE_INTERACTABLE = {
    id: 'playground-house',
    type: 'playground_house',
    x: pokemonHouse.meta.doorPos.x,
    z: pokemonHouse.meta.doorPos.z,
    radius: 2.35,
    actionIco: '🏠',
    actionLabel: '포켓몬 집에서 쉬기',
    guide: '🏠 포켓몬 집이야! 포켓몬 친구들이 쉬었다가 놀러 나오는 곳이야!',
    mesh: pokemonHouse.group
  };

  // 3) 20×20 격자 오버레이
  const gridOverlay = buildGridOverlay();
  grp.add(gridOverlay);

  // 4) 설치 기구 컨테이너 & 드래프트 고스트 컨테이너
  const placedContainer = new THREE.Group();
  placedContainer.name = 'PlaygroundPlacedItems';
  grp.add(placedContainer);

  const draftContainer = new THREE.Group();
  draftContainer.name = 'PlaygroundDraftPreview';
  grp.add(draftContainer);

  // 런타임 맵: uid -> runtime
  const placedMap = new Map();

  function setGridVisible(flag) {
    gridOverlay.visible = !!flag;
  }

  let draft = null;

  function rebuildDerivedPhysics() {
    colliders.length = 0;
    platforms.length = 0;
    interactables.length = 0;

    for (const hc of pokemonHouse.meta.colliders) {
      colliders.push(hc);
    }
    interactables.push(EXIT_INTERACTABLE, ARENA_GATE_INTERACTABLE, HOUSE_INTERACTABLE);

    placedMap.forEach((rt) => {
      if (draft && draft.isMovingUid(rt.uid)) {
        return;
      }
      const def = rt.itemDef;
      const halfW = rt.fw * 0.5;
      const halfD = rt.fd * 0.5;

      // 비-보행 기구 충돌 박스 (가장자리 0.16m 여유로 이동 걸림 완화)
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

      // 트램펄린은 점프로 직접 올라설 수도 있게 플랫폼 등록
      if (def.id === 'trampoline') {
        platforms.push({
          uid: rt.uid,
          minX: rt.wx - 0.72,
          maxX: rt.wx + 0.72,
          minZ: rt.wz - 0.72,
          maxZ: rt.wz + 0.72,
          topY: def.interaction ? def.interaction.surfaceY : 0.44
        });
      }

      const inter = def.interaction || {};
      interactables.push({
        id: 'pg-item-' + rt.uid,
        type: 'playground_item',
        uid: rt.uid,
        itemId: def.id,
        interactionType: inter.type || 'play',
        x: rt.wx,
        z: rt.wz,
        radius: inter.radius || 2.1,
        actionIco: inter.ico || def.icon,
        actionLabel: inter.label || (def.name + ' 놀기!'),
        guide: inter.guide || (def.icon + ' ' + def.name + '에서 놀아 보자!'),
        mesh: rt.built.group
      });
    });
  }

  function createRuntimeForEntry(entry) {
    const def = getPlaygroundItem(entry.itemId);
    if (!def) return null;
    const built = buildPlaygroundItemMesh(def.id, { uid: entry.uid });
    if (!built) return null;

    const rot = normalizeRotSteps(entry.rot);
    const fp = getRotatedFootprint(def, rot);
    const { wx, wz } = gridToWorldCenter(entry.gx, entry.gz, fp.w, fp.d);
    built.group.position.set(wx, 0, wz);
    built.group.rotation.y = rot * (Math.PI / 2);

    const meta = getItemWorldMeta(def, entry);
    return {
      uid: entry.uid,
      itemId: def.id,
      itemDef: def,
      entry: Object.assign({}, entry),
      built,
      meta,
      wx,
      wz,
      fw: fp.w,
      fd: fp.d,
      rot,
      activeActors: new Map()
    };
  }

  function syncFromStore(pid = null) {
    const data = loadPlaygroundData(pid);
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
          existing.meta = getItemWorldMeta(existing.itemDef, entry);
          existing.built.group.position.set(wx, 0, wz);
          existing.built.group.rotation.y = rot * (Math.PI / 2);
        }
        existing.built.group.visible = !(draft && draft.isMovingUid(entry.uid));
      } else {
        if (existing) {
          existing.activeActors.clear();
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

    // 삭제된 기구 정리
    Array.from(placedMap.keys()).forEach((uid) => {
      if (!nextIds.has(uid)) {
        const old = placedMap.get(uid);
        if (old) {
          old.activeActors.clear();
          placedContainer.remove(old.built.group);
          old.built.dispose();
        }
        placedMap.delete(uid);
      }
    });

    rebuildDerivedPhysics();
    return Array.from(placedMap.values());
  }

  const slotManager = createPlaygroundSlotManager({
    placedMap,
    pokemonHouse,
    houseActiveActors
  });

  draft = createPlaygroundDraftController({
    placedMap,
    draftContainer,
    setGridVisible,
    rebuildDerivedPhysics,
    syncFromStore
  });

  // 기구 애니메이션 프레임 업데이트 (전 슬롯 기반 좌석 상태 전달)
  animated.push((t, dt) => {
    placedMap.forEach((rt) => {
      if (!rt.built || !rt.built.group.visible || typeof rt.built.update !== 'function') return;
      const count = rt.activeActors.size;
      let seatStates = null;
      const totalSlots = (rt.meta && rt.meta.slots && rt.meta.slots.length) || 0;
      if (totalSlots > 0) {
        seatStates = new Array(totalSlots).fill(false);
        rt.activeActors.forEach((info) => {
          if (info && typeof info.seatIndex === 'number' && info.seatIndex >= 0 && info.seatIndex < totalSlots) {
            seatStates[info.seatIndex] = true;
          }
        });
      }
      rt.built.update(t, dt || 0.016, count, seatStates);
    });
    draft.updatePadPulse(t);
  });

  function getPlacedRaycastTargets() {
    const list = [];
    placedMap.forEach((rt) => {
      if (rt.built && rt.built.group.visible) {
        list.push(rt.built.group);
      }
    });
    return list;
  }

  function getItemRuntime(uid) {
    return placedMap.get(uid) || null;
  }

  function getAllItemRuntimes() {
    return Array.from(placedMap.values());
  }

  function dispose() {
    draft.cancelDraft();
    houseActiveActors.clear();
    placedMap.forEach((rt) => {
      rt.activeActors.clear();
      placedContainer.remove(rt.built.group);
      rt.built.dispose();
    });
    placedMap.clear();
    disposeObject3D(grp);
  }

  // 초기 스토어 동기화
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
    updateDraftFromScreenPoint: draft.updateDraftFromScreenPoint,
    rotateDraft: draft.rotateDraft,
    confirmDraft: draft.confirmDraft,
    cancelDraft: draft.cancelDraft,
    storeDraftToBag: draft.storeDraftToBag,
    raycastGround: draft.raycastGround,
    getPlacedRaycastTargets,
    getArenaGateRaycastTargets: () => [arenaEntrance.group],
    getItemRuntime,
    getAllItemRuntimes,
    houseMeta: pokemonHouse.meta,
    claimHouseRestSlot: slotManager.claimHouseRestSlot,
    releaseHouseRestSlot: slotManager.releaseHouseRestSlot,
    claimItemSlot: slotManager.claimItemSlot,
    releaseItemSlot: slotManager.releaseItemSlot,
    releaseActorFromAll: slotManager.releaseActorFromAll,
    getAvailablePlayTargets: slotManager.getAvailablePlayTargets,
    dispose
  };
}
