/* =========================================================
 * js/town/clinic-room-props.js · 3D 병원 실내 세트장 소품 & 의사 반사경 빌더
 * - 흰색 타일 바닥 · 빨간 십자 벽면 마크 · 진료 침대 · 알록달록 약장 · 엑스레이 판 · 의사 반사경
 * ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { toonMat } from '../world/three-utils.js?v=20261207l';

function makeTileTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#ECFEFF';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillRect(128, 128, 128, 128);
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 124, 124);
  ctx.strokeRect(130, 2, 124, 124);
  ctx.strokeRect(2, 130, 124, 124);
  ctx.strokeRect(130, 130, 124, 124);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeXrayTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 192;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, 256, 192);
  ctx.fillStyle = '#164E63';
  ctx.fillRect(10, 10, 236, 172);
  ctx.strokeStyle = '#67E8F9';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(128, 38);
  ctx.lineTo(128, 146);
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const y = 54 + i * 24;
    const w = 52 - i * 4;
    ctx.beginPath();
    ctx.moveTo(128 - w, y);
    ctx.quadraticCurveTo(128, y - 10, 128 + w, y);
    ctx.stroke();
  }
  ctx.fillStyle = '#A5F3FC';
  ctx.beginPath();
  ctx.arc(128, 34, 16, 0, Math.PI * 2);
  ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildDoctorHeadMirror() {
  const g = new THREE.Group();
  g.name = 'DoctorHeadMirror';
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.585, 0.042, 10, 28), toonMat(0x1E293B));
  band.rotation.x = Math.PI / 2;
  band.position.set(0, 0.66, 0.01);
  g.add(band);

  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.20, 0.20, 0.045, 22),
    toonMat(0x94A3B8, { metal: 0.45, rough: 0.22 })
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.set(0, 0.72, 0.59);
  g.add(rim);

  const mirror = new THREE.Mesh(
    new THREE.CylinderGeometry(0.165, 0.165, 0.052, 22),
    new THREE.MeshStandardMaterial({
      color: 0xF8FAFC, emissive: 0xBAE6FD, emissiveIntensity: 0.35,
      metalness: 0.75, roughness: 0.12
    })
  );
  mirror.rotation.x = Math.PI / 2;
  mirror.position.set(0, 0.72, 0.60);
  g.add(mirror);

  const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.058, 12), toonMat(0x0F172A));
  hole.rotation.x = Math.PI / 2;
  hole.position.set(0, 0.72, 0.605);
  g.add(hole);
  return g;
}

export function buildClinicRoomProps(root, textures) {
  const tileTex = makeTileTexture();
  textures.push(tileTex);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 10),
    new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.65, metalness: 0.05 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  const wallMat = toonMat(0xF0F9FF);
  const wainscotMat = toonMat(0xBAE6FD);
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(14, 6.2, 0.24), wallMat);
  backWall.position.set(0, 3.1, -2.4);
  const wainscot = new THREE.Mesh(new THREE.BoxGeometry(14, 1.35, 0.28), wainscotMat);
  wainscot.position.set(0, 0.68, -2.38);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, 6.2, 10), wallMat);
  leftWall.position.set(-5.8, 3.1, 1.8);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, 6.2, 10), wallMat);
  rightWall.position.set(5.8, 3.1, 1.8);
  root.add(backWall, wainscot, leftWall, rightWall);

  // 빨간 십자 벽면 마크
  const emblem = new THREE.Group();
  emblem.position.set(-0.05, 3.05, -2.24);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.07, 26), toonMat(0xFFFFFF));
  disc.rotation.x = Math.PI / 2;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.055, 10, 26), toonMat(0xEF4444));
  const cV = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.72, 0.10), toonMat(0xEF4444));
  const cH = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.24, 0.10), toonMat(0xEF4444));
  cV.position.z = 0.04;
  cH.position.z = 0.04;
  emblem.add(disc, ring, cV, cH);
  root.add(emblem);

  // 알록달록 약장 (왼쪽 뒤)
  const cab = new THREE.Group();
  cab.position.set(-2.35, 0, -1.75);
  const cabBody = new THREE.Mesh(new THREE.BoxGeometry(1.55, 2.35, 0.56), toonMat(0xFFFFFF));
  cabBody.position.y = 1.18;
  const cabTop = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.14, 0.64), toonMat(0x38BDF8));
  cabTop.position.y = 2.40;
  cab.add(cabBody, cabTop);
  const shelfCols = [
    [0xF43F5E, 0xFACC15, 0x34D399, 0x38BDF8],
    [0xA855F7, 0xFB923C, 0xEC4899, 0x22C55E]
  ];
  shelfCols.forEach((row, rIdx) => {
    const sy = 1.05 + rIdx * 0.68;
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.07, 0.44), toonMat(0xE2E8F0));
    shelf.position.set(0, sy, 0.14);
    cab.add(shelf);
    row.forEach((hex, i) => {
      const bx = -0.46 + i * 0.31;
      const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.32, 12), toonMat(hex));
      bottle.position.set(bx, sy + 0.20, 0.18);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.07, 10), toonMat(0xFFFFFF));
      cap.position.set(bx, sy + 0.39, 0.18);
      cab.add(bottle, cap);
    });
  });
  root.add(cab);

  // 엑스레이 판 (오른쪽 뒤)
  const xrayTex = makeXrayTexture();
  textures.push(xrayTex);
  const xrayGrp = new THREE.Group();
  xrayGrp.position.set(2.15, 2.55, -2.22);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.24, 0.10), toonMat(0x334155));
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.48, 1.08),
    new THREE.MeshBasicMaterial({ map: xrayTex })
  );
  screen.position.z = 0.06;
  xrayGrp.add(frame, screen);
  root.add(xrayGrp);

  // 진료 침대 (오른쪽)
  const bed = new THREE.Group();
  bed.position.set(1.25, 0, -0.15);
  const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.16, 1.28), toonMat(0xE2E8F0));
  bedFrame.position.y = 0.44;
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.24, 1.18), toonMat(0x38BDF8));
  mattress.position.y = 0.62;
  const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.16, 0.84), toonMat(0xFFFFFF));
  pillow.position.set(0.68, 0.78, 0);
  pillow.rotation.z = 0.12;
  bed.add(bedFrame, mattress, pillow);
  [[-0.92, -0.52], [0.92, -0.52], [-0.92, 0.52], [0.92, 0.52]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.44, 10), toonMat(0x94A3B8));
    leg.position.set(lx, 0.22, lz);
    bed.add(leg);
  });
  root.add(bed);
}
