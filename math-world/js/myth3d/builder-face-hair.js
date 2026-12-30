/* =========================================================
   js/myth3d/builder-face-hair.js · 눈 모양 5종 · 20종 헤어/6종 앞머리 · 얼굴 개성 빌더
   ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { mat, addOutline, applyGroupOutlines, colorNum } from './cel-materials.js?v=20261230a';
import { getHeroStyleSpec } from './hero-palettes.js?v=20261230a';

/* ===================== 5. 눈 모양 5종 빌더 (눈 깜빡임 유지 + 눈썹 겹침 없음) ===================== */
export function buildEyeOpenGroup5(side, eyeType, irisMat) {
  const openGrp = new THREE.Group();
  const pupilM = new THREE.MeshBasicMaterial({ color: 0x161424 });
  const whiteM = new THREE.MeshBasicMaterial({ color: 0xFFFFFF });
  const lashM = new THREE.MeshBasicMaterial({ color: 0x1A1829 });

  if (eyeType === 'hero') {
    const base = new THREE.Mesh(new THREE.SphereGeometry(0.126, 20, 16), pupilM);
    base.scale.set(0.86, 1.12, 0.30);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 14), irisMat);
    iris.scale.set(0.84, 0.88, 0.28);
    iris.position.set(0, -0.024, 0.015);
    const hl1 = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 10), whiteM);
    hl1.position.set(-0.030, 0.048, 0.039);
    const hl2 = new THREE.Mesh(new THREE.SphereGeometry(0.019, 8, 8), whiteM);
    hl2.position.set(0.032, -0.042, 0.037);
    const lash = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.032, 0.028), lashM);
    lash.position.set(0, 0.115, 0.022);
    lash.rotation.z = side * 0.14;
    openGrp.add(base, iris, hl1, hl2, lash);
  } else if (eyeType === 'cool') {
    const base = new THREE.Mesh(new THREE.SphereGeometry(0.122, 20, 16), pupilM);
    base.scale.set(1.08, 0.86, 0.28);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.090, 16, 14), irisMat);
    iris.scale.set(0.96, 0.78, 0.26);
    iris.position.set(0, -0.016, 0.015);
    const hl1 = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 10), whiteM);
    hl1.position.set(-0.038, 0.032, 0.037);
    const lash = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.018, 8, 18, Math.PI * 0.86), lashM);
    lash.position.set(0, 0.022, 0.019);
    lash.rotation.z = Math.PI * 0.07;
    const wing = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.088, 5), lashM);
    wing.position.set(side * 0.132, 0.052, 0.015);
    wing.rotation.z = -side * 1.15;
    openGrp.add(base, iris, hl1, lash, wing);
  } else if (eyeType === 'playful') {
    const base = new THREE.Mesh(new THREE.SphereGeometry(0.136, 20, 16), pupilM);
    base.scale.set(0.96, 1.10, 0.30);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.105, 16, 14), irisMat);
    iris.scale.set(0.92, 0.92, 0.28);
    iris.position.set(0, -0.022, 0.015);
    const hl1 = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), whiteM);
    hl1.position.set(-0.035, 0.050, 0.041);
    const hl2 = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), whiteM);
    hl2.position.set(0.040, -0.042, 0.039);
    const hl3 = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), whiteM);
    hl3.position.set(0.036, 0.044, 0.039);
    openGrp.add(base, iris, hl1, hl2, hl3);
  } else if (eyeType === 'king') {
    const base = new THREE.Mesh(new THREE.SphereGeometry(0.124, 20, 16), pupilM);
    base.scale.set(1.04, 0.78, 0.28);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.082, 16, 14), irisMat);
    iris.scale.set(0.90, 0.74, 0.26);
    iris.position.set(0, -0.010, 0.017);
    const hl1 = new THREE.Mesh(new THREE.SphereGeometry(0.030, 10, 10), whiteM);
    hl1.position.set(-0.030, 0.024, 0.037);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.044, 0.032), lashM);
    lid.position.set(0, 0.082, 0.024);
    lid.rotation.z = -side * 0.14;
    openGrp.add(base, iris, hl1, lid);
  } else {
    const base = new THREE.Mesh(new THREE.SphereGeometry(0.118, 18, 14), pupilM);
    base.scale.set(0.92, 0.94, 0.28);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.084, 14, 12), irisMat);
    iris.scale.set(0.88, 0.88, 0.26);
    iris.position.set(0, -0.014, 0.017);
    const hl1 = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), whiteM);
    hl1.position.set(-0.026, 0.036, 0.037);
    const browBar = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.046, 0.032), lashM);
    browBar.position.set(0, 0.098, 0.024);
    browBar.rotation.z = -side * 0.18;
    openGrp.add(base, iris, hl1, browBar);
  }

  return openGrp;
}

/* ===================== 6. 20종 개성 헤어 + 6종 앞머리 빌더 ===================== */
export function buildHair3D(hero, hasDomeHelmet) {
  const g = new THREE.Group();
  g.name = 'CuteHair3D';

  const spec = getHeroStyleSpec(hero);
  const styleNum = spec.hair;
  const bangType = spec.bang;

  const hColor = colorNum(hero && hero.hair, 0xA85B2A);
  const hShade = colorNum(hero && hero.hairShade, 0x7C3F19);
  const hairM = mat(hColor);
  const shadeM = mat(hShade);
  const bandM = mat(0xFACC15);
  const redRibbonM = mat(0xEF4444);

  const addPart = (geo, material, pos, rot, scl, outline = true) => {
    const m = new THREE.Mesh(geo, material);
    if (pos) m.position.set(pos[0], pos[1], pos[2]);
    if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
    if (scl) m.scale.set(scl[0], scl[1], scl[2]);
    if (outline) addOutline(m, 1.052);
    g.add(m);
    return m;
  };

  // 1) 정수리 & 뒤통수 헤어 캡
  addPart(new THREE.SphereGeometry(0.59, 26, 18, 0, Math.PI * 2, 0, Math.PI * 0.37), hairM, [0, 0.52, -0.02], null, [1.10, 1.02, 1.06], true);
  addPart(new THREE.SphereGeometry(0.576, 24, 18, Math.PI * 0.88, Math.PI * 1.24, Math.PI * 0.15, Math.PI * 0.55), hairM, [0, 0.50, -0.02], null, [1.09, 0.98, 1.06], true);

  // 2) 6종 앞머리 패턴 (정면 인상을 확실히 차별화!)
  if (bangType === 'curtain') {
    addPart(new THREE.CapsuleGeometry(0.102, 0.28, 8, 12), hairM, [-0.24, 0.77, 0.45], [0.22, 0.25, 0.42], [1.1, 1, 0.74]);
    addPart(new THREE.CapsuleGeometry(0.102, 0.28, 8, 12), hairM, [0.24, 0.77, 0.45], [0.22, -0.25, -0.42], [1.1, 1, 0.74]);
    addPart(new THREE.CapsuleGeometry(0.082, 0.24, 8, 10), shadeM, [-0.40, 0.66, 0.34], [0.15, 0.4, 0.25], [1, 1, 0.74]);
    addPart(new THREE.CapsuleGeometry(0.082, 0.24, 8, 10), shadeM, [0.40, 0.66, 0.34], [0.15, -0.4, -0.25], [1, 1, 0.74]);
  } else if (bangType === 'slickback') {
    for (let i = -2; i <= 2; i++) {
      addPart(new THREE.CapsuleGeometry(0.085, 0.24, 8, 10), i % 2 ? shadeM : hairM, [i * 0.14, 0.94 - Math.abs(i) * 0.04, 0.32 - Math.abs(i) * 0.05], [1.18, 0, -i * 0.12], [1.1, 1, 0.8]);
    }
  } else if (bangType === 'asymmetric') {
    addPart(new THREE.ConeGeometry(0.165, 0.46, 8), hairM, [-0.18, 0.72, 0.47], [0.24, 0, 0.56], [1.12, 1, 0.68]);
    addPart(new THREE.ConeGeometry(0.135, 0.36, 8), hairM, [0.06, 0.78, 0.49], [0.22, 0, 0.36], [1.05, 1, 0.68]);
    addPart(new THREE.ConeGeometry(0.115, 0.28, 8), shadeM, [0.30, 0.78, 0.42], [0.20, 0, -0.32], [1, 1, 0.70]);
  } else if (bangType === 'curly') {
    [
      [-0.32, 0.77, 0.42, 0.112], [-0.14, 0.82, 0.48, 0.122],
      [0.05, 0.81, 0.49, 0.118], [0.22, 0.80, 0.46, 0.112], [0.35, 0.74, 0.38, 0.102]
    ].forEach(([bx, by, bz, br], i) => {
      addPart(new THREE.SphereGeometry(br, 12, 10), i % 2 ? shadeM : hairM, [bx, by, bz]);
    });
  } else if (bangType === 'fullbang') {
    for (let i = -2; i <= 2; i++) {
      addPart(new THREE.BoxGeometry(0.162, 0.24, 0.105), hairM, [i * 0.135, 0.77, 0.48 - Math.abs(i) * 0.035], [0.18, -i * 0.22, 0]);
    }
  } else {
    addPart(new THREE.ConeGeometry(0.098, 0.32, 7), hairM, [0, 0.76, 0.50], [0.28, 0, Math.PI]);
    [-1, 1].forEach((s) => {
      addPart(new THREE.ConeGeometry(0.108, 0.30, 7), shadeM, [s * 0.24, 0.84, 0.44], [0.18, 0, -s * 0.65]);
      addPart(new THREE.ConeGeometry(0.092, 0.24, 7), hairM, [s * 0.38, 0.76, 0.36], [0.18, 0, -s * 0.92]);
    });
  }

  // 3) 20종 고유 헤어 실루엣 (투구 벗기면 전체 실루엣 100% 노출!)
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

/* ===================== 7. 영웅 얼굴 개성 (눈썹 위치 보정 + 수염 + 포인트 마크) ===================== */
export function buildHeroFaceFeatures3D(hero) {
  const g = new THREE.Group();
  g.name = 'HeroFaceFeatures3D';
  const id = (hero && hero.id) || 'apollo_kid';
  const hColor = colorNum(hero && hero.hair, 0x5C3A21);
  const hShade = colorNum(hero && hero.hairShade, 0x3B2314);
  const browColor = id === 'zeus' ? 0xF1F5F9 : (id === 'apollon' || id === 'eros' ? 0xCA8A04 : hShade);
  const browM = new THREE.MeshBasicMaterial({ color: browColor });

  let browTilt = 0.06;
  let browThick = 0.020;
  let browLen = 0.105;
  let browY = 0.656;

  if (id === 'heracles' || id === 'achilles' || id === 'hephaestus' || id === 'ares' || id === 'zhangfei') {
    browTilt = id === 'ares' ? -0.22 : -0.16;
    browThick = 0.028;
    browLen = 0.125;
    browY = 0.650;
  } else if (id === 'zeus' || id === 'poseidon' || id === 'hades' || id === 'lubu' || id === 'caocao') {
    browTilt = id === 'hades' ? -0.15 : -0.08;
    browThick = 0.030;
    browLen = 0.130;
    browY = 0.658;
  } else if (id === 'athena' || id === 'artemis' || id === 'aphrodite' || id === 'hera' || id === 'nike') {
    browTilt = 0.13;
    browThick = 0.015;
    browLen = 0.108;
    browY = 0.664;
  } else if (id === 'perseus' || id === 'odysseus' || id === 'theseus') {
    browTilt = -0.10;
    browThick = 0.022;
    browLen = 0.115;
  }

  [-1, 1].forEach((s) => {
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(browThick, browLen, 6, 10), browM);
    brow.position.set(s * 0.215, browY, 0.490);
    brow.rotation.z = Math.PI / 2 + s * browTilt;
    brow.rotation.y = s * 0.26;
    brow.userData._noOutline = true;
    g.add(brow);
  });

  if (id === 'zeus') {
    const cloudBeardM = mat(0xF8FAFC, { emissive: 0xE0F2FE, emissiveIntensity: 0.12 });
    [-1, 1].forEach((s) => {
      const must = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 10), cloudBeardM);
      must.scale.set(1.35, 0.65, 0.58);
      must.position.set(s * 0.10, 0.40, 0.535);
      must.rotation.z = -s * 0.25;
      g.add(must);
    });
    [[0, 0.145, 0.445, 0.155], [-0.15, 0.205, 0.425, 0.125], [0.15, 0.205, 0.425, 0.125], [0, 0.085, 0.415, 0.115]].forEach(([bx, by, bz, r]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), cloudBeardM);
      puff.scale.set(1.12, 0.92, 0.62);
      puff.position.set(bx, by, bz);
      g.add(puff);
    });
  } else if (id === 'poseidon') {
    const seaBeardM = mat(hColor);
    const seaShadeM = mat(hShade);
    [-1, 1].forEach((s) => {
      const must = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.11, 6, 10), seaBeardM);
      must.position.set(s * 0.105, 0.398, 0.538);
      must.rotation.z = Math.PI / 2 - s * 0.32;
      g.add(must);
    });
    const goatee = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.25, 10), seaShadeM);
    goatee.rotation.x = Math.PI;
    goatee.scale.set(1.1, 1.0, 0.55);
    goatee.position.set(0, 0.16, 0.44);
    g.add(goatee);
  } else if (id === 'hades') {
    const hBeardM = mat(0x1E1B4B, { emissive: 0x312E81, emissiveIntensity: 0.22 });
    const goatee = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 8), hBeardM);
    goatee.rotation.x = Math.PI;
    goatee.scale.set(1.0, 1.0, 0.52);
    goatee.position.set(0, 0.165, 0.45);
    g.add(goatee);
  } else if (id === 'hephaestus') {
    const forgeBeardM = mat(hShade);
    [-0.14, 0, 0.14].forEach((bx, idx) => {
      const b = new THREE.Mesh(new THREE.SphereGeometry(idx === 1 ? 0.13 : 0.105, 12, 10), forgeBeardM);
      b.scale.set(1.05, 0.9, 0.55);
      b.position.set(bx, idx === 1 ? 0.17 : 0.21, 0.435);
      g.add(b);
    });
    const soot = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), mat(0x78350F, { transparent: true, opacity: 0.65 }));
    soot.scale.set(1.3, 0.65, 0.25);
    soot.position.set(-0.32, 0.41, 0.445);
    soot.rotation.y = -0.48;
    g.add(soot);
  } else if (id === 'achilles') {
    const bandM = mat(0xFEF3C7);
    [-0.45, 0.45].forEach((ang) => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.036, 0.018), bandM);
      strip.position.set(0.325, 0.405, 0.445);
      strip.rotation.y = 0.48;
      strip.rotation.z = ang;
      strip.userData._noOutline = true;
      g.add(strip);
    });
  } else if (id === 'ares') {
    const paintM = mat(0xDC2626);
    [-1, 1].forEach((s) => {
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.028, 0.016), paintM);
      line.position.set(s * 0.33, 0.40, 0.442);
      line.rotation.y = s * 0.50;
      line.rotation.z = -s * 0.18;
      line.userData._noOutline = true;
      g.add(line);
    });
  } else if (id === 'artemis') {
    const mark = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.009, 6, 12, Math.PI * 1.3), mat(0xE0E7FF, { emissive: 0x818CF8, emissiveIntensity: 0.8 }));
    mark.position.set(-0.315, 0.405, 0.452);
    mark.rotation.y = -0.45;
    mark.rotation.z = Math.PI * 0.65;
    g.add(mark);
  } else if (id === 'apollon') {
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.032, 0), mat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.8 }));
    star.scale.set(1, 1, 0.35);
    star.position.set(0.32, 0.41, 0.452);
    star.rotation.y = 0.45;
    g.add(star);
  } else if (id === 'aphrodite' || id === 'eros') {
    const heartM = mat(0xFB7185, { emissive: 0xEC4899, emissiveIntensity: 0.65 });
    const hDot = new THREE.Mesh(new THREE.OctahedronGeometry(0.03, 0), heartM);
    hDot.scale.set(1.1, 1.0, 0.35);
    hDot.position.set(0.32, 0.40, 0.452);
    hDot.rotation.y = 0.46;
    g.add(hDot);
  } else if (id === 'hera') {
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.042, 0), mat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.6 }));
    gem.scale.set(0.85, 1.2, 0.4);
    gem.position.set(0, 0.68, 0.515);
    g.add(gem);
  } else if (id === 'guanyu') {
    const beardM = mat(0x0F172A);
    const longBeard = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.42, 8, 12), beardM);
    longBeard.scale.set(1.15, 1.0, 0.48);
    longBeard.position.set(0, 0.08, 0.46);
    g.add(longBeard);
  } else if (id === 'zhangfei') {
    const zBeardM = mat(0x090D16);
    [-1, 1].forEach((s) => {
      const must = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), zBeardM);
      must.scale.set(1.4, 0.7, 0.55);
      must.position.set(s * 0.12, 0.39, 0.53);
      must.rotation.z = -s * 0.25;
      const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), zBeardM);
      jaw.position.set(s * 0.22, 0.22, 0.42);
      g.add(must, jaw);
    });
  } else if (id === 'huangzhong') {
    const wBeardM = mat(0xF8FAFC);
    [-1, 1].forEach((s) => {
      const must = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.13, 6, 10), wBeardM);
      must.position.set(s * 0.11, 0.395, 0.535);
      must.rotation.z = Math.PI / 2 - s * 0.28;
      g.add(must);
    });
    const wBeard = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.32, 10), wBeardM);
    wBeard.rotation.x = Math.PI;
    wBeard.scale.set(1.15, 1.0, 0.52);
    wBeard.position.set(0, 0.13, 0.44);
    g.add(wBeard);
  } else if (id === 'liubei') {
    const earM = mat(colorNum(hero && hero.skin, 0xFDE4C8));
    [-1, 1].forEach((s) => {
      const bigEar = new THREE.Mesh(new THREE.SphereGeometry(0.145, 14, 12), earM);
      bigEar.scale.set(0.62, 1.25, 0.75);
      bigEar.position.set(s * 0.58, 0.46, 0.02);
      g.add(bigEar);
    });
  } else if (id === 'xiahoudun') {
    const patchM = mat(0x0F172A);
    const patch = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.04, 16), patchM);
    patch.rotation.x = Math.PI / 2;
    patch.rotation.y = -0.28;
    patch.position.set(-0.205, 0.485, 0.532);
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.555, 0.024, 6, 26), patchM);
    strap.rotation.x = Math.PI / 2;
    strap.rotation.y = 0.28;
    strap.position.y = 0.52;
    g.add(patch, strap);
  } else if (id === 'caocao') {
    const cBeard = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.20, 8), mat(0x1E1B4B));
    cBeard.rotation.x = Math.PI;
    cBeard.scale.set(1.0, 1.0, 0.5);
    cBeard.position.set(0, 0.17, 0.45);
    g.add(cBeard);
  }

  if (id === 'daedalus' || id === 'midas' || id === 'hector' || id === 'ajax') {
    const bCol = id === 'daedalus' ? 0x64748B : id === 'ajax' ? 0x0F172A : 0x451A03;
    const beard = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), mat(bCol));
    beard.scale.set(1.25, 0.75, 0.52);
    beard.position.set(0, 0.22, 0.45);
    g.add(beard);
  }

  if (id === 'yanyan' || id === 'chengpu' || id === 'zhoucang' || id === 'huaxiong') {
    const bCol = (id === 'yanyan' || id === 'chengpu') ? 0xF1F5F9 : 0x1E293B;
    const beard = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.26, 8), mat(bCol));
    beard.rotation.x = Math.PI;
    beard.scale.set(1.1, 1.0, 0.5);
    beard.position.set(0, 0.16, 0.45);
    g.add(beard);
  }

  applyGroupOutlines(g, 1.042, 0.11);
  return g;
}

