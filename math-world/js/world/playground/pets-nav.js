/* =========================================================
 * js/world/playground/pets-nav.js · 놀이터 펫 내비게이션 & 자율 AI 상태 전환
 * - 장애물 회피, 배회 지점 선택, 귀가/기상, 다음 활동 선택, 이동/충돌/중력 스텝
 * ========================================================= */

export function lerpAngle(cur, target, alpha) {
  let diff = target - cur;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return cur + diff * Math.min(1, alpha);
}

export function isPointBlocked(ctrl, x, z, margin = 0.65) {
  const lim = Math.max(3, ctrl.bounds - 1.5);
  if (Math.abs(x) > lim || Math.abs(z) > lim) return true;
  // 포켓몬 집 구역 회피
  if (x < -5.6 && z < -5.6) return true;
  const cols = (ctrl.playgroundData && ctrl.playgroundData.colliders) || [];
  for (const c of cols) {
    if (x > c.minX - margin && x < c.maxX + margin && z > c.minZ - margin && z < c.maxZ + margin) {
      return true;
    }
  }
  return false;
}

export function pickWanderPoint(ctrl, entry) {
  const lim = Math.max(3, ctrl.bounds - 1.8);
  for (let attempt = 0; attempt < 14; attempt++) {
    const tx = (Math.random() * 2 - 1) * lim;
    const tz = (Math.random() * 2 - 1) * (lim - 0.6);
    if (tz > 7.8 && Math.abs(tx) < 2.6) continue; // 귀환 포털 앞 제외
    if (!isPointBlocked(ctrl, tx, tz, 0.75)) {
      entry.moveTarget.set(tx, 0, tz);
      return;
    }
  }
  entry.moveTarget.set((Math.random() - 0.5) * 4, 0, 5.2);
}

export function sendEntryHome(ctrl, entry) {
  ctrl._releaseEntrySlot(entry);
  if (ctrl.playgroundData && typeof ctrl.playgroundData.claimHouseRestSlot === 'function') {
    const hSlot = ctrl.playgroundData.claimHouseRestSlot(entry.actorId);
    if (hSlot) {
      entry.houseSlot = hSlot;
      entry.goHomePhase = 'door';
      entry.moveTarget.set(hSlot.doorPos.x, 0, hSlot.doorPos.z);
      entry.aiState = 'GO_HOME';
      entry.stateTimer = 14.0;
      ctrl._showBubble(entry, '🏠', 2.2);
      return true;
    }
  }
  return false;
}

export function wakeUpAndExitHome(ctrl, entry, fromTap = false) {
  const hSlot = entry.houseSlot;
  const doorPos = (hSlot && hSlot.doorPos) ||
    (ctrl.playgroundData && ctrl.playgroundData.houseMeta && ctrl.playgroundData.houseMeta.doorPos) ||
    { x: -8.0, z: -5.85 };

  ctrl._releaseHouseSlot(entry);
  entry.playCount = 0;
  entry.restAfterPlays = 1 + Math.floor(Math.random() * 2); // 1~2회 놀이 후 다시 휴식
  entry.pos.y = 0;
  entry.velY = 5.4;
  entry.grounded = false;
  entry.moveTarget.set(
    doorPos.x + (Math.random() - 0.5) * 0.7,
    0,
    doorPos.z + 0.75
  );
  entry.aiState = 'EXIT_HOME';
  entry.stateTimer = 4.5;
  if (!fromTap) {
    ctrl._showBubble(entry, '✨', 2.0);
    const vh = ctrl._getEntryVisualHeight(entry);
    ctrl.spawnBurst(entry.pos.x, entry.pos.y + vh * 0.7, entry.pos.z, 0xFACC15, 10);
  }
}

export function chooseNextActivity(ctrl, entry, preferPlay = false) {
  ctrl._releaseEntrySlot(entry);
  ctrl._releaseHouseSlot(entry);

  // 충분히 놀았으면 포켓몬 집으로 돌아가 휴식
  if (!preferPlay && entry.playCount >= entry.restAfterPlays) {
    if (sendEntryHome(ctrl, entry)) return;
  }

  // 집에서 방금 나왔거나 놀이 선택 시 배치된 기구로 이동
  const wantPlay = preferPlay || Math.random() < 0.78;
  if (wantPlay && ctrl.playgroundData && typeof ctrl.playgroundData.getAvailablePlayTargets === 'function') {
    let candidates = ctrl.playgroundData.getAvailablePlayTargets(entry.lastItemUid);
    if (!candidates.length) {
      candidates = ctrl.playgroundData.getAvailablePlayTargets(null);
    }
    if (candidates.length > 0) {
      const pickedRt = candidates[Math.floor(Math.random() * candidates.length)];
      const claimed = ctrl.playgroundData.claimItemSlot(pickedRt.uid, entry.actorId);
      if (claimed) {
        entry.claimed = claimed;
        const inter = (claimed.itemDef && claimed.itemDef.interaction) || {};
        const approachPt = (inter.type === 'slide' && claimed.meta && claimed.meta.climbStart)
          ? claimed.meta.climbStart
          : { x: claimed.x, z: claimed.z };
        entry.moveTarget.set(approachPt.x, 0, approachPt.z);
        entry.aiState = 'MOVE_TO_ITEM';
        entry.stateTimer = 11.0;
        ctrl._showBubble(entry, (claimed.itemDef && claimed.itemDef.icon) || '🎵', 1.8);
        return;
      }
    }
  }

  // 기구가 없거나 산책 선택 시 자유 산책
  pickWanderPoint(ctrl, entry);
  entry.aiState = 'WANDER';
  entry.stateTimer = 6.5;
}

export function resolveWalkCollisions(ctrl, entry, ignoreUid = null, ignoreHouse = false) {
  const r = 0.48;
  let px = entry.pos.x;
  let pz = entry.pos.z;

  const cols = (ctrl.playgroundData && ctrl.playgroundData.colliders) || [];
  for (const c of cols) {
    if (ignoreUid && c.uid === ignoreUid) continue;
    if (ignoreHouse && !c.uid) continue;
    const minX = c.minX - r;
    const maxX = c.maxX + r;
    const minZ = c.minZ - r;
    const maxZ = c.maxZ + r;
    if (px > minX && px < maxX && pz > minZ && pz < maxZ) {
      const dL = px - minX;
      const dR = maxX - px;
      const dF = pz - minZ;
      const dB = maxZ - pz;
      const m = Math.min(dL, dR, dF, dB);
      if (m === dL) px = minX;
      else if (m === dR) px = maxX;
      else if (m === dF) pz = minZ;
      else pz = maxZ;
    }
  }

  // 다른 포켓몬끼리 겹치지 않도록 부드러운 분리
  ctrl.entries.forEach((other) => {
    if (other === entry || other.aiState === 'PLAYING' || other.aiState === 'RESTING') return;
    const dx = px - other.pos.x;
    const dz = pz - other.pos.z;
    const dist = Math.hypot(dx, dz);
    const minSep = 1.1;
    if (dist < minSep && dist > 0.001) {
      const push = (minSep - dist) * 0.5;
      px += (dx / dist) * push;
      pz += (dz / dist) * push;
    }
  });

  const lim = Math.max(2.5, ctrl.bounds - 0.85);
  entry.pos.x = Math.max(-lim, Math.min(lim, px));
  entry.pos.z = Math.max(-lim, Math.min(lim, pz));
}

export function finishPlayingToWander(ctrl, entry, exitX, exitZ) {
  const claimed = entry.claimed;
  let sx = exitX != null ? exitX : entry.pos.x;
  let sz = exitZ != null ? exitZ : entry.pos.z;

  if (exitX == null && claimed && claimed.meta) {
    const safeR = Math.max(claimed.meta.fw, claimed.meta.fd) * 0.5 + 0.72;
    const ang = Math.random() * Math.PI * 2;
    sx = claimed.meta.wx + Math.cos(ang) * safeR;
    sz = claimed.meta.wz + Math.sin(ang) * safeR;
  }

  ctrl._releaseEntrySlot(entry);
  entry.playCount += 1;

  const lim = Math.max(2.5, ctrl.bounds - 0.9);
  entry.pos.set(
    Math.max(-lim, Math.min(lim, sx)),
    0,
    Math.max(-lim, Math.min(lim, sz))
  );
  entry.velY = 0;
  entry.grounded = true;
  entry.root.rotation.x = 0;
  entry.root.rotation.z = 0;
  entry.scaleGroup.rotation.z = 0;

  // 놀이 횟수 도달 시 포켓몬 집으로 돌아가 휴식!
  if (entry.playCount >= entry.restAfterPlays) {
    if (sendEntryHome(ctrl, entry)) return;
  }

  pickWanderPoint(ctrl, entry);
  entry.aiState = 'WANDER';
  entry.stateTimer = 5.5;
}

export function stepNavigationState(ctrl, entry, step, t, camera) {
  let isMoving = false;
  let moveDx = 0;
  let moveDz = 0;

  if (entry.aiState === 'IDLE') {
    entry.stateTimer -= step;
    if (entry.stateTimer <= 0) {
      chooseNextActivity(ctrl, entry, false);
    }
  } else if (entry.aiState === 'GO_HOME') {
    entry.stateTimer -= step;
    const hs = entry.houseSlot;
    if (!hs || entry.stateTimer <= 0) {
      ctrl._releaseHouseSlot(entry);
      entry.aiState = 'IDLE';
      entry.stateTimer = 1.0;
    } else {
      const dx = entry.moveTarget.x - entry.pos.x;
      const dz = entry.moveTarget.z - entry.pos.z;
      const dist = Math.hypot(dx, dz);
      if (entry.goHomePhase === 'door' && dist <= 0.55) {
        entry.goHomePhase = 'bed';
        entry.moveTarget.set(hs.x, 0, hs.z);
      } else if (entry.goHomePhase === 'bed' && dist <= 0.35) {
        entry.aiState = 'RESTING';
        entry.stateTimer = 5.5 + Math.random() * 3.0;
        entry.pos.set(hs.x, hs.y, hs.z);
        entry.velY = 0;
        entry.grounded = true;
        ctrl._showBubble(entry, '💤', entry.stateTimer);
        ctrl._updateRestingMotion(entry, step, t, camera);
        return;
      } else {
        isMoving = true;
        const spd = entry.goHomePhase === 'bed' ? 2.1 : 2.5;
        const mv = Math.min(dist, spd * step);
        moveDx = (dx / dist) * mv;
        moveDz = (dz / dist) * mv;
        entry.pos.x += moveDx;
        entry.pos.z += moveDz;
        entry.walkPhase += step * 8.8;
        resolveWalkCollisions(ctrl, entry, null, entry.goHomePhase === 'bed');
      }
    }
  } else if (entry.aiState === 'EXIT_HOME') {
    entry.stateTimer -= step;
    const dx = entry.moveTarget.x - entry.pos.x;
    const dz = entry.moveTarget.z - entry.pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist <= 0.45 || entry.stateTimer <= 0) {
      // 집 밖으로 완전히 나온 뒤 바로 놀이터 기구로 출발!
      chooseNextActivity(ctrl, entry, true);
      return;
    }
    isMoving = true;
    const spd = 2.6;
    const mv = Math.min(dist, spd * step);
    moveDx = (dx / dist) * mv;
    moveDz = (dz / dist) * mv;
    entry.pos.x += moveDx;
    entry.pos.z += moveDz;
    entry.walkPhase += step * 9.5;
    resolveWalkCollisions(ctrl, entry, null, true);
  } else if (entry.aiState === 'MOVE_TO_ITEM') {
    entry.stateTimer -= step;
    const cl = entry.claimed;
    if (!cl || !ctrl.playgroundData || !ctrl.playgroundData.getItemRuntime(cl.uid) || entry.stateTimer <= 0) {
      ctrl._releaseEntrySlot(entry);
      entry.aiState = 'IDLE';
      entry.stateTimer = 1.0 + Math.random();
    } else {
      const dx = entry.moveTarget.x - entry.pos.x;
      const dz = entry.moveTarget.z - entry.pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= 0.65) {
        const inter = (cl.itemDef && cl.itemDef.interaction) || {};
        entry.aiState = 'PLAYING';
        entry.playElapsed = 0;
        entry.lastBurstAt = 0;
        entry.playDuration = (inter.duration || 6.0) + Math.random() * 2.2;
        ctrl._showBubble(entry, '✨', 1.6);
        ctrl._updatePlayingMotion(entry, step, t, camera);
        return;
      }
      isMoving = true;
      const spd = 2.65;
      const mv = Math.min(dist, spd * step);
      moveDx = (dx / dist) * mv;
      moveDz = (dz / dist) * mv;
      entry.pos.x += moveDx;
      entry.pos.z += moveDz;
      entry.walkPhase += step * 9.5;
      resolveWalkCollisions(ctrl, entry, cl.uid, false);
    }
  } else if (entry.aiState === 'WANDER') {
    entry.stateTimer -= step;
    const dx = entry.moveTarget.x - entry.pos.x;
    const dz = entry.moveTarget.z - entry.pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist <= 0.4 || entry.stateTimer <= 0) {
      entry.aiState = 'IDLE';
      entry.stateTimer = 1.2 + Math.random() * 1.8;
    } else {
      isMoving = true;
      const spd = 2.05;
      const mv = Math.min(dist, spd * step);
      moveDx = (dx / dist) * mv;
      moveDz = (dz / dist) * mv;
      entry.pos.x += moveDx;
      entry.pos.z += moveDz;
      entry.walkPhase += step * 8.2;
      resolveWalkCollisions(ctrl, entry, null, false);
    }
  }

  // 중력 & 착지
  entry.velY -= 22.0 * step;
  entry.pos.y += entry.velY * step;
  if (entry.pos.y <= 0) {
    entry.pos.y = 0;
    entry.velY = 0;
    entry.grounded = true;
  }

  if (isMoving && Math.hypot(moveDx, moveDz) > 0.001) {
    entry.yaw = lerpAngle(entry.yaw, Math.atan2(moveDx, moveDz), step * 9.5);
  } else if (!isMoving && ctrl.playerPivot) {
    const pdx = ctrl.playerPivot.position.x - entry.pos.x;
    const pdz = ctrl.playerPivot.position.z - entry.pos.z;
    if (Math.hypot(pdx, pdz) < 4.2) {
      entry.yaw = lerpAngle(entry.yaw, Math.atan2(pdx, pdz), step * 4.5);
    }
  }

  const walkHop = (!entry.is3D && isMoving && entry.grounded)
    ? Math.abs(Math.sin(entry.walkPhase)) * 0.2
    : 0;
  entry.root.position.set(entry.pos.x, entry.pos.y + walkHop, entry.pos.z);

  ctrl._applyVisualPose(entry, step, t, isMoving, null, camera);

  entry.shadow.visible = true;
  entry.shadow.position.set(entry.pos.x, 0.03, entry.pos.z);
  entry.shadow.scale.setScalar(Math.max(0.42, entry.baseScale * (1 - (entry.pos.y + walkHop) * 0.22)));
}
