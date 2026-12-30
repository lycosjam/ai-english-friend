/* =========================================================
 * js/world/hub/hub-christmas-gift.js · 크리스마스 산타·선물상자 상호작용 & 애니메이션 컨트롤러
 * - colliders / interactables 배열 참조 공유(ensureInList)로 중복/잔류 콜라이더 방지
 * - destroyGiftBoxNow 시 disposeObject3D로 3D 선물상자 GPU 리소스 누수 방지
 * ========================================================= */
import * as THREE from '../../../vendor/three.module.js';
import { createLabelSprite, toonMat, disposeObject3D } from '../three-utils.js?v=20261207l';

export function createChristmasGiftController({
  grp,
  flowersGroup,
  interactables,
  colliders,
  animated,
  sceneRefs
}) {
  const {
    christmasGroup,
    origMaterials,
    treeCanopyMats,
    ornamentBulbs,
    treeStars,
    santaGroup,
    santaPivot,
    santaArmL,
    santaArmR,
    santaRing,
    santaRingMat,
    santaLblReady,
    santaLblSummoned,
    santaLblClaimed,
    santaHitbox,
    snowCount,
    snowSpeeds,
    snowPhases,
    snowGeo,
    christmasColliders,
    SANTA_POS,
    GIFT_BOX_POS
  } = sceneRefs;

  const santaInteractable = {
    id: 'hub-santa',
    type: 'santa',
    x: SANTA_POS.x,
    z: SANTA_POS.z,
    radius: 2.15,
    actionIco: '🎅',
    actionLabel: '산타 선물 받기!',
    guide: '🎅 산타 할아버지를 눌러 특별한 크리스마스 선물상자를 소환해 보자!',
    mesh: santaGroup
  };

  const giftBoxInteractable = {
    id: 'hub-santa-gift-box',
    type: 'santa_gift_box',
    x: GIFT_BOX_POS.x,
    z: GIFT_BOX_POS.z,
    radius: 2.15,
    actionIco: '🎁',
    actionLabel: '선물상자 열기!',
    guide: '🎁 산타가 소환한 선물상자야! 눌러서 아이템 3개를 받아 보자!',
    mesh: null
  };

  function ensureInList(list, item, present) {
    const idx = list.indexOf(item);
    if (present && idx < 0) list.push(item);
    else if (!present && idx >= 0) list.splice(idx, 1);
  }

  let christmasActive = false;
  let santaClaimedToday = false;
  let santaCheerT = 0;
  let activeGiftBox = null; // { root, bodyGroup, ring, label, hitbox, beam, beamMat, shock, shockMat, phase, t, fxT, reBounceT, spawnBurst }

  function updateSantaLabelsAndInteractable() {
    const hasOpenBox = !!(activeGiftBox && activeGiftBox.phase !== 'dismissing');
    santaLblReady.visible = christmasActive && !santaClaimedToday && !hasOpenBox;
    santaLblSummoned.visible = christmasActive && !santaClaimedToday && hasOpenBox;
    santaLblClaimed.visible = christmasActive && santaClaimedToday;

    if (santaClaimedToday) {
      santaRingMat.color.setHex(0x22C55E);
      santaRingMat.emissive.setHex(0x16A34A);
      santaRingMat.emissiveIntensity = 0.28;
      santaRing.scale.setScalar(1);
      santaInteractable.actionIco = '🎅';
      santaInteractable.actionLabel = '산타에게 인사하기';
      santaInteractable.guide = '🎅 오늘 산타 선물을 이미 받았어요! 내일 또 만나요!';
    } else if (hasOpenBox) {
      santaRingMat.color.setHex(0xFACC15);
      santaRingMat.emissive.setHex(0xF59E0B);
      santaRingMat.emissiveIntensity = 0.45;
      santaRing.scale.setScalar(1);
      santaInteractable.actionIco = '🎁';
      santaInteractable.actionLabel = '옆 선물상자 확인!';
      santaInteractable.guide = '🎁 옆에 소환된 커다란 선물상자를 눌러 열어 보자!';
    } else {
      santaRingMat.color.setHex(0xEF4444);
      santaRingMat.emissive.setHex(0xFACC15);
      santaRingMat.emissiveIntensity = 0.7;
      santaInteractable.actionIco = '🎅';
      santaInteractable.actionLabel = '산타 선물 받기!';
      santaInteractable.guide = '🎅 산타 할아버지를 눌러 특별한 크리스마스 선물상자를 소환해 보자!';
    }

    ensureInList(interactables, santaInteractable, christmasActive);
    ensureInList(interactables, giftBoxInteractable, christmasActive && hasOpenBox);
  }

  function destroyGiftBoxNow() {
    if (!activeGiftBox) return;
    const gb = activeGiftBox;
    activeGiftBox = null;
    ensureInList(interactables, giftBoxInteractable, false);
    giftBoxInteractable.mesh = null;
    if (gb.root && gb.root.parent) gb.root.parent.remove(gb.root);
    disposeObject3D(gb.root);
    updateSantaLabelsAndInteractable();
  }

  function createSummonedGiftBox(spawnBurstFn) {
    destroyGiftBoxNow();

    const root = new THREE.Group();
    root.name = 'HubSantaGiftBox';
    root.position.set(GIFT_BOX_POS.x, 0, GIFT_BOX_POS.z);

    // 커다란 3D 리본 선물상자 몸체
    const bodyGroup = new THREE.Group();
    const redMat = toonMat(0xEF4444, { emissive: 0xB91C1C, emissiveIntensity: 0.14 });
    const lidMat = toonMat(0xDC2626, { emissive: 0x991B1B, emissiveIntensity: 0.16 });
    const goldMat = toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.42 });

    const baseCube = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.72, 0.88), redMat);
    baseCube.position.y = 0.36;
    baseCube.castShadow = true;

    const lidCube = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.18, 0.96), lidMat);
    lidCube.position.y = 0.78;
    lidCube.castShadow = true;

    // 금색 십자 리본
    const ribX = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.88, 0.18), goldMat);
    ribX.position.y = 0.44;
    const ribZ = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.88, 0.98), goldMat);
    ribZ.position.y = 0.44;
    const topRibX = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.04, 0.18), goldMat);
    topRibX.position.y = 0.88;
    const topRibZ = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.98), goldMat);
    topRibZ.position.y = 0.88;

    // 큰 리본 매듭 (양쪽 고리 + 중앙 매듭)
    const knot = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.16, 0.20), goldMat);
    knot.position.y = 0.96;
    const loopGeo = new THREE.TorusGeometry(0.19, 0.065, 8, 16);
    const loopL = new THREE.Mesh(loopGeo, goldMat);
    loopL.position.set(-0.20, 1.03, 0);
    loopL.rotation.set(0.25, 0.2, 0.55);
    const loopR = new THREE.Mesh(loopGeo, goldMat);
    loopR.position.set(0.20, 1.03, 0);
    loopR.rotation.set(0.25, -0.2, -0.55);

    bodyGroup.add(baseCube, lidCube, ribX, ribZ, topRibX, topRibZ, knot, loopL, loopR);
    root.add(bodyGroup);

    // 발밑 황금빛 링
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.96, 0.09, 8, 28),
      toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.75 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.08;
    ring.visible = false;
    root.add(ring);

    // 머리 위 라벨
    const label = createLabelSprite('🎁 선물상자 열기!', { bg: 'rgba(220, 38, 38, 0.95)', border: '#FEF08A', w: 3.6, h: 0.85 });
    label.position.set(0, 1.92, 0);
    label.visible = false;
    root.add(label);

    // 황금빛 빛기둥 (착지 시 등장 후 페이드아웃)
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xFEF08A,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.72, 6.2, 16, 1, true), beamMat);
    beam.position.y = 3.1;
    beam.visible = false;
    root.add(beam);

    // 바닥 충격파 링 (착지 시 확대/소멸)
    const shockMat = new THREE.MeshBasicMaterial({
      color: 0xFACC15,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const shock = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.68, 28), shockMat);
    shock.rotation.x = -Math.PI / 2;
    shock.position.y = 0.11;
    shock.visible = false;
    root.add(shock);

    // 넉넉한 모바일 터치 히트박스
    const hitbox = new THREE.Mesh(
      new THREE.CylinderGeometry(0.86, 0.86, 1.55, 10),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    hitbox.position.y = 0.78;
    hitbox.userData.hubChristmasType = 'santa_gift_box';
    root.add(hitbox);

    // 비행 시작 위치 (산타의 선물 자루 부근)
    const startOffsetX = (SANTA_POS.x - 0.15) - GIFT_BOX_POS.x;
    const startOffsetZ = (SANTA_POS.z - 0.1) - GIFT_BOX_POS.z;
    bodyGroup.position.set(startOffsetX, 1.1, startOffsetZ);
    bodyGroup.scale.setScalar(0.05);

    christmasGroup.add(root);
    giftBoxInteractable.mesh = root;

    activeGiftBox = {
      root,
      bodyGroup,
      ring,
      label,
      hitbox,
      beam,
      beamMat,
      shock,
      shockMat,
      startOffsetX,
      startOffsetZ,
      phase: 'flying',
      t: 0,
      fxT: -1,
      reBounceT: 0,
      spawnBurst: typeof spawnBurstFn === 'function' ? spawnBurstFn : null
    };

    santaCheerT = 0.95;
    updateSantaLabelsAndInteractable();
    return 'summoned';
  }

  function setChristmasActive(active, claimedToday) {
    const next = !!active;
    christmasActive = next;
    if (typeof claimedToday === 'boolean') santaClaimedToday = claimedToday;

    christmasGroup.visible = next;
    flowersGroup.visible = !next;

    origMaterials.forEach((entry) => {
      entry.mat.color.setHex(next ? entry.winter : entry.orig);
    });
    treeCanopyMats.forEach((entry) => {
      entry.mat.color.setHex(next ? entry.winter : entry.orig);
    });

    christmasColliders.forEach((c) => {
      ensureInList(colliders, c, next);
    });

    if (!next) {
      destroyGiftBoxNow();
    } else {
      updateSantaLabelsAndInteractable();
    }
  }

  function syncChristmasState(claimedToday) {
    santaClaimedToday = !!claimedToday;
    if (santaClaimedToday && activeGiftBox && activeGiftBox.phase !== 'dismissing') {
      destroyGiftBoxNow();
    }
    updateSantaLabelsAndInteractable();
  }

  function summonSantaGiftBox(spawnBurstFn) {
    if (!christmasActive) return 'inactive';
    if (activeGiftBox && activeGiftBox.phase !== 'dismissing') {
      bounceSummonedGiftBox(spawnBurstFn);
      return 'already_summoned';
    }
    return createSummonedGiftBox(spawnBurstFn);
  }

  function bounceSummonedGiftBox(spawnBurstFn) {
    if (!activeGiftBox || activeGiftBox.phase === 'dismissing') return false;
    activeGiftBox.reBounceT = 0.48;
    santaCheerT = Math.max(santaCheerT, 0.55);
    if (typeof spawnBurstFn === 'function') {
      spawnBurstFn(GIFT_BOX_POS.x, 0.95, GIFT_BOX_POS.z, 0xFACC15, 12);
      spawnBurstFn(GIFT_BOX_POS.x, 0.95, GIFT_BOX_POS.z, 0xEF4444, 8);
    }
    return true;
  }

  function playSantaGreetReaction(spawnBurstFn) {
    santaCheerT = 0.9;
    if (typeof spawnBurstFn === 'function') {
      spawnBurstFn(SANTA_POS.x, 1.35, SANTA_POS.z, 0xFFFFFF, 10);
      spawnBurstFn(SANTA_POS.x, 1.45, SANTA_POS.z, 0xFACC15, 10);
    }
  }

  function dismissSantaGiftBox(withCelebration, spawnBurstFn) {
    if (!activeGiftBox) {
      updateSantaLabelsAndInteractable();
      return;
    }
    if (!withCelebration) {
      destroyGiftBoxNow();
      return;
    }
    const gb = activeGiftBox;
    gb.phase = 'dismissing';
    gb.t = 0;
    gb.ring.visible = false;
    gb.label.visible = false;
    ensureInList(interactables, giftBoxInteractable, false);
    const burst = typeof spawnBurstFn === 'function' ? spawnBurstFn : gb.spawnBurst;
    if (typeof burst === 'function') {
      burst(GIFT_BOX_POS.x, 0.85, GIFT_BOX_POS.z, 0xFACC15, 16);
      burst(GIFT_BOX_POS.x, 0.95, GIFT_BOX_POS.z, 0xEF4444, 12);
      burst(GIFT_BOX_POS.x, 0.85, GIFT_BOX_POS.z, 0x22C55E, 10);
      burst(GIFT_BOX_POS.x, 1.05, GIFT_BOX_POS.z, 0xFFFFFF, 10);
    }
    updateSantaLabelsAndInteractable();
  }

  function getChristmasRaycastTargets() {
    if (!christmasActive || !grp.visible) return [];
    const list = [];
    if (activeGiftBox && activeGiftBox.phase !== 'dismissing' && activeGiftBox.hitbox) {
      list.push(activeGiftBox.hitbox);
    }
    if (santaHitbox) list.push(santaHitbox);
    return list;
  }

  // 크리스마스 전용 애니메이션 루프 (허브 visible && christmasActive 시에만 실행)
  animated.push((t, dt = 0.016) => {
    if (!christmasActive || !grp.visible) return;

    // 1) 트리 별 회전 & 오너먼트 반짝임
    for (let i = 0; i < treeStars.length; i++) {
      treeStars[i].rotation.y = t * 1.6 + i;
    }
    for (let i = 0; i < ornamentBulbs.length; i++) {
      const ob = ornamentBulbs[i];
      ob.mat.emissiveIntensity = 0.25 + (Math.sin(t * 3.8 + ob.phase) * 0.5 + 0.5) * 0.65;
    }

    // 2) 눈송이 낙하 (허브 전용)
    const posAttr = snowGeo.attributes.position;
    const arr = posAttr.array;
    for (let i = 0; i < snowCount; i++) {
      const idx = i * 3;
      arr[idx + 1] -= snowSpeeds[i] * dt;
      arr[idx] += Math.sin(t * 1.1 + snowPhases[i]) * 0.28 * dt;
      if (arr[idx + 1] < 0.15) {
        arr[idx + 1] = 12.5 + Math.random() * 2.0;
        arr[idx] = (Math.random() - 0.5) * 26;
        arr[idx + 2] = (Math.random() - 0.5) * 26;
      }
    }
    posAttr.needsUpdate = true;

    // 3) 산타 아이들 / 반가운 흔들기 모션
    if (santaCheerT > 0) {
      santaCheerT = Math.max(0, santaCheerT - dt);
      const jump = Math.abs(Math.sin(santaCheerT * Math.PI * 3.5)) * 0.22;
      santaPivot.position.y = jump;
      santaPivot.rotation.z = Math.sin(santaCheerT * Math.PI * 6) * 0.12;
      santaArmL.rotation.z = -0.85 - Math.abs(Math.sin(santaCheerT * Math.PI * 5)) * 0.45;
      santaArmR.rotation.z = 0.85 + Math.abs(Math.sin(santaCheerT * Math.PI * 5)) * 0.45;
    } else {
      santaPivot.position.y = Math.sin(t * 2.6) * 0.03;
      santaPivot.rotation.z = Math.sin(t * 1.6) * 0.035;
      santaArmL.rotation.z = -0.18 + Math.sin(t * 2.4) * 0.12;
      santaArmR.rotation.z = 0.45 + Math.sin(t * 3.2) * 0.28;
    }

    if (!santaClaimedToday && (!activeGiftBox || activeGiftBox.phase === 'dismissing')) {
      santaRing.scale.setScalar(1 + Math.sin(t * 3.8) * 0.08);
    }

    // 4) 소환된 3D 선물상자 애니메이션 & 착지 FX
    if (activeGiftBox) {
      const gb = activeGiftBox;
      gb.t += dt;

      if (gb.phase === 'flying') {
        const dur = 0.42;
        const u = Math.min(1, gb.t / dur);
        const ease = 1 - Math.pow(1 - u, 2);
        gb.bodyGroup.position.set(
          gb.startOffsetX * (1 - ease),
          1.1 * (1 - u) + Math.sin(u * Math.PI) * 2.15,
          gb.startOffsetZ * (1 - ease)
        );
        gb.bodyGroup.rotation.y = u * Math.PI * 3;
        const sc = 0.05 + 0.95 * ease;
        gb.bodyGroup.scale.setScalar(sc);

        if (u >= 1) {
          gb.phase = 'bouncing';
          gb.t = 0;
          gb.fxT = 0;
          gb.bodyGroup.position.set(0, 0, 0);
          gb.bodyGroup.rotation.y = 0.35;
          gb.beam.visible = true;
          gb.beamMat.opacity = 0.68;
          gb.shock.visible = true;
          gb.shockMat.opacity = 0.9;
          gb.shock.scale.setScalar(0.35);

          if (gb.spawnBurst) {
            gb.spawnBurst(GIFT_BOX_POS.x, 0.55, GIFT_BOX_POS.z, 0xEF4444, 14);
            gb.spawnBurst(GIFT_BOX_POS.x, 0.65, GIFT_BOX_POS.z, 0x22C55E, 12);
            gb.spawnBurst(GIFT_BOX_POS.x, 0.70, GIFT_BOX_POS.z, 0xFACC15, 16);
            gb.spawnBurst(GIFT_BOX_POS.x, 0.80, GIFT_BOX_POS.z, 0xFFFFFF, 10);
          }
        }
      } else if (gb.phase === 'bouncing') {
        // 탄성 스쿼시 & 스트레치 (0.05→1.0 비행 후 착지 1.25 → 0.9 → 1.0)
        const dur = 0.38;
        const u = Math.min(1, gb.t / dur);
        let sy = 1;
        let sxz = 1;
        if (u < 0.28) {
          const k = u / 0.28;
          sy = 1 - 0.28 * k;
          sxz = 1 + 0.22 * k;
        } else if (u < 0.62) {
          const k = (u - 0.28) / 0.34;
          sy = 0.72 + (1.25 - 0.72) * k;
          sxz = 1.22 - (1.22 - 0.86) * k;
        } else if (u < 0.84) {
          const k = (u - 0.62) / 0.22;
          sy = 1.25 - (1.25 - 0.9) * k;
          sxz = 0.86 + (1.06 - 0.86) * k;
        } else {
          const k = (u - 0.84) / 0.16;
          sy = 0.9 + 0.1 * k;
          sxz = 1.06 - 0.06 * k;
        }
        gb.bodyGroup.scale.set(sxz, sy, sxz);
        if (u >= 1) {
          gb.phase = 'idle';
          gb.t = 0;
          gb.bodyGroup.scale.set(1, 1, 1);
          gb.ring.visible = true;
          gb.label.visible = true;
        }
      } else if (gb.phase === 'idle') {
        gb.ring.visible = true;
        gb.label.visible = true;
        gb.ring.scale.setScalar(1 + Math.sin(t * 4.2) * 0.09);

        if (gb.reBounceT > 0) {
          gb.reBounceT = Math.max(0, gb.reBounceT - dt);
          const u = 1 - gb.reBounceT / 0.48;
          const hop = Math.sin(u * Math.PI) * 0.45;
          gb.bodyGroup.position.y = hop;
          gb.bodyGroup.rotation.y = 0.35 + u * Math.PI * 2;
          const sc = 1 + Math.sin(u * Math.PI) * 0.16;
          gb.bodyGroup.scale.set(1 / Math.sqrt(sc), sc, 1 / Math.sqrt(sc));
        } else {
          gb.bodyGroup.position.y = 0.06 + Math.sin(t * 3.4) * 0.07;
          gb.bodyGroup.rotation.y = 0.35 + Math.sin(t * 1.6) * 0.18;
          gb.bodyGroup.scale.set(1, 1, 1);
        }
      } else if (gb.phase === 'dismissing') {
        const dur = 0.36;
        const u = Math.min(1, gb.t / dur);
        gb.bodyGroup.position.y = u * 0.9;
        gb.bodyGroup.rotation.y += dt * 10;
        const sc = Math.max(0.01, (1 - u) * (1 + u * 0.45));
        gb.bodyGroup.scale.setScalar(sc);
        if (u >= 1) {
          destroyGiftBoxNow();
          return;
        }
      }

      // 황금 빛기둥 & 충격파 링 페이드아웃 업데이트
      if (gb.fxT >= 0) {
        gb.fxT += dt;
        const beamU = Math.min(1, gb.fxT / 0.56);
        if (beamU < 1) {
          gb.beamMat.opacity = 0.68 * (1 - beamU);
          gb.beam.scale.set(1 + beamU * 0.45, 1, 1 + beamU * 0.45);
        } else {
          gb.beam.visible = false;
        }

        const shockU = Math.min(1, gb.fxT / 0.48);
        if (shockU < 1) {
          gb.shockMat.opacity = 0.9 * (1 - shockU);
          gb.shock.scale.setScalar(0.35 + shockU * 2.45);
        } else {
          gb.shock.visible = false;
        }

        if (beamU >= 1 && shockU >= 1) {
          gb.fxT = -1;
        }
      }
    }
  });

  return {
    setChristmasActive,
    syncChristmasState,
    isChristmasActive: () => christmasActive,
    hasSummonedGiftBox: () => !!(activeGiftBox && activeGiftBox.phase !== 'dismissing'),
    summonSantaGiftBox,
    bounceSummonedGiftBox,
    playSantaGreetReaction,
    dismissSantaGiftBox,
    getChristmasRaycastTargets
  };
}
