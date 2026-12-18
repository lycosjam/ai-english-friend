/* =========================================================
 * js/world/map-hub.js · 메인월드 (올림포스 허브 섬) 3D 맵 빌더
 * - 꾸미기 가게 · 산 던전 · 사막 던전 · 포켓몬 놀이터 · 신전 게임장 · 포켓몬 배틀 · 신기록 게시판 · 영웅 합체
 * ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { createLabelSprite, toonMat, buildVoxelTree, disposeObject3D } from './three-utils.js?v=20261207l';

const WorldApp = (window.WorldApp = window.WorldApp || {});

export function buildHubGroup(opts = {}) {
  const isMobile = !!opts.isMobile;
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

  const flowersGroup = new THREE.Group();
  flowersGroup.name = 'HubFlowers';
  const flowerCols = [0xF472B6, 0xFACC15, 0xFFFFFF, 0xC084FC];
  for (let i = 0; i < 28; i++) {
    const fx = Math.sin(i * 12.7) * 10.5;
    const fz = Math.cos(i * 19.3) * 10.5;
    if (Math.abs(fx) < 2.2 || Math.abs(fz) < 2.2) continue;
    const fl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), toonMat(flowerCols[i % flowerCols.length]));
    fl.position.set(fx, 0.12, fz);
    flowersGroup.add(fl);
  }
  grp.add(flowersGroup);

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

  const hubTrees = [];
  [
    [-10.2, 8.5, 1.1], [-10.5, -1.8, 0.95], [-10.0, -10.0, 1.15],
    [3.8, -10.5, 0.9], [-3.8, -10.5, 0.9], [10.4, -3.5, 1.05],
    [10.2, 4.2, 0.95], [-4.5, 9.8, 1.05], [3.6, 9.8, 1.1]
  ].forEach(([tx, tz, sc]) => {
    const tree = buildVoxelTree(tx, tz, sc, tz < -4);
    hubTrees.push(tree);
    grp.add(tree);
  });

  /* =========================================================
   * (F) 🎄 크리스마스 허브 테마 · 산타 NPC · 눈송이 · 3D 선물상자 소환 FX
   * - 모든 오브젝트는 hubData.group 하위 christmasGroup에 격리
   * - 이벤트 OFF 시 원본 바닥/바다/나무 컬러 100% 복원
   * ========================================================= */
  const origMaterials = [
    { mat: ocean.material, orig: ocean.material.color.getHex(), winter: 0x60A5FA },
    { mat: sandBase.material, orig: sandBase.material.color.getHex(), winter: 0xDBEAFE },
    { mat: grassTop.material, orig: grassTop.material.color.getHex(), winter: 0xF1F5F9 },
    { mat: pathNS.material, orig: pathNS.material.color.getHex(), winter: 0xCBD5E1 },
    { mat: pathEW.material, orig: pathEW.material.color.getHex(), winter: 0xCBD5E1 },
    { mat: plaza.material, orig: plaza.material.color.getHex(), winter: 0xE0F2FE }
  ];

  // 기존 외곽 나무 잎사귀도 설원 색감으로 전환/복원
  const treeCanopyMats = [];
  hubTrees.forEach((tree) => {
    tree.children.forEach((child, idx) => {
      if (idx === 0 || !child.material || !child.material.color) return;
      const origHex = child.material.color.getHex();
      const winterHex = idx === tree.children.length - 1 ? 0xF8FAFC : 0xBAE6FD;
      treeCanopyMats.push({ mat: child.material, orig: origHex, winter: winterHex });
    });
  });

  const christmasGroup = new THREE.Group();
  christmasGroup.name = 'HubChristmasTheme';
  christmasGroup.visible = false;
  grp.add(christmasGroup);

  const ornamentBulbs = [];
  const treeStars = [];

  function buildMiniGift(w, h, d, bodyHex, ribbonHex) {
    const g = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toonMat(bodyHex));
    box.position.y = h / 2;
    box.castShadow = true;
    const ribA = new THREE.Mesh(new THREE.BoxGeometry(w + 0.03, h + 0.02, d * 0.22), toonMat(ribbonHex, { emissive: ribbonHex, emissiveIntensity: 0.18 }));
    ribA.position.y = h / 2;
    const ribB = new THREE.Mesh(new THREE.BoxGeometry(w * 0.22, h + 0.02, d + 0.03), toonMat(ribbonHex, { emissive: ribbonHex, emissiveIntensity: 0.18 }));
    ribB.position.y = h / 2;
    const bow = new THREE.Mesh(new THREE.BoxGeometry(w * 0.42, h * 0.22, d * 0.24), toonMat(ribbonHex, { emissive: ribbonHex, emissiveIntensity: 0.28 }));
    bow.position.y = h + h * 0.08;
    g.add(box, ribA, ribB, bow);
    return g;
  }

  function buildChristmasTree(x, z, scale = 1.0) {
    const tg = new THREE.Group();
    tg.position.set(x, 0, z);

    const trunk = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.9, 0.55), toonMat(0x78350F));
    trunk.position.y = 0.45;
    trunk.castShadow = true;
    tg.add(trunk);

    const tiers = [
      { y: 1.25, w: 2.3, h: 0.95, col: 0x15803D },
      { y: 2.02, w: 1.78, h: 0.85, col: 0x16A34A },
      { y: 2.72, w: 1.24, h: 0.76, col: 0x15803D },
      { y: 3.32, w: 0.72, h: 0.65, col: 0x22C55E }
    ];
    tiers.forEach((tr) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(tr.w, tr.h, tr.w), toonMat(tr.col));
      m.position.y = tr.y;
      m.castShadow = true;
      tg.add(m);
      const snowCap = new THREE.Mesh(new THREE.BoxGeometry(tr.w + 0.06, 0.12, tr.w + 0.06), toonMat(0xF8FAFC));
      snowCap.position.y = tr.y + tr.h * 0.46;
      tg.add(snowCap);
    });

    const star = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.34, 0),
      toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.75 })
    );
    star.position.y = 3.98;
    tg.add(star);
    treeStars.push(star);

    const bulbCols = [0xEF4444, 0xFACC15, 0x38BDF8, 0xEC4899, 0xFFFFFF];
    const bulbGeo = new THREE.SphereGeometry(0.11, 8, 8);
    const ringOffsets = [
      { y: 1.25, r: 1.18, cnt: 4 },
      { y: 2.02, r: 0.92, cnt: 4 },
      { y: 2.72, r: 0.65, cnt: 4 }
    ];
    let bIdx = 0;
    ringOffsets.forEach((ro) => {
      for (let i = 0; i < ro.cnt; i++) {
        const ang = (Math.PI * 2 * i) / ro.cnt + ro.y * 0.55;
        const c = bulbCols[bIdx % bulbCols.length];
        const bMat = toonMat(c, { emissive: c, emissiveIntensity: 0.55 });
        const bulb = new THREE.Mesh(bulbGeo, bMat);
        bulb.position.set(Math.cos(ang) * ro.r, ro.y, Math.sin(ang) * ro.r);
        tg.add(bulb);
        ornamentBulbs.push({ mat: bMat, phase: bIdx * 0.85 });
        bIdx++;
      }
    });

    tg.scale.setScalar(scale);
    return tg;
  }

  // 광장 북서쪽 메인 크리스마스 트리 + 장식 선물 더미 (-3.2, 0, -2.8)
  const mainTree = buildChristmasTree(-3.2, -2.8, 1.05);
  christmasGroup.add(mainTree);
  [
    { x: -2.35, z: -2.05, w: 0.56, h: 0.48, d: 0.56, bc: 0xEF4444, rc: 0xFACC15, ry: 0.3 },
    { x: -3.95, z: -2.05, w: 0.48, h: 0.56, d: 0.48, bc: 0x22C55E, rc: 0xEF4444, ry: -0.4 },
    { x: -2.55, z: -3.55, w: 0.52, h: 0.44, d: 0.52, bc: 0x3B82F6, rc: 0xFDE047, ry: 0.6 },
    { x: -3.15, z: -1.72, w: 0.42, h: 0.38, d: 0.42, bc: 0xA855F7, rc: 0xFFFFFF, ry: 0.15 }
  ].forEach((gp) => {
    const g = buildMiniGift(gp.w, gp.h, gp.d, gp.bc, gp.rc);
    g.position.set(gp.x, 0, gp.z);
    g.rotation.y = gp.ry;
    christmasGroup.add(g);
  });

  // 광장 남동쪽 보조 트리 + 미니 눈사람 + 선물 더미 (4.9, 0, 5.4)
  const subTree = buildChristmasTree(4.9, 5.4, 0.78);
  christmasGroup.add(subTree);
  [
    { x: 4.3, z: 4.85, w: 0.46, h: 0.40, d: 0.46, bc: 0xEF4444, rc: 0xFACC15, ry: 0.45 },
    { x: 5.55, z: 4.95, w: 0.42, h: 0.46, d: 0.42, bc: 0x16A34A, rc: 0xFFFFFF, ry: -0.3 }
  ].forEach((gp) => {
    const g = buildMiniGift(gp.w, gp.h, gp.d, gp.bc, gp.rc);
    g.position.set(gp.x, 0, gp.z);
    g.rotation.y = gp.ry;
    christmasGroup.add(g);
  });

  // 귀여운 복셀 눈사람 (4.15, 0, 5.9)
  const snowman = new THREE.Group();
  snowman.position.set(4.15, 0, 5.9);
  snowman.rotation.y = -0.6;
  const smBot = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.54, 0.62), toonMat(0xFFFFFF));
  smBot.position.y = 0.27;
  const smTop = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.42, 0.44), toonMat(0xFFFFFF));
  smTop.position.y = 0.75;
  const smScarf = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.11, 0.48), toonMat(0xEF4444));
  smScarf.position.y = 0.55;
  const smNose = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.24), toonMat(0xF97316));
  smNose.position.set(0, 0.74, 0.28);
  const smEyeGeo = new THREE.BoxGeometry(0.06, 0.06, 0.06);
  const smEyeMat = toonMat(0x0F172A);
  const smEyeL = new THREE.Mesh(smEyeGeo, smEyeMat);
  smEyeL.position.set(-0.1, 0.82, 0.22);
  const smEyeR = new THREE.Mesh(smEyeGeo, smEyeMat);
  smEyeR.position.set(0.1, 0.82, 0.22);
  const smHatBrim = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.07, 0.52), toonMat(0x1E293B));
  smHatBrim.position.y = 0.99;
  const smHatTop = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 0.32), toonMat(0x1E293B));
  smHatTop.position.y = 1.14;
  snowman.add(smBot, smTop, smScarf, smNose, smEyeL, smEyeR, smHatBrim, smHatTop);
  christmasGroup.add(snowman);

  // 산타 뒤쪽 아기자기한 장식 선물 (-3.85, 0, 1.85)
  const santaDecorGift1 = buildMiniGift(0.46, 0.42, 0.46, 0x22C55E, 0xFACC15);
  santaDecorGift1.position.set(-3.88, 0, 1.88);
  santaDecorGift1.rotation.y = 0.35;
  const santaDecorGift2 = buildMiniGift(0.36, 0.34, 0.36, 0x38BDF8, 0xFFFFFF);
  santaDecorGift2.position.set(-3.42, 0, 1.62);
  santaDecorGift2.rotation.y = -0.25;
  christmasGroup.add(santaDecorGift1, santaDecorGift2);

  // =========================================================
  // 🎅 3D 산타클로스 NPC (광장 남서쪽 안전 좌표 -3.0, 0, 2.6)
  // =========================================================
  const SANTA_POS = { x: -3.0, z: 2.6 };
  const GIFT_BOX_POS = { x: -1.65, z: 3.5 };

  const santaGroup = new THREE.Group();
  santaGroup.name = 'HubSantaNPC';
  santaGroup.position.set(SANTA_POS.x, 0, SANTA_POS.z);

  const santaPivot = new THREE.Group();
  santaPivot.rotation.y = 0.62; // 중앙 광장/스폰 방향을 바라봄
  santaGroup.add(santaPivot);

  const santaRedMat = toonMat(0xDC2626);
  const santaWhiteMat = toonMat(0xFFFFFF);
  const santaSkinMat = toonMat(0xFDBA74);
  const santaBlackMat = toonMat(0x1E293B);
  const santaGoldMat = toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.32 });

  // 부츠 & 다리
  const bootGeo = new THREE.BoxGeometry(0.22, 0.22, 0.28);
  const bootL = new THREE.Mesh(bootGeo, santaBlackMat);
  bootL.position.set(-0.15, 0.11, 0.02);
  const bootR = new THREE.Mesh(bootGeo, santaBlackMat);
  bootR.position.set(0.15, 0.11, 0.02);
  const legGeo = new THREE.BoxGeometry(0.20, 0.22, 0.22);
  const legL = new THREE.Mesh(legGeo, santaRedMat);
  legL.position.set(-0.15, 0.32, 0);
  const legR = new THREE.Mesh(legGeo, santaRedMat);
  legR.position.set(0.15, 0.32, 0);

  // 빨간 코트 몸통 + 흰 털 트리밍 + 검정/금색 벨트
  const coatBody = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.56, 0.48), santaRedMat);
  coatBody.position.y = 0.68;
  coatBody.castShadow = true;
  const coatHem = new THREE.Mesh(new THREE.BoxGeometry(0.73, 0.12, 0.53), santaWhiteMat);
  coatHem.position.y = 0.44;
  const coatFrontTrim = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.54, 0.06), santaWhiteMat);
  coatFrontTrim.position.set(0, 0.69, 0.24);
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.71, 0.11, 0.51), santaBlackMat);
  belt.position.y = 0.59;
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.14, 0.06), santaGoldMat);
  buckle.position.set(0, 0.59, 0.25);

  // 머리 + 볼터치 + 눈 + 흰 수염 + 산타 모자
  const santaHead = new THREE.Group();
  santaHead.position.y = 1.18;
  const headBox = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.44, 0.44), santaSkinMat);
  headBox.castShadow = true;
  const eyeGeo = new THREE.BoxGeometry(0.065, 0.075, 0.05);
  const eyeL = new THREE.Mesh(eyeGeo, santaBlackMat);
  eyeL.position.set(-0.11, 0.05, 0.22);
  const eyeR = new THREE.Mesh(eyeGeo, santaBlackMat);
  eyeR.position.set(0.11, 0.05, 0.22);
  const cheekMat = toonMat(0xFB7185);
  const cheekGeo = new THREE.BoxGeometry(0.09, 0.06, 0.04);
  const cheekL = new THREE.Mesh(cheekGeo, cheekMat);
  cheekL.position.set(-0.16, -0.02, 0.22);
  const cheekR = new THREE.Mesh(cheekGeo, cheekMat);
  cheekR.position.set(0.16, -0.02, 0.22);
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.07, 0.08), toonMat(0xEF4444));
  nose.position.set(0, -0.01, 0.24);
  const mustache = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.09, 0.09), santaWhiteMat);
  mustache.position.set(0, -0.08, 0.23);
  const beardMain = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.14), santaWhiteMat);
  beardMain.position.set(0, -0.22, 0.20);
  const beardTip = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.12), santaWhiteMat);
  beardTip.position.set(0, -0.36, 0.18);

  // 빨간 모자 + 흰 털 테두리 + 폼폼
  const hatBrim = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.12, 0.50), santaWhiteMat);
  hatBrim.position.y = 0.24;
  const hatCone = new THREE.Mesh(new THREE.ConeGeometry(0.27, 0.48, 8), santaRedMat);
  hatCone.position.set(-0.04, 0.50, -0.02);
  hatCone.rotation.z = 0.22;
  const hatPom = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), santaWhiteMat);
  hatPom.position.set(-0.15, 0.72, -0.02);
  santaHead.add(headBox, eyeL, eyeR, cheekL, cheekR, nose, mustache, beardMain, beardTip, hatBrim, hatCone, hatPom);

  // 양팔 (어깨 피벗)
  const santaArmL = new THREE.Group();
  santaArmL.position.set(-0.42, 0.86, 0);
  const armLMesh = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.40, 0.20), santaRedMat);
  armLMesh.position.y = -0.15;
  const cuffL = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.09, 0.23), santaWhiteMat);
  cuffL.position.y = -0.34;
  const mitL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.18), santaBlackMat);
  mitL.position.y = -0.43;
  santaArmL.add(armLMesh, cuffL, mitL);

  const santaArmR = new THREE.Group();
  santaArmR.position.set(0.42, 0.86, 0);
  const armRMesh = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.40, 0.20), santaRedMat);
  armRMesh.position.y = -0.15;
  const cuffR = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.09, 0.23), santaWhiteMat);
  cuffR.position.y = -0.34;
  const mitR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.18), santaBlackMat);
  mitR.position.y = -0.43;
  santaArmR.add(armRMesh, cuffR, mitR);

  // 커다란 선물 자루 (산타 옆/뒤쪽)
  const santaSack = new THREE.Group();
  santaSack.position.set(-0.46, 0.52, -0.16);
  const sackBody = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 10), toonMat(0x991B1B));
  sackBody.scale.set(1.0, 1.15, 0.92);
  sackBody.castShadow = true;
  const sackTie = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.10, 10), santaGoldMat);
  sackTie.position.y = 0.42;
  const sackTop = new THREE.Mesh(new THREE.ConeGeometry(0.20, 0.18, 8), toonMat(0x991B1B));
  sackTop.position.y = 0.50;
  sackTop.rotation.x = Math.PI;
  santaSack.add(sackBody, sackTie, sackTop);

  santaPivot.add(bootL, bootR, legL, legR, coatBody, coatHem, coatFrontTrim, belt, buckle, santaHead, santaArmL, santaArmR, santaSack);

  // 발밑 링
  const santaRingMat = toonMat(0xEF4444, { emissive: 0xFACC15, emissiveIntensity: 0.65 });
  const santaRing = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.09, 8, 28), santaRingMat);
  santaRing.rotation.x = Math.PI / 2;
  santaRing.position.y = 0.08;
  santaGroup.add(santaRing);

  // 머리 위 상태별 라벨 3종
  const santaLblReady = createLabelSprite('🎅 산타 선물 받기!', { bg: 'rgba(220, 38, 38, 0.95)', border: '#FDE047', w: 3.7, h: 0.85 });
  santaLblReady.position.set(0, 2.28, 0);
  const santaLblSummoned = createLabelSprite('🎁 옆 선물상자를 열어 봐!', { bg: 'rgba(217, 119, 6, 0.95)', border: '#FEF08A', w: 4.1, h: 0.85 });
  santaLblSummoned.position.set(0, 2.28, 0);
  const santaLblClaimed = createLabelSprite('🎅 메리 크리스마스! (내일 또 와!)', { bg: 'rgba(21, 128, 61, 0.94)', border: '#FDE047', w: 4.6, h: 0.85 });
  santaLblClaimed.position.set(0, 2.28, 0);
  santaGroup.add(santaLblReady, santaLblSummoned, santaLblClaimed);

  // 넉넉한 모바일 터치 히트박스 (투명 머티리얼로 레이캐스트 감지)
  const santaHitbox = new THREE.Mesh(
    new THREE.CylinderGeometry(0.88, 0.88, 2.05, 10),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  santaHitbox.position.y = 1.02;
  santaHitbox.userData.hubChristmasType = 'santa';
  santaGroup.add(santaHitbox);

  christmasGroup.add(santaGroup);

  // =========================================================
  // ❄️ 눈송이 파티클 (단일 THREE.Points 드로우콜, 허브 전용)
  // =========================================================
  const snowCount = isMobile ? 160 : 320;
  const snowPositions = new Float32Array(snowCount * 3);
  const snowSpeeds = new Float32Array(snowCount);
  const snowPhases = new Float32Array(snowCount);
  for (let i = 0; i < snowCount; i++) {
    snowPositions[i * 3] = (Math.random() - 0.5) * 26;
    snowPositions[i * 3 + 1] = 0.5 + Math.random() * 13.5;
    snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 26;
    snowSpeeds[i] = 1.05 + Math.random() * 1.15;
    snowPhases[i] = Math.random() * Math.PI * 2;
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));

  const snowCvs = document.createElement('canvas');
  snowCvs.width = 32;
  snowCvs.height = 32;
  const sCtx = snowCvs.getContext('2d');
  const sGrad = sCtx.createRadialGradient(16, 16, 2, 16, 16, 15);
  sGrad.addColorStop(0, 'rgba(255,255,255,1)');
  sGrad.addColorStop(0.55, 'rgba(240,249,255,0.85)');
  sGrad.addColorStop(1, 'rgba(255,255,255,0)');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 32, 32);
  const snowTex = new THREE.CanvasTexture(snowCvs);
  snowTex.colorSpace = THREE.SRGBColorSpace;

  const snowMat = new THREE.PointsMaterial({
    color: 0xFFFFFF,
    map: snowTex,
    size: isMobile ? 0.28 : 0.23,
    transparent: true,
    opacity: 0.9,
    depthWrite: false
  });
  const snowPoints = new THREE.Points(snowGeo, snowMat);
  snowPoints.name = 'HubSnowParticles';
  christmasGroup.add(snowPoints);

  // =========================================================
  // 동적 충돌체 & 상호작용 타겟 관리
  // =========================================================
  const christmasColliders = [
    { minX: SANTA_POS.x - 0.45, maxX: SANTA_POS.x + 0.45, minZ: SANTA_POS.z - 0.45, maxZ: SANTA_POS.z + 0.45, topY: 1.65, _xmas: true },
    { minX: -4.2, maxX: -2.2, minZ: -3.8, maxZ: -1.8, topY: 2.8, _xmas: true },
    { minX: 4.1, maxX: 5.7, minZ: 4.6, maxZ: 6.2, topY: 2.2, _xmas: true }
  ];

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
  let activeGiftBox = null; // { root, bodyGroup, ring, label, hitbox, beam, beamMat, shock, shockMat, phase, t, impactDone, reBounceT, spawnBurst }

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

  // 초기 상태 동기화
  const initXmasActive = !!(WorldApp.state && WorldApp.state.isChristmasEventActive && WorldApp.state.isChristmasEventActive());
  const initXmasClaimed = !!(WorldApp.state && WorldApp.state.hasClaimedChristmasGiftToday && WorldApp.state.hasClaimedChristmasGiftToday());
  setChristmasActive(initXmasActive, initXmasClaimed);

  return {
    group: grp,
    interactables,
    animated,
    platforms: [],
    colliders,
    bounds: 11.4,
    setPlaygroundUnlocked,
    setArcadeUnlocked,
    setPokemonUnlocked,
    setChristmasActive,
    syncChristmasState,
    isChristmasActive: () => christmasActive,
    hasSummonedGiftBox: () => !!(activeGiftBox && activeGiftBox.phase !== 'dismissing'),
    summonSantaGiftBox,
    bounceSummonedGiftBox,
    playSantaGreetReaction,
    dismissSantaGiftBox,
    getChristmasRaycastTargets,
    santaPos: SANTA_POS,
    giftBoxPos: GIFT_BOX_POS
  };
}
