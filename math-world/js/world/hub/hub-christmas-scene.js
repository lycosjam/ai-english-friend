/* =========================================================
 * js/world/hub/hub-christmas-scene.js · 허브 크리스마스 테마 3D 씬 빌더
 * - 설원 컬러 전환 테이블, 대형/보조 크리스마스 트리, 미니 선물, 눈사람, 3D 산타 NPC, 눈송이 파티클
 * - 모든 크리스마스 오브젝트는 hubData.group 하위 christmasGroup에 격리
 * ========================================================= */
import * as THREE from '../../../vendor/three.module.js';
import { createLabelSprite, toonMat } from '../three-utils.js?v=20261207l';

export const SANTA_POS = { x: -3.0, z: 2.6 };
export const GIFT_BOX_POS = { x: -1.65, z: 3.5 };

export function buildChristmasScene({ grp, isMobile, terrainMats, hubTrees }) {
  const { ocean, sandBase, grassTop, pathNS, pathEW, plaza } = terrainMats;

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

  const christmasColliders = [
    { minX: SANTA_POS.x - 0.45, maxX: SANTA_POS.x + 0.45, minZ: SANTA_POS.z - 0.45, maxZ: SANTA_POS.z + 0.45, topY: 1.65, _xmas: true },
    { minX: -4.2, maxX: -2.2, minZ: -3.8, maxZ: -1.8, topY: 2.8, _xmas: true },
    { minX: 4.1, maxX: 5.7, minZ: 4.6, maxZ: 6.2, topY: 2.2, _xmas: true }
  ];

  return {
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
  };
}
