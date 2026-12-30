/* =========================================================
 * js/world/playground/map-draft.js · 놀이터 바닥 레이캐스트 & 임시 배치/이동 드래프트 컨트롤러
 * - 고스트 프리뷰 생성/업데이트/회전/확정/가방 회수 및 disposeObject3D 리소스 해제
 * ========================================================= */
import * as THREE from '../../../vendor/three.module.js';
import { disposeObject3D } from '../three-utils.js?v=20261207l';
import {
  PLAYGROUND_GRID_HALF,
  getPlaygroundItem,
  buildPlaygroundItemMesh
} from '../playground-catalog.js?v=20261230a';
import {
  canPlaceAt,
  findNearestValidGrid,
  snapWorldToGrid,
  placePlaygroundItem,
  movePlacedItem,
  removePlacedItem
} from '../playground-store.js?v=20261230a';

const GROUND_PLANE = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const _tmpRaycaster = new THREE.Raycaster();
const _tmpNdc = new THREE.Vector2();
const _tmpHit = new THREE.Vector3();

export function raycastGround(clientX, clientY, domElement, camera) {
  if (!domElement || !camera) return null;
  const rect = domElement.getBoundingClientRect();
  if (!rect.width || !rect.height) return null;
  _tmpNdc.set(
    ((clientX - rect.left) / rect.width) * 2 - 1,
    -((clientY - rect.top) / rect.height) * 2 + 1
  );
  _tmpRaycaster.setFromCamera(_tmpNdc, camera);
  const hit = _tmpRaycaster.ray.intersectPlane(GROUND_PLANE, _tmpHit);
  return hit ? { x: hit.x, z: hit.z } : null;
}

export function raycastScreenCenterGround(camera) {
  if (!camera) return null;
  _tmpNdc.set(0, 0);
  _tmpRaycaster.setFromCamera(_tmpNdc, camera);
  const hit = _tmpRaycaster.ray.intersectPlane(GROUND_PLANE, _tmpHit);
  if (!hit) return null;
  const lim = PLAYGROUND_GRID_HALF;
  return {
    x: Math.max(-lim, Math.min(lim, hit.x)),
    z: Math.max(-lim, Math.min(lim, hit.z))
  };
}

export function createPlaygroundDraftController({
  placedMap,
  draftContainer,
  setGridVisible,
  rebuildDerivedPhysics,
  syncFromStore
}) {
  // 현재 임시 배치(신규/이동) 드래프트 상태
  let draftState = null;

  function disposeDraftVisuals() {
    if (!draftState) return;
    if (draftState.built) {
      draftContainer.remove(draftState.built.group);
      draftState.built.dispose();
    }
    if (draftState.padMesh) {
      draftContainer.remove(draftState.padMesh);
      disposeObject3D(draftState.padMesh);
    }
  }

  function updateDraftVisuals() {
    if (!draftState) return;
    const check = canPlaceAt(
      draftState.itemId,
      draftState.gx,
      draftState.gz,
      draftState.rot,
      draftState.mode === 'move' ? draftState.uid : null
    );
    draftState.valid = !!check.ok;
    draftState.reason = check.reason || '';
    draftState.wx = check.wx;
    draftState.wz = check.wz;
    draftState.fw = check.fw;
    draftState.fd = check.fd;

    if (draftState.built) {
      draftState.built.group.position.set(check.wx, 0.02, check.wz);
      draftState.built.group.rotation.y = draftState.rot * (Math.PI / 2);
      draftState.built.setPreviewMode(draftState.valid ? 'valid' : 'invalid');
    }

    if (draftState.padMesh) {
      draftContainer.remove(draftState.padMesh);
      disposeObject3D(draftState.padMesh);
      draftState.padMesh = null;
    }
    const padColor = draftState.valid ? 0x22C55E : 0xEF4444;
    const padMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(check.fw - 0.06, check.fd - 0.06),
      new THREE.MeshBasicMaterial({
        color: padColor,
        transparent: true,
        opacity: 0.38,
        side: THREE.DoubleSide
      })
    );
    padMesh.rotation.x = -Math.PI / 2;
    padMesh.position.set(check.wx, 0.045, check.wz);
    draftContainer.add(padMesh);
    draftState.padMesh = padMesh;
  }

  function getDraftSummary() {
    if (!draftState) return null;
    return {
      mode: draftState.mode,
      uid: draftState.uid || null,
      itemId: draftState.itemId,
      gx: draftState.gx,
      gz: draftState.gz,
      rot: draftState.rot,
      fw: draftState.fw,
      fd: draftState.fd,
      wx: draftState.wx,
      wz: draftState.wz,
      valid: draftState.valid,
      reason: draftState.reason
    };
  }

  function cancelDraft() {
    if (!draftState) {
      setGridVisible(false);
      return false;
    }
    const prevMoveUid = draftState.mode === 'move' ? draftState.uid : null;
    disposeDraftVisuals();
    draftState = null;
    if (prevMoveUid) {
      const rt = placedMap.get(prevMoveUid);
      if (rt) rt.built.group.visible = true;
    }
    setGridVisible(false);
    rebuildDerivedPhysics();
    return true;
  }

  function beginPlaceDraft(itemId, camera = null, fallbackWorldPos = null) {
    const def = getPlaygroundItem(itemId);
    if (!def) return null;
    cancelDraft();

    const focus = raycastScreenCenterGround(camera)
      || (fallbackWorldPos ? { x: fallbackWorldPos.x || 0, z: fallbackWorldPos.z || 0 } : { x: 0, z: 0 });

    const nearest = findNearestValidGrid(def.id, focus.x, focus.z, 0, null);
    const snapped = nearest || snapWorldToGrid(def.id, focus.x, focus.z, 0);
    const built = buildPlaygroundItemMesh(def.id);
    if (!built) return null;

    draftContainer.add(built.group);
    draftState = {
      mode: 'new',
      uid: null,
      itemId: def.id,
      gx: snapped.gx,
      gz: snapped.gz,
      rot: nearest ? nearest.rot : 0,
      fw: snapped.fw,
      fd: snapped.fd,
      wx: snapped.wx,
      wz: snapped.wz,
      valid: false,
      reason: '',
      built,
      padMesh: null
    };

    setGridVisible(true);
    updateDraftVisuals();
    return getDraftSummary();
  }

  function beginMoveDraft(uid) {
    const rt = placedMap.get(uid);
    if (!rt) return null;
    cancelDraft();

    rt.built.group.visible = false;
    rt.activeActors.clear();

    const built = buildPlaygroundItemMesh(rt.itemId, { uid });
    if (!built) {
      rt.built.group.visible = true;
      return null;
    }

    draftContainer.add(built.group);
    draftState = {
      mode: 'move',
      uid,
      itemId: rt.itemId,
      gx: rt.entry.gx,
      gz: rt.entry.gz,
      rot: rt.rot,
      fw: rt.fw,
      fd: rt.fd,
      wx: rt.wx,
      wz: rt.wz,
      valid: true,
      reason: 'ok',
      built,
      padMesh: null
    };

    setGridVisible(true);
    rebuildDerivedPhysics();
    updateDraftVisuals();
    return getDraftSummary();
  }

  function updateDraftFromWorldPoint(wx, wz) {
    if (!draftState) return null;
    const snapped = snapWorldToGrid(draftState.itemId, wx, wz, draftState.rot);
    if (snapped.gx !== draftState.gx || snapped.gz !== draftState.gz) {
      draftState.gx = snapped.gx;
      draftState.gz = snapped.gz;
      updateDraftVisuals();
    }
    return getDraftSummary();
  }

  function updateDraftFromScreenPoint(clientX, clientY, domElement, camera) {
    if (!draftState) return null;
    const pt = raycastGround(clientX, clientY, domElement, camera);
    if (!pt) return getDraftSummary();
    return updateDraftFromWorldPoint(pt.x, pt.z);
  }

  function rotateDraft() {
    if (!draftState) return null;
    const nextRot = (draftState.rot + 1) % 4;
    // 현재 중심 좌표 기준으로 회전 후 격자 경계 자동 스냅
    const snapped = snapWorldToGrid(draftState.itemId, draftState.wx, draftState.wz, nextRot);
    draftState.rot = nextRot;
    draftState.gx = snapped.gx;
    draftState.gz = snapped.gz;
    updateDraftVisuals();
    return getDraftSummary();
  }

  function confirmDraft() {
    if (!draftState) return { ok: false, reason: 'no_draft' };
    if (!draftState.valid) {
      return { ok: false, reason: draftState.reason || 'invalid_placement', draft: getDraftSummary() };
    }

    let res;
    if (draftState.mode === 'new') {
      res = placePlaygroundItem(draftState.itemId, draftState.gx, draftState.gz, draftState.rot);
    } else {
      res = movePlacedItem(draftState.uid, draftState.gx, draftState.gz, draftState.rot);
    }

    if (!res || !res.ok) {
      updateDraftVisuals();
      return Object.assign({ ok: false }, res);
    }

    disposeDraftVisuals();
    draftState = null;
    setGridVisible(false);
    syncFromStore();
    return res;
  }

  function storeDraftToBag() {
    if (!draftState || draftState.mode !== 'move' || !draftState.uid) {
      cancelDraft();
      return { ok: false, reason: 'not_placed_item' };
    }
    const uid = draftState.uid;
    disposeDraftVisuals();
    draftState = null;
    setGridVisible(false);
    const res = removePlacedItem(uid);
    syncFromStore();
    return res;
  }

  function isDraftActive() {
    return !!draftState;
  }

  function isMovingUid(uid) {
    return !!(draftState && draftState.mode === 'move' && draftState.uid === uid);
  }

  function updatePadPulse(t) {
    if (draftState && draftState.padMesh) {
      draftState.padMesh.material.opacity = 0.34 + Math.sin(t * 6.0) * 0.1;
    }
  }

  return {
    raycastGround,
    disposeDraftVisuals,
    getDraftSummary,
    isDraftActive,
    isMovingUid,
    updatePadPulse,
    beginPlaceDraft,
    beginMoveDraft,
    updateDraftFromWorldPoint,
    updateDraftFromScreenPoint,
    rotateDraft,
    confirmDraft,
    cancelDraft,
    storeDraftToBag
  };
}
