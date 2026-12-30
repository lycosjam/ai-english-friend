/* =========================================================
 * js/world/playground/pets-motions.js · 놀이터 펫 기구별 놀이·휴식 모션 & 3D/2.5D 포즈
 * - 기구 9종 놀이 모션, 포켓몬 집 쿠션 휴식 모션, 3D/2.5D 비주얼 포즈 및 말풍선 타이머
 * ========================================================= */
import * as THREE from '../../../vendor/three.module.js';
import { animatePokemon3D } from '../pokemon-3d-catalog.js?v=20261230a';
import { lerpAngle } from './pets-nav.js?v=20261230a';

const _tmpVec3 = new THREE.Vector3();

export function updatePlayingMotion(ctrl, entry, step, t, camera) {
  const cl = entry.claimed;
  if (!cl || !ctrl.playgroundData) {
    ctrl._finishPlayingToWander(entry);
    return;
  }
  const rt = ctrl.playgroundData.getItemRuntime(cl.uid);
  if (!rt || !rt.built || !rt.built.group.visible) {
    ctrl._finishPlayingToWander(entry);
    return;
  }

  entry.playElapsed += step;
  const inter = (cl.itemDef && cl.itemDef.interaction) || {};
  const type = inter.type || 'sit';
  const pt = entry.playElapsed;

  let careMood = { mode: 'happy', progress: 0.7 };
  let shadowY = 0.03;
  let showShadow = true;

  if (type === 'bounce') {
    const surfaceY = inter.surfaceY || 0.44;
    const jumpH = (inter.jumpHeight || 1.35) * 0.92;
    const phase = pt * 4.9 + (entry.pokemonId % 5) * 0.5;
    const s = Math.sin(phase);
    const yOff = Math.abs(s) * jumpH;
    entry.pos.set(cl.x, surfaceY + yOff, cl.z);
    entry.yaw = cl.faceAngle + Math.sin(pt * 1.6) * 0.4;
    shadowY = surfaceY + 0.03;
    if (Math.abs(s) < 0.14 && pt - entry.lastBurstAt > 0.75) {
      entry.lastBurstAt = pt;
      ctrl.spawnBurst(cl.x, surfaceY + 0.1, cl.z, 0x38BDF8, 5);
    }
    if (pt >= entry.playDuration) {
      ctrl._finishPlayingToWander(entry);
      return;
    }
  } else if (type === 'slide' && cl.meta && cl.meta.climbStart && cl.meta.topPos && cl.meta.slideEnd && cl.meta.exitPos) {
    const pClimb = cl.meta.climbStart;
    const pTop = cl.meta.topPos;
    const pEnd = cl.meta.slideEnd;
    const pExit = cl.meta.exitPos;
    const faceFwd = cl.meta.rotRad;
    entry.yaw = faceFwd;

    if (pt < 1.35) {
      const u = pt / 1.35;
      entry.pos.set(
        pClimb.x + (pTop.x - pClimb.x) * u,
        pClimb.y + (pTop.y - pClimb.y) * u,
        pClimb.z + (pTop.z - pClimb.z) * u
      );
      entry.root.rotation.x = 0;
      careMood = null;
    } else if (pt < 1.72) {
      entry.pos.set(pTop.x, pTop.y, pTop.z);
      entry.root.rotation.x = 0;
      if (pt - entry.lastBurstAt > 1.5) {
        entry.lastBurstAt = pt;
        ctrl._showBubble(entry, '😆', 1.5);
      }
    } else if (pt < 2.95) {
      const u = (pt - 1.72) / 1.23;
      const ease = u * u * (3 - 2 * u);
      entry.pos.set(
        pTop.x + (pEnd.x - pTop.x) * ease,
        pTop.y + (pEnd.y - pTop.y) * ease,
        pTop.z + (pEnd.z - pTop.z) * ease
      );
      entry.root.rotation.x = -0.32;
    } else if (pt < 3.45) {
      const u = (pt - 2.95) / 0.5;
      entry.pos.set(
        pEnd.x + (pExit.x - pEnd.x) * u,
        pEnd.y * (1 - u) + Math.sin(u * Math.PI) * 0.28,
        pEnd.z + (pExit.z - pEnd.z) * u
      );
      entry.root.rotation.x = 0;
    } else {
      ctrl.spawnBurst(pExit.x, 0.45, pExit.z, 0xFACC15, 10);
      ctrl._showBubble(entry, '🎵', 1.6);
      ctrl._finishPlayingToWander(entry, pExit.x, pExit.z);
      return;
    }
  } else if (type === 'swing') {
    const seatIdx = typeof cl.seatIndex === 'number' ? cl.seatIndex : 0;
    const pivots = cl.animParts && cl.animParts.seatPivots;
    const pivot = pivots && pivots[seatIdx];
    const drop = inter.seatDrop || 1.56;
    if (pivot) {
      pivot.updateMatrixWorld(true);
      _tmpVec3.set(0, -drop + 0.05, 0);
      pivot.localToWorld(_tmpVec3);
      entry.pos.copy(_tmpVec3);
      const angle = (cl.animParts.seatAngles && cl.animParts.seatAngles[seatIdx]) || 0;
      entry.yaw = cl.faceAngle;
      entry.root.rotation.x = angle * 0.48;
    } else {
      entry.pos.set(cl.x, cl.y, cl.z);
      entry.yaw = cl.faceAngle;
    }
    if (pt >= entry.playDuration) {
      ctrl._finishPlayingToWander(entry);
      return;
    }
  } else if (type === 'seesaw') {
    const seatIdx = typeof cl.seatIndex === 'number' ? cl.seatIndex : 0;
    const anchors = cl.animParts && cl.animParts.seatAnchors;
    const anchor = anchors && anchors[seatIdx];
    if (anchor) {
      anchor.updateMatrixWorld(true);
      _tmpVec3.set(0, 0.02, 0);
      anchor.localToWorld(_tmpVec3);
      entry.pos.copy(_tmpVec3);
    } else {
      entry.pos.set(cl.x, cl.y, cl.z);
    }
    entry.yaw = cl.faceAngle;
    entry.root.rotation.x = 0;
    if (pt - entry.lastBurstAt > 1.75) {
      entry.lastBurstAt = pt;
      ctrl.spawnBurst(entry.pos.x, entry.pos.y + 0.35, entry.pos.z, 0xF97316, 5);
    }
    if (pt >= entry.playDuration) {
      ctrl._finishPlayingToWander(entry);
      return;
    }
  } else if (type === 'spin') {
    const seatIdx = typeof cl.seatIndex === 'number' ? cl.seatIndex : 0;
    const anchors = cl.animParts && cl.animParts.seatAnchors;
    const anchor = anchors && anchors[seatIdx];
    const spinAng = (cl.animParts && cl.animParts.spinAngle) || 0;
    if (anchor) {
      anchor.updateMatrixWorld(true);
      _tmpVec3.set(0, 0.02, 0);
      anchor.localToWorld(_tmpVec3);
      entry.pos.copy(_tmpVec3);
    } else {
      entry.pos.set(cl.x, cl.y, cl.z);
    }
    entry.yaw = cl.faceAngle + spinAng;
    shadowY = 0.28;
    careMood = { mode: 'happy', progress: 0.85 };
    if (pt - entry.lastBurstAt > 1.55) {
      entry.lastBurstAt = pt;
      const cols = [0x8B5CF6, 0x38BDF8, 0xFACC15, 0xF472B6];
      ctrl.spawnBurst(entry.pos.x, entry.pos.y + 0.35, entry.pos.z, cols[Math.floor(t * 3 + entry.pokemonId) % cols.length], 5);
    }
    if (pt >= entry.playDuration) {
      ctrl._finishPlayingToWander(entry);
      return;
    }
  } else if (type === 'rock') {
    const anchor = cl.animParts && cl.animParts.seatAnchor;
    const rockAng = (cl.animParts && cl.animParts.rockAngle) || 0;
    if (anchor) {
      anchor.updateMatrixWorld(true);
      _tmpVec3.set(0, 0.02, 0);
      anchor.localToWorld(_tmpVec3);
      entry.pos.copy(_tmpVec3);
    } else {
      entry.pos.set(cl.x, cl.y, cl.z);
    }
    entry.yaw = cl.faceAngle;
    entry.root.rotation.x = rockAng * 0.58;
    if (pt - entry.lastBurstAt > 1.65) {
      entry.lastBurstAt = pt;
      ctrl.spawnBurst(entry.pos.x, entry.pos.y + 0.4, entry.pos.z, 0xFACC15, 5);
    }
    if (pt >= entry.playDuration) {
      ctrl._finishPlayingToWander(entry);
      return;
    }
  } else if (type === 'carousel') {
    const seatIdx = typeof cl.seatIndex === 'number' ? cl.seatIndex : 0;
    const anchors = cl.animParts && cl.animParts.seatAnchors;
    const anchor = anchors && anchors[seatIdx];
    const spinAng = (cl.animParts && cl.animParts.spinAngle) || 0;
    if (anchor) {
      anchor.updateMatrixWorld(true);
      _tmpVec3.set(0, 0.02, 0);
      anchor.localToWorld(_tmpVec3);
      entry.pos.copy(_tmpVec3);
    } else {
      entry.pos.set(cl.x, cl.y, cl.z);
    }
    entry.yaw = cl.faceAngle + spinAng;
    shadowY = 0.31;
    careMood = { mode: 'happy', progress: 0.9 };
    if (pt - entry.lastBurstAt > 1.85) {
      entry.lastBurstAt = pt;
      const cols = [0xEC4899, 0xFACC15, 0x38BDF8, 0xFFFFFF];
      ctrl.spawnBurst(entry.pos.x, entry.pos.y + 0.42, entry.pos.z, cols[Math.floor(t * 2 + entry.pokemonId) % cols.length], 5);
    }
    if (pt >= entry.playDuration) {
      ctrl._finishPlayingToWander(entry);
      return;
    }
  } else if (type === 'swim') {
    const baseY = inter.surfaceY || 0.24;
    const bob = Math.sin(pt * 4.5 + entry.pokemonId) * 0.13;
    entry.pos.set(cl.x, baseY + bob, cl.z);
    entry.yaw = cl.faceAngle + Math.sin(pt * 2.1) * 0.55;
    showShadow = false;
    if (pt - entry.lastBurstAt > 1.55) {
      entry.lastBurstAt = pt;
      const cols = [0xEC4899, 0xFACC15, 0x38BDF8, 0x4ADE80];
      ctrl.spawnBurst(cl.x, baseY + 0.32, cl.z, cols[Math.floor(t * 3 + entry.pokemonId) % cols.length], 5);
    }
    if (pt >= entry.playDuration) {
      ctrl._finishPlayingToWander(entry);
      return;
    }
  } else {
    // sit (벤치 등)
    entry.pos.set(cl.x, cl.y - 0.04, cl.z);
    entry.yaw = cl.faceAngle;
    careMood = { mode: 'petting', progress: 0.45 };
    if (pt >= entry.playDuration) {
      ctrl._finishPlayingToWander(entry);
      return;
    }
  }

  entry.root.position.copy(entry.pos);
  ctrl._applyVisualPose(entry, step, t, false, careMood, camera);

  entry.shadow.visible = showShadow;
  if (showShadow) {
    entry.shadow.position.set(entry.pos.x, shadowY, entry.pos.z);
    const lift = Math.max(0, entry.pos.y - shadowY);
    entry.shadow.scale.setScalar(Math.max(0.4, entry.baseScale * (1 - lift * 0.24)));
  }
}

export function updateRestingMotion(ctrl, entry, step, t, camera) {
  const hs = entry.houseSlot;
  if (!hs) {
    ctrl._wakeUpAndExitHome(entry, false);
    return;
  }

  entry.stateTimer -= step;
  if (entry.stateTimer <= 0) {
    ctrl._wakeUpAndExitHome(entry, false);
    return;
  }

  // 쿠션 위에서 새근새근 쉬는 자세
  const breathe = Math.sin(t * 2.2 + entry.pokemonId);
  entry.pos.set(hs.x, hs.y, hs.z);
  entry.yaw = lerpAngle(entry.yaw, hs.faceAngle, step * 6.0);
  entry.root.position.set(hs.x, hs.y, hs.z);
  entry.root.rotation.x = 0;
  entry.scaleGroup.rotation.z = breathe * 0.045;

  if (entry.bubbleKey !== '💤' || entry.bubbleTimer < 0.4) {
    ctrl._showBubble(entry, '💤', Math.max(1.2, entry.stateTimer));
  }

  const restMood = { mode: 'petting', progress: 0.25 + (breathe * 0.5 + 0.5) * 0.15 };
  ctrl._applyVisualPose(entry, step, t, false, restMood, camera);

  // 3D 모델도 새근새근 살짝 눌리는 호흡 표현
  if (entry.is3D) {
    const sy = entry.baseScale * (0.94 + breathe * 0.03);
    const sxz = entry.baseScale * (1.03 - breathe * 0.015);
    entry.scaleGroup.scale.set(sxz, sy, sxz);
  }

  entry.shadow.visible = true;
  entry.shadow.position.set(hs.x, hs.y + 0.01, hs.z);
  entry.shadow.scale.setScalar(entry.baseScale * 0.92);
}

export function applyVisualPose(ctrl, entry, step, t, isMoving, careMood, camera) {
  let spin = 0;
  if (entry.reactTimer > 0) {
    entry.reactTimer = Math.max(0, entry.reactTimer - step);
    spin = (1 - entry.reactTimer / entry.reactDuration) * Math.PI * 2;
  }

  if (entry.is3D && entry.model3D) {
    entry.scaleGroup.scale.setScalar(entry.baseScale);
    animatePokemon3D(entry.model3D, step, t + entry.pokemonId * 0.3, isMoving, careMood);
    entry.scaleGroup.rotation.y = entry.yaw + spin;
  } else {
    const breathe = Math.sin(t * 3.1 + entry.pokemonId) * 0.03;
    const sx = entry.baseScale * (1 - breathe * 0.5);
    const sy = entry.baseScale * (1 + breathe);
    entry.scaleGroup.scale.set(sx, sy, entry.baseScale);
    if (camera) {
      const camYaw = Math.atan2(camera.position.x - entry.pos.x, camera.position.z - entry.pos.z);
      entry.scaleGroup.rotation.y = camYaw + spin;
    }
  }

  if (entry.bubbleTimer > 0) {
    entry.bubbleTimer = Math.max(0, entry.bubbleTimer - step);
    if (entry.bubbleTimer === 0) ctrl._clearBubble(entry);
  }
  if (entry.bubbleSprite.visible) {
    const vh = ctrl._getEntryVisualHeight(entry);
    entry.bubbleSprite.position.y = vh + 0.42 + Math.sin(t * 4.5 + entry.pokemonId) * 0.06;
  }
}
