/* =========================================================
 * js/world/engine/world-playground-ride.js
 * - 영웅 캐릭터 놀이기구 9종 탑승 · 포켓몬 집 휴식 물리 및 포즈 애니메이션
 * - WorldEngine3D 인스턴스(engine)를 첫 인자로 받는 순수 위임 모듈 (순환 import 없음)
 * ========================================================= */
import * as THREE from '../../../vendor/three.module.js';

const _tmpVec3 = new THREE.Vector3();

export function resetHeroRigLimbs(engine) {
  if (!engine.heroRig) return;
  if (engine.heroRig.legL) engine.heroRig.legL.rotation.x = 0;
  if (engine.heroRig.legR) engine.heroRig.legR.rotation.x = 0;
  if (engine.heroRig.armL) engine.heroRig.armL.rotation.x = 0;
  if (engine.heroRig.armR) engine.heroRig.armR.rotation.x = 0;
  if (engine.heroRig.bodyBounce) {
    engine.heroRig.bodyBounce.position.y = 0;
    engine.heroRig.bodyBounce.rotation.x = 0;
  }
  engine.playerPivot.rotation.x = 0;
  engine.playerPivot.rotation.z = 0;
}

export function startHeroPlaygroundItem(engine, uid) {
  if (engine.mode !== 'playground' || !engine.playgroundData || engine.playgroundBuildMode) return false;
  if (engine.heroPlayState && engine.heroPlayState.uid === uid) return true;
  engine.exitHeroPlaygroundItem(true);

  const claimed = engine.playgroundData.claimItemSlot(uid, 'hero');
  if (!claimed) {
    if (engine.cb.onToast) engine.cb.onToast('🎈 친구들이 가득 타고 있어요! 잠시 뒤 타 보자!');
    return false;
  }

  const inter = (claimed.itemDef && claimed.itemDef.interaction) || {};
  const type = inter.type || 'sit';
  engine.heroPlayState = {
    uid: claimed.uid,
    itemId: claimed.itemId,
    itemDef: claimed.itemDef,
    slot: claimed,
    meta: claimed.meta,
    animParts: claimed.animParts,
    type,
    t: 0,
    lastBurstT: 0,
    savedExitX: engine.playerPivot.position.x,
    savedExitZ: engine.playerPivot.position.z
  };

  engine.velY = 0;
  engine.grounded = true;
  engine.spawnBurst(claimed.x, claimed.y + 0.4, claimed.z, claimed.itemDef.accentColor || 0xFACC15, 10);
  if (window.MathBank && window.MathBank.sound) {
    try { window.MathBank.sound.playPop(); } catch (_) {}
  }
  engine._updateProximityUI();
  return true;
}

export function startHeroHouseRest(engine) {
  if (engine.mode !== 'playground' || !engine.playgroundData || engine.playgroundBuildMode) return false;
  if (engine.heroPlayState && engine.heroPlayState.isHouse) return true;
  engine.exitHeroPlaygroundItem(true);

  const slot = engine.playgroundData.claimHouseRestSlot ? engine.playgroundData.claimHouseRestSlot('hero') : null;
  if (!slot) return false;

  engine.heroPlayState = {
    isHouse: true,
    uid: '__house__',
    itemId: 'pokemon_house',
    itemDef: { name: '포켓몬 집', accentColor: 0xFACC15, interaction: { type: 'lounge', surfaceY: slot.y } },
    slot,
    meta: { wx: slot.houseWx, wz: slot.houseWz, fw: 3.6, fd: 3.5, exitPos: slot.doorPos },
    animParts: null,
    type: 'lounge',
    t: 0,
    lastBurstT: 0,
    savedExitX: slot.doorPos ? slot.doorPos.x : engine.playerPivot.position.x,
    savedExitZ: slot.doorPos ? slot.doorPos.z : engine.playerPivot.position.z
  };

  engine.velY = 0;
  engine.grounded = true;
  engine.spawnBurst(slot.x, slot.y + 0.45, slot.z, 0xFACC15, 10);
  if (window.MathBank && window.MathBank.sound) {
    try { window.MathBank.sound.playPop(); } catch (_) {}
  }
  engine._updateProximityUI();
  return true;
}

export function exitHeroPlaygroundItem(engine, silent = false) {
  if (!engine.heroPlayState) return false;
  const st = engine.heroPlayState;
  engine.heroPlayState = null;

  if (engine.playgroundData) {
    engine.playgroundData.releaseItemSlot(st.uid, 'hero');
  }
  engine._resetHeroRigLimbs();

  let ex = st.savedExitX;
  let ez = st.savedExitZ;
  if (st.type === 'slide' && st.meta && st.meta.exitPos) {
    ex = st.meta.exitPos.x;
    ez = st.meta.exitPos.z;
  } else if (st.meta) {
    // 기구 바깥쪽 안전 좌표로 살짝 이동 (충돌 박스 끼임 방지)
    const dx = ex - st.meta.wx;
    const dz = ez - st.meta.wz;
    const dist = Math.hypot(dx, dz);
    const safeDist = Math.max(st.meta.fw, st.meta.fd) * 0.5 + 0.65;
    if (dist < safeDist) {
      if (dist > 0.05) {
        ex = st.meta.wx + (dx / dist) * safeDist;
        ez = st.meta.wz + (dz / dist) * safeDist;
      } else {
        ex = st.meta.wx;
        ez = st.meta.wz + safeDist;
      }
    }
  }

  const lim = (engine.playgroundData && engine.playgroundData.bounds) || 11.4;
  engine.playerPivot.position.set(
    Math.max(-lim, Math.min(lim, ex)),
    0,
    Math.max(-lim, Math.min(lim, ez))
  );
  engine.velY = 0;
  engine.grounded = true;
  if (!silent) engine._updateProximityUI();
  return true;
}

export function updateHeroPlaygroundRide(engine, dt, elapsed) {
  const st = engine.heroPlayState;
  if (!st || !engine.playgroundData) return;

  if (!st.isHouse) {
    const rt = engine.playgroundData.getItemRuntime(st.uid);
    if (!rt || !rt.built || !rt.built.group.visible) {
      engine.exitHeroPlaygroundItem();
      return;
    }
  }

  st.t += dt;
  const slot = st.slot;
  const inter = (st.itemDef && st.itemDef.interaction) || {};
  const rig = engine.heroRig;

  if (st.type === 'bounce') {
    const surfaceY = inter.surfaceY || 0.44;
    const jumpH = inter.jumpHeight || 1.35;
    const s = Math.sin(st.t * 4.8);
    const yOff = Math.abs(s) * jumpH;
    engine.playerPivot.position.set(slot.x, surfaceY + yOff, slot.z);
    engine.playerPivot.rotation.y = slot.faceAngle + Math.sin(st.t * 1.4) * 0.35;
    engine.playerShadow.visible = true;
    engine.playerShadow.position.set(slot.x, surfaceY + 0.03, slot.z);
    engine.playerShadow.scale.setScalar(Math.max(0.4, 1 - yOff * 0.32));

    rig.update(dt);
    if (rig.armL) rig.armL.rotation.x = -2.2 + Math.abs(s) * 0.6;
    if (rig.armR) rig.armR.rotation.x = -2.2 + Math.abs(s) * 0.6;
    if (rig.legL) rig.legL.rotation.x = Math.abs(s) * 0.45;
    if (rig.legR) rig.legR.rotation.x = -Math.abs(s) * 0.45;

    if (Math.abs(s) < 0.14 && st.t - st.lastBurstT > 0.55) {
      st.lastBurstT = st.t;
      engine.spawnBurst(slot.x, surfaceY + 0.08, slot.z, 0x38BDF8, 6);
      if (window.MythRPG && window.MythRPG.audio) window.MythRPG.audio.playJump();
    }
    return;
  }

  if (st.type === 'slide' && st.meta && st.meta.climbStart && st.meta.topPos && st.meta.slideEnd && st.meta.exitPos) {
    const pClimb = st.meta.climbStart;
    const pTop = st.meta.topPos;
    const pEnd = st.meta.slideEnd;
    const pExit = st.meta.exitPos;
    const faceFwd = st.meta.rotRad;
    rig.update(dt);

    if (st.t < 1.35) {
      const u = st.t / 1.35;
      engine.playerPivot.position.set(
        pClimb.x + (pTop.x - pClimb.x) * u,
        pClimb.y + (pTop.y - pClimb.y) * u,
        pClimb.z + (pTop.z - pClimb.z) * u
      );
      engine.playerPivot.rotation.y = faceFwd;
      const sw = Math.sin(st.t * 14);
      if (rig.legL) rig.legL.rotation.x = sw * 0.65;
      if (rig.legR) rig.legR.rotation.x = -sw * 0.65;
      if (rig.armL) rig.armL.rotation.x = -sw * 0.55;
      if (rig.armR) rig.armR.rotation.x = sw * 0.55;
    } else if (st.t < 1.68) {
      engine.playerPivot.position.set(pTop.x, pTop.y, pTop.z);
      engine.playerPivot.rotation.y = faceFwd;
      if (rig.armL) rig.armL.rotation.x = -1.9;
      if (rig.armR) rig.armR.rotation.x = -1.9;
    } else if (st.t < 2.9) {
      const u = (st.t - 1.68) / 1.22;
      const ease = u * u * (3 - 2 * u);
      engine.playerPivot.position.set(
        pTop.x + (pEnd.x - pTop.x) * ease,
        pTop.y + (pEnd.y - pTop.y) * ease,
        pTop.z + (pEnd.z - pTop.z) * ease
      );
      engine.playerPivot.rotation.y = faceFwd;
      engine.playerPivot.rotation.x = -0.35;
      if (rig.legL) rig.legL.rotation.x = -1.1;
      if (rig.legR) rig.legR.rotation.x = -1.1;
      if (rig.armL) rig.armL.rotation.x = -2.1;
      if (rig.armR) rig.armR.rotation.x = -2.1;
    } else if (st.t < 3.35) {
      const u = (st.t - 2.9) / 0.45;
      engine.playerPivot.position.set(
        pEnd.x + (pExit.x - pEnd.x) * u,
        pEnd.y * (1 - u) + Math.sin(u * Math.PI) * 0.25,
        pEnd.z + (pExit.z - pEnd.z) * u
      );
      engine.playerPivot.rotation.y = faceFwd;
      engine.playerPivot.rotation.x = 0;
    } else {
      engine.spawnBurst(pExit.x, 0.45, pExit.z, 0xFACC15, 14);
      engine.exitHeroPlaygroundItem();
      engine.heroRig.playAnim('cheer', 0.65);
      return;
    }
    engine.playerShadow.visible = true;
    engine.playerShadow.position.set(engine.playerPivot.position.x, 0.04, engine.playerPivot.position.z);
    engine.playerShadow.scale.setScalar(Math.max(0.45, 1 - engine.playerPivot.position.y * 0.28));
    return;
  }

  if (st.type === 'swing') {
    const seatIdx = typeof slot.seatIndex === 'number' ? slot.seatIndex : 0;
    const pivots = st.animParts && st.animParts.seatPivots;
    const pivot = pivots && pivots[seatIdx];
    const drop = inter.seatDrop || 1.56;
    if (pivot) {
      pivot.updateMatrixWorld(true);
      _tmpVec3.set(0, -drop + 0.06, 0);
      pivot.localToWorld(_tmpVec3);
      engine.playerPivot.position.copy(_tmpVec3);
      const angle = (st.animParts.seatAngles && st.animParts.seatAngles[seatIdx]) || 0;
      engine.playerPivot.rotation.y = slot.faceAngle;
      engine.playerPivot.rotation.x = angle * 0.55;
    } else {
      engine.playerPivot.position.set(slot.x, slot.y, slot.z);
      engine.playerPivot.rotation.y = slot.faceAngle;
    }
    engine.playerShadow.visible = true;
    engine.playerShadow.position.set(engine.playerPivot.position.x, 0.04, engine.playerPivot.position.z);
    engine.playerShadow.scale.setScalar(0.75);

    rig.update(dt);
    if (rig.legL) rig.legL.rotation.x = -1.15;
    if (rig.legR) rig.legR.rotation.x = -1.15;
    if (rig.armL) rig.armL.rotation.x = -0.75;
    if (rig.armR) rig.armR.rotation.x = -0.75;
    return;
  }

  if (st.type === 'seesaw') {
    const seatIdx = typeof slot.seatIndex === 'number' ? slot.seatIndex : 0;
    const anchors = st.animParts && st.animParts.seatAnchors;
    const anchor = anchors && anchors[seatIdx];
    if (anchor) {
      anchor.updateMatrixWorld(true);
      _tmpVec3.set(0, -0.04, 0);
      anchor.localToWorld(_tmpVec3);
      engine.playerPivot.position.copy(_tmpVec3);
    } else {
      engine.playerPivot.position.set(slot.x, slot.y - 0.04, slot.z);
    }
    engine.playerPivot.rotation.y = slot.faceAngle;
    engine.playerPivot.rotation.x = 0;
    engine.playerShadow.visible = true;
    engine.playerShadow.position.set(engine.playerPivot.position.x, 0.04, engine.playerPivot.position.z);
    engine.playerShadow.scale.setScalar(Math.max(0.5, 0.9 - engine.playerPivot.position.y * 0.25));

    rig.update(dt);
    if (rig.legL) rig.legL.rotation.x = -1.15;
    if (rig.legR) rig.legR.rotation.x = -1.15;
    if (rig.armL) rig.armL.rotation.x = -0.9;
    if (rig.armR) rig.armR.rotation.x = -0.9;

    if (st.t - st.lastBurstT > 1.5) {
      st.lastBurstT = st.t;
      engine.spawnBurst(engine.playerPivot.position.x, engine.playerPivot.position.y + 0.35, engine.playerPivot.position.z, 0xF97316, 6);
    }
    return;
  }

  if (st.type === 'spin') {
    const seatIdx = typeof slot.seatIndex === 'number' ? slot.seatIndex : 0;
    const anchors = st.animParts && st.animParts.seatAnchors;
    const anchor = anchors && anchors[seatIdx];
    const spinAng = (st.animParts && st.animParts.spinAngle) || 0;
    if (anchor) {
      anchor.updateMatrixWorld(true);
      _tmpVec3.set(0, -0.04, 0);
      anchor.localToWorld(_tmpVec3);
      engine.playerPivot.position.copy(_tmpVec3);
    } else {
      engine.playerPivot.position.set(slot.x, slot.y, slot.z);
    }
    engine.playerPivot.rotation.y = slot.faceAngle + spinAng;
    engine.playerPivot.rotation.x = -0.08;
    engine.playerShadow.visible = true;
    engine.playerShadow.position.set(engine.playerPivot.position.x, 0.29, engine.playerPivot.position.z);
    engine.playerShadow.scale.setScalar(0.82);

    rig.update(dt);
    if (rig.legL) rig.legL.rotation.x = -1.1;
    if (rig.legR) rig.legR.rotation.x = -1.1;
    if (rig.armL) rig.armL.rotation.x = -1.25;
    if (rig.armR) rig.armR.rotation.x = -1.25;

    if (st.t - st.lastBurstT > 1.25) {
      st.lastBurstT = st.t;
      const cols = [0x8B5CF6, 0x38BDF8, 0xFACC15, 0xF472B6];
      engine.spawnBurst(engine.playerPivot.position.x, engine.playerPivot.position.y + 0.35, engine.playerPivot.position.z, cols[Math.floor(elapsed * 3) % cols.length], 6);
    }
    return;
  }

  if (st.type === 'rock') {
    const anchor = st.animParts && st.animParts.seatAnchor;
    const rockAng = (st.animParts && st.animParts.rockAngle) || 0;
    if (anchor) {
      anchor.updateMatrixWorld(true);
      _tmpVec3.set(0, -0.04, 0);
      anchor.localToWorld(_tmpVec3);
      engine.playerPivot.position.copy(_tmpVec3);
    } else {
      engine.playerPivot.position.set(slot.x, slot.y, slot.z);
    }
    engine.playerPivot.rotation.y = slot.faceAngle;
    engine.playerPivot.rotation.x = rockAng * 0.65;
    engine.playerShadow.visible = true;
    engine.playerShadow.position.set(engine.playerPivot.position.x, 0.09, engine.playerPivot.position.z);
    engine.playerShadow.scale.setScalar(0.75);

    rig.update(dt);
    if (rig.legL) rig.legL.rotation.x = -0.95;
    if (rig.legR) rig.legR.rotation.x = -0.95;
    if (rig.armL) rig.armL.rotation.x = -1.0;
    if (rig.armR) rig.armR.rotation.x = -1.0;

    if (st.t - st.lastBurstT > 1.35) {
      st.lastBurstT = st.t;
      engine.spawnBurst(engine.playerPivot.position.x, engine.playerPivot.position.y + 0.4, engine.playerPivot.position.z, 0xFACC15, 6);
    }
    return;
  }

  if (st.type === 'carousel') {
    const seatIdx = typeof slot.seatIndex === 'number' ? slot.seatIndex : 0;
    const anchors = st.animParts && st.animParts.seatAnchors;
    const anchor = anchors && anchors[seatIdx];
    const spinAng = (st.animParts && st.animParts.spinAngle) || 0;
    if (anchor) {
      anchor.updateMatrixWorld(true);
      _tmpVec3.set(0, -0.04, 0);
      anchor.localToWorld(_tmpVec3);
      engine.playerPivot.position.copy(_tmpVec3);
    } else {
      engine.playerPivot.position.set(slot.x, slot.y, slot.z);
    }
    engine.playerPivot.rotation.y = slot.faceAngle + spinAng;
    engine.playerPivot.rotation.x = 0;
    engine.playerShadow.visible = true;
    engine.playerShadow.position.set(engine.playerPivot.position.x, 0.31, engine.playerPivot.position.z);
    engine.playerShadow.scale.setScalar(Math.max(0.45, 0.88 - (engine.playerPivot.position.y - 0.31) * 0.25));

    rig.update(dt);
    if (rig.legL) rig.legL.rotation.x = -0.95;
    if (rig.legR) rig.legR.rotation.x = -0.95;
    if (rig.armL) rig.armL.rotation.x = -0.92;
    if (rig.armR) rig.armR.rotation.x = -0.92;

    if (st.t - st.lastBurstT > 1.45) {
      st.lastBurstT = st.t;
      const cols = [0xEC4899, 0xFACC15, 0x38BDF8, 0xFFFFFF];
      engine.spawnBurst(engine.playerPivot.position.x, engine.playerPivot.position.y + 0.45, engine.playerPivot.position.z, cols[Math.floor(elapsed * 2) % cols.length], 6);
    }
    return;
  }

  if (st.type === 'swim') {
    const baseY = inter.surfaceY || 0.24;
    const bob = Math.sin(st.t * 4.4) * 0.12;
    engine.playerPivot.position.set(slot.x, baseY + bob, slot.z);
    engine.playerPivot.rotation.y = slot.faceAngle + Math.sin(st.t * 1.9) * 0.45;
    engine.playerShadow.visible = false;

    rig.update(dt);
    if (rig.armL) rig.armL.rotation.x = -1.6 + Math.sin(st.t * 7.2) * 0.45;
    if (rig.armR) rig.armR.rotation.x = -1.6 - Math.sin(st.t * 7.2) * 0.45;
    if (rig.legL) rig.legL.rotation.x = -0.8;
    if (rig.legR) rig.legR.rotation.x = -0.8;

    if (st.t - st.lastBurstT > 1.25) {
      st.lastBurstT = st.t;
      const cols = [0xEC4899, 0xFACC15, 0x38BDF8, 0x4ADE80];
      engine.spawnBurst(slot.x, baseY + 0.35, slot.z, cols[Math.floor(elapsed * 3) % cols.length], 5);
    }
    return;
  }

  if (st.type === 'sit') {
    engine.playerPivot.position.set(slot.x, slot.y - 0.1, slot.z);
    engine.playerPivot.rotation.y = slot.faceAngle;
    engine.playerShadow.visible = true;
    engine.playerShadow.position.set(slot.x, 0.04, slot.z);
    engine.playerShadow.scale.setScalar(0.85);

    rig.update(dt);
    if (rig.legL) rig.legL.rotation.x = -1.2;
    if (rig.legR) rig.legR.rotation.x = -1.2;
    if (rig.armL) rig.armL.rotation.x = -0.25 + Math.sin(st.t * 2.2) * 0.08;
    if (rig.armR) rig.armR.rotation.x = -0.25 - Math.sin(st.t * 2.2) * 0.08;
    return;
  }

  // lounge
  const baseY = inter.surfaceY || 0.06;
  engine.playerPivot.position.set(slot.x, baseY, slot.z);
  engine.playerPivot.rotation.y = slot.faceAngle + Math.sin(st.t * 1.5) * 0.25;
  engine.playerShadow.visible = true;
  engine.playerShadow.position.set(slot.x, baseY + 0.02, slot.z);
  engine.playerShadow.scale.setScalar(0.95);
  rig.update(dt);
  if (rig.legL) rig.legL.rotation.x = -1.05;
  if (rig.legR) rig.legR.rotation.x = -1.05;
  if (rig.armL) rig.armL.rotation.x = -0.6 + Math.sin(st.t * 3.2) * 0.22;
  if (rig.armR) rig.armR.rotation.x = -0.6 - Math.sin(st.t * 3.2) * 0.22;
}
