/* =========================================================
   js/myth-3d-cel.js · 3D 영웅 카툰/셀 셰이딩 + 6종 앞머리 + 20종 헤어 + 5종 눈매 + 장비 벗기기
   - 기존 myth-3d.js를 지우지 말고 그대로 두세요. 이 파일 하나만 교체하면 됩니다.
   - 앞머리 6종: 커튼가르마(curtain) / 올백(slickback) / 롱비대칭(asymmetric) / 곱슬(curly) / 일자풀뱅(fullbang) / M자스파이크(m_spike)
   - 투구·갑옷·무기 벗기기 버튼 자동 추가 (홈 3D 무대 & 옷장 모달)
   ========================================================= */
import * as THREE from '../vendor/three.module.js';

const MythRPG = (window.MythRPG = window.MythRPG || {});
const UNEQUIP_KEY = 'olympus_3d_unequip_v1';

/* 1. 벗기기 상태 저장/불러오기 */
function loadUnequip() {
  try {
    const raw = localStorage.getItem(UNEQUIP_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return { helmet: !!p.helmet, outfit: !!p.outfit, weapon: !!p.weapon };
    }
  } catch (_) {}
  return { helmet: false, outfit: false, weapon: false };
}

let unequipState = loadUnequip();

function saveUnequip() {
  try {
    localStorage.setItem(UNEQUIP_KEY, JSON.stringify(unequipState));
  } catch (_) {}
}

/* 2. 셀 셰이딩 램프 텍스처 & 깔끔한 잉크 외곽선 */
function createCelGradientMap() {
  const data = new Uint8Array([
    125, 128, 145, 255, // 부드러운 쿨 그림자
    210, 212, 220, 255, // 중간 톤
    255, 255, 255, 255  // 밝은 톤
  ]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

const CEL_GRADIENT = createCelGradientMap();
const OUTLINE_MAT = new THREE.MeshBasicMaterial({
  color: 0x1A1829,
  side: THREE.BackSide
});

function celMat(color, opts = {}) {
  return new THREE.MeshToonMaterial({
    color,
    gradientMap: CEL_GRADIENT,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    transparent: !!opts.transparent,
    opacity: opts.opacity ?? 1,
    side: opts.doubleSide ? THREE.DoubleSide : THREE.FrontSide
  });
}

function addOutline(mesh, scale = 1.052) {
  if (!mesh || !mesh.geometry || mesh.userData._hasOutline) return;
  const out = new THREE.Mesh(mesh.geometry, OUTLINE_MAT);
  out.name = '_CelOutline';
  out.scale.setScalar(scale);
  out.userData._isOutline = true;
  mesh.add(out);
  mesh.userData._hasOutline = true;
}

function colorNum(hexStr, fallback) {
  if (typeof hexStr === 'number') return hexStr;
  if (typeof hexStr === 'string' && hexStr.startsWith('#')) {
    return parseInt(hexStr.slice(1), 16);
  }
  return fallback;
}

/* 3. 영웅별 20종 헤어 + 6종 앞머리 + 5종 눈매 매칭 */
const HERO_STYLE_MAP = {
  // 그리스 신화 주요 영웅
  apollo_kid:  { hair: 1,  bang: 'm_spike',    eye: 'playful' },
  hermes:      { hair: 2,  bang: 'asymmetric', eye: 'playful' },
  eros:        { hair: 3,  bang: 'curly',      eye: 'playful' },
  theseus:     { hair: 4,  bang: 'curtain',    eye: 'hero'    },
  hades:       { hair: 5,  bang: 'slickback',  eye: 'king'    },
  hephaestus:  { hair: 6,  bang: 'm_spike',    eye: 'general' },
  nike:        { hair: 7,  bang: 'fullbang',   eye: 'playful' },
  aphrodite:   { hair: 14, bang: 'curtain',    eye: 'cool'    },
  athena:      { hair: 13, bang: 'fullbang',   eye: 'cool'    },
  artemis:     { hair: 11, bang: 'asymmetric', eye: 'cool'    },
  hera:        { hair: 19, bang: 'curtain',    eye: 'cool'    },
  zeus:        { hair: 18, bang: 'm_spike',    eye: 'king'    },
  poseidon:    { hair: 9,  bang: 'curly',      eye: 'king'    },
  heracles:    { hair: 1,  bang: 'm_spike',    eye: 'hero'    },
  apollon:     { hair: 18, bang: 'm_spike',    eye: 'hero'    },
  achilles:    { hair: 20, bang: 'asymmetric', eye: 'hero'    },
  ares:        { hair: 5,  bang: 'm_spike',    eye: 'hero'    },
  perseus:     { hair: 2,  bang: 'asymmetric', eye: 'king'    },
  odysseus:    { hair: 6,  bang: 'curtain',    eye: 'king'    },

  // 삼국지 주요 영웅
  lubu:        { hair: 16, bang: 'slickback',  eye: 'king'    },
  guanyu:      { hair: 16, bang: 'slickback',  eye: 'general' },
  liubei:      { hair: 4,  bang: 'curtain',    eye: 'king'    },
  zhangfei:    { hair: 5,  bang: 'm_spike',    eye: 'general' },
  zhaoyun:     { hair: 11, bang: 'asymmetric', eye: 'king'    },
  huangzhong:  { hair: 16, bang: 'slickback',  eye: 'general' },
  zhugeliang:  { hair: 8,  bang: 'curtain',    eye: 'cool'    },
  caocao:      { hair: 5,  bang: 'slickback',  eye: 'king'    },
  xiahoudun:   { hair: 2,  bang: 'asymmetric', eye: 'king'    },
  machao:      { hair: 20, bang: 'asymmetric', eye: 'king'    },
  xuzhu:       { hair: 1,  bang: 'slickback',  eye: 'general' },
  zhouyu:      { hair: 8,  bang: 'curtain',    eye: 'cool'    },

  // 그리스 추가 영웅
  icarus:      { hair: 2,  bang: 'asymmetric', eye: 'playful' },
  daedalus:    { hair: 9,  bang: 'curly',      eye: 'general' },
  orpheus:     { hair: 10, bang: 'curtain',    eye: 'playful' },
  paris:       { hair: 4,  bang: 'curtain',    eye: 'playful' },
  andromeda:   { hair: 12, bang: 'fullbang',   eye: 'cool'    },
  ariadne:     { hair: 15, bang: 'curtain',    eye: 'cool'    },
  midas:       { hair: 4,  bang: 'slickback',  eye: 'king'    },
  patroclus:   { hair: 4,  bang: 'curtain',    eye: 'playful' },
  diomedes:    { hair: 1,  bang: 'm_spike',    eye: 'hero'    },
  cassandra:   { hair: 14, bang: 'fullbang',   eye: 'cool'    },
  penelope:    { hair: 19, bang: 'curtain',    eye: 'cool'    },
  narcissus:   { hair: 10, bang: 'curtain',    eye: 'playful' },
  phaethon:    { hair: 18, bang: 'm_spike',    eye: 'hero'    },
  atalanta:    { hair: 11, bang: 'asymmetric', eye: 'cool'    },
  hippolyta:   { hair: 17, bang: 'fullbang',   eye: 'cool'    },
  jason:       { hair: 2,  bang: 'asymmetric', eye: 'king'    },
  hector:      { hair: 6,  bang: 'slickback',  eye: 'general' },
  bellerophon: { hair: 11, bang: 'asymmetric', eye: 'king'    },
  ajax:        { hair: 5,  bang: 'slickback',  eye: 'general' },
  aeneas:      { hair: 20, bang: 'curtain',    eye: 'king'    }
};

function getHeroStyleSpec(hero) {
  const id = (hero && hero.id) || 'apollo_kid';
  if (HERO_STYLE_MAP[id]) return HERO_STYLE_MAP[id];
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  const eyes = ['hero', 'cool', 'playful', 'king', 'general'];
  const bangs = ['curtain', 'slickback', 'asymmetric', 'curly', 'fullbang', 'm_spike'];
  return { hair: (h % 20) + 1, bang: bangs[h % 6], eye: eyes[h % 5] };
}

/* 4. 눈 모양 5종 분화 */
function applyEyeStyle5(eyeWrap, side, eyeType, irisHex) {
  const openGrp = eyeWrap.children[0];
  if (!openGrp) return;
  openGrp.clear();

  const pupilM = new THREE.MeshBasicMaterial({ color: 0x141222 });
  const irisM = new THREE.MeshBasicMaterial({ color: irisHex });
  const whiteM = new THREE.MeshBasicMaterial({ color: 0xFFFFFF });
  const lashM = new THREE.MeshBasicMaterial({ color: 0x1A1829 });

  if (eyeType === 'hero') {
    const base = new THREE.Mesh(new THREE.SphereGeometry(0.128, 20, 16), pupilM);
    base.scale.set(0.86, 1.14, 0.30);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.096, 16, 14), irisM);
    iris.scale.set(0.84, 0.88, 0.28);
    iris.position.set(0, -0.025, 0.015);
    const hl1 = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), whiteM);
    hl1.position.set(-0.032, 0.050, 0.039);
    const hl2 = new THREE.Mesh(new THREE.SphereGeometry(0.019, 8, 8), whiteM);
    hl2.position.set(0.032, -0.042, 0.037);
    const lash = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.036, 0.03), lashM);
    lash.position.set(0, 0.120, 0.022);
    lash.rotation.z = side * 0.15;
    openGrp.add(base, iris, hl1, hl2, lash);
  } else if (eyeType === 'cool') {
    const base = new THREE.Mesh(new THREE.SphereGeometry(0.124, 20, 16), pupilM);
    base.scale.set(1.08, 0.88, 0.28);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.092, 16, 14), irisM);
    iris.scale.set(0.96, 0.78, 0.26);
    iris.position.set(0, -0.018, 0.015);
    const hl1 = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 10), whiteM);
    hl1.position.set(-0.038, 0.034, 0.037);
    const lash = new THREE.Mesh(new THREE.TorusGeometry(0.120, 0.019, 8, 18, Math.PI * 0.85), lashM);
    lash.position.set(0, 0.024, 0.019);
    lash.rotation.z = Math.PI * 0.08;
    const wing = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.085, 5), lashM);
    wing.position.set(side * 0.132, 0.055, 0.015);
    wing.rotation.z = -side * 1.15;
    openGrp.add(base, iris, hl1, lash, wing);
  } else if (eyeType === 'playful') {
    const base = new THREE.Mesh(new THREE.SphereGeometry(0.138, 20, 16), pupilM);
    base.scale.set(0.96, 1.10, 0.30);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.106, 16, 14), irisM);
    iris.scale.set(0.92, 0.92, 0.28);
    iris.position.set(0, -0.024, 0.015);
    const hl1 = new THREE.Mesh(new THREE.SphereGeometry(0.050, 10, 10), whiteM);
    hl1.position.set(-0.036, 0.052, 0.041);
    const hl2 = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), whiteM);
    hl2.position.set(0.042, -0.044, 0.039);
    const hl3 = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), whiteM);
    hl3.position.set(0.038, 0.046, 0.039);
    openGrp.add(base, iris, hl1, hl2, hl3);
  } else if (eyeType === 'king') {
    const base = new THREE.Mesh(new THREE.SphereGeometry(0.124, 20, 16), pupilM);
    base.scale.set(1.02, 0.80, 0.28);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.082, 16, 14), irisM);
    iris.scale.set(0.90, 0.76, 0.26);
    iris.position.set(0, -0.010, 0.017);
    const hl1 = new THREE.Mesh(new THREE.SphereGeometry(0.030, 10, 10), whiteM);
    hl1.position.set(-0.030, 0.025, 0.037);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.046, 0.035), lashM);
    lid.position.set(0, 0.086, 0.025);
    lid.rotation.z = -side * 0.14;
    openGrp.add(base, iris, hl1, lid);
  } else {
    const base = new THREE.Mesh(new THREE.SphereGeometry(0.120, 18, 14), pupilM);
    base.scale.set(0.92, 0.94, 0.28);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.084, 14, 12), irisM);
    iris.scale.set(0.88, 0.88, 0.26);
    iris.position.set(0, -0.015, 0.017);
    const hl1 = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), whiteM);
    hl1.position.set(-0.026, 0.038, 0.037);
    const browBar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.050, 0.035), lashM);
    browBar.position.set(0, 0.104, 0.025);
    browBar.rotation.z = -side * 0.20;
    openGrp.add(base, iris, hl1, browBar);
  }
}

/* 5. 6종 앞머리 + 20종 헤어스타일 빌더 */
function buildCelHair20(styleNum, bangType, hColor, hShade, hasDomeHelmet) {
  const g = new THREE.Group();
  g.name = 'CuteHair3D';
  g.userData._celHair = styleNum + '_' + bangType + '_' + (hasDomeHelmet ? 'H' : 'N');

  const hairM = celMat(hColor);
  const shadeM = celMat(hShade);
  const bandM = celMat(0xFACC15);
  const redRibbonM = celMat(0xEF4444);

  const addPart = (geo, mat, pos, rot, scl, outline = true) => {
    const m = new THREE.Mesh(geo, mat);
    if (pos) m.position.set(pos[0], pos[1], pos[2]);
    if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
    if (scl) m.scale.set(scl[0], scl[1], scl[2]);
    if (outline) addOutline(m, 1.055);
    g.add(m);
    return m;
  };

  // 기본 정수리 & 뒤통수 캡
  addPart(new THREE.SphereGeometry(0.59, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.37), hairM, [0, 0.52, -0.02], null, [1.10, 1.02, 1.06]);
  addPart(new THREE.SphereGeometry(0.575, 22, 16, Math.PI * 0.88, Math.PI * 1.24, Math.PI * 0.15, Math.PI * 0.55), hairM, [0, 0.50, -0.02], null, [1.09, 0.98, 1.06]);

  // 6종 앞머리 패턴 (정면 인상을 확실히 차별화!)
  if (bangType === 'curtain') {
    // 5:5 · 6:4 커튼 뱅: 이마 중앙이 트이고 양옆으로 부드럽게 갈라짐
    addPart(new THREE.CapsuleGeometry(0.105, 0.28, 8, 12), hairM, [-0.24, 0.76, 0.45], [0.22, 0.25, 0.42], [1.1, 1, 0.75]);
    addPart(new THREE.CapsuleGeometry(0.105, 0.28, 8, 12), hairM, [0.24, 0.76, 0.45], [0.22, -0.25, -0.42], [1.1, 1, 0.75]);
    addPart(new THREE.CapsuleGeometry(0.085, 0.24, 8, 10), shadeM, [-0.40, 0.66, 0.34], [0.15, 0.4, 0.25], [1, 1, 0.75]);
    addPart(new THREE.CapsuleGeometry(0.085, 0.24, 8, 10), shadeM, [0.40, 0.66, 0.34], [0.15, -0.4, -0.25], [1, 1, 0.75]);
  } else if (bangType === 'slickback') {
    // 올백: 앞머리 없이 뒤로 깔끔하게 넘겨 이마와 눈썹 완전 노출
    for (let i = -2; i <= 2; i++) {
      addPart(new THREE.CapsuleGeometry(0.085, 0.24, 8, 10), i % 2 ? shadeM : hairM, [i * 0.14, 0.94 - Math.abs(i) * 0.04, 0.32 - Math.abs(i) * 0.05], [1.18, 0, -i * 0.12], [1.1, 1, 0.8]);
    }
  } else if (bangType === 'asymmetric') {
    // 롱 비대칭: 한쪽 눈을 스치듯 사선으로 길게 내려오는 날렵한 앞머리
    addPart(new THREE.ConeGeometry(0.17, 0.48, 8), hairM, [-0.18, 0.71, 0.47], [0.24, 0, 0.56], [1.12, 1, 0.68]);
    addPart(new THREE.ConeGeometry(0.14, 0.38, 8), hairM, [0.06, 0.77, 0.49], [0.22, 0, 0.36], [1.05, 1, 0.68]);
    addPart(new THREE.ConeGeometry(0.12, 0.28, 8), shadeM, [0.30, 0.78, 0.42], [0.20, 0, -0.32], [1, 1, 0.7]);
  } else if (bangType === 'curly') {
    // 곱슬 몽글 앞머리: 둥근 컬이 이마 위에 뽀글뽀글 배치
    [
      [-0.32, 0.77, 0.42, 0.115], [-0.14, 0.82, 0.48, 0.125],
      [0.05, 0.81, 0.49, 0.12], [0.22, 0.80, 0.46, 0.115], [0.35, 0.74, 0.38, 0.105]
    ].forEach(([bx, by, bz, br], i) => {
      addPart(new THREE.SphereGeometry(br, 12, 10), i % 2 ? shadeM : hairM, [bx, by, bz]);
    });
  } else if (bangType === 'fullbang') {
    // 일자 풀뱅: 눈썹 위를 깔끔하게 덮는 단정한 일자 앞머리
    for (let i = -2; i <= 2; i++) {
      addPart(new THREE.BoxGeometry(0.165, 0.25, 0.11), hairM, [i * 0.135, 0.76, 0.48 - Math.abs(i) * 0.035], [0.18, -i * 0.22, 0]);
    }
  } else {
    // m_spike (M자 전사 스파이크): 중앙 한 가닥 길게, 양옆은 위로 치솟음
    addPart(new THREE.ConeGeometry(0.10, 0.34, 7), hairM, [0, 0.75, 0.50], [0.28, 0, Math.PI]);
    [-1, 1].forEach((s) => {
      addPart(new THREE.ConeGeometry(0.11, 0.30, 7), shadeM, [s * 0.24, 0.84, 0.44], [0.18, 0, -s * 0.65]);
      addPart(new THREE.ConeGeometry(0.095, 0.24, 7), hairM, [s * 0.38, 0.76, 0.36], [0.18, 0, -s * 0.92]);
    });
  }

  // 20종 고유 실루엣 파츠
  switch (styleNum) {
    case 1:
      [-1, 1].forEach((s) => {
        addPart(new THREE.ConeGeometry(0.15, 0.42, 7), hairM, [s * 0.56, 0.68, -0.02], [0, 0, -s * 0.95]);
        addPart(new THREE.ConeGeometry(0.13, 0.34, 7), shadeM, [s * 0.55, 0.44, -0.05], [0, 0, -s * 1.25]);
      });
      if (!hasDomeHelmet) {
        [-0.26, 0, 0.26].forEach((x, i) => {
          addPart(new THREE.ConeGeometry(0.16, 0.44 + (i === 1 ? 0.10 : 0), 7), hairM, [x, 1.14, 0.04], [0, 0, -x * 0.9]);
        });
      }
      break;
    case 2:
      for (let i = 0; i < 3; i++) {
        addPart(new THREE.ConeGeometry(0.14 - i * 0.015, 0.40, 8), i === 1 ? shadeM : hairM, [-0.56 - i * 0.05, 0.64 - i * 0.16, -0.04], [0, 0, 1.18 + i * 0.14]);
      }
      addPart(new THREE.CapsuleGeometry(0.09, 0.24, 8, 10), shadeM, [0.50, 0.44, 0.08], [0, 0, -0.14]);
      break;
    case 3:
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        if (hasDomeHelmet && Math.sin(a) > 0.3) continue;
        addPart(new THREE.SphereGeometry(0.18, 12, 10), i % 2 ? shadeM : hairM, [Math.cos(a) * 0.56, 0.56 + Math.sin(a) * 0.28, -0.04 + Math.sin(a * 2) * 0.12]);
      }
      break;
    case 4:
      [-1, 1].forEach((s) => {
        addPart(new THREE.CapsuleGeometry(0.09, 0.20, 8, 10), shadeM, [s * 0.51, 0.49, 0.12], [0, 0, -s * 0.08]);
      });
      if (!hasDomeHelmet) {
        addPart(new THREE.SphereGeometry(0.24, 14, 12), hairM, [-0.16, 1.02, 0.08], [0, 0, 0.25], [1.3, 0.72, 1.0]);
      }
      break;
    case 5:
      [-1, 1].forEach((s) => {
        [0.72, 0.46, 0.24].forEach((yy, i) => {
          addPart(new THREE.ConeGeometry(0.15, 0.42, 7), i % 2 ? shadeM : hairM, [s * 0.57, yy, -0.06], [-0.25, 0, -s * (0.95 + i * 0.2)]);
        });
      });
      if (!hasDomeHelmet) {
        [-0.24, 0, 0.24].forEach((x) => {
          addPart(new THREE.ConeGeometry(0.15, 0.42, 7), hairM, [x, 1.12, -0.08], [-0.55, 0, -x * 0.6]);
        });
      }
      break;
    case 6:
      [-1, 1].forEach((s) => {
        addPart(new THREE.ConeGeometry(0.14, 0.36, 8), hairM, [s * 0.54, 0.48, 0.02], [0, 0, -s * 1.15]);
        addPart(new THREE.ConeGeometry(0.14, 0.42, 8), shadeM, [s * 0.52, 0.18, -0.06], [0, 0, -s * 2.55]);
      });
      addPart(new THREE.CapsuleGeometry(0.38, 0.30, 8, 12), shadeM, [0, 0.16, -0.44], null, [1.2, 1, 0.55]);
      break;
    case 7:
      [-1, 1].forEach((s) => {
        addPart(new THREE.CapsuleGeometry(0.15, 0.36, 10, 12), hairM, [s * 0.50, 0.34, 0.04], [0, 0, -s * 0.12], [0.95, 1, 1.15]);
      });
      addPart(new THREE.SphereGeometry(0.46, 16, 12), shadeM, [0, 0.26, -0.36], null, [1.18, 1.0, 0.72]);
      break;
    case 8:
      [-1, 1].forEach((s) => {
        addPart(new THREE.CapsuleGeometry(0.115, 0.46, 8, 12), hairM, [s * 0.50, 0.22, 0.04], [0, 0, s * 0.06]);
      });
      addPart(new THREE.CapsuleGeometry(0.38, 0.34, 8, 12), shadeM, [0, 0.14, -0.44], null, [1.22, 1, 0.52]);
      if (!hasDomeHelmet) {
        addPart(new THREE.SphereGeometry(0.19, 14, 12), hairM, [0, 1.10, -0.10]);
        addPart(new THREE.TorusGeometry(0.18, 0.032, 8, 18), bandM, [0, 1.00, -0.10], [Math.PI / 2, 0, 0]);
      }
      break;
    case 9:
      [-1, 1].forEach((s) => {
        addPart(new THREE.SphereGeometry(0.17, 12, 10), hairM, [s * 0.54, 0.44, 0.02]);
        addPart(new THREE.SphereGeometry(0.16, 12, 10), shadeM, [s * 0.55, 0.22, -0.04]);
      });
      [-0.28, 0, 0.28].forEach((x) => {
        addPart(new THREE.SphereGeometry(0.18, 10, 10), shadeM, [x, 0.18, -0.44]);
      });
      break;
    case 10:
      [-1, 1].forEach((s) => {
        addPart(new THREE.SphereGeometry(0.20, 14, 12), hairM, [s * 0.51, 0.34, 0.02], [0, 0, -s * 0.18], [0.95, 1.38, 1.05]);
      });
      break;
    case 11:
      addPart(new THREE.SphereGeometry(0.12, 12, 10), redRibbonM, [0.46, 0.78, -0.24]);
      addPart(new THREE.CapsuleGeometry(0.16, 0.52, 10, 12), hairM, [0.66, 0.50, -0.34], [-0.15, 0, 0.38]);
      addPart(new THREE.ConeGeometry(0.15, 0.28, 8), shadeM, [0.78, 0.18, -0.38], [0, 0, Math.PI + 0.38]);
      break;
    case 12:
      [-1, 1].forEach((s) => {
        addPart(new THREE.SphereGeometry(0.10, 10, 10), bandM, [s * 0.56, 0.72, -0.06]);
        addPart(new THREE.CapsuleGeometry(0.135, 0.56, 10, 12), hairM, [s * 0.72, 0.36, -0.08], [0, 0, s * 0.24]);
      });
      break;
    case 13:
      [-1, 1].forEach((s) => {
        addPart(new THREE.CapsuleGeometry(0.11, 0.52, 8, 12), hairM, [s * 0.50, 0.20, 0.06], [0, 0, s * 0.04]);
      });
      addPart(new THREE.BoxGeometry(0.96, 0.76, 0.24), shadeM, [0, 0.14, -0.44]);
      break;
    case 14:
      [-1, 1].forEach((s) => {
        addPart(new THREE.SphereGeometry(0.175, 12, 10), hairM, [s * 0.53, 0.38, 0.04]);
        addPart(new THREE.SphereGeometry(0.17, 12, 10), shadeM, [s * 0.56, 0.16, -0.02]);
        addPart(new THREE.SphereGeometry(0.15, 12, 10), hairM, [s * 0.52, -0.04, -0.06]);
      });
      addPart(new THREE.CapsuleGeometry(0.42, 0.42, 10, 12), shadeM, [0, 0.12, -0.45], null, [1.24, 1, 0.56]);
      break;
    case 15:
      for (let i = 0; i < 4; i++) {
        addPart(new THREE.SphereGeometry(0.115 - i * 0.01, 10, 10), i % 2 ? shadeM : hairM, [-0.52 + i * 0.04, 0.34 - i * 0.15, 0.14 + i * 0.04]);
      }
      addPart(new THREE.SphereGeometry(0.065, 8, 8), bandM, [-0.36, -0.18, 0.28]);
      break;
    case 16:
      if (!hasDomeHelmet) {
        addPart(new THREE.SphereGeometry(0.22, 14, 12), hairM, [0, 1.14, -0.04]);
        addPart(new THREE.TorusGeometry(0.18, 0.036, 8, 18), redRibbonM, [0, 1.02, -0.04], [Math.PI / 2, 0, 0]);
        addPart(new THREE.CapsuleGeometry(0.042, 0.24, 6, 8), redRibbonM, [0.24, 0.98, -0.06], [0, 0, -0.65]);
      }
      break;
    case 17:
      if (!hasDomeHelmet) {
        [-1, 1].forEach((s) => {
          addPart(new THREE.SphereGeometry(0.21, 14, 12), hairM, [s * 0.46, 0.98, -0.02]);
          addPart(new THREE.TorusGeometry(0.17, 0.03, 8, 16), bandM, [s * 0.40, 0.92, -0.02], [0, s * 0.5, s * 0.65]);
        });
      }
      break;
    case 18:
      [-1, 1].forEach((s) => {
        addPart(new THREE.ConeGeometry(0.14, 0.44, 6), hairM, [s * 0.54, 0.72, -0.02], [0, 0, -s * 0.78]);
      });
      if (!hasDomeHelmet) {
        [-0.30, -0.10, 0.10, 0.30].forEach((x, i) => {
          addPart(new THREE.ConeGeometry(0.14, 0.46 + (i === 1 || i === 2 ? 0.12 : 0), 6), i % 2 ? hairM : shadeM, [x, 1.18, 0.04], [0, 0, -x * 0.95]);
        });
      }
      break;
    case 19:
      if (!hasDomeHelmet) {
        addPart(new THREE.TorusGeometry(0.38, 0.11, 10, 22), hairM, [0, 1.02, 0.02], [Math.PI / 2 - 0.18, 0, 0]);
        addPart(new THREE.SphereGeometry(0.26, 14, 12), shadeM, [0, 1.08, -0.06], null, [1.1, 0.75, 1.0]);
      }
      break;
    case 20:
    default:
      addPart(new THREE.SphereGeometry(0.11, 10, 10), bandM, [0.36, 0.34, -0.48]);
      addPart(new THREE.CapsuleGeometry(0.15, 0.54, 10, 12), hairM, [0.46, 0.06, -0.58], [-0.25, 0, 0.25]);
      break;
  }

  return g;
}

/* 6. 셀 셰이딩 + 외곽선 + 6종 앞머리 + 5종 눈매 + 벗기기 적용 */
function convertRigToCel(heroRoot) {
  const s = MythRPG.state && MythRPG.state.get ? MythRPG.state.get() : null;
  const eq = (s && s.equipped) || {};
  const hero = (MythRPG.data && MythRPG.data.getHero)
    ? MythRPG.data.getHero(eq.heroId)
    : { id: 'apollo_kid', hair: '#F59E0B', hairShade: '#D97706', accent: '#3B82F6' };

  const rawHasDome = /helm_trainee|helm_bronze|helm_hephaestus|helm_athena|helm_heracles|helm_ares|helm_lubu|helm_guanyu|helm_zhangfei|helm_zhaoyun|helm_xiahoudun|helm_machao|helm_dino_|helm_animal_/.test(eq.helmetId || '');
  const hasDomeHelmet = !unequipState.helmet && rawHasDome;

  const hairObj = heroRoot.getObjectByName('CuteHair3D');
  const helmObj = heroRoot.getObjectByName('CustomHelmet3D');
  const weapObj = heroRoot.getObjectByName('CustomWeapon3D');

  // 투구/무기 벗기기 즉시 반영
  if (helmObj) helmObj.visible = !unequipState.helmet;
  if (weapObj) weapObj.visible = !unequipState.weapon;

  // 갑옷 벗기기 (기본 흰 튜닉으로 표시 & 장식/망토 숨김)
  const bodyBounce = heroRoot.children[0];
  const torsoGrp = bodyBounce && bodyBounce.children[2];
  if (torsoGrp) {
    const outfitExtras = torsoGrp.children[2];
    if (outfitExtras && outfitExtras.isGroup) outfitExtras.visible = !unequipState.outfit;
    [bodyBounce.children[0], bodyBounce.children[1], torsoGrp.children[3], torsoGrp.children[4]].forEach((limb) => {
      if (!limb || !limb.children) return;
      limb.children.forEach((ch) => {
        if (ch.isGroup && ch.children.length > 0 && ch.name !== 'CustomWeapon3D') {
          if (!ch.getObjectByName('CustomWeapon3D')) ch.visible = !unequipState.outfit;
        }
      });
    });
  }

  // 기존 표준 재질 컬러 동기화 (갑옷 벗김 시 기본 흰색 튜닉 컬러 적용)
  heroRoot.traverse((obj) => {
    if (obj.isMesh && obj.userData._srcStdMat && obj.material && obj.material.isMeshToonMaterial) {
      if (unequipState.outfit && obj.userData._isOutfitBody) {
        obj.material.color.setHex(0xFFFBEB);
      } else {
        obj.material.color.copy(obj.userData._srcStdMat.color);
      }
    }
  });

  const unequipSig = (unequipState.helmet ? '1' : '0') + (unequipState.outfit ? '1' : '0') + (unequipState.weapon ? '1' : '0');
  const sig = (hero.id || '') + '|' + (eq.helmetId || '') + '|' + (eq.outfitId || '') + '|' + (eq.weaponId || '') +
    '|' + unequipSig + '|' + (hairObj ? hairObj.uuid : '') + '|' + (helmObj ? helmObj.uuid : '') + '|' + (weapObj ? weapObj.uuid : '');

  if (heroRoot.userData._celSig === sig) return;

  const spec = getHeroStyleSpec(hero);
  const desiredHairTag = spec.hair + '_' + spec.bang + '_' + (hasDomeHelmet ? 'H' : 'N');

  if (hairObj && hairObj.parent && hairObj.userData._celHair !== desiredHairTag) {
    const headGrp = hairObj.parent;
    headGrp.remove(hairObj);
    const newHair = buildCelHair20(
      spec.hair,
      spec.bang,
      colorNum(hero.hair, 0xF59E0B),
      colorNum(hero.hairShade, 0xD97706),
      hasDomeHelmet
    );
    headGrp.add(newHair);

    const irisHex = colorNum(hero.accent || hero.eyeColor, 0x3B82F6);
    headGrp.children.forEach((ch) => {
      if (ch.isGroup && ch.children.length === 2 && Math.abs(ch.position.z - 0.515) < 0.04) {
        const side = ch.position.x < 0 ? -1 : 1;
        applyEyeStyle5(ch, side, spec.eye, irisHex);
      }
    });
  }

  if (torsoGrp && torsoGrp.children[0] && torsoGrp.children[0].isMesh) {
    torsoGrp.children[0].userData._isOutfitBody = true;
  }

  const meshesToOutline = [];
  heroRoot.traverse((obj) => {
    if (!obj.isMesh || obj.userData._isOutline) return;
    const m = obj.material;
    if (m && m.isMeshStandardMaterial) {
      obj.userData._srcStdMat = m;
      obj.material = new THREE.MeshToonMaterial({
        color: (unequipState.outfit && obj.userData._isOutfitBody) ? new THREE.Color(0xFFFBEB) : (m.color ? m.color.clone() : new THREE.Color(0xFFFFFF)),
        map: m.map || null,
        gradientMap: CEL_GRADIENT,
        emissive: m.emissive ? m.emissive.clone() : new THREE.Color(0x000000),
        emissiveIntensity: (m.emissiveIntensity || 0) * 0.6,
        transparent: m.transparent,
        opacity: m.opacity,
        side: m.side
      });
    }
    const isTransparent = obj.material && obj.material.transparent && obj.material.opacity < 0.95;
    if (!isTransparent && !obj.userData._hasOutline) {
      if (obj.geometry && !obj.geometry.boundingSphere) obj.geometry.computeBoundingSphere();
      const rad = (obj.geometry && obj.geometry.boundingSphere) ? obj.geometry.boundingSphere.radius : 0.2;
      if (rad >= 0.095) meshesToOutline.push(obj);
    }
  });

  meshesToOutline.forEach((m) => addOutline(m, 1.052));

  const updatedHair = heroRoot.getObjectByName('CuteHair3D');
  heroRoot.userData._celSig =
    (hero.id || '') + '|' + (eq.helmetId || '') + '|' + (eq.outfitId || '') + '|' + (eq.weaponId || '') +
    '|' + unequipSig + '|' + (updatedHair ? updatedHair.uuid : '') + '|' + (helmObj ? helmObj.uuid : '') + '|' + (weapObj ? weapObj.uuid : '');
}

/* 7. 투구·갑옷·무기 벗기기 버튼 UI 자동 주입 (홈 3D 무대 & 옷장 모달) */
function injectUnequipBarStyle() {
  if (document.getElementById('cel-unequip-style')) return;
  const st = document.createElement('style');
  st.id = 'cel-unequip-style';
  st.textContent = `
    .cel-unequip-bar {
      position: absolute;
      left: 50%;
      bottom: 8px;
      transform: translateX(-50%);
      display: inline-flex;
      gap: 5px;
      z-index: 20;
      padding: 4px 6px;
      border-radius: 999px;
      background: rgba(15, 23, 42, 0.72);
      backdrop-filter: blur(4px);
      border: 1.5px solid rgba(255, 255, 255, 0.45);
      pointer-events: auto;
    }
    .cel-unequip-btn {
      padding: 4px 9px;
      border-radius: 999px;
      border: 1.5px solid rgba(255, 255, 255, 0.5);
      background: rgba(255, 255, 255, 0.16);
      color: #F8FAFC;
      font-size: 11px;
      font-weight: 800;
      white-space: nowrap;
      cursor: pointer;
      transition: background 0.15s ease, color 0.15s ease;
    }
    .cel-unequip-btn.is-off {
      background: #FACC15;
      border-color: #FEF08A;
      color: #451A03;
    }
  `;
  document.head.appendChild(st);
}

function syncAllUnequipBars() {
  document.querySelectorAll('.cel-unequip-btn').forEach((btn) => {
    const slot = btn.getAttribute('data-unequip-slot');
    const isOff = !!unequipState[slot];
    btn.classList.toggle('is-off', isOff);
    const lbl = slot === 'helmet' ? '투구' : slot === 'outfit' ? '갑옷' : '무기';
    btn.textContent = isOff ? lbl + ' 벗음' : lbl + ' 벗기';
  });
}

function attachUnequipBarToHost(host) {
  if (!host || host.querySelector('.cel-unequip-bar')) return;
  if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
  const bar = document.createElement('div');
  bar.className = 'cel-unequip-bar';
  bar.innerHTML =
    '<button type="button" class="cel-unequip-btn" data-unequip-slot="helmet">투구 벗기</button>' +
    '<button type="button" class="cel-unequip-btn" data-unequip-slot="outfit">갑옷 벗기</button>' +
    '<button type="button" class="cel-unequip-btn" data-unequip-slot="weapon">무기 벗기</button>';
  bar.addEventListener('pointerdown', (e) => e.stopPropagation());
  bar.addEventListener('click', (e) => {
    e.stopPropagation();
    const btn = e.target.closest('[data-unequip-slot]');
    if (!btn) return;
    const slot = btn.getAttribute('data-unequip-slot');
    unequipState[slot] = !unequipState[slot];
    saveUnequip();
    syncAllUnequipBars();
  });
  host.appendChild(bar);
  syncAllUnequipBars();
}

function scanHostsForUnequipBar() {
  injectUnequipBarStyle();
  document.querySelectorAll('#home-3d-host, .wardrobe-3d-host, .hero-3d-host:not(.is-battle-3d)').forEach(attachUnequipBarToHost);
}

if (typeof MutationObserver !== 'undefined') {
  const mo = new MutationObserver(() => scanHostsForUnequipBar());
  mo.observe(document.documentElement, { childList: true, subtree: true });
}
window.addEventListener('DOMContentLoaded', scanHostsForUnequipBar);
setTimeout(scanHostsForUnequipBar, 400);

/* 8. WebGLRenderer.render 자동 훅 */
if (!THREE.WebGLRenderer.prototype._celPatched) {
  const origRender = THREE.WebGLRenderer.prototype.render;
  THREE.WebGLRenderer.prototype.render = function (scene, camera) {
    if (scene && scene.traverse) {
      scene.traverse((obj) => {
        if (obj.name === 'CuteChibiHeroRoot') {
          convertRigToCel(obj);
        }
      });
    }
    return origRender.call(this, scene, camera);
  };
  THREE.WebGLRenderer.prototype._celPatched = true;
}

MythRPG.celUpgrade = {
  convertRigToCel,
  HERO_STYLE_MAP,
  getUnequipState: () => Object.assign({}, unequipState)
};
