/* =========================================================
 * js/town/police-fx.js · 경찰 수색 3D 연출(거대 그물 체포 · 메롱 도주/모자 낙하 · 빼꼼 힌트 · 방향 화살표)
 * - police-chase.js에서 분리된 순수 연출/투영 하위 모듈
 * ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import {
  buildPoliceHatMesh,
  buildCaptureNetMesh,
  buildSmokePuffGroup,
  disposePoliceObject
} from './police-3d.js?v=20261231c';

const _projVec = new THREE.Vector3();

export function createPoliceFxRunner() {
  let state = null; // { kind, t, dur, netMesh, smoke, droppedHat, fromPos, targetPos, onDone }

  function clear() {
    if (!state) return;
    if (state.netMesh) disposePoliceObject(state.netMesh);
    if (state.smoke && state.smoke.group) disposePoliceObject(state.smoke.group);
    if (state.droppedHat) disposePoliceObject(state.droppedHat);
    state = null;
  }

  function isActive() {
    return !!state;
  }

  function hasDroppedHat() {
    return !!(state && state.droppedHat);
  }

  function startCapture(engine, suspectActor, fallbackPos, onDone) {
    clear();
    const fromPos = engine.playerPivot.position.clone().add(new THREE.Vector3(0, 1.0, 0));
    const targetPos = suspectActor
      ? suspectActor.group.position.clone()
      : new THREE.Vector3(fallbackPos.x, 0, fallbackPos.z);

    const netMesh = buildCaptureNetMesh();
    netMesh.position.copy(fromPos);
    netMesh.scale.setScalar(0.35);
    engine.scene.add(netMesh);
    if (suspectActor) suspectActor.setBubble('😵 항복!', 'surrender');
    if (engine.heroRig) engine.heroRig.playAnim('cheer', 1.35);

    state = {
      kind: 'capture',
      t: 0,
      dur: 1.35,
      netMesh,
      smoke: null,
      droppedHat: null,
      fromPos,
      targetPos,
      onDone
    };
  }

  function startFlee(engine, suspectActor, fallbackPos, onDone) {
    clear();
    const targetPos = suspectActor
      ? suspectActor.group.position.clone()
      : new THREE.Vector3(fallbackPos.x, 0, fallbackPos.z);

    const smoke = buildSmokePuffGroup();
    smoke.group.position.copy(targetPos);
    engine.scene.add(smoke.group);
    if (suspectActor) suspectActor.setBubble('😜 메롱!', 'taunt');

    const droppedHat = buildPoliceHatMesh();
    const hp = engine.playerPivot.position;
    droppedHat.position.set(hp.x + 0.52, hp.y + 1.35, hp.z + 0.42);
    engine.scene.add(droppedHat);

    state = {
      kind: 'flee',
      t: 0,
      dur: 1.25,
      netMesh: null,
      smoke,
      droppedHat,
      fromPos: hp.clone(),
      targetPos,
      onDone
    };
  }

  function tick(dt, suspectActor) {
    if (!state) return false;
    state.t += dt;
    const p = Math.min(1, state.t / state.dur);

    if (state.kind === 'capture') {
      const flyP = Math.min(1, p / 0.42);
      if (state.netMesh) {
        state.netMesh.position.lerpVectors(state.fromPos, state.targetPos, flyP);
        state.netMesh.position.y += Math.sin(flyP * Math.PI) * 1.8 + 0.75 * flyP;
        state.netMesh.scale.setScalar(0.35 + flyP * 0.85);
        state.netMesh.rotation.y += dt * 5.2;
      }
      if (p > 0.45 && suspectActor) {
        const shrinkP = (p - 0.45) / 0.55;
        suspectActor.group.position.y = shrinkP * 4.5;
        suspectActor.group.rotation.y += dt * 14;
        suspectActor.group.scale.setScalar(Math.max(0.05, 1 - shrinkP * 0.92));
        if (state.netMesh) {
          state.netMesh.position.set(
            suspectActor.group.position.x,
            suspectActor.group.position.y + 0.65,
            suspectActor.group.position.z
          );
          state.netMesh.scale.setScalar(Math.max(0.08, 1.2 * (1 - shrinkP * 0.88)));
        }
      }
    } else if (state.kind === 'flee') {
      if (suspectActor) {
        suspectActor.body.rotation.y = Math.PI + Math.sin(state.t * 28) * 0.45;
        suspectActor.body.rotation.z = Math.sin(state.t * 24) * 0.28;
        suspectActor.group.scale.setScalar(Math.max(0.05, 1 - Math.max(0, (p - 0.55) / 0.45)));
      }
      if (state.smoke) {
        state.smoke.puffs.forEach((pf) => {
          pf.mesh.position.x += Math.cos(pf.ang) * pf.speed * dt;
          pf.mesh.position.z += Math.sin(pf.ang) * pf.speed * dt;
          pf.mesh.position.y += 1.45 * dt;
          pf.mesh.scale.setScalar(1 + p * 1.15);
        });
        state.smoke.mat.opacity = Math.max(0, 0.92 * (1 - p));
      }
      if (state.droppedHat) {
        const fallP = Math.min(1, p / 0.35);
        const bounce = p > 0.35 ? Math.abs(Math.sin((p - 0.35) * Math.PI * 3)) * 0.16 * (1 - p) : 0;
        state.droppedHat.position.y = Math.max(0.14, 1.35 * (1 - fallP * fallP) + 0.14 + bounce);
        state.droppedHat.rotation.z = fallP * 0.85;
        state.droppedHat.rotation.x = fallP * 0.4;
      }
    }

    if (p >= 1) {
      const done = state.onDone;
      clear();
      if (typeof done === 'function') done();
    }
    return true;
  }

  return { clear, isActive, hasDroppedHat, startCapture, startFlee, tick };
}

export function animateSuspectPeek(suspectActor, elapsed) {
  if (!suspectActor) return;
  const cycle = elapsed % 2.6;
  const peeking = cycle < 1.75;
  const bob = peeking ? Math.sin(elapsed * 7.5) * 0.12 + 0.16 : -0.14;
  suspectActor.body.position.y = suspectActor.baseBodyY + bob;
  suspectActor.body.rotation.y = Math.sin(elapsed * 2.6) * 0.55;
  suspectActor.bubbleSprite.visible = peeking;
  if (peeking) {
    suspectActor.bubbleSprite.position.y = suspectActor.bubbleBaseY + Math.sin(elapsed * 6.0) * 0.08;
  }
  suspectActor.ring.scale.setScalar(1 + Math.sin(elapsed * 5.2) * 0.09);
  suspectActor.ringMat.color.setHex(Math.sin(elapsed * 7.5) > 0 ? 0x3B82F6 : 0xEF4444);
}

export function computeEdgeArrowState(engine, suspectActor) {
  if (!engine || !suspectActor) return { visible: false };
  const sp = suspectActor.group.position;
  const hp = engine.playerPivot.position;
  const dist = Math.hypot(sp.x - hp.x, sp.z - hp.z);

  _projVec.set(sp.x, 1.35, sp.z).project(engine.camera);
  const behind = _projVec.z > 1;
  const nx = behind ? -_projVec.x : _projVec.x;
  const ny = behind ? -_projVec.y : _projVec.y;

  const vw = window.innerWidth || 390;
  const vh = window.innerHeight || 720;
  const onScreen = !behind && Math.abs(nx) < 0.78 && Math.abs(ny) < 0.72;
  if (onScreen && dist < 3.4) return { visible: false };

  const len = Math.hypot(nx, ny) || 1;
  const ux = nx / len;
  const uy = ny / len;
  const marginX = 42;
  const topPad = 175;
  const botPad = 165;
  const cx = vw * 0.5;
  const cy = (topPad + (vh - botPad)) * 0.5;
  const rx = Math.max(60, cx - marginX);
  const ry = Math.max(60, (vh - topPad - botPad) * 0.5);

  const scale = Math.min(rx / (Math.abs(ux) || 0.001), ry / (Math.abs(uy) || 0.001));
  return {
    visible: true,
    x: cx + ux * scale,
    y: cy - uy * scale,
    angleDeg: Math.atan2(ux, uy) * (180 / Math.PI),
    blinkSec: Math.max(0.22, Math.min(0.95, 0.18 + dist * 0.048))
  };
}

export function playPoliceSfx(kind) {
  try {
    const WA = window.WorldApp;
    const muted = !!(WA && WA.state && WA.state.get && WA.state.get().settings && WA.state.get().settings.muted);
    if (muted) return;
    if (kind === 'success') {
      if (window.MathBank && window.MathBank.sound) {
        window.MathBank.sound.playCorrect();
        if (window.MathBank.sound.burstConfetti) window.MathBank.sound.burstConfetti(28);
      }
    } else if (kind === 'fail') {
      if (window.MythRPG && window.MythRPG.audio && window.MythRPG.audio.playGentleWrong) {
        window.MythRPG.audio.playGentleWrong();
      } else if (window.MathBank && window.MathBank.sound) {
        window.MathBank.sound.playWrong();
      }
    } else if (window.MathBank && window.MathBank.sound) {
      window.MathBank.sound.playPop();
    }
  } catch (_) {}
}

export function bindSuspectCanvasTap(engine, opts) {
  if (!engine || !engine.renderer || !engine.renderer.domElement) return () => {};
  const el = engine.renderer.domElement;
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let downInfo = null;

  const onDown = (e) => {
    if (!opts.canTap()) return;
    downInfo = { id: e.pointerId, x: e.clientX, y: e.clientY };
  };
  const onUp = (e) => {
    if (!downInfo || e.pointerId !== downInfo.id) return;
    const distPx = Math.hypot(e.clientX - downInfo.x, e.clientY - downInfo.y);
    downInfo = null;
    if (distPx > 18 || !opts.canTap()) return;
    const actor = opts.getActor();
    if (!actor) return;

    const rect = el.getBoundingClientRect();
    ndc.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );
    raycaster.setFromCamera(ndc, engine.camera);
    if (raycaster.intersectObject(actor.group, true).length > 0) {
      const dist = Math.hypot(
        actor.group.position.x - engine.playerPivot.position.x,
        actor.group.position.z - engine.playerPivot.position.z
      );
      opts.onHit(dist);
    }
  };
  const onCancel = () => { downInfo = null; };

  el.addEventListener('pointerdown', onDown);
  el.addEventListener('pointerup', onUp);
  el.addEventListener('pointercancel', onCancel);
  return () => {
    el.removeEventListener('pointerdown', onDown);
    el.removeEventListener('pointerup', onUp);
    el.removeEventListener('pointercancel', onCancel);
  };
}

