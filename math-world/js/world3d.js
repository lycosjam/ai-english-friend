/* =========================================================
   js/world3d.js · 올림포스 3D 월드맵 & 산 던전 실시간 탐험 엔진 (v2)
   - 메인월드: 꾸미기 가게(개방), 산 던전 포털(개방), 바다·사막·화산·박물관(잠금)
   - 산 던전: 15개 채굴 바위(점프 발판 3개 포함), 바위→흙→비석 3단계, 3D 방향 화살표, 정상 보물상자
   - 이동 중 점프 완벽 지원 (공중 수평이동 + 점프 발판 착지)
   - 던전 진행 이어하기 복원 & 무기 교체 시 남은 타격수 즉시 반영
   ========================================================= */
import * as THREE from '../../math-myth-2/vendor/three.module.js';
import { CuteChibiHeroRig } from '../../math-myth-2/js/myth-3d.js';
import { ArcadeManager } from './minigames.js?v=20261206j';

const WorldApp = (window.WorldApp = window.WorldApp || {});

function createLabelSprite(text, opts = {}) {
  const cvs = document.createElement('canvas');
  cvs.width = 512;
  cvs.height = 128;
  const ctx = cvs.getContext('2d');
  const bg = opts.bg || 'rgba(15, 23, 42, 0.88)';
  const border = opts.border || '#FACC15';
  const fg = opts.fg || '#FFFFFF';

  ctx.clearRect(0, 0, 512, 128);
  ctx.beginPath();
  ctx.roundRect(18, 18, 476, 92, 34);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = border;
  ctx.stroke();

  ctx.fillStyle = fg;
  ctx.font = '900 42px "Jua", "Noto Sans KR", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 66);

  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(opts.w || 3.4, opts.h || 0.85, 1);
  sp.renderOrder = 10;
  return sp;
}

function toonMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.rough ?? 0.62,
    metalness: opts.metal ?? 0.06,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    flatShading: opts.flat !== false,
    transparent: !!opts.transparent,
    opacity: opts.opacity ?? 1
  });
}

function disposeObject3D(root) {
  if (!root) return;
  const seenGeo = new Set();
  const seenMat = new Set();
  const seenTex = new Set();
  root.traverse((obj) => {
    if (obj.geometry && !seenGeo.has(obj.geometry)) {
      seenGeo.add(obj.geometry);
      try { obj.geometry.dispose(); } catch (_) {}
    }
    const mats = Array.isArray(obj.material) ? obj.material : (obj.material ? [obj.material] : []);
    for (const m of mats) {
      if (!m || seenMat.has(m)) continue;
      seenMat.add(m);
      if (m.map && !seenTex.has(m.map)) {
        seenTex.add(m.map);
        try { m.map.dispose(); } catch (_) {}
      }
      try { m.dispose(); } catch (_) {}
    }
  });
}

function buildVoxelTree(x, z, scale = 1, pine = false) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.2, 0.42), toonMat(0x78350F));
  trunk.position.y = 0.6;
  trunk.castShadow = true;
  g.add(trunk);

  if (pine) {
    const c1 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.75, 1.5), toonMat(0x15803D));
    c1.position.y = 1.45;
    const c2 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.7, 1.1), toonMat(0x16A34A));
    c2.position.y = 2.1;
    const c3 = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.6, 0.62), toonMat(0x22C55E));
    c3.position.y = 2.68;
    [c1, c2, c3].forEach((m) => { m.castShadow = true; g.add(m); });
  } else {
    const c1 = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.0, 1.45), toonMat(0x22C55E));
    c1.position.y = 1.65;
    const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.55, 0.95), toonMat(0x4ADE80));
    c2.position.y = 2.35;
    [c1, c2].forEach((m) => { m.castShadow = true; g.add(m); });
  }

  g.position.set(x, 0, z);
  g.scale.setScalar(scale);
  return g;
}

/* ===================== 1. 메인월드 (허브 섬) ===================== */
function buildHubGroup() {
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

  // (B) 산 던전 포털 [유일 개방 던전]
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
    guide: '⛰️ 산 던전 입구야! 입장해서 15개 연산 바위를 깨 보자!',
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
    guide: '🏜️ 사막 던전 입구야! 입장해서 15개 상식 퀴즈를 풀어 보자!',
    mesh: desGrp
  });

  // (B-3) 마이홈 하우스 (기존 화산 던전 자리 전환 · 부모 설정으로 잠금 해제)
  const homeGrp = new THREE.Group();
  homeGrp.position.set(7.4, 0, 7.2);
  const homeBody = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.2, 2.8), toonMat(0xFFF7ED));
  homeBody.position.y = 1.1;
  homeBody.castShadow = true;
  homeBody.receiveShadow = true;
  const homeRoof = new THREE.Mesh(new THREE.ConeGeometry(2.85, 1.55, 4), toonMat(0xFB7185));
  homeRoof.position.y = 2.95;
  homeRoof.rotation.y = Math.PI / 4;
  homeRoof.castShadow = true;
  const homeChimney = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.9, 0.45), toonMat(0xF97316));
  homeChimney.position.set(0.85, 3.0, -0.45);
  const homeDoor = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.45, 0.14), toonMat(0x92400E));
  homeDoor.position.set(0, 0.72, 1.42);
  const homeWinMat = toonMat(0xBAE6FD, { emissive: 0x38BDF8, emissiveIntensity: 0.35 });
  const homeWinL = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.12), homeWinMat);
  homeWinL.position.set(-1.02, 1.32, 1.42);
  const homeWinR = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.12), homeWinMat);
  homeWinR.position.set(1.02, 1.32, 1.42);
  const homePadOpenMat = toonMat(0xFB7185, { emissive: 0xF43F5E, emissiveIntensity: 0.72 });
  const homePadLockMat = toonMat(0x64748B);
  const homePad = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.11, 8, 28), homePadLockMat);
  homePad.rotation.x = Math.PI / 2;
  homePad.position.set(0, 0.08, 2.25);
  const homeLblOpen = createLabelSprite('🏠 마이홈 · 집 꾸미기', { bg: 'rgba(244, 63, 94, 0.94)', border: '#FEF08A', w: 3.9 });
  homeLblOpen.position.set(0, 4.45, 0);
  const homeLblLocked = createLabelSprite('🏠 마이홈 🔒', { bg: 'rgba(51, 65, 85, 0.92)', border: '#94A3B8', fg: '#E2E8F0', w: 3.4 });
  homeLblLocked.position.set(0, 4.45, 0);
  homeGrp.add(homeBody, homeRoof, homeChimney, homeDoor, homeWinL, homeWinR, homePad, homeLblOpen, homeLblLocked);
  grp.add(homeGrp);

  let myHomeIsUnlocked = false;
  function setMyHomeUnlocked(unlocked) {
    myHomeIsUnlocked = !!unlocked;
    homeLblOpen.visible = myHomeIsUnlocked;
    homeLblLocked.visible = !myHomeIsUnlocked;
    homePad.material = myHomeIsUnlocked ? homePadOpenMat : homePadLockMat;
    if (!myHomeIsUnlocked) homePad.scale.setScalar(1);
    homeWinMat.emissiveIntensity = myHomeIsUnlocked ? 0.55 : 0.1;
  }
  setMyHomeUnlocked(WorldApp.state && WorldApp.state.isMyHomeUnlocked ? WorldApp.state.isMyHomeUnlocked() : false);

  animated.push((t) => {
    if (myHomeIsUnlocked) {
      homePad.scale.setScalar(1 + Math.sin(t * 3.5 + 0.6) * 0.07);
    }
  });

  interactables.push({
    id: 'portal-myhome',
    type: 'myhome',
    x: 7.4,
    z: 9.45,
    radius: 2.45,
    actionIco: '🏠',
    actionLabel: '마이홈 들어가기!',
    guide: '🏠 나만의 마이홈에서 방을 꾸미고 영웅 친구들과 놀아 보자!',
    mesh: homeGrp
  });

  // (B-4) 신전 게임장 (기존 신전 박물관 자리 전환 · 부모 설정으로 잠금 해제)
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

  // (C) ⚽ 포켓몬 배틀 · 올림포스 축구장 스타디움 포털 (구 바다 던전 위치 개방)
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

  // 포털 위 회전하는 복셀 포켓몬볼 + 축구공 장식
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

  const colliders = [
    // 신기록 게시판
    { minX: 2.35, maxX: 4.85, minZ: -4.75, maxZ: -3.85, topY: 3.0 },
    // 꾸미기 가게 건물
    { minX: -8.25, maxX: -4.15, minZ: 0.65, maxZ: 3.75, topY: 3.2 },
    // 산 던전 포털 뒤쪽 봉우리
    { minX: -3.2, maxX: 3.2, minZ: -12.0, maxZ: -8.65, topY: 5.0 },
    // 사막 던전 포털 뒤쪽 피라미드
    { minX: 6.8, maxX: 10.6, minZ: -1.8, maxZ: 0.6, topY: 3.5 },
    // 마이홈 하우스 건물
    { minX: 5.65, maxX: 9.15, minZ: 5.75, maxZ: 8.65, topY: 3.4 },
    // 신전 게임장 건물
    { minX: -8.65, maxX: -4.35, minZ: -7.45, maxZ: -4.15, topY: 3.5 },
    // 포켓몬 배틀 축구장 골대 기둥
    { minX: 5.75, maxX: 9.05, minZ: -8.35, maxZ: -7.1, topY: 2.7 }
  ];

  interactables.push({
    id: 'portal-pokemon',
    type: 'pokemon',
    x: 7.4,
    z: -5.45,
    radius: 2.55,
    actionIco: '⚽',
    actionLabel: '포켓몬 축구장 입장!',
    guide: '⚽ 축구장 던전에서 영단어 열쇠 3개를 모아 포켓몬 배틀에 도전하자!',
    mesh: pokeGrp
  });

  [[-10.2, 8.5, 1.1], [-10.5, -1.8, 0.95], [-10.0, -10.0, 1.15], [3.8, -10.5, 0.9], [-3.8, -10.5, 0.9], [10.4, -3.5, 1.05], [10.2, 4.2, 0.95], [-4.5, 9.8, 1.05], [3.6, 9.8, 1.1]].forEach(([tx, tz, sc]) => {
    grp.add(buildVoxelTree(tx, tz, sc, tz < -4));
  });

  return { group: grp, interactables, animated, platforms: [], colliders, bounds: 11.4, setMyHomeUnlocked, setArcadeUnlocked, setPokemonUnlocked };
}

function buildVoxelCactus(x, z, scale = 1) {
  const g = new THREE.Group();
  const cMat = toonMat(0x15803D);
  const trunk = new THREE.Mesh(new THREE.BoxGeometry(0.48, 2.0, 0.48), cMat);
  trunk.position.y = 1.0;
  trunk.castShadow = true;
  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.34, 0.36), cMat);
  armL.position.set(-0.45, 1.15, 0);
  const armLUp = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.72, 0.36), cMat);
  armLUp.position.set(-0.62, 1.48, 0);
  const armR = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.34, 0.36), cMat);
  armR.position.set(0.42, 0.85, 0);
  const armRUp = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.68, 0.36), cMat);
  armRUp.position.set(0.58, 1.16, 0);
  g.add(trunk, armL, armLUp, armR, armRUp);
  g.position.set(x, 0, z);
  g.scale.setScalar(scale);
  return g;
}

/* ===================== 2. 던전 맵 빌더 (산 던전 / 사막 던전 공용) ===================== */
function buildDungeonGroup(theme = 'mountain', rockCount = 15, maxHits = 6, savedNodesState = null) {
  const isDesert = theme === 'desert';
  const grp = new THREE.Group();
  grp.name = isDesert ? 'DesertDungeon' : 'MountainDungeon';
  const nodes = [];
  const platforms = [];
  const colliders = [];
  const animated = [];

  // 15개 바위가 쾌적하게 들어가도록 36x36 바닥
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(36, 0.6, 36),
    toonMat(isDesert ? 0xFCD34D : 0x65A30D)
  );
  floor.position.y = -0.3;
  floor.receiveShadow = true;
  grp.add(floor);

  const cliffOuter = new THREE.Mesh(
    new THREE.BoxGeometry(39, 2.4, 39),
    toonMat(isDesert ? 0xB45309 : 0x57534E)
  );
  cliffOuter.position.y = -1.7;
  grp.add(cliffOuter);

  // 배경 산봉우리 / 사막 피라미드
  [[-16.5, -16.5, 5.2, 8.8], [0, -17.5, 6.2, 10.5], [16.5, -16.5, 5.4, 9.2], [-17.5, 2, 4.5, 7.0], [17.5, 2, 4.5, 7.2]].forEach(([mx, mz, mr, mh]) => {
    if (isDesert) {
      const pyr = new THREE.Mesh(new THREE.ConeGeometry(mr, mh * 0.86, 4), toonMat(0xD97706));
      pyr.position.set(mx, mh * 0.43 - 0.3, mz);
      pyr.rotation.y = Math.PI / 4;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(mr * 0.28, mh * 0.24, 4), toonMat(0xFACC15));
      tip.position.set(mx, mh * 0.74 - 0.3, mz);
      tip.rotation.y = Math.PI / 4;
      grp.add(pyr, tip);
    } else {
      const m = new THREE.Mesh(new THREE.ConeGeometry(mr, mh, 5), toonMat(0x64748B));
      m.position.set(mx, mh * 0.5 - 0.3, mz);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(mr * 0.38, mh * 0.35, 5), toonMat(0xF8FAFC));
      cap.position.set(mx, mh * 0.82 - 0.3, mz);
      grp.add(m, cap);
    }
  });

  // 소나무 / 선인장 장식
  [[-14, -9, 1.2], [14, -9, 1.15], [-14, 6, 1.15], [14, 6, 1.2], [-8, -14, 1.05], [8, -14, 1.05], [-12, 12.5, 1.15], [12, 12.5, 1.1]].forEach(([tx, tz, sc]) => {
    grp.add(isDesert ? buildVoxelCactus(tx, tz, sc) : buildVoxelTree(tx, tz, sc, true));
  });

  // 15개 채굴 바위 배치 (3개 점프 발판 위)
  const layout = [
    { x: -5.2, z:  9.2, y: 0 },
    { x:  5.2, z:  9.0, y: 0 },
    { x: -10.5, z: 5.5, y: 0 },
    { x:  0.0, z:  5.0, y: 1.0, hasBlock: true },  // 점프 발판 1
    { x:  10.5, z: 5.2, y: 0 },
    { x: -6.8, z:  1.2, y: 0 },
    { x:  6.8, z:  1.0, y: 0 },
    { x: -11.2, z: -2.8, y: 0 },
    { x:  0.0, z: -1.8, y: 1.0, hasBlock: true },  // 점프 발판 2
    { x:  11.2, z: -2.6, y: 0 },
    { x: -6.5, z: -6.6, y: 0 },
    { x:  6.5, z: -6.4, y: 0 },
    { x: -10.8, z: -10.4, y: 0 },
    { x:  0.0, z: -8.6, y: 1.0, hasBlock: true },  // 점프 발판 3
    { x:  10.8, z: -10.2, y: 0 }
  ];

  const total = Math.min(rockCount, layout.length);
  for (let i = 0; i < total; i++) {
    const pt = layout[i];

    if (pt.hasBlock) {
      const blk = new THREE.Mesh(
        new THREE.BoxGeometry(4.0, 1.0, 4.0),
        toonMat(isDesert ? 0xD97706 : 0x84CC16)
      );
      blk.position.set(pt.x, 0.5, pt.z);
      blk.receiveShadow = true;
      blk.castShadow = true;
      const rim = new THREE.Mesh(
        new THREE.BoxGeometry(4.12, 0.22, 4.12),
        toonMat(isDesert ? 0xF59E0B : 0xA3E635)
      );
      rim.position.set(pt.x, 0.92, pt.z);
      grp.add(blk, rim);
      const box = { minX: pt.x - 2.0, maxX: pt.x + 2.0, minZ: pt.z - 2.0, maxZ: pt.z + 2.0, topY: 1.0 };
      platforms.push(box);
      colliders.push(box);
    }

    const nodeGrp = new THREE.Group();
    nodeGrp.position.set(pt.x, pt.y, pt.z);

    // 1단계: 크리스탈 바위 (사막은 사암+황금 수정)
    const rockGrp = new THREE.Group();
    const rockMain = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.92, 0),
      toonMat(isDesert ? 0xB45309 : 0x78716C)
    );
    rockMain.scale.set(1.15, 0.82, 1.05);
    rockMain.position.y = 0.62;
    rockMain.castShadow = true;
    const crys1 = new THREE.Mesh(
      new THREE.ConeGeometry(0.18, 0.65, 5),
      toonMat(isDesert ? 0xFACC15 : 0x38BDF8, { emissive: isDesert ? 0xF59E0B : 0x0EA5E9, emissiveIntensity: 0.7 })
    );
    crys1.position.set(-0.22, 1.18, 0.12);
    crys1.rotation.z = 0.25;
    const crys2 = new THREE.Mesh(
      new THREE.ConeGeometry(0.15, 0.55, 5),
      toonMat(isDesert ? 0xFEF08A : 0x7DD3FC, { emissive: isDesert ? 0xFACC15 : 0x38BDF8, emissiveIntensity: 0.75 })
    );
    crys2.position.set(0.24, 1.12, -0.08);
    crys2.rotation.z = -0.32;
    rockGrp.add(rockMain, crys1, crys2);

    // 2단계: 흙더미
    const dirtGrp = new THREE.Group();
    const dirtMound = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.05, 0.55, 8), toonMat(0x92400E));
    dirtMound.position.y = 0.28;
    const dirtGlow = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.35, 0.55), toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.5 }));
    dirtGlow.position.y = 0.45;
    dirtGrp.add(dirtMound, dirtGlow);

    // 3단계: 연산 비석
    const steleGrp = new THREE.Group();
    const tablet = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.45, 0.36), toonMat(0x475569));
    tablet.position.y = 0.75;
    const rune = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), toonMat(0xFACC15, { emissive: 0xFACC15, emissiveIntensity: 0.85 }));
    rune.position.set(0, 1.62, 0);
    steleGrp.add(tablet, rune);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.15, 0.07, 6, 20),
      toonMat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.65 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.05;

    // 저장된 상태 복원 (이어하기 지원 · 무기 하향 교체 시 미타격 바위는 새 타수 정상 반영)
    const saved = savedNodesState && savedNodesState[i];
    const initPhase = saved && saved.phase ? saved.phase : 'rock';
    let initHits = maxHits;
    if (initPhase === 'rock' && saved && typeof saved.hitsLeft === 'number') {
      const wasDamaged = typeof saved.damaged === 'boolean'
        ? saved.damaged
        : (typeof saved.maxHits === 'number' ? saved.hitsLeft < saved.maxHits : false);
      initHits = wasDamaged ? Math.max(1, Math.min(maxHits, saved.hitsLeft)) : maxHits;
    } else if (initPhase === 'dirt') {
      initHits = 1;
    }

    rockGrp.visible = initPhase === 'rock';
    dirtGrp.visible = initPhase === 'dirt';
    steleGrp.visible = initPhase === 'stele';
    ring.visible = initPhase !== 'done';

    nodeGrp.add(rockGrp, dirtGrp, steleGrp, ring);
    grp.add(nodeGrp);

    const nodeObj = {
      index: i,
      x: pt.x,
      y: pt.y,
      z: pt.z,
      isElevated: !!pt.hasBlock,
      phase: initPhase,
      hitsLeft: initHits,
      maxHits: maxHits,
      group: nodeGrp,
      rockGrp,
      dirtGrp,
      steleGrp,
      ring,
      rune,
      wobbleT: 0
    };
    nodeGrp.traverse((ch) => { ch.userData.mineNodeIndex = i; });
    nodes.push(nodeObj);

    animated.push((t, dt) => {
      if (nodeObj.phase === 'done') return;
      ring.scale.setScalar(1 + Math.sin(t * 3.5 + i) * 0.07);
      if (nodeObj.phase === 'stele') {
        rune.rotation.y = t * 2.5;
        rune.position.y = 1.62 + Math.sin(t * 4) * 0.1;
      }
      if (nodeObj.wobbleT > 0) {
        nodeObj.wobbleT = Math.max(0, nodeObj.wobbleT - dt * 6);
        const s = 1 + Math.sin(nodeObj.wobbleT * Math.PI * 2) * 0.16;
        nodeGrp.scale.set(s, 1 / Math.sqrt(s), s);
      } else {
        nodeGrp.scale.set(1, 1, 1);
      }
    });
  }

  // 정상 보물 상자 (15문제 올클리어 시 등장!)
  const chestGrp = new THREE.Group();
  chestGrp.position.set(0, 0, -13.2);
  const chestBase = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.95, 1.1), toonMat(0xB45309));
  chestBase.position.y = 0.48;
  const chestLid = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.44, 1.16), toonMat(0xF59E0B, { emissive: 0xD97706, emissiveIntensity: 0.32 }));
  chestLid.position.y = 1.14;
  const chestLock = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.36, 0.15), toonMat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.85 }));
  chestLock.position.set(0, 0.92, 0.6);
  const chestLabel = createLabelSprite('🎁 보상 상자 열기!', { bg: 'rgba(217, 119, 6, 0.95)', border: '#FEF08A' });
  chestLabel.position.set(0, 2.5, 0);
  chestGrp.add(chestBase, chestLid, chestLock, chestLabel);

  const hasSummitChest = !isDesert;
  const allDoneInitially = nodes.every((n) => n.phase === 'done');
  chestGrp.visible = hasSummitChest && allDoneInitially;
  chestGrp.traverse((ch) => { ch.userData.isSummitChest = true; });
  grp.add(chestGrp);

  animated.push((t) => {
    if (chestGrp.visible) {
      chestGrp.position.y = Math.abs(Math.sin(t * 3.5)) * 0.25;
      chestGrp.rotation.y = Math.sin(t * 2) * 0.15;
    }
  });

  return { group: grp, theme, hasSummitChest, nodes, platforms, colliders, animated, chestGrp, bounds: 15.4 };
}

/* ===================== 2-B. ⚽ 포켓몬 배틀 축구장 스타디움 ===================== */
function buildVoxelKey3D(colorHex, ringHex) {
  const g = new THREE.Group();
  const keyMat = toonMat(colorHex, { emissive: colorHex, emissiveIntensity: 0.25 });
  const head = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.1, 8, 16), keyMat);
  head.position.y = 1.15;
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 0.14), keyMat);
  shaft.position.y = 0.56;
  const tooth1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.11, 0.12), keyMat);
  tooth1.position.set(0.16, 0.44, 0);
  const tooth2 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.11, 0.12), keyMat);
  tooth2.position.set(0.14, 0.26, 0);
  const aura = new THREE.Mesh(
    new THREE.TorusGeometry(0.76, 0.07, 8, 22),
    toonMat(ringHex, { emissive: ringHex, emissiveIntensity: 0.35 })
  );
  aura.rotation.x = Math.PI / 2;
  aura.position.y = 0.07;
  g.add(head, shaft, tooth1, tooth2, aura);
  return { group: g, aura };
}

function buildStadiumGroup(cycleState) {
  const grp = new THREE.Group();
  const animated = [];
  const colliders = [];
  const platforms = [];

  // 1) 스타디움 외곽 스탠드 베이스 + 초록 잔디 스트라이프 구장 (22x24)
  const outerBase = new THREE.Mesh(new THREE.BoxGeometry(27, 0.6, 29), toonMat(0x334155));
  outerBase.position.y = -0.32;
  grp.add(outerBase);

  const stripeCount = 8;
  const stripeDepth = 24 / stripeCount;
  for (let i = 0; i < stripeCount; i++) {
    const col = i % 2 === 0 ? 0x16A34A : 0x22C55E;
    const strip = new THREE.Mesh(new THREE.BoxGeometry(22, 0.2, stripeDepth), toonMat(col));
    strip.position.set(0, -0.09, -12 + stripeDepth * (i + 0.5));
    grp.add(strip);
  }

  // 2) 하얀 경기장 라인 · 센터서클 · 페널티 박스
  const lineMat = toonMat(0xF8FAFC);
  const mkLine = (w, d, x, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d), lineMat);
    m.position.set(x, 0.025, z);
    grp.add(m);
  };
  mkLine(20.4, 0.18, 0, -10.8); // 북쪽 골라인
  mkLine(20.4, 0.18, 0, 10.8);  // 남쪽 골라인
  mkLine(0.18, 21.8, -10.1, 0); // 서쪽 터치라인
  mkLine(0.18, 21.8, 10.1, 0);  // 동쪽 터치라인
  mkLine(20.2, 0.18, 0, 0);     // 하프라인
  // 페널티 박스
  mkLine(9.6, 0.16, 0, -7.2);
  mkLine(0.16, 3.6, -4.8, -9.0);
  mkLine(0.16, 3.6, 4.8, -9.0);
  mkLine(9.6, 0.16, 0, 7.2);
  mkLine(0.16, 3.6, -4.8, 9.0);
  mkLine(0.16, 3.6, 4.8, 9.0);

  const centerRing = new THREE.Mesh(new THREE.TorusGeometry(2.75, 0.09, 8, 36), lineMat);
  centerRing.rotation.x = Math.PI / 2;
  centerRing.position.y = 0.03;
  grp.add(centerRing);

  // 3) 양쪽 골대 (북쪽/남쪽)
  [-11.3, 11.3].forEach((gz) => {
    const goal = new THREE.Group();
    goal.position.set(0, 0, gz);
    const postMat = toonMat(0xF8FAFC);
    const postL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.7, 0.24), postMat);
    postL.position.set(-2.9, 1.35, 0);
    const postR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.7, 0.24), postMat);
    postR.position.set(2.9, 1.35, 0);
    const cross = new THREE.Mesh(new THREE.BoxGeometry(6.05, 0.24, 0.24), postMat);
    cross.position.set(0, 2.65, 0);
    const backZ = gz < 0 ? -0.95 : 0.95;
    const net = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 2.5, 0.14),
      new THREE.MeshBasicMaterial({ color: 0xE2E8F0, transparent: true, opacity: 0.38 })
    );
    net.position.set(0, 1.32, backZ);
    goal.add(postL, postR, cross, net);
    grp.add(goal);
    colliders.push({
      minX: -3.1,
      maxX: 3.1,
      minZ: Math.min(gz, gz + backZ) - 0.3,
      maxZ: Math.max(gz, gz + backZ) + 0.3,
      topY: 2.8
    });
  });

  // 4) 관중석 기둥 & 스타디움 조명탑 4개
  [[-11.4, -11.4], [11.4, -11.4], [-11.4, 11.4], [11.4, 11.4]].forEach(([lx, lz]) => {
    const tower = new THREE.Group();
    tower.position.set(lx, 0, lz);
    const pole = new THREE.Mesh(new THREE.BoxGeometry(0.65, 6.2, 0.65), toonMat(0x475569));
    pole.position.y = 3.1;
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.85, 0.65), toonMat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.65 }));
    lamp.position.y = 6.35;
    lamp.lookAt(0, 0, 0);
    tower.add(pole, lamp);
    grp.add(tower);
  });

  // 관중석 컬러 블록 벽면 (동/서)
  [-12.2, 12.2].forEach((sx) => {
    const stand = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.0, 22), toonMat(0x1E3A8A));
    stand.position.set(sx, 1.0, 0);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.35, 22.4), toonMat(0x38BDF8));
    roof.position.set(sx, 2.15, 0);
    grp.add(stand, roof);
  });

  // 5) 중앙 센터서클 포켓몬볼 (x: 0, z: 0)
  const ballGrp = new THREE.Group();
  ballGrp.position.set(0, 0, 0);
  const ballBody = new THREE.Group();
  ballBody.position.y = 1.05;
  const bTop = new THREE.Mesh(new THREE.SphereGeometry(0.86, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), toonMat(0xEF4444));
  const bBot = new THREE.Mesh(new THREE.SphereGeometry(0.86, 20, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), toonMat(0xFFFFFF));
  const bBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.18, 22), toonMat(0x0F172A));
  const bBtnMat = toonMat(0xF8FAFC, { emissive: 0x38BDF8, emissiveIntensity: 0.5 });
  const bBtn = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 14), bBtnMat);
  bBtn.position.set(0, 0, 0.8);
  ballBody.add(bTop, bBot, bBelt, bBtn);

  const ballRingMat = toonMat(0x64748B, { emissive: 0x475569, emissiveIntensity: 0.3 });
  const ballRing = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.12, 10, 28), ballRingMat);
  ballRing.rotation.x = Math.PI / 2;
  ballRing.position.y = 0.08;

  let ballLabel = createLabelSprite('🔒 열쇠 3개를 모아라!', { bg: 'rgba(51, 65, 85, 0.92)', border: '#94A3B8', fg: '#F1F5F9', w: 4.1 });
  ballLabel.position.set(0, 2.85, 0);
  ballGrp.add(ballBody, ballRing, ballLabel);
  ballGrp.traverse((ch) => {
    if (ch.isMesh) ch.userData.pokeTarget = { kind: 'pokeball' };
  });
  grp.add(ballGrp);

  // 6) 메인 열쇠 3개 (배틀 자격 획득용)
  const mainKeyPos = [
    { x: -5.5, z: 4.5 },
    { x: 5.5, z: 4.5 },
    { x: 0, z: -6.2 }
  ];
  const mainKeys = mainKeyPos.map((pos, idx) => {
    const built = buildVoxelKey3D(0xFACC15, 0xF59E0B);
    built.group.position.set(pos.x, 0, pos.z);
    const lbl = createLabelSprite('🔑 영단어 열쇠', { bg: 'rgba(146, 64, 14, 0.92)', border: '#FDE047', fg: '#FEF9C3', w: 3.1 });
    lbl.position.set(0, 2.15, 0);
    built.group.add(lbl);
    built.group.traverse((ch) => {
      if (ch.isMesh) ch.userData.pokeTarget = { kind: 'mainKey', idx };
    });
    grp.add(built.group);
    return { kind: 'mainKey', idx, x: pos.x, z: pos.z, group: built.group, aura: built.aura };
  });

  // 7) 외곽 보너스 열쇠 2개 (열쇠 3개 완성 후 5스텝 연습 + 캐쉬용)
  const outerKeyPos = [
    { x: -8.3, z: -0.6 },
    { x: 8.3, z: -0.6 }
  ];
  const outerKeys = outerKeyPos.map((pos, idx) => {
    const built = buildVoxelKey3D(0x38BDF8, 0x0EA5E9);
    built.group.position.set(pos.x, 0, pos.z);
    const lbl = createLabelSprite('💎 보너스 열쇠 (5스텝)', { bg: 'rgba(3, 105, 161, 0.92)', border: '#7DD3FC', fg: '#E0F2FE', w: 3.8 });
    lbl.position.set(0, 2.15, 0);
    built.group.add(lbl);
    built.group.traverse((ch) => {
      if (ch.isMesh) ch.userData.pokeTarget = { kind: 'outerKey', idx };
    });
    built.group.visible = false;
    grp.add(built.group);
    return { kind: 'outerKey', idx, x: pos.x, z: pos.z, group: built.group, aura: built.aura };
  });

  let ballReady = false;
  let lastLabelText = '';

  function setBallLabel(text, bg, border) {
    if (text === lastLabelText) return;
    lastLabelText = text;
    if (ballLabel) {
      ballGrp.remove(ballLabel);
      if (ballLabel.material && ballLabel.material.map) ballLabel.material.map.dispose();
      if (ballLabel.material) ballLabel.material.dispose();
    }
    ballLabel = createLabelSprite(text, { bg, border, fg: '#FFFFFF', w: 4.3 });
    ballLabel.position.set(0, 2.85, 0);
    ballGrp.add(ballLabel);
  }

  function syncCycle(c) {
    const keysArr = (c && Array.isArray(c.keysCollected)) ? c.keysCollected : [false, false, false];
    const outerArr = (c && Array.isArray(c.outerKeysCollected)) ? c.outerKeysCollected : [false, false];
    const doneMain = keysArr.filter(Boolean).length;
    ballReady = doneMain >= 3;
    const bp = (c && c.battleProgress) || {};

    mainKeys.forEach((k, i) => {
      k.group.visible = !ballReady && !keysArr[i];
    });
    outerKeys.forEach((k, i) => {
      k.group.visible = ballReady && !outerArr[i];
    });

    if (!ballReady) {
      ballRingMat.color.setHex(0x64748B);
      ballRingMat.emissive.setHex(0x334155);
      bBtnMat.emissive.setHex(0x64748B);
      setBallLabel('🔒 열쇠 ' + doneMain + '/3 모으기', 'rgba(51, 65, 85, 0.92)', '#94A3B8');
    } else if (c && c.battleCleared) {
      ballRingMat.color.setHex(0xFACC15);
      ballRingMat.emissive.setHex(0xD97706);
      bBtnMat.emissive.setHex(0xFACC15);
      setBallLabel('🏆 배틀 클리어! (다시 도전)', 'rgba(180, 83, 9, 0.94)', '#FDE047');
    } else if (bp.step4Done) {
      ballRingMat.color.setHex(0x38BDF8);
      ballRingMat.emissive.setHex(0x0284C7);
      bBtnMat.emissive.setHex(0x38BDF8);
      setBallLabel('⚡ 포켓몬 배틀 이어하기!', 'rgba(3, 105, 161, 0.94)', '#7DD3FC');
    } else {
      ballRingMat.color.setHex(0x22C55E);
      ballRingMat.emissive.setHex(0x16A34A);
      bBtnMat.emissive.setHex(0x22C55E);
      setBallLabel('🔴 포켓몬볼 배틀 도전!', 'rgba(185, 28, 28, 0.94)', '#FCA5A5');
    }
  }

  animated.push((t) => {
    mainKeys.forEach((k, i) => {
      if (!k.group.visible) return;
      k.group.children[0].rotation.y = t * 2.2 + i;
      k.group.children[1].rotation.y = t * 2.2 + i;
      k.group.position.y = Math.sin(t * 3.1 + i * 1.3) * 0.14;
      k.aura.scale.setScalar(1 + Math.sin(t * 4 + i) * 0.08);
    });
    outerKeys.forEach((k, i) => {
      if (!k.group.visible) return;
      k.group.children[0].rotation.y = -t * 2.2 + i;
      k.group.children[1].rotation.y = -t * 2.2 + i;
      k.group.position.y = Math.sin(t * 3.2 + i) * 0.14;
      k.aura.scale.setScalar(1 + Math.sin(t * 4 + i) * 0.08);
    });
    ballBody.rotation.y = t * (ballReady ? 1.8 : 0.45);
    ballBody.position.y = 1.05 + (ballReady ? Math.abs(Math.sin(t * 3.4)) * 0.28 : Math.sin(t * 1.5) * 0.05);
    ballRing.scale.setScalar(1 + Math.sin(t * (ballReady ? 4.8 : 2.0)) * (ballReady ? 0.09 : 0.02));
  });

  syncCycle(cycleState);

  return {
    group: grp,
    mainKeys,
    outerKeys,
    ballPos: { x: 0, z: 0 },
    isBallReady: () => ballReady,
    syncCycle,
    platforms,
    colliders,
    animated,
    bounds: 10.6
  };
}

/* ===================== 3. 메인 3D 월드 엔진 ===================== */
class WorldEngine3D {
  constructor(container, callbacks) {
    this.container = container;
    this.cb = callbacks || {};
    this.mode = 'hub';
    this.camClose = false;
    this.paused = false;

    const w = Math.max(300, container.clientWidth || window.innerWidth);
    const h = Math.max(300, container.clientHeight || window.innerHeight);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x7DD3FC);
    this.scene.fog = new THREE.Fog(0xBAE6FD, 30, 72);

    this.camera = new THREE.PerspectiveCamera(48, w / h, 0.1, 130);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.setSize(w, h);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(this.renderer.domElement);

    const hemi = new THREE.HemisphereLight(0xFFFFFF, 0xA7F3D0, 0.85);
    const sun = new THREE.DirectionalLight(0xFFFBEB, 1.35);
    sun.position.set(14, 24, 16);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 64;
    const d = 22;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    this.scene.add(hemi, sun);

    this.playerPivot = new THREE.Group();
    this.scene.add(this.playerPivot);

    WorldApp.state.sync3DUnequipRuntime();
    this.heroRig = new CuteChibiHeroRig(WorldApp.state.get().equipped);
    this.heroRig.root.scale.setScalar(0.88);
    this.playerPivot.add(this.heroRig.root);

    const pShadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.55, 20),
      new THREE.MeshBasicMaterial({ color: 0x0F172A, transparent: true, opacity: 0.25 })
    );
    pShadow.rotation.x = -Math.PI / 2;
    pShadow.position.y = 0.03;
    this.playerShadow = pShadow;
    this.scene.add(pShadow);

    this.guideArrow = new THREE.Group();
    const arrowCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.28, 0.65, 4),
      toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.85 })
    );
    arrowCone.rotation.x = Math.PI / 2;
    arrowCone.position.set(0, 0.28, 1.35);
    this.guideArrow.add(arrowCone);
    this.guideArrow.visible = false;
    this.scene.add(this.guideArrow);

    this.particles = [];
    this.particleGeo = new THREE.BoxGeometry(0.18, 0.18, 0.18);
    this.particleMats = {};
    this.particleGroup = new THREE.Group();
    this.scene.add(this.particleGroup);

    this.hubData = buildHubGroup();
    this.scene.add(this.hubData.group);
    this.dungeonData = null;

    this.input = { x: 0, z: 0 };
    this.dragInput = { x: 0, z: 0 };
    this.keys = {};
    this.velY = 0;
    this.grounded = true;
    this.walkPhase = 0;

    this.raycaster = new THREE.Raycaster();
    this.pointerDownInfo = null;

    this.arcade = new ArcadeManager({
      scene: this.scene,
      playerPivot: this.playerPivot,
      heroRig: this.heroRig,
      spawnBurst: (x, y, z, col, cnt) => this.spawnBurst(x, y, z, col, cnt),
      resetPlayerPos: (x, y, z) => {
        this.resetPlayerPos(x, y, z);
        this._snapCamera();
      },
      showGuideArrow: (flag) => { this.guideArrow.visible = !!flag; },
      pointArrowTo: (tx, tz) => {
        const px = this.playerPivot.position.x;
        const pz = this.playerPivot.position.z;
        this.guideArrow.position.set(px, this.playerPivot.position.y + 0.05, pz);
        this.guideArrow.rotation.y = Math.atan2(tx - px, tz - pz);
      },
      jump: () => this.jump(),
      isGrounded: () => this.grounded,
      getVelY: () => this.velY,
      setVelY: (v) => {
        this.velY = v;
        if (v > 0.5) this.grounded = false;
      },
      onHudUpdate: (info) => { if (this.cb.onArcadeHud) this.cb.onArcadeHud(info); },
      onGuideUpdate: (info) => { if (this.cb.onContextChange) this.cb.onContextChange(info); },
      onToast: (msg) => { if (this.cb.onToast) this.cb.onToast(msg); },
      onFinish: (result) => { if (this.cb.onArcadeFinish) this.cb.onArcadeFinish(result); }
    });

    this.resetPlayerPos(0, 0, 7.2);
    this._snapCamera();
    this._bindEvents();
    this.clock = new THREE.Clock();
    this._rafId = null;
    this.suspended = false;
    this._tick();
  }

  _snapCamera() {
    const camDistZ = this.camClose ? 6.8 : 10.6;
    const camDistY = this.camClose ? 5.8 : 9.2;
    this.camera.position.set(
      this.playerPivot.position.x,
      this.playerPivot.position.y + camDistY,
      this.playerPivot.position.z + camDistZ
    );
    this.camera.lookAt(
      this.playerPivot.position.x,
      this.playerPivot.position.y + 0.9,
      this.playerPivot.position.z - 0.8
    );
  }

  renderOnce() {
    this.renderer.render(this.scene, this.camera);
  }

  isPaused() {
    return this.paused;
  }

  _bindEvents() {
    window.addEventListener('resize', () => {
      const w = Math.max(240, this.container.clientWidth || window.innerWidth);
      const h = Math.max(240, this.container.clientHeight || window.innerHeight);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
      if (this.paused) this.renderOnce();
    });

    window.addEventListener('keydown', (e) => {
      if (this.paused) return;
      this.keys[e.code] = true;
      if (e.code === 'Space') this.jump();
    });
    window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });

    const el = this.renderer.domElement;
    el.style.touchAction = 'none';
    const clearDrag = (pointerId) => {
      this.dragInput.x = 0;
      this.dragInput.z = 0;
      if (pointerId != null && el.releasePointerCapture) {
        try { el.releasePointerCapture(pointerId); } catch (_) {}
      }
    };
    el.addEventListener('pointerdown', (e) => {
      if (this.cb.onCanvasPointerDown) this.cb.onCanvasPointerDown();
      if (this.paused) return;
      if (this.pointerDownInfo === null) {
        this.pointerDownInfo = { id: e.pointerId, x: e.clientX, y: e.clientY, dragging: false };
        if (el.setPointerCapture) {
          try { el.setPointerCapture(e.pointerId); } catch (_) {}
        }
      }
    });
    el.addEventListener('pointermove', (e) => {
      const down = this.pointerDownInfo;
      if (!down || e.pointerId !== down.id) return;
      if (this.paused) {
        this.pointerDownInfo = null;
        clearDrag(e.pointerId);
        return;
      }
      const dx = e.clientX - down.x;
      const dy = e.clientY - down.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 14) down.dragging = true;
      if (down.dragging) {
        const maxDrag = 52;
        const clamped = Math.min(dist, maxDrag);
        const ang = Math.atan2(dy, dx);
        this.dragInput.x = (Math.cos(ang) * clamped) / maxDrag;
        this.dragInput.z = (Math.sin(ang) * clamped) / maxDrag;
      }
    });
    el.addEventListener('pointerup', (e) => {
      if (!this.pointerDownInfo || e.pointerId !== this.pointerDownInfo.id) return;
      const down = this.pointerDownInfo;
      this.pointerDownInfo = null;
      clearDrag(e.pointerId);
      if (this.paused) return;
      const dist = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      if (down.dragging || dist > 18) return;
      this._handleCanvasTap(e.clientX, e.clientY);
    });
    el.addEventListener('pointercancel', (e) => {
      if (this.pointerDownInfo && e.pointerId === this.pointerDownInfo.id) {
        this.pointerDownInfo = null;
        clearDrag(e.pointerId);
      }
    });
  }

  _handleCanvasTap(clientX, clientY) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    this.raycaster.setFromCamera(ndc, this.camera);

    if (this.mode === 'arcade') {
      if (this.arcade) this.arcade.triggerTap();
      return;
    }
    if ((this.mode === 'mountain' || this.mode === 'desert') && this.dungeonData) {
      const hits = this.raycaster.intersectObjects(this.dungeonData.group.children, true);
      for (const h of hits) {
        if (h.object.userData && h.object.userData.isSummitChest && this.dungeonData.chestGrp.visible) {
          this.interactNearest();
          return;
        }
        const nIdx = h.object.userData && h.object.userData.mineNodeIndex;
        if (typeof nIdx === 'number') {
          const node = this.dungeonData.nodes[nIdx];
          if (node && node.phase !== 'done') {
            const d = Math.hypot(node.x - this.playerPivot.position.x, node.z - this.playerPivot.position.z);
            const py = this.playerPivot.position.y;
            if (node.isElevated && py < node.y - 0.45) {
              if (this.cb.onToast) this.cb.onToast('⬆️ 점프해서 블록 위로 올라가서 부숴 봐!');
              return;
            }
            if (d <= 3.7 && Math.abs(node.y - py) <= 0.75) {
              this.hitMineNode(node);
            } else if (this.cb.onToast) {
              this.cb.onToast('🏃 바위 가까이 다가가서 톡톡 눌러 봐!');
            }
            return;
          }
        }
      }
      const near = this._findNearestMineNode(3.2);
      if (near) this.hitMineNode(near);
    } else if (this.mode === 'pokemon' && this.stadiumData) {
      const hits = this.raycaster.intersectObjects(this.stadiumData.group.children, true);
      for (const h of hits) {
        const pt = h.object.userData && h.object.userData.pokeTarget;
        if (pt) {
          let tx = 0, tz = 0, vis = true;
          if (pt.kind === 'mainKey') {
            const k = this.stadiumData.mainKeys[pt.idx];
            if (!k || !k.group.visible) vis = false;
            else { tx = k.x; tz = k.z; }
          } else if (pt.kind === 'outerKey') {
            const k = this.stadiumData.outerKeys[pt.idx];
            if (!k || !k.group.visible) vis = false;
            else { tx = k.x; tz = k.z; }
          }
          if (vis) {
            const d = Math.hypot(tx - this.playerPivot.position.x, tz - this.playerPivot.position.z);
            if (d <= 3.9) {
              if (this.cb.onPokemonInteract) this.cb.onPokemonInteract(pt);
            } else if (this.cb.onToast) {
              this.cb.onToast('🏃 가까이 다가가서 터치해 봐!');
            }
            return;
          }
        }
      }
      const near = this._findNearestPokemonTarget(3.3);
      if (near && this.cb.onPokemonInteract) this.cb.onPokemonInteract(near);
    } else if (this.mode === 'hub') {
      const near = this._findNearestHubTarget();
      if (near) this.interactNearest();
    }
  }

  setMoveVector(nx, nz) {
    if (this.paused) {
      this.input.x = 0;
      this.input.z = 0;
      return;
    }
    this.input.x = nx;
    this.input.z = nz;
  }

  setCamClose(flag) {
    this.camClose = !!flag;
    if (this.paused) {
      this._snapCamera();
      this.renderOnce();
    }
  }

  setPaused(flag) {
    this.paused = !!flag;
    if (flag) {
      this.input.x = 0;
      this.input.z = 0;
      this.dragInput.x = 0;
      this.dragInput.z = 0;
      this.keys = {};
      this.pointerDownInfo = null;
    }
  }

  setSuspended(flag) {
    const next = !!flag;
    if (next === this.suspended) return;
    this.suspended = next;
    if (next) {
      this.setPaused(true);
      if (this._rafId != null) {
        cancelAnimationFrame(this._rafId);
        this._rafId = null;
      }
    } else {
      this.clock.getDelta();
      this._tick();
    }
  }

  refreshMyHomeLockState() {
    if (this.hubData && typeof this.hubData.setMyHomeUnlocked === 'function') {
      const unlocked = !!(WorldApp.state && WorldApp.state.isMyHomeUnlocked && WorldApp.state.isMyHomeUnlocked());
      this.hubData.setMyHomeUnlocked(unlocked);
      if (this.paused && !this.suspended) this.renderOnce();
    }
  }

  refreshArcadeLockState() {
    if (this.hubData && typeof this.hubData.setArcadeUnlocked === 'function') {
      const unlocked = !!(WorldApp.state && WorldApp.state.isArcadeUnlocked && WorldApp.state.isArcadeUnlocked());
      this.hubData.setArcadeUnlocked(unlocked);
      if (this.paused && !this.suspended) this.renderOnce();
    }
  }

  refreshPokemonLockState() {
    if (this.hubData && typeof this.hubData.setPokemonUnlocked === 'function') {
      const unlocked = !!(WorldApp.state && WorldApp.state.isPokemonUnlocked && WorldApp.state.isPokemonUnlocked());
      this.hubData.setPokemonUnlocked(unlocked);
      if (this.paused && !this.suspended) this.renderOnce();
    }
  }

  isInArcade() {
    return this.mode === 'arcade' && !!(this.arcade && this.arcade.isActive());
  }

  refreshHero(equipped, changedSlot) {
    WorldApp.state.sync3DUnequipRuntime();
    if (this.heroRig) {
      this.heroRig.applyEquipped(equipped, changedSlot || null);
    }
    if (this.paused) this.renderOnce();
  }

  /* 무기 교체 시 던전 내 바위들의 남은 타격수 실시간 반영 */
  updateWeaponMiningPower(newMaxHits) {
    if (!this.dungeonData) return;
    const mh = Math.max(1, Number(newMaxHits) || 6);
    for (const node of this.dungeonData.nodes) {
      if (node.phase === 'rock') {
        const untouched = node.hitsLeft === node.maxHits;
        node.maxHits = mh;
        node.hitsLeft = untouched ? mh : Math.max(1, Math.min(node.hitsLeft, mh));
      } else {
        node.maxHits = mh;
      }
    }
    if (this.cb.onNodesChanged) this.cb.onNodesChanged(this.exportNodesState());
  }

  exportNodesState() {
    if (!this.dungeonData) return [];
    return this.dungeonData.nodes.map((n) => ({
      phase: n.phase,
      hitsLeft: n.hitsLeft,
      maxHits: n.maxHits,
      damaged: n.phase === 'rock' && n.hitsLeft < n.maxHits
    }));
  }

  resetPlayerPos(x, y, z) {
    this.playerPivot.position.set(x, y, z);
    this.playerPivot.rotation.y = Math.PI;
    this.velY = 0;
    this.grounded = true;
  }

  /* 이동 중에도 즉시 발동하는 점프 (공중 이동 완벽 유지) */
  jump() {
    if (this.paused || !this.grounded) return;
    this.velY = 10.2;
    this.grounded = false;
    this.heroRig.playAnim('jump', 0.52);
    if (window.MythRPG && window.MythRPG.audio) window.MythRPG.audio.playJump();
  }

  _disposeDungeonData() {
    if (!this.dungeonData) return;
    this.scene.remove(this.dungeonData.group);
    disposeObject3D(this.dungeonData.group);
    this.dungeonData = null;
  }

  _disposeStadiumData() {
    if (!this.stadiumData) return;
    this.scene.remove(this.stadiumData.group);
    disposeObject3D(this.stadiumData.group);
    this.stadiumData = null;
  }

  enterMountainDungeon(rockCount, hitsPerRock, savedNodesState) {
    if (this.arcade) this.arcade.stop();
    this.mode = 'mountain';
    this.hubData.group.visible = false;
    this._disposeDungeonData();
    this._disposeStadiumData();
    this.dungeonData = buildDungeonGroup('mountain', rockCount || 15, hitsPerRock || 6, savedNodesState || null);
    this.scene.add(this.dungeonData.group);
    this.scene.background = new THREE.Color(0x93C5FD);
    this.guideArrow.visible = true;
    this.resetPlayerPos(0, 0, 12.6);
    this._snapCamera();
    if (this.paused) this.renderOnce();
  }

  enterDesertDungeon(rockCount, hitsPerRock) {
    if (this.arcade) this.arcade.stop();
    this.mode = 'desert';
    this.hubData.group.visible = false;
    this._disposeDungeonData();
    this._disposeStadiumData();
    this.dungeonData = buildDungeonGroup('desert', rockCount || 15, hitsPerRock || 6, null);
    this.scene.add(this.dungeonData.group);
    this.scene.background = new THREE.Color(0xFDE68A);
    this.guideArrow.visible = true;
    this.resetPlayerPos(0, 0, 12.6);
    this._snapCamera();
    if (this.paused) this.renderOnce();
  }

  enterPokemonStadium(cycleState) {
    if (this.arcade) this.arcade.stop();
    this.mode = 'pokemon';
    this.hubData.group.visible = false;
    this._disposeDungeonData();
    this._disposeStadiumData();
    this.stadiumData = buildStadiumGroup(cycleState || null);
    this.scene.add(this.stadiumData.group);
    this.scene.background = new THREE.Color(0x60A5FA);
    this.guideArrow.visible = true;
    this.resetPlayerPos(0, 0, 8.6);
    this._snapCamera();
    if (this.paused) this.renderOnce();
  }

  syncPokemonStadium(cycleState) {
    if (this.stadiumData && this.stadiumData.syncCycle) {
      this.stadiumData.syncCycle(cycleState || null);
    }
  }

  isInPokemonStadium() {
    return this.mode === 'pokemon';
  }

  enterArcadeGame(gameId) {
    this.hubData.group.visible = false;
    this._disposeDungeonData();
    this._disposeStadiumData();
    this.mode = 'arcade';
    if (this.arcade) this.arcade.start(gameId);
    this.setPaused(false);
    this._snapCamera();
  }

  returnToHub() {
    if (this.arcade) this.arcade.stop();
    this.mode = 'hub';
    this._disposeDungeonData();
    this._disposeStadiumData();
    this.hubData.group.visible = true;
    this.scene.background = new THREE.Color(0x7DD3FC);
    this.guideArrow.visible = false;
    this.resetPlayerPos(0, 0, 6.8);
    this._snapCamera();
    if (this.paused) this.renderOnce();
  }

  _getParticleMat(colorHex) {
    if (!this.particleMats[colorHex]) {
      this.particleMats[colorHex] = toonMat(colorHex, { emissive: colorHex, emissiveIntensity: 0.3 });
    }
    return this.particleMats[colorHex];
  }

  spawnBurst(x, y, z, colorHex, count = 12) {
    const m = this._getParticleMat(colorHex);
    for (let i = 0; i < count; i++) {
      const p = new THREE.Mesh(this.particleGeo, m);
      p.position.set(x, y, z);
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.8 + Math.random() * 3.2;
      p.userData = {
        vx: Math.cos(ang) * spd,
        vy: 3.2 + Math.random() * 3.4,
        vz: Math.sin(ang) * spd,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.25
      };
      this.particleGroup.add(p);
      this.particles.push(p);
    }
  }

  hitMineNode(node) {
    if (!node || node.phase === 'done') return;

    const dx = node.x - this.playerPivot.position.x;
    const dz = node.z - this.playerPivot.position.z;
    this.playerPivot.rotation.y = Math.atan2(dx, dz);

    if (node.phase === 'rock') {
      this.heroRig.playAnim('attack', 0.32);
      node.wobbleT = 1.0;
      node.hitsLeft -= 1;
      this.spawnBurst(node.x, node.y + 0.9, node.z, 0x38BDF8, 10);
      this.spawnBurst(node.x, node.y + 0.7, node.z, 0x94A3B8, 8);
      if (window.MythRPG && window.MythRPG.audio) {
        const st = WorldApp.state.get();
        const isBare = !!st.unequipped.weapon || !st.equipped.weaponId;
        const w = !isBare && window.MythRPG.data ? window.MythRPG.data.getItem(st.equipped.weaponId) : null;
        window.MythRPG.audio.playAttack((w && w.effect) || 'slash');
      }
      if (node.hitsLeft <= 0) {
        node.phase = 'dirt';
        node.hitsLeft = 1;
        node.rockGrp.visible = false;
        node.dirtGrp.visible = true;
        this.spawnBurst(node.x, node.y + 0.8, node.z, 0xFACC15, 16);
      }
      if (this.cb.onNodesChanged) this.cb.onNodesChanged(this.exportNodesState());
    } else if (node.phase === 'dirt') {
      this.heroRig.playAnim('attack', 0.30);
      node.wobbleT = 1.0;
      node.phase = 'stele';
      node.dirtGrp.visible = false;
      node.steleGrp.visible = true;
      this.spawnBurst(node.x, node.y + 0.7, node.z, 0xB45309, 14);
      this.spawnBurst(node.x, node.y + 1.1, node.z, 0xFEF08A, 12);
      if (window.MathBank && window.MathBank.sound) window.MathBank.sound.playPop();
      if (this.cb.onNodesChanged) this.cb.onNodesChanged(this.exportNodesState());
    } else if (node.phase === 'stele') {
      if (this.cb.onOpenQuiz) this.cb.onOpenQuiz(node.index);
    }
  }

  completeMineNode(nodeIndex) {
    if (!this.dungeonData) return;
    const node = this.dungeonData.nodes[nodeIndex];
    if (!node) return;
    node.phase = 'done';
    node.rockGrp.visible = false;
    node.dirtGrp.visible = false;
    node.steleGrp.visible = false;
    node.ring.visible = false;
    this.spawnBurst(node.x, node.y + 1.0, node.z, 0xFACC15, 22);
    this.heroRig.playAnim('cheer', 0.75);

    const remain = this.dungeonData.nodes.filter((n) => n.phase !== 'done').length;
    if (remain === 0 && this.dungeonData.hasSummitChest) {
      this.dungeonData.chestGrp.visible = true;
      this.spawnBurst(0, 1.2, -13.2, 0xFACC15, 34);
    }
    if (this.cb.onNodesChanged) this.cb.onNodesChanged(this.exportNodesState());
  }

  _findNearestHubTarget() {
    const px = this.playerPivot.position.x;
    const pz = this.playerPivot.position.z;
    let best = null;
    let bestD = Infinity;
    for (const it of this.hubData.interactables) {
      const d = Math.hypot(it.x - px, it.z - pz);
      if (d <= it.radius && d < bestD) { best = it; bestD = d; }
    }
    return best;
  }

  _findNearestMineNode(maxDist = 2.95) {
    if (!this.dungeonData) return null;
    const px = this.playerPivot.position.x;
    const py = this.playerPivot.position.y;
    const pz = this.playerPivot.position.z;
    let best = null;
    let bestD = Infinity;
    for (const n of this.dungeonData.nodes) {
      if (n.phase === 'done') continue;
      if (Math.abs(n.y - py) > 0.65) continue;
      const d = Math.hypot(n.x - px, n.z - pz);
      if (d <= maxDist && d < bestD) { best = n; bestD = d; }
    }
    return best;
  }

  _findNearestPokemonTarget(maxDist = 3.15) {
    if (!this.stadiumData) return null;
    const px = this.playerPivot.position.x;
    const pz = this.playerPivot.position.z;
    let best = null;
    let bestD = Infinity;

    for (const k of this.stadiumData.mainKeys) {
      if (!k.group.visible) continue;
      const d = Math.hypot(k.x - px, k.z - pz);
      if (d <= maxDist && d < bestD) { best = { kind: 'mainKey', idx: k.idx, x: k.x, z: k.z }; bestD = d; }
    }
    for (const k of this.stadiumData.outerKeys) {
      if (!k.group.visible) continue;
      const d = Math.hypot(k.x - px, k.z - pz);
      if (d <= maxDist && d < bestD) { best = { kind: 'outerKey', idx: k.idx, x: k.x, z: k.z }; bestD = d; }
    }
    const db = Math.hypot(0 - px, 0 - pz);
    if (db <= 3.3 && db < bestD) {
      best = { kind: 'pokeball', x: 0, z: 0 };
      bestD = db;
    }
    return best;
  }

  interactNearest() {
    if (this.mode === 'arcade') {
      if (this.arcade) this.arcade.triggerAction();
      return;
    }
    if (this.mode === 'pokemon' && this.stadiumData) {
      const near = this._findNearestPokemonTarget(3.4);
      if (near && this.cb.onPokemonInteract) this.cb.onPokemonInteract(near);
      return;
    }
    if (this.mode === 'hub') {
      const target = this._findNearestHubTarget();
      if (!target) return;
      if (target.type === 'shop' && this.cb.onOpenShop) this.cb.onOpenShop();
      else if (target.type === 'board' && this.cb.onOpenBoard) this.cb.onOpenBoard();
      else if (target.type === 'mountain' && this.cb.onEnterMountain) this.cb.onEnterMountain();
      else if (target.type === 'desert' && this.cb.onEnterDesert) this.cb.onEnterDesert();
      else if (target.type === 'pokemon') {
        if (WorldApp.state && WorldApp.state.isPokemonUnlocked && WorldApp.state.isPokemonUnlocked()) {
          if (this.cb.onEnterPokemon) this.cb.onEnterPokemon();
        } else if (this.cb.onToast) {
          this.cb.onToast('🔒 부모님 설정에서 포켓몬 던전 잠금을 해제하면 들어갈 수 있어요!');
        }
      }
      else if (target.type === 'myhome') {
        if (WorldApp.state && WorldApp.state.isMyHomeUnlocked && WorldApp.state.isMyHomeUnlocked()) {
          if (this.cb.onEnterMyHome) this.cb.onEnterMyHome();
        } else if (this.cb.onToast) {
          this.cb.onToast('🔒 부모님 설정에서 마이홈 잠금을 해제하면 들어갈 수 있어요!');
        }
      } else if (target.type === 'arcade') {
        if (WorldApp.state && WorldApp.state.isArcadeUnlocked && WorldApp.state.isArcadeUnlocked()) {
          if (this.cb.onOpenArcade) this.cb.onOpenArcade();
        } else if (this.cb.onToast) {
          this.cb.onToast('🔒 부모님 설정에서 신전 게임장 잠금을 해제하면 들어갈 수 있어요!');
        }
      }
      else if (target.type === 'locked' && this.cb.onToast) this.cb.onToast('🔒 아직 준비 중이야! 산·사막 던전으로 가자!');
    } else if ((this.mode === 'mountain' || this.mode === 'desert') && this.dungeonData) {
      if (this.dungeonData.hasSummitChest && this.dungeonData.chestGrp.visible) {
        const dc = Math.hypot(0 - this.playerPivot.position.x, -13.2 - this.playerPivot.position.z);
        if (dc <= 3.4 && this.cb.onOpenSummitChest) {
          this.cb.onOpenSummitChest();
          return;
        }
      }
      const near = this._findNearestMineNode(3.2);
      if (near) this.hitMineNode(near);
    }
  }

  _updateProximityUI() {
    if (!this.cb.onContextChange) return;

    if (this.mode === 'hub') {
      const myHomeOpen = !!(WorldApp.state && WorldApp.state.isMyHomeUnlocked && WorldApp.state.isMyHomeUnlocked());
      const arcadeOpen = !!(WorldApp.state && WorldApp.state.isArcadeUnlocked && WorldApp.state.isArcadeUnlocked());
      const pokemonOpen = !!(WorldApp.state && WorldApp.state.isPokemonUnlocked && WorldApp.state.isPokemonUnlocked());
      const near = this._findNearestHubTarget();
      if (near) {
        let ico = near.actionIco;
        let label = near.actionLabel;
        let guide = near.guide;
        if (near.type === 'mountain') {
          const saved = WorldApp.state.getActiveDungeon();
          if (saved && saved.grade === WorldApp.state.getGrade()) {
            const solvedCnt = Object.keys(saved.solvedMap || {}).length;
            label = '산 던전 이어하기 (' + solvedCnt + '/' + saved.questions.length + ')';
            guide = '⛰️ 하던 산 던전(' + solvedCnt + '/' + saved.questions.length + ')을 이어서 풀 수 있어!';
          }
        } else if (near.type === 'myhome' && !myHomeOpen) {
          ico = '🔒';
          label = '마이홈 잠겨 있어요';
          guide = '🔒 부모님 설정에서 마이홈 잠금을 해제하면 들어갈 수 있어요!';
        } else if (near.type === 'arcade' && !arcadeOpen) {
          ico = '🔒';
          label = '신전 게임장 잠겨 있어요';
          guide = '🔒 부모님 설정에서 신전 게임장 잠금을 해제하면 들어갈 수 있어요!';
        } else if (near.type === 'pokemon' && !pokemonOpen) {
          ico = '🔒';
          label = '포켓몬 던전 잠겨 있어요';
          guide = '🔒 부모님 설정에서 포켓몬 던전 잠금을 해제하면 들어갈 수 있어요!';
        }
        this.cb.onContextChange({ visible: true, ico: ico, label: label, guide: guide });
      } else {
        const spots = ['⛰️ 산 던전', '🏜️ 사막 던전'];
        if (pokemonOpen) spots.push('⚽ 포켓몬 배틀');
        if (arcadeOpen) spots.push('🎮 게임장');
        if (myHomeOpen) spots.push('🏠 마이홈');
        spots.push('🛍️ 꾸미기 가게');
        this.cb.onContextChange({
          visible: false,
          guide: spots.join(' · ') + '로 가 보자!'
        });
      }
      return;
    }

    if (this.mode === 'pokemon' && this.stadiumData) {
      const near = this._findNearestPokemonTarget(3.3);
      const ready = this.stadiumData.isBallReady();
      if (near) {
        if (near.kind === 'mainKey') {
          this.cb.onContextChange({
            visible: true,
            ico: '🔑',
            label: '영단어 열쇠 줍기!',
            guide: '🔑 영단어 열쇠를 눌러 문제를 풀고 열쇠와 캐쉬를 얻자!'
          });
        } else if (near.kind === 'outerKey') {
          this.cb.onContextChange({
            visible: true,
            ico: '💎',
            label: '보너스 열쇠 풀기! (5스텝)',
            guide: '💎 외곽 보너스 열쇠로 5스텝 복습하고 캐쉬를 받자!'
          });
        } else if (near.kind === 'pokeball') {
          this.cb.onContextChange({
            visible: true,
            ico: ready ? '🔴' : '🔒',
            label: ready ? '포켓몬볼 3D 배틀 도전!' : '열쇠 3개가 필요해!',
            guide: ready
              ? '🔴 포켓몬볼을 터치해서 야생 포켓몬과 3D 배틀을 시작하자!'
              : '🔒 바닥의 황금 열쇠 3개를 먼저 모두 모아야 포켓몬볼이 열려!'
          });
        }
      } else {
        this.cb.onContextChange({
          visible: false,
          guide: ready
            ? '🔴 중앙 포켓몬볼에서 배틀하거나 외곽 보너스 열쇠 2개를 풀어 보자!'
            : '🔑 화살표를 따라 구장 바닥의 황금 열쇠 3개를 모아 보자!'
        });
      }
      return;
    }

    if ((this.mode === 'mountain' || this.mode === 'desert') && this.dungeonData) {
      if (this.dungeonData.hasSummitChest && this.dungeonData.chestGrp.visible) {
        const dc = Math.hypot(0 - this.playerPivot.position.x, -13.2 - this.playerPivot.position.z);
        this.cb.onContextChange({
          visible: dc <= 3.4,
          ico: '🎁',
          label: '보상 상자 열기!',
          guide: '🎉 15개 바위를 모두 깼어! 화살표를 따라 정상 보물 상자를 열자!'
        });
        return;
      }

      const near = this._findNearestMineNode(3.0);
      if (near) {
        if (near.phase === 'rock') {
          this.cb.onContextChange({
            visible: true,
            ico: '⚔️',
            label: '무기로 부수기! (' + near.hitsLeft + '타 남음)',
            guide: '⚔️ 바위를 톡톡 눌러 무기로 부숴 봐!'
          });
        } else if (near.phase === 'dirt') {
          this.cb.onContextChange({
            visible: true,
            ico: '💥',
            label: '흙 파내기!',
            guide: '💥 드러난 흙을 톡 눌러 파내자!'
          });
        } else if (near.phase === 'stele') {
          const isDesert = this.mode === 'desert';
          this.cb.onContextChange({
            visible: true,
            ico: isDesert ? '🏜️' : '📜',
            label: isDesert ? '상식 퀴즈 풀기!' : '연산 문제 풀기!',
            guide: isDesert ? '🏜️ 비석을 눌러 상식 퀴즈를 풀어 보자!' : '📜 비석을 눌러 연산 문제를 풀어 보자!'
          });
        }
      } else {
        let closest = null, bestD = Infinity;
        for (const n of this.dungeonData.nodes) {
          if (n.phase === 'done') continue;
          const d = Math.hypot(n.x - this.playerPivot.position.x, n.z - this.playerPivot.position.z);
          if (d < bestD) { closest = n; bestD = d; }
        }
        const guideMsg = (closest && closest.isElevated && bestD < 5.5)
          ? '⬆️ 블록 위 바위야! 이동하면서 점프 버튼으로 올라가 보자!'
          : '🧭 발밑 노란 화살표를 따라 바위를 찾아가자!';
        this.cb.onContextChange({ visible: false, guide: guideMsg });
      }
    }
  }

  _resolveHorizontalCollisions(activeEnv) {
    const r = 0.40;
    const py = this.playerPivot.position.y;
    let px = this.playerPivot.position.x;
    let pz = this.playerPivot.position.z;

    // 1) 건물·점프 발판 AABB 벽 충돌 (발판 높이 이상 점프하면 위로 올라설 수 있음)
    const colliders = activeEnv.colliders || [];
    for (const c of colliders) {
      if (py >= c.topY - 0.34) continue;
      const minX = c.minX - r;
      const maxX = c.maxX + r;
      const minZ = c.minZ - r;
      const maxZ = c.maxZ + r;
      if (px > minX && px < maxX && pz > minZ && pz < maxZ) {
        const dLeft = px - minX;
        const dRight = maxX - px;
        const dFront = pz - minZ;
        const dBack = maxZ - pz;
        const m = Math.min(dLeft, dRight, dFront, dBack);
        if (m === dLeft) px = minX;
        else if (m === dRight) px = maxX;
        else if (m === dFront) pz = minZ;
        else pz = maxZ;
      }
    }

    // 2) 미완료 바위/비석 코어 원형 밀어내기 (바위 안쪽 관통 방지)
    if ((this.mode === 'mountain' || this.mode === 'desert') && activeEnv.nodes) {
      const minSep = 0.98;
      for (const n of activeEnv.nodes) {
        if (n.phase === 'done') continue;
        if (Math.abs(py - n.y) > 0.85) continue;
        const dx = px - n.x;
        const dz = pz - n.z;
        const dist = Math.hypot(dx, dz);
        if (dist < minSep) {
          if (dist > 0.001) {
            px = n.x + (dx / dist) * minSep;
            pz = n.z + (dz / dist) * minSep;
          } else {
            pz = n.z + minSep;
          }
        }
      }
    }

    const lim = activeEnv.bounds;
    this.playerPivot.position.x = Math.max(-lim, Math.min(lim, px));
    this.playerPivot.position.z = Math.max(-lim, Math.min(lim, pz));
  }

  _tick() {
    if (this.suspended) {
      this._rafId = null;
      return;
    }
    this._rafId = requestAnimationFrame(() => this._tick());
    const dt = Math.min(0.05, this.clock.getDelta());
    if (this.paused) return;

    const elapsed = this.clock.elapsedTime;
    let mx = this.input.x + this.dragInput.x;
    let mz = this.input.z + this.dragInput.z;
    if (this.keys.ArrowLeft || this.keys.KeyA) mx -= 1;
    if (this.keys.ArrowRight || this.keys.KeyD) mx += 1;
    if (this.keys.ArrowUp || this.keys.KeyW) mz -= 1;
    if (this.keys.ArrowDown || this.keys.KeyS) mz += 1;

    const mag = Math.hypot(mx, mz);
    const speed = this.grounded ? 7.6 : 7.0; // 공중에서도 부드럽게 수평 이동!
    const isMoving = mag > 0.08;
    if (isMoving) {
      const nx = mx / Math.max(1, mag);
      const nz = mz / Math.max(1, mag);
      this.playerPivot.position.x += nx * speed * dt;
      this.playerPivot.position.z += nz * speed * dt;
      const targetRot = Math.atan2(nx, nz);
      let diff = targetRot - this.playerPivot.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.playerPivot.rotation.y += diff * Math.min(1, dt * 14);
      if (this.grounded) this.walkPhase += dt * 13;
    }

    const isArcade = this.mode === 'arcade' && this.arcade && this.arcade.isActive();
    const activeEnv = isArcade
      ? this.arcade.getActiveEnv()
      : (this.mode === 'pokemon' && this.stadiumData
        ? this.stadiumData
        : ((this.mode === 'mountain' || this.mode === 'desert') && this.dungeonData ? this.dungeonData : this.hubData));

    if (isArcade) {
      this.arcade.clampPlayerPosition(this.playerPivot.position, 0.45);
    } else {
      this._resolveHorizontalCollisions(activeEnv);
    }

    let groundY = activeEnv.noFloorClamp ? -99 : 0;
    const px = this.playerPivot.position.x;
    const pz = this.playerPivot.position.z;
    for (const pl of activeEnv.platforms) {
      if (px >= pl.minX - 0.16 && px <= pl.maxX + 0.16 && pz >= pl.minZ - 0.16 && pz <= pl.maxZ + 0.16) {
        if (this.playerPivot.position.y >= pl.topY - 0.38) {
          groundY = Math.max(groundY, pl.topY);
        }
      }
    }

    this.velY -= 24.5 * dt;
    this.playerPivot.position.y += this.velY * dt;
    if (this.playerPivot.position.y <= groundY) {
      this.playerPivot.position.y = groundY;
      this.velY = 0;
      this.grounded = true;
    } else {
      this.grounded = false;
    }

    this.playerShadow.visible = groundY > -50;
    this.playerShadow.position.set(px, groundY + 0.03, pz);
    const shadowS = Math.max(0.42, 1 - (this.playerPivot.position.y - groundY) * 0.24);
    this.playerShadow.scale.setScalar(shadowS);

    this.heroRig.update(dt);
    if (isMoving && this.grounded && this.heroRig.animMode === 'idle') {
      const sw = Math.sin(this.walkPhase);
      this.heroRig.legL.rotation.x = sw * 0.72;
      this.heroRig.legR.rotation.x = -sw * 0.72;
      this.heroRig.armL.rotation.x = -sw * 0.55;
      this.heroRig.armR.rotation.x = sw * 0.45 - 0.18;
      this.heroRig.bodyBounce.position.y = Math.abs(Math.cos(this.walkPhase)) * 0.09;
    }

    if (isArcade) {
      this.arcade.update(dt, elapsed);
    } else if (this.mode === 'pokemon' && this.stadiumData && this.guideArrow.visible) {
      this.guideArrow.position.set(px, this.playerPivot.position.y + 0.05, pz);
      let tx = 0, tz = 0;
      if (!this.stadiumData.isBallReady()) {
        let bestD = Infinity;
        for (const k of this.stadiumData.mainKeys) {
          if (!k.group.visible) continue;
          const d = Math.hypot(k.x - px, k.z - pz);
          if (d < bestD) { bestD = d; tx = k.x; tz = k.z; }
        }
      }
      this.guideArrow.rotation.y = Math.atan2(tx - px, tz - pz);
    } else if ((this.mode === 'mountain' || this.mode === 'desert') && this.dungeonData && this.guideArrow.visible) {
      this.guideArrow.position.set(px, this.playerPivot.position.y + 0.05, pz);
      let tx = 0, tz = -13.2;
      let hasTarget = this.dungeonData.hasSummitChest && this.dungeonData.chestGrp.visible;
      if (!hasTarget) {
        let bestD = Infinity;
        for (const n of this.dungeonData.nodes) {
          if (n.phase === 'done') continue;
          const d = Math.hypot(n.x - px, n.z - pz);
          if (d < bestD) { bestD = d; tx = n.x; tz = n.z; hasTarget = true; }
        }
      }
      if (hasTarget) {
        this.guideArrow.rotation.y = Math.atan2(tx - px, tz - pz);
      }
    }

    if (activeEnv.animated) {
      for (const fn of activeEnv.animated) fn(elapsed, dt);
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.userData.life += dt;
      if (p.userData.life >= p.userData.maxLife) {
        this.particleGroup.remove(p);
        this.particles.splice(i, 1);
      } else {
        p.position.x += p.userData.vx * dt;
        p.position.y += p.userData.vy * dt;
        p.position.z += p.userData.vz * dt;
        p.userData.vy -= 14 * dt;
        p.rotation.x += 8 * dt;
        p.rotation.y += 6 * dt;
        p.scale.setScalar(Math.max(0.01, 1 - p.userData.life / p.userData.maxLife));
      }
    }

    if (!isArcade) this._updateProximityUI();

    const camDistZ = this.camClose ? 6.8 : 10.6;
    const camDistY = this.camClose ? 5.8 : 9.2;
    this.camera.position.x += (this.playerPivot.position.x - this.camera.position.x) * Math.min(1, dt * 7);
    this.camera.position.y += (this.playerPivot.position.y + camDistY - this.camera.position.y) * Math.min(1, dt * 7);
    this.camera.position.z += (this.playerPivot.position.z + camDistZ - this.camera.position.z) * Math.min(1, dt * 7);
    this.camera.lookAt(
      this.playerPivot.position.x,
      this.playerPivot.position.y + 0.9,
      this.playerPivot.position.z - 0.8
    );

    this.renderer.render(this.scene, this.camera);
  }
}

WorldApp.world3d = {
  create: (container, callbacks) => new WorldEngine3D(container, callbacks)
};

window.dispatchEvent(new Event('world3d:ready'));
