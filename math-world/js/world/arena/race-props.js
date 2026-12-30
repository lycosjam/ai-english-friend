/* =========================================================
 * js/world/arena/race-props.js · 그랑프리 부스터 패드·바나나·기름·아이템 박스·투사체·카트 스폰
 * - buildBoostPadMesh, createRaceProps, createRaceRacers
 * - updateRaceItemBoxes, updateRaceProjectiles (wrapDeltaS & disposeObject3D 적용)
 * ========================================================= */
import * as THREE from '../../../vendor/three.module.js';
import { toonMat, disposeObject3D } from '../three-utils.js?v=20261207l';
import { buildMiniKartMesh } from './arena-vehicles.js?v=20261230a';
import {
  buildBananaPeelMesh,
  buildOilSlickMesh,
  buildItemBoxMesh,
  buildPokeballProjectileMesh,
  buildStarShieldMesh
} from './arena-items-3d.js?v=20261230a';
import { sampleCircuitTrack, wrapDeltaS } from './race-math.js?v=20261230a';

export function buildBoostPadMesh() {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.07, 2.5),
    toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.48 })
  );
  base.position.y = 0.04;
  g.add(base);
  const chevMat = toonMat(0xFFFFFF, { emissive: 0xFEF08A, emissiveIntensity: 0.7 });
  for (let i = 0; i < 2; i++) {
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.65, 0.76, 3), chevMat);
    c.rotation.x = Math.PI / 2;
    c.scale.set(1.2, 1.0, 0.2);
    c.position.set(0, 0.1, -0.45 + i * 0.95);
    g.add(c);
  }
  return g;
}

export function createRaceProps(root, track, cfg, itemCfg) {
  const perimeter = track.length;

  // 부스터 패드 5개
  const boostPadSpecs = [
    { u: 0.55, laneOff: 0 },     // 무지개 고가 다리 1
    { u: 0.62, laneOff: 0 },     // 무지개 고가 다리 2
    { u: 0.74, laneOff: -5.2 },  // 헤어핀 안쪽 지름길
    { u: 0.88, laneOff: -1.6 },  // 다운힐 1
    { u: 0.94, laneOff: 1.5 }    // 피니시 직선 2
  ];
  const boostPads = boostPadSpecs.map((spec) => {
    const sPos = spec.u * perimeter;
    const sp = sampleCircuitTrack(track, sPos);
    const padMesh = buildBoostPadMesh();
    padMesh.position.set(sp.x + sp.rx * spec.laneOff, sp.y + 0.02, sp.z + sp.rz * spec.laneOff);
    padMesh.rotation.order = 'YXZ';
    padMesh.rotation.set(sp.pitch, sp.yaw, 0);
    root.add(padMesh);
    return { s: sPos, laneOff: spec.laneOff, mesh: padMesh, cooldown: 0 };
  });

  // 바나나 껍질 20개 & 드롭 바나나 관리
  const bananas = [];
  const addBananaAtS = (rawS, laneOff, isDropped = false) => {
    const s = ((rawS % perimeter) + perimeter) % perimeter;
    const clampedOff = Math.max(-3.6, Math.min(3.6, laneOff));
    const sp = sampleCircuitTrack(track, s);
    const mesh = buildBananaPeelMesh();
    mesh.position.set(sp.x + sp.rx * clampedOff, sp.y + 0.02, sp.z + sp.rz * clampedOff);
    mesh.rotation.order = 'YXZ';
    mesh.rotation.set(sp.pitch, sp.yaw, 0);
    root.add(mesh);
    const entry = { s, laneOff: clampedOff, mesh, active: true, respawnTimer: 0, cooldown: 0, isDropped };
    bananas.push(entry);
    if (isDropped) {
      const droppedOnly = bananas.filter((b) => b.isDropped);
      if (droppedOnly.length > itemCfg.maxDroppedBananas) {
        const old = droppedOnly[0];
        const idx = bananas.indexOf(old);
        if (idx >= 0) bananas.splice(idx, 1);
        if (old.mesh && old.mesh.parent) old.mesh.parent.remove(old.mesh);
        if (old.mesh) disposeObject3D(old.mesh);
      }
    }
    return entry;
  };

  const preBananaSpecs = [
    [0.06, 2.2], [0.11, -2.0], [0.16, 0.8], [0.21, -2.4], [0.26, 2.1],
    [0.31, -0.8], [0.35, 2.3], [0.39, -2.2], [0.44, 0.4], [0.48, 2.5],
    [0.53, -2.4], [0.59, 2.4], [0.65, -1.8], [0.71, 1.9], [0.76, -2.2],
    [0.81, 0.6], [0.85, -2.3], [0.90, 2.1], [0.93, -1.4], [0.97, 0.2]
  ];
  preBananaSpecs.forEach(([u, off]) => addBananaAtS(u * perimeter, off, false));

  // 기름 웅덩이 6개
  const oilSlicks = [
    [0.14, 0.0], [0.29, 1.8], [0.46, -1.6], [0.69, 0.4], [0.83, 1.9], [0.92, -0.8]
  ].map(([u, off]) => {
    const s = u * perimeter;
    const sp = sampleCircuitTrack(track, s);
    const mesh = buildOilSlickMesh();
    mesh.position.set(sp.x + sp.rx * off, sp.y + 0.015, sp.z + sp.rz * off);
    mesh.rotation.order = 'YXZ';
    mesh.rotation.set(sp.pitch, sp.yaw, 0);
    root.add(mesh);
    return { s, laneOff: off, mesh };
  });

  // ? 아이템 박스 6줄 × 3개
  const itemBoxes = [];
  [0.09, 0.24, 0.40, 0.56, 0.72, 0.87].forEach((u) => {
    const s = u * perimeter;
    const sp = sampleCircuitTrack(track, s);
    [-2.5, 0, 2.5].forEach((laneOff) => {
      const built = buildItemBoxMesh();
      built.group.position.set(sp.x + sp.rx * laneOff, sp.y + 0.02, sp.z + sp.rz * laneOff);
      built.group.rotation.y = sp.yaw;
      root.add(built.group);
      itemBoxes.push({ s, laneOff, mesh: built.group, box: built.box, core: built.core, respawnTimer: 0 });
    });
  });

  const projectiles = [];
  const spawnPokeballProjectile = (ownerIsHero, ownerAi, startS, startOff, targetAi = null) => {
    const built = buildPokeballProjectileMesh(!ownerIsHero);
    const sp = sampleCircuitTrack(track, startS);
    built.group.position.set(sp.x + sp.rx * startOff, sp.y, sp.z + sp.rz * startOff);
    root.add(built.group);
    projectiles.push({
      ownerIsHero,
      ownerAi,
      targetAi,
      s: startS,
      totalDistTraveled: 0,
      laneOff: startOff,
      speed: ownerIsHero ? itemCfg.pokeballSpeedHero : itemCfg.pokeballSpeedAi,
      life: itemCfg.pokeballLifeSec,
      mesh: built.group,
      ball: built.ball,
      ring: built.ring
    });
  };

  return {
    boostPads,
    bananas,
    oilSlicks,
    itemBoxes,
    projectiles,
    addBananaAtS,
    spawnPokeballProjectile
  };
}

export function createRaceRacers(root, cfg, petIds, factories) {
  const { createArenaPokemonActor, createEmojiBubbleSprite } = factories;

  const heroKart = buildMiniKartMesh(cfg.kartColors[0]);
  heroKart.group.rotation.order = 'YXZ';
  root.add(heroKart.group);

  const heroStarShield = buildStarShieldMesh();
  root.add(heroStarShield.group);

  const heroBubble = createEmojiBubbleSprite('😵');
  heroBubble.sprite.visible = false;
  root.add(heroBubble.sprite);

  const aiRacers = petIds.slice(0, 3).map((pid, idx) => {
    const laneOffset = cfg.aiLaneOffsets[idx % cfg.aiLaneOffsets.length];
    const holder = new THREE.Group();
    holder.rotation.order = 'YXZ';
    const kart = buildMiniKartMesh(cfg.kartColors[idx + 1] || 0x38BDF8);
    const actor = createArenaPokemonActor(pid, { scale: 0.72 });
    actor.group.position.set(0, 0.44, -0.05);
    holder.add(kart.group, actor.group);
    root.add(holder);

    return {
      isHero: false,
      id: pid,
      name: actor.name,
      actor,
      kart,
      holder,
      laneOffset,
      targetLaneOffset: laneOffset,
      baseSpeed: cfg.baseSpeed * (0.94 + idx * 0.04),
      s: -2.0 - idx * 1.1,
      totalDist: 0,
      dodgeCd: 0,
      spinTimer: 0,
      spinDuration: cfg.spinOutSec,
      boostTimer: 0,
      graceTimer: 0,
      itemCd: 5.5 + idx * 2.8,
      finished: false,
      finishTime: null
    };
  });

  return { heroKart, heroStarShield, heroBubble, aiRacers };
}

export function updateRaceItemBoxes(itemBoxes, dt, elapsed) {
  for (const ib of itemBoxes) {
    if (ib.respawnTimer > 0) {
      ib.respawnTimer = Math.max(0, ib.respawnTimer - dt);
      if (ib.respawnTimer === 0) ib.mesh.visible = true;
    } else {
      ib.box.rotation.y = elapsed * 2.0;
      ib.box.rotation.x = Math.sin(elapsed * 1.5) * 0.2;
      ib.box.position.y = 1.25 + Math.sin(elapsed * 3.8 + ib.s) * 0.16;
      ib.core.rotation.y = -elapsed * 3.4;
      ib.core.position.y = ib.box.position.y;
    }
  }
}

export function updateRaceProjectiles(projectiles, dt, track, hero, aiRacers, itemCfg, callbacks) {
  const { playSound, spawnBurst, onToast, applyHeroSpinOut } = callbacks;
  const perimeter = track.length;

  for (let i = projectiles.length - 1; i >= 0; i--) {
    const pr = projectiles[i];
    pr.life -= dt;
    pr.s += pr.speed * dt;
    pr.totalDistTraveled += pr.speed * dt;

    if (pr.ownerIsHero) {
      if (pr.targetAi && !pr.targetAi.finished) {
        pr.laneOff += (pr.targetAi.laneOffset - pr.laneOff) * Math.min(1, dt * 4.5);
      }
    } else {
      const behindDist = wrapDeltaS(hero.s, pr.s, perimeter);
      if (behindDist > 0 && behindDist < 38) {
        pr.laneOff += Math.max(-2.6, Math.min(2.6, hero.lateralOffset - pr.laneOff)) * dt * 1.1;
      }
    }
    pr.laneOff = Math.max(-3.6, Math.min(3.6, pr.laneOff));

    const psp = sampleCircuitTrack(track, pr.s);
    const px = psp.x + psp.rx * pr.laneOff;
    const pz = psp.z + psp.rz * pr.laneOff;
    pr.mesh.position.set(px, psp.y, pz);
    pr.ball.rotation.x += dt * 14;
    pr.ring.rotation.z += dt * 8;

    let consumed = pr.life <= 0;
    if (!consumed && pr.ownerIsHero) {
      for (const ai of aiRacers) {
        if (ai.finished || ai.graceTimer > 0) continue;
        if (Math.abs(wrapDeltaS(ai.s, pr.s, perimeter)) < 2.1 && Math.abs(ai.laneOffset - pr.laneOff) < 1.8) {
          ai.spinTimer = ai.spinDuration;
          ai.graceTimer = 2.0;
          ai.actor.showBubble('😵', 1.2);
          playSound('correct');
          spawnBurst(px, psp.y + 0.9, pz, 0xEF4444, 14);
          if (onToast) onToast(`🔴 ${ai.name}에게 몬스터볼 명중!`);
          consumed = true;
          break;
        }
      }
    } else if (!consumed && !pr.ownerIsHero) {
      if (Math.abs(wrapDeltaS(hero.s, pr.s, perimeter)) < 1.9 && Math.abs(hero.lateralOffset - pr.laneOff) < 1.45) {
        if (hero.starTimer > 0) {
          spawnBurst(px, psp.y + 0.8, pz, 0xFACC15, 12);
          consumed = true;
        } else if (applyHeroSpinOut('🔴 몬스터볼에 맞았어요! 빙글빙글~', '😵')) {
          hero.graceTimer = itemCfg.heroPokeballGraceSec;
          consumed = true;
        }
      }
    }

    if (consumed) {
      if (pr.mesh.parent) pr.mesh.parent.remove(pr.mesh);
      disposeObject3D(pr.mesh);
      projectiles.splice(i, 1);
    }
  }
}
