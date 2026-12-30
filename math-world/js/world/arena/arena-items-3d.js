/* =========================================================
 * js/world/arena/arena-items-3d.js · 경기장 공용 3D 아이템·방해물·표지판 빌더
 * - buildBananaPeelMesh, buildOilSlickMesh, buildItemBoxMesh
 * - buildPokeballProjectileMesh, buildStarShieldMesh, buildTurnArrowSignMesh
 * ========================================================= */
import * as THREE from '../../../vendor/three.module.js';
import { toonMat } from '../three-utils.js?v=20261207l';

let _itemBoxTexCache = null;

function getItemBoxTexture() {
  if (_itemBoxTexCache) return _itemBoxTexCache;
  if (typeof document === 'undefined') return null;
  const cvs = document.createElement('canvas');
  cvs.width = 128;
  cvs.height = 128;
  const ctx = cvs.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 128, 128);
  grad.addColorStop(0.0, '#F43F5E');
  grad.addColorStop(0.25, '#FACC15');
  grad.addColorStop(0.5, '#4ADE80');
  grad.addColorStop(0.75, '#38BDF8');
  grad.addColorStop(1.0, '#A855F7');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 118, 118);

  ctx.font = '900 84px "Jua", "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#0F172A';
  ctx.strokeText('?', 64, 68);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('?', 64, 68);

  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = THREE.SRGBColorSpace;
  _itemBoxTexCache = tex;
  return tex;
}

export function buildBananaPeelMesh() {
  const g = new THREE.Group();
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.68, 14),
    new THREE.MeshBasicMaterial({ color: 0x0F172A, transparent: true, opacity: 0.28 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  g.add(shadow);

  const peelMat = toonMat(0xFACC15, { emissive: 0xCA8A04, emissiveIntensity: 0.22, rough: 0.35 });
  const stemMat = toonMat(0x78350F, { rough: 0.85 });

  // 3갈래로 활짝 펼쳐진 노란 바나나 껍질 (설원·아스팔트 어디서든 선명한 실루엣)
  for (let i = 0; i < 3; i++) {
    const ang = (i * Math.PI * 2) / 3;
    const pivot = new THREE.Group();
    pivot.rotation.y = ang;
    const seg1 = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.72, 7), peelMat);
    seg1.position.set(0, 0.34, 0.24);
    seg1.rotation.x = 0.78;
    const seg2 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.1, 0.42), peelMat);
    seg2.position.set(0, 0.12, 0.56);
    seg2.rotation.x = 0.18;
    pivot.add(seg1, seg2);
    g.add(pivot);
  }

  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.34, 8), peelMat);
  core.position.y = 0.56;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.24, 6), stemMat);
  stem.position.y = 0.80;
  g.add(core, stem);
  g.scale.setScalar(1.08);
  return g;
}

export function buildOilSlickMesh() {
  const g = new THREE.Group();
  const puddle = new THREE.Mesh(
    new THREE.CylinderGeometry(1.32, 1.44, 0.04, 14),
    toonMat(0x1E1B4B, { rough: 0.18, metal: 0.35 })
  );
  puddle.scale.set(1.18, 1, 0.86);
  puddle.position.y = 0.03;
  g.add(puddle);

  const ring1 = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.82, 14),
    new THREE.MeshBasicMaterial({ color: 0x6366F1, transparent: true, opacity: 0.55 })
  );
  ring1.rotation.x = -Math.PI / 2;
  ring1.position.set(-0.22, 0.056, 0.08);
  const ring2 = new THREE.Mesh(
    new THREE.RingGeometry(0.24, 0.52, 12),
    new THREE.MeshBasicMaterial({ color: 0xEC4899, transparent: true, opacity: 0.52 })
  );
  ring2.rotation.x = -Math.PI / 2;
  ring2.position.set(0.32, 0.058, -0.14);
  g.add(ring1, ring2);
  return g;
}

export function buildItemBoxMesh() {
  const g = new THREE.Group();
  const tex = getItemBoxTexture();
  const boxMat = tex
    ? new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.92 })
    : toonMat(0xA855F7, { emissive: 0xFACC15, emissiveIntensity: 0.55, transparent: true, opacity: 0.88 });
  const box = new THREE.Mesh(new THREE.BoxGeometry(1.36, 1.36, 1.36), boxMat);
  box.position.y = 1.25;
  const core = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.46, 0),
    toonMat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.8 })
  );
  core.position.y = 1.25;
  g.add(box, core);
  return { group: g, box, core };
}

export function buildPokeballProjectileMesh(isEnemy = false) {
  const g = new THREE.Group();
  const ball = new THREE.Group();
  const topMat = toonMat(0xEF4444, {
    emissive: isEnemy ? 0xDC2626 : 0xB91C1C,
    emissiveIntensity: isEnemy ? 0.55 : 0.25,
    rough: 0.28
  });
  const botMat = toonMat(0xFFFFFF, { rough: 0.32 });
  const beltMat = toonMat(0x0F172A, { rough: 0.6 });
  const btnMat = toonMat(0xFFFFFF, { emissive: 0xFEF08A, emissiveIntensity: 0.75 });

  const top = new THREE.Mesh(new THREE.SphereGeometry(0.56, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), topMat);
  const bot = new THREE.Mesh(new THREE.SphereGeometry(0.56, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), botMat);
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.065, 6, 16), beltMat);
  belt.rotation.x = Math.PI / 2;
  const btn = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), btnMat);
  btn.position.set(0, 0, 0.54);
  ball.add(top, bot, belt, btn);
  ball.position.y = 0.65;

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.76, 0.075, 6, 18),
    new THREE.MeshBasicMaterial({
      color: isEnemy ? 0xEF4444 : 0xFACC15,
      transparent: true,
      opacity: 0.82
    })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.65;

  g.add(ball, ring);
  return { group: g, ball, ring };
}

export function buildStarShieldMesh() {
  const g = new THREE.Group();
  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(1.38, 14, 10),
    new THREE.MeshBasicMaterial({ color: 0xFACC15, transparent: true, opacity: 0.24, depthWrite: false })
  );
  shell.position.y = 0.95;
  g.add(shell);

  const stars = [];
  const starGeo = new THREE.OctahedronGeometry(0.24, 0);
  const starCols = [0xFACC15, 0x38BDF8, 0xEC4899, 0x4ADE80];
  for (let i = 0; i < 4; i++) {
    const s = new THREE.Mesh(
      starGeo,
      toonMat(starCols[i], { emissive: starCols[i], emissiveIntensity: 0.8 })
    );
    g.add(s);
    stars.push(s);
  }
  g.visible = false;

  return {
    group: g,
    shell,
    stars,
    update(elapsed) {
      if (!g.visible) return;
      const colIdx = Math.floor(elapsed * 8) % starCols.length;
      shell.material.color.setHex(starCols[colIdx]);
      shell.material.opacity = 0.19 + Math.sin(elapsed * 12) * 0.07;
      for (let i = 0; i < stars.length; i++) {
        const ang = elapsed * 5.2 + (i * Math.PI) / 2;
        stars[i].position.set(Math.cos(ang) * 1.48, 0.95 + Math.sin(elapsed * 6 + i) * 0.35, Math.sin(ang) * 1.48);
        stars[i].rotation.y = elapsed * 7;
        stars[i].rotation.x = elapsed * 4;
      }
    }
  };
}

export function buildTurnArrowSignMesh(turnSign = 1) {
  const g = new THREE.Group();
  const post = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.11, 2.2, 6),
    toonMat(0x475569, { rough: 0.7 })
  );
  post.position.y = 1.1;
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 1.05, 0.16),
    toonMat(0x0F172A, { rough: 0.6 })
  );
  board.position.y = 2.05;
  g.add(post, board);

  const arrowMat = toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.82 });
  const dir = turnSign >= 0 ? 1 : -1;
  // 화살표 꺾쇠 2개 (앞면 +Z, 뒷면 -Z 양쪽 모두 잘 보이게 관통)
  [-0.42, 0.42].forEach((ox) => {
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.16, 0.22), arrowMat);
    top.position.set(ox, 2.2, 0);
    top.rotation.z = dir > 0 ? -0.58 : 0.58;
    const bot = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.16, 0.22), arrowMat);
    bot.position.set(ox, 1.9, 0);
    bot.rotation.z = dir > 0 ? 0.58 : -0.58;
    g.add(top, bot);
  });
  return g;
}
