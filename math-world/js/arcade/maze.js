/* =========================================================
   js/arcade/maze.js · 5. 미로 보물찾기 (랜덤 3D 미로 + 방향 화살표 · 60초)
   ========================================================= */
import * as THREE from '../../../math-myth-2/vendor/three.module.js';
import { mMat, playSfx } from './shared.js?v=20261207d';

function generateMazeGrid(size = 9) {
  const grid = Array.from({ length: size }, () => Array(size).fill(1));
  const dirs = [[0, -2], [2, 0], [0, 2], [-2, 0]];

  function carve(cx, cz) {
    grid[cz][cx] = 0;
    const shuffled = dirs.slice().sort(() => Math.random() - 0.5);
    for (const [dx, dz] of shuffled) {
      const nx = cx + dx, nz = cz + dz;
      if (nx > 0 && nx < size - 1 && nz > 0 && nz < size - 1 && grid[nz][nx] === 1) {
        grid[cz + dz / 2][cx + dx / 2] = 0;
        carve(nx, nz);
      }
    }
  }
  carve(1, 1);

  // 저학년 아이가 막다른 길에서 답답하지 않도록 순환 통로 5곳 추가 개방
  let opened = 0;
  for (let tries = 0; tries < 40 && opened < 5; tries++) {
    const rx = 1 + Math.floor(Math.random() * (size - 2));
    const rz = 1 + Math.floor(Math.random() * (size - 2));
    if (grid[rz][rx] === 1) {
      const horizOpen = grid[rz][rx - 1] === 0 && grid[rz][rx + 1] === 0;
      const vertOpen = grid[rz - 1][rx] === 0 && grid[rz + 1][rx] === 0;
      if (horizOpen || vertOpen) {
        grid[rz][rx] = 0;
        opened += 1;
      }
    }
  }
  return grid;
}

export function createMazeGame(host) {
  const grp = new THREE.Group();
  const N = 9;
  const cell = 2.6;
  const half = (N * cell) / 2;
  const grid = generateMazeGrid(N);
  const wallBoxes = [];

  const floor = new THREE.Mesh(new THREE.BoxGeometry(N * cell + 2, 0.5, N * cell + 2), mMat(0xFEF3C7));
  floor.position.y = -0.25;
  floor.receiveShadow = true;
  grp.add(floor);

  const openCells = [];
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      const wx = (c + 0.5) * cell - half;
      const wz = (r + 0.5) * cell - half;
      if (grid[r][c] === 1) {
        const isEdge = r === 0 || c === 0 || r === N - 1 || c === N - 1;
        const wall = new THREE.Mesh(
          new THREE.BoxGeometry(cell, 1.9, cell),
          mMat(isEdge ? 0x15803D : 0x22C55E)
        );
        wall.position.set(wx, 0.95, wz);
        wall.castShadow = true;
        grp.add(wall);
        wallBoxes.push({ minX: wx - cell / 2, maxX: wx + cell / 2, minZ: wz - cell / 2, maxZ: wz + cell / 2 });
      } else if (!(r === 1 && c === 1)) {
        openCells.push({ x: wx, z: wz, dist: Math.hypot(r - 1, c - 1) });
      }
    }
  }

  openCells.sort((a, b) => b.dist - a.dist);
  const chestSpots = [];
  for (const cand of openCells) {
    if (chestSpots.every((s) => Math.hypot(s.x - cand.x, s.z - cand.z) > cell * 2.2)) {
      chestSpots.push(cand);
      if (chestSpots.length >= 3) break;
    }
  }

  const chests = chestSpots.map((pt) => {
    const cg = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.72, 0.85), mMat(0xB45309));
    base.position.y = 0.36;
    const lid = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.32, 0.9), mMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.45 }));
    lid.position.y = 0.86;
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), mMat(0x38BDF8, { emissive: 0x38BDF8, emissiveIntensity: 0.85 }));
    gem.position.y = 1.45;
    cg.add(base, lid, gem);
    cg.position.set(pt.x, 0, pt.z);
    grp.add(cg);
    return { x: pt.x, z: pt.z, mesh: cg, gem, opened: false };
  });

  const coins = [];
  const rest = openCells.filter((p) => !chestSpots.includes(p)).sort(() => Math.random() - 0.5).slice(0, 8);
  rest.forEach((pt) => {
    const cm = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), mMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.7 }));
    cm.position.set(pt.x, 0.75, pt.z);
    grp.add(cm);
    coins.push({ x: pt.x, z: pt.z, mesh: cm, taken: false });
  });

  const startX = 1.5 * cell - half;
  const startZ = 1.5 * cell - half;
  let openedCount = 0;

  function tryOpenNearbyChest(timeLeft) {
    const px = host.playerPivot.position.x;
    const pz = host.playerPivot.position.z;
    for (const ch of chests) {
      if (ch.opened) continue;
      if (Math.hypot(ch.x - px, ch.z - pz) < 2.2) {
        ch.opened = true;
        ch.mesh.visible = false;
        openedCount += 1;
        host.addScore(60);
        host.spawnBurst(ch.x, 1.0, ch.z, 0xFACC15, 24);
        host.heroRig.playAnim('cheer', 0.65);
        playSfx('coin');
        host.showToast('🎁 보물 상자 발견! (' + openedCount + ' / 3)');

        if (openedCount >= chests.length) {
          const bonus = Math.round((timeLeft || 0) * 3);
          host.addScore(bonus);
          playSfx('win');
          host.showToast('🏆 미로 보물 3개 모두 찾았어! 시간 보너스 +' + bonus + '점!');
          host.finishNow();
        }
        return true;
      }
    }
    return false;
  }

  return {
    group: grp,
    skyColor: 0xBAE6FD,
    bounds: half - 0.5,
    isCircular: false,
    wallBoxes: wallBoxes,
    spawnPos: { x: startX, y: 0, z: startZ },
    platforms: [],
    onAction() { tryOpenNearbyChest(host.getTimeLeft()); },
    onTap() { tryOpenNearbyChest(host.getTimeLeft()); },
    update(dt, t, timeLeft) {
      const px = host.playerPivot.position.x;
      const pz = host.playerPivot.position.z;

      for (const c of coins) {
        if (c.taken) continue;
        c.mesh.rotation.y = t * 3.2;
        if (Math.hypot(c.x - px, c.z - pz) < 1.15) {
          c.taken = true;
          c.mesh.visible = false;
          host.addScore(15);
          host.spawnBurst(c.x, 0.8, c.z, 0xFACC15, 10);
          playSfx('pop');
        }
      }

      let nearest = null, bestD = Infinity;
      for (const ch of chests) {
        if (ch.opened) continue;
        ch.gem.rotation.y = t * 2.8;
        ch.gem.position.y = 1.45 + Math.sin(t * 4) * 0.14;
        const d = Math.hypot(ch.x - px, ch.z - pz);
        if (d < bestD) { bestD = d; nearest = ch; }
      }

      if (nearest) {
        host.pointArrowTo(nearest.x, nearest.z);
        if (bestD < 1.45) {
          tryOpenNearbyChest(timeLeft);
        } else {
          const nearTxt = bestD < 4.5 ? '🔥 아주 가까워! 보물 상자가 코앞이야!' : '🧭 노란 화살표를 따라 미로 속 황금 상자를 찾자! (' + openedCount + '/3)';
          host.setGuide(nearTxt, '🎁', '상자 열기!', bestD < 2.2);
        }
      }
    }
  };
}
