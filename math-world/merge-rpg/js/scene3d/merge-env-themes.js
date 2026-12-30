/**
 * merge-rpg/js/scene3d/merge-env-themes.js
 * 8종 전장 테마(두루마리·적벽 화염 성채·어벤져스 타워·타이탄 폐허·로마 콜로세움·아틀란티스·타르타로스·올림포스) 데코 빌더
 */
import {
  makeWaterfallTexture,
  buildStylizedTree,
  buildBrazier,
  buildCrystalCluster,
  buildWarBanner
} from './merge-env-props.js?v=20261230a';

function buildScrollDecor(THREE, grp, isBoss, animList) {
  const wallMat = new THREE.MeshToonMaterial({ color: 0x8C6239 });
  const wall = new THREE.Mesh(new THREE.BoxGeometry(15.2, 2.2, 0.9), wallMat);
  wall.position.set(0, 1.1, -6.1);
  grp.add(wall);
  for (let x = -7.0; x <= 7.0; x += 1.4) {
    const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.55, 1.0), wallMat);
    merlon.position.set(x, 2.45, -6.1);
    grp.add(merlon);
  }
  const gate = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.8, 1.3), new THREE.MeshToonMaterial({ color: 0xB91C1C }));
  gate.position.set(0, 1.4, -6.2);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(3.0, 1.25, 4), new THREE.MeshToonMaterial({ color: 0x1E293B }));
  roof.rotation.y = Math.PI / 4;
  roof.position.set(0, 3.35, -6.2);
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.2, 0.25), new THREE.MeshToonMaterial({ color: 0xFACC15 }));
  ridge.position.set(0, 3.95, -6.2);
  grp.add(gate, roof, ridge);

  grp.add(buildStylizedTree(THREE, -5.2, -4.4, 1.15, [0xF472B6, 0xFBCFE8, 0xEC4899]));
  grp.add(buildStylizedTree(THREE, 5.2, -4.4, 1.15, [0xF472B6, 0xFBCFE8, 0xEC4899]));
  grp.add(buildBrazier(THREE, -4.1, -5.0, isBoss, animList));
  grp.add(buildBrazier(THREE, 4.1, -5.0, isBoss, animList));
}

function buildRedCliffDecor(THREE, grp, animList) {
  // 1) 적벽 화염 성채 (삼국지)
  const wallMat = new THREE.MeshToonMaterial({ color: 0x7F1D1D });
  const stoneMat = new THREE.MeshToonMaterial({ color: 0x450A0A });
  const wall = new THREE.Mesh(new THREE.BoxGeometry(15.6, 2.5, 1.0), wallMat);
  wall.position.set(0, 1.25, -6.2);
  grp.add(wall);
  for (let x = -7.0; x <= 7.0; x += 1.4) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.65, 1.1), stoneMat);
    m.position.set(x, 2.8, -6.2);
    grp.add(m);
  }
  // 중앙 누각
  const tower = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.0, 1.5), new THREE.MeshToonMaterial({ color: 0x991B1B }));
  tower.position.set(0, 1.5, -6.3);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(3.4, 1.4, 4), new THREE.MeshToonMaterial({ color: 0x1E293B }));
  roof.rotation.y = Math.PI / 4;
  roof.position.set(0, 3.65, -6.3);
  const crest = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.24, 0.28), new THREE.MeshToonMaterial({ color: 0xFACC15 }));
  crest.position.set(0, 4.3, -6.3);
  grp.add(tower, roof, crest);

  // 펄럭이는 전장 깃발 & 4개 대형 화로
  grp.add(buildWarBanner(THREE, -5.2, -5.1, 0xDC2626, animList));
  grp.add(buildWarBanner(THREE, 5.2, -5.1, 0xEAB308, animList));
  grp.add(buildBrazier(THREE, -3.9, -5.1, true, animList));
  grp.add(buildBrazier(THREE, 3.9, -5.1, true, animList));
  grp.add(buildBrazier(THREE, -5.1, 1.2, true, animList));
  grp.add(buildBrazier(THREE, 5.1, 1.2, true, animList));
}

function buildStarkTowerDecor(THREE, grp, animList) {
  // 2) 어벤져스 타워 옥상 (네온 시티 · 마블 지구)
  const bldgMat = new THREE.MeshToonMaterial({ color: 0x0F172A });
  const neonMat = new THREE.MeshBasicMaterial({ color: 0x38BDF8 });
  const skyline = [
    [-6.8, 4.8, -8.5, 2.0], [-4.5, 6.2, -9.2, 1.8], [-2.0, 5.4, -9.8, 2.2],
    [0.2, 7.6, -10.2, 2.4], [2.8, 5.8, -9.5, 2.0], [5.2, 6.6, -9.0, 1.8], [7.2, 4.5, -8.4, 2.0]
  ];
  skyline.forEach(([bx, bh, bz, bw]) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bw * 0.8), bldgMat);
    b.position.set(bx, bh * 0.5 - 1.4, bz);
    grp.add(b);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.72, 0.14, bw * 0.84), neonMat);
    strip.position.set(bx, bh - 1.7, bz);
    grp.add(strip);
  });
  // 좌우 에너지 코어 파일런
  const cores = [];
  [-4.8, 4.8].forEach((px) => {
    const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 2.8, 8), new THREE.MeshToonMaterial({ color: 0x334155 }));
    pylon.position.set(px, 1.4, -4.8);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.08, 8, 20), neonMat);
    ring.position.set(px, 2.9, -4.8);
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), new THREE.MeshBasicMaterial({ color: 0x7DD3FC }));
    orb.position.set(px, 2.9, -4.8);
    grp.add(pylon, ring, orb);
    cores.push({ ring, orb, px });
  });
  animList.push((t) => {
    cores.forEach((c) => {
      c.ring.rotation.y = t * 1.8;
      c.orb.rotation.y = -t * 2.4;
      c.orb.position.y = 2.9 + Math.sin(t * 3 + c.px) * 0.16;
    });
  });
}

function buildTitanRuinsDecor(THREE, grp, animList) {
  // 3) 타이탄 행성 폐허 (마블 우주)
  const rockMat = new THREE.MeshToonMaterial({ color: 0x7C2D12 });
  const darkRockMat = new THREE.MeshToonMaterial({ color: 0x451A03 });
  // 기울어진 거대 폐허 기둥들
  [
    [-5.2, -5.2, 3.6, 0.22], [-2.2, -6.2, 4.4, -0.18],
    [2.4, -6.0, 4.0, 0.25], [5.4, -5.0, 3.2, -0.28]
  ].forEach(([px, pz, h, rz]) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.95, h, 0.95), rockMat);
    col.position.set(px, h * 0.45, pz);
    col.rotation.z = rz;
    grp.add(col);
  });
  // 공중에 떠서 회전하는 운석 파편들
  const rocks = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const dist = 7.4 + (i % 3) * 1.2;
    const rk = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.45 + (i % 3) * 0.22, 0),
      i % 2 === 0 ? rockMat : darkRockMat
    );
    const baseY = 1.6 + (i % 4) * 0.95;
    rk.position.set(Math.cos(a) * dist, baseY, Math.sin(a) * dist * 0.55 - 3.6);
    grp.add(rk);
    rocks.push({ rk, baseY, seed: i * 1.3 });
  }
  animList.push((t) => {
    rocks.forEach((r) => {
      r.rk.position.y = r.baseY + Math.sin(t * 1.4 + r.seed) * 0.35;
      r.rk.rotation.y = t * 0.6 + r.seed;
      r.rk.rotation.x = t * 0.4 + r.seed;
    });
  });
  grp.add(buildCrystalCluster(THREE, -4.8, 1.5, 0xA855F7, animList));
  grp.add(buildCrystalCluster(THREE, 4.8, 1.5, 0xF59E0B, animList));
}

function buildColosseumDecor(THREE, grp, isBoss, animList) {
  // 4) 로마 콜로세움 원형 경기장 (그리스·로마)
  const sandStone = new THREE.MeshToonMaterial({ color: 0xE7D5B4 });
  const archDark = new THREE.MeshToonMaterial({ color: 0x78502A });
  // 원형 아치 성벽 (9개 세그먼트 반원 배치)
  for (let i = 0; i < 9; i++) {
    const a = Math.PI + (i / 8) * Math.PI; // -X ~ -Z ~ +X 반원
    const wx = Math.cos(a) * 6.8;
    const wz = Math.sin(a) * 6.8;
    const seg = new THREE.Group();
    const lower = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.2, 0.75), sandStone);
    lower.position.y = 1.1;
    const upper = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.7, 0.7), sandStone);
    upper.position.y = 3.05;
    const hole1 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.2, 0.8), archDark);
    hole1.position.y = 0.9;
    const hole2 = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.0, 0.75), archDark);
    hole2.position.y = 2.95;
    seg.add(lower, upper, hole1, hole2);
    seg.position.set(wx, 0, wz);
    seg.lookAt(0, 0, 0);
    grp.add(seg);
  }
  grp.add(buildWarBanner(THREE, -4.4, -4.6, 0xB91C1C, animList));
  grp.add(buildWarBanner(THREE, 4.4, -4.6, 0xB91C1C, animList));
  grp.add(buildBrazier(THREE, -3.4, -5.2, isBoss, animList));
  grp.add(buildBrazier(THREE, 3.4, -5.2, isBoss, animList));
}

function buildAtlantisDecor(THREE, grp, animList) {
  // 5) 아틀란티스 심해 신전 (그리스 바다)
  const aquaStone = new THREE.MeshToonMaterial({ color: 0xCFFAFE });
  const tealMat = new THREE.MeshToonMaterial({ color: 0x0E7490 });
  // 부서진 해저 대리석 기둥들
  [
    [-5.2, -5.6, 3.4], [-3.0, -6.1, 2.3], [-1.0, -6.3, 4.0],
    [1.0, -6.3, 3.8], [3.0, -6.1, 2.6], [5.2, -5.6, 3.2]
  ].forEach(([px, pz, h]) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.36, h, 10), aquaStone);
    col.position.set(px, h * 0.5, pz);
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.3, 0.9), tealMat);
    base.position.set(px, 0.15, pz);
    grp.add(col, base);
  });
  // 중앙 삼지창 엠블럼
  const tridentMat = new THREE.MeshBasicMaterial({ color: 0x22D3EE });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.6, 8), tridentMat);
  shaft.position.set(0, 2.2, -6.2);
  const bar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 0.14), tridentMat);
  bar.position.set(0, 3.5, -6.2);
  [-0.65, 0, 0.65].forEach((tx, idx) => {
    const prong = new THREE.Mesh(new THREE.ConeGeometry(0.12, idx === 1 ? 0.95 : 0.72, 5), tridentMat);
    prong.position.set(tx, idx === 1 ? 4.05 : 3.9, -6.2);
    grp.add(prong);
  });
  grp.add(shaft, bar);
  // 형광 산호 클러스터
  grp.add(buildCrystalCluster(THREE, -4.9, 1.5, 0x22D3EE, animList));
  grp.add(buildCrystalCluster(THREE, 4.9, 1.5, 0xF472B6, animList));
  grp.add(buildCrystalCluster(THREE, -4.4, -4.4, 0x38BDF8, animList));
  grp.add(buildCrystalCluster(THREE, 4.4, -4.4, 0x34D399, animList));
}

function buildTartarusDecor(THREE, grp, animList) {
  // 6) 타르타로스 심연 투기장 (그리스 명계)
  const obsMat = new THREE.MeshToonMaterial({ color: 0x18181B });
  const lavaMat = new THREE.MeshBasicMaterial({ color: 0xEF4444 });
  // 외곽 용암 해자 링
  const lavaRing = new THREE.Mesh(new THREE.RingGeometry(6.6, 8.2, 36), lavaMat);
  lavaRing.rotation.x = -Math.PI / 2;
  lavaRing.scale.set(0.92, 1.06, 1);
  lavaRing.position.set(0, -0.35, 0.15);
  grp.add(lavaRing);

  // 흑요석 첨탑 6개
  [-5.4, -3.2, -1.2, 1.2, 3.2, 5.4].forEach((px, idx) => {
    const h = 3.2 + (idx % 2) * 1.2;
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.48, h, 5), obsMat);
    spire.position.set(px, h * 0.5, -6.0);
    const rune = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, h * 0.55, 0.56),
      new THREE.MeshBasicMaterial({ color: idx % 2 === 0 ? 0xEF4444 : 0xA855F7 })
    );
    rune.position.set(px, h * 0.36, -6.0);
    grp.add(spire, rune);
  });
  grp.add(buildBrazier(THREE, -4.2, -4.8, true, animList));
  grp.add(buildBrazier(THREE, 4.2, -4.8, true, animList));
  grp.add(buildCrystalCluster(THREE, -4.8, 1.6, 0xEF4444, animList));
  grp.add(buildCrystalCluster(THREE, 4.8, 1.6, 0xA855F7, animList));
}

function buildOlympusDecor(THREE, grp, isBoss, animList) {
  // 기본: 올림포스 하늘 경기장 (olympus)
  const marbleMat = new THREE.MeshToonMaterial({ color: isBoss ? 0xFEF3C7 : 0xFFFDF5 });
  const goldMat = new THREE.MeshToonMaterial({ color: 0xF59E0B });

  [-5.4, -3.2, -1.2, 1.2, 3.2, 5.4].forEach((px) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 3.3, 10), marbleMat);
    col.position.set(px, 1.65, -6.0);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.24, 0.84), goldMat);
    cap.position.set(px, 3.35, -6.0);
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.26, 0.86), marbleMat);
    base.position.set(px, 0.13, -6.0);
    grp.add(col, cap, base);
  });
  const beam = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.42, 1.1), marbleMat);
  beam.position.set(0, 3.65, -6.0);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(6.6, 1.5, 4), goldMat);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1.32, 1, 0.24);
  roof.position.set(0, 4.55, -6.0);
  grp.add(beam, roof);

  const wfTex = makeWaterfallTexture(THREE);
  const wf = new THREE.Mesh(
    new THREE.PlaneGeometry(1.75, 4.4),
    new THREE.MeshBasicMaterial({ map: wfTex, transparent: true, opacity: 0.86 })
  );
  wf.position.set(0, 1.2, -6.45);
  grp.add(wf);
  animList.push((_t, dt) => { wfTex.offset.y += dt * 1.1; });

  if (!isBoss) {
    const rbCols = [0xEF4444, 0xF97316, 0xFACC15, 0x22C55E, 0x3B82F6, 0x8B5CF6];
    rbCols.forEach((col, i) => {
      const arc = new THREE.Mesh(
        new THREE.TorusGeometry(6.8 - i * 0.22, 0.1, 8, 36, Math.PI),
        new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.42 })
      );
      arc.position.set(0, 0.3, -6.2);
      grp.add(arc);
    });
  }

  grp.add(buildStylizedTree(THREE, -5.3, -4.3, 1.15, [0x22C55E, 0x4ADE80, 0x86EFAC]));
  grp.add(buildStylizedTree(THREE, 5.3, -4.3, 1.15, [0x22C55E, 0x4ADE80, 0x86EFAC]));
  grp.add(buildCrystalCluster(THREE, -4.8, 1.6, isBoss ? 0xEF4444 : 0x38BDF8, animList));
  grp.add(buildCrystalCluster(THREE, 4.8, 1.6, isBoss ? 0xF59E0B : 0xA855F7, animList));
  grp.add(buildBrazier(THREE, -3.8, -5.0, isBoss, animList));
  grp.add(buildBrazier(THREE, 3.8, -5.0, isBoss, animList));
}

export function buildArenaThemeDecor(THREE, grp, theme, isBoss, animList) {
  switch (theme) {
    case 'scroll':
      buildScrollDecor(THREE, grp, isBoss, animList);
      return;
    case 'red_cliff':
      buildRedCliffDecor(THREE, grp, animList);
      return;
    case 'stark_tower':
      buildStarkTowerDecor(THREE, grp, animList);
      return;
    case 'titan_ruins':
      buildTitanRuinsDecor(THREE, grp, animList);
      return;
    case 'colosseum':
      buildColosseumDecor(THREE, grp, isBoss, animList);
      return;
    case 'atlantis':
      buildAtlantisDecor(THREE, grp, animList);
      return;
    case 'tartarus':
      buildTartarusDecor(THREE, grp, animList);
      return;
    default:
      buildOlympusDecor(THREE, grp, isBoss, animList);
  }
}
