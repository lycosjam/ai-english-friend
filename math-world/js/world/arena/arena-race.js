/* =========================================================
 * js/world/arena/arena-race.js · 레이싱 모드 (오벌 서킷 2바퀴)
 * - 파라메트릭 오벌 트랙 + 빨강/하양 연석 + 타이어 방호벽 + 노란 부스터 패드 3곳
 * - Smart Steer(이탈 방지 자석 조향)로 벽 끼임/역주행 원천 차단
 * - 4분면 체크포인트(0°, 90°, 180°, 270°) 순차 통과 판정으로 2바퀴 완주 측정
 * - 포켓몬 3마리 미니 카트 + 고무줄 AI(±10m 초과 시 0.86x / 1.12x)
 * ========================================================= */
import * as THREE from '../../../vendor/three.module.js';
import { toonMat, disposeObject3D } from '../three-utils.js?v=20261207l';
import { RACE_CONFIG, PODIUM_DURATION_SEC } from './arena-config.js?v=20261220a';
import {
  createArenaPokemonActor,
  buildMiniKartMesh,
  buildStartFinishArch,
  buildSpectatorStand,
  buildCheerFlag,
  buildPodiumStage,
  computePodiumCamera
} from './arena-shared.js?v=20261220a';

export function getOvalPerimeter(cfg = RACE_CONFIG) {
  return 2 * cfg.straightLen + 2 * Math.PI * cfg.curveRadius;
}

export function sampleOvalTrack(rawS, cfg = RACE_CONFIG) {
  const L = cfg.straightLen;
  const R = cfg.curveRadius;
  const halfL = L * 0.5;
  const arcLen = Math.PI * R;
  const P = 2 * L + 2 * arcLen;
  const s = ((rawS % P) + P) % P;

  let x = 0;
  let z = 0;
  let tx = 0;
  let tz = -1;

  if (s < L) {
    // 1) 오른쪽 직선: +Z -> -Z
    x = R;
    z = halfL - s;
    tx = 0;
    tz = -1;
  } else if (s < L + arcLen) {
    // 2) 위쪽 반원 (-Z): ang 0 -> π
    const u = (s - L) / arcLen;
    const ang = u * Math.PI;
    x = Math.cos(ang) * R;
    z = -halfL - Math.sin(ang) * R;
    tx = -Math.sin(ang);
    tz = -Math.cos(ang);
  } else if (s < 2 * L + arcLen) {
    // 3) 왼쪽 직선: -Z -> +Z
    const d = s - (L + arcLen);
    x = -R;
    z = -halfL + d;
    tx = 0;
    tz = 1;
  } else {
    // 4) 아래쪽 반원 (+Z): ang π -> 2π
    const u = (s - (2 * L + arcLen)) / arcLen;
    const ang = Math.PI + u * Math.PI;
    x = Math.cos(ang) * R;
    z = halfL - Math.sin(ang) * R;
    tx = -Math.sin(ang);
    tz = -Math.cos(ang);
  }

  // 오른쪽 법선 벡터 (진행 방향 기준 오른쪽)
  const rx = -tz;
  const rz = tx;
  const yaw = Math.atan2(tx, tz);
  return { x, z, tx, tz, rx, rz, yaw, progress: s / P, perimeter: P };
}

export function stepSmartSteer(lateralOffset, inputX, dt, cfg = RACE_CONFIG) {
  let next = lateralOffset + inputX * cfg.steerLateralSpeed * dt;
  const abs = Math.abs(next);
  if (abs > cfg.smartSteerThreshold) {
    const excess = abs - cfg.smartSteerThreshold;
    next -= Math.sign(next) * excess * cfg.smartSteerRestore * dt;
  }
  const absAfter = Math.abs(next);
  if (Math.abs(inputX) < 0.08 && absAfter > 1.8) {
    next -= Math.sign(next) * (absAfter - 1.8) * 1.4 * dt;
  }
  return Math.max(-cfg.maxLateralOffset, Math.min(cfg.maxLateralOffset, next));
}

function playSound(kind) {
  try {
    const s = window.MathBank && window.MathBank.sound;
    if (!s) return;
    if (kind === 'pop') s.playPop();
    else if (kind === 'correct') s.playCorrect();
    else if (kind === 'victory') s.playVictory();
  } catch (_) {}
}

function buildTrackRibbonGeometry(halfWidth, yOffset, segments, cfg) {
  const P = getOvalPerimeter(cfg);
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const sp = sampleOvalTrack(u * P, cfg);
    const lx = sp.x - sp.rx * halfWidth;
    const lz = sp.z - sp.rz * halfWidth;
    const rx = sp.x + sp.rx * halfWidth;
    const rz = sp.z + sp.rz * halfWidth;
    positions.push(lx, yOffset, lz, rx, yOffset, rz);
    uvs.push(0, u * 16, 1, u * 16);
    if (i < segments) {
      const b = i * 2;
      indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildBoostPadMesh() {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 0.06, 2.2),
    toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.45 })
  );
  base.position.y = 0.04;
  g.add(base);

  const chevMat = toonMat(0xFFFFFF, { emissive: 0xFEF08A, emissiveIntensity: 0.6 });
  for (let i = 0; i < 2; i++) {
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.6, 0.72, 3), chevMat);
    c.rotation.x = Math.PI / 2;
    c.scale.set(1.2, 1.0, 0.2);
    c.position.set(0, 0.09, -0.45 + i * 0.9);
    g.add(c);
  }
  return g;
}

export function createRaceMode(ctx) {
  const { scene, playerPivot, heroRig, spawnBurst, onToast, petIds } = ctx;
  const cfg = RACE_CONFIG;
  const perimeter = getOvalPerimeter(cfg);
  const halfTrack = cfg.trackWidth * 0.5;

  const root = new THREE.Group();
  root.name = 'ArenaRaceRoot';
  scene.add(root);

  const prevSky = scene.background;
  const prevFog = scene.fog;
  scene.background = new THREE.Color(0x60A5FA);
  scene.fog = new THREE.Fog(0xBAE6FD, 36, 108);

  // 1) 초록 경기장 바닥 + 오벌 아스팔트 도로
  const grass = new THREE.Mesh(
    new THREE.PlaneGeometry(118, 118),
    toonMat(0x4ADE80, { rough: 0.85 })
  );
  grass.rotation.x = -Math.PI / 2;
  grass.position.y = -0.02;
  grass.receiveShadow = true;
  root.add(grass);

  const asphaltGeo = buildTrackRibbonGeometry(halfTrack, 0.02, 96, cfg);
  const asphalt = new THREE.Mesh(asphaltGeo, toonMat(0x334155, { rough: 0.88 }));
  asphalt.receiveShadow = true;
  root.add(asphalt);

  // 점선 중앙선
  const dashMat = toonMat(0xF8FAFC, { emissive: 0xFFFFFF, emissiveIntensity: 0.1 });
  const dashGeo = new THREE.BoxGeometry(0.24, 0.02, 1.55);
  const dashCount = 36;
  for (let i = 0; i < dashCount; i++) {
    const sp = sampleOvalTrack((i / dashCount) * perimeter, cfg);
    const dash = new THREE.Mesh(dashGeo, dashMat);
    dash.position.set(sp.x, 0.035, sp.z);
    dash.rotation.y = sp.yaw;
    root.add(dash);
  }

  // 빨강/하양 연석 & 타이어 방호벽
  const curbRed = toonMat(0xEF4444, { rough: 0.6 });
  const curbWhite = toonMat(0xFFFFFF, { rough: 0.6 });
  const curbGeo = new THREE.BoxGeometry(0.55, 0.14, 1.75);
  const tireMat = toonMat(0x0F172A, { rough: 0.9 });
  const tireGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.56, 10);

  const curbSegs = 64;
  for (let i = 0; i < curbSegs; i++) {
    const sp = sampleOvalTrack((i / curbSegs) * perimeter, cfg);
    const mat = i % 2 === 0 ? curbRed : curbWhite;
    [-1, 1].forEach((side) => {
      const dist = halfTrack + 0.25;
      const curb = new THREE.Mesh(curbGeo, mat);
      curb.position.set(sp.x + sp.rx * side * dist, 0.07, sp.z + sp.rz * side * dist);
      curb.rotation.y = sp.yaw;
      root.add(curb);

      if (i % 2 === 0) {
        const tireDist = halfTrack + 0.92;
        const tire = new THREE.Mesh(tireGeo, tireMat);
        tire.position.set(sp.x + sp.rx * side * tireDist, 0.28, sp.z + sp.rz * side * tireDist);
        root.add(tire);
      }
    });
  }

  // 노란 부스터 패드 3곳
  const boostPads = [];
  for (let i = 0; i < cfg.boostPadCount; i++) {
    const sPos = ((i + 0.5) / cfg.boostPadCount) * perimeter;
    const sp = sampleOvalTrack(sPos, cfg);
    const laneOff = i === 1 ? -1.4 : (i === 2 ? 1.4 : 0);
    const padMesh = buildBoostPadMesh();
    padMesh.position.set(sp.x + sp.rx * laneOff, 0.02, sp.z + sp.rz * laneOff);
    padMesh.rotation.y = sp.yaw;
    root.add(padMesh);
    boostPads.push({ s: sPos, laneOff, mesh: padMesh, cooldown: 0 });
  }

  // 스타트/피니시 아치 (s = 0)
  const sp0 = sampleOvalTrack(0, cfg);
  const startArch = buildStartFinishArch('🏁 FINISH · 2바퀴', cfg.trackWidth + 1.4, 0xFACC15);
  startArch.group.position.set(sp0.x, 0, sp0.z);
  startArch.group.rotation.y = sp0.yaw;
  root.add(startArch.group);

  // 관중석 & 깃발
  const animatedRefs = [startArch];
  const standOuterR = buildSpectatorStand(14, -1);
  standOuterR.group.position.set(cfg.curveRadius + 10.5, 0, 0);
  const standOuterL = buildSpectatorStand(14, 1);
  standOuterL.group.position.set(-(cfg.curveRadius + 10.5), 0, 0);
  root.add(standOuterR.group, standOuterL.group);
  animatedRefs.push(standOuterR, standOuterL);

  for (let i = 0; i < 8; i++) {
    const sp = sampleOvalTrack((i / 8) * perimeter, cfg);
    const fl = buildCheerFlag(i % 2 === 0 ? 0xFACC15 : 0xEF4444);
    fl.group.position.set(sp.x + sp.rx * (halfTrack + 2.2), 0, sp.z + sp.rz * (halfTrack + 2.2));
    root.add(fl.group);
    animatedRefs.push(fl);
  }

  // 중앙 인필드 시상대 (0, 0, 0)
  const podium = buildPodiumStage({ x: 0, y: 0, z: 0 }, 0);
  root.add(podium.group);

  // 2) 영웅 미니 카트
  const heroKart = buildMiniKartMesh(cfg.kartColors[0]);
  root.add(heroKart.group);

  const hero = {
    isHero: true,
    name: '나',
    s: -1.5,
    totalDist: 0,
    lateralOffset: 0,
    lap: 1,
    nextCheckpoint: 1,
    lastQuad: 0,
    boostTimer: 0,
    boostCooldown: 0,
    finished: false,
    finishTime: null,
    rank: 1,
    lastSparkAt: 0
  };

  // 3) 포켓몬 3마리 AI 미니 카트
  const aiRacers = petIds.slice(0, 3).map((pid, idx) => {
    const laneOffset = cfg.aiLaneOffsets[idx % cfg.aiLaneOffsets.length];
    const holder = new THREE.Group();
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
      baseSpeed: cfg.baseSpeed * (0.94 + idx * 0.045),
      s: -1.5 - idx * 0.9,
      totalDist: 0,
      finished: false,
      finishTime: null
    };
  });

  let phase = 'countdown';
  let raceElapsed = 0;
  let podiumElapsed = 0;
  let finalResult = null;
  let lastFireworkAt = -1;

  function placeHeroOnTrack(dt = 0) {
    const sp = sampleOvalTrack(hero.s, cfg);
    const wx = sp.x + sp.rx * hero.lateralOffset;
    const wz = sp.z + sp.rz * hero.lateralOffset;

    heroKart.group.position.set(wx, 0, wz);
    heroKart.group.rotation.y = sp.yaw;
    heroKart.setBoosting(hero.boostTimer > 0);
    if (dt > 0 && phase === 'racing') {
      const wheelSpin = (hero.boostTimer > 0 ? 18 : 12) * dt;
      heroKart.wheels.forEach((w) => { w.rotation.x += wheelSpin; });
    }

    playerPivot.position.set(wx, 0.46, wz);
    playerPivot.rotation.set(0, sp.yaw, 0);
    if (heroRig) {
      if (heroRig.legL) heroRig.legL.rotation.x = -1.1;
      if (heroRig.legR) heroRig.legR.rotation.x = -1.1;
      if (heroRig.armL) heroRig.armL.rotation.x = -0.85;
      if (heroRig.armR) heroRig.armR.rotation.x = -0.85;
      if (heroRig.root) heroRig.root.rotation.set(0, 0, 0);
    }
    return { wx, wz, sp };
  }

  function placeAiOnTrack(ai, dt = 0) {
    const sp = sampleOvalTrack(ai.s, cfg);
    const wx = sp.x + sp.rx * ai.laneOffset;
    const wz = sp.z + sp.rz * ai.laneOffset;
    ai.holder.position.set(wx, 0, wz);
    ai.holder.rotation.y = sp.yaw;
    if (dt > 0 && phase === 'racing') {
      ai.kart.wheels.forEach((w) => { w.rotation.x += 12 * dt; });
    }
  }

  // 초기 배치
  placeHeroOnTrack(0);
  aiRacers.forEach((ai) => placeAiOnTrack(ai, 0));

  function computeLiveStandings() {
    const list = [
      { key: 'hero', isHero: true, name: '나', totalDist: hero.totalDist, finished: hero.finished, finishTime: hero.finishTime }
    ];
    aiRacers.forEach((ai, idx) => {
      list.push({
        key: 'ai_' + idx,
        isHero: false,
        id: ai.id,
        name: ai.name,
        totalDist: ai.totalDist,
        finished: ai.finished,
        finishTime: ai.finishTime
      });
    });
    list.sort((a, b) => {
      if (a.finished && b.finished) return (a.finishTime || 0) - (b.finishTime || 0);
      if (a.finished) return -1;
      if (b.finished) return 1;
      return b.totalDist - a.totalDist;
    });
    return list;
  }

  function activateHeroBoost(fromPad = false) {
    hero.boostTimer = cfg.boostDuration;
    playSound('correct');
    const sp = sampleOvalTrack(hero.s, cfg);
    const wx = sp.x + sp.rx * hero.lateralOffset;
    const wz = sp.z + sp.rz * hero.lateralOffset;
    spawnBurst(wx, 0.55, wz, 0xFB923C, 12);
    spawnBurst(wx, 0.75, wz, 0xFACC15, 8);
    if (fromPad && onToast) onToast('⚡ 부스터 패드! 초고속 가속!');
  }

  function enterPodiumPhase() {
    phase = 'podium';
    podiumElapsed = 0;
    lastFireworkAt = -1;

    const standings = computeLiveStandings();
    const heroIdx = standings.findIndex((r) => r.isHero);
    hero.rank = heroIdx >= 0 ? heroIdx + 1 : 1;
    const timeSec = Math.round((hero.finishTime || raceElapsed) * 100) / 100;

    finalResult = {
      mode: 'race',
      timeSec,
      rank: hero.rank,
      totalLaps: cfg.totalLaps,
      standings: standings.map((s, idx) => ({ rank: idx + 1, name: s.name, isHero: s.isHero, id: s.id || null }))
    };

    heroKart.group.visible = false;
    if (heroRig) {
      if (heroRig.legL) heroRig.legL.rotation.x = 0;
      if (heroRig.legR) heroRig.legR.rotation.x = 0;
      if (heroRig.armL) heroRig.armL.rotation.x = 0;
      if (heroRig.armR) heroRig.armR.rotation.x = 0;
    }

    standings.forEach((entry, rankIdx) => {
      const slot = podium.slots[Math.min(3, rankIdx)];
      if (entry.isHero) {
        playerPivot.position.set(slot.x, slot.y, slot.z);
        playerPivot.rotation.set(0, 0, 0);
        if (heroRig && heroRig.playAnim) heroRig.playAnim('cheer', PODIUM_DURATION_SEC);
      } else {
        const ai = aiRacers.find((a, idx) => ('ai_' + idx) === entry.key);
        if (ai) {
          ai.kart.group.visible = false;
          ai.holder.rotation.set(0, 0, 0);
          ai.holder.position.set(slot.x, slot.y, slot.z);
          ai.actor.group.position.set(0, 0, 0);
          ai.actor.group.rotation.y = 0;
          ai.actor.showBubble(rankIdx === 0 ? '🏆' : '🎉', PODIUM_DURATION_SEC);
        }
      }
    });

    playSound('victory');
    spawnBurst(0, 3.2, 0, 0xFACC15, 24);
    spawnBurst(-1.8, 2.8, 0, 0xEC4899, 16);
  }

  return {
    mode: 'race',
    getPhase: () => phase,
    setPhase(nextPhase) {
      if (phase === 'countdown' && nextPhase === 'racing') {
        phase = 'racing';
      }
    },
    triggerAction() {
      if (phase !== 'racing') return false;
      if (hero.boostCooldown > 0) return false;
      hero.boostCooldown = cfg.boostCooldown;
      activateHeroBoost(false);
      return true;
    },
    triggerSwipe() {},
    update(dt, inputX, elapsed, camera) {
      for (const ref of animatedRefs) {
        if (ref && typeof ref.update === 'function') ref.update(elapsed);
      }

      if (phase === 'countdown') {
        placeHeroOnTrack(0);
        aiRacers.forEach((ai) => {
          placeAiOnTrack(ai, 0);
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
          spawnBurst((Math.random() - 0.5) * 4.6, 3.0 + Math.random() * 1.4, (Math.random() - 0.5) * 1.6, col, 16);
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
      if (hero.boostTimer > 0) hero.boostTimer = Math.max(0, hero.boostTimer - dt);
      if (hero.boostCooldown > 0) hero.boostCooldown = Math.max(0, hero.boostCooldown - dt);

      const speed = hero.boostTimer > 0 ? cfg.boostSpeed : cfg.baseSpeed;
      hero.s += speed * dt;
      hero.totalDist += speed * dt;
      hero.lateralOffset = stepSmartSteer(hero.lateralOffset, inputX, dt, cfg);

      // 부스터 패드 통과 판정
      const sMod = ((hero.s % perimeter) + perimeter) % perimeter;
      for (const pad of boostPads) {
        if (pad.cooldown > 0) pad.cooldown = Math.max(0, pad.cooldown - dt);
        const ds = Math.abs(sMod - pad.s);
        const wrapDs = Math.min(ds, perimeter - ds);
        if (pad.cooldown <= 0 && wrapDs < 1.5 && Math.abs(hero.lateralOffset - pad.laneOff) < 1.55) {
          pad.cooldown = 1.6;
          activateHeroBoost(true);
        }
      }

      const heroPos = placeHeroOnTrack(dt);
      if (hero.boostTimer > 0 && raceElapsed - hero.lastSparkAt > 0.08) {
        hero.lastSparkAt = raceElapsed;
        spawnBurst(heroPos.wx - heroPos.sp.tx * 1.1, 0.42, heroPos.wz - heroPos.sp.tz * 1.1, 0xFB923C, 4);
      }

      // 4분면 체크포인트(0°, 90°, 180°, 270°) 판정
      const normP = sMod / perimeter;
      const quad = Math.min(3, Math.floor(normP * 4));
      if (quad === hero.nextCheckpoint && quad > 0) {
        hero.nextCheckpoint += 1;
      } else if (quad === 0 && hero.lastQuad === 3 && hero.nextCheckpoint >= 4) {
        if (hero.lap < cfg.totalLaps) {
          hero.lap += 1;
          hero.nextCheckpoint = 1;
          playSound('correct');
          if (onToast) onToast('🏁 마지막 바퀴! 파이팅!');
        } else {
          hero.finished = true;
          hero.finishTime = raceElapsed;
          enterPodiumPhase();
          return;
        }
      }
      hero.lastQuad = quad;

      // 포켓몬 3마리 고무줄 AI
      aiRacers.forEach((ai) => {
        if (!ai.finished) {
          let aiSpeed = ai.baseSpeed;
          const distDiff = ai.totalDist - hero.totalDist;
          if (distDiff > cfg.aiRubberBandDist) aiSpeed *= cfg.aiSlowFactor;
          else if (distDiff < -cfg.aiRubberBandDist) aiSpeed *= cfg.aiFastFactor;

          ai.s += aiSpeed * dt;
          ai.totalDist += aiSpeed * dt;
          if (ai.totalDist >= perimeter * cfg.totalLaps) {
            ai.finished = true;
            ai.finishTime = raceElapsed;
          }
        }
        placeAiOnTrack(ai, dt);
        ai.actor.update(dt, elapsed, true, ai.finished ? 'happy' : 'idle', camera);
      });
    },
    getHudState() {
      const standings = computeLiveStandings();
      const heroRank = standings.findIndex((s) => s.isHero) + 1;
      return {
        mode: 'race',
        phase,
        timeSec: Math.round((hero.finishTime || raceElapsed) * 100) / 100,
        lap: hero.lap,
        totalLaps: cfg.totalLaps,
        rank: finalResult ? finalResult.rank : (heroRank || 1),
        totalRacers: 4,
        boostActive: hero.boostTimer > 0,
        boostReadyRatio: hero.boostCooldown <= 0 ? 1 : Math.max(0, 1 - hero.boostCooldown / cfg.boostCooldown)
      };
    },
    getCameraTargets() {
      if (phase === 'podium' || phase === 'done') {
        return computePodiumCamera(podium, podiumElapsed);
      }
      const sp = sampleOvalTrack(hero.s, cfg);
      const wx = sp.x + sp.rx * hero.lateralOffset;
      const wz = sp.z + sp.rz * hero.lateralOffset;
      return {
        pos: new THREE.Vector3(wx - sp.tx * 7.8, 4.9, wz - sp.tz * 7.8),
        lookAt: new THREE.Vector3(wx + sp.tx * 7.0, 0.9, wz + sp.tz * 7.0),
        fov: hero.boostTimer > 0 ? 60 : 52,
        lerpSpeed: 7.5,
        lookLerp: 9.0
      };
    },
    dispose() {
      aiRacers.forEach((ai) => {
        if (ai.actor) {
          ai.actor.dispose();
          ai.actor = null;
        }
      });
      if (heroRig) {
        if (heroRig.legL) heroRig.legL.rotation.x = 0;
        if (heroRig.legR) heroRig.legR.rotation.x = 0;
        if (heroRig.armL) heroRig.armL.rotation.x = 0;
        if (heroRig.armR) heroRig.armR.rotation.x = 0;
        if (heroRig.root) heroRig.root.rotation.set(0, 0, 0);
      }
      disposeObject3D(root);
      if (root.parent) root.parent.remove(root);
      scene.background = prevSky;
      scene.fog = prevFog;
    }
  };
}
