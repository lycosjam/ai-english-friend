/**
 * merge-rpg/js/scene3d/merge-3d-pointer.js
 * 3D 전장 Pointer Events 드래그·슬롯 레이캐스트·스냅·휴지통 호버 감지 및 취소/정리 전담 모듈
 */
import { BOARD_SIZE, BOARD_SLOTS } from '../data/merge-config.js?v=20261228b';
import { mergeSfx } from './merge-3d-fx.js?v=20261214a';

export function cancelStageDrag(stage) {
  if (!stage._drag) return;
  const { fromIdx, actor, dragging, pointerId } = stage._drag;
  if (stage.renderer && stage.renderer.domElement && typeof pointerId === 'number') {
    try { stage.renderer.domElement.releasePointerCapture(pointerId); } catch (_) {}
  }
  const sl = BOARD_SLOTS[fromIdx];
  if (sl && actor) actor.root.position.set(sl.x, 0, sl.z);
  stage._drag = null;
  if (dragging && stage.cb.onDragEnd) stage.cb.onDragEnd();
}

export function bindStage3DEvents(stage) {
  const THREE = stage.THREE;
  const raycaster = new THREE.Raycaster();
  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const dom = stage.renderer.domElement;
  dom.style.touchAction = 'none';

  const toNdc = (clientX, clientY) => {
    const rect = dom.getBoundingClientRect();
    return new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
  };

  const findClosestSlot = (pt, maxDist = 0.78) => {
    let best = -1;
    let bestD = maxDist;
    for (let i = 0; i < BOARD_SIZE; i++) {
      const sl = BOARD_SLOTS[i];
      const d = Math.hypot(pt.x - sl.x, pt.z - sl.z);
      if (d < bestD) { bestD = d; best = i; }
    }
    return best;
  };

  stage._onPointerDown = (e) => {
    if (stage._inBattle || !stage._stateRef) return;
    raycaster.setFromCamera(toNdc(e.clientX, e.clientY), stage.camera);

    const allyList = [...stage.allyActors.values()];
    const targets = [...allyList.map((a) => a.hitMesh), ...stage.tileMeshes];
    const hits = raycaster.intersectObjects(targets, false);
    let slotIdx = -1;
    if (hits.length > 0) {
      const ud = hits[0].object.userData;
      if (typeof ud.allySlotIdx === 'number' && ud.allySlotIdx >= 0) slotIdx = ud.allySlotIdx;
      else if (typeof ud.slotIdx === 'number' && ud.slotIdx >= 0) slotIdx = ud.slotIdx;
    } else {
      const pt = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(groundPlane, pt)) {
        slotIdx = findClosestSlot(pt, 0.72);
      }
    }
    if (slotIdx < 0) {
      if (stage.cb.onClearSelection) stage.cb.onClearSelection();
      return;
    }
    const unit = stage._stateRef.board[slotIdx];
    if (!unit) {
      if (stage.cb.onClearSelection) stage.cb.onClearSelection();
      return;
    }
    const actor = stage.allyActors.get(unit.uid);
    if (!actor) return;

    const sl = BOARD_SLOTS[slotIdx];
    try { dom.setPointerCapture(e.pointerId); } catch (_) {}
    stage._drag = {
      fromIdx: slotIdx,
      unit,
      actor,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      dragging: false,
      curX: sl.x,
      curZ: sl.z,
      hoverIdx: slotIdx,
      overTrash: false
    };
  };

  stage._onPointerMove = (e) => {
    if (!stage._drag || e.pointerId !== stage._drag.pointerId) return;
    if (stage._inBattle) { stage._cancelDrag(); return; }
    const d = stage._drag;
    const distPx = Math.hypot(e.clientX - d.startX, e.clientY - d.startY);
    if (!d.dragging && distPx > 8) {
      d.dragging = true;
      mergeSfx.pop();
      if (stage.cb.onDragStart) stage.cb.onDragStart(d.fromIdx, d.unit);
    }
    if (!d.dragging) return;

    const overTrash = stage.cb.isPointOverTrash ? Boolean(stage.cb.isPointOverTrash(e.clientX, e.clientY)) : false;
    if (d.overTrash !== overTrash) {
      d.overTrash = overTrash;
      if (stage.cb.onDragTrashHover) stage.cb.onDragTrashHover(overTrash);
    }

    raycaster.setFromCamera(toNdc(e.clientX, e.clientY), stage.camera);
    const hitPt = new THREE.Vector3();
    if (raycaster.ray.intersectPlane(groundPlane, hitPt)) {
      d.curX = Math.max(-3.2, Math.min(3.2, hitPt.x));
      d.curZ = Math.max(0.35, Math.min(4.3, hitPt.z));
      d.hoverIdx = overTrash ? -1 : findClosestSlot(hitPt, 0.85);
    }
  };

  stage._onPointerUp = (e) => {
    if (!stage._drag || e.pointerId !== stage._drag.pointerId) return;
    try { dom.releasePointerCapture(e.pointerId); } catch (_) {}
    const d = stage._drag;
    stage._drag = null;
    if (d.dragging && stage.cb.onDragEnd) stage.cb.onDragEnd();
    if (stage._inBattle) return;

    if (d.dragging) {
      const overTrash = d.overTrash || (stage.cb.isPointOverTrash ? Boolean(stage.cb.isPointOverTrash(e.clientX, e.clientY)) : false);
      if (overTrash) {
        const sl = BOARD_SLOTS[d.fromIdx];
        if (sl && d.actor) d.actor.root.position.set(sl.x, 0, sl.z);
        if (stage.cb.onDropTrash) stage.cb.onDropTrash(d.fromIdx);
      } else if (d.hoverIdx >= 0 && d.hoverIdx !== d.fromIdx) {
        if (stage.cb.onDropSlot) stage.cb.onDropSlot(d.fromIdx, d.hoverIdx);
      } else {
        const sl = BOARD_SLOTS[d.fromIdx];
        if (sl && d.actor) d.actor.root.position.set(sl.x, 0, sl.z);
      }
    } else {
      if (stage.cb.onSelectSlot) stage.cb.onSelectSlot(d.fromIdx);
    }
  };

  stage._onPointerCancel = (e) => {
    if (!stage._drag || e.pointerId !== stage._drag.pointerId) return;
    stage._cancelDrag();
  };

  stage._onWindowBlur = () => {
    stage._cancelDrag();
  };

  dom.addEventListener('pointerdown', stage._onPointerDown);
  dom.addEventListener('pointermove', stage._onPointerMove);
  dom.addEventListener('pointerup', stage._onPointerUp);
  dom.addEventListener('pointercancel', stage._onPointerCancel);

  stage._onContextLost = (e) => {
    e.preventDefault();
    stage._cancelDrag();
  };
  dom.addEventListener('webglcontextlost', stage._onContextLost, false);

  stage._onResize = () => stage.resize();
  window.addEventListener('resize', stage._onResize);
  window.addEventListener('blur', stage._onWindowBlur);
}

export function unbindStage3DEvents(stage) {
  if (stage._onResize) {
    window.removeEventListener('resize', stage._onResize);
    stage._onResize = null;
  }
  if (stage._onWindowBlur) {
    window.removeEventListener('blur', stage._onWindowBlur);
    stage._onWindowBlur = null;
  }
  if (stage.renderer && stage.renderer.domElement) {
    const dom = stage.renderer.domElement;
    if (stage._onPointerDown) dom.removeEventListener('pointerdown', stage._onPointerDown);
    if (stage._onPointerMove) dom.removeEventListener('pointermove', stage._onPointerMove);
    if (stage._onPointerUp) dom.removeEventListener('pointerup', stage._onPointerUp);
    if (stage._onPointerCancel) dom.removeEventListener('pointercancel', stage._onPointerCancel);
    if (stage._onContextLost) dom.removeEventListener('webglcontextlost', stage._onContextLost, false);
  }
  stage._onPointerDown = null;
  stage._onPointerMove = null;
  stage._onPointerUp = null;
  stage._onPointerCancel = null;
  stage._onContextLost = null;
}
