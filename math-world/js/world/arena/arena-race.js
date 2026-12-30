/* =========================================================
 * js/world/arena/arena-race.js · 레이싱 롱 코스 퍼사드 (540m · 마리오카트 그랑프리 1바퀴)
 * - 트랙 수학(race-math.js), 서킷/고가다리 메시(race-track-mesh.js), 소품/카트(race-props.js) 조합
 * - 서킷 랩 래핑(wrapDeltaS)·미니맵 좌표 투영 정합성 및 disposeObject3D 완전 해제 보존
 * ========================================================= */
import * as THREE from '../../../vendor/three.module.js';
import { disposeObject3D } from '../three-utils.js?v=20261207l';
import { RACE_CONFIG, ARENA_ITEM_CONFIG, PODIUM_DURATION_SEC } from './arena-config.js?v=20261220e';
import {
  createArenaPokemonActor,
  createEmojiBubbleSprite,
  computePodiumCamera,
  rollAutoArenaItem
} from './arena-shared.js?v=20261230a';
import {
  createGrandPrixTrack,
  sampleCircuitTrack,
  stepSmartSteer,
  wrapDeltaS,
  computeLiveStandings
} from './race-math.js?v=20261230a';
import {
  buildRaceTrackScene,
  disposeRaceTrackInstanced
} from './race-track-mesh.js?v=20261230a';
import {
  createRaceProps,
  createRaceRacers,
  updateRaceItemBoxes,
  updateRaceProjectiles
} from './race-props.js?v=20261230a';

export {
  createGrandPrixTrack,
  sampleCircuitTrack,
  stepSmartSteer,
  wrapDeltaS,
  computeLiveStandings
};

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

export function createRaceMode(ctx) {
  const { scene, playerPivot, heroRig, spawnBurst, onToast, petIds } = ctx;
  const cfg = RACE_CONFIG;
  const itemCfg = ARENA_ITEM_CONFIG;
  const track = createGrandPrixTrack(cfg);
  const perimeter = track.length;

  const root = new THREE.Group();
  root.name = 'ArenaRaceGrandPrixRoot';
  scene.add(root);

  const prevSky = scene.background;
  const prevFog = scene.fog;
  scene.background = new THREE.Color(0x60A5FA);
  scene.fog = new THREE.Fog(0xBAE6FD, 58, 195);

  // 1~3) 잔디·아스팔트·무지개 고가다리·지름길·InstancedMesh 연석/타이어/나무·아치·관중석·시상대
  const trackScene = buildRaceTrackScene(root, track, cfg);
  const { animatedRefs, podium } = trackScene;

  // 4~5) 부스터 패드·바나나·기름 웅덩이·? 아이템 박스·투사체
  const props = createRaceProps(root, track, cfg, itemCfg);
  const {
    boostPads,
    bananas,
    oilSlicks,
    itemBoxes,
    projectiles,
    addBananaAtS,
    spawnPokeballProjectile
  } = props;

  // 6) 영웅 & 포켓몬 3마리 미니 카트 + 무적 스타 쉴드 + 말풍선
  const {
    heroKart,
    heroStarShield,
    heroBubble,
    aiRacers
  } = createRaceRacers(root, cfg, petIds, {
    createArenaPokemonActor,
    createEmojiBubbleSprite
  });

  if (playerPivot) playerPivot.rotation.order = 'YXZ';

  const hero = {
    isHero: true,
    name: '나',
    s: -2.0,
    totalDist: 0,
    lateralOffset: 0,
    lastSector: 1,
    highestSector: 1,
    boostTimer: 0,
    boostSpeed: cfg.boostSpeed,
    boostCooldown: 0,
    starTimer: 0,
    spinTimer: 0,
    spinDuration: cfg.spinOutSec,
    oilTimer: 0,
    graceTimer: 0,
    bubbleTimer: 0,
    itemBanner: null,
    itemBannerSeq: 0,
    finished: false,
    finishTime: null,
    rank: 1,
    lastSparkAt: 0,
    driftYaw: 0
  };

  let phase = 'countdown';
  let raceElapsed = 0;
  let podiumElapsed = 0;
  let finalResult = null;
  let lastFireworkAt = -1;
  let aiGlobalHeroAttackCd = 4.0;

  function triggerItemBanner(text, kind) {
    hero.itemBannerSeq += 1;
    hero.itemBanner = { seq: hero.itemBannerSeq, text, kind };
  }

  function applyHeroSpinOut(msg, emoji = '😵') {
    if (hero.starTimer > 0) return false;
    if (hero.graceTimer > 0 || hero.spinTimer > 0) return false;
    hero.spinTimer = cfg.spinOutSec;
    hero.spinDuration = cfg.spinOutSec;
    hero.graceTimer = cfg.hitGraceSec;
    hero.bubbleTimer = 1.15;
    heroBubble.setEmoji(emoji);
    playSound('wrong');
    const sp = sampleCircuitTrack(track, hero.s);
    spawnBurst(sp.x + sp.rx * hero.lateralOffset, sp.y + 0.9, sp.z + sp.rz * hero.lateralOffset, 0xFACC15, 12);
    if (msg && onToast) onToast(msg);
    return true;
  }

  function activateAutoHeroItem(heroRank) {
    const aheadList = aiRacers
      .filter((ai) => !ai.finished && ai.totalDist > hero.totalDist && (ai.totalDist - hero.totalDist) < itemCfg.pokeballLockRange)
      .sort((a, b) => (a.totalDist - hero.totalDist) - (b.totalDist - hero.totalDist));
    const rolled = rollAutoArenaItem(heroRank, aheadList.length > 0);
    playSound('correct');
    triggerItemBanner(rolled.label, rolled.kind);
    const sp = sampleCircuitTrack(track, hero.s);
    const wx = sp.x + sp.rx * hero.lateralOffset;
    const wz = sp.z + sp.rz * hero.lateralOffset;

    if (rolled.id === 'turbo') {
      hero.boostTimer = Math.max(hero.boostTimer, itemCfg.turboDuration);
      hero.boostSpeed = itemCfg.turboSpeedRace;
      spawnBurst(wx, sp.y + 0.65, wz, 0xFB923C, 14);
    } else if (rolled.id === 'star') {
      hero.starTimer = Math.max(hero.starTimer, itemCfg.starDuration);
      hero.spinTimer = 0;
      hero.oilTimer = 0;
      spawnBurst(wx, sp.y + 1.0, wz, 0xFACC15, 16);
    } else if (rolled.id === 'banana') {
      const b = addBananaAtS(hero.s - 2.6, hero.lateralOffset, true);
      b.cooldown = 0.8;
      spawnBurst(wx - sp.tx * 2.0, sp.y + 0.55, wz - sp.tz * 2.0, 0xFACC15, 10);
    } else if (rolled.id === 'pokeball') {
      spawnPokeballProjectile(true, null, hero.s + 1.8, hero.lateralOffset, aheadList[0] || null);
      spawnBurst(wx + sp.tx * 1.4, sp.y + 0.75, wz + sp.tz * 1.4, 0xEF4444, 10);
    }
  }

  function placeHeroOnTrack(dt = 0) {
    const sp = sampleCircuitTrack(track, hero.s);
    const wx = sp.x + sp.rx * hero.lateralOffset;
    const wz = sp.z + sp.rz * hero.lateralOffset;
    const spinYaw = hero.spinTimer > 0
      ? (1 - hero.spinTimer / Math.max(0.05, hero.spinDuration)) * Math.PI * 4
      : 0;

    heroKart.group.position.set(wx, sp.y, wz);
    heroKart.group.rotation.set(sp.pitch, sp.yaw + hero.driftYaw + spinYaw, 0);
    heroKart.setBoosting(hero.boostTimer > 0 || hero.starTimer > 0);
    if (dt > 0 && phase === 'racing') {
      const wheelSpin = (hero.boostTimer > 0 || hero.starTimer > 0 ? 18 : 12) * dt;
      heroKart.wheels.forEach((w) => { w.rotation.x += wheelSpin; });
    }

    heroStarShield.group.visible = hero.starTimer > 0;
    if (hero.starTimer > 0) {
      heroStarShield.group.position.set(wx, sp.y + 0.25, wz);
      heroStarShield.update(raceElapsed);
    }

    if (playerPivot) {
      playerPivot.rotation.order = 'YXZ';
      playerPivot.position.set(wx, sp.y + 0.46, wz);
      playerPivot.rotation.set(0, sp.yaw + hero.driftYaw + spinYaw, 0);
    }
    if (heroRig) {
      if (heroRig.legL) heroRig.legL.rotation.x = -1.1;
      if (heroRig.legR) heroRig.legR.rotation.x = -1.1;
      if (heroRig.armL) heroRig.armL.rotation.x = -0.85;
      if (heroRig.armR) heroRig.armR.rotation.x = -0.85;
      if (heroRig.root) heroRig.root.rotation.set(sp.pitch * 0.45, 0, 0);
    }

    if (hero.bubbleTimer > 0) {
      heroBubble.sprite.visible = true;
      heroBubble.sprite.position.set(wx, sp.y + 2.55, wz);
    } else {
      heroBubble.sprite.visible = false;
    }

    return { wx, wy: sp.y, wz, sp };
  }

  function placeAiOnTrack(ai, dt = 0) {
    const sp = sampleCircuitTrack(track, ai.s);
    const wx = sp.x + sp.rx * ai.laneOffset;
    const wz = sp.z + sp.rz * ai.laneOffset;
    const spinYaw = ai.spinTimer > 0
      ? (1 - ai.spinTimer / Math.max(0.05, ai.spinDuration)) * Math.PI * 4
      : 0;
    ai.holder.position.set(wx, sp.y, wz);
    ai.holder.rotation.set(sp.pitch, sp.yaw + spinYaw, 0);
    ai.kart.setBoosting(ai.boostTimer > 0);
    if (dt > 0 && phase === 'racing') {
      ai.kart.wheels.forEach((w) => { w.rotation.x += (ai.boostTimer > 0 ? 18 : 12) * dt; });
    }
  }

  placeHeroOnTrack(0);
  aiRacers.forEach((ai) => placeAiOnTrack(ai, 0));

  function activateHeroBoost(fromPad = false) {
    hero.boostTimer = Math.max(hero.boostTimer, cfg.boostDuration);
    hero.boostSpeed = cfg.boostSpeed;
    playSound('correct');
    const sp = sampleCircuitTrack(track, hero.s);
    spawnBurst(sp.x + sp.rx * hero.lateralOffset, sp.y + 0.55, sp.z + sp.rz * hero.lateralOffset, 0xFB923C, 12);
    spawnBurst(sp.x + sp.rx * hero.lateralOffset, sp.y + 0.78, sp.z + sp.rz * hero.lateralOffset, 0xFACC15, 8);
    if (fromPad && onToast) onToast('⚡ 부스터 패드! 초고속 가속!');
  }

  function enterPodiumPhase() {
    phase = 'podium';
    podiumElapsed = 0;
    lastFireworkAt = -1;

    const standings = computeLiveStandings(hero, aiRacers);
    const heroIdx = standings.findIndex((r) => r.isHero);
    hero.rank = heroIdx >= 0 ? heroIdx + 1 : 1;
    const timeSec = Math.round((hero.finishTime || raceElapsed) * 100) / 100;

    finalResult = {
      mode: 'race',
      timeSec,
      rank: hero.rank,
      totalLaps: 1,
      trackLength: Math.round(perimeter),
      standings: standings.map((s, idx) => ({ rank: idx + 1, name: s.name, isHero: s.isHero, id: s.id || null }))
    };

    heroKart.group.visible = false;
    heroStarShield.group.visible = false;
    heroBubble.sprite.visible = false;
    if (heroRig) {
      if (heroRig.legL) heroRig.legL.rotation.x = 0;
      if (heroRig.legR) heroRig.legR.rotation.x = 0;
      if (heroRig.armL) heroRig.armL.rotation.x = 0;
      if (heroRig.armR) heroRig.armR.rotation.x = 0;
      if (heroRig.root) heroRig.root.rotation.set(0, 0, 0);
    }

    standings.forEach((entry, rankIdx) => {
      const slot = podium.slots[Math.min(3, rankIdx)];
      if (entry.isHero) {
        playerPivot.rotation.order = 'XYZ';
        playerPivot.position.set(slot.x, slot.y, slot.z);
        playerPivot.rotation.set(0, 0, 0);
        if (heroRig && heroRig.playAnim) heroRig.playAnim('cheer', PODIUM_DURATION_SEC);
      } else {
        const ai = aiRacers.find((a, idx) => ('ai_' + idx) === entry.key);
        if (ai) {
          ai.kart.group.visible = false;
          ai.holder.rotation.order = 'XYZ';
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
      if (phase === 'countdown' && nextPhase === 'racing') phase = 'racing';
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
      updateRaceItemBoxes(itemBoxes, dt, elapsed);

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
        aiRacers.forEach((ai) => ai.actor.update(dt, elapsed, false, 'happy', camera));
        if (podiumElapsed >= PODIUM_DURATION_SEC && phase !== 'done') {
          phase = 'done';
          if (ctx.onFinish) ctx.onFinish(finalResult);
        }
        return;
      }

      if (phase === 'done') return;

      // ---- racing ----
      raceElapsed += dt;
      if (aiGlobalHeroAttackCd > 0) aiGlobalHeroAttackCd = Math.max(0, aiGlobalHeroAttackCd - dt);
      if (hero.boostTimer > 0) hero.boostTimer = Math.max(0, hero.boostTimer - dt);
      if (hero.boostCooldown > 0) hero.boostCooldown = Math.max(0, hero.boostCooldown - dt);
      if (hero.starTimer > 0) hero.starTimer = Math.max(0, hero.starTimer - dt);
      if (hero.spinTimer > 0) hero.spinTimer = Math.max(0, hero.spinTimer - dt);
      if (hero.oilTimer > 0) hero.oilTimer = Math.max(0, hero.oilTimer - dt);
      if (hero.graceTimer > 0) hero.graceTimer = Math.max(0, hero.graceTimer - dt);
      if (hero.bubbleTimer > 0) hero.bubbleTimer = Math.max(0, hero.bubbleTimer - dt);

      const curSample = sampleCircuitTrack(track, hero.s);
      const inShortcutLane =
        curSample.progress >= cfg.shortcutMinT &&
        curSample.progress <= cfg.shortcutMaxT &&
        hero.lateralOffset < -3.7;

      let speed = cfg.baseSpeed;
      if (hero.starTimer > 0) speed = Math.max(speed * itemCfg.starSpeedMult, cfg.baseSpeed * 1.24);
      if (hero.boostTimer > 0) speed = Math.max(speed, hero.boostSpeed);
      else if (hero.spinTimer > 0) speed *= cfg.spinSlowFactor;
      else if (hero.oilTimer > 0) speed *= cfg.oilSlowFactor;
      if (inShortcutLane) speed *= cfg.shortcutSpeedFactor;

      hero.s += speed * dt;
      hero.totalDist += speed * dt;
      const steerInput = hero.spinTimer > 0 ? inputX * 0.25 : inputX;
      hero.lateralOffset = stepSmartSteer(hero.lateralOffset, steerInput, dt, cfg, curSample, curSample.progress);

      // 드리프트 연출 & 스파크
      const isDrifting = hero.spinTimer <= 0 && Math.abs(curSample.curvature) > 0.022 && Math.abs(inputX) > 0.22;
      const targetDrift = isDrifting ? -Math.sign(inputX) * 0.16 : 0;
      hero.driftYaw += (targetDrift - hero.driftYaw) * Math.min(1, dt * 8.5);

      // 부스터 패드
      for (const pad of boostPads) {
        if (pad.cooldown > 0) pad.cooldown = Math.max(0, pad.cooldown - dt);
        if (pad.cooldown <= 0 && Math.abs(wrapDeltaS(hero.s, pad.s, perimeter)) < 2.2 && Math.abs(hero.lateralOffset - pad.laneOff) < 1.95) {
          pad.cooldown = 1.6;
          activateHeroBoost(true);
        }
      }

      // ? 아이템 박스 (통과 시 즉시 자동 발동!)
      for (const ib of itemBoxes) {
        if (ib.respawnTimer > 0) continue;
        if (Math.abs(wrapDeltaS(hero.s, ib.s, perimeter)) < 1.9 && Math.abs(hero.lateralOffset - ib.laneOff) < 1.75) {
          ib.respawnTimer = itemCfg.itemBoxRespawnSec;
          ib.mesh.visible = false;
          const standings = computeLiveStandings(hero, aiRacers);
          const heroRank = standings.findIndex((s) => s.isHero) + 1;
          activateAutoHeroItem(heroRank);
        }
      }

      // 바나나 껍질 (영웅 충돌)
      for (let i = bananas.length - 1; i >= 0; i--) {
        const bn = bananas[i];
        if (!bn.active) {
          if (!bn.isDropped && bn.respawnTimer > 0) {
            bn.respawnTimer = Math.max(0, bn.respawnTimer - dt);
            if (bn.respawnTimer === 0) {
              bn.active = true;
              bn.mesh.visible = true;
            }
          }
          continue;
        }
        if (bn.cooldown > 0) {
          bn.cooldown = Math.max(0, bn.cooldown - dt);
          continue;
        }
        if (Math.abs(wrapDeltaS(hero.s, bn.s, perimeter)) < 1.6 && Math.abs(hero.lateralOffset - bn.laneOff) < 1.35) {
          if (hero.starTimer > 0) {
            bn.active = false;
            bn.mesh.visible = false;
            bn.respawnTimer = 6.0;
            const bsp = sampleCircuitTrack(track, bn.s);
            spawnBurst(bsp.x + bsp.rx * bn.laneOff, bsp.y + 0.5, bsp.z + bsp.rz * bn.laneOff, 0xFACC15, 10);
          } else if (applyHeroSpinOut('🍌 바나나에 미끄러졌어요! 빙글빙글~', '😵')) {
            bn.active = false;
            bn.mesh.visible = false;
            bn.respawnTimer = 7.0;
          }
        }
      }

      // 기름 웅덩이 (영웅 감속)
      for (const oil of oilSlicks) {
        if (hero.starTimer > 0) continue;
        if (Math.abs(wrapDeltaS(hero.s, oil.s, perimeter)) < 1.7 && Math.abs(hero.lateralOffset - oil.laneOff) < 1.55) {
          if (hero.oilTimer <= 0.1) {
            hero.oilTimer = cfg.oilSlowSec;
            hero.bubbleTimer = 0.8;
            heroBubble.setEmoji('😵');
            playSound('wrong');
            if (onToast) onToast('🛢️ 기름 웅덩이! 미끄러져요~');
          }
        }
      }

      // 몬스터볼 투사체 (영웅 + AI 발사)
      updateRaceProjectiles(projectiles, dt, track, hero, aiRacers, itemCfg, {
        playSound,
        spawnBurst,
        onToast,
        applyHeroSpinOut
      });

      const heroPos = placeHeroOnTrack(dt);
      if ((hero.boostTimer > 0 || hero.starTimer > 0 || isDrifting) && raceElapsed - hero.lastSparkAt > 0.085) {
        hero.lastSparkAt = raceElapsed;
        const sparkCol = hero.starTimer > 0 ? 0x38BDF8 : (hero.boostTimer > 0 ? 0xFB923C : 0xFACC15);
        spawnBurst(heroPos.wx - heroPos.sp.tx * 1.15, heroPos.wy + 0.35, heroPos.wz - heroPos.sp.tz * 1.15, sparkCol, 4);
      }

      // 5섹터 체크포인트 & 완주 판정 (1바퀴 대장정)
      const normP = Math.max(0, Math.min(0.9999, hero.totalDist / perimeter));
      const sector = Math.min(cfg.totalSectors, Math.floor(normP * cfg.totalSectors) + 1);
      if (sector > hero.lastSector) {
        hero.lastSector = sector;
        hero.highestSector = Math.max(hero.highestSector, sector);
        const secInfo = cfg.sectors[sector - 1];
        if (secInfo && onToast) onToast(`🏎️ 섹터 ${sector}/5 · ${secInfo.name}!`);
      }

      if (hero.totalDist >= perimeter && hero.highestSector >= cfg.totalSectors && !hero.finished) {
        hero.finished = true;
        hero.finishTime = raceElapsed;
        enterPodiumPhase();
        return;
      }

      // 포켓몬 3마리 고무줄 AI (바나나 회피/미끄럼 + 몬스터볼 발사/바나나 투척/터보!)
      aiRacers.forEach((ai) => {
        if (ai.dodgeCd > 0) ai.dodgeCd = Math.max(0, ai.dodgeCd - dt);
        if (ai.spinTimer > 0) ai.spinTimer = Math.max(0, ai.spinTimer - dt);
        if (ai.boostTimer > 0) ai.boostTimer = Math.max(0, ai.boostTimer - dt);
        if (ai.graceTimer > 0) ai.graceTimer = Math.max(0, ai.graceTimer - dt);
        if (ai.itemCd > 0) ai.itemCd = Math.max(0, ai.itemCd - dt);

        if (!ai.finished) {
          if (ai.dodgeCd <= 0) {
            const aheadBanana = bananas.find((bn) => {
              if (!bn.active) return false;
              const ds = wrapDeltaS(bn.s, ai.s, perimeter);
              return ds > 1.5 && ds < 14 && Math.abs(bn.laneOff - ai.targetLaneOffset) < 1.35;
            });
            if (aheadBanana && Math.random() < 0.62) {
              ai.targetLaneOffset = aheadBanana.laneOff >= 0 ? -2.2 : 2.2;
              ai.dodgeCd = 0.85;
            }
          }

          if (ai.itemCd <= 0 && ai.spinTimer <= 0) {
            const distBehindHero = hero.totalDist - ai.totalDist;
            if (distBehindHero > 4.5 && distBehindHero < 32 && aiGlobalHeroAttackCd <= 0 && hero.graceTimer <= 0 && !hero.finished) {
              aiGlobalHeroAttackCd = itemCfg.aiGlobalHeroAttackCd;
              spawnPokeballProjectile(false, ai, ai.s + 1.8, ai.laneOffset, null);
              ai.actor.showBubble('🔴', 1.1);
              ai.itemCd = itemCfg.aiFireMinCd + Math.random() * (itemCfg.aiFireMaxCd - itemCfg.aiFireMinCd);
              if (onToast) onToast(`⚠️ ${ai.name}이(가) 몬스터볼을 쐈어요!`);
            } else if (Math.random() < 0.5) {
              const b = addBananaAtS(ai.s - 2.6, ai.laneOffset, true);
              b.cooldown = 0.8;
              ai.actor.showBubble('🍌', 0.9);
              ai.itemCd = 7.5 + Math.random() * 5.0;
            } else {
              ai.boostTimer = 1.25;
              ai.actor.showBubble('🔥', 0.9);
              ai.itemCd = 8.0 + Math.random() * 4.5;
            }
          }

          if (ai.spinTimer <= 0 && ai.graceTimer <= 0) {
            for (const bn of bananas) {
              if (!bn.active || bn.cooldown > 0) continue;
              if (Math.abs(wrapDeltaS(ai.s, bn.s, perimeter)) < 1.35 && Math.abs(ai.laneOffset - bn.laneOff) < 1.2) {
                bn.active = false;
                bn.mesh.visible = false;
                bn.respawnTimer = 7.0;
                ai.spinTimer = ai.spinDuration;
                ai.graceTimer = 1.5;
                ai.actor.showBubble('😵', 1.1);
                const bsp = sampleCircuitTrack(track, ai.s);
                spawnBurst(bsp.x + bsp.rx * ai.laneOffset, bsp.y + 0.7, bsp.z + bsp.rz * ai.laneOffset, 0xFACC15, 8);
                break;
              }
            }
          }

          let aiSpeed = ai.baseSpeed;
          if (ai.boostTimer > 0) aiSpeed *= 1.28;
          if (ai.spinTimer > 0) aiSpeed *= cfg.spinSlowFactor;
          const distDiff = ai.totalDist - hero.totalDist;
          if (distDiff > cfg.aiRubberBandDist) aiSpeed *= cfg.aiSlowFactor;
          else if (distDiff < -cfg.aiRubberBandDist) aiSpeed *= cfg.aiFastFactor;

          ai.s += aiSpeed * dt;
          ai.totalDist += aiSpeed * dt;
          if (ai.totalDist >= perimeter) {
            ai.finished = true;
            ai.finishTime = raceElapsed;
          }
        }
        ai.laneOffset += (ai.targetLaneOffset - ai.laneOffset) * Math.min(1, dt * 4.2);
        placeAiOnTrack(ai, dt);
        ai.actor.update(dt, elapsed, true, ai.finished ? 'happy' : 'idle', camera);
      });
    },
    getHudState() {
      const standings = computeLiveStandings(hero, aiRacers);
      const heroRank = standings.findIndex((s) => s.isHero) + 1;
      const progressPct = Math.min(100, Math.round((hero.totalDist / perimeter) * 100));
      const sector = Math.min(cfg.totalSectors, Math.floor(Math.min(0.999, hero.totalDist / perimeter) * cfg.totalSectors) + 1);
      const secInfo = cfg.sectors[sector - 1] || cfg.sectors[0];
      const incomingWarning = projectiles.some((pr) => {
        if (pr.ownerIsHero) return false;
        const behind = wrapDeltaS(hero.s, pr.s, perimeter);
        return behind > 0 && behind < 26;
      });

      const racers = [];
      aiRacers.forEach((ai) => {
        const sp = sampleCircuitTrack(track, ai.s);
        const pt = track.worldToMinimap(sp.x + sp.rx * ai.laneOffset, sp.z + sp.rz * ai.laneOffset);
        racers.push({ nx: pt.nx, ny: pt.ny, isHero: false });
      });
      const hsp = sampleCircuitTrack(track, hero.s);
      const hpt = track.worldToMinimap(hsp.x + hsp.rx * hero.lateralOffset, hsp.z + hsp.rz * hero.lateralOffset);
      racers.push({ nx: hpt.nx, ny: hpt.ny, isHero: true });

      return {
        mode: 'race',
        phase,
        timeSec: Math.round((hero.finishTime || raceElapsed) * 100) / 100,
        lap: 1,
        totalLaps: 1,
        progressPct,
        sector,
        totalSectors: cfg.totalSectors,
        sectorName: secInfo ? secInfo.short : '',
        remainMeters: Math.max(0, Math.round(perimeter - hero.totalDist)),
        rank: finalResult ? finalResult.rank : (heroRank || 1),
        totalRacers: 4,
        boostActive: hero.boostTimer > 0 || hero.starTimer > 0,
        starActive: hero.starTimer > 0,
        incomingWarning,
        itemBanner: hero.itemBanner,
        boostReadyRatio: hero.boostCooldown <= 0 ? 1 : Math.max(0, 1 - hero.boostCooldown / cfg.boostCooldown),
        minimap: {
          closed: true,
          outline: track.minimap.outline,
          shortcutOutline: track.minimap.shortcutOutline,
          startPt: track.minimap.startPt,
          racers
        }
      };
    },
    getCameraTargets() {
      if (phase === 'podium' || phase === 'done') {
        return computePodiumCamera(podium, podiumElapsed);
      }
      const sp = sampleCircuitTrack(track, hero.s);
      const wx = sp.x + sp.rx * hero.lateralOffset;
      const wz = sp.z + sp.rz * hero.lateralOffset;
      const backX = -sp.tx * 8.6;
      const backZ = -sp.tz * 8.6;
      return {
        pos: new THREE.Vector3(wx + backX, sp.y + 5.1, wz + backZ),
        lookAt: new THREE.Vector3(wx + sp.tx * 9.5, sp.y + 1.0 + sp.ty * 3.0, wz + sp.tz * 9.5),
        fov: (hero.boostTimer > 0 || hero.starTimer > 0) ? 62 : 54,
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
      heroBubble.dispose();
      bananas.length = 0;
      projectiles.length = 0;
      if (playerPivot) {
        playerPivot.rotation.order = 'XYZ';
        playerPivot.rotation.set(0, 0, 0);
      }
      if (heroRig) {
        if (heroRig.legL) heroRig.legL.rotation.x = 0;
        if (heroRig.legR) heroRig.legR.rotation.x = 0;
        if (heroRig.armL) heroRig.armL.rotation.x = 0;
        if (heroRig.armR) heroRig.armR.rotation.x = 0;
        if (heroRig.root) heroRig.root.rotation.set(0, 0, 0);
      }
      disposeRaceTrackInstanced(trackScene);
      disposeObject3D(root);
      if (root.parent) root.parent.remove(root);
      scene.background = prevSky;
      scene.fog = prevFog;
    }
  };
}
