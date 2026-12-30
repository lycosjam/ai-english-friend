/* =========================================================
 * js/world/arena/arena-sled.js · 눈썰매 롱 코스 퍼사드 (540m · 마리오카트 S자 슬라롬)
 * - 캐릭터/포켓몬 정면 주행 보존 (actor.group.rotation.y = 0, getSledYaw = Math.atan2(dx, -dz))
 * - 곡선 수학(sled-math.js), 슬로프/배경 메시(sled-track-mesh.js), 소품(sled-props.js) 조합
 * - createSledMode 주행 루프·충돌·순위·아이템 발동·시상식 전환·disposeObject3D 완전 해제
 * ========================================================= */
import * as THREE from '../../../vendor/three.module.js';
import { disposeObject3D } from '../three-utils.js?v=20261207l';
import { SLED_CONFIG, ARENA_ITEM_CONFIG, PODIUM_DURATION_SEC } from './arena-config.js?v=20261220e';
import {
  createArenaPokemonActor,
  createEmojiBubbleSprite,
  buildSledTubeMesh,
  computePodiumCamera,
  buildStarShieldMesh,
  rollAutoArenaItem
} from './arena-shared.js?v=20261230a';
import {
  getSledCenterX,
  getSlopeY,
  getSledPitch,
  getSledYaw,
  getSledCurvature,
  getSledSectorIndex,
  stepSledSmartSteer,
  buildSledMinimapData,
  computeSledStandings
} from './sled-math.js?v=20261230a';
import {
  buildSledTrackScene,
  updateSledTrackDecor,
  disposeSledTrackInstanced
} from './sled-track-mesh.js?v=20261230a';
import {
  createSledProps,
  updateSledPropAnimations,
  updateSledProjectiles,
  checkSledHeroPropCollisions
} from './sled-props.js?v=20261230a';

export {
  getSledCenterX,
  getSlopeY,
  getSledPitch,
  getSledYaw,
  getSledCurvature,
  getSledSectorIndex,
  stepSledSmartSteer,
  buildSledMinimapData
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

export function createSledMode(ctx) {
  const { scene, playerPivot, heroRig, spawnBurst, onToast, petIds, isMobile } = ctx;
  const cfg = SLED_CONFIG;
  const itemCfg = ARENA_ITEM_CONFIG;
  const slopeLen = cfg.slopeLength;
  const endY = getSlopeY(-slopeLen, cfg);
  const minimapData = buildSledMinimapData(cfg);

  const root = new THREE.Group();
  root.name = 'ArenaSledLongRoot';
  scene.add(root);

  const prevSky = scene.background;
  const prevFog = scene.fog;
  scene.background = new THREE.Color(0xBAE6FD);
  scene.fog = new THREE.Fog(0xE0F2FE, 52, 175);

  // 1~2) 곡선 설원 슬로프·측벽·InstancedMesh 배경·아치·관중석·시상대·눈송이 파티클
  const trackScene = buildSledTrackScene(root, cfg, { endY, isMobile });
  const { podium } = trackScene;

  // 3) 인터랙티브 오브젝트, 바나나 껍질, 무지개 ? 아이템 박스, 투사체
  const props = createSledProps(root, cfg, itemCfg);
  const {
    items,
    droppedBananas,
    projectiles,
    addBananaAt,
    spawnPokeballProjectile
  } = props;

  // 4) 영웅 튜브 썰매 + 무적 스타 쉴드 + 이모지 말풍선
  const heroTube = buildSledTubeMesh(cfg.tubeColors[0]);
  heroTube.rotation.order = 'YXZ';
  root.add(heroTube);

  const heroStarShield = buildStarShieldMesh();
  root.add(heroStarShield.group);

  const heroBubble = createEmojiBubbleSprite('😵');
  heroBubble.sprite.visible = false;
  root.add(heroBubble.sprite);

  if (playerPivot) playerPivot.rotation.order = 'YXZ';

  const hero = {
    isHero: true,
    name: '나',
    lateralOffset: 0,
    smoothSteer: 0,
    swipeNudge: 0,
    x: 0,
    z: 0,
    y: 0,
    jumpY: 0,
    jumpTimer: 0,
    jumpDuration: cfg.manualJumpDuration,
    jumpHeight: cfg.manualJumpHeight,
    jumpIsFlip: false,
    jumpCooldown: 0,
    boostTimer: 0,
    boostSpeed: cfg.iceBoostSpeed,
    starTimer: 0,
    spinTimer: 0,
    spinDuration: cfg.spinOutSec,
    stunTimer: 0,
    graceTimer: 0,
    bubbleTimer: 0,
    itemBanner: null,
    itemBannerSeq: 0,
    starsCollected: 0,
    rampsHit: 0,
    gatesPassed: 0,
    starScore: 0,
    jumpScore: 0,
    gateScore: 0,
    smashScore: 0,
    lastSector: 1,
    finished: false,
    finishTime: null,
    rank: 1
  };

  // 5) 포켓몬 3마리 AI 튜브 썰매 (actor.group.rotation.y = 0 → 정면 주행!)
  const aiRacers = petIds.slice(0, 3).map((pid, idx) => {
    const startOff = idx === 0 ? -2.8 : (idx === 1 ? 2.8 : 0);
    const startZ = idx === 2 ? 1.8 : 0.6;
    const holder = new THREE.Group();
    holder.rotation.order = 'YXZ';
    const tube = buildSledTubeMesh(cfg.tubeColors[idx + 1] || 0x38BDF8);
    const actor = createArenaPokemonActor(pid, { scale: 0.78 });
    actor.group.position.set(0, 0.2, 0);
    actor.group.rotation.y = 0; // 정면(+Z 로컬) 고정 → holder.rotation.y = getSledYaw()로 -Z 주행!
    holder.add(tube, actor.group);
    root.add(holder);

    return {
      isHero: false,
      id: pid,
      name: actor.name,
      actor,
      holder,
      tube,
      lateralOffset: startOff,
      targetOffset: startOff,
      x: getSledCenterX(startZ, cfg) + startOff,
      z: startZ,
      y: getSlopeY(startZ, cfg),
      baseSpeed: cfg.baseSpeed * (0.95 + idx * 0.032),
      dodgeCd: 0,
      spinTimer: 0,
      spinDuration: cfg.spinOutSec,
      boostTimer: 0,
      graceTimer: 0,
      itemCd: 5.5 + idx * 2.8,
      finished: false,
      finishTime: null,
      rank: idx + 2
    };
  });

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
    spawnBurst(hero.x, hero.y + hero.jumpY + 1.0, hero.z, 0xFACC15, 12);
    if (msg && onToast) onToast(msg);
    return true;
  }

  function activateAutoHeroItem(heroRank) {
    const aheadList = aiRacers
      .filter((ai) => !ai.finished && ai.z < hero.z && (hero.z - ai.z) < itemCfg.pokeballLockRange)
      .sort((a, b) => (hero.z - a.z) - (hero.z - b.z));
    const rolled = rollAutoArenaItem(heroRank, aheadList.length > 0);
    playSound('correct');
    triggerItemBanner(rolled.label, rolled.kind);

    if (rolled.id === 'turbo') {
      hero.boostTimer = Math.max(hero.boostTimer, itemCfg.turboDuration);
      hero.boostSpeed = itemCfg.turboSpeedSled;
      spawnBurst(hero.x, hero.y + 0.8, hero.z, 0xFB923C, 14);
    } else if (rolled.id === 'star') {
      hero.starTimer = Math.max(hero.starTimer, itemCfg.starDuration);
      hero.spinTimer = 0;
      hero.stunTimer = 0;
      spawnBurst(hero.x, hero.y + 1.2, hero.z, 0xFACC15, 16);
    } else if (rolled.id === 'banana') {
      addBananaAt(-hero.z - 2.6, hero.lateralOffset, true);
      spawnBurst(hero.x, hero.y + 0.6, hero.z + 2.2, 0xFACC15, 10);
    } else if (rolled.id === 'pokeball') {
      spawnPokeballProjectile(true, null, hero.z - 1.6, hero.lateralOffset, aheadList[0] || null);
      spawnBurst(hero.x, hero.y + 0.9, hero.z - 1.2, 0xEF4444, 10);
    }
  }

  function placeHeroOnTube() {
    const cx = getSledCenterX(hero.z, cfg);
    hero.x = cx + hero.lateralOffset;
    hero.y = getSlopeY(hero.z, cfg);
    const pitch = getSledPitch(hero.z, cfg);
    const yaw = getSledYaw(hero.z, cfg);
    const spinYaw = hero.spinTimer > 0
      ? (1 - hero.spinTimer / Math.max(0.05, hero.spinDuration)) * Math.PI * 4
      : 0;
    const tiltZ = hero.spinTimer > 0
      ? Math.sin(raceElapsed * 24) * 0.16
      : hero.smoothSteer * 0.24;

    if (playerPivot) {
      playerPivot.rotation.order = 'YXZ';
      playerPivot.position.set(hero.x, hero.y + hero.jumpY + 0.24, hero.z);
      playerPivot.rotation.set(0, yaw + spinYaw, 0);
    }
    heroTube.position.set(hero.x, hero.y + hero.jumpY, hero.z);
    heroTube.rotation.set(pitch, yaw + spinYaw, tiltZ);

    heroStarShield.group.visible = hero.starTimer > 0;
    if (hero.starTimer > 0) {
      heroStarShield.group.position.set(hero.x, hero.y + hero.jumpY, hero.z);
      heroStarShield.update(raceElapsed);
    }

    if (heroRig && heroRig.root) {
      if (hero.jumpIsFlip && hero.jumpTimer > 0) {
        const p = 1 - hero.jumpTimer / Math.max(0.01, hero.jumpDuration);
        heroRig.root.rotation.x = -p * Math.PI * 2;
        heroRig.root.rotation.z = 0;
      } else {
        heroRig.root.rotation.x = pitch * 0.65;
        heroRig.root.rotation.z = tiltZ;
      }
    }

    if (hero.bubbleTimer > 0) {
      heroBubble.sprite.visible = true;
      heroBubble.sprite.position.set(hero.x, hero.y + hero.jumpY + 2.35, hero.z);
    } else {
      heroBubble.sprite.visible = false;
    }
  }

  function placeAiOnTube(ai) {
    ai.x = getSledCenterX(ai.z, cfg) + ai.lateralOffset;
    ai.y = getSlopeY(ai.z, cfg);
    const spinYaw = ai.spinTimer > 0
      ? (1 - ai.spinTimer / Math.max(0.05, ai.spinDuration)) * Math.PI * 4
      : 0;
    const tiltZ = ai.spinTimer > 0
      ? Math.sin(raceElapsed * 22) * 0.14
      : Math.max(-0.22, Math.min(0.22, (ai.targetOffset - ai.lateralOffset) * 0.1));
    ai.holder.position.set(ai.x, ai.y, ai.z);
    ai.holder.rotation.set(getSledPitch(ai.z, cfg), getSledYaw(ai.z, cfg) + spinYaw, tiltZ);
  }

  placeHeroOnTube();
  aiRacers.forEach(placeAiOnTube);

  function enterPodiumPhase() {
    phase = 'podium';
    podiumElapsed = 0;
    lastFireworkAt = -1;

    const standings = computeSledStandings(hero, aiRacers);
    const heroIdx = standings.findIndex((r) => r.isHero);
    hero.rank = heroIdx >= 0 ? heroIdx + 1 : 1;
    const rankBonus = cfg.rankBonusScores[Math.min(3, hero.rank - 1)] || 5;
    const totalScore = hero.starScore + hero.jumpScore + hero.gateScore + hero.smashScore + rankBonus;

    finalResult = {
      mode: 'sled',
      score: totalScore,
      starScore: hero.starScore,
      jumpScore: hero.jumpScore + hero.smashScore,
      gateScore: hero.gateScore,
      rankBonus,
      starsCollected: hero.starsCollected,
      rampsHit: hero.rampsHit,
      gatesPassed: hero.gatesPassed,
      rank: hero.rank,
      standings: standings.map((s, idx) => ({ rank: idx + 1, name: s.name, isHero: s.isHero, id: s.id || null }))
    };

    heroTube.visible = false;
    heroStarShield.group.visible = false;
    heroBubble.sprite.visible = false;
    if (heroRig && heroRig.root) heroRig.root.rotation.set(0, 0, 0);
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
          ai.tube.visible = false;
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
      if (phase !== 'racing' || !dir) return;
      hero.swipeNudge = (dir > 0 ? 1 : -1) * 0.72;
    },
    update(dt, inputX, elapsed, camera) {
      updateSledTrackDecor(trackScene, dt, elapsed, hero);
      updateSledPropAnimations(props, dt, elapsed, hero.z, cfg);

      if (phase === 'countdown') {
        placeHeroOnTube();
        aiRacers.forEach((ai) => ai.actor.update(dt, elapsed, false, 'idle', camera));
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
      if (hero.jumpCooldown > 0) hero.jumpCooldown = Math.max(0, hero.jumpCooldown - dt);
      if (hero.boostTimer > 0) hero.boostTimer = Math.max(0, hero.boostTimer - dt);
      if (hero.starTimer > 0) hero.starTimer = Math.max(0, hero.starTimer - dt);
      if (hero.spinTimer > 0) hero.spinTimer = Math.max(0, hero.spinTimer - dt);
      if (hero.stunTimer > 0) hero.stunTimer = Math.max(0, hero.stunTimer - dt);
      if (hero.graceTimer > 0) hero.graceTimer = Math.max(0, hero.graceTimer - dt);
      if (hero.bubbleTimer > 0) hero.bubbleTimer = Math.max(0, hero.bubbleTimer - dt);

      const effInput = Math.max(-1, Math.min(1, inputX + hero.swipeNudge));
      hero.swipeNudge *= Math.max(0, 1 - dt * 8);
      hero.smoothSteer += (effInput - hero.smoothSteer) * Math.min(1, dt * 10);

      const steerInput = hero.spinTimer > 0 ? effInput * 0.25 : effInput;
      const curCurv = getSledCurvature(hero.z, cfg);
      hero.lateralOffset = stepSledSmartSteer(hero.lateralOffset, steerInput, dt, cfg, curCurv);

      const curSector = getSledSectorIndex(hero.z, cfg);
      if (curSector > hero.lastSector) {
        hero.lastSector = curSector;
        const sInfo = cfg.sectors[curSector - 1];
        if (sInfo && onToast) onToast(`🛷 구간 ${curSector}/5 · ${sInfo.name}!`);
      }

      let speed = cfg.baseSpeed + (curSector === 5 ? cfg.sprintExtraSpeed : 0);
      if (hero.starTimer > 0) speed = Math.max(speed * itemCfg.starSpeedMult, cfg.baseSpeed * 1.24);
      if (hero.boostTimer > 0) speed = Math.max(speed, hero.boostSpeed);
      else if (hero.spinTimer > 0) speed *= cfg.spinSlowFactor;
      else if (hero.stunTimer > 0) speed *= cfg.obstacleSlowFactor;

      hero.z = Math.max(-slopeLen, hero.z - speed * dt);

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

      placeHeroOnTube();

      // ? 아이템 박스·별·게이트·빙판·점프대·바나나·장애물·눈덩이 충돌 판정
      checkSledHeroPropCollisions(props, dt, hero, aiRacers, cfg, itemCfg, {
        computeStandings: computeSledStandings,
        activateAutoHeroItem,
        playSound,
        spawnBurst,
        onToast,
        applyHeroSpinOut
      });

      // 몬스터볼 투사체 이동 및 충돌 (영웅 발사 + AI 발사)
      updateSledProjectiles(projectiles, dt, hero, aiRacers, cfg, itemCfg, {
        playSound,
        spawnBurst,
        onToast,
        applyHeroSpinOut
      });

      // 포켓몬 3마리 AI (부드러운 조향 + 바나나 회피/미끄럼 + 몬스터볼 발사!)
      aiRacers.forEach((ai) => {
        if (ai.dodgeCd > 0) ai.dodgeCd = Math.max(0, ai.dodgeCd - dt);
        if (ai.spinTimer > 0) ai.spinTimer = Math.max(0, ai.spinTimer - dt);
        if (ai.boostTimer > 0) ai.boostTimer = Math.max(0, ai.boostTimer - dt);
        if (ai.graceTimer > 0) ai.graceTimer = Math.max(0, ai.graceTimer - dt);
        if (ai.itemCd > 0) ai.itemCd = Math.max(0, ai.itemCd - dt);

        if (!ai.finished) {
          // 전방 장애물/바나나 부분 회피 (65% 확률 → AI도 바나나에 미끄러짐!)
          if (ai.dodgeCd <= 0) {
            const ahead = items.find(
              (it) => !it.hit && (it.kind === 'obstacle' || it.kind === 'banana') &&
                it.z < ai.z && ai.z - it.z < cfg.aiLaneLookAhead && Math.abs(it.offset - ai.targetOffset) < 1.6
            );
            if (ahead && Math.random() < 0.65) {
              ai.targetOffset = ahead.offset >= 0 ? -3.0 : 3.0;
              ai.dodgeCd = 0.75;
            } else if (Math.random() < dt * 0.6) {
              ai.targetOffset = (Math.random() - 0.5) * 6.2;
              ai.dodgeCd = 1.4;
            }
          }

          // AI 아이템 사용 (몬스터볼 발사 / 바나나 투척 / 미니 터보)
          if (ai.itemCd <= 0 && ai.spinTimer <= 0) {
            const distBehindHero = ai.z - hero.z; // > 0 이면 AI가 영웅 뒤에 있음
            if (distBehindHero > 4.5 && distBehindHero < 32 && aiGlobalHeroAttackCd <= 0 && hero.graceTimer <= 0 && !hero.finished) {
              aiGlobalHeroAttackCd = itemCfg.aiGlobalHeroAttackCd;
              spawnPokeballProjectile(false, ai, ai.z - 1.8, ai.lateralOffset, null);
              ai.actor.showBubble('🔴', 1.1);
              ai.itemCd = itemCfg.aiFireMinCd + Math.random() * (itemCfg.aiFireMaxCd - itemCfg.aiFireMinCd);
              if (onToast) onToast(`⚠️ ${ai.name}이(가) 몬스터볼을 쐈어요!`);
            } else if (Math.random() < 0.5) {
              const b = addBananaAt(-ai.z - 2.6, ai.lateralOffset, true);
              b.cooldown = 0.8;
              ai.actor.showBubble('🍌', 0.9);
              ai.itemCd = 7.5 + Math.random() * 5.0;
            } else {
              ai.boostTimer = 1.25;
              ai.actor.showBubble('🔥', 0.9);
              ai.itemCd = 8.0 + Math.random() * 4.5;
            }
          }

          // AI 바나나 충돌 체크
          if (ai.spinTimer <= 0 && ai.graceTimer <= 0) {
            for (const list of [items, droppedBananas]) {
              for (const bn of list) {
                if (bn.hit || bn.kind !== 'banana') continue;
                if (bn.cooldown > 0) continue;
                if (Math.abs(bn.z - ai.z) < 1.3 && Math.abs(bn.x - ai.x) < 1.25) {
                  bn.hit = true;
                  bn.mesh.visible = false;
                  ai.spinTimer = ai.spinDuration;
                  ai.graceTimer = 1.5;
                  ai.actor.showBubble('😵', 1.1);
                  spawnBurst(ai.x, ai.y + 0.8, ai.z, 0xFACC15, 8);
                  break;
                }
              }
              if (ai.spinTimer > 0) break;
            }
          }

          let aiSpeed = ai.baseSpeed + (getSledSectorIndex(ai.z, cfg) === 5 ? cfg.sprintExtraSpeed : 0);
          if (ai.boostTimer > 0) aiSpeed *= 1.28;
          if (ai.spinTimer > 0) aiSpeed *= cfg.spinSlowFactor;
          const relDist = hero.z - ai.z;
          if (relDist > cfg.aiRubberBandRange) aiSpeed *= cfg.aiSlowFactor;
          else if (relDist < -cfg.aiRubberBandRange) aiSpeed *= cfg.aiFastFactor;

          ai.z = Math.max(-slopeLen, ai.z - aiSpeed * dt);
          if (ai.z <= -slopeLen && !ai.finished) {
            ai.finished = true;
            ai.finishTime = raceElapsed;
          }
        }
        ai.lateralOffset += (ai.targetOffset - ai.lateralOffset) * Math.min(1, dt * 4.8);
        placeAiOnTube(ai);
        ai.actor.update(dt, elapsed, true, ai.finished ? 'happy' : 'idle', camera);
      });

      if (hero.z <= -slopeLen && !hero.finished) {
        hero.finished = true;
        hero.finishTime = raceElapsed;
        enterPodiumPhase();
      }
    },
    getHudState() {
      const standings = computeSledStandings(hero, aiRacers);
      const heroRank = standings.findIndex((s) => s.isHero) + 1;
      const liveScore = hero.starScore + hero.jumpScore + hero.gateScore + hero.smashScore;
      const dist = Math.max(0, Math.min(slopeLen, -hero.z));
      const sector = getSledSectorIndex(hero.z, cfg);
      const secInfo = cfg.sectors[sector - 1] || cfg.sectors[0];
      const incomingWarning = projectiles.some(
        (pr) => !pr.ownerIsHero && pr.z > hero.z && (pr.z - hero.z) < 26
      );

      const racers = aiRacers.map((ai) => {
        const pt = minimapData.worldToMinimap(ai.x, ai.z);
        return { nx: pt.nx, ny: pt.ny, isHero: false };
      });
      const hpt = minimapData.worldToMinimap(hero.x, hero.z);
      racers.push({ nx: hpt.nx, ny: hpt.ny, isHero: true });

      return {
        mode: 'sled',
        phase,
        score: finalResult ? finalResult.score : liveScore,
        timeSec: Math.round(raceElapsed * 100) / 100,
        remainMeters: Math.max(0, Math.round(slopeLen - dist)),
        progressPct: Math.min(100, Math.round((dist / slopeLen) * 100)),
        sector,
        totalSectors: cfg.sectors.length,
        sectorName: secInfo ? secInfo.short : '',
        rank: finalResult ? finalResult.rank : (heroRank || 1),
        totalRacers: 4,
        boostActive: hero.boostTimer > 0 || hero.starTimer > 0,
        starActive: hero.starTimer > 0,
        incomingWarning,
        itemBanner: hero.itemBanner,
        boostReadyRatio: hero.jumpCooldown <= 0 ? 1 : Math.max(0, 1 - hero.jumpCooldown / cfg.manualJumpCooldown),
        minimap: {
          closed: false,
          outline: minimapData.outline,
          startPt: minimapData.startPt,
          finishPt: minimapData.finishPt,
          racers
        }
      };
    },
    getCameraTargets() {
      if (phase === 'podium' || phase === 'done') {
        return computePodiumCamera(podium, podiumElapsed);
      }
      const lookZ = Math.max(-slopeLen, hero.z - 15);
      const lookX = getSledCenterX(lookZ, cfg) * 0.55 + hero.x * 0.45;
      const lookY = getSlopeY(lookZ, cfg) + 0.85;
      return {
        pos: new THREE.Vector3(hero.x * 0.72 + getSledCenterX(hero.z, cfg) * 0.28, hero.y + hero.jumpY * 0.35 + 5.2, hero.z + 9.4),
        lookAt: new THREE.Vector3(lookX, lookY, lookZ),
        fov: (hero.boostTimer > 0 || hero.starTimer > 0) ? 60 : 53,
        lerpSpeed: 8.0,
        lookLerp: 9.5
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
      droppedBananas.length = 0;
      projectiles.length = 0;
      if (playerPivot) {
        playerPivot.rotation.order = 'XYZ';
        playerPivot.rotation.set(0, 0, 0);
      }
      if (heroRig && heroRig.root) {
        heroRig.root.rotation.set(0, 0, 0);
      }
      disposeSledTrackInstanced(trackScene);
      disposeObject3D(root);
      if (root.parent) root.parent.remove(root);
      scene.background = prevSky;
      scene.fog = prevFog;
    }
  };
}
