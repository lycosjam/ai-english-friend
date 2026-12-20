/* =========================================================
 * js/world/arena/arena-sled.js · 눈썰매 모드 (3레인 내리막 활강)
 * - 160m 설원 슬로프 + 눈송이 별(+10) + 무지개 점프대(+25, 공중회전) + 눈사람/통나무(0.8s 감속)
 * - 3레인(-2.6, 0, +2.6) 스냅 이동(조이스틱 좌/우 또는 스와이프 lerp 0.18s)
 * - 영웅 포함 4인 매치 (포켓몬 3마리 AI: 장애물 자동 회피 + 고무줄 AI)
 * ========================================================= */
import * as THREE from '../../../vendor/three.module.js';
import { toonMat, disposeObject3D } from '../three-utils.js?v=20261207l';
import { SLED_CONFIG, PODIUM_DURATION_SEC } from './arena-config.js?v=20261220a';
import {
  createArenaPokemonActor,
  createEmojiBubbleSprite,
  buildSledTubeMesh,
  buildStartFinishArch,
  buildSpectatorStand,
  buildCheerFlag,
  buildPodiumStage,
  computePodiumCamera
} from './arena-shared.js?v=20261220a';

export function getSlopeY(z, cfg = SLED_CONFIG) {
  const clamped = Math.max(-cfg.slopeLength, Math.min(0, z));
  return (clamped / cfg.slopeLength) * cfg.slopeDropY;
}

function getSlopePitchRad(cfg = SLED_CONFIG) {
  return Math.atan2(cfg.slopeDropY, cfg.slopeLength);
}

function playSound(kind) {
  try {
    const s = window.MathBank && window.MathBank.sound;
    if (!s) return;
    if (kind === 'pop') s.playPop();
    else if (kind === 'correct') s.playCorrect();
    else if (kind === 'wrong') s.playWrong();
    else if (kind === 'victory') s.playVictory();
  } catch (_) {}
}

function buildSnowPine(x, y, z, scale = 1) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.3, 0.45), toonMat(0x78350F));
  trunk.position.y = 0.65;
  const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.4, 1.6, 6), toonMat(0x15803D));
  c1.position.y = 1.9;
  const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.0, 1.4, 6), toonMat(0x16A34A));
  c2.position.y = 2.8;
  const snowCap = new THREE.Mesh(new THREE.ConeGeometry(0.66, 0.85, 6), toonMat(0xF8FAFC, { rough: 0.7 }));
  snowCap.position.y = 3.22;
  g.add(trunk, c1, c2, snowCap);
  g.position.set(x, y, z);
  g.scale.setScalar(scale);
  return g;
}

function buildStarPickupMesh() {
  const g = new THREE.Group();
  const gem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.55, 0),
    toonMat(0x38BDF8, { emissive: 0x0EA5E9, emissiveIntensity: 0.65, rough: 0.25 })
  );
  gem.position.y = 0.9;
  const core = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.32, 0),
    toonMat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.7 })
  );
  core.position.y = 0.9;
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.68, 0.06, 8, 18),
    toonMat(0xFEF08A, { emissive: 0xF59E0B, emissiveIntensity: 0.5 })
  );
  ring.position.y = 0.9;
  g.add(gem, core, ring);
  return { group: g, gem, ring };
}

function buildRainbowRampMesh() {
  const g = new THREE.Group();
  const cols = [0xEF4444, 0xF97316, 0xFACC15, 0x22C55E, 0x38BDF8, 0xA855F7];
  const segCount = cols.length;
  const totalLen = 2.4;
  const segLen = totalLen / segCount;
  for (let i = 0; i < segCount; i++) {
    const h = 0.22 + i * 0.16;
    const mat = toonMat(cols[i], { emissive: cols[i], emissiveIntensity: 0.22 });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.9, h, segLen + 0.04), mat);
    bar.position.set(0, h * 0.5, totalLen * 0.5 - segLen * (i + 0.5));
    g.add(bar);
  }
  const arrowMat = toonMat(0xFFFFFF, { emissive: 0xFEF08A, emissiveIntensity: 0.5 });
  const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.65, 3), arrowMat);
  arrow.rotation.x = -Math.PI / 2;
  arrow.position.set(0, 1.38, -0.5);
  g.add(arrow);
  return g;
}

function buildObstacleMesh(variant) {
  const g = new THREE.Group();
  if (variant === 'log') {
    const log = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.44, 1.85, 10),
      toonMat(0x92400E, { rough: 0.82 })
    );
    log.rotation.z = Math.PI / 2;
    log.position.y = 0.42;
    log.castShadow = true;
    const snowTop = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.14, 0.5), toonMat(0xF8FAFC));
    snowTop.position.set(0, 0.8, 0);
    g.add(log, snowTop);
  } else {
    // 눈사람
    const snowMat = toonMat(0xF8FAFC, { rough: 0.72 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 10), snowMat);
    body.position.y = 0.58;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), snowMat);
    head.position.y = 1.42;
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.09, 8, 16), toonMat(0xEF4444));
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = 1.05;
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.42, 8), toonMat(0xF97316));
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, 1.42, 0.48);
    const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.42, 10), toonMat(0x1E293B));
    hat.position.y = 1.9;
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.07, 12), toonMat(0x1E293B));
    brim.position.y = 1.72;
    const eyeMat = toonMat(0x0F172A);
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), eyeMat);
    eyeL.position.set(-0.15, 1.52, 0.36);
    const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), eyeMat);
    eyeR.position.set(0.15, 1.52, 0.36);
    g.add(body, head, scarf, nose, hat, brim, eyeL, eyeR);
  }
  return g;
}

export function createSledMode(ctx) {
  const { scene, playerPivot, heroRig, spawnBurst, onToast, petIds, isMobile } = ctx;
  const cfg = SLED_CONFIG;
  const slopePitch = getSlopePitchRad(cfg);
  const slopeHyp = Math.hypot(cfg.slopeLength, cfg.slopeDropY);

  const root = new THREE.Group();
  root.name = 'ArenaSledRoot';
  scene.add(root);

  const prevSky = scene.background;
  const prevFog = scene.fog;
  scene.background = new THREE.Color(0xBAE6FD);
  scene.fog = new THREE.Fog(0xE0F2FE, 34, 98);

  // 1) 설원 슬로프 & 평지 결승 광장
  const snowMat = toonMat(0xF8FAFC, { rough: 0.72 });
  const slopeGeo = new THREE.BoxGeometry(12.4, 1.2, slopeHyp + 2);
  const slopeMesh = new THREE.Mesh(slopeGeo, snowMat);
  slopeMesh.position.set(0, -cfg.slopeDropY * 0.5 - 0.6, -cfg.slopeLength * 0.5);
  slopeMesh.rotation.x = slopePitch;
  slopeMesh.receiveShadow = true;
  root.add(slopeMesh);

  // 레인 가이드 줄무늬 3개
  const laneStripeMat = toonMat(0x7DD3FC, { rough: 0.5, transparent: true, opacity: 0.55 });
  cfg.laneX.forEach((lx) => {
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.22, slopeHyp), laneStripeMat);
    stripe.rotation.x = -Math.PI / 2 + slopePitch;
    stripe.position.set(lx, -cfg.slopeDropY * 0.5 + 0.04, -cfg.slopeLength * 0.5);
    root.add(stripe);
  });

  // 출발 & 결승 평지
  const startFlat = new THREE.Mesh(new THREE.BoxGeometry(16, 1.2, 12), snowMat);
  startFlat.position.set(0, -0.6, 6);
  startFlat.receiveShadow = true;
  root.add(startFlat);

  const finishFlat = new THREE.Mesh(new THREE.BoxGeometry(24, 1.2, 28), snowMat);
  finishFlat.position.set(0, -cfg.slopeDropY - 0.6, -cfg.slopeLength - 14);
  finishFlat.receiveShadow = true;
  root.add(finishFlat);

  // 좌·우 눈벽
  const wallMat = toonMat(0xE0F2FE, { rough: 0.8 });
  [-5.2, 5.2].forEach((wx) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.5, slopeHyp + 2), wallMat);
    wall.position.set(wx, -cfg.slopeDropY * 0.5 + 0.55, -cfg.slopeLength * 0.5);
    wall.rotation.x = slopePitch;
    wall.receiveShadow = true;
    root.add(wall);
  });

  // 외곽 눈 덮인 소나무 + 응원 깃발
  const animatedRefs = [];
  for (let z = -6; z >= -cfg.slopeLength + 6; z -= 14) {
    const y = getSlopeY(z, cfg);
    root.add(buildSnowPine(-8.2 - (Math.abs(z) % 3) * 0.6, y, z, 0.95 + ((Math.abs(z) % 5) * 0.06)));
    root.add(buildSnowPine(8.2 + (Math.abs(z) % 4) * 0.5, y, z - 4, 0.95 + ((Math.abs(z) % 4) * 0.07)));
    const fl = buildCheerFlag(Math.abs(z) % 28 === 0 ? 0xEF4444 : 0x38BDF8);
    fl.group.position.set(-5.6, y + 0.9, z);
    const fr = buildCheerFlag(Math.abs(z) % 28 === 0 ? 0xFACC15 : 0xEC4899);
    fr.group.position.set(5.6, y + 0.9, z);
    root.add(fl.group, fr.group);
    animatedRefs.push(fl, fr);
  }

  // 스타트/피니시 아치 & 관중석 & 시상대
  const startArch = buildStartFinishArch('🛷 눈썰매 스타트!', 9.6, 0x38BDF8);
  startArch.group.position.set(0, 0, -2);
  root.add(startArch.group);
  animatedRefs.push(startArch);

  const finishArch = buildStartFinishArch('🏁 피니시!', 9.8, 0xFACC15);
  finishArch.group.position.set(0, -cfg.slopeDropY, -cfg.slopeLength);
  root.add(finishArch.group);
  animatedRefs.push(finishArch);

  const standL = buildSpectatorStand(14, 1);
  standL.group.position.set(-9.5, -cfg.slopeDropY, -cfg.slopeLength - 8);
  const standR = buildSpectatorStand(14, -1);
  standR.group.position.set(9.5, -cfg.slopeDropY, -cfg.slopeLength - 8);
  root.add(standL.group, standR.group);
  animatedRefs.push(standL, standR);

  const podium = buildPodiumStage({ x: 0, y: -cfg.slopeDropY, z: -cfg.slopeLength - 13 }, 0);
  root.add(podium.group);

  // 눈송이 파티클
  const snowCount = isMobile ? 60 : 110;
  const snowPos = new Float32Array(snowCount * 3);
  for (let i = 0; i < snowCount; i++) {
    snowPos[i * 3] = (Math.random() - 0.5) * 24;
    snowPos[i * 3 + 1] = Math.random() * 14;
    snowPos[i * 3 + 2] = (Math.random() - 0.5) * 32;
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  const snowMatPts = new THREE.PointsMaterial({ color: 0xFFFFFF, size: 0.28, transparent: true, opacity: 0.88 });
  const snowPoints = new THREE.Points(snowGeo, snowMatPts);
  root.add(snowPoints);

  // 2) 코스 오브젝트 배치 (별 / 무지개 점프대 / 눈사람·통나무 — 항상 최소 1레인 안전)
  const items = [];
  let rowIdx = 0;
  for (let z = -12; z >= -cfg.slopeLength + 10; z -= 7.5) {
    rowIdx += 1;
    const baseY = getSlopeY(z, cfg);
    const safeLane = (rowIdx * 2 + Math.floor(Math.random() * 2)) % 3;

    // 4번째 줄마다 무지개 점프대 배치
    if (rowIdx % 4 === 2) {
      const rampLane = safeLane;
      const rampMesh = buildRainbowRampMesh();
      rampMesh.position.set(cfg.laneX[rampLane], baseY, z);
      rampMesh.rotation.x = slopePitch;
      root.add(rampMesh);
      items.push({ kind: 'ramp', lane: rampLane, z, y: baseY, mesh: rampMesh, hit: false });

      // 점프대 옆에 별 1개 추가
      const starLane = (rampLane + 1) % 3;
      const builtStar = buildStarPickupMesh();
      builtStar.group.position.set(cfg.laneX[starLane], baseY, z);
      root.add(builtStar.group);
      items.push({ kind: 'star', lane: starLane, z, y: baseY, mesh: builtStar.group, gem: builtStar.gem, ring: builtStar.ring, hit: false });
      continue;
    }

    // 일반 줄: 장애물 1개(후반에는 간헐적으로 2개) + 별 1~2개
    const obsLane = (safeLane + 1) % 3;
    const obsVariant = rowIdx % 2 === 0 ? 'snowman' : 'log';
    const obsMesh = buildObstacleMesh(obsVariant);
    obsMesh.position.set(cfg.laneX[obsLane], baseY, z);
    root.add(obsMesh);
    items.push({ kind: 'obstacle', lane: obsLane, z, y: baseY, mesh: obsMesh, hit: false });

    if (rowIdx >= 7 && rowIdx % 3 === 0) {
      const obsLane2 = (safeLane + 2) % 3;
      const obsMesh2 = buildObstacleMesh(obsVariant === 'log' ? 'snowman' : 'log');
      obsMesh2.position.set(cfg.laneX[obsLane2], baseY, z);
      root.add(obsMesh2);
      items.push({ kind: 'obstacle', lane: obsLane2, z, y: baseY, mesh: obsMesh2, hit: false });
    } else {
      const starLane = (safeLane + 2) % 3;
      const builtStar = buildStarPickupMesh();
      builtStar.group.position.set(cfg.laneX[starLane], baseY, z);
      root.add(builtStar.group);
      items.push({ kind: 'star', lane: starLane, z, y: baseY, mesh: builtStar.group, gem: builtStar.gem, ring: builtStar.ring, hit: false });
    }

    // 안전 레인에 2줄마다 별 배치
    if (rowIdx % 2 === 1) {
      const builtSafeStar = buildStarPickupMesh();
      builtSafeStar.group.position.set(cfg.laneX[safeLane], baseY, z - 2.2);
      root.add(builtSafeStar.group);
      items.push({ kind: 'star', lane: safeLane, z: z - 2.2, y: baseY, mesh: builtSafeStar.group, gem: builtSafeStar.gem, ring: builtSafeStar.ring, hit: false });
    }
  }

  // 3) 영웅 튜브 썰매 + 이모지 말풍선
  const heroTube = buildSledTubeMesh(cfg.tubeColors[0]);
  heroTube.rotation.x = slopePitch;
  root.add(heroTube);

  const heroBubble = createEmojiBubbleSprite('😵');
  heroBubble.sprite.visible = false;
  root.add(heroBubble.sprite);

  const hero = {
    isHero: true,
    name: '나',
    laneIndex: 1,
    x: cfg.laneX[1],
    z: 0,
    y: 0,
    jumpY: 0,
    jumpTimer: 0,
    jumpDuration: cfg.manualJumpDuration,
    jumpHeight: cfg.manualJumpHeight,
    jumpIsFlip: false,
    jumpCooldown: 0,
    boostTimer: 0,
    stunTimer: 0,
    graceTimer: 0,
    bubbleTimer: 0,
    laneCooldown: 0,
    prevInputDir: 0,
    starsCollected: 0,
    rampsHit: 0,
    starScore: 0,
    jumpScore: 0,
    finished: false,
    finishTime: null,
    rank: 1
  };

  // 4) 포켓몬 3마리 AI 튜브 썰매
  const aiRacers = petIds.slice(0, 3).map((pid, idx) => {
    const startLane = idx === 0 ? 0 : (idx === 1 ? 2 : 1);
    const startZ = idx === 2 ? 1.8 : 0.6;
    const holder = new THREE.Group();
    const tube = buildSledTubeMesh(cfg.tubeColors[idx + 1] || 0x38BDF8);
    const actor = createArenaPokemonActor(pid, { scale: 0.78 });
    actor.group.position.set(0, 0.2, 0);
    actor.group.rotation.y = Math.PI; // -Z 진행 방향을 바라보도록
    holder.add(tube, actor.group);
    holder.rotation.x = slopePitch;
    holder.position.set(cfg.laneX[startLane], getSlopeY(startZ, cfg), startZ);
    root.add(holder);

    return {
      isHero: false,
      id: pid,
      name: actor.name,
      actor,
      holder,
      tube,
      laneIndex: startLane,
      x: cfg.laneX[startLane],
      z: startZ,
      y: getSlopeY(startZ, cfg),
      baseSpeed: cfg.baseSpeed * (0.95 + idx * 0.035),
      jumpY: 0,
      jumpTimer: 0,
      laneChangeCd: 0,
      finished: false,
      finishTime: null,
      rank: idx + 2
    };
  });

  let phase = 'countdown'; // 'countdown' | 'racing' | 'podium' | 'done'
  let raceElapsed = 0;
  let podiumElapsed = 0;
  let finishOrder = [];
  let finalResult = null;
  let lastFireworkAt = -1;

  function placeHeroOnTube() {
    playerPivot.position.set(hero.x, hero.y + hero.jumpY + 0.24, hero.z);
    playerPivot.rotation.set(0, Math.PI, 0);
    heroTube.position.set(hero.x, hero.y + hero.jumpY, hero.z);
    heroTube.rotation.x = slopePitch;

    if (hero.jumpIsFlip && hero.jumpTimer > 0) {
      const p = 1 - hero.jumpTimer / Math.max(0.01, hero.jumpDuration);
      heroRig.root.rotation.x = -p * Math.PI * 2;
    } else if (hero.stunTimer > 0) {
      heroRig.root.rotation.x = 0;
      heroRig.root.rotation.z = Math.sin(raceElapsed * 28) * 0.22;
    } else {
      heroRig.root.rotation.x = slopePitch * 0.5;
      heroRig.root.rotation.z = (cfg.laneX[hero.laneIndex] - hero.x) * 0.09;
    }

    if (hero.bubbleTimer > 0) {
      heroBubble.sprite.visible = true;
      heroBubble.sprite.position.set(hero.x, hero.y + hero.jumpY + 2.3, hero.z);
    } else {
      heroBubble.sprite.visible = false;
    }
  }

  // 초기 배치
  placeHeroOnTube();

  function shiftHeroLane(dir) {
    if (phase !== 'racing') return;
    const next = Math.max(0, Math.min(2, hero.laneIndex + (dir > 0 ? 1 : -1)));
    if (next !== hero.laneIndex) {
      hero.laneIndex = next;
      playSound('pop');
    }
  }

  function computeLiveStandings() {
    const list = [
      { key: 'hero', isHero: true, name: '나', progress: -hero.z, finished: hero.finished, finishTime: hero.finishTime }
    ];
    aiRacers.forEach((ai, idx) => {
      list.push({
        key: 'ai_' + idx,
        isHero: false,
        id: ai.id,
        name: ai.name,
        progress: -ai.z,
        finished: ai.finished,
        finishTime: ai.finishTime
      });
    });
    list.sort((a, b) => {
      if (a.finished && b.finished) return (a.finishTime || 0) - (b.finishTime || 0);
      if (a.finished) return -1;
      if (b.finished) return 1;
      return b.progress - a.progress;
    });
    return list;
  }

  function enterPodiumPhase() {
    phase = 'podium';
    podiumElapsed = 0;
    lastFireworkAt = -1;

    const standings = computeLiveStandings();
    const heroIdx = standings.findIndex((r) => r.isHero);
    hero.rank = heroIdx >= 0 ? heroIdx + 1 : 1;
    const rankBonus = cfg.rankBonusScores[Math.min(3, hero.rank - 1)] || 5;
    const totalScore = hero.starScore + hero.jumpScore + rankBonus;

    finalResult = {
      mode: 'sled',
      score: totalScore,
      starScore: hero.starScore,
      jumpScore: hero.jumpScore,
      rankBonus,
      starsCollected: hero.starsCollected,
      rampsHit: hero.rampsHit,
      rank: hero.rank,
      standings: standings.map((s, idx) => ({ rank: idx + 1, name: s.name, isHero: s.isHero, id: s.id || null }))
    };

    // 시상대 정렬
    heroTube.visible = false;
    heroBubble.sprite.visible = false;
    heroRig.root.rotation.set(0, 0, 0);
    standings.forEach((entry, rankIdx) => {
      const slot = podium.slots[Math.min(3, rankIdx)];
      if (entry.isHero) {
        playerPivot.position.set(slot.x, slot.y, slot.z);
        playerPivot.rotation.set(0, 0, 0);
        if (heroRig.playAnim) heroRig.playAnim('cheer', PODIUM_DURATION_SEC);
      } else {
        const ai = aiRacers.find((a) => ('ai_' + aiRacers.indexOf(a)) === entry.key);
        if (ai) {
          ai.tube.visible = false;
          ai.holder.rotation.set(0, 0, 0);
          ai.holder.position.set(slot.x, slot.y, slot.z);
          ai.actor.group.position.set(0, 0, 0);
          ai.actor.group.rotation.y = 0;
          ai.actor.showBubble(rankIdx === 0 ? '🏆' : '🎉', PODIUM_DURATION_SEC);
        }
      }
    });

    playSound('victory');
    spawnBurst(podium.origin.x, podium.origin.y + 3.2, podium.origin.z, 0xFACC15, 22);
    spawnBurst(podium.origin.x - 1.8, podium.origin.y + 2.8, podium.origin.z, 0x38BDF8, 16);
  }

  return {
    mode: 'sled',
    getPhase: () => phase,
    setPhase(nextPhase) {
      if (phase === 'countdown' && nextPhase === 'racing') {
        phase = 'racing';
      }
    },
    triggerAction() {
      if (phase !== 'racing') return false;
      if (hero.jumpTimer > 0 || hero.jumpCooldown > 0) return false;
      hero.jumpTimer = cfg.manualJumpDuration;
      hero.jumpDuration = cfg.manualJumpDuration;
      hero.jumpHeight = cfg.manualJumpHeight;
      hero.jumpIsFlip = false;
      hero.jumpCooldown = cfg.manualJumpCooldown;
      playSound('pop');
      spawnBurst(hero.x, hero.y + 0.3, hero.z, 0xFFFFFF, 8);
      return true;
    },
    triggerSwipe(dir) {
      if (!dir) return;
      shiftHeroLane(dir > 0 ? 1 : -1);
    },
    update(dt, inputX, elapsed, camera) {
      // 배경 애니메이션(관중, 깃발, 아치)
      for (const ref of animatedRefs) {
        if (ref && typeof ref.update === 'function') ref.update(elapsed);
      }

      // 별 회전 애니메이션
      for (const it of items) {
        if (it.kind === 'star' && !it.hit) {
          it.gem.rotation.y = elapsed * 2.8;
          it.ring.rotation.y = -elapsed * 2.2;
          it.ring.rotation.x = Math.sin(elapsed * 2.4) * 0.3;
        }
      }

      // 눈송이 업데이트 (영웅 주변을 따라다님)
      const posAttr = snowGeo.getAttribute('position');
      for (let i = 0; i < snowCount; i++) {
        let sy = posAttr.getY(i) - dt * 3.8;
        let sx = posAttr.getX(i) + Math.sin(elapsed + i) * dt * 0.6;
        if (sy < -4) sy = 10;
        if (sx < -12) sx = 12;
        if (sx > 12) sx = -12;
        posAttr.setXY(i, sx, sy);
      }
      posAttr.needsUpdate = true;
      snowPoints.position.set(hero.x, hero.y, hero.z - 8);

      if (phase === 'countdown') {
        placeHeroOnTube();
        aiRacers.forEach((ai) => {
          ai.actor.update(dt, elapsed, false, 'idle', camera);
        });
        return;
      }

      if (phase === 'podium') {
        podiumElapsed += dt;
        if (podiumElapsed - lastFireworkAt >= 0.72) {
          lastFireworkAt = podiumElapsed;
          const colors = [0xFACC15, 0xEC4899, 0x38BDF8, 0x4ADE80];
          const col = colors[Math.floor(podiumElapsed * 2) % colors.length];
          spawnBurst(
            podium.origin.x + (Math.random() - 0.5) * 4.5,
            podium.origin.y + 3.0 + Math.random() * 1.4,
            podium.origin.z + (Math.random() - 0.5) * 1.5,
            col,
            16
          );
        }
        aiRacers.forEach((ai) => {
          ai.actor.update(dt, elapsed, false, 'happy', camera);
        });
        if (podiumElapsed >= PODIUM_DURATION_SEC && phase !== 'done') {
          phase = 'done';
          if (ctx.onFinish) ctx.onFinish(finalResult);
        }
        return;
      }

      if (phase === 'done') return;

      // ---- racing ----
      raceElapsed += dt;
      if (hero.jumpCooldown > 0) hero.jumpCooldown = Math.max(0, hero.jumpCooldown - dt);
      if (hero.boostTimer > 0) hero.boostTimer = Math.max(0, hero.boostTimer - dt);
      if (hero.stunTimer > 0) hero.stunTimer = Math.max(0, hero.stunTimer - dt);
      if (hero.graceTimer > 0) hero.graceTimer = Math.max(0, hero.graceTimer - dt);
      if (hero.bubbleTimer > 0) hero.bubbleTimer = Math.max(0, hero.bubbleTimer - dt);
      if (hero.laneCooldown > 0) hero.laneCooldown = Math.max(0, hero.laneCooldown - dt);

      // 조이스틱 좌/우 레인 스냅
      const dir = inputX > 0.35 ? 1 : (inputX < -0.35 ? -1 : 0);
      if (dir !== 0 && (dir !== hero.prevInputDir || hero.laneCooldown <= 0)) {
        shiftHeroLane(dir);
        hero.laneCooldown = 0.24;
      }
      hero.prevInputDir = dir;

      const targetX = cfg.laneX[hero.laneIndex];
      const lerpAlpha = Math.min(1, dt / cfg.laneLerpSec * 1.45);
      hero.x += (targetX - hero.x) * lerpAlpha;

      // 속도 계산 (부스터 / 장애물 감속)
      let speed = cfg.baseSpeed;
      if (hero.boostTimer > 0) speed = cfg.rampBoostSpeed;
      else if (hero.stunTimer > 0) speed = cfg.baseSpeed * cfg.obstacleSlowFactor;

      hero.z = Math.max(-cfg.slopeLength, hero.z - speed * dt);
      hero.y = getSlopeY(hero.z, cfg);

      // 점프 물리
      if (hero.jumpTimer > 0) {
        hero.jumpTimer = Math.max(0, hero.jumpTimer - dt);
        const p = 1 - hero.jumpTimer / Math.max(0.01, hero.jumpDuration);
        hero.jumpY = Math.sin(p * Math.PI) * hero.jumpHeight;
        if (hero.jumpTimer === 0) {
          hero.jumpY = 0;
          hero.jumpIsFlip = false;
        }
      } else {
        hero.jumpY = 0;
      }

      // 충돌 판정 (별, 점프대, 장애물)
      for (const it of items) {
        if (it.hit) continue;
        if (Math.abs(it.z - hero.z) > 1.35) continue;
        if (Math.abs(cfg.laneX[it.lane] - hero.x) > 1.25) continue;

        if (it.kind === 'star') {
          it.hit = true;
          it.mesh.visible = false;
          hero.starsCollected += 1;
          hero.starScore += cfg.starScore;
          playSound('pop');
          spawnBurst(hero.x, hero.y + hero.jumpY + 1.1, hero.z, 0x38BDF8, 10);
          spawnBurst(hero.x, hero.y + hero.jumpY + 1.3, hero.z, 0xFACC15, 6);
        } else if (it.kind === 'ramp') {
          it.hit = true;
          hero.rampsHit += 1;
          hero.jumpScore += cfg.rampBonusScore;
          hero.boostTimer = cfg.rampBoostDuration;
          hero.jumpTimer = cfg.rampJumpDuration;
          hero.jumpDuration = cfg.rampJumpDuration;
          hero.jumpHeight = cfg.rampJumpHeight;
          hero.jumpIsFlip = true;
          playSound('correct');
          spawnBurst(hero.x, hero.y + 0.8, hero.z, 0xFACC15, 14);
          spawnBurst(hero.x, hero.y + 1.2, hero.z, 0xEC4899, 10);
          if (onToast) onToast('🌈 무지개 대점프! +' + cfg.rampBonusScore + '점!');
        } else if (it.kind === 'obstacle') {
          if (hero.jumpY < 1.0 && hero.stunTimer <= 0 && hero.graceTimer <= 0) {
            it.hit = true;
            hero.stunTimer = cfg.obstacleStunSec;
            hero.graceTimer = cfg.obstacleStunSec + cfg.obstacleGraceSec;
            hero.bubbleTimer = 1.0;
            playSound('wrong');
            spawnBurst(hero.x, hero.y + 1.0, hero.z, 0xFFFFFF, 10);
          }
        }
      }

      // 포켓몬 3마리 AI 업데이트
      aiRacers.forEach((ai) => {
        if (ai.laneChangeCd > 0) ai.laneChangeCd = Math.max(0, ai.laneChangeCd - dt);

        if (!ai.finished) {
          // 전방 장애물 회피 탐색
          if (ai.laneChangeCd <= 0) {
            const aheadObs = items.some(
              (it) =>
                it.kind === 'obstacle' &&
                it.lane === ai.laneIndex &&
                it.z < ai.z &&
                ai.z - it.z < cfg.aiLaneLookAhead
            );
            if (aheadObs) {
              const candidates = [ai.laneIndex - 1, ai.laneIndex + 1].filter((l) => l >= 0 && l <= 2);
              for (const cand of candidates) {
                const blocked = items.some(
                  (it) =>
                    it.kind === 'obstacle' &&
                    it.lane === cand &&
                    it.z < ai.z &&
                    ai.z - it.z < cfg.aiLaneLookAhead
                );
                if (!blocked) {
                  ai.laneIndex = cand;
                  ai.laneChangeCd = 0.5;
                  break;
                }
              }
            }
          }

          // 고무줄 AI 속도 보정 (영웅 앞뒤 ±8m 범위 유지)
          let aiSpeed = ai.baseSpeed;
          const relDist = hero.z - ai.z; // > 0이면 AI가 영웅보다 앞(-Z)
          if (relDist > cfg.aiRubberBandRange) aiSpeed *= cfg.aiSlowFactor;
          else if (relDist < -cfg.aiRubberBandRange) aiSpeed *= cfg.aiFastFactor;

          ai.z = Math.max(-cfg.slopeLength, ai.z - aiSpeed * dt);
          if (ai.z <= -cfg.slopeLength && !ai.finished) {
            ai.finished = true;
            ai.finishTime = raceElapsed;
            finishOrder.push(ai.name);
          }
        }

        ai.x += (cfg.laneX[ai.laneIndex] - ai.x) * Math.min(1, dt * 7.5);
        ai.y = getSlopeY(ai.z, cfg);
        ai.holder.position.set(ai.x, ai.y, ai.z);
        ai.holder.rotation.x = slopePitch;
        ai.holder.rotation.z = (cfg.laneX[ai.laneIndex] - ai.x) * 0.08;
        ai.actor.update(dt, elapsed, true, ai.finished ? 'happy' : 'idle', camera);
      });

      placeHeroOnTube();

      // 결승선 통과 확인
      if (hero.z <= -cfg.slopeLength && !hero.finished) {
        hero.finished = true;
        hero.finishTime = raceElapsed;
        finishOrder.push('나');
        enterPodiumPhase();
      }
    },
    getHudState() {
      const standings = computeLiveStandings();
      const heroRank = standings.findIndex((s) => s.isHero) + 1;
      const liveScore = hero.starScore + hero.jumpScore;
      return {
        mode: 'sled',
        phase,
        score: finalResult ? finalResult.score : liveScore,
        timeSec: Math.round(raceElapsed * 100) / 100,
        remainMeters: Math.max(0, Math.round(cfg.slopeLength + hero.z)),
        rank: finalResult ? finalResult.rank : (heroRank || 1),
        totalRacers: 4,
        boostActive: hero.boostTimer > 0,
        boostReadyRatio: hero.jumpCooldown <= 0 ? 1 : Math.max(0, 1 - hero.jumpCooldown / cfg.manualJumpCooldown)
      };
    },
    getCameraTargets() {
      if (phase === 'podium' || phase === 'done') {
        return computePodiumCamera(podium, podiumElapsed);
      }
      return {
        pos: new THREE.Vector3(hero.x * 0.55, hero.y + hero.jumpY * 0.35 + 4.9, hero.z + 8.8),
        lookAt: new THREE.Vector3(hero.x * 0.45, hero.y + 0.6, hero.z - 8.5),
        fov: hero.boostTimer > 0 ? 58 : 50,
        lerpSpeed: 8.5,
        lookLerp: 10.0
      };
    },
    dispose() {
      // 중요: 공용 포켓몬 재질 보호를 위해 root에서 분리 후 disposePokemon3D 실행
      aiRacers.forEach((ai) => {
        if (ai.actor) {
          ai.actor.dispose();
          ai.actor = null;
        }
      });
      heroBubble.dispose();
      if (heroRig && heroRig.root) {
        heroRig.root.rotation.set(0, 0, 0);
      }
      disposeObject3D(root);
      if (root.parent) root.parent.remove(root);
      scene.background = prevSky;
      scene.fog = prevFog;
    }
  };
}
