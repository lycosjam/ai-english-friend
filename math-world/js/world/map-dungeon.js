/* =========================================================
   js/world/map-dungeon.js · 산 던전(연산) & 사막 던전(상식) 공용 3D 맵 빌더
   - 15개 채굴 바위(점프 발판 3개 포함), 바위→흙→비석 3단계, 정상 보물상자
   - monster-catalog 기반 그리스·로마 신화 군단(greekA~D) 및 기존 군단(monsterA/B) 자동 지원
   ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { createLabelSprite, toonMat, buildVoxelTree, buildVoxelCactus } from './three-utils.js?v=20261207l';
import { buildMonsterNode, MONSTER_WAVES } from './dungeon-monsters.js?v=20261212c';

export function buildDungeonGroup(theme = 'mountain', rockCount = 15, maxHits = 6, savedNodesState = null, waveType = 'static') {
  const isDesert = theme === 'desert';
  const themeKey = isDesert ? 'desert' : 'mountain';
  const themeWaves = MONSTER_WAVES[themeKey] || {};
  const normalizedWave = (waveType && waveType !== 'static' && themeWaves[waveType]) ? waveType : 'static';
  const isMonsterWave = normalizedWave !== 'static';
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
    { x: -5.2, z: 9.2, y: 0 },
    { x: 5.2, z: 9.0, y: 0 },
    { x: -10.5, z: 5.5, y: 0 },
    { x: 0.0, z: 5.0, y: 1.0, hasBlock: true },
    { x: 10.5, z: 5.2, y: 0 },
    { x: -6.8, z: 1.2, y: 0 },
    { x: 6.8, z: 1.0, y: 0 },
    { x: -11.2, z: -2.8, y: 0 },
    { x: 0.0, z: -1.8, y: 1.0, hasBlock: true },
    { x: 11.2, z: -2.6, y: 0 },
    { x: -6.5, z: -6.6, y: 0 },
    { x: 6.5, z: -6.4, y: 0 },
    { x: -10.8, z: -10.4, y: 0 },
    { x: 0.0, z: -8.6, y: 1.0, hasBlock: true },
    { x: 10.8, z: -10.2, y: 0 }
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

    if (isMonsterWave) {
      const saved = savedNodesState && savedNodesState[i];
      const { nodeObj, updateFn } = buildMonsterNode({
        index: i,
        pt,
        theme,
        waveType: normalizedWave,
        saved,
        bounds: 15.4
      });
      grp.add(nodeObj.group);
      nodes.push(nodeObj);
      animated.push(updateFn);
      continue;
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

    // 저장된 상태 복원 (이어하기 지원)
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

  return { group: grp, theme, waveType: normalizedWave, hasSummitChest, nodes, platforms, colliders, animated, chestGrp, bounds: 15.4 };
}
