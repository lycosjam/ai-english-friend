/* =========================================================
 * js/world/map-hub.js · 메인월드 (올림포스 허브 섬) 3D 맵 빌더
 * - 꾸미기 가게 · 산 던전 · 사막 던전 · 포켓몬 놀이터 · 신전 게임장 · 포켓몬 배틀 · 신기록 게시판 · 영웅 합체
 * ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { createLabelSprite, toonMat, buildVoxelTree } from './three-utils.js?v=20261207l';

const WorldApp = (window.WorldApp = window.WorldApp || {});

export function buildHubGroup() {
  const grp = new THREE.Group();
  grp.name = 'HubWorld';
  const interactables = [];
  const animated = [];

  const ocean = new THREE.Mesh(
    new THREE.PlaneGeometry(150, 150),
    toonMat(0x38BDF8, { rough: 0.35, metal: 0.1 })
  );
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.y = -0.55;
  grp.add(ocean);

  const sandBase = new THREE.Mesh(new THREE.BoxGeometry(27.5, 1.1, 27.5), toonMat(0xFDE68A));
  sandBase.position.y = -0.62;
  sandBase.receiveShadow = true;
  grp.add(sandBase);

  const grassTop = new THREE.Mesh(new THREE.BoxGeometry(25, 0.5, 25), toonMat(0x4ADE80));
  grassTop.position.y = -0.25;
  grassTop.receiveShadow = true;
  grp.add(grassTop);

  const pathNS = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 22), toonMat(0xFEF3C7));
  pathNS.position.y = 0.02;
  pathNS.receiveShadow = true;
  const pathEW = new THREE.Mesh(new THREE.BoxGeometry(22, 0.08, 3.2), toonMat(0xFEF3C7));
  pathEW.position.y = 0.02;
  pathEW.receiveShadow = true;
  grp.add(pathNS, pathEW);

  const plaza = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.8, 0.1, 24), toonMat(0xFFFBEB));
  plaza.position.y = 0.03;
  plaza.receiveShadow = true;
  grp.add(plaza);

  const flowerCols = [0xF472B6, 0xFACC15, 0xFFFFFF, 0xC084FC];
  for (let i = 0; i < 28; i++) {
    const fx = Math.sin(i * 12.7) * 10.5;
    const fz = Math.cos(i * 19.3) * 10.5;
    if (Math.abs(fx) < 2.2 || Math.abs(fz) < 2.2) continue;
    const fl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), toonMat(flowerCols[i % flowerCols.length]));
    fl.position.set(fx, 0.12, fz);
    grp.add(fl);
  }

  // (A) 꾸미기 가게 [개방]
  const shopGrp = new THREE.Group();
  shopGrp.position.set(-6.2, 0, 2.2);
  const shopBody = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.6, 3.2), toonMat(0xFFFBEB));
  shopBody.position.y = 1.3;
  shopBody.castShadow = true;
  for (let i = 0; i < 5; i++) {
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.28, 3.8),
      toonMat(i % 2 === 0 ? 0xEF4444 : 0xFFFFFF)
    );
    stripe.position.set(-1.84 + i * 0.92, 2.74, 0.2);
    stripe.rotation.x = 0.15;
    stripe.castShadow = true;
    shopGrp.add(stripe);
  }
  const shopDoor = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.7, 0.15), toonMat(0x92400E));
  shopDoor.position.set(0, 0.85, 1.6);
  const shopRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.45, 0.1, 8, 28),
    toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.65 })
  );
  shopRing.rotation.x = Math.PI / 2;
  shopRing.position.set(0, 0.08, 2.75);
  const shopLabel = createLabelSprite('🛍️ 꾸미기 가게', { bg: 'rgba(234, 88, 12, 0.92)', border: '#FEF08A' });
  shopLabel.position.set(0, 4.1, 0);
  shopGrp.add(shopBody, shopDoor, shopRing, shopLabel);
  grp.add(shopGrp);
  animated.push((t) => { shopRing.scale.setScalar(1 + Math.sin(t * 3.2) * 0.06); });

  interactables.push({
    id: 'hub-shop',
    type: 'shop',
    x: -6.2,
    z: 4.95,
    radius: 2.35,
    actionIco: '🛍️',
    actionLabel: '꾸미기 가게 열기',
    guide: '🛍️ 꾸미기 가게에서 무기·투구·의상을 꾸며 보자!',
    mesh: shopGrp
  });

  // (B) 산 던전 포털 [개방]
  const mtnGrp = new THREE.Group();
  mtnGrp.position.set(0, 0, -9.2);
  const peak1 = new THREE.Mesh(new THREE.ConeGeometry(2.6, 3.8, 5), toonMat(0x64748B));
  peak1.position.set(-1.3, 1.9, -1.2);
  const peak2 = new THREE.Mesh(new THREE.ConeGeometry(3.2, 4.9, 5), toonMat(0x475569));
  peak2.position.set(0.6, 2.45, -1.6);
  const snowCap = new THREE.Mesh(new THREE.ConeGeometry(1.2, 1.8, 5), toonMat(0xFFFFFF));
  snowCap.position.set(0.6, 4.05, -1.6);
  const portalArch = new THREE.Mesh(
    new THREE.TorusGeometry(1.45, 0.22, 10, 24, Math.PI),
    toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.45 })
  );
  portalArch.position.set(0, 0.95, 0.9);
  const portalGlow = new THREE.Mesh(
    new THREE.CircleGeometry(1.3, 24),
    toonMat(0x38BDF8, { emissive: 0x0EA5E9, emissiveIntensity: 0.75, transparent: true, opacity: 0.72 })
  );
  portalGlow.position.set(0, 1.35, 0.9);
  const portalPad = new THREE.Mesh(
    new THREE.TorusGeometry(1.55, 0.11, 8, 28),
    toonMat(0x10B981, { emissive: 0x10B981, emissiveIntensity: 0.7 })
  );
  portalPad.rotation.x = Math.PI / 2;
  portalPad.position.set(0, 0.08, 2.0);
  const mtnLabel = createLabelSprite('⛰️ 산 던전 · 연산 모험', { bg: 'rgba(16, 185, 129, 0.94)', border: '#FEF08A', w: 4.0 });
  mtnLabel.position.set(0, 4.9, 0.4);
  mtnGrp.add(peak1, peak2, snowCap, portalArch, portalGlow, portalPad, mtnLabel);
  grp.add(mtnGrp);
  animated.push((t) => {
    portalPad.scale.setScalar(1 + Math.sin(t * 3.6) * 0.07);
    portalGlow.material.opacity = 0.62 + Math.sin(t * 4.2) * 0.16;
  });

  interactables.push({
    id: 'portal-mountain',
    type: 'mountain',
    x: 0,
    z: -7.2,
    radius: 2.55,
    actionIco: '⛰️',
    actionLabel: '산 던전 입장!',
    guide: '⛰️ 산 던전 입구야! 입장해서 연산 바위와 몬스터를 물리쳐 보자!',
    mesh: mtnGrp
  });

  // (B-2) 사막 던전 포털 [개방 · 초등 1~2학년 상식 퀴즈]
  const desGrp = new THREE.Group();
  desGrp.position.set(8.6, 0, 0.2);
  const pyr1 = new THREE.Mesh(new THREE.ConeGeometry(2.3, 3.2, 4), toonMat(0xD97706));
  pyr1.position.set(0.5, 1.6, -1.1);
  pyr1.rotation.y = Math.PI / 4;
  const pyr2 = new THREE.Mesh(new THREE.ConeGeometry(1.5, 2.1, 4), toonMat(0xF59E0B));
  pyr2.position.set(-1.1, 1.05, -0.9);
  pyr2.rotation.y = Math.PI / 4;
  const desArch = new THREE.Mesh(
    new THREE.TorusGeometry(1.35, 0.2, 10, 24, Math.PI),
    toonMat(0xF59E0B, { emissive: 0xD97706, emissiveIntensity: 0.45 })
  );
  desArch.position.set(0, 0.9, 0.9);
  const desGlow = new THREE.Mesh(
    new THREE.CircleGeometry(1.2, 24),
    toonMat(0xFDE047, { emissive: 0xF59E0B, emissiveIntensity: 0.78, transparent: true, opacity: 0.74 })
  );
  desGlow.position.set(0, 1.25, 0.9);
  const desPad = new THREE.Mesh(
    new THREE.TorusGeometry(1.45, 0.11, 8, 28),
    toonMat(0xF59E0B, { emissive: 0xEA580C, emissiveIntensity: 0.72 })
  );
  desPad.rotation.x = Math.PI / 2;
  desPad.position.set(0, 0.08, 2.0);
  const desLabel = createLabelSprite('🏜️ 사막 던전 · 상식 퀴즈', { bg: 'rgba(217, 119, 6, 0.94)', border: '#FEF08A', w: 4.0 });
  desLabel.position.set(0, 4.3, 0.2);
  desGrp.add(pyr1, pyr2, desArch, desGlow, desPad, desLabel);
  grp.add(desGrp);
  animated.push((t) => {
    desPad.scale.setScalar(1 + Math.sin(t * 3.4 + 1.2) * 0.07);
    desGlow.material.opacity = 0.62 + Math.sin(t * 4.0 + 1.2) * 0.16;
  });

  interactables.push({
    id: 'portal-desert',
    type: 'desert',
    x: 8.6,
    z: 2.2,
    radius: 2.55,
    actionIco: '🏜️',
    actionLabel: '사막 던전 입장!',
    guide: '🏜️ 사막 던전 입구야! 입장해서 상식·영단어 퀴즈를 풀어 보자!',
    mesh: desGrp
  });

  // (B-3) 🎡 포켓몬 야외 놀이터 포털 (부모 설정으로 잠금 해제)
  const pgGrp = new THREE.Group();
  pgGrp.position.set(7.4, 0, 7.2);

  const pgBase = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.24, 2.9), toonMat(0xFEF3C7));
  pgBase.position.y = 0.12;
  pgBase.receiveShadow = true;

  const pgPostL = new THREE.Mesh(new THREE.BoxGeometry(0.38, 2.5, 0.38), toonMat(0xF97316));
  pgPostL.position.set(-1.35, 1.35, 0.55);
  pgPostL.castShadow = true;
  const pgPostR = new THREE.Mesh(new THREE.BoxGeometry(0.38, 2.5, 0.38), toonMat(0x06B6D4));
  pgPostR.position.set(1.35, 1.35, 0.55);
  pgPostR.castShadow = true;

  const pgArchMat = toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.35 });
  const pgArch = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.22, 10, 24, Math.PI), pgArchMat);
  pgArch.position.set(0, 2.2, 0.55);

  // 아치 뒤쪽 미니 미끄럼틀 & 풍선 장식
  const miniSlideTop = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.3, 0.85), toonMat(0x3B82F6));
  miniSlideTop.position.set(-0.55, 0.78, -0.65);
  miniSlideTop.castShadow = true;
  const miniChute = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.12, 1.5), toonMat(0xFACC15));
  miniChute.position.set(0.35, 0.72, -0.45);
  miniChute.rotation.z = -0.58;
  miniChute.castShadow = true;

  const pgBalloonL = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 10), toonMat(0xEC4899, { emissive: 0xEC4899, emissiveIntensity: 0.18 }));
  pgBalloonL.position.set(-1.35, 3.05, 0.55);
  const pgBalloonR = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 10), toonMat(0x38BDF8, { emissive: 0x0EA5E9, emissiveIntensity: 0.18 }));
  pgBalloonR.position.set(1.35, 3.05, 0.55);
  const pgStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), toonMat(0xFDE047, { emissive: 0xF59E0B, emissiveIntensity: 0.55 }));
  pgStar.position.set(0, 3.75, 0.55);

  const pgPadOpenMat = toonMat(0x10B981, { emissive: 0x059669, emissiveIntensity: 0.72 });
  const pgPadLockMat = toonMat(0x64748B);
  const pgPad = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.11, 8, 28), pgPadLockMat);
  pgPad.rotation.x = Math.PI / 2;
  pgPad.position.set(0, 0.08, 2.25);

  const pgLblOpen = createLabelSprite('🎡 포켓몬 놀이터 · 꾸미기', { bg: 'rgba(16, 185, 129, 0.94)', border: '#FEF08A', w: 4.1 });
  pgLblOpen.position.set(0, 4.55, 0);
  const pgLblLocked = createLabelSprite('🎡 포켓몬 놀이터 🔒', { bg: 'rgba(51, 65, 85, 0.92)', border: '#94A3B8', fg: '#E2E8F0', w: 3.8 });
  pgLblLocked.position.set(0, 4.55, 0);

  pgGrp.add(
    pgBase, pgPostL, pgPostR, pgArch,
    miniSlideTop, miniChute,
    pgBalloonL, pgBalloonR, pgStar,
    pgPad, pgLblOpen, pgLblLocked
  );
  grp.add(pgGrp);

  let playgroundIsUnlocked = false;
  function setPlaygroundUnlocked(unlocked) {
    playgroundIsUnlocked = !!unlocked;
    pgLblOpen.visible = playgroundIsUnlocked;
    pgLblLocked.visible = !playgroundIsUnlocked;
    pgPad.material = playgroundIsUnlocked ? pgPadOpenMat : pgPadLockMat;
    if (!playgroundIsUnlocked) pgPad.scale.setScalar(1);
    pgArchMat.emissiveIntensity = playgroundIsUnlocked ? 0.5 : 0.1;
  }
  setPlaygroundUnlocked(WorldApp.state && WorldApp.state.isPlaygroundUnlocked ? WorldApp.state.isPlaygroundUnlocked() : false);

  animated.push((t) => {
    pgBalloonL.position.y = 3.05 + Math.sin(t * 2.6) * 0.12;
    pgBalloonR.position.y = 3.05 + Math.sin(t * 2.6 + 1.5) * 0.12;
    pgStar.rotation.y = t * 1.9;
    if (playgroundIsUnlocked) {
      pgPad.scale.setScalar(1 + Math.sin(t * 3.5 + 0.6) * 0.07);
    }
  });

  interactables.push({
    id: 'portal-playground',
    type: 'playground',
    x: 7.4,
    z: 9.45,
    radius: 2.45,
    actionIco: '🎡',
    actionLabel: '포켓몬 놀이터 가기!',
    guide: '🎡 포켓몬 야외 놀이터에서 기구를 꾸미고 포켓몬 친구들과 신나게 놀아 보자!',
    mesh: pgGrp
  });

  // (B-4) 신전 게임장 (부모 설정으로 잠금 해제)
  const arcGrp = new THREE.Group();
  arcGrp.position.set(-6.5, 0, -5.8);
  const arcBase = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.4, 3.4), toonMat(0xF5F3FF));
  arcBase.position.y = 1.2;
  arcBase.castShadow = true;
  arcBase.receiveShadow = true;
  const arcRoof = new THREE.Mesh(new THREE.ConeGeometry(3.4, 1.5, 4), toonMat(0x7C3AED));
  arcRoof.position.y = 3.15;
  arcRoof.rotation.y = Math.PI / 4;
  arcRoof.castShadow = true;
  const arcDoor = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.65, 0.16), toonMat(0x4C1D95));
  arcDoor.position.set(0, 0.82, 1.72);
  const arcPadOpenMat = toonMat(0x8B5CF6, { emissive: 0x7C3AED, emissiveIntensity: 0.72 });
  const arcPadLockMat = toonMat(0x64748B);
  const arcPad = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.11, 8, 28), arcPadLockMat);
  arcPad.rotation.x = Math.PI / 2;
  arcPad.position.set(0, 0.08, 2.45);
  const arcLblOpen = createLabelSprite('🎮 신전 게임장 · 5종 미니게임', { bg: 'rgba(124, 58, 237, 0.94)', border: '#FEF08A', w: 4.2 });
  arcLblOpen.position.set(0, 4.5, 0);
  const arcLblLocked = createLabelSprite('🎮 신전 게임장 🔒', { bg: 'rgba(51, 65, 85, 0.92)', border: '#94A3B8', fg: '#E2E8F0', w: 3.6 });
  arcLblLocked.position.set(0, 4.5, 0);
  arcGrp.add(arcBase, arcRoof, arcDoor, arcPad, arcLblOpen, arcLblLocked);
  grp.add(arcGrp);

  let arcadeIsUnlocked = false;
  function setArcadeUnlocked(unlocked) {
    arcadeIsUnlocked = !!unlocked;
    arcLblOpen.visible = arcadeIsUnlocked;
    arcLblLocked.visible = !arcadeIsUnlocked;
    arcPad.material = arcadeIsUnlocked ? arcPadOpenMat : arcPadLockMat;
    if (!arcadeIsUnlocked) arcPad.scale.setScalar(1);
  }
  setArcadeUnlocked(WorldApp.state && WorldApp.state.isArcadeUnlocked ? WorldApp.state.isArcadeUnlocked() : false);

  animated.push((t) => {
    if (arcadeIsUnlocked) {
      arcPad.scale.setScalar(1 + Math.sin(t * 3.8 + 2.0) * 0.07);
    }
  });

  interactables.push({
    id: 'portal-arcade',
    type: 'arcade',
    x: -6.5,
    z: -3.45,
    radius: 2.5,
    actionIco: '🎮',
    actionLabel: '신전 게임장 열기!',
    guide: '🎮 신전 게임장에서 5가지 3D 미니게임을 신나게 즐겨 보자!',
    mesh: arcGrp
  });

  // (C) ⚽ 포켓몬 배틀 · 올림포스 축구장 스타디움 포털
  const pokeGrp = new THREE.Group();
  pokeGrp.position.set(7.4, 0, -7.5);
  const pTurf = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.22, 2.8), toonMat(0x16A34A));
  pTurf.position.y = 0.11;
  const pLine = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.24, 0.14), toonMat(0xFFFFFF));
  pLine.position.y = 0.12;
  const pPostL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.5, 0.24), toonMat(0xF8FAFC));
  pPostL.position.set(-1.35, 1.35, -0.45);
  const pPostR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.5, 0.24), toonMat(0xF8FAFC));
  pPostR.position.set(1.35, 1.35, -0.45);
  const pCross = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.24, 0.24), toonMat(0xF8FAFC));
  pCross.position.set(0, 2.55, -0.45);
  const pNet = new THREE.Mesh(
    new THREE.BoxGeometry(2.55, 2.2, 0.12),
    new THREE.MeshBasicMaterial({ color: 0x34D399, transparent: true, opacity: 0.34 })
  );
  pNet.position.set(0, 1.32, -0.52);

  const pBall = new THREE.Group();
  pBall.position.set(0, 1.45, 0.35);
  const pbTop = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), toonMat(0xEF4444));
  const pbBot = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), toonMat(0xFFFFFF));
  const pbBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.515, 0.515, 0.12, 16), toonMat(0x1E293B));
  const pbBtn = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), toonMat(0xF8FAFC, { emissive: 0x38BDF8, emissiveIntensity: 0.45 }));
  pbBtn.position.set(0, 0, 0.47);
  pBall.add(pbTop, pbBot, pbBelt, pbBtn);

  const pPadOpenMat = toonMat(0x22C55E, { emissive: 0x16A34A, emissiveIntensity: 0.4 });
  const pPadLockMat = toonMat(0x64748B, { emissive: 0x334155, emissiveIntensity: 0.15 });
  const pPad = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.1, 8, 24), pPadOpenMat);
  pPad.rotation.x = Math.PI / 2;
  pPad.position.set(0, 0.08, 2.05);
  const pLblOpen = createLabelSprite('⚽ 포켓몬 배틀 · 영단어', { bg: 'rgba(6, 95, 70, 0.94)', border: '#6EE7B7', fg: '#ECFDF5', w: 4.1 });
  pLblOpen.position.set(0, 4.15, 0);
  const pLblLocked = createLabelSprite('🔒 포켓몬 배틀 (준비 중)', { bg: 'rgba(51, 65, 85, 0.94)', border: '#94A3B8', fg: '#E2E8F0', w: 4.2 });
  pLblLocked.position.set(0, 4.15, 0);
  pokeGrp.add(pTurf, pLine, pPostL, pPostR, pCross, pNet, pBall, pPad, pLblOpen, pLblLocked);
  grp.add(pokeGrp);

  let pokemonIsUnlocked = false;
  function setPokemonUnlocked(unlocked) {
    pokemonIsUnlocked = !!unlocked;
    pLblOpen.visible = pokemonIsUnlocked;
    pLblLocked.visible = !pokemonIsUnlocked;
    pPad.material = pokemonIsUnlocked ? pPadOpenMat : pPadLockMat;
    if (!pokemonIsUnlocked) pPad.scale.setScalar(1);
  }
  setPokemonUnlocked(WorldApp.state && WorldApp.state.isPokemonUnlocked ? WorldApp.state.isPokemonUnlocked() : false);

  animated.push((t) => {
    if (pokemonIsUnlocked) {
      pBall.rotation.y = t * 1.45;
      pBall.position.y = 1.45 + Math.sin(t * 2.8) * 0.18;
      pPad.scale.setScalar(1 + Math.sin(t * 3.6) * 0.05);
    }
  });

  // (D) 🏆 신기록 게시판 (산 던전 3문제 타임어택 도전)
  const boardGrp = new THREE.Group();
  boardGrp.position.set(3.6, 0, -4.3);
  const bPostL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.5, 0.24), toonMat(0x78350F));
  bPostL.position.set(-1.05, 1.25, 0);
  bPostL.castShadow = true;
  const bPostR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.5, 0.24), toonMat(0x78350F));
  bPostR.position.set(1.05, 1.25, 0);
  bPostR.castShadow = true;
  const bFrame = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.65, 0.2), toonMat(0x92400E));
  bFrame.position.set(0, 1.85, 0);
  bFrame.castShadow = true;
  const bCork = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.32, 0.24), toonMat(0xFDE68A));
  bCork.position.set(0, 1.85, 0.02);
  const bPaper1 = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.8, 0.05), toonMat(0xFFFFFF));
  bPaper1.position.set(-0.55, 1.9, 0.15);
  bPaper1.rotation.z = 0.06;
  const bPaper2 = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.72, 0.05), toonMat(0xE0F2FE));
  bPaper2.position.set(0.35, 1.82, 0.15);
  bPaper2.rotation.z = -0.05;
  const bRoof = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.22, 0.65), toonMat(0xB45309));
  bRoof.position.set(0, 2.75, 0.05);
  const bCrown = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.5 }));
  bCrown.position.set(0, 3.2, 0.05);
  const bRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.25, 0.09, 8, 24),
    toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.65 })
  );
  bRing.rotation.x = Math.PI / 2;
  bRing.position.set(0, 0.08, 1.25);
  const bLabel = createLabelSprite('🏆 신기록 게시판 · 타임어택', { bg: 'rgba(180, 83, 9, 0.94)', border: '#FDE047', fg: '#FEF9C3', w: 4.1 });
  bLabel.position.set(0, 4.05, 0);
  boardGrp.add(bPostL, bPostR, bFrame, bCork, bPaper1, bPaper2, bRoof, bCrown, bRing, bLabel);
  grp.add(boardGrp);

  animated.push((t) => {
    bCrown.rotation.y = t * 1.8;
    bCrown.position.y = 3.2 + Math.sin(t * 3.0) * 0.12;
    bRing.scale.setScalar(1 + Math.sin(t * 3.5 + 1.0) * 0.06);
  });

  interactables.push({
    id: 'hub-board',
    type: 'board',
    x: 3.6,
    z: -3.05,
    radius: 2.35,
    actionIco: '🏆',
    actionLabel: '신기록 게시판 열기!',
    guide: '🏆 신기록 게시판! 3문제 타임어택으로 최고 기록에 도전해 보자!',
    mesh: boardGrp
  });

  // (E) ⚔️ 영웅 합체 경기장 (머지 RPG 포털)
  const mergeGrp = new THREE.Group();
  mergeGrp.position.set(-7.4, 0, 7.8);
  const mBase = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.35, 0.36, 16), toonMat(0xFFFDF5));
  mBase.position.y = 0.18;
  mBase.receiveShadow = true;
  const mArch = new THREE.Mesh(
    new THREE.TorusGeometry(1.45, 0.2, 10, 24, Math.PI),
    toonMat(0xFACC15, { emissive: 0xD97706, emissiveIntensity: 0.45 })
  );
  mArch.position.set(0, 0.85, 0);
  mArch.rotation.y = Math.PI / 2;
  const mGlow = new THREE.Mesh(
    new THREE.CircleGeometry(1.25, 20),
    toonMat(0x3B82F6, { emissive: 0x2563EB, emissiveIntensity: 0.72, transparent: true, opacity: 0.72 })
  );
  mGlow.position.set(0, 1.25, 0);
  mGlow.rotation.y = Math.PI / 2;
  const mPad = new THREE.Mesh(
    new THREE.TorusGeometry(1.42, 0.11, 8, 28),
    toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.75 })
  );
  mPad.rotation.x = Math.PI / 2;
  mPad.position.set(2.6, 0.08, -0.4);
  const mLabel = createLabelSprite('⚔️ 영웅 합체 · 머지 RPG', { bg: 'rgba(29, 78, 216, 0.94)', border: '#FDE047', w: 4.3 });
  mLabel.position.set(0, 3.9, 0);
  mergeGrp.add(mBase, mArch, mGlow, mPad, mLabel);
  grp.add(mergeGrp);
  animated.push((t) => {
    mPad.scale.setScalar(1 + Math.sin(t * 3.6) * 0.07);
    mGlow.material.opacity = 0.6 + Math.sin(t * 4.2) * 0.16;
  });
  interactables.push({
    id: 'portal-merge-rpg',
    type: 'merge_rpg',
    x: -4.8,
    z: 7.4,
    radius: 2.45,
    actionIco: '⚔️',
    actionLabel: '영웅 합체 경기장 입장!',
    guide: '⚔️ 영웅을 소환·합체해서 3D 자동 전투에 도전해 보자!',
    mesh: mergeGrp
  });

  // 모든 허브 던전·건물 크기 50% 축소 (라벨은 가독성 유지하도록 보정)
  const halfBuildings = [
    { g: shopGrp, labels: [shopLabel] },
    { g: mtnGrp, labels: [mtnLabel] },
    { g: desGrp, labels: [desLabel] },
    { g: pgGrp, labels: [pgLblOpen, pgLblLocked] },
    { g: arcGrp, labels: [arcLblOpen, arcLblLocked] },
    { g: pokeGrp, labels: [pLblOpen, pLblLocked] },
    { g: boardGrp, labels: [bLabel] },
    { g: mergeGrp, labels: [mLabel] }
  ];
  halfBuildings.forEach(({ g, labels }) => {
    g.scale.setScalar(0.5);
    labels.forEach((lbl) => {
      if (!lbl) return;
      lbl.scale.multiplyScalar(1.65);
      lbl.position.y += 1.1;
    });
  });

  // 축소된 포털 패드 위치에 맞춰 interactables 좌표 보정
  const padCoords = {
    'hub-shop': { x: -6.2, z: 3.58, radius: 2.15 },
    'portal-mountain': { x: 0, z: -8.2, radius: 2.25 },
    'portal-desert': { x: 8.6, z: 1.2, radius: 2.25 },
    'portal-playground': { x: 7.4, z: 8.33, radius: 2.2 },
    'portal-arcade': { x: -6.5, z: -4.58, radius: 2.2 },
    'hub-board': { x: 3.6, z: -3.68, radius: 2.05 },
    'portal-merge-rpg': { x: -6.1, z: 7.6, radius: 2.15 }
  };
  interactables.forEach((it) => {
    const p = padCoords[it.id];
    if (p) { it.x = p.x; it.z = p.z; it.radius = p.radius; }
  });

  const colliders = [
    // 신기록 게시판 (절반 크기)
    { minX: 2.97, maxX: 4.23, minZ: -4.53, maxZ: -4.07, topY: 1.5 },
    // 꾸미기 가게 건물 (절반 크기)
    { minX: -7.25, maxX: -5.15, minZ: 1.42, maxZ: 2.98, topY: 1.6 },
    // 산 던전 포털 뒤쪽 봉우리 (절반 크기)
    { minX: -1.6, maxX: 1.6, minZ: -10.6, maxZ: -8.92, topY: 2.5 },
    // 사막 던전 포털 뒤쪽 피라미드 (절반 크기)
    { minX: 7.7, maxX: 9.6, minZ: -0.8, maxZ: 0.4, topY: 1.75 },
    // 포켓몬 놀이터 입구 아치 (절반 크기)
    { minX: 6.52, maxX: 8.28, minZ: 6.47, maxZ: 7.93, topY: 1.7 },
    // 신전 게임장 건물 (절반 크기)
    { minX: -7.58, maxX: -5.42, minZ: -6.63, maxZ: -4.97, topY: 1.75 },
    // 포켓몬 배틀 축구장 골대 기둥 (절반 크기)
    { minX: 6.57, maxX: 8.23, minZ: -7.93, maxZ: -7.3, topY: 1.35 },
    // 영웅 합체 경기장 포털 (절반 크기)
    { minX: -8.45, maxX: -6.35, minZ: 6.75, maxZ: 8.85, topY: 1.7 }
  ];

  interactables.push({
    id: 'portal-pokemon',
    type: 'pokemon',
    x: 7.4,
    z: -6.48,
    radius: 2.25,
    actionIco: '⚽',
    actionLabel: '포켓몬 축구장 입장!',
    guide: '⚽ 축구장 던전에서 영단어 열쇠 3개를 모아 포켓몬 배틀에 도전하자!',
    mesh: pokeGrp
  });

  [
    [-10.2, 8.5, 1.1], [-10.5, -1.8, 0.95], [-10.0, -10.0, 1.15],
    [3.8, -10.5, 0.9], [-3.8, -10.5, 0.9], [10.4, -3.5, 1.05],
    [10.2, 4.2, 0.95], [-4.5, 9.8, 1.05], [3.6, 9.8, 1.1]
  ].forEach(([tx, tz, sc]) => {
    grp.add(buildVoxelTree(tx, tz, sc, tz < -4));
  });

  return {
    group: grp,
    interactables,
    animated,
    platforms: [],
    colliders,
    bounds: 11.4,
    setPlaygroundUnlocked,
    setArcadeUnlocked,
    setPokemonUnlocked
  };
}
