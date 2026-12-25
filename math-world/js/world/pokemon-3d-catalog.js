/* =========================================================
   js/world/pokemon-3d-catalog.js · 허브 섬 다마고치 3D 포켓몬 카탈로그 (11계열 27종 · 고품질 리뉴얼)
   - 모바일 GPU 최적화: 4단계 셀 셰이딩 DataTexture + 공용 BackSide 외곽선 머티리얼 1회 생성
   - ExtrudeGeometry(번개 꼬리·용 날개·지느러미) + TubeGeometry(유선형 꼬리·머플러) + LatheGeometry(유기적 체형)
   - 팔·다리·귀·꼬리·날개·불꽃·소품 실시간 애니메이션 지원
   - 치비 비율(높이 1.04 ~ 1.65m), 발바닥 y = 0 정렬, 정면 +Z 방향
   - 기본 6계열 14종 + 확장 5계열 13종(pets/pokemon-3d-ext-a.js, pets/pokemon-3d-ext-b.js)
   ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { createPokemon3DExtA } from './pets/pokemon-3d-ext-a.js?v=20261225h';
import { createPokemon3DExtB } from './pets/pokemon-3d-ext-b.js?v=20261225h';

export const CURATED_EGG_POOL = [656, 4, 447, 813, 132, 1, 7, 92, 133, 446];
export const POKEMON_3D_IDS = new Set([
  25, 26,
  656, 657, 658,
  4, 5, 6,
  447, 448,
  813, 814, 815,
  132,
  1, 2, 3,
  7, 8, 9,
  92, 93, 94,
  133, 134,
  446, 143
]);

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
  tex.userData = { _sharedTex: true };
  return tex;
}

const CEL_GRADIENT = createCelGradientTexture();

const OUTLINE_MAT = new THREE.MeshBasicMaterial({
  color: 0x1A1829,
  side: THREE.BackSide
});
OUTLINE_MAT.userData = { _sharedMat: true };

/* ---------- 2. 머티리얼 & 정교한 파츠 조립 헬퍼 ---------- */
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

function addOutline(mesh, scale = 1.045) {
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
    addOutline(mesh, typeof opts.outline === 'number' ? opts.outline : 1.045);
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

// 표정 있는 눈 (외곽 흰자/홍채 옵션 + 동공 + 이중 하이라이트 + 선택적 눈썹)
function addExpressiveEyes(parent, {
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
function addWavyMouth(parent, y, z, mat, size = 0.032) {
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
function addSmileArc(parent, y, z, mat, radius = 0.06, thickness = 0.012) {
  addPart(parent, new THREE.TorusGeometry(radius, thickness, 6, 14, Math.PI * 0.78), mat, {
    pos: [0, y + radius * 0.35, z],
    rot: [0, 0, Math.PI * 1.11],
    scale: [1.15, 0.65, 0.5],
    outline: false,
    castShadow: false
  });
}

// 부드러운 곡선 테이퍼 꼬리 (CatmullRomCurve3 + 가변 반경)
function createTaperedTubeGeometry(points, segments = 18, radiusStart = 0.10, radiusEnd = 0.025, radialSegs = 10) {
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
function createLightningBoltGeometry(depth = 0.045) {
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
function createDragonWingMembrane(side = 1) {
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
function createChibiTorsoGeometry(bottomR = 0.24, bellyR = 0.33, neckR = 0.19, height = 0.48) {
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

function registerAnimLimbs(animParts, { armL, armR, legL, legR, earL, earR } = {}) {
  if (armL) { recordBasePose(armL); animParts.armL = armL; }
  if (armR) { recordBasePose(armR); animParts.armR = armR; }
  if (legL) { recordBasePose(legL); animParts.legL = legL; }
  if (legR) { recordBasePose(legR); animParts.legR = legR; }
  if (earL) { recordBasePose(earL); animParts.earL = earL; }
  if (earR) { recordBasePose(earR); animParts.earR = earR; }
}

/* ---------- 3. 포켓몬 14종 정교 빌더 ---------- */

// #25 피카츄
function buildPikachu() {
  const { group, body, animParts } = makeBaseRig('Poke3D_25_Pikachu');
  const yellow = celMat(0xFACC15);
  const dark = celMat(0x1A1829);
  const red = celMat(0xEF4444);
  const brown = celMat(0x92400E);
  const pink = celMat(0xFB7185);

  // 통통한 다리 + 길쭉한 발 + 발가락 구분
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.16, 0.14, 0.02);
    addPart(leg, new THREE.SphereGeometry(0.115, 12, 10), yellow, {
      pos: [0, 0.02, -0.02], scale: [0.95, 1.05, 1.05]
    });
    addPart(leg, new THREE.SphereGeometry(0.10, 12, 10), yellow, {
      pos: [0, -0.08, 0.08], scale: [0.85, 0.58, 1.55]
    });
    body.add(leg);
    legs.push(leg);
  }

  // 서양배형 통통 몸통 (LatheGeometry) + 부드러운 등 갈색 줄무늬 2개
  addPart(body, createChibiTorsoGeometry(0.24, 0.33, 0.22, 0.48), yellow, {
    pos: [0, 0.12, 0], scale: [1.02, 1.0, 0.94]
  });
  addPart(body, new THREE.TorusGeometry(0.26, 0.036, 8, 18, Math.PI * 0.62), brown, {
    pos: [0, 0.42, -0.07], rot: [Math.PI / 2, 0, Math.PI * 1.19], outline: false
  });
  addPart(body, new THREE.TorusGeometry(0.29, 0.038, 8, 18, Math.PI * 0.68), brown, {
    pos: [0, 0.28, -0.06], rot: [Math.PI / 2, 0, Math.PI * 1.16], outline: false
  });

  // 귀여운 팔 (앞으로 뻗은 포즈)
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(s * 0.27, 0.47, 0.08);
    arm.rotation.set(0.35, 0, -s * 0.38);
    addPart(arm, new THREE.CapsuleGeometry(0.068, 0.13, 6, 10), yellow, {
      pos: [s * 0.04, -0.06, 0.05]
    });
    body.add(arm);
    arms.push(arm);
  }

  // 볼이 통통한 치비 머리
  addPart(body, new THREE.SphereGeometry(0.30, 20, 16), yellow, {
    pos: [0, 0.77, 0.03], scale: [1.06, 0.93, 0.97]
  });
  addPart(body, new THREE.SphereGeometry(0.24, 16, 12), yellow, {
    pos: [0, 0.69, 0.06], scale: [1.22, 0.72, 0.95], outline: false
  });

  // 뾰족한 귀 (이중 분할 + 검은 귀 끝)
  const ears = [];
  for (const s of [-1, 1]) {
    const earPivot = new THREE.Group();
    earPivot.position.set(s * 0.19, 0.97, -0.01);
    earPivot.rotation.set(-0.08, 0, -s * 0.44);
    addPart(earPivot, new THREE.CylinderGeometry(0.055, 0.082, 0.22, 12), yellow, {
      pos: [0, 0.11, 0]
    });
    addPart(earPivot, new THREE.ConeGeometry(0.058, 0.17, 12), dark, {
      pos: [0, 0.29, 0]
    });
    body.add(earPivot);
    ears.push(earPivot);
  }

  // 초롱초롱 눈 + 빨간 전기 볼 + 코 + W자 미소(:3) + 작은 혀
  addExpressiveEyes(body, { x: 0.125, y: 0.80, z: 0.295, radius: 0.054 });
  addMirror(body, () => new THREE.SphereGeometry(0.072, 12, 10), red, {
    pos: [0.205, 0.715, 0.255], scale: [1.05, 0.92, 0.52], outline: false, castShadow: false
  });
  addPart(body, new THREE.SphereGeometry(0.022, 10, 8), dark, {
    pos: [0, 0.765, 0.325], scale: [1.15, 0.75, 0.7], outline: false, castShadow: false
  });
  addWavyMouth(body, 0.715, 0.312, dark, 0.028);
  addPart(body, new THREE.SphereGeometry(0.025, 8, 6), pink, {
    pos: [0, 0.688, 0.305], scale: [1.0, 0.85, 0.5], outline: false, castShadow: false
  });

  // 선명한 입체 번개 꼬리 (갈색 뿌리 + 베벨 처리된 번개 ExtrudeGeometry)
  const tail = new THREE.Group();
  tail.position.set(0, 0.24, -0.26);
  const boltGroup = new THREE.Group();
  boltGroup.rotation.set(0.18, Math.PI / 2, 0);
  addPart(boltGroup, new THREE.BoxGeometry(0.10, 0.13, 0.06), brown, {
    pos: [0.02, 0.04, 0], rot: [0, 0, -0.5]
  });
  addPart(boltGroup, createLightningBoltGeometry(0.048), yellow, {
    pos: [0, 0.02, 0]
  });
  tail.add(boltGroup);
  body.add(tail);
  recordBasePose(tail);
  animParts.tail = tail;

  registerAnimLimbs(animParts, {
    armL: arms[0], armR: arms[1],
    legL: legs[0], legR: legs[1],
    earL: ears[0], earR: ears[1]
  });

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

  // 통통한 갈색 발
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.19, 0.16, 0.03);
    addPart(leg, new THREE.SphereGeometry(0.13, 12, 10), orange, { pos: [0, 0.04, -0.02] });
    addPart(leg, new THREE.SphereGeometry(0.125, 12, 10), brown, {
      pos: [0, -0.09, 0.09], scale: [0.92, 0.56, 1.65]
    });
    body.add(leg);
    legs.push(leg);
  }

  // 포동포동 몸통 + 크림 배 + 등 갈색 줄무늬
  addPart(body, createChibiTorsoGeometry(0.30, 0.40, 0.24, 0.58), orange, {
    pos: [0, 0.14, 0], scale: [1.02, 1.0, 0.94]
  });
  addPart(body, new THREE.SphereGeometry(0.28, 14, 12), belly, {
    pos: [0, 0.42, 0.18], scale: [0.94, 1.02, 0.64], outline: false
  });
  addPart(body, new THREE.TorusGeometry(0.31, 0.04, 8, 18, Math.PI * 0.6), brown, {
    pos: [0, 0.42, -0.10], rot: [Math.PI / 2, 0, Math.PI * 1.2], outline: false
  });

  // 갈색 앞발
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(s * 0.33, 0.57, 0.10);
    arm.rotation.set(0.4, 0, -s * 0.35);
    addPart(arm, new THREE.CapsuleGeometry(0.075, 0.16, 6, 10), brown, {
      pos: [s * 0.04, -0.06, 0.06]
    });
    body.add(arm);
    arms.push(arm);
  }

  // 머리
  addPart(body, new THREE.SphereGeometry(0.32, 20, 16), orange, {
    pos: [0, 0.92, 0.04], scale: [1.08, 0.93, 0.97]
  });

  // 말린 갈색 귀 + 노란 안쪽
  const ears = [];
  for (const s of [-1, 1]) {
    const ear = new THREE.Group();
    ear.position.set(s * 0.25, 1.12, 0);
    ear.rotation.set(0, 0, -s * 0.55);
    addPart(ear, new THREE.ConeGeometry(0.11, 0.32, 12), brown, { pos: [0, 0.14, 0] });
    addPart(ear, new THREE.TorusGeometry(0.08, 0.036, 8, 16, Math.PI * 1.45), brown, {
      pos: [s * 0.08, 0.25, 0], rot: [0, 0, s * 0.4]
    });
    addPart(ear, new THREE.SphereGeometry(0.055, 8, 6), cheekYellow, {
      pos: [s * 0.04, 0.19, 0.045], outline: false
    });
    body.add(ear);
    ears.push(ear);
  }

  // 얼굴
  addExpressiveEyes(body, { x: 0.13, y: 0.96, z: 0.325, radius: 0.054 });
  addMirror(body, () => new THREE.SphereGeometry(0.078, 12, 10), cheekYellow, {
    pos: [0.22, 0.87, 0.265], scale: [1.02, 0.9, 0.52], outline: false, castShadow: false
  });
  addPart(body, new THREE.SphereGeometry(0.026, 8, 6), dark, {
    pos: [0, 0.915, 0.348], scale: [1.15, 0.75, 0.7], outline: false, castShadow: false
  });
  addWavyMouth(body, 0.865, 0.335, dark, 0.032);

  // 부드러운 곡선 채찍 꼬리 + 입체 번개 날개 끝
  const tail = new THREE.Group();
  tail.position.set(0, 0.26, -0.30);
  const whipGeo = createTaperedTubeGeometry([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.08, 0.14, -0.26),
    new THREE.Vector3(-0.06, 0.42, -0.44),
    new THREE.Vector3(0.0, 0.68, -0.34)
  ], 18, 0.044, 0.026, 8);
  addPart(tail, whipGeo, brown);

  const tipShape = new THREE.Shape();
  tipShape.moveTo(0, 0);
  tipShape.lineTo(0.14, 0.12);
  tipShape.lineTo(0.04, 0.28);
  tipShape.lineTo(-0.12, 0.14);
  tipShape.closePath();
  const tipGeo = new THREE.ExtrudeGeometry(tipShape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2
  });
  tipGeo.translate(0, 0, -0.018);
  addPart(tail, tipGeo, cheekYellow, {
    pos: [0, 0.66, -0.34], rot: [0.1, Math.PI / 2, -0.2]
  });

  body.add(tail);
  recordBasePose(tail);
  animParts.tail = tail;

  registerAnimLimbs(animParts, {
    armL: arms[0], armR: arms[1],
    legL: legs[0], legR: legs[1],
    earL: ears[0], earR: ears[1]
  });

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
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.22, 0.14, 0.0);
    addPart(leg, new THREE.SphereGeometry(0.135, 12, 10), sky, {
      pos: [0, 0.02, -0.02], scale: [0.85, 0.88, 1.25]
    });
    addPart(leg, new THREE.SphereGeometry(0.10, 12, 10), deepBlue, {
      pos: [0, -0.08, 0.12], scale: [1.15, 0.48, 1.42]
    });
    body.add(leg);
    legs.push(leg);
  }

  // 몸통 & 앞발
  addPart(body, new THREE.SphereGeometry(0.27, 18, 14), sky, {
    pos: [0, 0.32, 0], scale: [1.05, 0.92, 1.0]
  });
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(s * 0.16, 0.22, 0.19);
    addPart(arm, new THREE.CapsuleGeometry(0.045, 0.14, 6, 8), sky, {
      pos: [0, -0.08, 0.02], rot: [0.22, 0, -s * 0.12]
    });
    addPart(arm, new THREE.SphereGeometry(0.058, 8, 6), deepBlue, {
      pos: [0, -0.17, 0.06], scale: [1.1, 0.55, 1.3]
    });
    body.add(arm);
    arms.push(arm);
  }

  // 풍성하고 입체적인 케로무스(거품 목도리 + 등 뭉게구름)
  const foamCoords = [
    [0, 0.47, 0.22, 0.135],
    [-0.16, 0.47, 0.16, 0.125],
    [0.16, 0.47, 0.16, 0.125],
    [-0.24, 0.45, -0.02, 0.135],
    [0.24, 0.45, -0.02, 0.135],
    [-0.16, 0.47, -0.21, 0.145],
    [0.16, 0.47, -0.21, 0.145],
    [0, 0.46, -0.27, 0.16],
    [0, 0.32, -0.27, 0.14],
    [-0.10, 0.56, -0.23, 0.11],
    [0.10, 0.56, -0.23, 0.11]
  ];
  for (const [fx, fy, fz, fr] of foamCoords) {
    addPart(body, new THREE.SphereGeometry(fr, 12, 10), foam, {
      pos: [fx, fy, fz], outline: 1.05
    });
  }

  // 머리 + 흰 코줄 + 큰 노란 눈 + 미소 호 입
  addPart(body, new THREE.SphereGeometry(0.28, 20, 16), sky, {
    pos: [0, 0.68, 0.05], scale: [1.12, 0.88, 0.98]
  });
  addPart(body, new THREE.CapsuleGeometry(0.032, 0.11, 6, 8), foam, {
    pos: [0, 0.78, 0.305], outline: false
  });
  addMirror(body, () => new THREE.SphereGeometry(0.138, 14, 12), eyeYellow, {
    pos: [0.165, 0.91, 0.13], scale: [0.95, 1.06, 0.95]
  });
  addExpressiveEyes(body, {
    x: 0.165, y: 0.91, z: 0.245, radius: 0.068,
    scleraColor: 0xFFFFFF, irisColor: 0xF59E0B, pupilColor: 0x1A1829
  });
  addSmileArc(body, 0.61, 0.315, dark, 0.075, 0.013);

  registerAnimLimbs(animParts, {
    armL: arms[0], armR: arms[1],
    legL: legs[0], legR: legs[1]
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
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.17, 0.34, 0);
    addPart(leg, new THREE.SphereGeometry(0.12, 12, 10), navy, {
      pos: [s * 0.02, 0.02, 0.02], scale: [0.95, 1.12, 1.15]
    });
    addPart(leg, new THREE.CapsuleGeometry(0.062, 0.22, 6, 8), blue, {
      pos: [0, -0.16, 0]
    });
    addPart(leg, new THREE.SphereGeometry(0.095, 10, 8), lightBlue, {
      pos: [0, -0.28, 0.09], scale: [1.0, 0.52, 1.45]
    });
    body.add(leg);
    legs.push(leg);
  }

  // 날렵한 몸통
  addPart(body, createChibiTorsoGeometry(0.18, 0.23, 0.16, 0.44), blue, {
    pos: [0, 0.34, 0]
  });
  addPart(body, new THREE.SphereGeometry(0.17, 12, 10), lightBlue, {
    pos: [0, 0.55, 0.12], scale: [0.95, 1.15, 0.62], outline: false
  });

  // 팔
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(s * 0.22, 0.68, 0.04);
    arm.rotation.set(0.35, 0, -s * 0.45);
    addPart(arm, new THREE.CapsuleGeometry(0.052, 0.22, 6, 8), blue, {
      pos: [s * 0.06, -0.10, 0.04]
    });
    addPart(arm, new THREE.SphereGeometry(0.065, 8, 6), lightBlue, {
      pos: [s * 0.09, -0.22, 0.07]
    });
    body.add(arm);
    arms.push(arm);
  }

  // 풍성한 하얀 거품 머플러
  const scarf = [
    [0, 0.78, 0.20, 0.13], [-0.16, 0.79, 0.15, 0.13], [0.16, 0.79, 0.15, 0.13],
    [-0.24, 0.79, 0, 0.13], [0.24, 0.79, 0, 0.13],
    [-0.15, 0.80, -0.18, 0.14], [0.15, 0.80, -0.18, 0.14], [0, 0.80, -0.22, 0.15]
  ];
  for (const [fx, fy, fz, fr] of scarf) {
    addPart(body, new THREE.SphereGeometry(fr, 10, 8), foam, { pos: [fx, fy, fz] });
  }

  // 머리 + 3갈래 볏 + 날카로운 눈
  addPart(body, new THREE.SphereGeometry(0.24, 18, 14), blue, {
    pos: [0, 1.01, 0.04], scale: [1.05, 0.92, 1.02]
  });
  addPart(body, new THREE.ConeGeometry(0.085, 0.30, 10), navy, {
    pos: [0, 1.24, -0.08], rot: [-0.55, 0, 0]
  });
  addMirror(body, () => new THREE.ConeGeometry(0.07, 0.26, 10), navy, {
    pos: [0.15, 1.18, -0.06], rot: [-0.45, 0, -0.5]
  });
  addMirror(body, () => new THREE.SphereGeometry(0.088, 10, 8), eyeYellow, {
    pos: [0.12, 1.05, 0.22], scale: [1.1, 0.82, 0.55], outline: false
  });
  addExpressiveEyes(body, {
    x: 0.12, y: 1.05, z: 0.255, radius: 0.046,
    browAngle: 0.22, browColor: 0x1E3A8A
  });

  registerAnimLimbs(animParts, {
    armL: arms[0], armR: arms[1],
    legL: legs[0], legR: legs[1]
  });

  return { group, animParts, animStyle: 'normal', baseHeight: 1.38 };
}

// #658 개굴닌자
function buildGreninja() {
  const { group, body, animParts } = makeBaseRig('Poke3D_658_Greninja');
  const navy = celMat(0x1E3A8A);
  const cream = celMat(0xFEF3C7);
  const pink = celMat(0xF472B6);
  const white = celMat(0xFFFFFF);
  const shurikenMat = celMat(0x38BDF8, {
    emissive: 0x0EA5E9,
    emissiveIntensity: 0.85,
    transparent: true,
    opacity: 0.84,
    side: THREE.DoubleSide
  });

  // 닌자 다리 (허벅지 + 무릎 수리검 포인트)
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.18, 0.44, 0);
    addPart(leg, new THREE.SphereGeometry(0.115, 12, 10), navy, {
      pos: [s * 0.02, 0.02, 0.03], scale: [0.9, 1.22, 1.15]
    });
    addPart(leg, new THREE.SphereGeometry(0.056, 8, 6), cream, {
      pos: [s * 0.02, -0.04, 0.13], outline: false
    });
    addPart(leg, new THREE.CapsuleGeometry(0.06, 0.30, 6, 8), navy, {
      pos: [0, -0.20, 0]
    });
    addPart(leg, new THREE.SphereGeometry(0.095, 10, 8), navy, {
      pos: [s * 0.01, -0.38, 0.10], scale: [1.0, 0.5, 1.5]
    });
    body.add(leg);
    legs.push(leg);
  }

  // 날렵한 몸통 + 크림색 가슴
  addPart(body, createChibiTorsoGeometry(0.16, 0.22, 0.16, 0.50), navy, {
    pos: [0, 0.46, 0]
  });
  addPart(body, new THREE.SphereGeometry(0.16, 12, 10), cream, {
    pos: [0, 0.71, 0.12], scale: [0.95, 1.15, 0.6], outline: false
  });

  // 팔
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(s * 0.21, 0.86, 0.04);
    arm.rotation.set(0.35, 0, -s * 0.5);
    addPart(arm, new THREE.CapsuleGeometry(0.048, 0.26, 6, 8), navy, {
      pos: [s * 0.06, -0.12, 0.04]
    });
    addPart(arm, new THREE.SphereGeometry(0.062, 8, 6), cream, {
      pos: [s * 0.10, -0.26, 0.07]
    });
    body.add(arm);
    arms.push(arm);
  }

  // 분홍색 혀 머플러 (목 둘레 + 부드러운 곡선 TubeGeometry 휘날리는 자락)
  addPart(body, new THREE.TorusGeometry(0.21, 0.072, 12, 20), pink, {
    pos: [0, 0.96, 0.02], rot: [Math.PI / 2, 0, 0]
  });
  const tail = new THREE.Group();
  tail.position.set(0.08, 0.96, -0.18);
  const scarfGeo = createTaperedTubeGeometry([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.06, -0.06, -0.24),
    new THREE.Vector3(-0.04, -0.16, -0.52),
    new THREE.Vector3(0.05, -0.22, -0.76)
  ], 16, 0.075, 0.038, 10);
  addPart(tail, scarfGeo, pink, { scale: [1.35, 0.65, 1.0] });
  body.add(tail);
  recordBasePose(tail);
  animParts.tail = tail;

  // 머리 + 뾰족한 양쪽 귀 지느러미 + 중앙 볏
  addPart(body, new THREE.SphereGeometry(0.23, 18, 14), navy, {
    pos: [0, 1.16, 0.04], scale: [1.05, 0.92, 1.05]
  });
  addPart(body, new THREE.ConeGeometry(0.075, 0.34, 10), navy, {
    pos: [0, 1.38, -0.08], rot: [-0.65, 0, 0]
  });
  addMirror(body, () => new THREE.ConeGeometry(0.095, 0.40, 10), navy, {
    pos: [0.24, 1.24, -0.02], rot: [-0.25, 0, -1.05], scale: [0.65, 1.0, 1.1]
  });
  addMirror(body, () => new THREE.ConeGeometry(0.055, 0.25, 8), cream, {
    pos: [0.22, 1.22, 0.04], rot: [-0.2, 0, -1.0], outline: false
  });

  // 날카로운 닌자 눈
  addMirror(body, () => new THREE.BoxGeometry(0.115, 0.065, 0.04), white, {
    pos: [0.11, 1.19, 0.24], rot: [0, 0, -0.22], outline: false
  });
  addExpressiveEyes(body, {
    x: 0.11, y: 1.19, z: 0.265, radius: 0.038,
    irisColor: 0xDC2626, browAngle: 0.26, browColor: 0x1E3A8A
  });

  // 등 뒤 반투명 하늘색 회전 물수리검 (다중 날 + 빛나는 중심 코어)
  const shuriken = new THREE.Group();
  shuriken.position.set(0, 0.84, -0.34);
  shuriken.userData.propType = 'shuriken';
  addPart(shuriken, new THREE.TorusGeometry(0.18, 0.036, 10, 20), shurikenMat, {
    outline: false, castShadow: false
  });
  addPart(shuriken, new THREE.SphereGeometry(0.07, 10, 8), shurikenMat, {
    outline: false, castShadow: false
  });
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    addPart(shuriken, new THREE.ConeGeometry(0.098, 0.34, 4), shurikenMat, {
      pos: [Math.cos(a) * 0.29, Math.sin(a) * 0.29, 0],
      rot: [0, 0, a - Math.PI / 2],
      scale: [0.85, 1.0, 0.26],
      outline: false,
      castShadow: false
    });
  }
  body.add(shuriken);
  recordBasePose(shuriken);
  animParts.prop = shuriken;

  registerAnimLimbs(animParts, {
    armL: arms[0], armR: arms[1],
    legL: legs[0], legR: legs[1]
  });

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
  const midMat = celMat(0xFB923C, {
    emissive: 0xF97316,
    emissiveIntensity: 0.95,
    unlit: true
  });
  const innerMat = celMat(0xFEF08A, {
    emissive: 0xFACC15,
    emissiveIntensity: 1.0,
    unlit: true
  });
  addPart(flame, new THREE.ConeGeometry(0.125 * scale, 0.34 * scale, 12), outerMat, {
    pos: [0, 0.16 * scale, 0], outline: false, castShadow: false
  });
  addPart(flame, new THREE.SphereGeometry(0.115 * scale, 12, 10), outerMat, {
    pos: [0, 0.04 * scale, 0], outline: false, castShadow: false
  });
  addPart(flame, new THREE.ConeGeometry(0.09 * scale, 0.25 * scale, 10), midMat, {
    pos: [0.02 * scale, 0.14 * scale, 0.015 * scale], outline: false, castShadow: false
  });
  addPart(flame, new THREE.ConeGeometry(0.064 * scale, 0.19 * scale, 8), innerMat, {
    pos: [0, 0.10 * scale, 0.025 * scale], outline: false, castShadow: false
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
  const claw = celMat(0xF8FAFC);

  // 다리 & 발 + 귀여운 발톱
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.16, 0.14, 0.02);
    addPart(leg, new THREE.SphereGeometry(0.115, 12, 10), orange, {
      pos: [0, 0, 0], scale: [0.95, 0.95, 1.25]
    });
    addPart(leg, new THREE.SphereGeometry(0.095, 10, 8), orange, {
      pos: [0, -0.08, 0.08], scale: [0.95, 0.62, 1.35]
    });
    addPart(leg, new THREE.ConeGeometry(0.024, 0.06, 6), claw, {
      pos: [0, -0.09, 0.20], rot: [Math.PI / 2, 0, 0], outline: false
    });
    body.add(leg);
    legs.push(leg);
  }

  // 몸통 & 크림색 배
  addPart(body, createChibiTorsoGeometry(0.22, 0.30, 0.19, 0.48), orange, {
    pos: [0, 0.14, 0], scale: [0.98, 1.0, 0.94]
  });
  addPart(body, new THREE.SphereGeometry(0.22, 14, 12), cream, {
    pos: [0, 0.38, 0.14], scale: [0.9, 1.05, 0.62], outline: false
  });

  // 짧은 공룡 팔
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(s * 0.23, 0.50, 0.10);
    arm.rotation.set(0.4, 0, -s * 0.35);
    addPart(arm, new THREE.CapsuleGeometry(0.062, 0.12, 6, 8), orange, {
      pos: [s * 0.04, -0.06, 0.05]
    });
    body.add(arm);
    arms.push(arm);
  }

  // 머리 & 주둥이 + 콧구멍 + 눈 + 미소
  addPart(body, new THREE.SphereGeometry(0.27, 18, 14), orange, {
    pos: [0, 0.81, 0.05], scale: [0.98, 0.96, 1.04]
  });
  addPart(body, new THREE.SphereGeometry(0.14, 12, 10), orange, {
    pos: [0, 0.76, 0.24], scale: [1.15, 0.78, 0.92]
  });
  addMirror(body, () => new THREE.SphereGeometry(0.015, 6, 6), dark, {
    pos: [0.045, 0.80, 0.365], outline: false, castShadow: false
  });
  addExpressiveEyes(body, {
    x: 0.115, y: 0.86, z: 0.28, radius: 0.055,
    scleraColor: 0xFFFFFF, irisColor: 0x0F766E, pupilColor: 0x0F172A
  });
  addSmileArc(body, 0.71, 0.35, dark, 0.065, 0.012);

  // 곡선 꼬리 + 발광 불꽃
  const tail = new THREE.Group();
  tail.position.set(0, 0.20, -0.23);
  const tailGeo = createTaperedTubeGeometry([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.02, -0.22),
    new THREE.Vector3(0, 0.12, -0.38),
    new THREE.Vector3(0, 0.28, -0.44)
  ], 14, 0.11, 0.042, 10);
  addPart(tail, tailGeo, orange);
  const flame = buildFlameTip(0.95);
  flame.position.set(0, 0.30, -0.44);
  tail.add(flame);
  body.add(tail);
  recordBasePose(tail);
  animParts.tail = tail;
  animParts.flame = flame;

  registerAnimLimbs(animParts, {
    armL: arms[0], armR: arms[1],
    legL: legs[0], legR: legs[1]
  });

  return { group, animParts, animStyle: 'normal', baseHeight: 1.16 };
}

// #5 리자드
function buildCharmeleon() {
  const { group, body, animParts } = makeBaseRig('Poke3D_5_Charmeleon');
  const crimson = celMat(0xDC2626);
  const cream = celMat(0xFEF3C7);
  const claw = celMat(0xF8FAFC);
  const dark = celMat(0x1A1829);

  // 다리 & 발톱
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.18, 0.24, 0.02);
    addPart(leg, new THREE.CapsuleGeometry(0.082, 0.16, 6, 10), crimson, { pos: [0, -0.06, 0] });
    addPart(leg, new THREE.SphereGeometry(0.11, 10, 8), crimson, {
      pos: [0, -0.17, 0.08], scale: [1.0, 0.65, 1.35]
    });
    addPart(leg, new THREE.ConeGeometry(0.032, 0.09, 6), claw, {
      pos: [0, -0.18, 0.21], rot: [Math.PI / 2, 0, 0], outline: false
    });
    body.add(leg);
    legs.push(leg);
  }

  // 몸통 & 크림 배
  addPart(body, createChibiTorsoGeometry(0.24, 0.32, 0.18, 0.54), crimson, {
    pos: [0, 0.24, 0], scale: [0.98, 1.0, 0.94]
  });
  addPart(body, new THREE.SphereGeometry(0.24, 14, 12), cream, {
    pos: [0, 0.49, 0.15], scale: [0.9, 1.08, 0.62], outline: false
  });

  // 팔
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(s * 0.26, 0.65, 0.08);
    arm.rotation.set(0.45, 0, -s * 0.45);
    addPart(arm, new THREE.CapsuleGeometry(0.055, 0.18, 6, 8), crimson, {
      pos: [s * 0.05, -0.08, 0.05]
    });
    addPart(arm, new THREE.ConeGeometry(0.025, 0.07, 6), claw, {
      pos: [s * 0.07, -0.20, 0.08], rot: [Math.PI, 0, 0], outline: false
    });
    body.add(arm);
    arms.push(arm);
  }

  // 머리 + 주둥이 + 뒤로 뻗은 뿔 1개 + 콧구멍
  addPart(body, new THREE.SphereGeometry(0.27, 18, 14), crimson, {
    pos: [0, 0.98, 0.06], scale: [0.95, 0.94, 1.08]
  });
  addPart(body, new THREE.SphereGeometry(0.15, 12, 10), crimson, {
    pos: [0, 0.93, 0.25], scale: [1.05, 0.78, 1.1]
  });
  addMirror(body, () => new THREE.SphereGeometry(0.016, 6, 6), dark, {
    pos: [0.05, 0.97, 0.39], outline: false, castShadow: false
  });
  addPart(body, new THREE.ConeGeometry(0.095, 0.34, 10), crimson, {
    pos: [0, 1.16, -0.14], rot: [-1.05, 0, 0]
  });

  // 날카로운 눈
  addExpressiveEyes(body, {
    x: 0.115, y: 1.02, z: 0.29, radius: 0.052,
    scleraColor: 0xFFFFFF, irisColor: 0x0F766E, browAngle: 0.22, browColor: 0x991B1B
  });

  // 곡선 꼬리 + 더 커진 발광 불꽃
  const tail = new THREE.Group();
  tail.position.set(0, 0.26, -0.24);
  const tailGeo = createTaperedTubeGeometry([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.02, -0.26),
    new THREE.Vector3(0, 0.15, -0.46),
    new THREE.Vector3(0, 0.34, -0.52)
  ], 16, 0.125, 0.045, 10);
  addPart(tail, tailGeo, crimson);
  const flame = buildFlameTip(1.2);
  flame.position.set(0, 0.36, -0.52);
  tail.add(flame);
  body.add(tail);
  recordBasePose(tail);
  animParts.tail = tail;
  animParts.flame = flame;

  registerAnimLimbs(animParts, {
    armL: arms[0], armR: arms[1],
    legL: legs[0], legR: legs[1]
  });

  return { group, animParts, animStyle: 'normal', baseHeight: 1.36 };
}

// #6 리자몽
function buildCharizard() {
  const { group, body, animParts } = makeBaseRig('Poke3D_6_Charizard');
  const orange = celMat(0xF97316);
  const cream = celMat(0xFEF3C7);
  const teal = celMat(0x0D9488);
  const claw = celMat(0xF8FAFC);
  const dark = celMat(0x1A1829);

  // 듬직한 드래곤 다리 & 발톱
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.21, 0.26, 0.02);
    addPart(leg, new THREE.CapsuleGeometry(0.095, 0.18, 6, 10), orange, { pos: [0, -0.06, 0] });
    addPart(leg, new THREE.SphereGeometry(0.13, 12, 10), orange, {
      pos: [0, -0.18, 0.09], scale: [1.05, 0.65, 1.4]
    });
    addPart(leg, new THREE.ConeGeometry(0.036, 0.10, 6), claw, {
      pos: [0, -0.19, 0.25], rot: [Math.PI / 2, 0, 0], outline: false
    });
    body.add(leg);
    legs.push(leg);
  }

  // 몸통 & 크림색 배
  addPart(body, createChibiTorsoGeometry(0.28, 0.39, 0.20, 0.62), orange, {
    pos: [0, 0.25, 0], scale: [1.02, 1.0, 0.96]
  });
  addPart(body, new THREE.SphereGeometry(0.30, 14, 12), cream, {
    pos: [0, 0.52, 0.18], scale: [0.95, 1.06, 0.65], outline: false
  });

  // 팔
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(s * 0.30, 0.78, 0.10);
    arm.rotation.set(0.45, 0, -s * 0.45);
    addPart(arm, new THREE.CapsuleGeometry(0.06, 0.22, 6, 8), orange, {
      pos: [s * 0.06, -0.10, 0.05]
    });
    addPart(arm, new THREE.ConeGeometry(0.026, 0.08, 6), claw, {
      pos: [s * 0.08, -0.23, 0.08], rot: [Math.PI, 0, 0], outline: false
    });
    body.add(arm);
    arms.push(arm);
  }

  // 목 & 드래곤 머리 + 뿔 2개 + 콧구멍
  addPart(body, new THREE.CylinderGeometry(0.14, 0.18, 0.30, 12), orange, {
    pos: [0, 1.02, 0.04], rot: [0.12, 0, 0]
  });
  addPart(body, new THREE.SphereGeometry(0.25, 18, 14), orange, {
    pos: [0, 1.24, 0.09], scale: [0.96, 0.90, 1.12]
  });
  addPart(body, new THREE.SphereGeometry(0.16, 12, 10), orange, {
    pos: [0, 1.18, 0.29], scale: [1.06, 0.75, 1.15]
  });
  addMirror(body, () => new THREE.SphereGeometry(0.017, 6, 6), dark, {
    pos: [0.055, 1.22, 0.44], outline: false, castShadow: false
  });
  addMirror(body, () => new THREE.ConeGeometry(0.068, 0.36, 10), orange, {
    pos: [0.12, 1.42, -0.10], rot: [-0.95, 0, -0.18]
  });
  addExpressiveEyes(body, {
    x: 0.11, y: 1.28, z: 0.31, radius: 0.048,
    scleraColor: 0xFFFFFF, irisColor: 0x0F766E, browAngle: 0.22, browColor: 0xC2410C
  });

  // 정교한 드래곤 날개 (청록색 스캘럽 날개 막 + 주황색 날개 뼈대 + 날개 끝 발톱)
  function buildWing(side) {
    const wing = new THREE.Group();
    wing.position.set(side * 0.24, 0.88, -0.20);
    wing.rotation.set(0.06, side * 0.24, side * 0.10);

    addPart(wing, createDragonWingMembrane(side), teal, {
      pos: [0, 0, 0], outline: 1.03
    });
    const boneGeo = createTaperedTubeGeometry([
      new THREE.Vector3(0, 0, 0.01),
      new THREE.Vector3(side * 0.32, 0.24, 0.01),
      new THREE.Vector3(side * 0.54, 0.36, 0.0),
      new THREE.Vector3(side * 0.72, 0.18, -0.02)
    ], 12, 0.048, 0.026, 8);
    addPart(wing, boneGeo, orange);
    addPart(wing, new THREE.ConeGeometry(0.028, 0.09, 6), claw, {
      pos: [side * 0.55, 0.40, 0.01], rot: [0, 0, -side * 0.2], outline: false
    });

    recordBasePose(wing);
    return wing;
  }
  const wingL = buildWing(-1);
  const wingR = buildWing(1);
  body.add(wingL, wingR);
  animParts.wingL = wingL;
  animParts.wingR = wingR;

  // 굵은 곡선 꼬리 + 활활 타는 불꽃
  const tail = new THREE.Group();
  tail.position.set(0, 0.28, -0.30);
  const tailGeo = createTaperedTubeGeometry([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.02, -0.30),
    new THREE.Vector3(0, 0.18, -0.54),
    new THREE.Vector3(0, 0.40, -0.62)
  ], 16, 0.145, 0.048, 10);
  addPart(tail, tailGeo, orange);
  const flame = buildFlameTip(1.42);
  flame.position.set(0, 0.42, -0.62);
  tail.add(flame);
  body.add(tail);
  recordBasePose(tail);
  animParts.tail = tail;
  animParts.flame = flame;

  registerAnimLimbs(animParts, {
    armL: arms[0], armR: arms[1],
    legL: legs[0], legR: legs[1]
  });

  return { group, animParts, animStyle: 'normal', baseHeight: 1.62 };
}

// #447 리오르
function buildRiolu() {
  const { group, body, animParts } = makeBaseRig('Poke3D_447_Riolu');
  const blue = celMat(0x2563EB);
  const dark = celMat(0x1E293B);
  const yellow = celMat(0xFACC15);

  // 검은 다리 + 파란 허벅지
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.14, 0.30, 0);
    addPart(leg, new THREE.SphereGeometry(0.11, 10, 8), blue, {
      pos: [s * 0.01, 0.02, 0], scale: [0.95, 1.15, 1.0]
    });
    addPart(leg, new THREE.CapsuleGeometry(0.062, 0.16, 6, 8), dark, { pos: [0, -0.14, 0] });
    addPart(leg, new THREE.SphereGeometry(0.095, 10, 8), dark, {
      pos: [0, -0.24, 0.08], scale: [0.95, 0.6, 1.35]
    });
    body.add(leg);
    legs.push(leg);
  }

  // 검은 몸통 + 파란 팔 + 노란 목 카라
  addPart(body, createChibiTorsoGeometry(0.16, 0.20, 0.15, 0.38), dark, { pos: [0, 0.29, 0] });
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(s * 0.20, 0.58, 0.04);
    arm.rotation.set(0.35, 0, -s * 0.45);
    addPart(arm, new THREE.CapsuleGeometry(0.052, 0.18, 6, 8), blue, {
      pos: [s * 0.04, -0.09, 0.04]
    });
    addPart(arm, new THREE.SphereGeometry(0.062, 8, 6), dark, {
      pos: [s * 0.06, -0.20, 0.06]
    });
    body.add(arm);
    arms.push(arm);
  }
  addPart(body, new THREE.TorusGeometry(0.17, 0.052, 10, 18), yellow, {
    pos: [0, 0.67, 0], rot: [Math.PI / 2, 0, 0]
  });

  // 파란 머리 + 주둥이 + 검은 마스크 + 붉은 눈
  addPart(body, new THREE.SphereGeometry(0.25, 18, 14), blue, {
    pos: [0, 0.89, 0.03], scale: [1.0, 0.96, 1.02]
  });
  addPart(body, new THREE.SphereGeometry(0.11, 10, 8), blue, {
    pos: [0, 0.84, 0.22], scale: [1.1, 0.8, 0.92]
  });
  addPart(body, new THREE.BoxGeometry(0.38, 0.13, 0.14), dark, {
    pos: [0, 0.92, 0.19], outline: false
  });
  addExpressiveEyes(body, {
    x: 0.105, y: 0.92, z: 0.265, radius: 0.048,
    irisColor: 0xEF4444, browAngle: 0.14, browColor: 0x0F172A
  });

  // 강아지 귀 + 뒤 오라 장식
  const ears = [];
  for (const s of [-1, 1]) {
    const ear = new THREE.Group();
    ear.position.set(s * 0.16, 1.04, 0.02);
    ear.rotation.set(0.1, 0, -s * 0.25);
    addPart(ear, new THREE.ConeGeometry(0.075, 0.22, 10), blue, { pos: [0, 0.08, 0] });
    body.add(ear);
    ears.push(ear);
  }
  addMirror(body, () => new THREE.SphereGeometry(0.065, 8, 6), dark, {
    pos: [0.14, 0.85, -0.18], scale: [0.8, 1.35, 0.9]
  });

  // 파란 꼬리
  const tail = new THREE.Group();
  tail.position.set(0, 0.30, -0.19);
  addPart(tail, new THREE.ConeGeometry(0.075, 0.28, 10), blue, {
    pos: [0, 0.06, -0.11], rot: [-1.0, 0, 0]
  });
  body.add(tail);
  recordBasePose(tail);
  animParts.tail = tail;

  registerAnimLimbs(animParts, {
    armL: arms[0], armR: arms[1],
    legL: legs[0], legR: legs[1],
    earL: ears[0], earR: ears[1]
  });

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
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.16, 0.44, 0);
    addPart(leg, new THREE.SphereGeometry(0.145, 14, 12), blue, {
      pos: [s * 0.01, 0.02, 0], scale: [0.95, 1.25, 1.05]
    });
    addPart(leg, new THREE.CapsuleGeometry(0.062, 0.28, 6, 8), dark, { pos: [0, -0.22, 0] });
    addPart(leg, new THREE.SphereGeometry(0.095, 10, 8), dark, {
      pos: [0, -0.38, 0.09], scale: [0.95, 0.55, 1.45]
    });
    body.add(leg);
    legs.push(leg);
  }

  // 크림색 가슴 털 + 검은 몸통 코어 + 은빛 가슴 스파이크
  addPart(body, createChibiTorsoGeometry(0.18, 0.22, 0.16, 0.48), cream, {
    pos: [0, 0.54, 0]
  });
  addPart(body, new THREE.BoxGeometry(0.32, 0.14, 0.30), dark, {
    pos: [0, 0.98, 0]
  });
  addPart(body, new THREE.ConeGeometry(0.055, 0.19, 10), silver, {
    pos: [0, 0.80, 0.22], rot: [Math.PI / 2, 0, 0]
  });

  // 전사 팔 + 손등 스파이크
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(s * 0.22, 0.92, 0.04);
    arm.rotation.set(0.35, 0, -s * 0.42);
    addPart(arm, new THREE.CapsuleGeometry(0.052, 0.24, 6, 8), blue, {
      pos: [s * 0.05, -0.12, 0.04]
    });
    addPart(arm, new THREE.SphereGeometry(0.072, 8, 6), dark, {
      pos: [s * 0.08, -0.26, 0.07]
    });
    addPart(arm, new THREE.ConeGeometry(0.028, 0.09, 6), silver, {
      pos: [s * 0.10, -0.24, 0.13], rot: [Math.PI / 2, 0, 0], outline: false
    });
    body.add(arm);
    arms.push(arm);
  }

  // 머리 & 늑대 주둥이 + 검은 마스크 + 붉은 눈
  addPart(body, new THREE.SphereGeometry(0.22, 18, 14), blue, {
    pos: [0, 1.18, 0.04], scale: [0.96, 0.96, 1.06]
  });
  addPart(body, new THREE.ConeGeometry(0.11, 0.26, 10), blue, {
    pos: [0, 1.12, 0.24], rot: [Math.PI / 2, 0, 0]
  });
  addPart(body, new THREE.BoxGeometry(0.34, 0.12, 0.14), dark, {
    pos: [0, 1.21, 0.18], outline: false
  });
  addExpressiveEyes(body, {
    x: 0.095, y: 1.21, z: 0.255, radius: 0.042,
    irisColor: 0xEF4444, browAngle: 0.22, browColor: 0x0F172A
  });

  // 뾰족한 늑대 귀 + 뒤 파동 오라 4가닥
  const ears = [];
  for (const s of [-1, 1]) {
    const ear = new THREE.Group();
    ear.position.set(s * 0.13, 1.34, 0.02);
    ear.rotation.set(0.08, 0, -s * 0.18);
    addPart(ear, new THREE.ConeGeometry(0.075, 0.34, 10), blue, { pos: [0, 0.14, 0] });
    body.add(ear);
    ears.push(ear);
  }
  addMirror(body, () => new THREE.CapsuleGeometry(0.048, 0.24, 6, 8), dark, {
    pos: [0.16, 1.04, -0.18], rot: [0.55, 0, -0.22]
  });

  // 파란 꼬리
  const tail = new THREE.Group();
  tail.position.set(0, 0.48, -0.20);
  const tailGeo = createTaperedTubeGeometry([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.04, -0.18),
    new THREE.Vector3(0, 0.14, -0.34)
  ], 12, 0.085, 0.03, 8);
  addPart(tail, tailGeo, blue);
  body.add(tail);
  recordBasePose(tail);
  animParts.tail = tail;

  registerAnimLimbs(animParts, {
    armL: arms[0], armR: arms[1],
    legL: legs[0], legR: legs[1],
    earL: ears[0], earR: ears[1]
  });

  return { group, animParts, animStyle: 'normal', baseHeight: 1.58 };
}

// #813 염버니
function buildScorbunny() {
  const { group, body, animParts } = makeBaseRig('Poke3D_813_Scorbunny');
  const white = celMat(0xF8FAFC);
  const orange = celMat(0xF97316);
  const yellow = celMat(0xFACC15);
  const dark = celMat(0x1A1829);

  // 긴 토끼 발 + 주황 발바닥 패드
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.13, 0.24, 0);
    addPart(leg, new THREE.CapsuleGeometry(0.055, 0.16, 6, 8), white, { pos: [0, -0.08, 0] });
    addPart(leg, new THREE.SphereGeometry(0.095, 10, 8), white, {
      pos: [s * 0.01, -0.18, 0.09], scale: [0.95, 0.55, 1.65]
    });
    addPart(leg, new THREE.BoxGeometry(0.11, 0.03, 0.16), orange, {
      pos: [s * 0.01, -0.215, 0.12], outline: false
    });
    body.add(leg);
    legs.push(leg);
  }

  // 몸통 & 주황 목 칼라
  addPart(body, createChibiTorsoGeometry(0.18, 0.24, 0.16, 0.42), white, {
    pos: [0, 0.23, 0], scale: [0.94, 1.0, 0.9]
  });
  addPart(body, new THREE.TorusGeometry(0.17, 0.055, 10, 18), orange, {
    pos: [0, 0.64, 0], rot: [Math.PI / 2, 0, 0]
  });

  // 팔
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(s * 0.19, 0.56, 0.04);
    arm.rotation.set(0.35, 0, -s * 0.5);
    addPart(arm, new THREE.CapsuleGeometry(0.045, 0.16, 6, 8), white, {
      pos: [s * 0.04, -0.08, 0.04]
    });
    body.add(arm);
    arms.push(arm);
  }

  // 머리 + 노란 반창고 무늬 + 활기찬 눈 + 귀여운 W 입
  addPart(body, new THREE.SphereGeometry(0.24, 18, 14), white, {
    pos: [0, 0.84, 0.03], scale: [1.02, 0.96, 0.96]
  });
  addPart(body, new THREE.BoxGeometry(0.16, 0.065, 0.05), yellow, {
    pos: [0, 0.845, 0.25], outline: false
  });
  addExpressiveEyes(body, {
    x: 0.105, y: 0.88, z: 0.245, radius: 0.048,
    scleraColor: 0xFFFFFF, irisColor: 0xDC2626
  });
  addWavyMouth(body, 0.77, 0.26, dark, 0.022);

  // 끝이 주황색인 긴 토끼 귀
  const ears = [];
  for (const s of [-1, 1]) {
    const ear = new THREE.Group();
    ear.position.set(s * 0.12, 1.04, 0);
    ear.rotation.set(-0.1, 0, -s * 0.22);
    addPart(ear, new THREE.CapsuleGeometry(0.058, 0.22, 6, 10), white, { pos: [0, 0.14, 0] });
    addPart(ear, new THREE.ConeGeometry(0.058, 0.16, 10), orange, { pos: [0, 0.34, 0] });
    body.add(ear);
    ears.push(ear);
  }

  // 몽실몽실 토끼 꼬리
  const tail = new THREE.Group();
  tail.position.set(0, 0.32, -0.22);
  addPart(tail, new THREE.SphereGeometry(0.095, 10, 8), white, { pos: [0, 0, -0.05] });
  body.add(tail);
  recordBasePose(tail);
  animParts.tail = tail;

  registerAnimLimbs(animParts, {
    armL: arms[0], armR: arms[1],
    legL: legs[0], legR: legs[1],
    earL: ears[0], earR: ears[1]
  });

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
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.14, 0.36, 0);
    addPart(leg, new THREE.CapsuleGeometry(0.06, 0.24, 6, 8), white, { pos: [0, -0.14, 0] });
    addPart(leg, new THREE.SphereGeometry(0.095, 10, 8), white, {
      pos: [s * 0.01, -0.30, 0.09], scale: [0.95, 0.55, 1.55]
    });
    addPart(leg, new THREE.BoxGeometry(0.12, 0.04, 0.12), red, {
      pos: [s * 0.01, -0.33, 0.14], outline: false
    });
    body.add(leg);
    legs.push(leg);
  }

  // 검은 몸통 (후드 재킷 느낌)
  addPart(body, createChibiTorsoGeometry(0.19, 0.23, 0.17, 0.48), charcoal, { pos: [0, 0.36, 0] });
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(s * 0.21, 0.72, 0.04);
    arm.rotation.set(0.25, 0, -s * 0.35);
    addPart(arm, new THREE.CapsuleGeometry(0.052, 0.22, 6, 8), charcoal, {
      pos: [s * 0.04, -0.12, 0.03]
    });
    body.add(arm);
    arms.push(arm);
  }

  // 붉은 후드 칼라(스카프)
  addPart(body, new THREE.CylinderGeometry(0.24, 0.25, 0.22, 16), red, {
    pos: [0, 0.88, 0.02]
  });

  // 머리 + 삐쭉 솟은 붉은 귀 + 쿨한 노란 테두리 눈
  addPart(body, new THREE.SphereGeometry(0.22, 18, 14), charcoal, {
    pos: [0, 1.04, 0.03], scale: [1.0, 0.94, 0.96]
  });
  const ears = [];
  for (const s of [-1, 1]) {
    const ear = new THREE.Group();
    ear.position.set(s * 0.12, 1.20, -0.02);
    ear.rotation.set(-0.22, 0, -s * 0.36);
    addPart(ear, new THREE.ConeGeometry(0.075, 0.38, 10), red, { pos: [0, 0.18, 0] });
    addPart(ear, new THREE.BoxGeometry(0.04, 0.14, 0.04), yellow, {
      pos: [0, 0.12, 0.04], outline: false
    });
    body.add(ear);
    ears.push(ear);
  }
  addMirror(body, () => new THREE.SphereGeometry(0.065, 8, 6), yellow, {
    pos: [0.095, 1.06, 0.21], scale: [1.1, 0.85, 0.5], outline: false
  });
  addExpressiveEyes(body, {
    x: 0.095, y: 1.06, z: 0.24, radius: 0.038,
    browAngle: 0.22, browColor: 0xEF4444
  });

  registerAnimLimbs(animParts, {
    armL: arms[0], armR: arms[1],
    legL: legs[0], legR: legs[1],
    earL: ears[0], earR: ears[1]
  });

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
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.16, 0.44, 0);
    addPart(leg, new THREE.SphereGeometry(0.145, 12, 10), navy, {
      pos: [s * 0.01, 0.04, 0], scale: [0.95, 1.15, 1.05]
    });
    addPart(leg, new THREE.CapsuleGeometry(0.062, 0.28, 6, 8), white, { pos: [0, -0.22, 0] });
    addPart(leg, new THREE.CylinderGeometry(0.076, 0.076, 0.10, 12), orange, {
      pos: [0, -0.26, 0], outline: false
    });
    addPart(leg, new THREE.SphereGeometry(0.10, 10, 8), white, {
      pos: [0, -0.38, 0.10], scale: [0.95, 0.55, 1.55]
    });
    body.add(leg);
    legs.push(leg);
  }
  addPart(body, new THREE.CylinderGeometry(0.21, 0.23, 0.18, 14), navy, {
    pos: [0, 0.52, 0]
  });

  // 하얀 유니폼 상체 + 붉은 어깨 포인트 + 노란 가슴 줄
  addPart(body, createChibiTorsoGeometry(0.18, 0.21, 0.16, 0.44), white, {
    pos: [0, 0.58, 0]
  });
  addPart(body, new THREE.BoxGeometry(0.28, 0.08, 0.26), red, {
    pos: [0, 0.94, 0], outline: false
  });
  addPart(body, new THREE.BoxGeometry(0.16, 0.10, 0.06), yellow, {
    pos: [0, 0.78, 0.18], outline: false
  });

  // 팔
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(s * 0.22, 0.90, 0.04);
    arm.rotation.set(0.35, 0, -s * 0.48);
    addPart(arm, new THREE.CapsuleGeometry(0.048, 0.24, 6, 8), white, {
      pos: [s * 0.05, -0.12, 0.04]
    });
    addPart(arm, new THREE.SphereGeometry(0.058, 8, 6), red, {
      pos: [s * 0.08, -0.24, 0.06]
    });
    body.add(arm);
    arms.push(arm);
  }

  // 머리 + 이마 붉은 왕관 문양
  addPart(body, new THREE.SphereGeometry(0.22, 18, 14), white, {
    pos: [0, 1.16, 0.03], scale: [1.0, 0.96, 0.98]
  });
  addPart(body, new THREE.ConeGeometry(0.11, 0.16, 5), red, {
    pos: [0, 1.32, 0.14], rot: [0.35, 0, 0]
  });
  addPart(body, new THREE.SphereGeometry(0.042, 8, 6), yellow, {
    pos: [0, 1.29, 0.21], outline: false
  });

  // 긴 토끼 귀 (하얀 바탕 + 붉은/노란 줄무늬)
  const ears = [];
  for (const s of [-1, 1]) {
    const ear = new THREE.Group();
    ear.position.set(s * 0.11, 1.34, -0.02);
    ear.rotation.set(-0.28, 0, -s * 0.26);
    addPart(ear, new THREE.CapsuleGeometry(0.054, 0.24, 6, 10), white, { pos: [0, 0.16, 0] });
    addPart(ear, new THREE.CylinderGeometry(0.058, 0.058, 0.09, 10), red, { pos: [0, 0.24, 0], outline: false });
    addPart(ear, new THREE.ConeGeometry(0.054, 0.14, 10), yellow, { pos: [0, 0.38, 0] });
    body.add(ear);
    ears.push(ear);
  }
  addExpressiveEyes(body, {
    x: 0.095, y: 1.18, z: 0.23, radius: 0.044,
    scleraColor: 0xFFFFFF, irisColor: 0xDC2626, browAngle: 0.16, browColor: 0x1E293B
  });

  // 발 옆에 떠 있는 정교한 불꽃 축구공 (animParts.prop)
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
    opacity: 0.62,
    unlit: true
  });
  addPart(fireball, new THREE.IcosahedronGeometry(0.135, 1), fireCoreMat, { outline: 1.06 });
  addPart(fireball, new THREE.TorusGeometry(0.165, 0.028, 8, 18), fireGlowMat, {
    rot: [Math.PI / 3, 0.4, 0], outline: false, castShadow: false
  });
  addPart(fireball, new THREE.TorusGeometry(0.165, 0.022, 8, 18), fireGlowMat, {
    rot: [-Math.PI / 4, -0.5, 0.4], outline: false, castShadow: false
  });
  body.add(fireball);
  recordBasePose(fireball);
  animParts.prop = fireball;

  registerAnimLimbs(animParts, {
    armL: arms[0], armR: arms[1],
    legL: legs[0], legR: legs[1],
    earL: ears[0], earR: ears[1]
  });

  return { group, animParts, animStyle: 'normal', baseHeight: 1.62 };
}

// #132 메타몽 (젤리 슬라임 실루엣 + animStyle: 'jelly')
function buildDitto() {
  const { group, body, animParts } = makeBaseRig('Poke3D_132_Ditto');
  const purple = celMat(0xC084FC);
  const dark = celMat(0x1A1829, { unlit: true });
  const glossy = celMat(0xF3E8FF, { unlit: true, transparent: true, opacity: 0.55 });

  // 여러 구체를 부드럽게 겹친 물결 형태 젤리 몸체 (발바닥 y = 0 밀착)
  addPart(body, new THREE.SphereGeometry(0.44, 20, 16), purple, {
    pos: [0, 0.34, 0], scale: [1.18, 0.84, 1.02]
  });
  const skirtLobes = [
    [-0.36, 0.16, 0.14, 0.20],
    [0.36, 0.16, 0.14, 0.20],
    [-0.24, 0.15, -0.26, 0.22],
    [0.24, 0.15, -0.26, 0.22],
    [0, 0.16, 0.32, 0.21],
    [0, 0.15, -0.32, 0.20]
  ];
  for (const [lx, ly, lz, lr] of skirtLobes) {
    addPart(body, new THREE.SphereGeometry(lr, 14, 12), purple, {
      pos: [lx, ly, lz], scale: [1.15, 0.78, 1.05], outline: 1.045
    });
  }
  // 양쪽 귀여운 말랑 팔 돌기
  addMirror(body, () => new THREE.SphereGeometry(0.15, 14, 12), purple, {
    pos: [0.46, 0.44, 0.04], rot: [0, 0, -0.35], scale: [1.25, 0.82, 0.88]
  });
  // 머리 위 물결 2봉우리 + 광택 하이라이트
  addPart(body, new THREE.SphereGeometry(0.24, 14, 12), purple, {
    pos: [-0.14, 0.66, -0.02], scale: [1.05, 0.88, 0.95]
  });
  addPart(body, new THREE.SphereGeometry(0.22, 14, 12), purple, {
    pos: [0.16, 0.64, 0.0], scale: [1.02, 0.84, 0.95]
  });
  addPart(body, new THREE.SphereGeometry(0.085, 10, 8), glossy, {
    pos: [-0.18, 0.72, 0.18], scale: [1.3, 0.7, 0.6], outline: false, castShadow: false
  });

  // 트레이드마크 점 눈 2개 (· ·) + 심플한 가로 미소 입 (‿)
  addMirror(body, () => new THREE.SphereGeometry(0.036, 10, 8), dark, {
    pos: [0.14, 0.50, 0.43], scale: [1, 1, 0.5], outline: false, castShadow: false
  });
  addPart(body, new THREE.TorusGeometry(0.14, 0.022, 8, 16, Math.PI * 0.78), dark, {
    pos: [0, 0.46, 0.435],
    rot: [0, 0, Math.PI * 1.11],
    scale: [1.15, 0.62, 0.5],
    outline: false,
    castShadow: false
  });

  return { group, animParts, animStyle: 'jelly', baseHeight: 1.05 };
}

/* ---------- 4. ID -> 빌더 레지스트리 ---------- */
const CATALOG_HELPERS = {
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
  132: buildDitto,
  ...createPokemon3DExtA(THREE, CATALOG_HELPERS),
  ...createPokemon3DExtB(THREE, CATALOG_HELPERS)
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

export function animatePokemon3D(entry, dt, t, isMoving, careMood = null) {
  if (!entry || !entry.group) return;
  const parts = entry.animParts || {};
  const body = parts.body || entry.group;
  const time = Number.isFinite(t) ? t : 0;
  const delta = Math.min(0.1, Math.max(0, Number(dt) || 0.016));
  const moving = !!isMoving;

  const moodMode = (careMood && typeof careMood === 'object')
    ? String(careMood.mode || 'idle')
    : (typeof careMood === 'string' ? careMood : 'idle');
  const moodProgress = (careMood && typeof careMood === 'object' && Number.isFinite(Number(careMood.progress)))
    ? Math.max(0, Math.min(1, Number(careMood.progress)))
    : 0;
  const isPetting = moodMode === 'petting';
  const isBathing = moodMode === 'bathing';
  const isSoapy = moodMode === 'soapy';
  const isRinsing = moodMode === 'rinsing';
  const isShakeOff = moodMode === 'shakeOff';
  const isEating = moodMode === 'eating';
  const isHappy = moodMode === 'happy';
  const isBathAny = isBathing || isSoapy || isRinsing || isShakeOff;
  const isExcited = isPetting || isEating || isHappy || isBathAny;

  if (entry.animStyle === 'jelly') {
    // 메타몽 전용 말랑 젤리 X/Y/Z 스쿼시 & 출렁임
    let speed = moving ? 8.5 : 3.2;
    let amp = moving ? 0.16 : 0.075;
    if (isShakeOff) {
      speed = 28.0;
      amp = 0.21 * Math.max(0.25, moodProgress);
    } else if (isRinsing) {
      speed = 20.0;
      amp = 0.14;
    } else if (isBathing) {
      speed = 16.5;
      amp = 0.14 + moodProgress * 0.07;
    } else if (isSoapy) {
      speed = 5.4;
      amp = 0.11;
    } else if (isPetting) {
      speed = 4.6;
      amp = 0.115 + moodProgress * 0.035;
    } else if (isEating) {
      speed = 14.5;
      amp = 0.18;
    } else if (isHappy) {
      speed = 11.5;
      amp = 0.17;
    }
    const wave = Math.sin(time * speed);
    const wave2 = Math.cos(time * speed * 0.7);
    const sy = (isRinsing ? 0.88 : 1) + wave * amp;
    const sx = (isRinsing ? 1.10 : 1) - wave * amp * 0.65 + wave2 * (amp * 0.25);
    const sz = (isRinsing ? 1.10 : 1) - wave * amp * 0.65 - wave2 * (amp * 0.25);
    body.scale.set(sx, sy, sz);
    body.position.y = (moving || isHappy || isEating) ? Math.abs(Math.sin(time * speed * 0.5)) * 0.11 : (isBathing ? Math.abs(wave) * 0.05 : 0);
    body.rotation.z = isShakeOff
      ? Math.sin(time * 48.0) * 0.30 * Math.max(0.2, moodProgress)
      : (isBathing
        ? Math.sin(time * 24.0) * 0.15
        : (isRinsing
          ? Math.sin(time * 32.0) * 0.08
          : (isSoapy
            ? Math.sin(time * 4.2) * 0.09
            : (isPetting
              ? Math.sin(time * 4.8) * 0.11
              : (isHappy ? Math.sin(time * 12.0) * 0.15 : (moving ? Math.sin(time * speed * 0.5) * 0.09 : Math.sin(time * 2.0) * 0.03))))));
    body.rotation.x = isEating ? Math.sin(time * 16.0) * 0.12 : (isRinsing ? 0.14 : (isPetting ? -0.06 : 0));
  } else {
    // 일반 포켓몬: 교감(먹기/쓰다듬기/목욕/헹구기/부르르 털기/기쁨) · 이동 · 대기 모션
    if (isShakeOff) {
      const env = Math.max(0.18, moodProgress);
      const whip = Math.sin(time * 52.0);
      const whip2 = Math.cos(time * 38.0);
      body.position.y = Math.abs(whip2) * 0.055 * env;
      body.rotation.z = whip * 0.28 * env;
      body.rotation.x = 0.08 + whip2 * 0.07 * env;
      const sy = 1 + whip2 * 0.06 * env;
      const sxz = 1 - whip2 * 0.04 * env;
      body.scale.set(sxz, sy, sxz);
    } else if (isRinsing) {
      const shiver = Math.sin(time * 40.0);
      body.position.y = -0.02 + Math.abs(shiver) * 0.015;
      body.rotation.x = 0.18 + Math.sin(time * 18.0) * 0.04;
      body.rotation.z = shiver * 0.075;
      body.scale.set(1.07, 0.89, 1.07);
    } else if (isBathing) {
      const shimmy = Math.sin(time * 24.0);
      const jitter = Math.sin(time * 38.0);
      const bounce = Math.abs(Math.sin(time * 11.5));
      body.position.y = bounce * 0.055;
      body.rotation.z = shimmy * (0.14 + moodProgress * 0.05);
      body.rotation.x = 0.06 + jitter * 0.04;
      const sy = 0.98 + bounce * 0.05;
      const sxz = 1.02 - bounce * 0.03;
      body.scale.set(sxz, sy, sxz);
    } else if (isSoapy) {
      const bob = Math.sin(time * 5.2);
      body.position.y = Math.max(0, bob * 0.045);
      body.rotation.z = Math.sin(time * 3.8) * 0.11;
      body.rotation.x = -0.03 + Math.sin(time * 2.6) * 0.03;
      body.scale.set(1.02 - bob * 0.02, 0.99 + bob * 0.03, 1.02 - bob * 0.02);
    } else if (isEating) {
      const chomp = Math.sin(time * 18.0);
      const bounce = Math.abs(Math.sin(time * 9.0));
      body.position.y = bounce * 0.09;
      body.rotation.x = 0.08 + chomp * 0.11;
      body.rotation.z = Math.sin(time * 9.0) * 0.05;
      const sy = 1 + chomp * 0.075;
      const sxz = 1 - chomp * 0.045;
      body.scale.set(sxz, sy, sxz);
    } else if (isPetting) {
      // 부드럽고 포근한 쓰다듬기: 느긋하게 기울이며 손길에 기대는 호흡
      const sway = Math.sin(time * 4.6);
      const purr = Math.sin(time * 6.0);
      const sy = 0.95 + purr * 0.042;
      const sxz = 1.04 - purr * 0.026;
      body.scale.set(sxz, sy, sxz);
      body.position.y = Math.max(0, purr * 0.018);
      body.rotation.z = sway * (0.095 + moodProgress * 0.04);
      body.rotation.x = -0.08 + Math.sin(time * 3.4) * 0.025;
    } else if (isHappy) {
      const joy = Math.sin(time * 13.5);
      body.position.y = Math.abs(joy) * 0.12;
      body.rotation.z = Math.sin(time * 11.5) * 0.14;
      body.rotation.x = Math.sin(time * 6.5) * 0.05;
      const sy = 1 + Math.abs(joy) * 0.065;
      const sxz = 1 - Math.abs(joy) * 0.035;
      body.scale.set(sxz, sy, sxz);
    } else if (moving) {
      const step = time * 10.5;
      body.position.y = Math.abs(Math.sin(step)) * 0.13;
      body.rotation.z = Math.sin(step) * 0.09;
      body.rotation.x = 0.07 + Math.sin(step * 2) * 0.03;
      body.scale.set(1, 1, 1);
    } else {
      const breath = Math.sin(time * 3.1);
      body.position.y = Math.max(0, breath * 0.025);
      body.rotation.z += (0 - body.rotation.z) * Math.min(1, delta * 10);
      body.rotation.x += (0 - body.rotation.x) * Math.min(1, delta * 10);
      body.scale.set(1 - breath * 0.018, 1 + breath * 0.028, 1 - breath * 0.018);
    }
  }

  // 팔다리 걷기 스윙 & 교감 흔들림 & 대기 복귀
  const limbSpeed = isShakeOff ? 34.0 : (isBathing ? 22.0 : (isRinsing ? 26.0 : (isPetting ? 5.2 : (isExcited ? 12.0 : 10.5))));
  const limbPhase = time * limbSpeed;
  const armSwing = isShakeOff
    ? Math.sin(limbPhase) * 0.62 * Math.max(0.25, moodProgress)
    : (isBathing
      ? Math.sin(limbPhase) * 0.44
      : (isRinsing
        ? Math.sin(limbPhase) * 0.25
        : (isPetting
          ? Math.sin(limbPhase) * 0.18
          : (isExcited ? Math.sin(limbPhase) * 0.35 : (moving ? Math.sin(limbPhase) * 0.42 : Math.sin(time * 3.1) * 0.06)))));
  const legSwing = moving ? Math.sin(limbPhase) * 0.52 : 0;

  if (parts.armL && parts.armR) {
    const bL = parts.armL.userData._baseRot || { x: 0, y: 0, z: 0 };
    const bR = parts.armR.userData._baseRot || { x: 0, y: 0, z: 0 };
    parts.armL.rotation.x = bL.x - armSwing;
    parts.armR.rotation.x = bR.x + armSwing;
  }
  if (parts.legL && parts.legR) {
    const bL = parts.legL.userData._baseRot || { x: 0, y: 0, z: 0 };
    const bR = parts.legR.userData._baseRot || { x: 0, y: 0, z: 0 };
    if (moving) {
      parts.legL.rotation.x = bL.x + legSwing;
      parts.legR.rotation.x = bR.x - legSwing;
    } else {
      parts.legL.rotation.x += (bL.x - parts.legL.rotation.x) * Math.min(1, delta * 12);
      parts.legR.rotation.x += (bR.x - parts.legR.rotation.x) * Math.min(1, delta * 12);
    }
  }

  // 귀 살랑임 애니메이션
  if (parts.earL && parts.earR) {
    const bL = parts.earL.userData._baseRot || { x: 0, y: 0, z: 0 };
    const bR = parts.earR.userData._baseRot || { x: 0, y: 0, z: 0 };
    const earBob = isShakeOff
      ? Math.sin(time * 52.0) * 0.34 * Math.max(0.25, moodProgress)
      : (isBathing
        ? Math.sin(time * 28.0) * 0.16
        : (isRinsing
          ? -0.22 + Math.sin(time * 32.0) * 0.08
          : (isPetting
            ? -0.10 + Math.sin(time * 4.8) * 0.06
            : (isExcited ? Math.sin(time * 12.0) * 0.10 : (moving ? Math.sin(time * 10.5) * 0.08 : Math.sin(time * 2.4) * 0.035)))));
    parts.earL.rotation.z = bL.z + earBob;
    parts.earR.rotation.z = bR.z - earBob;
  }

  // 보조 파츠: 꼬리 흔들기
  if (parts.tail) {
    const baseR = parts.tail.userData._baseRot || { x: 0, y: 0, z: 0 };
    const wSpeed = isShakeOff ? 40.0 : (isBathing ? 22.0 : (isPetting ? 5.6 : (isExcited ? (isHappy ? 13.5 : 9.4) : (moving ? 11.0 : 4.2))));
    const wAmp = isShakeOff ? 0.65 * Math.max(0.25, moodProgress) : (isBathing ? 0.42 : (isPetting ? 0.24 : (isExcited ? 0.36 : (moving ? 0.34 : 0.16))));
    parts.tail.rotation.y = baseR.y + Math.sin(time * wSpeed) * wAmp;
    parts.tail.rotation.z = baseR.z + Math.cos(time * wSpeed * 0.5) * (wAmp * 0.35);
  }

  // 보조 파츠: 리자몽 날개 퍼덕임
  if (parts.wingL && parts.wingR) {
    const flapSpeed = isExcited ? 8.2 : (moving ? 9.5 : 3.6);
    const flapAmp = isExcited ? 0.30 : (moving ? 0.36 : 0.14);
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
    const boost = isExcited ? 1.18 : 1.0;
    const flick = (1 + Math.sin(time * 16.0) * 0.14 + Math.cos(time * 23.0) * 0.06) * boost;
    parts.flame.scale.set(1 + (flick - 1) * 0.5, flick, 1 + (flick - 1) * 0.5);
    parts.flame.rotation.z = Math.sin(time * 12.0) * (isExcited ? 0.18 : 0.12);
  }

  // 보조 파츠: 개굴닌자 물수리검 회전 · 에이스번 불꽃 축구공 부유
  if (parts.prop) {
    const pType = parts.prop.userData.propType;
    if (pType === 'shuriken') {
      const spinSpd = isHappy ? 15.0 : (isExcited ? 10.5 : (moving ? 10.5 : 4.8));
      parts.prop.rotation.z += delta * spinSpd;
    } else if (pType === 'fireball') {
      const baseP = parts.prop.userData._basePos || { x: 0.46, y: 0.24, z: 0.22 };
      const bobSpd = isExcited ? 9.2 : (moving ? 8.0 : 4.2);
      parts.prop.position.y = baseP.y + Math.sin(time * bobSpd) * (isExcited ? 0.11 : 0.085);
      parts.prop.rotation.x += delta * (isExcited ? 8.5 : (moving ? 6.0 : 2.6));
      parts.prop.rotation.y += delta * (isExcited ? 7.2 : (moving ? 5.2 : 2.2));
    } else {
      parts.prop.rotation.y += delta * (isExcited ? 6.0 : 3.0);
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
