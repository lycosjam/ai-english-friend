/* =========================================================
 * js/town/town-engine-mode.js · WorldEngine3D 직업 마을 모드 순수 위임 모듈
 * - 진입/퇴장/리소스 정리 · 건설 드래프트 API · 근접 상호작용 · 캔버스 탭/드래그 처리
 * ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { disposeObject3D } from '../world/three-utils.js?v=20261207l';
import { buildTownGroup } from './map-town.js?v=20261231c';
import { isTownUnlocked } from './town-store.js?v=20261231c';
import { initBuildCamPan } from './build-cam-pan.js?v=20261231a';

const WorldApp = (window.WorldApp = window.WorldApp || {});

function findTownUidInAncestors(obj) {
  let cur = obj;
  while (cur) {
    if (cur.userData && cur.userData.townUid) return cur.userData.townUid;
    cur = cur.parent;
  }
  return null;
}

export function refreshTownLockState(engine) {
  if (engine.hubData && typeof engine.hubData.setTownUnlocked === 'function') {
    engine.hubData.setTownUnlocked(isTownUnlocked());
    if (engine.paused && !engine.suspended) engine.renderOnce();
  }
}

export function disposeTownData(engine) {
  if (WorldApp.townPolice && typeof WorldApp.townPolice.onLeaveZone === 'function') {
    WorldApp.townPolice.onLeaveZone('town');
  }
  engine.townBuildMode = false;
  engine._townDragPointer = null;
  engine._townDraftMoveActive = true;
  if (engine.townData) {
    if (typeof engine.townData.dispose === 'function') engine.townData.dispose();
    else disposeObject3D(engine.townData.group);
    engine.scene.remove(engine.townData.group);
    engine.townData = null;
  }
}

export function enterTown(engine) {
  if (engine.petCareActive) engine.exitPetCareMode();
  if (engine.arcade) engine.arcade.stop();
  engine._disposePokemonBattleStage();
  engine._disposeDungeonData();
  engine._disposeStadiumData();
  engine._disposePlaygroundData();
  disposeTownData(engine);

  engine.dismissSantaGiftBox(false);
  engine.mode = 'town';
  engine.townBuildMode = false;
  engine._townDraftMoveActive = true;
  engine.hubData.group.visible = false;
  if (engine.hubPets) engine.hubPets.setSceneMode('hidden');

  engine.townData = buildTownGroup();
  engine.scene.add(engine.townData.group);
  engine.scene.background = new THREE.Color(0x7DD3FC);
  engine.scene.fog = new THREE.Fog(0xBAE6FD, 30, 72);
  engine.guideArrow.visible = false;

  const sp = engine.townData.spawnPos || { x: 0, y: 0, z: 7.2 };
  engine.resetPlayerPos(sp.x, sp.y, sp.z);
  engine._snapCamera();
  if (WorldApp.townPolice && typeof WorldApp.townPolice.syncZone === 'function') {
    WorldApp.townPolice.syncZone('town', engine);
  }
  engine._proxAcc = 0.2;
  engine._updateProximityUI();
  if (engine.paused) engine.renderOnce();
}

export function refreshTownFromStore(engine) {
  if (engine.mode !== 'town' || !engine.townData) return;
  engine.townData.syncFromStore();
  engine._updateProximityUI();
  if (engine.paused && !engine.suspended) engine.renderOnce();
}

export function setTownBuildMode(engine, flag) {
  if (engine.mode !== 'town' || !engine.townData) return false;
  const next = !!flag;
  if (next) {
    initBuildCamPan(engine);
  } else {
    engine.townData.cancelDraft();
    engine._townDragPointer = null;
    if (engine.cb.onTownDraftChange) engine.cb.onTownDraftChange(null);
  }
  engine.townBuildMode = next;
  engine._townDraftMoveActive = true;
  engine.townData.setGridVisible(next);
  if (WorldApp.townPolice && typeof WorldApp.townPolice.setBuildMode === 'function') {
    WorldApp.townPolice.setBuildMode(next);
  }
  if (engine.cb.onTownBuildModeChange) engine.cb.onTownBuildModeChange(next);
  engine._updateProximityUI();
  return next;
}

export function setTownDraftMoveActive(engine, active) {
  engine._townDraftMoveActive = !!active;
  return engine._townDraftMoveActive;
}

export function beginTownPlaceDraft(engine, itemId) {
  if (engine.mode !== 'town' || !engine.townData) return null;
  if (!engine.townBuildMode) {
    initBuildCamPan(engine);
    engine.townBuildMode = true;
    if (engine.cb.onTownBuildModeChange) engine.cb.onTownBuildModeChange(true);
  }
  engine._townDraftMoveActive = true;
  const draft = engine.townData.beginPlaceDraft(itemId, engine.camera, engine.playerPivot.position);
  if (engine.cb.onTownDraftChange) engine.cb.onTownDraftChange(draft);
  engine._updateProximityUI();
  return draft;
}

export function beginTownMoveDraft(engine, uid) {
  if (engine.mode !== 'town' || !engine.townData) return null;
  if (!engine.townBuildMode) {
    initBuildCamPan(engine);
    engine.townBuildMode = true;
    if (engine.cb.onTownBuildModeChange) engine.cb.onTownBuildModeChange(true);
  }
  engine._townDraftMoveActive = true;
  const draft = engine.townData.beginMoveDraft(uid);
  if (engine.cb.onTownDraftChange) engine.cb.onTownDraftChange(draft);
  engine._updateProximityUI();
  return draft;
}

export function rotateTownDraft(engine) {
  if (engine.mode !== 'town' || !engine.townData) return null;
  const draft = engine.townData.rotateDraft();
  if (draft && window.MathBank && window.MathBank.sound) {
    try { window.MathBank.sound.playPop(); } catch (_) {}
  }
  if (engine.cb.onTownDraftChange) engine.cb.onTownDraftChange(draft);
  return draft;
}

export function confirmTownDraft(engine) {
  if (engine.mode !== 'town' || !engine.townData) return { ok: false, reason: 'not_in_town' };
  const res = engine.townData.confirmDraft();
  if (res && res.ok) {
    engine._townDragPointer = null;
    engine._townDraftMoveActive = true;
    engine.spawnBurst(res.wx || 0, 0.55, res.wz || 0, 0x22C55E, 18);
    if (window.MathBank && window.MathBank.sound) {
      try { window.MathBank.sound.playCorrect(); } catch (_) {}
    }
    if (engine.townBuildMode) engine.townData.setGridVisible(true);
    if (engine.cb.onTownDraftChange) engine.cb.onTownDraftChange(null);
    if (engine.cb.onTownChanged) engine.cb.onTownChanged();
  } else if (engine.cb.onToast) {
    const r = res && res.reason;
    if (r === 'portal_zone') engine.cb.onToast('🚫 귀환 포털 앞에는 설치할 수 없어요!');
    else if (r === 'overlap') engine.cb.onToast('🚫 다른 건물·소품과 겹쳐 있어요! 빈 곳으로 옮겨 주세요.');
    else engine.cb.onToast('🚫 이곳에는 설치할 수 없어요!');
  }
  engine._updateProximityUI();
  return res;
}

export function cancelTownDraft(engine) {
  if (engine.mode !== 'town' || !engine.townData) return false;
  const had = engine.townData.cancelDraft();
  engine._townDragPointer = null;
  engine._townDraftMoveActive = true;
  if (engine.townBuildMode) engine.townData.setGridVisible(true);
  if (engine.cb.onTownDraftChange) engine.cb.onTownDraftChange(null);
  engine._updateProximityUI();
  return had;
}

export function storeTownDraftToBag(engine) {
  if (engine.mode !== 'town' || !engine.townData) return { ok: false };
  const res = engine.townData.storeDraftToBag();
  engine._townDragPointer = null;
  engine._townDraftMoveActive = true;
  if (engine.townBuildMode) engine.townData.setGridVisible(true);
  if (res && res.ok && engine.cb.onTownChanged) engine.cb.onTownChanged();
  if (engine.cb.onTownDraftChange) engine.cb.onTownDraftChange(null);
  engine._updateProximityUI();
  return res;
}

export function findNearestTownTarget(engine) {
  if (!engine.townData) return null;
  const px = engine.playerPivot.position.x;
  const pz = engine.playerPivot.position.z;
  let best = null;
  let bestD = Infinity;
  for (const it of engine.townData.interactables) {
    const d = Math.hypot(it.x - px, it.z - pz);
    if (d <= it.radius && d < bestD) { best = it; bestD = d; }
  }
  return best;
}

export function interactTown(engine) {
  if (engine.townBuildMode) return;
  const target = findNearestTownTarget(engine);
  if (!target) return;
  if (target.type === 'exit_town') {
    if (engine.cb.onExitTown) engine.cb.onExitTown();
    else engine.returnToHub();
  } else if (target.type === 'town_clinic') {
    if (WorldApp.townClinic && typeof WorldApp.townClinic.enter === 'function') {
      WorldApp.townClinic.enter(target);
    } else if (engine.cb.onToast) {
      engine.cb.onToast('🏥 진료실 준비 중');
    }
  } else if (target.type === 'town_police') {
    if (WorldApp.townPolice && typeof WorldApp.townPolice.openStation === 'function') {
      WorldApp.townPolice.openStation(target);
    }
  } else if (target.type === 'police_suspect') {
    if (WorldApp.townPolice && typeof WorldApp.townPolice.triggerCatch === 'function') {
      WorldApp.townPolice.triggerCatch();
    }
  }
}

export function updateTownProximityUI(engine) {
  if (!engine.cb.onContextChange || !engine.townData) return;
  if (engine.townBuildMode) {
    const draft = engine.townData.getDraftState();
    if (draft) {
      const msg = draft.valid
        ? '👆 바닥을 드래그해 옮기고 회전 또는 ✓ 완료를 눌러 배치하세요!'
        : '🚫 빨간색 위치는 배치할 수 없어요! 빈 잔디 위로 드래그하세요.';
      engine.cb.onContextChange({ visible: false, guide: msg });
    } else {
      engine.cb.onContextChange({
        visible: false,
        guide: '🛠️ 바닥을 위아래로 끌어 화면을 옮기거나, 설치된 건물을 탭해 수정하세요!'
      });
    }
    return;
  }

  const near = findNearestTownTarget(engine);
  if (near) {
    engine.cb.onContextChange({
      visible: true,
      ico: near.actionIco,
      label: near.actionLabel,
      guide: near.guide
    });
  } else {
    engine.cb.onContextChange({
      visible: false,
      guide: '🏘️ 병원 앞 빛나는 발판으로 걸어가거나 [꾸미기]로 마을을 꾸며 보자!'
    });
  }
}

export function handleTownDraftPointerDown(engine, e, el) {
  if (engine.mode !== 'town' || !engine.townData || !engine.townData.isDraftActive()) return false;
  if (engine._townDraftMoveActive === false) return false;
  if (engine._townDragPointer !== null) return true;
  const curDraft = engine.townData.getDraftState();
  const startGround = engine.townData.raycastGround(e.clientX, e.clientY, el, engine.camera);
  engine._townDragPointer = {
    id: e.pointerId,
    startX: e.clientX,
    startY: e.clientY,
    startGround,
    startWx: curDraft ? curDraft.wx : 0,
    startWz: curDraft ? curDraft.wz : 0,
    dragging: false,
    lastGx: curDraft ? curDraft.gx : null,
    lastGz: curDraft ? curDraft.gz : null,
    lastValid: curDraft ? curDraft.valid : null
  };
  if (el && el.setPointerCapture) {
    try { el.setPointerCapture(e.pointerId); } catch (_) {}
  }
  return true;
}

export function handleTownDraftPointerMove(engine, e, el) {
  const dp = engine._townDragPointer;
  if (!dp || e.pointerId !== dp.id) return false;
  if (engine.paused || engine.mode !== 'town' || !engine.townData || !engine.townData.isDraftActive()) {
    handleTownDraftPointerEnd(engine, e, el);
    return true;
  }
  const movePx = Math.hypot(e.clientX - dp.startX, e.clientY - dp.startY);
  if (!dp.dragging) {
    if (movePx < 6) return true;
    dp.dragging = true;
    const freshGround = engine.townData.raycastGround(e.clientX, e.clientY, el, engine.camera);
    if (freshGround) dp.startGround = freshGround;
    const curDraft = engine.townData.getDraftState();
    if (curDraft) { dp.startWx = curDraft.wx; dp.startWz = curDraft.wz; }
    return true;
  }
  const curGround = engine.townData.raycastGround(e.clientX, e.clientY, el, engine.camera);
  if (!curGround) return true;
  if (!dp.startGround) { dp.startGround = curGround; return true; }

  const targetWx = dp.startWx + (curGround.x - dp.startGround.x) * 0.56;
  const targetWz = dp.startWz + (curGround.z - dp.startGround.z) * 0.56;
  const draft = engine.townData.updateDraftFromWorldPoint(targetWx, targetWz);
  if (draft && (draft.gx !== dp.lastGx || draft.gz !== dp.lastGz || draft.valid !== dp.lastValid)) {
    dp.lastGx = draft.gx;
    dp.lastGz = draft.gz;
    dp.lastValid = draft.valid;
    if (engine.cb.onTownDraftChange) engine.cb.onTownDraftChange(draft);
  }
  return true;
}

export function handleTownDraftPointerEnd(engine, e, el) {
  const dp = engine._townDragPointer;
  if (!dp || e.pointerId !== dp.id) return false;
  engine._townDragPointer = null;
  if (el && el.releasePointerCapture) {
    try { el.releasePointerCapture(e.pointerId); } catch (_) {}
  }
  return true;
}

export function handleTownCanvasTap(engine) {
  if (!engine.townData) return;
  if (engine.townBuildMode) {
    if (!engine.townData.isDraftActive()) {
      const targets = engine.townData.getPlacedRaycastTargets();
      if (targets.length > 0) {
        const hits = engine.raycaster.intersectObjects(targets, true);
        if (hits.length > 0) {
          const uid = findTownUidInAncestors(hits[0].object);
          if (uid) {
            engine.beginTownMoveDraft(uid);
            return;
          }
        }
      }
    }
    return;
  }

  const near = findNearestTownTarget(engine);
  if (near) interactTown(engine);
}
