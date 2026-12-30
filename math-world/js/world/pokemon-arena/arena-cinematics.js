/* =========================================================
   js/world/pokemon-arena/arena-cinematics.js · 버스트/충격파/번개 FX 및 입장·공격·포획 시네마틱
   ========================================================= */
import * as THREE from '../../../vendor/three.module.js';
import { disposeObject3D } from '../three-utils.js?v=20261207l';
import { pkBuildLightningGeo } from './arena-textures.js?v=20261230a';

export function spawnBurstParticles(stage, origin, count, colorHex, speed = 3.2) {
  const geo = new THREE.OctahedronGeometry(0.11, 0);
  if (stage.particleGeos) stage.particleGeos.push(geo);
  for (let i = 0; i < count; i++) {
    const col = i % 3 === 0 ? 0xFFFFFF : colorHex;
    const mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 1 });
    const m = new THREE.Mesh(geo, mat);
    m.position.copy(origin);
    const theta = Math.random() * Math.PI * 2;
    const phi = (Math.random() - 0.25) * Math.PI;
    const spd = speed * (0.45 + Math.random() * 0.9);
    m.userData = {
      vx: Math.cos(theta) * Math.cos(phi) * spd,
      vy: Math.abs(Math.sin(phi)) * spd + 1.6,
      vz: Math.sin(theta) * Math.cos(phi) * spd,
      g: 6.2,
      life: 0,
      maxLife: 0.48 + Math.random() * 0.34,
      sharedGeo: true
    };
    stage.vfxGroup.add(m);
    stage.particles.push(m);
  }
}

export function spawnShockwave(stage, origin, colorHex, maxScale = 3.4, horizontal = true) {
  const mat = new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const mesh = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.48, 32), mat);
  mesh.position.copy(origin);
  if (horizontal) mesh.rotation.x = -Math.PI / 2;
  else mesh.lookAt(stage.camera.position);
  mesh.userData = { life: 0, maxLife: 0.45, maxScale };
  stage.vfxGroup.add(mesh);
  stage.shockwaves.push(mesh);
}

export function spawnLightning(stage, targetPos) {
  const topPos = new THREE.Vector3(targetPos.x + (Math.random() - 0.5) * 0.5, 6.2, targetPos.z);
  const core = new THREE.Mesh(
    pkBuildLightningGeo(topPos, targetPos, 9),
    new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 1 })
  );
  const glow = new THREE.Mesh(
    pkBuildLightningGeo(topPos, targetPos, 7),
    new THREE.MeshBasicMaterial({ color: 0xFACC15, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  const grp = new THREE.Group();
  grp.add(glow, core);
  grp.userData = { life: 0, maxLife: 0.42 };
  stage.vfxGroup.add(grp);
  stage.bolts.push(grp);
}

/* 1) 배틀 입장 연출: 상공 → 대각선 구도 0.7초 줌인 + 빛기둥 착지 */
export function playArenaIntro(stage) {
  const gsap = window.gsap;
  const startCam = new THREE.Vector3(stage.camHome.x - 1.2, stage.camHome.y + 6.2, stage.camHome.z + 4.4);
  stage.camCurrentPos.copy(startCam);
  stage.camera.position.copy(startCam);
  stage.camera.lookAt(stage.camLook);

  const pillarGeo = new THREE.CylinderGeometry(0.95, 1.35, 10, 20, 1, true);
  const pillarMat = new THREE.MeshBasicMaterial({
    color: stage.enemyEl.num,
    transparent: true,
    opacity: 0.62,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const pillar = new THREE.Mesh(pillarGeo, pillarMat);
  pillar.position.set(stage.enemyStand.baseX, 5.0, stage.enemyStand.baseZ);
  stage.vfxGroup.add(pillar);

  stage.enemyStand.spritePivot.position.y = 3.2;
  stage.enemyStand.spritePivot.scale.set(0.35, 1.45, 0.35);

  stage._spawnShockwave(new THREE.Vector3(stage.enemyStand.baseX, 0.08, stage.enemyStand.baseZ), stage.enemyEl.num, 3.8, true);

  if (gsap) {
    stage.introPlaying = true;
    stage._trackTween(gsap.to(stage.camCurrentPos, {
      x: stage.camHome.x,
      y: stage.camHome.y,
      z: stage.camHome.z,
      duration: 0.7,
      ease: 'power3.out',
      onComplete: () => { stage.introPlaying = false; }
    }));
    stage._trackTween(gsap.to(stage.enemyStand.spritePivot.position, {
      y: 0,
      duration: 0.58,
      ease: 'bounce.out'
    }));
    stage._trackTween(gsap.to(stage.enemyStand.spritePivot.scale, {
      x: 1,
      y: 1,
      z: 1,
      duration: 0.52,
      ease: 'back.out(1.5)'
    }));
    stage._trackTween(gsap.to(pillarMat, {
      opacity: 0,
      duration: 0.75,
      ease: 'power2.out',
      onComplete: () => {
        stage.vfxGroup.remove(pillar);
        pillarGeo.dispose();
        pillarMat.dispose();
      }
    }));
  } else {
    stage.camCurrentPos.copy(stage.camHome);
    stage.enemyStand.spritePivot.position.y = 0;
    stage.enemyStand.spritePivot.scale.set(1, 1, 1);
    stage.vfxGroup.remove(pillar);
    pillarGeo.dispose();
    pillarMat.dispose();
  }
}

/* 2) 정답 공격 연출: 파트너 돌진 + 3D 속성 투사체 포물선 + 28파티클 폭발 + 백색 점멸·넉백 + 카메라 셰이크 */
export function playArenaAttack(stage, opts = {}) {
  const isCritical = !!opts.isCritical;
  const onImpact = opts.onImpact || (() => {});
  const onComplete = opts.onComplete || (() => {});
  const gsap = window.gsap;

  const pGroup = stage.partnerStand.group;
  const eGroup = stage.enemyStand.group;
  const startPos = new THREE.Vector3(stage.partnerStand.baseX + 0.45, 1.35, stage.partnerStand.baseZ - 0.35);
  const endPos = new THREE.Vector3(stage.enemyStand.baseX, 1.45, stage.enemyStand.baseZ);
  const dir = new THREE.Vector3().subVectors(endPos, startPos).normalize();

  const projGrp = new THREE.Group();
  projGrp.position.copy(startPos);
  const projColor = isCritical ? 0xFACC15 : stage.partnerEl.num;
  const coreRadius = isCritical ? 0.42 : 0.28;
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(coreRadius, 14, 12),
    new THREE.MeshBasicMaterial({ color: 0xFFFBEB })
  );
  const aura = new THREE.Mesh(
    new THREE.SphereGeometry(coreRadius * 1.55, 14, 12),
    new THREE.MeshBasicMaterial({
      color: projColor,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  projGrp.add(core, aura);

  let halo1 = null, halo2 = null;
  if (isCritical) {
    halo1 = new THREE.Mesh(
      new THREE.TorusGeometry(0.85, 0.08, 8, 28),
      new THREE.MeshBasicMaterial({ color: 0xFACC15, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    halo2 = new THREE.Mesh(
      new THREE.TorusGeometry(0.68, 0.06, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0xF97316, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    halo2.rotation.x = Math.PI / 2;
    projGrp.add(halo1, halo2);
  }
  stage.vfxGroup.add(projGrp);

  const triggerImpact = () => {
    stage.vfxGroup.remove(projGrp);
    disposeObject3D(projGrp);

    stage._spawnBurstParticles(endPos, 28, projColor, isCritical ? 4.8 : 3.4);
    stage._spawnShockwave(endPos, projColor, isCritical ? 4.8 : 3.4, false);
    stage._spawnShockwave(new THREE.Vector3(stage.enemyStand.baseX, 0.08, stage.enemyStand.baseZ), projColor, isCritical ? 4.2 : 2.9, true);
    if (isCritical) {
      stage._spawnLightning(endPos);
    }

    stage.camShake = isCritical ? 0.42 : 0.22;
    stage.impactLight.color.setHex(projColor);
    stage.impactLight.intensity = isCritical ? 7.5 : 4.5;

    stage.enemyStand.uniforms.uFlash.value = 1.0;
    stage.enemyStand.uniforms.uHitWobble.value = isCritical ? 1.2 : 0.85;

    const screenPos = stage.getProjectedScreenPos('enemy', 1.85);
    onImpact(screenPos);

    if (gsap) {
      stage._trackTween(gsap.to(stage.enemyStand.uniforms.uFlash, { value: 0, duration: 0.36, ease: 'power2.out' }));
      stage._trackTween(gsap.to(stage.enemyStand.uniforms.uHitWobble, { value: 0, duration: 0.42, ease: 'power2.out' }));
      stage._trackTween(gsap.to(stage.impactLight, { intensity: 0, duration: 0.45, ease: 'power2.out' }));
      const kbDist = isCritical ? 0.95 : 0.55;
      const tlKb = gsap.timeline({ onComplete });
      tlKb.to(eGroup.position, {
        x: stage.enemyStand.baseX + dir.x * kbDist,
        z: stage.enemyStand.baseZ + dir.z * kbDist,
        duration: 0.12,
        ease: 'power2.out'
      }).to(eGroup.position, {
        x: stage.enemyStand.baseX,
        z: stage.enemyStand.baseZ,
        duration: 0.36,
        ease: 'elastic.out(1, 0.45)'
      });
      stage._trackTween(tlKb);
    } else {
      stage.enemyStand.uniforms.uFlash.value = 0;
      stage.enemyStand.uniforms.uHitWobble.value = 0;
      stage.impactLight.intensity = 0;
      setTimeout(onComplete, 420);
    }
  };

  if (gsap) {
    const lungeDist = isCritical ? 1.45 : 1.05;
    const tlLunge = gsap.timeline();
    tlLunge.to(pGroup.position, {
      x: stage.partnerStand.baseX + dir.x * lungeDist,
      z: stage.partnerStand.baseZ + dir.z * lungeDist,
      y: 0.36,
      duration: 0.16,
      ease: 'power2.in'
    }).to(pGroup.position, {
      x: stage.partnerStand.baseX,
      z: stage.partnerStand.baseZ,
      y: 0,
      duration: 0.34,
      ease: 'back.out(1.4)'
    });
    stage._trackTween(tlLunge);

    const state = { t: 0 };
    stage._trackTween(gsap.to(state, {
      t: 1,
      duration: isCritical ? 0.40 : 0.34,
      delay: 0.10,
      ease: 'power1.in',
      onUpdate: () => {
        const t = state.t;
        projGrp.position.lerpVectors(startPos, endPos, t);
        projGrp.position.y += Math.sin(t * Math.PI) * (isCritical ? 1.85 : 1.25);
        if (halo1) halo1.rotation.z += 0.28;
        if (halo2) halo2.rotation.y += 0.34;
        if (Math.random() < 0.65) {
          stage._spawnBurstParticles(projGrp.position, 1, projColor, 1.0);
        }
      },
      onComplete: triggerImpact
    }));
  } else {
    triggerImpact();
  }
}

/* 3) 최종 클리어 3D 몬스터볼 포획 연출: 포물선 투척 → 붉은 흡수 → 3회 흔들림 → 별빛 폭발 */
export function playArenaCapture(stage, opts = {}) {
  const onThrow = opts.onThrow || (() => {});
  const onAbsorb = opts.onAbsorb || (() => {});
  const onShake = opts.onShake || (() => {});
  const onCaught = opts.onCaught || (() => {});
  const gsap = window.gsap;

  const ballPivot = new THREE.Group();
  const ballMesh = new THREE.Group();
  const topGeo = new THREE.SphereGeometry(0.42, 22, 16, 0, Math.PI * 2, 0, Math.PI / 2);
  const botGeo = new THREE.SphereGeometry(0.42, 22, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
  const topHalf = new THREE.Mesh(topGeo, new THREE.MeshStandardMaterial({ color: 0xEF4444, roughness: 0.22, metalness: 0.25 }));
  const botHalf = new THREE.Mesh(botGeo, new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.25, metalness: 0.15 }));
  const belt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.432, 0.432, 0.085, 24),
    new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.4, metalness: 0.5 })
  );
  const btnRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.135, 0.135, 0.06, 18),
    new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.4 })
  );
  btnRing.rotation.x = Math.PI / 2;
  btnRing.position.set(0, 0, 0.39);
  const btnMat = new THREE.MeshStandardMaterial({
    color: 0xFFFFFF,
    emissive: 0xFFFFFF,
    emissiveIntensity: 0.35,
    roughness: 0.2
  });
  const btnCore = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 14), btnMat);
  btnCore.position.set(0, 0, 0.405);

  ballMesh.add(topHalf, botHalf, belt, btnRing, btnCore);
  ballPivot.add(ballMesh);

  const startBall = new THREE.Vector3(-1.4, 0.65, 4.6);
  const hitBall = new THREE.Vector3(stage.enemyStand.baseX, 1.85, stage.enemyStand.baseZ + 0.15);
  const landBall = new THREE.Vector3(stage.enemyStand.baseX, 0.42, stage.enemyStand.baseZ);
  ballPivot.position.copy(startBall);
  stage.vfxGroup.add(ballPivot);

  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xFF2E4C,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const beamMesh = new THREE.Mesh(new THREE.ConeGeometry(1.3, 2.2, 20, 1, true), beamMat);
  beamMesh.position.set(stage.enemyStand.baseX, 0.95, stage.enemyStand.baseZ);
  stage.vfxGroup.add(beamMesh);

  onThrow();

  if (!gsap) {
    stage.enemyStand.group.visible = false;
    ballPivot.position.copy(landBall);
    stage._spawnBurstParticles(landBall, 28, 0xFACC15, 4.0);
    setTimeout(() => onCaught(stage.getProjectedScreenPos('enemy', 1.1)), 600);
    return;
  }

  const tl = gsap.timeline();
  const arcState = { t: 0 };

  tl.to(arcState, {
    t: 1,
    duration: 0.56,
    ease: 'power1.inOut',
    onUpdate: () => {
      const t = arcState.t;
      ballPivot.position.lerpVectors(startBall, hitBall, t);
      ballPivot.position.y += Math.sin(t * Math.PI) * 2.85;
      ballMesh.rotation.x += 0.28;
      ballMesh.rotation.y += 0.14;
    }
  });

  tl.add(() => {
    onAbsorb();
    btnMat.emissive.setHex(0xEF4444);
    btnMat.emissiveIntensity = 1.6;
    stage.impactLight.color.setHex(0xEF4444);
    stage.impactLight.intensity = 5.5;
    stage._spawnShockwave(hitBall, 0xEF4444, 3.6, false);
  });
  tl.to(beamMat, { opacity: 0.72, duration: 0.14 }, '<');
  tl.to(stage.enemyStand.uniforms.uAbsorb, { value: 1.0, duration: 0.20 }, '<');
  tl.to(stage.enemyStand.spritePivot.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.34, ease: 'power3.in' }, '<0.06');
  tl.to(stage.enemyStand.spritePivot.position, { y: 1.15, duration: 0.34, ease: 'power2.in' }, '<');
  tl.to(beamMat, { opacity: 0, duration: 0.20 });
  tl.add(() => {
    stage.enemyStand.group.visible = false;
    stage.vfxGroup.remove(beamMesh);
    beamMesh.geometry.dispose();
    beamMat.dispose();
  });
  tl.to(stage.impactLight, { intensity: 0, duration: 0.25 }, '<');

  tl.to(ballMesh.rotation, { x: 0, y: -0.35, z: 0, duration: 0.22 }, '<');
  tl.to(ballPivot.position, {
    x: landBall.x,
    y: landBall.y,
    z: landBall.z,
    duration: 0.44,
    ease: 'bounce.out'
  });

  for (let s = 1; s <= 3; s++) {
    tl.add(() => {
      onShake(s);
      btnMat.emissive.setHex(0xF97316);
      btnMat.emissiveIntensity = 1.4;
    }, '+=0.18');
    tl.to(ballPivot.rotation, { z: 0.46, duration: 0.12, ease: 'power2.out' });
    tl.to(ballPivot.rotation, { z: -0.42, duration: 0.16, ease: 'power2.inOut' });
    tl.to(ballPivot.rotation, { z: 0, duration: 0.14, ease: 'power2.out' });
    tl.add(() => {
      btnMat.emissive.setHex(0xFFFFFF);
      btnMat.emissiveIntensity = 0.35;
    });
  }

  tl.add(() => {
    btnMat.emissive.setHex(0xFACC15);
    btnMat.emissiveIntensity = 2.0;
    stage.impactLight.color.setHex(0xFACC15);
    stage.impactLight.intensity = 6.5;
    stage._spawnBurstParticles(new THREE.Vector3(landBall.x, 0.72, landBall.z), 34, 0xFACC15, 4.6);
    stage._spawnShockwave(new THREE.Vector3(landBall.x, 0.12, landBall.z), 0xFACC15, 4.4, true);
    onCaught(stage.getProjectedScreenPos('enemy', 0.95));
  }, '+=0.22');
  tl.to(stage.impactLight, { intensity: 0, duration: 0.5 });

  stage._trackTween(tl);
}
