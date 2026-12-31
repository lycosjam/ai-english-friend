/* =========================================================
 * js/world/engine/world-petcare-cam.js
 * - 라이브 클로즈업 돌봄 카메라, 메인 팔로우 카메라 갱신, 허브 펫 위임 래퍼
 * - WorldEngine3D 인스턴스(engine)를 첫 인자로 받는 순수 위임 모듈 (순환 import 없음)
 * ========================================================= */
import * as THREE from '../../../vendor/three.module.js';

const CARE_CAM_ANGLE_OFFSETS = [0, 0.785, -0.785, 1.57, -1.57, 2.356, -2.356, Math.PI];

export function isHubPointBlocked(engine, x, z, margin = 0.45) {
  const bounds = (engine.hubData && Number(engine.hubData.bounds)) || 11.4;
  const lim = Math.max(2, bounds - 0.5);
  if (Math.abs(x) > lim || Math.abs(z) > lim) return true;
  const colliders = (engine.hubData && Array.isArray(engine.hubData.colliders)) ? engine.hubData.colliders : [];
  for (const c of colliders) {
    if (x > c.minX - margin && x < c.maxX + margin && z > c.minZ - margin && z < c.maxZ + margin) {
      return true;
    }
  }
  return false;
}

export function computePetCareCameraTargets(engine) {
  if (!engine.hubPets || typeof engine.hubPets.getCareAnchor !== 'function') return;
  const anchor = engine.hubPets.getCareAnchor();
  const px = anchor.pos.x;
  const pz = anchor.pos.z;
  const baseY = anchor.baseY || 0;
  const visualH = Math.max(0.9, Number(anchor.visualHeight) || 1.2);

  let dirX = -px;
  let dirZ = -pz;
  const centerDist = Math.hypot(dirX, dirZ);
  if (centerDist < 1.2) {
    dirX = 0;
    dirZ = 1;
  } else {
    dirX /= centerDist;
    dirZ /= centerDist;
  }

  const rect = engine.renderer.domElement.getBoundingClientRect();
  const aspect = (rect.width && rect.height)
    ? (rect.width / rect.height)
    : (window.innerWidth / Math.max(1, window.innerHeight));

  let dist = Math.max(2.35, visualH * 2.05);
  if (aspect > 0.9) dist *= 1.12;
  else if (aspect < 0.55) dist *= 1.06;
  dist /= 0.7;

  const bounds = (engine.hubData && Number(engine.hubData.bounds)) || 11.4;
  const lim = Math.max(2, bounds - 0.55);

  let bestX = Math.max(-lim, Math.min(lim, px + dirX * dist));
  let bestZ = Math.max(-lim, Math.min(lim, pz + dirZ * dist));

  for (const ang of CARE_CAM_ANGLE_OFFSETS) {
    const cos = Math.cos(ang);
    const sin = Math.sin(ang);
    const rx = dirX * cos - dirZ * sin;
    const rz = dirX * sin + dirZ * cos;
    const cx = px + rx * dist;
    const cz = pz + rz * dist;
    const midX = px + rx * (dist * 0.52);
    const midZ = pz + rz * (dist * 0.52);
    if (!engine._isHubPointBlocked(cx, cz, 0.48) && !engine._isHubPointBlocked(midX, midZ, 0.36)) {
      bestX = cx;
      bestZ = cz;
      break;
    }
  }

  const camY = baseY + Math.max(0.75, visualH * 0.62);
  const lookY = baseY + visualH * 0.42;

  engine.petCareCamTarget.set(bestX, camY, bestZ);
  engine.petCareLookTarget.set(px, lookY, pz);
  engine.hubPets.setCareCameraPos(engine.petCareCamTarget);
}

export function hitTestCarePet(engine, clientX, clientY) {
  if (!engine.petCareActive || !engine.hubPets) return false;
  const targets = engine.hubPets.getCareRaycastTargets();
  if (!targets.length) return false;
  const rect = engine.renderer.domElement.getBoundingClientRect();
  if (!rect.width || !rect.height) return false;
  const ndc = new THREE.Vector2(
    ((clientX - rect.left) / rect.width) * 2 - 1,
    -((clientY - rect.top) / rect.height) * 2 + 1
  );
  engine.raycaster.setFromCamera(ndc, engine.camera);
  return engine.raycaster.intersectObjects(targets, false).length > 0;
}

export function getCareBerryLaunchWorldPos(engine) {
  const forward = new THREE.Vector3();
  engine.camera.getWorldDirection(forward);
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(engine.camera.quaternion).normalize();
  return engine.camera.position.clone()
    .addScaledVector(forward, 0.72)
    .addScaledVector(up, -0.42);
}

export function enterPetCareMode(engine, callbacks = {}) {
  if (engine.mode !== 'hub' || !engine.hubPets) return false;
  engine.setSuspended(false);
  engine.setPaused(false);
  engine.input.x = 0;
  engine.input.z = 0;
  engine.dragInput.x = 0;
  engine.dragInput.z = 0;
  engine.keys = {};
  engine.pointerDownInfo = null;
  engine._carePointer = null;

  if (!engine.petCareActive) {
    engine._petCarePrevPlayerVisible = engine.playerPivot.visible;
    engine._petCarePrevShadowVisible = engine.playerShadow.visible;
    engine.petCareCurLook.set(
      engine.playerPivot.position.x,
      engine.playerPivot.position.y + 0.9,
      engine.playerPivot.position.z - 0.8
    );
  }

  engine.petCareActive = true;
  engine.petCareCallbacks = callbacks || {};
  engine.playerPivot.visible = false;
  engine.playerShadow.visible = false;

  engine.hubPets.setCareMode(true);
  engine._computePetCareCameraTargets();
  return true;
}

export function exitPetCareMode(engine) {
  if (!engine.petCareActive) return;
  engine.petCareActive = false;
  engine.petCareCallbacks = null;
  engine._carePointer = null;
  engine.playerPivot.visible = engine._petCarePrevPlayerVisible !== false;
  engine.playerShadow.visible = engine._petCarePrevShadowVisible !== false;
  if (engine.hubPets) {
    engine.hubPets.setCareRubState(false, 0);
    engine.hubPets.setCareMode(false);
  }
}

export function refreshPetCareAnchor(engine) {
  if (engine.hubPets) {
    engine.hubPets.refreshFromState();
    if (engine.petCareActive) {
      engine._computePetCareCameraTargets();
    }
    if (engine.paused && !engine.suspended) engine.renderOnce();
  }
}

export function updateWorldCamera(engine, dt) {
  if (engine.petCareActive && engine.hubPets) {
    engine._computePetCareCameraTargets();
    const camAlpha = Math.min(1, dt * 8.0);
    const lookAlpha = Math.min(1, dt * 9.0);
    engine.camera.position.lerp(engine.petCareCamTarget, camAlpha);
    engine.petCareCurLook.lerp(engine.petCareLookTarget, lookAlpha);
    engine.camera.lookAt(engine.petCareCurLook);
  } else if (engine.mode === 'playground' && engine.playgroundBuildMode && engine.playgroundData) {
    // 편집/설치 모드: 드래그 중에는 카메라를 고정해 좌표 튐 방지, 비드래그 시 전체 격자 부감 유지
    if (!engine._pgDragPointer) {
      const draft = engine.playgroundData.getDraftState();
      const rawX = draft ? draft.wx * 0.45 : engine.playerPivot.position.x * 0.5;
      const rawZ = draft ? draft.wz * 0.45 : engine.playerPivot.position.z * 0.5;
      const focusX = Math.max(-4.5, Math.min(4.5, rawX));
      const focusZ = Math.max(-4.5, Math.min(4.5, rawZ));
      const camDistZ = 11.4;
      const camDistY = 14.2;
      engine.camera.position.x += (focusX - engine.camera.position.x) * Math.min(1, dt * 5.0);
      engine.camera.position.y += (camDistY - engine.camera.position.y) * Math.min(1, dt * 5.0);
      engine.camera.position.z += (focusZ + camDistZ - engine.camera.position.z) * Math.min(1, dt * 5.0);
      engine.camera.lookAt(focusX, 0.25, focusZ - 0.4);
    }
  } else {
    const camDistZ = engine.camClose ? 6.8 : 10.6;
    const camDistY = engine.camClose ? 5.8 : 9.2;
    engine.camera.position.x += (engine.playerPivot.position.x - engine.camera.position.x) * Math.min(1, dt * 7);
    engine.camera.position.y += (engine.playerPivot.position.y + camDistY - engine.camera.position.y) * Math.min(1, dt * 7);
    engine.camera.position.z += (engine.playerPivot.position.z + camDistZ - engine.camera.position.z) * Math.min(1, dt * 7);
    engine.camera.lookAt(
      engine.playerPivot.position.x,
      engine.playerPivot.position.y + 0.9,
      engine.playerPivot.position.z - 0.8
    );
  }
}

/* ---------- 허브 펫 위임 래퍼 ---------- */

export function refreshHubPets(engine) {
  if (engine.hubPets) {
    engine.hubPets.refreshFromState();
    if (engine.petCareActive) engine._computePetCareCameraTargets();
    if (engine.paused && !engine.suspended) engine.renderOnce();
  }
}

export function playHubPetQuickTap(engine) {
  if (engine.hubPets) engine.hubPets.playQuickTapReaction();
}

export function playHubPetReaction(engine, growthTierUp, opts) {
  if (engine.hubPets) return engine.hubPets.playPetReaction(!!growthTierUp, opts);
  return 'spinJump';
}

export function setHubPetBathMode(engine, flag) {
  if (engine.hubPets && typeof engine.hubPets.setBathMode === 'function') engine.hubPets.setBathMode(!!flag);
}

export function setHubPetBathPhase(engine, phase) {
  if (engine.hubPets && typeof engine.hubPets.setBathPhase === 'function') engine.hubPets.setBathPhase(phase);
}

export function setHubPetBathFoam(engine, progress) {
  if (engine.hubPets && typeof engine.hubPets.setBathFoam === 'function') engine.hubPets.setBathFoam(progress);
}

export function playHubPetRinse(engine, onDone) {
  if (engine.hubPets && typeof engine.hubPets.playBathRinse === 'function') engine.hubPets.playBathRinse(onDone);
  else if (typeof onDone === 'function') setTimeout(onDone, 860);
}

export function playHubPetBath(engine, growthTierUp) {
  if (engine.hubPets && typeof engine.hubPets.playBathReaction === 'function') engine.hubPets.playBathReaction(!!growthTierUp);
}

export function throwHubFetchBall(engine, onComplete) {
  if (!engine.hubPets || engine.mode !== 'hub') return false;
  if (engine.petCareActive) engine.exitPetCareMode();
  if (typeof engine.hubPets.throwFetchBall !== 'function') return false;
  return engine.hubPets.throwFetchBall(
    engine.playerPivot ? engine.playerPivot.position : null,
    engine.playerPivot ? engine.playerPivot.rotation.y : 0,
    onComplete
  );
}

export function playHubPetFeed(engine, kind, growthTierUp, launchWorldPos) {
  if (!engine.hubPets) return;
  const launchPos = launchWorldPos || (engine.petCareActive ? engine._getCareBerryLaunchWorldPos() : null);
  engine.hubPets.playFeedReaction(kind, !!growthTierUp, launchPos);
}

export function playHubPoopClean(engine, x, z) {
  if (engine.hubPets) engine.hubPets.playPoopCleanReaction(x, z);
}

export function playHubEggReaction(engine, crackStage) {
  if (engine.hubPets) engine.hubPets.playEggWarmReaction(crackStage);
}

export function playHubEggHatch(engine, onDone) {
  if (engine.hubPets) engine.hubPets.playEggHatch(onDone);
  else if (typeof onDone === 'function') onDone();
}

export function playHubEvolution(engine, prevId, nextId, onDone) {
  if (engine.hubPets) engine.hubPets.playEvolutionCeremony(prevId, nextId, onDone);
  else if (typeof onDone === 'function') onDone();
}

export function playHubBondLevelUp(engine) {
  if (engine.hubPets) engine.hubPets.playBondLevelUpReaction();
}

export function playHubRoamingReaction(engine, pokemonId) {
  if (engine.hubPets) engine.hubPets.playRoamingReaction(pokemonId);
}

export function playHubTreasureDig(engine, x, z) {
  if (engine.hubPets) engine.hubPets.playTreasureDigReaction(x, z);
}
