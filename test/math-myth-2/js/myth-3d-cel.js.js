/* =========================================================
   js/myth-3d-cel.js · 올림포스 수학게임 3D 영웅 카툰/셀 셰이딩 업그레이드 모듈
   - 1번+5번 스타일: 3단계 셀 셰이딩(MeshToonMaterial) + 깔끔한 잉크 외곽선(Outline)
   - 눈 모양 5종 분화: 열혈(hero) / 지혜(cool) / 장난(playful) / 신왕(king) / 장군(general)
   - 20가지 개성 있는 3D 헤어스타일 자동 매칭 (그리스 신화 + 삼국지 전 영웅)
   - 홈 · 옷장 · 3D 월드맵 · 3D 배틀 아레나 전체 자동 적용 (기존 myth-3d.js 수정 불필요)
   ========================================================= */
import * as THREE from '../vendor/three.module.js';

const MythRPG = (window.MythRPG = window.MythRPG || {});

/* 1. 초경량 3단계 셀 셰이딩 램프 텍스처 (3x1px) */
function createCelGradientMap() {
  const data = new Uint8Array([
    135, 135, 148, 255, // 그림자 톤 (살짝 쿨톤)
    218, 218, 222, 255, // 중간 톤
    255, 255, 255, 255  // 하이라이트 톤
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

function addOutline(mesh, scale = 1.048) {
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

/* 2. 영웅별 20종 헤어스타일 & 5종 눈매 자동 매칭 테이블 */
const HERO_STYLE_MAP = {
  // 그리스 신화 주요 영웅
  apollo_kid:  { hair: 1,  eye: 'playful' }, // 1. 불꽃 스파이크
  hermes:      { hair: 2,  eye: 'playful' }, // 2. 바람 비대칭
  eros:        { hair: 3,  eye: 'playful' }, // 3. 복슬 곱슬 컬
  theseus:     { hair: 4,  eye: 'hero'    }, // 4. 단정 댄디 가르마
  hades:       { hair: 5,  eye: 'king'    }, // 5. 와일드 올백 스파이크
  hephaestus:  { hair: 6,  eye: 'general' }, // 6. 레이어드 울프컷
  nike:        { hair: 7,  eye: 'playful' }, // 7. 깔끔 단발 보브
  aphrodite:   { hair: 14, eye: 'cool'    }, // 14. 롱 웨이브
  athena:      { hair: 13, eye: 'cool'    }, // 13. 롱 스트레이트 히메컷
  artemis:     { hair: 11, eye: 'cool'    }, // 11. 하이 포니테일
  hera:        { hair: 19, eye: 'cool'    }, // 19. 로열 땋은 올림머리
  zeus:        { hair: 18, eye: 'king'    }, // 18. 번개 업 스파이크
  poseidon:    { hair: 9,  eye: 'king'    }, // 9. 파도 웨이브 컬
  heracles:    { hair: 1,  eye: 'hero'    }, // 1. 불꽃 스파이크
  apollon:     { hair: 18, eye: 'hero'    }, // 18. 태양/번개 업 스파이크
  achilles:    { hair: 20, eye: 'hero'    }, // 20. 롱 전사 포니테일
  ares:        { hair: 5,  eye: 'hero'    }, // 5. 와일드 스파이크
  perseus:     { hair: 2,  eye: 'king'    }, // 2. 바람 비대칭
  odysseus:    { hair: 6,  eye: 'king'    }, // 6. 레이어드 울프컷

  // 삼국지 주요 영웅
  lubu:        { hair: 16, eye: 'king'    }, // 16. 하이 무사 상투
  guanyu:      { hair: 16, eye: 'general' }, // 16. 하이 무사 상투
  liubei:      { hair: 4,  eye: 'king'    }, // 4. 단정 가르마
  zhangfei:    { hair: 5,  eye: 'general' }, // 5. 와일드 스파이크
  zhaoyun:     { hair: 11, eye: 'king'    }, // 11. 하이 포니테일
  huangzhong:  { hair: 16, eye: 'general' }, // 16. 무사 상투
  zhugeliang:  { hair: 8,  eye: 'cool'    }, // 8. 반묶음 장발
  caocao:      { hair: 5,  eye: 'king'    }, // 5. 올백 패왕
  xiahoudun:   { hair: 2,  eye: 'king'    }, // 2. 비대칭 앞머리
  machao:      { hair: 20, eye: 'king'    }, // 20. 롱 전사 포니테일
  xuzhu:       { hair: 1,  eye: 'general' }, // 1. 불꽃 스파이크
  zhouyu:      { hair: 8,  eye: 'cool'    }, // 8. 반묶음 리본 장발

  // 그리스 추가 영웅
  icarus:      { hair: 2,  eye: 'playful' },
  daedalus:    { hair: 9,  eye: 'general' },
  orpheus:     { hair: 10, eye: 'playful' },
  paris:       { hair: 4,  eye: 'playful' },
  andromeda:   { hair: 12, eye: 'cool'    }, // 12. 트윈테일
  ariadne:     { hair: 15, eye: 'cool'    }, // 15. 사이드 땋은머리
  midas:       { hair: 4,  eye: 'king'    },
  patroclus:   { hair: 4,  eye: 'playful' },
  diomedes:    { hair: 1,  eye: 'hero'    },
  cassandra:   { hair: 14, eye: 'cool'    },
  penelope:    { hair: 19, eye: 'cool'    },
  narcissus:   { hair: 10, eye: 'playful' }, // 10. C컬 보브
  phaethon:    { hair: 18, eye: 'hero'    },
  atalanta:    { hair: 11, eye: 'cool'    },
  hippolyta:   { hair: 17, eye: 'cool'    }, // 17. 더블 만두머리
  jason:       { hair: 2,  eye: 'king'    },
  hector:      { hair: 6,  eye: 'general' },
  bellerophon: { hair: 11, eye: 'king'    },
  ajax:        { hair: 5,  eye: 'general' },
  aeneas:      { hair: 20, eye: 'king'    },

  // 삼국지 추가 영웅
  guanping:    { hair: 16, eye: 'hero'    },
  zhoucang:    { hair: 5,  eye: 'general' },
  liaohua:     { hair: 6,  eye: 'general' },
  masu:        { hair: 8,  eye: 'cool'    },
  yanyan:      { hair: 16, eye: 'general' },
  yuejin:      { hair: 1,  eye: 'hero'    },
  lidian:      { hair: 4,  eye: 'cool'    },
  yujin:       { hair: 4,  eye: 'general' },
  lingtong:    { hair: 20, eye: 'hero'    },
  chengpu:     { hair: 16, eye: 'general' },
  xusheng:     { hair: 6,  eye: 'general' },
  dingfeng:    { hair: 2,  eye: 'general' },
  gaoshun:     { hair: 5,  eye: 'king'    },
  huaxiong:    { hair: 5,  eye: 'general' },
  wenchou:     { hair: 18, eye: 'general' },
  weiyan:      { hair: 6,  eye: 'king'    },
  jiangwei:    { hair: 11, eye: 'hero'    },
  pangde:      { hair: 20, eye: 'king'    },
  ganning:     { hair: 18, eye: 'hero'    },
  lumeng:      { hair: 4,  eye: 'cool'    }
};

function getHeroStyleSpec(hero) {
  const id = (hero && hero.id) || 'apollo_kid';
  if (HERO_STYLE_MAP[id]) return HERO_STYLE_MAP[id];
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  const eyes = ['hero', 'cool', 'playful', 'king', 'general'];
  return { hair: (h % 20) + 1, eye: eyes[h % 5] };
}

/* 3. 눈 모양 5종 분화 빌더 (기존 eyesOpen 그룹 내부를 교체해 눈 깜빡임 유지!) */
function applyEyeStyle5(eyeWrap, side, eyeType, irisHex) {
  const openGrp = eyeWrap.children[0];
  if (!openGrp) return;
  openGrp.clear();

  const pupilM = new THREE.MeshBasicMaterial({ color: 0x161424 });
  const irisM = new THREE.MeshBasicMaterial({ color: irisHex });
  const whiteM = new THREE.MeshBasicMaterial({ color: 0xFFFFFF });
  const lashM = new THREE.MeshBasicMaterial({ color: 0x1A1829 });

  if (eyeType === 'hero') {
    const base = new THREE.Mesh(new THREE.SphereGeometry(0.125, 20, 16), pupilM);
    base.scale.set(0.86, 1.12, 0.30);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 14), irisM);
    iris.scale.set(0.84, 0.88, 0.28);
    iris.position.set(0, -0.025, 0.015);
    const hl1 = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 10), whiteM);
    hl1.position.set(-0.032, 0.048, 0.038);
    const hl2 = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), whiteM);
    hl2.position.set(0.032, -0.042, 0.036);
    const lash = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.034, 0.03), lashM);
    lash.position.set(0, 0.118, 0.022);
    lash.rotation.z = side * 0.14;
    openGrp.add(base, iris, hl1, hl2, lash);
  } else if (eyeType === 'cool') {
    const base = new THREE.Mesh(new THREE.SphereGeometry(0.122, 20, 16), pupilM);
    base.scale.set(1.04, 0.90, 0.28);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.092, 16, 14), irisM);
    iris.scale.set(0.95, 0.80, 0.26);
    iris.position.set(0, -0.018, 0.015);
    const hl1 = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 10), whiteM);
    hl1.position.set(-0.038, 0.034, 0.036);
    const lash = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.018, 8, 18, Math.PI * 0.85), lashM);
    lash.position.set(0, 0.025, 0.018);
    lash.rotation.z = Math.PI * 0.08;
    const wing = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.075, 5), lashM);
    wing.position.set(side * 0.125, 0.055, 0.015);
    wing.rotation.z = -side * 1.15;
    openGrp.add(base, iris, hl1, lash, wing);
  } else if (eyeType === 'playful') {
    const base = new THREE.Mesh(new THREE.SphereGeometry(0.136, 20, 16), pupilM);
    base.scale.set(0.96, 1.10, 0.30);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.106, 16, 14), irisM);
    iris.scale.set(0.92, 0.92, 0.28);
    iris.position.set(0, -0.024, 0.015);
    const hl1 = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), whiteM);
    hl1.position.set(-0.036, 0.052, 0.040);
    const hl2 = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), whiteM);
    hl2.position.set(0.042, -0.044, 0.038);
    const hl3 = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), whiteM);
    hl3.position.set(0.038, 0.045, 0.038);
    openGrp.add(base, iris, hl1, hl2, hl3);
  } else if (eyeType === 'king') {
    const base = new THREE.Mesh(new THREE.SphereGeometry(0.122, 20, 16), pupilM);
    base.scale.set(0.98, 0.82, 0.28);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.082, 16, 14), irisM);
    iris.scale.set(0.90, 0.78, 0.26);
    iris.position.set(0, -0.010, 0.016);
    const hl1 = new THREE.Mesh(new THREE.SphereGeometry(0.030, 10, 10), whiteM);
    hl1.position.set(-0.030, 0.026, 0.036);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.042, 0.035), lashM);
    lid.position.set(0, 0.088, 0.024);
    lid.rotation.z = -side * 0.12;
    openGrp.add(base, iris, hl1, lid);
  } else {
    const base = new THREE.Mesh(new THREE.SphereGeometry(0.118, 18, 14), pupilM);
    base.scale.set(0.92, 0.96, 0.28);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.084, 14, 12), irisM);
    iris.scale.set(0.88, 0.88, 0.26);
    iris.position.set(0, -0.015, 0.016);
    const hl1 = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), whiteM);
    hl1.position.set(-0.026, 0.038, 0.036);
    const browBar = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.046, 0.035), lashM);
    browBar.position.set(0, 0.105, 0.025);
    browBar.rotation.z = -side * 0.18;
    openGrp.add(base, iris, hl1, browBar);
  }
}

/* 4. 20가지 개성 있는 셀 셰이딩 3D 헤어스타일 빌더 */
function buildCelHair20(styleNum, hColor, hShade, hasDomeHelmet) {
  const g = new THREE.Group();
  g.name = 'CuteHair3D';
  g.userData._celHair = styleNum;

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

  addPart(new THREE.SphereGeometry(0.59, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.37), hairM, [0, 0.52, -0.02], null, [1.10, 1.02, 1.06], true);
  addPart(new THREE.SphereGeometry(0.575, 22, 16, Math.PI * 0.88, Math.PI * 1.24, Math.PI * 0.15, Math.PI * 0.55), hairM, [0, 0.50, -0.02], null, [1.09, 0.98, 1.06], true);

  if ([7, 13].includes(styleNum)) {
    for (let i = -2; i <= 2; i++) {
      addPart(new THREE.BoxGeometry(0.16, 0.24, 0.12), hairM, [i * 0.135, 0.77, 0.48 - Math.abs(i) * 0.035], [0.18, -i * 0.22, 0], null, true);
    }
  } else if ([2, 4, 20].includes(styleNum)) {
    addPart(new THREE.ConeGeometry(0.16, 0.38, 8), hairM, [-0.20, 0.77, 0.47], [0.22, 0, 0.52], [1.1, 1, 0.7], true);
    addPart(new THREE.ConeGeometry(0.14, 0.34, 8), hairM, [0.08, 0.80, 0.49], [0.22, 0, 0.28], [1.1, 1, 0.7], true);
    addPart(new THREE.ConeGeometry(0.13, 0.30, 8), shadeM, [0.30, 0.76, 0.41], [0.2, 0, -0.35], [1, 1, 0.7], true);
  } else if ([1, 5, 18].includes(styleNum)) {
    [-0.30, -0.11, 0.11, 0.30].forEach((x, idx) => {
      addPart(new THREE.ConeGeometry(0.11, 0.28, 7), idx % 2 ? shadeM : hairM, [x, 0.81, 0.48 - Math.abs(x) * 0.22], [0.32, 0, -x * 1.1], null, true);
    });
  } else {
    [-0.32, -0.16, 0, 0.16, 0.32].forEach((x) => {
      addPart(new THREE.CapsuleGeometry(0.085, 0.16, 8, 10), hairM, [x, 0.81 - Math.abs(x) * 0.14, 0.48 - Math.abs(x) * 0.24], [0.24, 0, -x * 1.1], [1.08, 1, 0.76], true);
    });
  }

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

/* 5. 기존 CuteChibiHeroRoot 전체를 셀 셰이딩 + 외곽선 + 5종 눈 + 20종 헤어로 업그레이드 */
function convertRigToCel(heroRoot) {
  const s = MythRPG.state && MythRPG.state.get ? MythRPG.state.get() : null;
  const eq = (s && s.equipped) || {};
  const hero = (MythRPG.data && MythRPG.data.getHero) ? MythRPG.data.getHero(eq.heroId) : { id: 'apollo_kid', hair: '#F59E0B', hairShade: '#D97706', accent: '#3B82F6' };
  const hasDomeHelmet = /helm_trainee|helm_bronze|helm_hephaestus|helm_athena|helm_heracles|helm_ares|helm_lubu|helm_guanyu|helm_zhangfei|helm_zhaoyun|helm_xiahoudun|helm_machao|helm_dino_|helm_animal_/.test(eq.helmetId || '');

  let sig = (hero.id || '') + '|' + (eq.helmetId || '') + '|' + (eq.outfitId || '') + '|' + (eq.weaponId || '');
  const hairObj = heroRoot.getObjectByName('CuteHair3D');
  const helmObj = heroRoot.getObjectByName('CustomHelmet3D');
  const weapObj = heroRoot.getObjectByName('CustomWeapon3D');
  sig += '|' + (hairObj ? hairObj.uuid : '') + '|' + (helmObj ? helmObj.uuid : '') + '|' + (weapObj ? weapObj.uuid : '');

  if (heroRoot.userData._celSig === sig) return;

  const spec = getHeroStyleSpec(hero);

  if (hairObj && hairObj.parent && hairObj.userData._celHair !== spec.hair) {
    const headGrp = hairObj.parent;
    headGrp.remove(hairObj);
    const newHair = buildCelHair20(
      spec.hair,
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

  const meshesToOutline = [];
  heroRoot.traverse((obj) => {
    if (!obj.isMesh || obj.userData._isOutline) return;
    const m = obj.material;
    if (m && m.isMeshStandardMaterial) {
      obj.material = new THREE.MeshToonMaterial({
        color: m.color ? m.color.clone() : new THREE.Color(0xFFFFFF),
        map: m.map || null,
        gradientMap: CEL_GRADIENT,
        emissive: m.emissive ? m.emissive.clone() : new THREE.Color(0x000000),
        emissiveIntensity: (m.emissiveIntensity || 0) * 0.7,
        transparent: m.transparent,
        opacity: m.opacity,
        side: m.side
      });
    }
    const isTransparent = obj.material && obj.material.transparent && obj.material.opacity < 0.95;
    const isTiny = obj.geometry && obj.geometry.boundingSphere && obj.geometry.boundingSphere.radius < 0.06;
    if (!isTransparent && !isTiny && !obj.userData._hasOutline) {
      if (obj.geometry && !obj.geometry.boundingSphere) obj.geometry.computeBoundingSphere();
      const rad = (obj.geometry && obj.geometry.boundingSphere) ? obj.geometry.boundingSphere.radius : 0.2;
      if (rad >= 0.095) meshesToOutline.push(obj);
    }
  });

  meshesToOutline.forEach((m) => addOutline(m, 1.045));

  const updatedHair = heroRoot.getObjectByName('CuteHair3D');
  heroRoot.userData._celSig =
    (hero.id || '') + '|' + (eq.helmetId || '') + '|' + (eq.outfitId || '') + '|' + (eq.weaponId || '') +
    '|' + (updatedHair ? updatedHair.uuid : '') + '|' + (helmObj ? helmObj.uuid : '') + '|' + (weapObj ? weapObj.uuid : '');
}

/* 6. WebGLRenderer.render 자동 훅: 홈·옷장·3D 월드맵·3D 배틀 아레나 전체 자동 적용! */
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
  HERO_STYLE_MAP
};