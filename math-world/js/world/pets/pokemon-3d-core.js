/* =========================================================
   js/world/pets/pokemon-3d-core.js · 3D 셀 셰이딩 포켓몬 공용 재질 · 파츠 조립 코어
   - 모바일 GPU 최적화: 4단계 셀 셰이딩 DataTexture + 공용 BackSide 외곽선 머티리얼 1회 생성
   - 공용 리소스 userData 보호 플래그(_sharedTex/_sharedMat + shared: true) 및 안전 dispose
   - 기본 14종 & 확장 13종(pokemon-3d-ext-a/b.js) 공용 CATALOG_HELPERS 계약 제공
   ========================================================= */
import * as THREE from '../../../vendor/three.module.js';

/* ---------- 1. 공용 셀 셰이딩 그라디언트 & 외곽선 재질 (1회 생성 · dispose 보호) ---------- */
function createCelGradientTexture() {
  // 4단계 툰 음영 (깊은 그림자 · 중간 그림자 · 기본색 · 하이라이트)
  const data = new Uint8Array([
    105, 105, 105, 255,
    168, 168, 168, 255,
    224, 224, 224, 255,
    255, 255, 255, 255
  ]);
  const tex = new THREE.DataTexture(data, 4, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  tex.userData = { _sharedTex: true, shared: true };
  return tex;
}

export const CEL_GRADIENT = createCelGradientTexture();

export const OUTLINE_MAT = new THREE.MeshBasicMaterial({
  color: 0x1A1829,
  side: THREE.BackSide
});
OUTLINE_MAT.userData = { _sharedMat: true, shared: true };

/* ---------- 2. 머티리얼 & 정교한 파츠 조립 헬퍼 ---------- */
export function celMat(color, opts = {}) {
  if (opts.unlit) {
    return new THREE.MeshBasicMaterial({
      color,
      transparent: !!opts.transparent,
      opacity: opts.opacity ?? 1,
      side: opts.side ?? THREE.FrontSide,
      depthWrite: opts.depthWrite ?? !opts.transparent
    });
  }
  return new THREE.MeshToonMaterial({
    color,
    gradientMap: CEL_GRADIENT,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    transparent: !!opts.transparent,
    opacity: opts.opacity ?? 1,
    side: opts.side ?? THREE.FrontSide,
    depthWrite: opts.depthWrite ?? !opts.transparent
  });
}

export const toonMat = celMat;

export function addOutline(mesh, scale = 1.045) {
  if (!mesh || !mesh.geometry) return null;
  const outline = new THREE.Mesh(mesh.geometry, OUTLINE_MAT);
  outline.scale.setScalar(scale);
  outline.castShadow = false;
  outline.receiveShadow = false;
  outline.userData._isOutline = true;
  mesh.add(outline);
  return outline;
}

export function addPart(parent, geo, mat, opts = {}) {
  const mesh = new THREE.Mesh(geo, mat);
  if (opts.pos) mesh.position.set(opts.pos[0], opts.pos[1], opts.pos[2]);
  if (opts.rot) mesh.rotation.set(opts.rot[0], opts.rot[1], opts.rot[2]);
  if (opts.scale) {
    if (Array.isArray(opts.scale)) mesh.scale.set(opts.scale[0], opts.scale[1], opts.scale[2]);
    else mesh.scale.setScalar(opts.scale);
  }
  mesh.castShadow = opts.castShadow !== false;
  mesh.receiveShadow = opts.receiveShadow !== false;
  if (opts.outline !== false) {
    addOutline(mesh, typeof opts.outline === 'number' ? opts.outline : 1.045);
  }
  parent.add(mesh);
  return mesh;
}

export function addMirror(parent, geoFn, mat, opts = {}) {
  const p = opts.pos || [0, 0, 0];
  const r = opts.rot || [0, 0, 0];
  const left = addPart(parent, geoFn(), mat, {
    ...opts,
    pos: [-p[0], p[1], p[2]],
    rot: [r[0], -r[1], -r[2]]
  });
  const right = addPart(parent, geoFn(), mat, {
    ...opts,
    pos: [p[0], p[1], p[2]],
    rot: [r[0], r[1], r[2]]
  });
  return [left, right];
}

// 표정 있는 눈 (외곽 흰자/홍채 옵션 + 동공 + 이중 하이라이트 + 선택적 눈썹)
export function addExpressiveEyes(parent, {
  x = 0.13,
  y = 0.88,
  z = 0.29,
  radius = 0.056,
  irisColor = 0x1A1829,
  scleraColor = null,
  pupilColor = 0x0F172A,
  shine = true,
  browAngle = 0,
  browColor = null,
  scale = [1, 1.14, 0.52]
} = {}) {
  const irisMat = celMat(irisColor, { unlit: true });
  const shineMat = shine ? celMat(0xFFFFFF, { unlit: true }) : null;
  const scleraMat = scleraColor ? celMat(scleraColor, { unlit: true }) : null;
  const pupilMat = scleraColor ? celMat(pupilColor, { unlit: true }) : null;
  const browMat = (browAngle !== 0 && browColor) ? celMat(browColor, { unlit: true }) : null;

  for (const s of [-1, 1]) {
    if (scleraMat) {
      addPart(parent, new THREE.SphereGeometry(radius * 1.24, 12, 10), scleraMat, {
        pos: [s * x, y, z - 0.008],
        scale: [scale[0] * 1.15, scale[1] * 0.92, scale[2]],
        outline: false,
        castShadow: false
      });
    }
    addPart(parent, new THREE.SphereGeometry(radius, 12, 10), irisMat, {
      pos: [s * x, y, z],
      scale,
      outline: false,
      castShadow: false
    });
    if (pupilMat) {
      addPart(parent, new THREE.SphereGeometry(radius * 0.56, 10, 8), pupilMat, {
        pos: [s * x, y, z + radius * 0.24],
        scale,
        outline: false,
        castShadow: false
      });
    }
    if (shine) {
      // 주 하이라이트 (좌상단)
      addPart(parent, new THREE.SphereGeometry(radius * 0.36, 8, 6), shineMat, {
        pos: [s * x - radius * 0.22, y + radius * 0.34, z + radius * 0.48],
        scale: [1, 1, 0.45],
        outline: false,
        castShadow: false
      });
      // 보조 작은 반짝임 (우하단)
      addPart(parent, new THREE.SphereGeometry(radius * 0.17, 6, 6), shineMat, {
        pos: [s * x + radius * 0.25, y - radius * 0.26, z + radius * 0.48],
        scale: [1, 1, 0.45],
        outline: false,
        castShadow: false
      });
    }
    if (browMat) {
      addPart(parent, new THREE.BoxGeometry(radius * 2.1, radius * 0.38, radius * 0.45), browMat, {
        pos: [s * x, y + radius * 1.15, z + 0.012],
        rot: [0, 0, -s * browAngle],
        outline: false,
        castShadow: false
      });
    }
  }
}

// 귀여운 W 모양 (:3) 미소 입
export function addWavyMouth(parent, y, z, mat, size = 0.032) {
  for (const s of [-1, 1]) {
    addPart(parent, new THREE.TorusGeometry(size, size * 0.24, 6, 12, Math.PI), mat, {
      pos: [s * size * 0.92, y, z],
      rot: [0, 0, Math.PI],
      scale: [1, 0.78, 0.55],
      outline: false,
      castShadow: false
    });
  }
}

// 둥근 미소 호 입
export function addSmileArc(parent, y, z, mat, radius = 0.06, thickness = 0.012) {
  addPart(parent, new THREE.TorusGeometry(radius, thickness, 6, 14, Math.PI * 0.78), mat, {
    pos: [0, y + radius * 0.35, z],
    rot: [0, 0, Math.PI * 1.11],
    scale: [1.15, 0.65, 0.5],
    outline: false,
    castShadow: false
  });
}

// 부드러운 곡선 테이퍼 꼬리 (CatmullRomCurve3 + 가변 반경)
export function createTaperedTubeGeometry(points, segments = 18, radiusStart = 0.10, radiusEnd = 0.025, radialSegs = 10) {
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, segments, 1.0, radialSegs, false);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  const c = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    const ringIdx = Math.floor(i / (radialSegs + 1));
    const u = Math.min(1, ringIdx / segments);
    curve.getPointAt(u, c);
    v.fromBufferAttribute(pos, i).sub(c);
    const r = radiusStart * (1 - u) + radiusEnd * u;
    v.multiplyScalar(r).add(c);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

// 피카츄 번개 꼬리 ExtrudeGeometry (XY 평면에서 제작 후 Z축 정렬)
export function createLightningBoltGeometry(depth = 0.045) {
  const shape = new THREE.Shape();
  shape.moveTo(0.0, 0.0);
  shape.lineTo(0.10, 0.06);
  shape.lineTo(0.06, 0.17);
  shape.lineTo(0.20, 0.23);
  shape.lineTo(0.14, 0.37);
  shape.lineTo(0.36, 0.45);
  shape.lineTo(0.24, 0.65);
  shape.lineTo(0.02, 0.52);
  shape.lineTo(0.08, 0.38);
  shape.lineTo(-0.05, 0.31);
  shape.lineTo(0.01, 0.19);
  shape.lineTo(-0.08, 0.12);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.009,
    bevelSegments: 2
  });
  geo.translate(0, 0, -depth * 0.5);
  return geo;
}

// 리자몽 용 날개 막 ExtrudeGeometry
export function createDragonWingMembrane(side = 1) {
  const s = side;
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(s * 0.54, 0.36);
  shape.lineTo(s * 0.72, 0.18);
  shape.quadraticCurveTo(s * 0.58, 0.02, s * 0.50, -0.14);
  shape.quadraticCurveTo(s * 0.36, -0.02, s * 0.26, -0.16);
  shape.quadraticCurveTo(s * 0.14, -0.04, 0, -0.14);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.024,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2
  });
  geo.translate(0, 0, -0.012);
  return geo;
}

// 유기적 치비 몸통 LatheGeometry
export function createChibiTorsoGeometry(bottomR = 0.24, bellyR = 0.33, neckR = 0.19, height = 0.48) {
  const pts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(bottomR * 0.72, height * 0.04),
    new THREE.Vector2(bellyR, height * 0.32),
    new THREE.Vector2(bellyR * 0.96, height * 0.58),
    new THREE.Vector2(neckR * 1.15, height * 0.84),
    new THREE.Vector2(neckR, height * 0.96),
    new THREE.Vector2(0.01, height)
  ];
  return new THREE.LatheGeometry(pts, 20);
}

export function makeBaseRig(name) {
  const group = new THREE.Group();
  group.name = name;
  const body = new THREE.Group();
  body.name = name + '_Body';
  group.add(body);
  return { group, body, animParts: { body } };
}

export function recordBasePose(obj) {
  if (!obj) return;
  obj.userData._basePos = obj.position.clone();
  obj.userData._baseRot = obj.rotation.clone();
  obj.userData._baseScale = obj.scale.clone();
}

export function registerAnimLimbs(animParts, { armL, armR, legL, legR, earL, earR } = {}) {
  if (armL) { recordBasePose(armL); animParts.armL = armL; }
  if (armR) { recordBasePose(armR); animParts.armR = armR; }
  if (legL) { recordBasePose(legL); animParts.legL = legL; }
  if (legR) { recordBasePose(legR); animParts.legR = legR; }
  if (earL) { recordBasePose(earL); animParts.earL = earL; }
  if (earR) { recordBasePose(earR); animParts.earR = earR; }
}

// pokemon-3d-ext-a.js / pokemon-3d-ext-b.js 주입용 공용 헬퍼 계약 (12키 100% 보존)
export const CATALOG_HELPERS = {
  celMat,
  addOutline,
  addPart,
  addMirror,
  addExpressiveEyes,
  addWavyMouth,
  addSmileArc,
  createTaperedTubeGeometry,
  createChibiTorsoGeometry,
  makeBaseRig,
  recordBasePose,
  registerAnimLimbs
};

export function disposePokemon3D(root) {
  const target = (root && root.group && typeof root.group.traverse === 'function') ? root.group : root;
  if (!target || typeof target.traverse !== 'function') return;

  const seenGeo = new Set();
  const seenMat = new Set();
  const seenTex = new Set();

  target.traverse((obj) => {
    if (obj.geometry && !seenGeo.has(obj.geometry)) {
      seenGeo.add(obj.geometry);
      if (!obj.geometry.userData || (!obj.geometry.userData._sharedGeo && !obj.geometry.userData.shared)) {
        try { obj.geometry.dispose(); } catch (_) {}
      }
    }
    const mats = Array.isArray(obj.material) ? obj.material : (obj.material ? [obj.material] : []);
    for (const m of mats) {
      if (!m || seenMat.has(m)) continue;
      seenMat.add(m);
      if (m.userData && (m.userData._sharedMat || m.userData.shared)) continue;

      const texKeys = ['map', 'gradientMap', 'emissiveMap', 'alphaMap', 'roughnessMap', 'metalnessMap'];
      for (const k of texKeys) {
        const tex = m[k];
        if (tex && !seenTex.has(tex)) {
          seenTex.add(tex);
          if (!tex.userData || (!tex.userData._sharedTex && !tex.userData.shared)) {
            try { tex.dispose(); } catch (_) {}
          }
        }
      }
      try { m.dispose(); } catch (_) {}
    }
  });
}
