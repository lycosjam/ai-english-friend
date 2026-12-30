/* =========================================================
 * js/world/arena/sled-props.js · 눈썰매 인터랙티브 소품·장애물·아이템 박스·투사체 빌더 & 배치
 * - 별 픽업, 깃발 게이트, 빙판 가속존, 무지개 점프대, 장애물, 구르는 눈덩이, 바나나, 아이템 박스
 * - 투사체 스폰/업데이트 및 disposeObject3D 누수 방지 해제
 * ========================================================= */
import * as THREE from '../../../vendor/three.module.js';
import { toonMat, disposeObject3D } from '../three-utils.js?v=20261207l';
import {
  buildBananaPeelMesh,
  buildItemBoxMesh,
  buildPokeballProjectileMesh
} from './arena-items-3d.js?v=20261230a';
import {
  getSledCenterX,
  getSlopeY,
  getSledPitch,
  getSledYaw
} from './sled-math.js?v=20261230a';

export function buildStarPickupMesh() {
  const g = new THREE.Group();
  const gem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.55, 0),
    toonMat(0x38BDF8, { emissive: 0x0EA5E9, emissiveIntensity: 0.65, rough: 0.25 })
  );
  const core = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.32, 0),
    toonMat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.72 })
  );
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.68, 0.06, 8, 16),
    toonMat(0xFEF08A, { emissive: 0xF59E0B, emissiveIntensity: 0.5 })
  );
  g.add(gem, core, ring);
  return { group: g, gem, ring };
}

export function buildFlagGateMesh(colorHex = 0xEF4444) {
  const g = new THREE.Group();
  const poleMat = toonMat(0xFFFFFF, { rough: 0.4 });
  const bannerMat = toonMat(colorHex, { emissive: colorHex, emissiveIntensity: 0.25 });
  const pL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.8, 8), poleMat);
  pL.position.set(-1.3, 1.4, 0);
  const pR = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.8, 8), poleMat);
  pR.position.set(1.3, 1.4, 0);
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.78, 0.42, 0.14), bannerMat);
  top.position.set(0, 2.65, 0);
  const ringPad = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 0.06, 1.25),
    toonMat(colorHex, { emissive: colorHex, emissiveIntensity: 0.35, transparent: true, opacity: 0.65 })
  );
  ringPad.position.set(0, 0.05, 0);
  g.add(pL, pR, top, ringPad);
  return g;
}

export function buildIceBoostZoneMesh() {
  const g = new THREE.Group();
  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(2.55, 0.07, 4.8),
    toonMat(0x0EA5E9, { emissive: 0x38BDF8, emissiveIntensity: 0.72, rough: 0.15, transparent: true, opacity: 0.88 })
  );
  pad.position.y = 0.04;
  g.add(pad);
  const chevMat = toonMat(0xFFFFFF, { emissive: 0xE0F2FE, emissiveIntensity: 0.8 });
  for (let i = 0; i < 3; i++) {
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.76, 3), chevMat);
    c.rotation.x = -Math.PI / 2;
    c.scale.set(1.2, 1.0, 0.2);
    c.position.set(0, 0.11, 1.4 - i * 1.4);
    g.add(c);
  }
  return g;
}

export function buildRainbowRampMesh() {
  const g = new THREE.Group();
  const cols = [0xEF4444, 0xF97316, 0xFACC15, 0x22C55E, 0x38BDF8, 0xA855F7];
  const totalLen = 2.9;
  const segLen = totalLen / cols.length;
  for (let i = 0; i < cols.length; i++) {
    const h = 0.24 + i * 0.18;
    const mat = toonMat(cols[i], { emissive: cols[i], emissiveIntensity: 0.24 });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(2.4, h, segLen + 0.04), mat);
    bar.position.set(0, h * 0.5, totalLen * 0.5 - segLen * (i + 0.5));
    g.add(bar);
  }
  const arrow = new THREE.Mesh(
    new THREE.ConeGeometry(0.42, 0.72, 3),
    toonMat(0xFFFFFF, { emissive: 0xFEF08A, emissiveIntensity: 0.6 })
  );
  arrow.rotation.x = -Math.PI / 2;
  arrow.position.set(0, 1.56, -0.5);
  g.add(arrow);
  return g;
}

export function buildObstacleMesh(variant) {
  const g = new THREE.Group();
  if (variant === 'log') {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 1.9, 10), toonMat(0x92400E, { rough: 0.82 }));
    log.rotation.z = Math.PI / 2;
    log.position.y = 0.42;
    const snowTop = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.14, 0.5), toonMat(0xF8FAFC));
    snowTop.position.set(0, 0.8, 0);
    g.add(log, snowTop);
  } else if (variant === 'rock') {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05, 0), toonMat(0x94A3B8, { rough: 0.86 }));
    rock.scale.set(1.0, 1.15, 1.2);
    rock.position.y = 0.85;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.75, 10, 6), toonMat(0xF8FAFC));
    cap.scale.set(1.1, 0.42, 1.2);
    cap.position.y = 1.62;
    g.add(rock, cap);
  } else {
    const snowMat = toonMat(0xF8FAFC, { rough: 0.72 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.62, 10, 8), snowMat);
    body.position.y = 0.58;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), snowMat);
    head.position.y = 1.42;
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.09, 6, 12), toonMat(0xEF4444));
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = 1.05;
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.42, 6), toonMat(0xF97316));
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, 1.42, 0.48);
    const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.42, 8), toonMat(0x1E293B));
    hat.position.y = 1.9;
    g.add(body, head, scarf, nose, hat);
  }
  return g;
}

export function buildRollingSnowballMesh() {
  const g = new THREE.Group();
  const ball = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.12, 1),
    toonMat(0xF1F5F9, { rough: 0.78 })
  );
  const band = new THREE.Mesh(
    new THREE.TorusGeometry(1.1, 0.12, 6, 14),
    toonMat(0x7DD3FC, { emissive: 0x38BDF8, emissiveIntensity: 0.25 })
  );
  ball.add(band);
  ball.position.y = 1.12;
  g.add(ball);
  return { group: g, ball };
}

export function createSledProps(root, cfg, itemCfg) {
  const slopeLen = cfg.slopeLength;
  const items = [];
  const itemBoxes = [];
  const snowballs = [];
  const droppedBananas = [];
  const projectiles = [];

  const addStarAt = (d, offset, yExtra = 0.9) => {
    const z = -d;
    const x = getSledCenterX(z, cfg) + offset;
    const y = getSlopeY(z, cfg) + yExtra;
    const st = buildStarPickupMesh();
    st.group.position.set(x, y, z);
    root.add(st.group);
    items.push({ kind: 'star', d, z, x, y, offset, mesh: st.group, gem: st.gem, ring: st.ring, hit: false });
  };

  const addObstacleAt = (d, offset, variant = 'snowman') => {
    const z = -d;
    const x = getSledCenterX(z, cfg) + offset;
    const y = getSlopeY(z, cfg);
    const mesh = buildObstacleMesh(variant);
    mesh.position.set(x, y, z);
    root.add(mesh);
    items.push({ kind: 'obstacle', d, z, x, y, offset, mesh, hit: false, variant });
  };

  const addBananaAt = (d, offset, isDropped = false) => {
    const z = -Math.max(4, Math.min(slopeLen - 6, d));
    const clampedOff = Math.max(-4.5, Math.min(4.5, offset));
    const x = getSledCenterX(z, cfg) + clampedOff;
    const y = getSlopeY(z, cfg);
    const mesh = buildBananaPeelMesh();
    mesh.position.set(x, y, z);
    mesh.rotation.order = 'YXZ';
    mesh.rotation.set(-getSledPitch(z, cfg), getSledYaw(z, cfg) - Math.PI, 0);
    root.add(mesh);
    const entry = { kind: 'banana', d: -z, z, x, y, offset: clampedOff, mesh, hit: false, cooldown: 0 };
    if (isDropped) {
      droppedBananas.push(entry);
      while (droppedBananas.length > itemCfg.maxDroppedBananas) {
        const old = droppedBananas.shift();
        if (old && old.mesh) {
          if (old.mesh.parent) old.mesh.parent.remove(old.mesh);
          disposeObject3D(old.mesh);
        }
      }
    } else {
      items.push(entry);
    }
    return entry;
  };

  const addIceBoostAt = (d, offset) => {
    const z = -d;
    const x = getSledCenterX(z, cfg) + offset;
    const y = getSlopeY(z, cfg);
    const pad = buildIceBoostZoneMesh();
    pad.position.set(x, y, z);
    pad.rotation.order = 'YXZ';
    pad.rotation.set(-getSledPitch(z, cfg), getSledYaw(z, cfg) - Math.PI, 0);
    root.add(pad);
    items.push({ kind: 'ice_boost', d, z, x, y, offset, mesh: pad, hit: false });
  };

  const spawnPokeballProjectile = (ownerIsHero, ownerAi, startZ, startOff, targetAi = null) => {
    const built = buildPokeballProjectileMesh(!ownerIsHero);
    const x = getSledCenterX(startZ, cfg) + startOff;
    const y = getSlopeY(startZ, cfg);
    built.group.position.set(x, y, startZ);
    root.add(built.group);
    projectiles.push({
      ownerIsHero,
      ownerAi,
      targetAi,
      z: startZ,
      lateralOffset: startOff,
      speed: ownerIsHero ? itemCfg.pokeballSpeedHero : itemCfg.pokeballSpeedAi,
      life: itemCfg.pokeballLifeSec,
      mesh: built.group,
      ball: built.ball,
      ring: built.ring,
      alive: true
    });
  };

  // 섹터 1 (0~110m): 깃발 게이트 4개 + 별 라인
  [28, 52, 76, 98].forEach((d, idx) => {
    const offset = [0, -2.6, 2.6, 0][idx];
    const z = -d;
    const x = getSledCenterX(z, cfg) + offset;
    const y = getSlopeY(z, cfg);
    const colors = [0xEF4444, 0xFACC15, 0x22C55E, 0xEC4899];
    const gate = buildFlagGateMesh(colors[idx]);
    gate.position.set(x, y, z);
    gate.rotation.y = getSledYaw(z, cfg) - Math.PI;
    root.add(gate);
    items.push({ kind: 'gate', d, z, x, y, offset, mesh: gate, hit: false });
    addStarAt(d - 8, offset);
  });
  [18, 40, 64, 88].forEach((d, i) => addStarAt(d, [-2.2, 2.2, -1.8, 1.8][i]));

  // 섹터 2 (110~220m): 거대 눈덩이 3개 + 좌/우 갈림길 바위 중앙 분리대 (d=154..182)
  [132, 198].forEach((d, idx) => {
    const z = -d;
    const built = buildRollingSnowballMesh();
    const y = getSlopeY(z, cfg);
    built.group.position.set(getSledCenterX(z, cfg), y, z);
    root.add(built.group);
    snowballs.push({
      d, z, y,
      phase: idx * 2.2,
      speed: 1.05 + idx * 0.2,
      x: getSledCenterX(z, cfg),
      mesh: built.group,
      ball: built.ball,
      cooldown: 0
    });
  });

  // 갈림길 중앙 눈바위 분리대: 왼쪽 = 안전한 넓은 길, 오른쪽 = 부스터+별 스릴 길!
  [154, 166, 178].forEach((d) => addObstacleAt(d, 0, 'rock'));
  addIceBoostAt(162, 3.1);
  [154, 160, 166, 174].forEach((d) => addStarAt(d, 3.1));
  addStarAt(166, -3.0);

  // 섹터 3 (220~330m): 얼음 동굴 파랑 빙판 가속존 3곳 + 눈사람 + 별
  [242, 276, 308].forEach((d, idx) => {
    const offset = [0, -2.8, 2.8][idx];
    addIceBoostAt(d, offset);
    addObstacleAt(d + 14, offset > 0 ? -2.4 : 2.4, 'snowman');
    addStarAt(d - 10, offset);
  });

  // 섹터 4 (330~440m): 3단 연속 무지개 점프대 + 공중 아치형 별 5개
  [345, 378, 411].forEach((d, idx) => {
    const offset = [0, 2.7, -2.7][idx];
    const z = -d;
    const x = getSledCenterX(z, cfg) + offset;
    const y = getSlopeY(z, cfg);
    const ramp = buildRainbowRampMesh();
    ramp.position.set(x, y, z);
    ramp.rotation.order = 'YXZ';
    ramp.rotation.set(-getSledPitch(z, cfg), getSledYaw(z, cfg) - Math.PI, 0);
    root.add(ramp);
    items.push({ kind: 'ramp', d, z, x, y, offset, mesh: ramp, hit: false });

    for (let s = 0; s < 5; s++) {
      const sd = d + 3.2 + s * 2.8;
      const arcH = Math.sin(((s + 0.5) / 5) * Math.PI) * cfg.rampJumpHeight + 0.85;
      addStarAt(sd, offset, arcH);
    }
  });

  // 섹터 5 (440~540m): 라스트 급경사 연속 가속 패드 3곳 + 통나무 + 별
  [456, 484, 512].forEach((d, idx) => {
    const offset = [-2.5, 0, 2.5][idx];
    addIceBoostAt(d, offset);
    addStarAt(d + 10, offset);
    addObstacleAt(d + 7, idx === 1 ? -2.8 : -offset, 'log');
  });

  // 트랙 곳곳 바나나 껍질 18개 배치 (출발 직후 ~ 피니시 직전까지 고르게!)
  const bananaSpecs = [
    [22, 2.6], [36, -2.3], [60, 0.2], [82, -2.8], [104, 2.1],
    [122, -2.1], [144, 2.6], [170, 2.9], [186, -2.4], [210, 0.5],
    [236, 2.6], [262, -2.2], [294, 0.4], [322, -2.6],
    [360, -2.1], [396, 2.4], [430, 0.0], [472, 2.2], [500, -1.9], [522, 0.8]
  ];
  bananaSpecs.forEach(([d, off]) => addBananaAt(d, off, false));

  // 무지개 ? 아이템 박스 6줄 × 3개 (통과 시 즉시 자동 발동!)
  [46, 126, 206, 286, 366, 448].forEach((d) => {
    const z = -d;
    const cy = getSlopeY(z, cfg);
    const cx = getSledCenterX(z, cfg);
    [-2.8, 0, 2.8].forEach((off) => {
      const built = buildItemBoxMesh();
      built.group.position.set(cx + off, cy, z);
      root.add(built.group);
      itemBoxes.push({ d, z, x: cx + off, y: cy, offset: off, mesh: built.group, box: built.box, core: built.core, respawnTimer: 0 });
    });
  });

  return {
    items,
    itemBoxes,
    snowballs,
    droppedBananas,
    projectiles,
    addBananaAt,
    spawnPokeballProjectile
  };
}

export function updateSledPropAnimations(props, dt, elapsed, heroZ, cfg) {
  for (const it of props.items) {
    if (it.kind === 'star' && !it.hit && Math.abs(it.z - heroZ) < 75) {
      it.gem.rotation.y = elapsed * 2.8;
      it.ring.rotation.y = -elapsed * 2.2;
      it.ring.rotation.x = Math.sin(elapsed * 2.4) * 0.3;
    }
  }

  for (const ib of props.itemBoxes) {
    if (ib.respawnTimer > 0) {
      ib.respawnTimer = Math.max(0, ib.respawnTimer - dt);
      if (ib.respawnTimer === 0) ib.mesh.visible = true;
    } else if (Math.abs(ib.z - heroZ) < 85) {
      ib.box.rotation.y = elapsed * 2.0;
      ib.box.rotation.x = Math.sin(elapsed * 1.5) * 0.2;
      ib.box.position.y = 1.25 + Math.sin(elapsed * 3.8 + ib.d) * 0.16;
      ib.core.rotation.y = -elapsed * 3.4;
      ib.core.position.y = ib.box.position.y;
    }
  }

  for (const sb of props.snowballs) {
    if (sb.cooldown > 0) sb.cooldown = Math.max(0, sb.cooldown - dt);
    const offset = Math.sin(elapsed * sb.speed + sb.phase) * 3.8;
    sb.x = getSledCenterX(sb.z, cfg) + offset;
    sb.mesh.position.set(sb.x, sb.y, sb.z);
    sb.ball.rotation.z = -elapsed * sb.speed * 1.4;
  }
}

export function updateSledProjectiles(projectiles, dt, hero, aiRacers, cfg, itemCfg, callbacks) {
  const { playSound, spawnBurst, onToast, applyHeroSpinOut } = callbacks;
  const slopeLen = cfg.slopeLength;

  for (let i = projectiles.length - 1; i >= 0; i--) {
    const pr = projectiles[i];
    pr.life -= dt;
    pr.z -= pr.speed * dt;
    if (pr.ownerIsHero) {
      if (pr.targetAi && !pr.targetAi.finished) {
        pr.lateralOffset += (pr.targetAi.lateralOffset - pr.lateralOffset) * Math.min(1, dt * 4.5);
      }
    } else {
      // 적 AI 몬스터볼은 영웅을 부드럽게 유도하되 좌우로 피할 수 있는 여지 유지
      if (hero.z < pr.z && pr.z - hero.z < 38) {
        pr.lateralOffset += Math.max(-2.6, Math.min(2.6, hero.lateralOffset - pr.lateralOffset)) * dt * 1.15;
      }
    }
    const px = getSledCenterX(pr.z, cfg) + pr.lateralOffset;
    const py = getSlopeY(pr.z, cfg);
    pr.mesh.position.set(px, py, pr.z);
    pr.ball.rotation.x -= dt * 14;
    pr.ring.rotation.z += dt * 8;

    let consumed = pr.life <= 0 || pr.z < -slopeLen - 5;
    if (!consumed && pr.ownerIsHero) {
      for (const ai of aiRacers) {
        if (ai.finished || ai.graceTimer > 0) continue;
        if (Math.abs(ai.z - pr.z) < 2.0 && Math.abs(ai.x - px) < 1.85) {
          ai.spinTimer = ai.spinDuration;
          ai.graceTimer = 2.0;
          ai.actor.showBubble('😵', 1.2);
          playSound('correct');
          spawnBurst(ai.x, ai.y + 1.0, ai.z, 0xEF4444, 14);
          if (onToast) onToast(`🔴 ${ai.name}에게 몬스터볼 명중!`);
          consumed = true;
          break;
        }
      }
    } else if (!consumed && !pr.ownerIsHero) {
      if (Math.abs(hero.z - pr.z) < 1.85 && Math.abs(hero.x - px) < 1.45 && hero.jumpY < 0.95) {
        if (hero.starTimer > 0) {
          spawnBurst(px, py + 0.8, pr.z, 0xFACC15, 12);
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

export function checkSledHeroPropCollisions(props, dt, hero, aiRacers, cfg, itemCfg, callbacks) {
  const { items, itemBoxes, snowballs, droppedBananas } = props;
  const { computeStandings, activateAutoHeroItem, playSound, spawnBurst, onToast, applyHeroSpinOut } = callbacks;

  // ? 아이템 박스 (통과 시 즉시 자동 발동!)
  for (const ib of itemBoxes) {
    if (ib.respawnTimer > 0) continue;
    if (Math.abs(ib.z - hero.z) < 1.85 && Math.abs(ib.x - hero.x) < 1.75) {
      ib.respawnTimer = itemCfg.itemBoxRespawnSec;
      ib.mesh.visible = false;
      const standings = computeStandings(hero, aiRacers);
      const heroRank = standings.findIndex((s) => s.isHero) + 1;
      activateAutoHeroItem(heroRank);
    }
  }

  // 기본 오브젝트 충돌 판정
  const heroCenterY = hero.y + hero.jumpY + 0.85;
  for (const it of items) {
    if (it.hit) continue;
    if (Math.abs(it.z - hero.z) > 1.8) continue;
    if (Math.abs(it.x - hero.x) > (it.kind === 'rock' || it.variant === 'rock' ? 1.55 : 1.45)) continue;

    if (it.kind === 'star') {
      if (Math.abs(it.y - heroCenterY) < 1.9) {
        it.hit = true;
        it.mesh.visible = false;
        hero.starsCollected += 1;
        hero.starScore += cfg.starScore;
        playSound('pop');
        spawnBurst(hero.x, hero.y + hero.jumpY + 1.1, hero.z, 0x38BDF8, 8);
      }
    } else if (it.kind === 'gate') {
      it.hit = true;
      hero.gatesPassed += 1;
      hero.gateScore += cfg.flagGateScore;
      playSound('correct');
      spawnBurst(hero.x, hero.y + 1.4, hero.z, 0xFACC15, 12);
      if (onToast) onToast(`🚩 깃발 게이트! +${cfg.flagGateScore}점!`);
    } else if (it.kind === 'ice_boost') {
      it.hit = true;
      hero.boostTimer = Math.max(hero.boostTimer, cfg.iceBoostDuration);
      hero.boostSpeed = cfg.iceBoostSpeed;
      playSound('correct');
      spawnBurst(hero.x, hero.y + 0.6, hero.z, 0x38BDF8, 14);
      if (onToast) onToast('❄️ 빙판 가속! 슈웅~');
    } else if (it.kind === 'ramp') {
      it.hit = true;
      hero.rampsHit += 1;
      hero.jumpScore += cfg.rampBonusScore;
      hero.boostTimer = Math.max(hero.boostTimer, cfg.rampBoostDuration);
      hero.boostSpeed = cfg.rampBoostSpeed;
      hero.jumpTimer = cfg.rampJumpDuration;
      hero.jumpDuration = cfg.rampJumpDuration;
      hero.jumpHeight = cfg.rampJumpHeight;
      hero.jumpIsFlip = true;
      playSound('correct');
      spawnBurst(hero.x, hero.y + 0.8, hero.z, 0xFACC15, 14);
      spawnBurst(hero.x, hero.y + 1.2, hero.z, 0xEC4899, 10);
      if (onToast) onToast(`🌈 무지개 대점프! +${cfg.rampBonusScore}점!`);
    } else if (it.kind === 'banana') {
      if (hero.jumpY < 0.85) {
        if (hero.starTimer > 0) {
          it.hit = true;
          it.mesh.visible = false;
          hero.smashScore += cfg.smashBonusScore;
          spawnBurst(it.x, it.y + 0.6, it.z, 0xFACC15, 10);
        } else if (applyHeroSpinOut('🍌 바나나에 미끄러졌어요! 빙글빙글~', '😵')) {
          it.hit = true;
          it.mesh.visible = false;
        }
      }
    } else if (it.kind === 'obstacle') {
      if (hero.jumpY < 1.0) {
        if (hero.starTimer > 0) {
          it.hit = true;
          if (it.variant !== 'rock') it.mesh.visible = false;
          hero.smashScore += cfg.smashBonusScore;
          spawnBurst(it.x, it.y + 1.0, it.z, 0xFACC15, 12);
        } else {
          it.hit = true;
          applyHeroSpinOut(it.variant === 'rock' ? '🪨 갈림길 바위 쿵!' : '⛄ 장애물 쿵! 점프로 뛰어넘어요!', '😵');
        }
      }
    }
  }

  // 드롭된 바나나 충돌
  for (const bn of droppedBananas) {
    if (bn.hit) continue;
    if (bn.cooldown > 0) bn.cooldown = Math.max(0, bn.cooldown - dt);
    if (bn.cooldown > 0) continue;
    if (Math.abs(bn.z - hero.z) < 1.6 && Math.abs(bn.x - hero.x) < 1.35 && hero.jumpY < 0.85) {
      if (hero.starTimer > 0) {
        bn.hit = true;
        bn.mesh.visible = false;
        hero.smashScore += cfg.smashBonusScore;
        spawnBurst(bn.x, bn.y + 0.6, bn.z, 0xFACC15, 8);
      } else if (applyHeroSpinOut('🍌 바나나 껍질 밟고 빙글빙글!', '😵')) {
        bn.hit = true;
        bn.mesh.visible = false;
      }
    }
  }

  // 거대 눈덩이 충돌
  for (const sb of snowballs) {
    if (sb.cooldown > 0) continue;
    if (Math.abs(sb.z - hero.z) < 1.55 && Math.abs(sb.x - hero.x) < 1.55 && hero.jumpY < 1.35) {
      sb.cooldown = 1.5;
      if (hero.starTimer > 0) {
        hero.smashScore += cfg.smashBonusScore;
        spawnBurst(sb.x, sb.y + 1.0, sb.z, 0x38BDF8, 12);
      } else {
        applyHeroSpinOut('⛄ 거대 눈덩이 쿵! 점프로 피하세요!', '😵');
      }
    }
  }
}

