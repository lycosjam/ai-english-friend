/* =========================================================
 * js/world/engine/world-playground-mode.js
 * - 포켓몬 야외 놀이터 진입/퇴장 · PlaygroundPetsController 지연 로딩
 * - 임시 배치/이동 드래프트 API 브리지 · 챌린지 경기장(눈썰매/레이싱) 진입/퇴장/틱
 * - WorldEngine3D 인스턴스(engine)를 첫 인자로 받는 순수 위임 모듈 (순환 import 없음)
 * ========================================================= */
import * as THREE from '../../../vendor/three.module.js';
import { buildPlaygroundGroup } from '../map-playground.js?v=20261230a';
import { initBuildCamPan } from '../../town/build-cam-pan.js?v=20261231a';

const WorldApp = (window.WorldApp = window.WorldApp || {});

export function attachPlaygroundPetsController(engine, ControllerCtor) {
  if (!ControllerCtor || engine.mode !== 'playground' || !engine.playgroundData || engine.playgroundPets) return;
  try {
    engine.playgroundPets = new ControllerCtor({
      playgroundData: engine.playgroundData,
      playerPivot: engine.playerPivot,
      bounds: engine.playgroundData.bounds,
      spawnBurst: (x, y, z, col, cnt) => engine.spawnBurst(x, y, z, col, cnt)
    });
    if (engine.playgroundPets && engine.playgroundPets.group) {
      engine.scene.add(engine.playgroundPets.group);
    }
  } catch (err) {
    console.warn('PlaygroundPetsController init skipped:', err);
    engine.playgroundPets = null;
  }
}

export function ensurePlaygroundPetsLoaded(engine) {
  if (engine.playgroundPets || engine.mode !== 'playground' || !engine.playgroundData) return;
  if (WorldApp.PlaygroundPetsController) {
    engine._attachPlaygroundPetsController(WorldApp.PlaygroundPetsController);
    return;
  }
  if (engine._pgPetsLoading) return;
  engine._pgPetsLoading = true;
  import('../playground-pets.js?v=20261230a')
    .then((mod) => {
      const Ctor = (mod && mod.PlaygroundPetsController) || WorldApp.PlaygroundPetsController;
      if (Ctor) engine._attachPlaygroundPetsController(Ctor);
    })
    .catch(() => null)
    .finally(() => {
      engine._pgPetsLoading = false;
    });
}

export function enterPlayground(engine) {
  if (engine.petCareActive) engine.exitPetCareMode();
  if (engine.arcade) engine.arcade.stop();
  engine._disposePokemonBattleStage();
  engine._disposeDungeonData();
  engine._disposeStadiumData();
  engine._disposePlaygroundData();
  if (engine._disposeTownData) engine._disposeTownData();

  engine.dismissSantaGiftBox(false);
  engine.mode = 'playground';
  if (WorldApp.townPolice) WorldApp.townPolice.syncZone('playground', engine);
  engine.playgroundBuildMode = false;
  engine._pgDraftMoveActive = true;
  engine.hubData.group.visible = false;
  if (engine.hubPets) engine.hubPets.setSceneMode('hidden');

  engine.playgroundData = buildPlaygroundGroup();
  engine.scene.add(engine.playgroundData.group);
  engine.scene.background = new THREE.Color(0x7DD3FC);
  engine.scene.fog = new THREE.Fog(0xBAE6FD, 30, 72);
  engine.guideArrow.visible = false;

  const sp = engine.playgroundData.spawnPos || { x: 0, y: 0, z: 7.2 };
  engine.resetPlayerPos(sp.x, sp.y, sp.z);
  engine._ensurePlaygroundPetsLoaded();
  engine._snapCamera();
  engine._proxAcc = 0.2;
  engine._updateProximityUI();
  if (engine.paused) engine.renderOnce();
}

export function enterPlaygroundArena(engine, arenaMode, opts = {}) {
  if (!engine.arenaManager) return false;
  if (engine.mode !== 'playground' && engine.mode !== 'playground_arena') {
    engine.enterPlayground();
  }
  if (engine.mode === 'playground_arena') {
    engine.arenaManager.stop();
  }
  engine.exitHeroPlaygroundItem(true);
  if (engine.playgroundBuildMode) {
    engine.playgroundBuildMode = false;
    if (engine.playgroundData) {
      engine.playgroundData.cancelDraft();
      engine.playgroundData.setGridVisible(false);
    }
    if (engine.cb.onPlaygroundBuildModeChange) engine.cb.onPlaygroundBuildModeChange(false);
  }
  engine._pgDragPointer = null;
  engine._arenaSwipePointer = null;
  engine.input.x = 0;
  engine.input.z = 0;
  engine.dragInput.x = 0;
  engine.dragInput.z = 0;
  engine.keys = {};

  if (engine.playgroundData && engine.playgroundData.group) {
    engine.playgroundData.group.visible = false;
  }
  if (engine.playgroundPets && engine.playgroundPets.group) {
    engine.playgroundPets.group.visible = false;
  }
  engine.playerShadow.visible = false;
  engine.guideArrow.visible = false;
  engine.mode = 'playground_arena';

  engine.arenaManager.start(arenaMode, opts);
  const camTgt = engine.arenaManager.getCameraTargets();
  if (camTgt) {
    engine.camera.fov = camTgt.fov || 52;
    engine.camera.far = 240;
    engine.camera.updateProjectionMatrix();
    engine.camera.position.copy(camTgt.pos);
    engine.camera.lookAt(camTgt.lookAt);
  }
  engine.setPaused(false);
  return true;
}

export function exitPlaygroundArena(engine) {
  if (engine.arenaManager) engine.arenaManager.stop();
  engine._arenaSwipePointer = null;
  engine.input.x = 0;
  engine.input.z = 0;
  engine.dragInput.x = 0;
  engine.dragInput.z = 0;
  engine.keys = {};

  engine.camera.fov = 48;
  engine.camera.far = 130;
  engine.camera.updateProjectionMatrix();

  if (engine.playgroundData) {
    engine.mode = 'playground';
    if (engine.playgroundData.group) engine.playgroundData.group.visible = true;
    if (engine.playgroundPets && engine.playgroundPets.group) engine.playgroundPets.group.visible = true;
    engine.scene.background = new THREE.Color(0x7DD3FC);
    engine.scene.fog = new THREE.Fog(0xBAE6FD, 30, 72);
    engine.playerPivot.visible = true;
    engine.playerShadow.visible = true;
    engine.resetPlayerPos(0, 0, -8.6);
    engine.playerPivot.rotation.set(0, 0, 0);
    engine._snapCamera();
    engine._proxAcc = 0.2;
    engine._updateProximityUI();
    engine.setPaused(false);
  } else {
    engine.returnToHub();
  }
}

export function tickPlaygroundArena(engine, dt, elapsed) {
  let ax = engine.input.x + engine.dragInput.x;
  if (engine.keys.ArrowLeft || engine.keys.KeyA) ax -= 1;
  if (engine.keys.ArrowRight || engine.keys.KeyD) ax += 1;
  ax = Math.max(-1, Math.min(1, ax));

  engine.arenaManager.update(dt, ax, false, elapsed, engine.camera);
  engine.heroRig.update(dt);
  engine._updateParticles(dt);

  const camTgt = engine.arenaManager.getCameraTargets();
  if (camTgt) {
    engine.camera.position.lerp(camTgt.pos, Math.min(1, dt * (camTgt.lerpSpeed || 7.5)));
    if (!engine._arenaLookCur) engine._arenaLookCur = camTgt.lookAt.clone();
    engine._arenaLookCur.lerp(camTgt.lookAt, Math.min(1, dt * (camTgt.lookLerp || 9.0)));
    engine.camera.lookAt(engine._arenaLookCur);
    const nextFov = camTgt.fov || 50;
    if (Math.abs(engine.camera.fov - nextFov) > 0.1) {
      engine.camera.fov += (nextFov - engine.camera.fov) * Math.min(1, dt * 6.0);
      engine.camera.updateProjectionMatrix();
    }
  }
  engine.renderer.render(engine.scene, engine.camera);
}

export function refreshPlaygroundFromStore(engine) {
  if (engine.mode !== 'playground' || !engine.playgroundData) return;
  if (engine.heroPlayState && !engine.heroPlayState.isHouse) {
    const rt = engine.playgroundData.getItemRuntime(engine.heroPlayState.uid);
    if (!rt) engine.exitHeroPlaygroundItem(true);
  }
  engine.playgroundData.syncFromStore();
  if (engine.playgroundPets && typeof engine.playgroundPets.refreshFromState === 'function') {
    engine.playgroundPets.refreshFromState();
  }
  engine._updateProximityUI();
  if (engine.paused && !engine.suspended) engine.renderOnce();
}

export function setPlaygroundBuildMode(engine, flag) {
  if (engine.mode !== 'playground' || !engine.playgroundData) return false;
  const next = !!flag;
  if (next) {
    engine.exitHeroPlaygroundItem(true);
    initBuildCamPan(engine);
  } else {
    engine.playgroundData.cancelDraft();
    engine._pgDragPointer = null;
    if (engine.cb.onPlaygroundDraftChange) engine.cb.onPlaygroundDraftChange(null);
  }
  engine.playgroundBuildMode = next;
  engine._pgDraftMoveActive = true;
  engine.playgroundData.setGridVisible(next);
  if (engine.cb.onPlaygroundBuildModeChange) engine.cb.onPlaygroundBuildModeChange(next);
  engine._updateProximityUI();
  return next;
}

export function setPlaygroundDraftMoveActive(engine, active) {
  engine._pgDraftMoveActive = !!active;
  return engine._pgDraftMoveActive;
}

export function beginPlaygroundPlaceDraft(engine, itemId) {
  if (engine.mode !== 'playground' || !engine.playgroundData) return null;
  engine.exitHeroPlaygroundItem(true);
  if (!engine.playgroundBuildMode) {
    initBuildCamPan(engine);
    engine.playgroundBuildMode = true;
    if (engine.cb.onPlaygroundBuildModeChange) engine.cb.onPlaygroundBuildModeChange(true);
  }
  engine._pgDraftMoveActive = true;
  const draft = engine.playgroundData.beginPlaceDraft(itemId, engine.camera, engine.playerPivot.position);
  if (engine.cb.onPlaygroundDraftChange) engine.cb.onPlaygroundDraftChange(draft);
  engine._updateProximityUI();
  return draft;
}

export function beginPlaygroundMoveDraft(engine, uid) {
  if (engine.mode !== 'playground' || !engine.playgroundData) return null;
  engine.exitHeroPlaygroundItem(true);
  if (!engine.playgroundBuildMode) {
    initBuildCamPan(engine);
    engine.playgroundBuildMode = true;
    if (engine.cb.onPlaygroundBuildModeChange) engine.cb.onPlaygroundBuildModeChange(true);
  }
  engine._pgDraftMoveActive = true;
  const draft = engine.playgroundData.beginMoveDraft(uid);
  if (engine.cb.onPlaygroundDraftChange) engine.cb.onPlaygroundDraftChange(draft);
  engine._updateProximityUI();
  return draft;
}

export function rotatePlaygroundDraft(engine) {
  if (engine.mode !== 'playground' || !engine.playgroundData) return null;
  const draft = engine.playgroundData.rotateDraft();
  if (draft && window.MathBank && window.MathBank.sound) {
    try { window.MathBank.sound.playPop(); } catch (_) {}
  }
  if (engine.cb.onPlaygroundDraftChange) engine.cb.onPlaygroundDraftChange(draft);
  return draft;
}

export function confirmPlaygroundDraft(engine) {
  if (engine.mode !== 'playground' || !engine.playgroundData) return { ok: false, reason: 'not_in_playground' };
  const res = engine.playgroundData.confirmDraft();
  if (res && res.ok) {
    engine._pgDragPointer = null;
    engine.spawnBurst(res.wx || 0, 0.55, res.wz || 0, 0x22C55E, 18);
    if (window.MathBank && window.MathBank.sound) {
      try { window.MathBank.sound.playCorrect(); } catch (_) {}
    }
    if (engine.playgroundBuildMode) {
      engine.playgroundData.setGridVisible(true);
    }
    if (engine.playgroundPets && typeof engine.playgroundPets.onLayoutChanged === 'function') {
      engine.playgroundPets.onLayoutChanged();
    }
    if (engine.cb.onPlaygroundDraftChange) engine.cb.onPlaygroundDraftChange(null);
    if (engine.cb.onPlaygroundChanged) engine.cb.onPlaygroundChanged();
  } else if (engine.cb.onToast) {
    const r = res && res.reason;
    if (r === 'portal_zone') engine.cb.onToast('🚫 귀환 포털 앞에는 기구를 놓을 수 없어요!');
    else if (r === 'house_zone') engine.cb.onToast('🚫 포켓몬 집 자리에는 기구를 놓을 수 없어요!');
    else if (r === 'overlap') engine.cb.onToast('🚫 다른 기구와 겹쳐 있어요! 빈 잔디로 옮겨 주세요.');
    else engine.cb.onToast('🚫 이곳에는 배치할 수 없어요!');
  }
  engine._updateProximityUI();
  return res;
}

export function cancelPlaygroundDraft(engine) {
  if (engine.mode !== 'playground' || !engine.playgroundData) return false;
  const had = engine.playgroundData.cancelDraft();
  engine._pgDragPointer = null;
  if (engine.playgroundBuildMode) {
    engine.playgroundData.setGridVisible(true);
  }
  if (engine.cb.onPlaygroundDraftChange) engine.cb.onPlaygroundDraftChange(null);
  engine._updateProximityUI();
  return had;
}

export function storePlaygroundDraftToBag(engine) {
  if (engine.mode !== 'playground' || !engine.playgroundData) return { ok: false };
  const res = engine.playgroundData.storeDraftToBag();
  engine._pgDragPointer = null;
  if (engine.playgroundBuildMode) {
    engine.playgroundData.setGridVisible(true);
  }
  if (res && res.ok) {
    if (engine.playgroundPets && typeof engine.playgroundPets.onLayoutChanged === 'function') {
      engine.playgroundPets.onLayoutChanged();
    }
    if (engine.cb.onPlaygroundChanged) engine.cb.onPlaygroundChanged();
  }
  if (engine.cb.onPlaygroundDraftChange) engine.cb.onPlaygroundDraftChange(null);
  engine._updateProximityUI();
  return res;
}

export function getPlaygroundDraftState(engine) {
  return (engine.playgroundData && engine.playgroundData.getDraftState) ? engine.playgroundData.getDraftState() : null;
}
