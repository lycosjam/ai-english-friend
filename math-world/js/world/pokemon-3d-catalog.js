/* =========================================================
   js/world/pokemon-3d-catalog.js · 허브 섬 다마고치 3D 포켓몬 카탈로그 (6계열 14종)
   - 모바일 GPU 최적화: 3단계 셀 셰이딩 DataTexture + 공용 BackSide 외곽선 머티리얼 1회 생성
   - 치비 비율(높이 1.05 ~ 1.65m), 발바닥 y = 0 정렬, 정면 +Z 방향
   - 피카츄(25·26), 개굴닌자(656·657·658), 리자몽(4·5·6), 루카리오(447·448),
     에이스번(813·814·815), 메타몽(132)
   ========================================================= */
import * as THREE from '../../vendor/three.module.js';

export const CURATED_EGG_POOL = [656, 4, 447, 813, 132];
export const POKEMON_3D_IDS = new Set([
  25, 26,
  656, 657, 658,
  4, 5, 6,
  447, 448,
  813, 814, 815,
  132
]);

/* ---------- 1. 공용 셀 셰이딩 그라디언트 & 외곽선 재질 (1회 생성 · dispose 보호) ---------- */
function createCelGradientTexture() {
  // 3단계 툰 음영 (어두움 · 중간 · 밝음) - RGBAFormat으로 모든 Three.js 버전 호환
  const data = new Uint8Array([
    115, 115, 115, 255,
    196, 196, 196, 255,
    255, 255, 255, 255
  ]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  tex.userData = { _sharedTex: true };
  return tex;
}

const CEL_GRADIENT = createCelGradientTexture();

const OUTLINE_MAT = new THREE.MeshBasicMaterial({
  color: 0x1A1829,
  side: THREE.BackSide
});
OUTLINE_MAT.userData = { _sharedMat: true };

/* ---------- 2. 머티리얼 & 파츠 조립 헬퍼 ---------- */
function celMat(color, opts = {}) {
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

function addOutline(mesh, scale = 1.07) {
  if (!mesh || !mesh.geometry) return null;
  const outline = new THREE.Mesh(mesh.geometry, OUTLINE_MAT);
  outline.scale.setScalar(scale);
  outline.castShadow = false;
  outline.receiveShadow = false;
  outline.userData._isOutline = true;
  mesh.add(outline);
  return outline;
}

function addPart(parent, geo, mat, opts = {}) {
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
    addOutline(mesh, typeof opts.outline === 'number' ? opts.outline : 1.07);
  }
  parent.add(mesh);
  return mesh;
}

function addMirror(parent, geoFn, mat, opts = {}) {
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

function addCuteEyes(parent, {
  x = 0.14,
  y = 0.92,
  z = 0.30,
  radius = 0.058,
  irisColor = 0x1A1829,
  shine = true,
  scale = [1, 1.12, 0.55]
} = {}) {
  const eyeMat = celMat(irisColor, { unlit: true });
  const shineMat = shine ? celMat(0xFFFFFF, { unlit: true }) : null;
  for (const s of [-1, 1]) {
    addPart(parent, new THREE.SphereGeometry(radius, 10, 8), eyeMat, {
      pos: [s * x, y, z],
      scale,
      outline: false,
      castShadow: false
    });
    if (shine) {
      addPart(parent, new THREE.SphereGeometry(radius * 0.36, 8, 6), shineMat, {
        pos: [s * x + s * radius * 0.24, y + radius * 0.32, z + radius * 0.48],
        scale: [1, 1, 0.5],
        outline: false,
        castShadow: false
      });
    }
  }
}

function makeBaseRig(name) {
  const group = new THREE.Group();
  group.name = name;
  const body = new THREE.Group();
  body.name = name + '_Body';
  group.add(body);
  return { group, body, animParts: { body } };
}

function recordBasePose(obj) {
  if (!obj) return;
  obj.userData._basePos = obj.position.clone();
  obj.userData._baseRot = obj.rotation.clone();
  obj.userData._baseScale = obj.scale.clone();
}

/* ---------- 3. 포켓몬 14종 개별 빌더 ---------- */

// #25 피카츄
function buildPikachu() {
  const { group, body, animParts } = makeBaseRig('Poke3D_25_Pikachu');
  const yellow = celMat(0xFACC15);
  const dark = celMat(0x1A1829);
  const red = celMat(0xEF4444);
  const brown = celMat(0x92400E);

  // 발 & 다리
  addMirror(body, () => new THREE.SphereGeometry(0.11, 10, 8), yellow, {
    pos: [0.16, 0.08, 0.05], scale: [0.95, 0.72, 1.45]
  });
  // 둥근 몸통
  addPart(body, new THREE.SphereGeometry(0.32, 14, 12), yellow, {
    pos: [0, 0.38, 0], scale: [0.95, 1.05, 0.9]
  });
  // 등 갈색 줄무늬 2개
  addPart(body, new THREE.BoxGeometry(0.32, 0.075, 0.08), brown, {
    pos: [0, 0.44, -0.26], outline: false
  });
  addPart(body, new THREE.BoxGeometry(0.34, 0.075, 0.08), brown, {
    pos: [0, 0.28, -0.27], outline: false
  });
  // 짧은 팔
  addMirror(body, () => new THREE.SphereGeometry(0.095, 10, 8), yellow, {
    pos: [0.29, 0.45, 0.12], rot: [0.3, 0, -0.4], scale: [0.85, 1.3, 0.85]
  });
  // 머리
  addPart(body, new THREE.SphereGeometry(0.30, 14, 12), yellow, {
    pos: [0, 0.78, 0.03], scale: [1.04, 0.94, 0.96]
  });
  // 뾰족 귀 + 까만 끝
  for (const s of [-1, 1]) {
    const earPivot = new THREE.Group();
    earPivot.position.set(s * 0.19, 0.99, -0.02);
    earPivot.rotation.set(-0.08, 0, -s * 0.42);
    addPart(earPivot, new THREE.ConeGeometry(0.085, 0.34, 10), yellow, {
      pos: [0, 0.14, 0]
    });
    addPart(earPivot, new THREE.ConeGeometry(0.055, 0.15, 10), dark, {
      pos: [0, 0.28, 0], outline: false
    });
    body.add(earPivot);
  }
  // 얼굴: 눈, 빨간 볼, 코, 입
  addCuteEyes(body, { x: 0.12, y: 0.82, z: 0.29, radius: 0.055 });
  addMirror(body, () => new THREE.SphereGeometry(0.068, 10, 8), red, {
    pos: [0.19, 0.73, 0.25], scale: [1.0, 0.9, 0.55], outline: false, castShadow: false
  });
  addPart(body, new THREE.SphereGeometry(0.022, 8, 6), dark, {
    pos: [0, 0.78, 0.315], outline: false, castShadow: false
  });
  addPart(body, new THREE.BoxGeometry(0.09, 0.02, 0.02), dark, {
    pos: [0, 0.725, 0.305], outline: false, castShadow: false
  });

  // 지그재그 번개 꼬리
  const tail = new THREE.Group();
  tail.position.set(0, 0.26, -0.28);
  addPart(tail, new THREE.BoxGeometry(0.06, 0.18, 0.10), brown, {
    pos: [0, 0.07, -0.06], rot: [-0.45, 0, 0]
  });
  addPart(tail, new THREE.BoxGeometry(0.055, 0.24, 0.12), yellow, {
    pos: [0, 0.23, -0.15], rot: [0.45, 0, 0]
  });
  addPart(tail, new THREE.BoxGeometry(0.055, 0.32, 0.20), yellow, {
    pos: [0, 0.44, -0.22], rot: [-0.35, 0, 0]
  });
  body.add(tail);
  recordBasePose(tail);
  animParts.tail = tail;

  return { group, animParts, animStyle: 'normal', baseHeight: 1.28 };
}

// #26 라이츄
function buildRaichu() {
  const { group, body, animParts } = makeBaseRig('Poke3D_26_Raichu');
  const orange = celMat(0xF59E0B);
  const belly = celMat(0xFFFBEB);
  const brown = celMat(0x78350F);
  const cheekYellow = celMat(0xFDE047);
  const dark = celMat(0x1A1829);

  // 갈색 발
  addMirror(body, () => new THREE.SphereGeometry(0.13, 10, 8), brown, {
    pos: [0.19, 0.09, 0.08], scale: [0.95, 0.68, 1.65]
  });
  // 통통한 몸통 + 하얀 배
  addPart(body, new THREE.SphereGeometry(0.38, 14, 12), orange, {
    pos: [0, 0.46, 0], scale: [1.0, 1.1, 0.92]
  });
  addPart(body, new THREE.SphereGeometry(0.28, 12, 10), belly, {
    pos: [0, 0.44, 0.18], scale: [0.92, 1.02, 0.65], outline: false
  });
  // 갈색 앞발(팔)
  addMirror(body, () => new THREE.SphereGeometry(0.10, 10, 8), brown, {
    pos: [0.34, 0.56, 0.15], rot: [0.4, 0, -0.35], scale: [0.85, 1.35, 0.85]
  });
  // 머리
  addPart(body, new THREE.SphereGeometry(0.32, 14, 12), orange, {
    pos: [0, 0.94, 0.04], scale: [1.06, 0.94, 0.96]
  });
  // 말린 갈색 귀 + 노란 안쪽
  for (const s of [-1, 1]) {
    const ear = new THREE.Group();
    ear.position.set(s * 0.25, 1.14, 0);
    ear.rotation.set(0, 0, -s * 0.55);
    addPart(ear, new THREE.ConeGeometry(0.11, 0.34, 10), brown, { pos: [0, 0.14, 0] });
    addPart(ear, new THREE.TorusGeometry(0.08, 0.038, 8, 14, Math.PI * 1.45), brown, {
      pos: [s * 0.08, 0.26, 0], rot: [0, 0, s * 0.4]
    });
    addPart(ear, new THREE.SphereGeometry(0.055, 8, 6), cheekYellow, {
      pos: [s * 0.04, 0.19, 0.04], outline: false
    });
    body.add(ear);
  }
  // 얼굴
  addCuteEyes(body, { x: 0.13, y: 0.98, z: 0.32, radius: 0.055 });
  addMirror(body, () => new THREE.SphereGeometry(0.075, 10, 8), cheekYellow, {
    pos: [0.21, 0.89, 0.26], scale: [1.0, 0.9, 0.55], outline: false, castShadow: false
  });
  addPart(body, new THREE.SphereGeometry(0.026, 8, 6), dark, {
    pos: [0, 0.93, 0.34], outline: false, castShadow: false
  });
  addPart(body, new THREE.BoxGeometry(0.10, 0.022, 0.02), dark, {
    pos: [0, 0.87, 0.33], outline: false, castShadow: false
  });

  // 긴 채찍 꼬리 + 끝 노란 번개 날개
  const tail = new THREE.Group();
  tail.position.set(0, 0.28, -0.32);
  addPart(tail, new THREE.CylinderGeometry(0.032, 0.042, 0.46, 8), brown, {
    pos: [0, 0.14, -0.20], rot: [-0.9, 0, 0]
  });
  addPart(tail, new THREE.CylinderGeometry(0.028, 0.032, 0.46, 8), brown, {
    pos: [0, 0.44, -0.34], rot: [0.25, 0, 0]
  });
  addPart(tail, new THREE.ConeGeometry(0.18, 0.34, 4), cheekYellow, {
    pos: [0, 0.72, -0.32], rot: [0.15, Math.PI / 4, -0.25], scale: [0.35, 1.15, 1.0]
  });
  body.add(tail);
  recordBasePose(tail);
  animParts.tail = tail;

  return { group, animParts, animStyle: 'normal', baseHeight: 1.46 };
}

// #656 개구마르
function buildFroakie() {
  const { group, body, animParts } = makeBaseRig('Poke3D_656_Froakie');
  const sky = celMat(0x38BDF8);
  const deepBlue = celMat(0x0284C7);
  const foam = celMat(0xF8FAFC);
  const eyeYellow = celMat(0xFDE047);
  const dark = celMat(0x1A1829);

  // 웅크린 개구리 뒷다리 & 물갈퀴 발
  addMirror(body, () => new THREE.SphereGeometry(0.13, 10, 8), sky, {
    pos: [0.22, 0.16, -0.02], scale: [0.85, 0.85, 1.25]
  });
  addMirror(body, () => new THREE.SphereGeometry(0.095, 10, 8), deepBlue, {
    pos: [0.22, 0.06, 0.12], scale: [1.1, 0.5, 1.4]
  });
  // 몸통
  addPart(body, new THREE.SphereGeometry(0.27, 14, 12), sky, {
    pos: [0, 0.32, 0], scale: [1.05, 0.92, 1.0]
  });
  // 앞발
  addMirror(body, () => new THREE.CylinderGeometry(0.048, 0.052, 0.24, 8), sky, {
    pos: [0.16, 0.15, 0.21], rot: [0.25, 0, -0.15]
  });
  // 목·등 하얀 뭉게거품 (케로무스)
  const foamCoords = [
    [0, 0.46, 0.22, 0.14],
    [-0.17, 0.46, 0.16, 0.13],
    [0.17, 0.46, 0.16, 0.13],
    [-0.24, 0.45, -0.02, 0.13],
    [0.24, 0.45, -0.02, 0.13],
    [-0.15, 0.46, -0.22, 0.14],
    [0.15, 0.46, -0.22, 0.14],
    [0, 0.44, -0.27, 0.15],
    [0, 0.30, -0.26, 0.13]
  ];
  for (const [fx, fy, fz, fr] of foamCoords) {
    addPart(body, new THREE.SphereGeometry(fr, 10, 8), foam, {
      pos: [fx, fy, fz], outline: 1.06
    });
  }
  // 머리
  addPart(body, new THREE.SphereGeometry(0.28, 14, 12), sky, {
    pos: [0, 0.68, 0.05], scale: [1.1, 0.88, 0.98]
  });
  // 흰 코줄
  addPart(body, new THREE.BoxGeometry(0.07, 0.14, 0.05), foam, {
    pos: [0, 0.78, 0.30], outline: false
  });
  // 머리 위 큰 노란 눈 2개
  addMirror(body, () => new THREE.SphereGeometry(0.135, 12, 10), eyeYellow, {
    pos: [0.16, 0.91, 0.14], scale: [0.95, 1.05, 0.95]
  });
  addCuteEyes(body, { x: 0.16, y: 0.91, z: 0.25, radius: 0.062 });
  // 미소 입
  addPart(body, new THREE.BoxGeometry(0.16, 0.024, 0.02), dark, {
    pos: [0, 0.62, 0.32], outline: false, castShadow: false
  });

  return { group, animParts, animStyle: 'normal', baseHeight: 1.12 };
}

// #657 개굴반장
function buildFrogadier() {
  const { group, body, animParts } = makeBaseRig('Poke3D_657_Frogadier');
  const blue = celMat(0x2563EB);
  const lightBlue = celMat(0x60A5FA);
  const navy = celMat(0x1E3A8A);
  const foam = celMat(0xF8FAFC);
  const eyeYellow = celMat(0xFDE047);

  // 다리 & 허벅지
  addMirror(body, () => new THREE.CylinderGeometry(0.065, 0.075, 0.34, 8), blue, {
    pos: [0.17, 0.18, 0]
  });
  addMirror(body, () => new THREE.SphereGeometry(0.12, 10, 8), navy, {
    pos: [0.19, 0.36, 0.02], scale: [0.95, 1.1, 1.15]
  });
  addMirror(body, () => new THREE.SphereGeometry(0.095, 10, 8), lightBlue, {
    pos: [0.18, 0.06, 0.10], scale: [1.0, 0.55, 1.45]
  });
  // 날렵한 몸통
  addPart(body, new THREE.CylinderGeometry(0.18, 0.23, 0.44, 12), blue, {
    pos: [0, 0.56, 0]
  });
  addPart(body, new THREE.SphereGeometry(0.17, 10, 8), lightBlue, {
    pos: [0, 0.55, 0.12], scale: [0.95, 1.15, 0.65], outline: false
  });
  // 팔
  addMirror(body, () => new THREE.CylinderGeometry(0.05, 0.06, 0.32, 8), blue, {
    pos: [0.27, 0.56, 0.08], rot: [0.35, 0, -0.45]
  });
  // 풍성한 하얀 거품 머플러
  const scarf = [
    [0, 0.78, 0.20, 0.13], [-0.16, 0.79, 0.15, 0.13], [0.16, 0.79, 0.15, 0.13],
    [-0.24, 0.79, 0, 0.13], [0.24, 0.79, 0, 0.13],
    [-0.15, 0.80, -0.18, 0.14], [0.15, 0.80, -0.18, 0.14], [0, 0.80, -0.22, 0.15]
  ];
  for (const [fx, fy, fz, fr] of scarf) {
    addPart(body, new THREE.SphereGeometry(fr, 10, 8), foam, { pos: [fx, fy, fz] });
  }
  // 머리
  addPart(body, new THREE.SphereGeometry(0.24, 14, 12), blue, {
    pos: [0, 1.01, 0.04], scale: [1.05, 0.92, 1.02]
  });
  // 3갈래 진파랑 볏
  addPart(body, new THREE.ConeGeometry(0.085, 0.30, 8), navy, {
    pos: [0, 1.24, -0.08], rot: [-0.55, 0, 0]
  });
  addMirror(body, () => new THREE.ConeGeometry(0.07, 0.26, 8), navy, {
    pos: [0.15, 1.18, -0.06], rot: [-0.45, 0, -0.5]
  });
  // 날카로운 노란 눈
  addMirror(body, () => new THREE.SphereGeometry(0.09, 10, 8), eyeYellow, {
    pos: [0.12, 1.05, 0.22], scale: [1.1, 0.85, 0.6], outline: false
  });
  addCuteEyes(body, { x: 0.12, y: 1.05, z: 0.26, radius: 0.046 });

  return { group, animParts, animStyle: 'normal', baseHeight: 1.38 };
}

// #658 개굴닌자
function buildGreninja() {
  const { group, body, animParts } = makeBaseRig('Poke3D_658_Greninja');
  const navy = celMat(0x1E3A8A);
  const cream = celMat(0xFEF3C7);
  const pink = celMat(0xF472B6);
  const crimson = celMat(0xDC2626);
  const white = celMat(0xFFFFFF);
  const shurikenMat = celMat(0x38BDF8, {
    emissive: 0x0EA5E9,
    emissiveIntensity: 0.75,
    transparent: true,
    opacity: 0.80,
    side: THREE.DoubleSide
  });

  // 닌자 다리 (무릎에 밝은 포인트)
  addMirror(body, () => new THREE.CylinderGeometry(0.065, 0.075, 0.44, 8), navy, {
    pos: [0.18, 0.24, 0], rot: [0.06, 0, -0.08]
  });
  addMirror(body, () => new THREE.SphereGeometry(0.11, 10, 8), navy, {
    pos: [0.20, 0.46, 0.04], scale: [0.9, 1.2, 1.15]
  });
  addMirror(body, () => new THREE.SphereGeometry(0.06, 8, 6), cream, {
    pos: [0.20, 0.40, 0.13], outline: false
  });
  addMirror(body, () => new THREE.SphereGeometry(0.095, 10, 8), navy, {
    pos: [0.19, 0.06, 0.11], scale: [1.0, 0.5, 1.5]
  });

  // 날렵한 몸통 + 크림색 가슴
  addPart(body, new THREE.CylinderGeometry(0.17, 0.22, 0.48, 12), navy, {
    pos: [0, 0.72, 0]
  });
  addPart(body, new THREE.SphereGeometry(0.16, 10, 8), cream, {
    pos: [0, 0.71, 0.12], scale: [0.95, 1.15, 0.6], outline: false
  });
  // 팔
  addMirror(body, () => new THREE.CylinderGeometry(0.048, 0.058, 0.38, 8), navy, {
    pos: [0.28, 0.70, 0.08], rot: [0.35, 0, -0.5]
  });
  // 분홍색 혀 머플러 (목 둘레 + 뒤로 휘날리는 자락)
  addPart(body, new THREE.TorusGeometry(0.21, 0.072, 10, 18), pink, {
    pos: [0, 0.96, 0.02], rot: [Math.PI / 2, 0, 0]
  });
  const tail = new THREE.Group();
  tail.position.set(0.08, 0.96, -0.18);
  addPart(tail, new THREE.BoxGeometry(0.14, 0.065, 0.48), pink, {
    pos: [0, -0.05, -0.22], rot: [-0.28, 0.12, 0]
  });
  addPart(tail, new THREE.BoxGeometry(0.11, 0.055, 0.28), pink, {
    pos: [0.03, -0.16, -0.52], rot: [-0.45, 0.18, 0]
  });
  body.add(tail);
  recordBasePose(tail);
  animParts.tail = tail;

  // 머리 + 뾰족한 양쪽 귀 지느러미 + 중앙 볏
  addPart(body, new THREE.SphereGeometry(0.23, 14, 12), navy, {
    pos: [0, 1.16, 0.04], scale: [1.05, 0.92, 1.05]
  });
  addPart(body, new THREE.ConeGeometry(0.075, 0.34, 8), navy, {
    pos: [0, 1.38, -0.08], rot: [-0.65, 0, 0]
  });
  addMirror(body, () => new THREE.ConeGeometry(0.095, 0.38, 8), navy, {
    pos: [0.24, 1.24, -0.02], rot: [-0.25, 0, -1.05], scale: [0.65, 1.0, 1.1]
  });
  addMirror(body, () => new THREE.ConeGeometry(0.055, 0.24, 8), cream, {
    pos: [0.22, 1.22, 0.04], rot: [-0.2, 0, -1.0], outline: false
  });
  // 날카로운 닌자 눈
  addMirror(body, () => new THREE.BoxGeometry(0.11, 0.065, 0.04), white, {
    pos: [0.11, 1.19, 0.24], rot: [0, 0, -0.22], outline: false
  });
  addCuteEyes(body, { x: 0.11, y: 1.19, z: 0.26, radius: 0.038, irisColor: 0xDC2626 });

  // 등 뒤 반투명 하늘색 회전 물수리검 (animParts.prop)
  const shuriken = new THREE.Group();
  shuriken.position.set(0, 0.84, -0.34);
  shuriken.userData.propType = 'shuriken';
  addPart(shuriken, new THREE.TorusGeometry(0.18, 0.035, 8, 16), shurikenMat, {
    outline: false, castShadow: false
  });
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    addPart(shuriken, new THREE.ConeGeometry(0.095, 0.32, 4), shurikenMat, {
      pos: [Math.cos(a) * 0.28, Math.sin(a) * 0.28, 0],
      rot: [0, 0, a - Math.PI / 2],
      scale: [0.85, 1.0, 0.28],
      outline: false,
      castShadow: false
    });
  }
  body.add(shuriken);
  recordBasePose(shuriken);
  animParts.prop = shuriken;

  return { group, animParts, animStyle: 'normal', baseHeight: 1.56 };
}

// 공용 꼬리 불꽃 생성 헬퍼 (파이리·리자드·리자몽)
function buildFlameTip(scale = 1.0) {
  const flame = new THREE.Group();
  const outerMat = celMat(0xF97316, {
    emissive: 0xEA580C,
    emissiveIntensity: 0.95,
    unlit: true
  });
  const innerMat = celMat(0xFEF08A, {
    emissive: 0xFACC15,
    emissiveIntensity: 1.0,
    unlit: true
  });
  addPart(flame, new THREE.ConeGeometry(0.12 * scale, 0.30 * scale, 10), outerMat, {
    pos: [0, 0.14 * scale, 0], outline: false, castShadow: false
  });
  addPart(flame, new THREE.SphereGeometry(0.11 * scale, 10, 8), outerMat, {
    pos: [0, 0.04 * scale, 0], outline: false, castShadow: false
  });
  addPart(flame, new THREE.ConeGeometry(0.068 * scale, 0.20 * scale, 8), innerMat, {
    pos: [0, 0.10 * scale, 0.02 * scale], outline: false, castShadow: false
  });
  recordBasePose(flame);
  return flame;
}

// #4 파이리
function buildCharmander() {
  const { group, body, animParts } = makeBaseRig('Poke3D_4_Charmander');
  const orange = celMat(0xF97316);
  const cream = celMat(0xFEF3C7);
  const dark = celMat(0x1A1829);

  // 다리 & 발
  addMirror(body, () => new THREE.SphereGeometry(0.115, 10, 8), orange, {
    pos: [0.16, 0.10, 0.04], scale: [0.95, 0.85, 1.3]
  });
  // 몸통 & 크림색 배
  addPart(body, new THREE.SphereGeometry(0.30, 14, 12), orange, {
    pos: [0, 0.40, 0], scale: [0.94, 1.08, 0.92]
  });
  addPart(body, new THREE.SphereGeometry(0.22, 12, 10), cream, {
    pos: [0, 0.38, 0.14], scale: [0.9, 1.05, 0.62], outline: false
  });
  // 짧은 공룡 팔
  addMirror(body, () => new THREE.SphereGeometry(0.085, 10, 8), orange, {
    pos: [0.27, 0.47, 0.14], rot: [0.4, 0, -0.35], scale: [0.85, 1.25, 0.85]
  });
  // 머리 & 주둥이
  addPart(body, new THREE.SphereGeometry(0.27, 14, 12), orange, {
    pos: [0, 0.82, 0.05], scale: [0.98, 0.96, 1.04]
  });
  addPart(body, new THREE.SphereGeometry(0.14, 10, 8), orange, {
    pos: [0, 0.77, 0.24], scale: [1.15, 0.78, 0.92]
  });
  // 눈 & 미소
  addCuteEyes(body, { x: 0.115, y: 0.86, z: 0.28, radius: 0.055, irisColor: 0x0F766E });
  addPart(body, new THREE.BoxGeometry(0.12, 0.02, 0.02), dark, {
    pos: [0, 0.73, 0.36], outline: false, castShadow: false
  });

  // 꼬리 + 발광 불꽃
  const tail = new THREE.Group();
  tail.position.set(0, 0.22, -0.25);
  addPart(tail, new THREE.ConeGeometry(0.11, 0.46, 10), orange, {
    pos: [0, 0.10, -0.18], rot: [-1.05, 0, 0]
  });
  const flame = buildFlameTip(0.92);
  flame.position.set(0, 0.24, -0.38);
  tail.add(flame);
  body.add(tail);
  recordBasePose(tail);
  animParts.tail = tail;
  animParts.flame = flame;

  return { group, animParts, animStyle: 'normal', baseHeight: 1.16 };
}

// #5 리자드
function buildCharmeleon() {
  const { group, body, animParts } = makeBaseRig('Poke3D_5_Charmeleon');
  const crimson = celMat(0xDC2626);
  const cream = celMat(0xFEF3C7);
  const claw = celMat(0xF8FAFC);

  // 다리 & 발톱
  addMirror(body, () => new THREE.CylinderGeometry(0.08, 0.095, 0.28, 10), crimson, {
    pos: [0.18, 0.16, 0.02]
  });
  addMirror(body, () => new THREE.SphereGeometry(0.11, 10, 8), crimson, {
    pos: [0.18, 0.07, 0.10], scale: [1.0, 0.65, 1.35]
  });
  addMirror(body, () => new THREE.ConeGeometry(0.032, 0.09, 6), claw, {
    pos: [0.18, 0.06, 0.23], rot: [Math.PI / 2, 0, 0], outline: false
  });
  // 몸통 & 크림 배
  addPart(body, new THREE.SphereGeometry(0.32, 14, 12), crimson, {
    pos: [0, 0.52, 0], scale: [0.95, 1.15, 0.92]
  });
  addPart(body, new THREE.SphereGeometry(0.24, 12, 10), cream, {
    pos: [0, 0.50, 0.15], scale: [0.9, 1.08, 0.62], outline: false
  });
  // 팔
  addMirror(body, () => new THREE.CylinderGeometry(0.055, 0.065, 0.30, 8), crimson, {
    pos: [0.30, 0.58, 0.12], rot: [0.45, 0, -0.45]
  });
  // 머리 + 주둥이 + 뒤로 뻗은 뿔 1개
  addPart(body, new THREE.SphereGeometry(0.27, 14, 12), crimson, {
    pos: [0, 0.98, 0.06], scale: [0.95, 0.94, 1.08]
  });
  addPart(body, new THREE.BoxGeometry(0.22, 0.16, 0.24), crimson, {
    pos: [0, 0.93, 0.26]
  });
  addPart(body, new THREE.ConeGeometry(0.095, 0.32, 8), crimson, {
    pos: [0, 1.16, -0.14], rot: [-1.05, 0, 0]
  });
  // 날카로운 눈
  addCuteEyes(body, { x: 0.115, y: 1.02, z: 0.29, radius: 0.052, irisColor: 0x0F766E });

  // 꼬리 + 더 커진 발광 불꽃
  const tail = new THREE.Group();
  tail.position.set(0, 0.26, -0.26);
  addPart(tail, new THREE.ConeGeometry(0.125, 0.56, 10), crimson, {
    pos: [0, 0.12, -0.22], rot: [-1.05, 0, 0]
  });
  const flame = buildFlameTip(1.18);
  flame.position.set(0, 0.30, -0.46);
  tail.add(flame);
  body.add(tail);
  recordBasePose(tail);
  animParts.tail = tail;
  animParts.flame = flame;

  return { group, animParts, animStyle: 'normal', baseHeight: 1.36 };
}

// #6 리자몽
function buildCharizard() {
  const { group, body, animParts } = makeBaseRig('Poke3D_6_Charizard');
  const orange = celMat(0xF97316);
  const cream = celMat(0xFEF3C7);
  const teal = celMat(0x0D9488);
  const claw = celMat(0xF8FAFC);

  // 듬직한 드래곤 다리 & 발톱
  addMirror(body, () => new THREE.CylinderGeometry(0.10, 0.11, 0.30, 10), orange, {
    pos: [0.21, 0.18, 0.02]
  });
  addMirror(body, () => new THREE.SphereGeometry(0.13, 10, 8), orange, {
    pos: [0.21, 0.08, 0.11], scale: [1.05, 0.65, 1.4]
  });
  addMirror(body, () => new THREE.ConeGeometry(0.036, 0.10, 6), claw, {
    pos: [0.21, 0.07, 0.27], rot: [Math.PI / 2, 0, 0], outline: false
  });
  // 몸통 & 크림색 배
  addPart(body, new THREE.SphereGeometry(0.39, 14, 12), orange, {
    pos: [0, 0.56, 0], scale: [1.02, 1.12, 0.96]
  });
  addPart(body, new THREE.SphereGeometry(0.30, 12, 10), cream, {
    pos: [0, 0.52, 0.18], scale: [0.95, 1.06, 0.65], outline: false
  });
  // 팔
  addMirror(body, () => new THREE.CylinderGeometry(0.06, 0.07, 0.32, 8), orange, {
    pos: [0.36, 0.72, 0.14], rot: [0.45, 0, -0.45]
  });
  // 목 & 드래곤 머리 + 뿔 2개
  addPart(body, new THREE.CylinderGeometry(0.14, 0.18, 0.30, 10), orange, {
    pos: [0, 1.02, 0.04], rot: [0.12, 0, 0]
  });
  addPart(body, new THREE.SphereGeometry(0.25, 14, 12), orange, {
    pos: [0, 1.24, 0.09], scale: [0.96, 0.90, 1.12]
  });
  addPart(body, new THREE.BoxGeometry(0.24, 0.16, 0.26), orange, {
    pos: [0, 1.18, 0.30]
  });
  addMirror(body, () => new THREE.ConeGeometry(0.068, 0.34, 8), orange, {
    pos: [0.12, 1.42, -0.10], rot: [-0.95, 0, -0.18]
  });
  addCuteEyes(body, { x: 0.11, y: 1.28, z: 0.31, radius: 0.048, irisColor: 0x0F766E });

  // 큰 양쪽 드래곤 날개 (바깥 주황 프레임 + 안쪽 청록 막)
  function buildWing(side) {
    const wing = new THREE.Group();
    wing.position.set(side * 0.26, 0.88, -0.20);
    wing.rotation.set(0.08, side * 0.28, side * 0.12);
    // 바깥 프레임 막대
    addPart(wing, new THREE.BoxGeometry(0.68, 0.08, 0.07), orange, {
      pos: [side * 0.34, 0.24, -0.02], rot: [0, 0, side * 0.42]
    });
    addPart(wing, new THREE.BoxGeometry(0.08, 0.56, 0.06), orange, {
      pos: [side * 0.62, 0.06, -0.04], rot: [0, 0, side * 0.18]
    });
    // 청록색 안쪽 날개 막
    addPart(wing, new THREE.BoxGeometry(0.62, 0.50, 0.035), teal, {
      pos: [side * 0.34, 0.06, -0.01], rot: [0, 0, side * 0.18]
    });
    recordBasePose(wing);
    return wing;
  }
  const wingL = buildWing(-1);
  const wingR = buildWing(1);
  body.add(wingL, wingR);
  animParts.wingL = wingL;
  animParts.wingR = wingR;

  // 굵은 꼬리 + 활활 타는 불꽃
  const tail = new THREE.Group();
  tail.position.set(0, 0.28, -0.32);
  addPart(tail, new THREE.ConeGeometry(0.15, 0.68, 10), orange, {
    pos: [0, 0.12, -0.28], rot: [-1.1, 0, 0]
  });
  const flame = buildFlameTip(1.38);
  flame.position.set(0, 0.32, -0.56);
  tail.add(flame);
  body.add(tail);
  recordBasePose(tail);
  animParts.tail = tail;
  animParts.flame = flame;

  return { group, animParts, animStyle: 'normal', baseHeight: 1.62 };
}

// #447 리오르
function buildRiolu() {
  const { group, body, animParts } = makeBaseRig('Poke3D_447_Riolu');
  const blue = celMat(0x2563EB);
  const dark = celMat(0x1E293B);
  const yellow = celMat(0xFACC15);

  // 검은 다리 + 파란 허벅지
  addMirror(body, () => new THREE.CylinderGeometry(0.065, 0.075, 0.28, 8), dark, {
    pos: [0.14, 0.15, 0]
  });
  addMirror(body, () => new THREE.SphereGeometry(0.095, 10, 8), dark, {
    pos: [0.14, 0.06, 0.08], scale: [0.95, 0.6, 1.35]
  });
  addMirror(body, () => new THREE.SphereGeometry(0.11, 10, 8), blue, {
    pos: [0.15, 0.31, 0], scale: [0.95, 1.15, 1.0]
  });
  // 검은 몸통 + 파란 팔
  addPart(body, new THREE.CylinderGeometry(0.16, 0.20, 0.36, 12), dark, {
    pos: [0, 0.48, 0]
  });
  addMirror(body, () => new THREE.CylinderGeometry(0.052, 0.06, 0.28, 8), blue, {
    pos: [0.24, 0.48, 0.08], rot: [0.35, 0, -0.45]
  });
  // 노란 목 카라
  addPart(body, new THREE.TorusGeometry(0.17, 0.052, 8, 16), yellow, {
    pos: [0, 0.67, 0], rot: [Math.PI / 2, 0, 0]
  });
  // 파란 머리 + 주둥이
  addPart(body, new THREE.SphereGeometry(0.25, 14, 12), blue, {
    pos: [0, 0.89, 0.03], scale: [1.0, 0.96, 1.02]
  });
  addPart(body, new THREE.SphereGeometry(0.11, 10, 8), blue, {
    pos: [0, 0.84, 0.22], scale: [1.1, 0.8, 0.9]
  });
  // 눈 주변 검은 마스크
  addPart(body, new THREE.BoxGeometry(0.38, 0.13, 0.14), dark, {
    pos: [0, 0.92, 0.19], outline: false
  });
  addCuteEyes(body, { x: 0.105, y: 0.92, z: 0.265, radius: 0.048, irisColor: 0xEF4444 });
  // 짧은 강아지 귀 + 뒤 오라 장식
  addMirror(body, () => new THREE.ConeGeometry(0.075, 0.22, 8), blue, {
    pos: [0.16, 1.10, 0.02], rot: [0.1, 0, -0.25]
  });
  addMirror(body, () => new THREE.SphereGeometry(0.065, 8, 6), dark, {
    pos: [0.14, 0.85, -0.18], scale: [0.8, 1.3, 0.9]
  });
  // 작은 파란 꼬리
  const tail = new THREE.Group();
  tail.position.set(0, 0.30, -0.19);
  addPart(tail, new THREE.ConeGeometry(0.075, 0.26, 8), blue, {
    pos: [0, 0.06, -0.10], rot: [-1.0, 0, 0]
  });
  body.add(tail);
  recordBasePose(tail);
  animParts.tail = tail;

  return { group, animParts, animStyle: 'normal', baseHeight: 1.18 };
}

// #448 루카리오
function buildLucario() {
  const { group, body, animParts } = makeBaseRig('Poke3D_448_Lucario');
  const blue = celMat(0x2563EB);
  const dark = celMat(0x1E293B);
  const cream = celMat(0xFEF3C7);
  const silver = celMat(0xE2E8F0);

  // 늘씬한 전사 다리 (검은 하퇴 + 파란 반바지형 허벅지)
  addMirror(body, () => new THREE.CylinderGeometry(0.065, 0.075, 0.42, 8), dark, {
    pos: [0.16, 0.22, 0]
  });
  addMirror(body, () => new THREE.SphereGeometry(0.095, 10, 8), dark, {
    pos: [0.16, 0.06, 0.09], scale: [0.95, 0.55, 1.45]
  });
  addMirror(body, () => new THREE.SphereGeometry(0.145, 12, 10), blue, {
    pos: [0.17, 0.46, 0], scale: [0.95, 1.25, 1.05]
  });
  // 크림색 가슴 털 + 검은 몸통 코어 + 가슴 뾰족 스파이크
  addPart(body, new THREE.CylinderGeometry(0.18, 0.20, 0.46, 12), cream, {
    pos: [0, 0.78, 0]
  });
  addPart(body, new THREE.BoxGeometry(0.32, 0.14, 0.30), dark, {
    pos: [0, 0.98, 0]
  });
  addPart(body, new THREE.ConeGeometry(0.055, 0.18, 8), silver, {
    pos: [0, 0.80, 0.22], rot: [Math.PI / 2, 0, 0]
  });
  // 전사 팔 + 손등 스파이크
  addMirror(body, () => new THREE.CylinderGeometry(0.052, 0.062, 0.36, 8), blue, {
    pos: [0.27, 0.78, 0.08], rot: [0.35, 0, -0.42]
  });
  addMirror(body, () => new THREE.SphereGeometry(0.07, 8, 6), dark, {
    pos: [0.35, 0.63, 0.18]
  });
  addMirror(body, () => new THREE.ConeGeometry(0.028, 0.09, 6), silver, {
    pos: [0.37, 0.65, 0.24], rot: [Math.PI / 2, 0, 0], outline: false
  });
  // 머리 & 늑대 주둥이 + 검은 마스크
  addPart(body, new THREE.SphereGeometry(0.22, 14, 12), blue, {
    pos: [0, 1.18, 0.04], scale: [0.96, 0.96, 1.06]
  });
  addPart(body, new THREE.ConeGeometry(0.11, 0.26, 8), blue, {
    pos: [0, 1.12, 0.24], rot: [Math.PI / 2, 0, 0]
  });
  addPart(body, new THREE.BoxGeometry(0.34, 0.12, 0.14), dark, {
    pos: [0, 1.21, 0.18], outline: false
  });
  addCuteEyes(body, { x: 0.095, y: 1.21, z: 0.25, radius: 0.042, irisColor: 0xEF4444 });
  // 뾰족한 늑대 귀
  addMirror(body, () => new THREE.ConeGeometry(0.075, 0.34, 8), blue, {
    pos: [0.13, 1.46, 0.02], rot: [0.08, 0, -0.18]
  });
  // 뒤로 늘어진 파동 장식 (오라 귀) + 파란 꼬리
  addMirror(body, () => new THREE.CylinderGeometry(0.045, 0.06, 0.34, 8), dark, {
    pos: [0.16, 1.04, -0.18], rot: [0.55, 0, -0.22]
  });
  const tail = new THREE.Group();
  tail.position.set(0, 0.48, -0.20);
  addPart(tail, new THREE.ConeGeometry(0.09, 0.38, 8), blue, {
    pos: [0, 0.04, -0.16], rot: [-1.15, 0, 0]
  });
  body.add(tail);
  recordBasePose(tail);
  animParts.tail = tail;

  return { group, animParts, animStyle: 'normal', baseHeight: 1.58 };
}

// #813 염버니
function buildScorbunny() {
  const { group, body, animParts } = makeBaseRig('Poke3D_813_Scorbunny');
  const white = celMat(0xF8FAFC);
  const orange = celMat(0xF97316);
  const yellow = celMat(0xFACC15);

  // 긴 토끼 발 + 주황 발바닥 패드
  addMirror(body, () => new THREE.CylinderGeometry(0.055, 0.062, 0.26, 8), white, {
    pos: [0.13, 0.16, 0]
  });
  addMirror(body, () => new THREE.SphereGeometry(0.095, 10, 8), white, {
    pos: [0.14, 0.06, 0.09], scale: [0.95, 0.55, 1.65]
  });
  addMirror(body, () => new THREE.BoxGeometry(0.11, 0.03, 0.16), orange, {
    pos: [0.14, 0.025, 0.12], outline: false
  });
  // 몸통 & 주황 목 칼라
  addPart(body, new THREE.SphereGeometry(0.24, 14, 12), white, {
    pos: [0, 0.44, 0], scale: [0.92, 1.12, 0.9]
  });
  addPart(body, new THREE.TorusGeometry(0.17, 0.055, 8, 16), orange, {
    pos: [0, 0.64, 0], rot: [Math.PI / 2, 0, 0]
  });
  // 팔
  addMirror(body, () => new THREE.CylinderGeometry(0.045, 0.052, 0.24, 8), white, {
    pos: [0.23, 0.48, 0.08], rot: [0.35, 0, -0.5]
  });
  // 머리
  addPart(body, new THREE.SphereGeometry(0.24, 14, 12), white, {
    pos: [0, 0.84, 0.03], scale: [1.02, 0.96, 0.96]
  });
  // 끝이 주황색인 긴 토끼 귀
  for (const s of [-1, 1]) {
    const ear = new THREE.Group();
    ear.position.set(s * 0.12, 1.04, 0);
    ear.rotation.set(-0.1, 0, -s * 0.22);
    addPart(ear, new THREE.CylinderGeometry(0.055, 0.065, 0.30, 8), white, { pos: [0, 0.14, 0] });
    addPart(ear, new THREE.ConeGeometry(0.058, 0.16, 8), orange, { pos: [0, 0.35, 0], outline: false });
    body.add(ear);
  }
  // 코 위 노란 반창고 무늬 + 활기찬 눈
  addPart(body, new THREE.BoxGeometry(0.16, 0.065, 0.05), yellow, {
    pos: [0, 0.85, 0.25], outline: false
  });
  addCuteEyes(body, { x: 0.105, y: 0.88, z: 0.24, radius: 0.048, irisColor: 0xDC2626 });

  // 몽실몽실 하얀 토끼 꼬리
  const tail = new THREE.Group();
  tail.position.set(0, 0.32, -0.22);
  addPart(tail, new THREE.SphereGeometry(0.095, 10, 8), white, { pos: [0, 0, -0.05] });
  body.add(tail);
  recordBasePose(tail);
  animParts.tail = tail;

  return { group, animParts, animStyle: 'normal', baseHeight: 1.32 };
}

// #814 래비풋
function buildRaboot() {
  const { group, body, animParts } = makeBaseRig('Poke3D_814_Raboot');
  const charcoal = celMat(0x1F2937);
  const red = celMat(0xEF4444);
  const white = celMat(0xF8FAFC);
  const yellow = celMat(0xFACC15);

  // 하얀 다리 & 붉은 발 포인트
  addMirror(body, () => new THREE.CylinderGeometry(0.06, 0.07, 0.38, 8), white, {
    pos: [0.14, 0.20, 0]
  });
  addMirror(body, () => new THREE.SphereGeometry(0.095, 10, 8), white, {
    pos: [0.15, 0.06, 0.09], scale: [0.95, 0.55, 1.55]
  });
  addMirror(body, () => new THREE.BoxGeometry(0.12, 0.04, 0.12), red, {
    pos: [0.15, 0.03, 0.14], outline: false
  });
  // 검은 몸통 (후드 재킷 느낌)
  addPart(body, new THREE.CylinderGeometry(0.19, 0.22, 0.46, 12), charcoal, {
    pos: [0, 0.60, 0]
  });
  addMirror(body, () => new THREE.CylinderGeometry(0.052, 0.062, 0.32, 8), charcoal, {
    pos: [0.25, 0.58, 0.06], rot: [0.25, 0, -0.35]
  });
  // 붉은 후드 칼라(스카프) - 하관까지 감싸는 쿨한 스타일
  addPart(body, new THREE.CylinderGeometry(0.24, 0.25, 0.22, 14), red, {
    pos: [0, 0.88, 0.02]
  });
  // 머리
  addPart(body, new THREE.SphereGeometry(0.22, 14, 12), charcoal, {
    pos: [0, 1.04, 0.03], scale: [1.0, 0.94, 0.96]
  });
  // 삐쭉 솟은 붉은 귀 + 노란 포인트
  for (const s of [-1, 1]) {
    const ear = new THREE.Group();
    ear.position.set(s * 0.12, 1.20, -0.02);
    ear.rotation.set(-0.22, 0, -s * 0.36);
    addPart(ear, new THREE.ConeGeometry(0.075, 0.38, 8), red, { pos: [0, 0.18, 0] });
    addPart(ear, new THREE.BoxGeometry(0.04, 0.14, 0.04), yellow, {
      pos: [0, 0.12, 0.04], outline: false
    });
    body.add(ear);
  }
  // 쿨한 노란 테두리 눈
  addMirror(body, () => new THREE.SphereGeometry(0.065, 8, 6), yellow, {
    pos: [0.095, 1.06, 0.21], scale: [1.1, 0.85, 0.5], outline: false
  });
  addCuteEyes(body, { x: 0.095, y: 1.06, z: 0.24, radius: 0.038 });

  return { group, animParts, animStyle: 'normal', baseHeight: 1.46 };
}

// #815 에이스번
function buildCinderace() {
  const { group, body, animParts } = makeBaseRig('Poke3D_815_Cinderace');
  const white = celMat(0xF8FAFC);
  const navy = celMat(0x1E293B);
  const red = celMat(0xEF4444);
  const orange = celMat(0xF97316);
  const yellow = celMat(0xFACC15);

  // 축구 선수 다리 (하얀 하퇴 + 주황 양말 커프스 + 네이비 반바지)
  addMirror(body, () => new THREE.CylinderGeometry(0.062, 0.072, 0.42, 8), white, {
    pos: [0.16, 0.22, 0]
  });
  addMirror(body, () => new THREE.CylinderGeometry(0.076, 0.076, 0.10, 10), orange, {
    pos: [0.16, 0.18, 0], outline: false
  });
  addMirror(body, () => new THREE.SphereGeometry(0.10, 10, 8), white, {
    pos: [0.16, 0.06, 0.10], scale: [0.95, 0.55, 1.55]
  });
  addMirror(body, () => new THREE.SphereGeometry(0.145, 10, 8), navy, {
    pos: [0.17, 0.48, 0], scale: [0.95, 1.15, 1.05]
  });
  addPart(body, new THREE.CylinderGeometry(0.21, 0.23, 0.18, 12), navy, {
    pos: [0, 0.52, 0]
  });
  // 하얀 유니폼 상체 + 붉은 어깨 포인트 + 노란 가슴 줄
  addPart(body, new THREE.CylinderGeometry(0.17, 0.20, 0.42, 12), white, {
    pos: [0, 0.80, 0]
  });
  addPart(body, new THREE.BoxGeometry(0.28, 0.08, 0.26), red, {
    pos: [0, 0.94, 0], outline: false
  });
  addPart(body, new THREE.BoxGeometry(0.16, 0.10, 0.06), yellow, {
    pos: [0, 0.78, 0.18], outline: false
  });
  // 팔
  addMirror(body, () => new THREE.CylinderGeometry(0.048, 0.056, 0.34, 8), white, {
    pos: [0.27, 0.78, 0.08], rot: [0.35, 0, -0.48]
  });
  // 머리 + 이마 붉은 왕관 문양
  addPart(body, new THREE.SphereGeometry(0.22, 14, 12), white, {
    pos: [0, 1.16, 0.03], scale: [1.0, 0.96, 0.98]
  });
  addPart(body, new THREE.ConeGeometry(0.11, 0.16, 5), red, {
    pos: [0, 1.32, 0.14], rot: [0.35, 0, 0]
  });
  addPart(body, new THREE.SphereGeometry(0.042, 8, 6), yellow, {
    pos: [0, 1.29, 0.21], outline: false
  });
  // 긴 토끼 귀 (하얀 바탕 + 붉은/노란 줄무늬)
  for (const s of [-1, 1]) {
    const ear = new THREE.Group();
    ear.position.set(s * 0.11, 1.34, -0.02);
    ear.rotation.set(-0.28, 0, -s * 0.26);
    addPart(ear, new THREE.CylinderGeometry(0.052, 0.062, 0.34, 8), white, { pos: [0, 0.16, 0] });
    addPart(ear, new THREE.CylinderGeometry(0.056, 0.056, 0.09, 8), red, { pos: [0, 0.24, 0], outline: false });
    addPart(ear, new THREE.ConeGeometry(0.054, 0.14, 8), yellow, { pos: [0, 0.38, 0], outline: false });
    body.add(ear);
  }
  addCuteEyes(body, { x: 0.095, y: 1.18, z: 0.23, radius: 0.044, irisColor: 0xDC2626 });

  // 발 옆에 떠 있는 발광 불꽃 축구공 (animParts.prop)
  const fireball = new THREE.Group();
  fireball.position.set(0.46, 0.24, 0.22);
  fireball.userData.propType = 'fireball';
  const fireCoreMat = celMat(0xF97316, {
    emissive: 0xEA580C,
    emissiveIntensity: 0.9,
    unlit: true
  });
  const fireGlowMat = celMat(0xFEF08A, {
    emissive: 0xFACC15,
    emissiveIntensity: 1.0,
    transparent: true,
    opacity: 0.55,
    unlit: true
  });
  addPart(fireball, new THREE.IcosahedronGeometry(0.13, 1), fireCoreMat, { outline: 1.08 });
  addPart(fireball, new THREE.TorusGeometry(0.16, 0.028, 8, 16), fireGlowMat, {
    rot: [Math.PI / 3, 0.4, 0], outline: false, castShadow: false
  });
  body.add(fireball);
  recordBasePose(fireball);
  animParts.prop = fireball;

  return { group, animParts, animStyle: 'normal', baseHeight: 1.62 };
}

// #132 메타몽 (젤리 슬라임 실루엣 + animStyle: 'jelly')
function buildDitto() {
  const { group, body, animParts } = makeBaseRig('Poke3D_132_Ditto');
  const purple = celMat(0xC084FC);
  const dark = celMat(0x1A1829, { unlit: true });

  // 여러 구체를 겹친 말랑한 물결 형태 젤리 몸체 (발바닥 y = 0 밀착)
  addPart(body, new THREE.SphereGeometry(0.44, 16, 14), purple, {
    pos: [0, 0.34, 0], scale: [1.18, 0.84, 1.02]
  });
  // 아래 물결 스커트 로브들
  const skirtLobes = [
    [-0.36, 0.16, 0.14, 0.20],
    [0.36, 0.16, 0.14, 0.20],
    [-0.24, 0.15, -0.26, 0.22],
    [0.24, 0.15, -0.26, 0.22],
    [0, 0.16, 0.32, 0.21],
    [0, 0.15, -0.32, 0.20]
  ];
  for (const [lx, ly, lz, lr] of skirtLobes) {
    addPart(body, new THREE.SphereGeometry(lr, 12, 10), purple, {
      pos: [lx, ly, lz], scale: [1.15, 0.78, 1.05], outline: 1.06
    });
  }
  // 양쪽 귀여운 말랑 팔 돌기
  addMirror(body, () => new THREE.SphereGeometry(0.15, 12, 10), purple, {
    pos: [0.46, 0.44, 0.04], rot: [0, 0, -0.35], scale: [1.25, 0.82, 0.88]
  });
  // 머리 위 물결 2봉우리
  addPart(body, new THREE.SphereGeometry(0.24, 12, 10), purple, {
    pos: [-0.14, 0.66, -0.02], scale: [1.05, 0.88, 0.95]
  });
  addPart(body, new THREE.SphereGeometry(0.22, 12, 10), purple, {
    pos: [0.16, 0.64, 0.0], scale: [1.02, 0.84, 0.95]
  });

  // 트레이드마크 점 눈 2개 (· ·) + 심플한 가로 미소 입 (‿)
  addMirror(body, () => new THREE.SphereGeometry(0.036, 8, 6), dark, {
    pos: [0.14, 0.50, 0.43], scale: [1, 1, 0.5], outline: false, castShadow: false
  });
  addPart(body, new THREE.TorusGeometry(0.14, 0.022, 8, 14, Math.PI * 0.78), dark, {
    pos: [0, 0.46, 0.435],
    rot: [0, 0, Math.PI * 1.11],
    scale: [1.15, 0.62, 0.5],
    outline: false,
    castShadow: false
  });

  return { group, animParts, animStyle: 'jelly', baseHeight: 1.05 };
}

/* ---------- 4. ID -> 빌더 레지스트리 ---------- */
const BUILDERS = {
  25: buildPikachu,
  26: buildRaichu,
  656: buildFroakie,
  657: buildFrogadier,
  658: buildGreninja,
  4: buildCharmander,
  5: buildCharmeleon,
  6: buildCharizard,
  447: buildRiolu,
  448: buildLucario,
  813: buildScorbunny,
  814: buildRaboot,
  815: buildCinderace,
  132: buildDitto
};

/* ---------- 5. 공개 API ---------- */
export function hasPokemon3D(id) {
  return POKEMON_3D_IDS.has(Number(id));
}

export function buildPokemon3D(id) {
  const numId = Number(id);
  const fn = BUILDERS[numId];
  if (typeof fn !== 'function') return null;
  const built = fn();
  recordBasePose(built.animParts.body);
  return built;
}

export function animatePokemon3D(entry, dt, t, isMoving) {
  if (!entry || !entry.group) return;
  const parts = entry.animParts || {};
  const body = parts.body || entry.group;
  const time = Number.isFinite(t) ? t : 0;
  const delta = Math.min(0.1, Math.max(0, Number(dt) || 0.016));
  const moving = !!isMoving;

  if (entry.animStyle === 'jelly') {
    // 메타몽 전용 말랑 젤리 X/Y/Z 스쿼시 & 출렁임
    const speed = moving ? 8.5 : 3.2;
    const amp = moving ? 0.16 : 0.075;
    const wave = Math.sin(time * speed);
    const wave2 = Math.cos(time * speed * 0.7);
    const sy = 1 + wave * amp;
    const sx = 1 - wave * amp * 0.65 + wave2 * (amp * 0.25);
    const sz = 1 - wave * amp * 0.65 - wave2 * (amp * 0.25);
    body.scale.set(sx, sy, sz);
    body.position.y = moving ? Math.abs(Math.sin(time * speed * 0.5)) * 0.11 : 0;
    body.rotation.z = moving ? Math.sin(time * speed * 0.5) * 0.09 : Math.sin(time * 2.0) * 0.03;
    body.rotation.x = 0;
  } else {
    // 일반 포켓몬: 이동 시 좌우 뒤뚱 + 발걸음 바운스 / 정지 시 부드러운 호흡
    if (moving) {
      const step = time * 10.5;
      body.position.y = Math.abs(Math.sin(step)) * 0.14;
      body.rotation.z = Math.sin(step) * 0.10;
      body.rotation.x = 0.08 + Math.sin(step * 2) * 0.03;
      body.scale.set(1, 1, 1);
    } else {
      const breath = Math.sin(time * 3.1);
      body.position.y = Math.max(0, breath * 0.025);
      body.rotation.z += (0 - body.rotation.z) * Math.min(1, delta * 10);
      body.rotation.x += (0 - body.rotation.x) * Math.min(1, delta * 10);
      body.scale.set(1 - breath * 0.018, 1 + breath * 0.028, 1 - breath * 0.018);
    }
  }

  // 보조 파츠: 꼬리 흔들기
  if (parts.tail) {
    const baseR = parts.tail.userData._baseRot || { x: 0, y: 0, z: 0 };
    const wSpeed = moving ? 11.0 : 4.2;
    const wAmp = moving ? 0.34 : 0.16;
    parts.tail.rotation.y = baseR.y + Math.sin(time * wSpeed) * wAmp;
    parts.tail.rotation.z = baseR.z + Math.cos(time * wSpeed * 0.5) * (wAmp * 0.35);
  }

  // 보조 파츠: 리자몽 날개 퍼덕임
  if (parts.wingL && parts.wingR) {
    const flapSpeed = moving ? 9.5 : 3.6;
    const flapAmp = moving ? 0.36 : 0.14;
    const flap = Math.sin(time * flapSpeed) * flapAmp;
    const baseL = parts.wingL.userData._baseRot || { x: 0, y: 0, z: 0 };
    const baseR = parts.wingR.userData._baseRot || { x: 0, y: 0, z: 0 };
    parts.wingL.rotation.y = baseL.y - flap;
    parts.wingR.rotation.y = baseR.y + flap;
    parts.wingL.rotation.z = baseL.z - flap * 0.25;
    parts.wingR.rotation.z = baseR.z + flap * 0.25;
  }

  // 보조 파츠: 파이리·리자드·리자몽 꼬리 불꽃 일렁임
  if (parts.flame) {
    const flick = 1 + Math.sin(time * 16.0) * 0.14 + Math.cos(time * 23.0) * 0.06;
    parts.flame.scale.set(1 + (flick - 1) * 0.5, flick, 1 + (flick - 1) * 0.5);
    parts.flame.rotation.z = Math.sin(time * 12.0) * 0.12;
  }

  // 보조 파츠: 개굴닌자 물수리검 회전 · 에이스번 불꽃 축구공 부유
  if (parts.prop) {
    const pType = parts.prop.userData.propType;
    if (pType === 'shuriken') {
      parts.prop.rotation.z += delta * (moving ? 10.5 : 4.8);
    } else if (pType === 'fireball') {
      const baseP = parts.prop.userData._basePos || { x: 0.46, y: 0.24, z: 0.22 };
      parts.prop.position.y = baseP.y + Math.sin(time * (moving ? 8.0 : 4.2)) * 0.085;
      parts.prop.rotation.x += delta * (moving ? 6.0 : 2.6);
      parts.prop.rotation.y += delta * (moving ? 5.2 : 2.2);
    } else {
      parts.prop.rotation.y += delta * 3.0;
    }
  }
}

export function disposePokemon3D(root) {
  const target = (root && root.group && typeof root.group.traverse === 'function') ? root.group : root;
  if (!target || typeof target.traverse !== 'function') return;

  const seenGeo = new Set();
  const seenMat = new Set();
  const seenTex = new Set();

  target.traverse((obj) => {
    if (obj.geometry && !seenGeo.has(obj.geometry)) {
      seenGeo.add(obj.geometry);
      if (!obj.geometry.userData || !obj.geometry.userData._sharedGeo) {
        try { obj.geometry.dispose(); } catch (_) {}
      }
    }
    const mats = Array.isArray(obj.material) ? obj.material : (obj.material ? [obj.material] : []);
    for (const m of mats) {
      if (!m || seenMat.has(m)) continue;
      seenMat.add(m);
      if (m.userData && m.userData._sharedMat) continue;

      const texKeys = ['map', 'gradientMap', 'emissiveMap', 'alphaMap', 'roughnessMap', 'metalnessMap'];
      for (const k of texKeys) {
        const tex = m[k];
        if (tex && !seenTex.has(tex)) {
          seenTex.add(tex);
          if (!tex.userData || !tex.userData._sharedTex) {
            try { tex.dispose(); } catch (_) {}
          }
        }
      }
      try { m.dispose(); } catch (_) {}
    }
  });
}
