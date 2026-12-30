/* =========================================================
   js/myth3d/cel-materials.js · 3단계 셀 셰이딩 재질 · 외곽선 · 공용 캐시 · GPU 해제 유틸
   - 공용 gradientMap / 외곽선 재질 / 파티클 지오메트리·재질 / 유니폼 번호·마법진 룬 캐시 싱글턴 보호
   - disposeSubtree 호출 시 _sharedGeo / _sharedMat / _sharedTex 리소스 해제 방지
   ========================================================= */
import * as THREE from '../../vendor/three.module.js';

function createCelGradientMap() {
  const data = new Uint8Array([
    126, 130, 152, 255, // 깔끔한 쿨톤 그림자
    214, 216, 224, 255, // 밝은 중간 톤
    255, 255, 255, 255  // 선명한 하이라이트
  ]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

export const CEL_GRADIENT = createCelGradientMap();
export const OUTLINE_MAT = new THREE.MeshBasicMaterial({
  color: 0x1A1829,
  side: THREE.BackSide
});
CEL_GRADIENT.userData = { _sharedTex: true };
OUTLINE_MAT.userData = { _sharedMat: true };

const _nav = typeof navigator !== 'undefined' ? navigator : {};
export const IS_MOBILE_3D = /Android|iPhone|iPad|iPod/i.test(_nav.userAgent || '') || ((_nav.maxTouchPoints || 0) > 1);

export const VIEWER_PARTICLE_GEO = new THREE.OctahedronGeometry(0.075, 0);
VIEWER_PARTICLE_GEO.userData = { _sharedGeo: true };
const viewerParticleMatCache = {};

export function mat(color, opts = {}) {
  return new THREE.MeshToonMaterial({
    color,
    gradientMap: CEL_GRADIENT,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: (opts.emissiveIntensity ?? 0) * 0.72,
    transparent: !!opts.transparent,
    opacity: opts.opacity ?? 1,
    side: opts.doubleSide ? THREE.DoubleSide : THREE.FrontSide
  });
}

export function getViewerParticleMat(colorHex) {
  if (!viewerParticleMatCache[colorHex]) {
    const m = mat(colorHex, { emissive: colorHex, emissiveIntensity: 0.85 });
    m.userData = Object.assign({}, m.userData, { _sharedMat: true });
    viewerParticleMatCache[colorHex] = m;
  }
  return viewerParticleMatCache[colorHex];
}

export function disposeSubtree(root) {
  if (!root) return;
  const seenGeo = new Set();
  const seenMat = new Set();
  root.traverse((obj) => {
    if (obj.geometry && !(obj.geometry.userData && obj.geometry.userData._sharedGeo) && !seenGeo.has(obj.geometry)) {
      seenGeo.add(obj.geometry);
      try { obj.geometry.dispose(); } catch (_) {}
    }
    const mats = Array.isArray(obj.material) ? obj.material : (obj.material ? [obj.material] : []);
    for (const m of mats) {
      if (!m || m === OUTLINE_MAT || (m.userData && m.userData._sharedMat) || seenMat.has(m)) continue;
      seenMat.add(m);
      if (m.map && m.map !== CEL_GRADIENT && !(m.map.userData && m.map.userData._sharedTex)) {
        try { m.map.dispose(); } catch (_) {}
      }
      try { m.dispose(); } catch (_) {}
    }
  });
}

export function clearAndDisposeGroup(group) {
  if (!group) return;
  disposeSubtree(group);
  group.clear();
}

export function addOutline(mesh, scale = 1.052) {
  if (!mesh || !mesh.geometry || mesh.userData._hasOutline || mesh.userData._noOutline) return;
  const out = new THREE.Mesh(mesh.geometry, OUTLINE_MAT);
  out.name = '_CelOutline';
  out.scale.setScalar(scale);
  out.userData._isOutline = true;
  mesh.add(out);
  mesh.userData._hasOutline = true;
}

export function applyGroupOutlines(group, scale = 1.045, minRadius = 0.085) {
  if (!group) return;
  const targets = [];
  group.traverse((obj) => {
    if (!obj.isMesh || obj.userData._isOutline || obj.userData._hasOutline || obj.userData._noOutline) return;
    const m = obj.material;
    if (!m) return;
    if (m.transparent && m.opacity < 0.95) return;
    if (m.side === THREE.DoubleSide) return;
    if (m.emissiveIntensity && m.emissiveIntensity >= 0.45) return;
    const gType = obj.geometry && obj.geometry.type;
    if (gType === 'PlaneGeometry' || gType === 'CircleGeometry' || gType === 'RingGeometry') return;
    if (obj.geometry && !obj.geometry.boundingSphere) obj.geometry.computeBoundingSphere();
    const r = (obj.geometry && obj.geometry.boundingSphere) ? obj.geometry.boundingSphere.radius : 0.2;
    if (r >= minRadius) targets.push(obj);
  });
  targets.forEach((m) => addOutline(m, scale));
}

export function colorNum(hexStr, fallback) {
  if (typeof hexStr === 'number') return hexStr;
  if (typeof hexStr === 'string' && hexStr.startsWith('#')) {
    return parseInt(hexStr.slice(1), 16);
  }
  return fallback;
}

/* ===================== 축구 유니폼 번호 텍스처 캐시 (싱글턴 보호) ===================== */
const numberTexCache = {};
export function getJerseyNumberMat(numStr, bgHex, fgHex) {
  const key = numStr + '_' + bgHex + '_' + fgHex;
  if (!numberTexCache[key]) {
    const cvs = document.createElement('canvas');
    cvs.width = 128;
    cvs.height = 128;
    const ctx = cvs.getContext('2d');
    ctx.fillStyle = bgHex;
    ctx.beginPath();
    ctx.arc(64, 64, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = fgHex;
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.fillStyle = fgHex;
    ctx.font = '900 68px "Noto Sans KR", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(numStr, 64, 69);
    const tex = new THREE.CanvasTexture(cvs);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.userData = { _sharedTex: true };
    const m = new THREE.MeshToonMaterial({ map: tex, gradientMap: CEL_GRADIENT, transparent: true });
    m.userData = Object.assign({}, m.userData, { _sharedMat: true });
    numberTexCache[key] = m;
  }
  return numberTexCache[key];
}

/* ===================== 3D 무대 마법진 룬 텍스처 캐시 (싱글턴 보호) ===================== */
const magicRuneCache = {};
export function getMagicCircleMat(hexColor) {
  if (!magicRuneCache[hexColor]) {
    const cvs = document.createElement('canvas');
    cvs.width = 256;
    cvs.height = 256;
    const ctx = cvs.getContext('2d');
    const col = '#' + hexColor.toString(16).padStart(6, '0');
    ctx.clearRect(0, 0, 256, 256);
    ctx.strokeStyle = col;
    ctx.shadowColor = col;
    ctx.shadowBlur = 14;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(128, 128, 110, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(128, 128, 92, 0, Math.PI * 2);
    ctx.stroke();
    for (let rot = 0; rot < 2; rot++) {
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 - Math.PI / 2 + (rot * Math.PI) / 3;
        const x = 128 + Math.cos(a) * 90;
        const y = 128 + Math.sin(a) * 90;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(cvs);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.userData = { _sharedTex: true };
    const m = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    m.userData = Object.assign({}, m.userData, { _sharedMat: true });
    magicRuneCache[hexColor] = m;
  }
  return magicRuneCache[hexColor];
}
