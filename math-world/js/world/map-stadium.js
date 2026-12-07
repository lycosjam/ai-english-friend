/* =========================================================
   js/world/map-stadium.js · ⚽ 포켓몬 배틀 축구장 스타디움 3D 맵 빌더
   - 황금 열쇠 3개 + 외곽 보너스 열쇠 2개 + 중앙 포켓몬볼
   ========================================================= */
import * as THREE from '../../../math-myth-2/vendor/three.module.js';
import { createLabelSprite, toonMat } from './three-utils.js?v=20261207e';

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

export function buildStadiumGroup(cycleState) {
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
  mkLine(20.4, 0.18, 0, -10.8);
  mkLine(20.4, 0.18, 0, 10.8);
  mkLine(0.18, 21.8, -10.1, 0);
  mkLine(0.18, 21.8, 10.1, 0);
  mkLine(20.2, 0.18, 0, 0);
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
