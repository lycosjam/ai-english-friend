/* =========================================================
   js/world/three-utils.js · 3D 월드맵 공용 머티리얼 · 라벨 · 복셀 소품 · 메모리 해제
   ========================================================= */
import * as THREE from '../../../math-myth-2/vendor/three.module.js';

export function createLabelSprite(text, opts = {}) {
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

export function toonMat(color, opts = {}) {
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

export function disposeObject3D(root) {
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

export function buildVoxelTree(x, z, scale = 1, pine = false) {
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

export function buildVoxelCactus(x, z, scale = 1) {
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
