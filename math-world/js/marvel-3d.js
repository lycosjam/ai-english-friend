/* =========================================================
   js/marvel-3d.js · 양팔 숨김 버그 수정(전 영웅 공통) + 마블 12인 & 36종 3D 장비 모듈
   - 기존 js/myth-3d.js(198KB)를 건드리지 않고 CuteChibiHeroRig.prototype을 안전하게 확장
   - [버그 수정] 양팔 rotation.z 부호 반전 교정 + 어깨 X폭 보정 + 무기 손목 각도 보정 (전 83영웅 적용)
   - [마블 12인] 언마스크 본체(헤어·얼굴·체형·고유 오라) + 풀페이스 마스크 헤어/얼굴 숨김 처리
   - [모바일 최적화] 공용 Cel Gradient / Outline 재질 보호 + 파츠 교체 시 GPU 메모리 안전 dispose
   ========================================================= */
import * as THREE from '../vendor/three.module.js';
import { CuteChibiHeroRig } from './myth-3d.js?v=20261219a';

const MythRPG = (window.MythRPG = window.MythRPG || {});

/* ===================== 1. 공용 셀 셰이딩 재질 · 외곽선 · GPU 해제 유틸 ===================== */
function createMvCelGradient() {
  const data = new Uint8Array([
    126, 130, 152, 255,
    214, 216, 224, 255,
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

const MV_CEL_GRADIENT = createMvCelGradient();
const MV_OUTLINE_MAT = new THREE.MeshBasicMaterial({
  color: 0x1A1829,
  side: THREE.BackSide
});
MV_OUTLINE_MAT.userData = { _sharedMat: true };

function mat(color, opts = {}) {
  return new THREE.MeshToonMaterial({
    color,
    gradientMap: MV_CEL_GRADIENT,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: (opts.emissiveIntensity ?? 0) * 0.72,
    transparent: !!opts.transparent,
    opacity: opts.opacity ?? 1,
    side: opts.doubleSide ? THREE.DoubleSide : THREE.FrontSide
  });
}

function disposeSubtree(root) {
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
      if (!m || m === MV_OUTLINE_MAT || (m.userData && m.userData._sharedMat) || seenMat.has(m)) continue;
      seenMat.add(m);
      if (m.map && m.map !== MV_CEL_GRADIENT && !(m.map.userData && m.map.userData._sharedTex)) {
        try { m.map.dispose(); } catch (_) {}
      }
      try { m.dispose(); } catch (_) {}
    }
  });
}

function clearGroup(group) {
  if (!group) return;
  disposeSubtree(group);
  group.clear();
}

function addOutline(mesh, scale = 1.05) {
  if (!mesh || !mesh.geometry || mesh.userData._hasOutline || mesh.userData._noOutline) return;
  const out = new THREE.Mesh(mesh.geometry, MV_OUTLINE_MAT);
  out.name = '_CelOutline';
  out.scale.setScalar(scale);
  out.userData._isOutline = true;
  mesh.add(out);
  mesh.userData._hasOutline = true;
}

function applyOutlines(group, scale = 1.044, minRadius = 0.088) {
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

function colorNum(hexStr, fallback) {
  if (typeof hexStr === 'number') return hexStr;
  if (typeof hexStr === 'string' && hexStr.startsWith('#')) return parseInt(hexStr.slice(1), 16);
  return fallback;
}

function getUnequipSafe() {
  if (MythRPG.viewer3d && typeof MythRPG.viewer3d.getUnequipState === 'function') {
    return MythRPG.viewer3d.getUnequipState();
  }
  return { helmet: false, outfit: false, weapon: false };
}

/* ===================== 2. 마블 분류 상수 & 의상 팔레트 (12종) ===================== */
const MARVEL_GIANT_HEROES = { mv_hulk: 1, mv_thanos: 1, mv_venom: 1 };
const MARVEL_SLIM_HEROES  = { mv_spiderman: 1, mv_black_panther: 1, mv_scarlet_witch: 1 };
const EXISTING_BROAD_HEROES = { heracles: 1, hephaestus: 1, ares: 1, hades: 1, zhangfei: 1, xuzhu: 1, lubu: 1, guanyu: 1, xiahoudun: 1 };
const EXISTING_SLIM_HEROES  = { athena: 1, artemis: 1, aphrodite: 1, hera: 1, nike: 1, eros: 1 };

// 풀페이스 마스크 (착용 시 헤어 & 얼굴 표정 깔끔하게 덮어 뚫림 방지, 벗기면 본체 얼굴 공개)
const FULL_FACE_MASKS = {
  helm_mv_ironman: 1,
  helm_mv_spiderman: 1,
  helm_mv_black_panther: 1,
  helm_mv_venom: 1
};
// 돔형 투구/마스크 (상단 헤어 스파이크 숨김)
const MV_DOME_HELMETS = {
  helm_mv_ironman: 1,
  helm_mv_spiderman: 1,
  helm_mv_thor: 1,
  helm_mv_thanos: 1,
  helm_mv_captain_america: 1,
  helm_mv_hulk: 1,
  helm_mv_wolverine: 1,
  helm_mv_black_panther: 1,
  helm_mv_venom: 1
};

const MV_OUTFIT_STYLES = {
  armor_mv_ironman:         { body: 0xDC2626, sleeve: 0xB91C1C, trim: 0xFACC15, pants: 0xDC2626, boot: 0xF59E0B, emblem: 0x38BDF8 },
  armor_mv_spiderman:       { body: 0x1D4ED8, sleeve: 0xEF4444, trim: 0xEF4444, pants: 0x1D4ED8, boot: 0xEF4444, emblem: 0x1E293B },
  armor_mv_thor:            { body: 0x1E293B, sleeve: 0x334155, trim: 0xCBD5E1, pants: 0x0F172A, boot: 0x451A03, emblem: 0x38BDF8 },
  armor_mv_thanos:          { body: 0xF59E0B, sleeve: 0xA855F7, trim: 0xFACC15, pants: 0x1E1B4B, boot: 0xD97706, emblem: 0xA855F7 },
  armor_mv_captain_america: { body: 0x1D4ED8, sleeve: 0x1E40AF, trim: 0xFFFFFF, pants: 0x1E3A8A, boot: 0x991B1B, emblem: 0xFFFFFF },
  armor_mv_hulk:            { body: 0x22C55E, sleeve: 0x4ADE80, trim: 0x15803D, pants: 0x7C3AED, boot: 0x22C55E, emblem: 0x4ADE80 },
  armor_mv_dr_strange:      { body: 0x1D4ED8, sleeve: 0x1E3A8A, trim: 0xF59E0B, pants: 0x0F172A, boot: 0x451A03, emblem: 0x22C55E },
  armor_mv_wolverine:       { body: 0xFACC15, sleeve: 0x1D4ED8, trim: 0x0F172A, pants: 0xFACC15, boot: 0x1D4ED8, emblem: 0xDC2626 },
  armor_mv_scarlet_witch:   { body: 0xDC2626, sleeve: 0x991B1B, trim: 0x1E293B, pants: 0x1E293B, boot: 0x7F1D1D, emblem: 0xEF4444 },
  armor_mv_black_panther:   { body: 0x0F172A, sleeve: 0x1E293B, trim: 0xA855F7, pants: 0x0F172A, boot: 0x1E293B, emblem: 0xA855F7 },
  armor_mv_hawkeye:         { body: 0x1E293B, sleeve: 0x334155, trim: 0x7C3AED, pants: 0x0F172A, boot: 0x1E293B, emblem: 0xA855F7 },
  armor_mv_venom:           { body: 0x0F172A, sleeve: 0x0F172A, trim: 0xFFFFFF, pants: 0x090D16, boot: 0x0F172A, emblem: 0xFFFFFF }
};

/* ===================== 3. 마블 12인 언마스크 3D 헤어 빌더 ===================== */
function buildMarvelHair3D(hero, hasDome) {
  const g = new THREE.Group();
  g.name = 'MarvelHair3D';
  const id = hero.id;
  if (id === 'mv_thanos') return g; // 타노스는 매끈한 보라 타이탄 민머리

  const hairM = mat(colorNum(hero.hair, 0x1E293B));
  const shadeM = mat(colorNum(hero.hairShade, 0x0F172A));
  const whiteM = mat(0xE2E8F0);

  const add = (geo, mtrl, pos, rot, scl) => {
    const m = new THREE.Mesh(geo, mtrl);
    if (pos) m.position.set(pos[0], pos[1], pos[2]);
    if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
    if (scl) m.scale.set(scl[0], scl[1], scl[2]);
    addOutline(m, 1.05);
    g.add(m);
  };

  // 기본 정수리·뒤통수 캡
  add(new THREE.SphereGeometry(0.588, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.37), hairM, [0, 0.52, -0.02], null, [1.10, 1.02, 1.06]);
  add(new THREE.SphereGeometry(0.574, 22, 16, Math.PI * 0.88, Math.PI * 1.24, Math.PI * 0.15, Math.PI * 0.55), hairM, [0, 0.50, -0.02], null, [1.09, 0.98, 1.06]);

  switch (id) {
    case 'mv_ironman':
      for (let i = -2; i <= 2; i++) {
        add(new THREE.CapsuleGeometry(0.085, 0.22, 8, 10), i % 2 ? shadeM : hairM, [i * 0.135, 0.90 - Math.abs(i) * 0.04, 0.35 - Math.abs(i) * 0.05], [1.05, 0, -i * 0.12], [1.08, 1, 0.78]);
      }
      break;
    case 'mv_spiderman':
      add(new THREE.ConeGeometry(0.15, 0.40, 8), hairM, [-0.16, 0.74, 0.47], [0.22, 0, 0.48], [1.1, 1, 0.7]);
      add(new THREE.ConeGeometry(0.13, 0.34, 8), shadeM, [0.12, 0.78, 0.48], [0.20, 0, -0.35], [1.05, 1, 0.7]);
      [-1, 1].forEach((s) => add(new THREE.SphereGeometry(0.16, 12, 10), hairM, [s * 0.50, 0.52, 0.04]));
      break;
    case 'mv_thor':
      [-1, 1].forEach((s) => {
        add(new THREE.CapsuleGeometry(0.13, 0.46, 8, 12), hairM, [s * 0.52, 0.24, 0.02], [0, 0, s * 0.08]);
      });
      add(new THREE.BoxGeometry(0.94, 0.70, 0.22), shadeM, [0, 0.16, -0.44]);
      add(new THREE.CapsuleGeometry(0.10, 0.26, 8, 10), hairM, [-0.22, 0.78, 0.45], [0.22, 0.2, 0.38]);
      add(new THREE.CapsuleGeometry(0.10, 0.26, 8, 10), hairM, [0.22, 0.78, 0.45], [0.22, -0.2, -0.38]);
      break;
    case 'mv_captain_america':
      add(new THREE.CapsuleGeometry(0.11, 0.30, 8, 10), hairM, [-0.14, 0.84, 0.44], [0.24, 0.15, 0.55], [1.15, 1, 0.75]);
      add(new THREE.CapsuleGeometry(0.095, 0.24, 8, 10), shadeM, [0.24, 0.80, 0.42], [0.22, -0.2, -0.35], [1.05, 1, 0.75]);
      break;
    case 'mv_hulk':
      for (let i = -2; i <= 2; i++) {
        add(new THREE.BoxGeometry(0.17, 0.24, 0.11), hairM, [i * 0.14, 0.79, 0.47 - Math.abs(i) * 0.04], [0.18, -i * 0.2, 0]);
      }
      if (!hasDome) {
        [-0.24, 0, 0.24].forEach((x) => add(new THREE.ConeGeometry(0.16, 0.36, 7), hairM, [x, 1.12, 0.02], [0, 0, -x * 0.8]));
      }
      break;
    case 'mv_dr_strange':
      for (let i = -2; i <= 2; i++) {
        add(new THREE.CapsuleGeometry(0.085, 0.22, 8, 10), hairM, [i * 0.135, 0.90 - Math.abs(i) * 0.04, 0.35 - Math.abs(i) * 0.05], [1.08, 0, -i * 0.12]);
      }
      // 양옆 관자놀이 상징 흰 새치
      [-1, 1].forEach((s) => add(new THREE.CapsuleGeometry(0.085, 0.22, 8, 10), whiteM, [s * 0.52, 0.58, 0.14], [0, 0, -s * 0.12]));
      break;
    case 'mv_wolverine':
      [-1, 1].forEach((s) => {
        if (!hasDome) {
          add(new THREE.ConeGeometry(0.18, 0.56, 7), hairM, [s * 0.52, 0.98, 0.0], [0, 0, -s * 0.62]);
          add(new THREE.ConeGeometry(0.14, 0.40, 7), shadeM, [s * 0.56, 0.68, -0.04], [0, 0, -s * 1.05]);
        }
      });
      add(new THREE.ConeGeometry(0.11, 0.28, 7), hairM, [0, 0.78, 0.49], [0.25, 0, Math.PI]);
      break;
    case 'mv_scarlet_witch':
      [-1, 1].forEach((s) => {
        add(new THREE.SphereGeometry(0.175, 12, 10), hairM, [s * 0.53, 0.38, 0.04]);
        add(new THREE.SphereGeometry(0.17, 12, 10), shadeM, [s * 0.56, 0.16, -0.02]);
        add(new THREE.SphereGeometry(0.15, 12, 10), hairM, [s * 0.52, -0.04, -0.06]);
      });
      add(new THREE.CapsuleGeometry(0.42, 0.42, 10, 12), shadeM, [0, 0.12, -0.45], null, [1.24, 1, 0.56]);
      add(new THREE.CapsuleGeometry(0.10, 0.26, 8, 10), hairM, [-0.22, 0.78, 0.45], [0.22, 0.2, 0.38]);
      add(new THREE.CapsuleGeometry(0.10, 0.26, 8, 10), hairM, [0.22, 0.78, 0.45], [0.22, -0.2, -0.38]);
      break;
    case 'mv_black_panther':
      // 단정한 짧은 와칸다 페이드 헤어
      add(new THREE.SphereGeometry(0.56, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.33), hairM, [0, 0.54, 0.0], null, [1.08, 1.02, 1.04]);
      break;
    case 'mv_hawkeye':
    case 'mv_venom':
    default:
      add(new THREE.ConeGeometry(0.14, 0.34, 7), hairM, [-0.14, 0.78, 0.46], [0.22, 0, 0.42]);
      add(new THREE.ConeGeometry(0.13, 0.32, 7), shadeM, [0.16, 0.78, 0.46], [0.22, 0, -0.42]);
      break;
  }
  return g;
}

/* ===================== 4. 마블 12인 얼굴 개성 (수염·구레나룻·눈썹) ===================== */
function buildMarvelFaceFeatures3D(hero) {
  const g = new THREE.Group();
  g.name = 'MarvelFaceFeatures3D';
  const id = hero.id;
  const browCol = id === 'mv_thanos' ? 0x581C87 : colorNum(hero.hairShade, 0x1E293B);
  const browM = new THREE.MeshBasicMaterial({ color: browCol });

  let tilt = -0.06, thick = 0.022, len = 0.115;
  if (id === 'mv_hulk' || id === 'mv_wolverine' || id === 'mv_thanos' || id === 'mv_venom') {
    tilt = -0.20; thick = 0.030; len = 0.13;
  } else if (id === 'mv_scarlet_witch') {
    tilt = 0.10; thick = 0.016; len = 0.105;
  }
  [-1, 1].forEach((s) => {
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(thick, len, 6, 10), browM);
    brow.position.set(s * 0.215, 0.656, 0.490);
    brow.rotation.z = Math.PI / 2 + s * tilt;
    brow.rotation.y = s * 0.26;
    brow.userData._noOutline = true;
    g.add(brow);
  });

  if (id === 'mv_ironman' || id === 'mv_dr_strange') {
    const goateeM = mat(0x1E293B);
    const must = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.036, 0.04), goateeM);
    must.position.set(0, 0.405, 0.542);
    const chin = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.16, 8), goateeM);
    chin.rotation.x = Math.PI;
    chin.scale.set(1.0, 1.0, 0.45);
    chin.position.set(0, 0.23, 0.48);
    g.add(must, chin);
  } else if (id === 'mv_thor') {
    const goldBeard = mat(0xD97706);
    const chin = new THREE.Mesh(new THREE.SphereGeometry(0.135, 12, 10), goldBeard);
    chin.scale.set(1.25, 0.85, 0.52);
    chin.position.set(0, 0.22, 0.45);
    g.add(chin);
  } else if (id === 'mv_wolverine') {
    const sideM = mat(0x0F172A);
    [-1, 1].forEach((s) => {
      const sb = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.22, 6, 8), sideM);
      sb.position.set(s * 0.45, 0.30, 0.26);
      sb.rotation.z = s * 0.25;
      g.add(sb);
    });
  } else if (id === 'mv_thanos') {
    const grooveM = mat(0x581C87);
    [-0.10, -0.035, 0.035, 0.10].forEach((gx) => {
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.14, 0.03), grooveM);
      line.position.set(gx, 0.24, 0.505);
      line.userData._noOutline = true;
      g.add(line);
    });
  }
  applyOutlines(g, 1.04, 0.10);
  return g;
}

/* ===================== 5. 마블 12인 고유 3D 상징 오라 ===================== */
function buildMarvelSignatureAura3D(hero, animList) {
  const g = new THREE.Group();
  g.name = 'MarvelSignatureAura3D';
  const id = hero.id;
  const cyanGlow = mat(0x38BDF8, { emissive: 0x38BDF8, emissiveIntensity: 0.85 });
  const redGlow = mat(0xEF4444, { emissive: 0xDC2626, emissiveIntensity: 0.85 });
  const goldM = mat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.55 });
  const orangeGlow = mat(0xF97316, { emissive: 0xEA580C, emissiveIntensity: 0.88 });
  const greenGlow = mat(0x4ADE80, { emissive: 0x22C55E, emissiveIntensity: 0.82 });
  const purpleGlow = mat(0xA855F7, { emissive: 0x7C3AED, emissiveIntensity: 0.82 });

  switch (id) {
    case 'mv_ironman': {
      // 등 뒤 푸른 아크 제트 부스터 불꽃 2기
      const jets = [];
      [-0.16, 0.16].forEach((x) => {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.42, 8), cyanGlow);
        cone.rotation.x = Math.PI - 0.35;
        cone.position.set(x, 0.24, -0.40);
        g.add(cone);
        jets.push(cone);
      });
      animList.push((t) => {
        jets.forEach((j, i) => { j.scale.y = 0.85 + Math.sin(t * 12 + i) * 0.22; });
      });
      break;
    }
    case 'mv_spiderman': {
      // 등 뒤 거미줄 별빛 링 + 공전 거미 스파크
      const webRing = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.024, 6, 20), mat(0xF8FAFC, { emissive: 0xE2E8F0, emissiveIntensity: 0.5 }));
      webRing.position.set(0, 0.68, -0.38);
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), redGlow);
      g.add(webRing, orb);
      animList.push((t) => {
        webRing.rotation.z = t * 0.9;
        orb.position.set(Math.cos(t * 2.6) * 0.58, 0.68 + Math.sin(t * 2.6) * 0.58, -0.34);
      });
      break;
    }
    case 'mv_thor': {
      const bolts = [];
      [-1, 1].forEach((s, i) => {
        const b = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), cyanGlow);
        b.scale.set(0.6, 1.5, 0.6);
        g.add(b);
        bolts.push({ b, s, ph: i * Math.PI });
      });
      animList.push((t) => {
        bolts.forEach(({ b, s, ph }) => {
          b.position.set(s * 0.62, 0.66 + Math.sin(t * 5.2 + ph) * 0.12, -0.06);
          b.rotation.y = t * 4;
        });
      });
      break;
    }
    case 'mv_thanos': {
      // 등 뒤 공전하는 6색 인피니티 스톤!
      const stoneCols = [0xA855F7, 0x3B82F6, 0xEF4444, 0xF97316, 0x22C55E, 0xFACC15];
      const stones = stoneCols.map((col) => {
        const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), mat(col, { emissive: col, emissiveIntensity: 0.9 }));
        g.add(st);
        return st;
      });
      animList.push((t) => {
        stones.forEach((st, i) => {
          const a = t * 1.8 + (i / 6) * Math.PI * 2;
          st.position.set(Math.cos(a) * 0.68, 0.72 + Math.sin(a) * 0.42, -0.34);
          st.rotation.y = t * 3;
        });
      });
      break;
    }
    case 'mv_captain_america': {
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), mat(0xFFFFFF, { emissive: 0x38BDF8, emissiveIntensity: 0.7 }));
      star.scale.set(1.1, 1.1, 0.35);
      star.position.set(0, 0.88, -0.40);
      g.add(star);
      animList.push((t) => { star.rotation.z = t * 2.2; });
      break;
    }
    case 'mv_hulk': {
      const shards = [0, 1, 2].map(() => {
        const s = new THREE.Mesh(new THREE.DodecahedronGeometry(0.088, 0), greenGlow);
        g.add(s);
        return s;
      });
      animList.push((t) => {
        shards.forEach((s, i) => {
          const a = t * 2.1 + (i / 3) * Math.PI * 2;
          s.position.set(Math.cos(a) * 0.68, 0.56 + Math.sin(t * 4 + i) * 0.14, -0.18 + Math.sin(a) * 0.24);
          s.rotation.x = t * 2.5;
        });
      });
      break;
    }
    case 'mv_dr_strange': {
      // 회전하는 주황색 엘드리치 마법진 링
      const mandala = new THREE.Group();
      mandala.add(new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.032, 8, 28), orangeGlow));
      mandala.add(new THREE.Mesh(new THREE.TorusGeometry(0.40, 0.024, 6, 4), goldM));
      mandala.position.set(0, 0.78, -0.44);
      g.add(mandala);
      animList.push((t) => { mandala.rotation.z = t * 1.1; });
      break;
    }
    case 'mv_wolverine': {
      const arcs = [-1, 1].map((s) => {
        const c = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.44, 5), goldM);
        c.position.set(s * 0.46, 0.62, -0.28);
        c.rotation.z = -s * 0.65;
        g.add(c);
        return { c, s };
      });
      animList.push((t) => {
        arcs.forEach(({ c, s }) => { c.scale.y = 0.92 + Math.sin(t * 7 + s) * 0.16; });
      });
      break;
    }
    case 'mv_scarlet_witch': {
      const orbs = [0, 1, 2].map(() => {
        const o = new THREE.Mesh(new THREE.SphereGeometry(0.082, 12, 12), redGlow);
        g.add(o);
        return o;
      });
      animList.push((t) => {
        orbs.forEach((o, i) => {
          const a = t * 2.4 + (i / 3) * Math.PI * 2;
          o.position.set(Math.cos(a) * 0.64, 0.64 + Math.sin(a * 2) * 0.14, -0.18 + Math.sin(a) * 0.24);
        });
      });
      break;
    }
    case 'mv_black_panther': {
      const kRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.032, 8, 28), purpleGlow);
      kRing.rotation.x = Math.PI / 2;
      kRing.position.set(0, 0.22, 0);
      g.add(kRing);
      animList.push((t) => { kRing.scale.setScalar(1 + Math.sin(t * 4.2) * 0.06); });
      break;
    }
    case 'mv_hawkeye': {
      // 등 뒤 하이테크 화살통
      const q = new THREE.Group();
      q.add(new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.08, 0.44, 12), mat(0x1E293B)));
      [-0.035, 0, 0.035].forEach((ax) => {
        const fletch = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.14, 5), purpleGlow);
        fletch.position.set(ax, 0.30, 0);
        q.add(fletch);
      });
      q.position.set(-0.24, 0.48, -0.28);
      q.rotation.z = 0.42;
      g.add(q);
      break;
    }
    case 'mv_venom': {
      // 등 뒤 출렁이는 검은 심비오트 촉수 2가닥
      const blackM = mat(0x0F172A);
      const tents = [-1, 1].map((s) => {
        const tMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.54, 8, 10), blackM);
        tMesh.position.set(s * 0.38, 0.66, -0.30);
        tMesh.rotation.z = -s * 0.58;
        g.add(tMesh);
        return { tMesh, s };
      });
      animList.push((t) => {
        tents.forEach(({ tMesh, s }) => {
          tMesh.rotation.z = -s * (0.58 + Math.sin(t * 4.5 + s) * 0.18);
        });
      });
      break;
    }
  }
  return g;
}

/* ===================== 6. 마블 12종 3D 의상 빌더 ===================== */
function buildMarvelOutfit3D(outfitId, rig) {
  const extras = rig.outfitExtras;
  clearGroup(extras);
  clearGroup(rig.armExtrasL);
  clearGroup(rig.armExtrasR);
  clearGroup(rig.legExtrasL);
  clearGroup(rig.legExtrasR);
  rig.capeMesh = null;

  const goldM = mat(0xFACC15);
  const redM = mat(0xDC2626);
  const whiteM = mat(0xFFFFFF);
  const blackM = mat(0x0F172A);
  const silverM = mat(0xE2E8F0);
  const cyanGlow = mat(0x38BDF8, { emissive: 0x38BDF8, emissiveIntensity: 0.85 });
  const purpleGlow = mat(0xA855F7, { emissive: 0x7C3AED, emissiveIntensity: 0.78 });

  function addCape(colorHex, wide = true) {
    const cape = new THREE.Mesh(
      new THREE.CylinderGeometry(wide ? 0.26 : 0.21, wide ? 0.52 : 0.44, wide ? 0.70 : 0.62, 18, 1, true, Math.PI * 0.60, Math.PI * 0.80),
      mat(colorHex, { doubleSide: true })
    );
    cape.position.set(0, 0.25, -0.15);
    cape.rotation.x = 0.22;
    extras.add(cape);
    rig.capeMesh = cape;
  }

  switch (outfitId) {
    case 'armor_mv_ironman': {
      // 아크 리액터 + 황금 흉갑 + 견갑 + 팔토시
      const arcRim = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.022, 8, 18), goldM);
      arcRim.position.set(0, 0.37, 0.325);
      const arcCore = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.04, 16), cyanGlow);
      arcCore.rotation.x = Math.PI / 2;
      arcCore.position.set(0, 0.37, 0.322);
      const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.348, 0.095, 22), goldM);
      waist.position.y = 0.16;
      [-1, 1].forEach((s) => {
        const pad = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), redM);
        pad.position.set(s * 0.35, 0.50, 0);
        extras.add(pad);
      });
      [rig.armExtrasL, rig.armExtrasR].forEach((ae) => {
        const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.122, 0.118, 0.12, 14), goldM);
        cuff.position.y = -0.16;
        ae.add(cuff);
      });
      extras.add(arcRim, arcCore, waist);
      break;
    }
    case 'armor_mv_spiderman': {
      // 가슴 빨간 상체 패널 + 검은 거미 엠블럼 + 빨간 벨트
      const redChest = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.24, 20), mat(0xEF4444));
      redChest.position.set(0, 0.42, 0.02);
      const spider = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), blackM);
      spider.scale.set(0.95, 1.25, 0.35);
      spider.position.set(0, 0.38, 0.33);
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.346, 0.075, 22), mat(0xEF4444));
      belt.position.y = 0.16;
      extras.add(redChest, spider, belt);
      break;
    }
    case 'armor_mv_thor': {
      // 은빛 원판 4개 + 붉은 망토 + 갈색 전사 벨트
      [[-0.12, 0.44], [0.12, 0.44], [-0.12, 0.29], [0.12, 0.29]].forEach(([x, y]) => {
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.04, 14), silverM);
        disc.rotation.x = Math.PI / 2;
        disc.position.set(x, y, 0.325);
        extras.add(disc);
      });
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.345, 0.352, 0.095, 22), mat(0x78350F));
      belt.position.y = 0.16;
      extras.add(belt);
      addCape(0xDC2626, true);
      break;
    }
    case 'armor_mv_thanos': {
      // 황금 타이탄 대형 견갑 + 보라 허리띠
      [-1, 1].forEach((s) => {
        const pad = new THREE.Mesh(new THREE.SphereGeometry(0.185, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), goldM);
        pad.scale.set(1.2, 0.9, 1.05);
        pad.position.set(s * 0.38, 0.52, 0);
        extras.add(pad);
      });
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.36, 0.11, 22), goldM);
      belt.position.y = 0.16;
      const buckle = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), purpleGlow);
      buckle.position.set(0, 0.16, 0.36);
      extras.add(belt, buckle);
      break;
    }
    case 'armor_mv_captain_america': {
      // 가슴 은별 + 복부 빨강/흰 줄무늬 + 가죽 벨트
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), whiteM);
      star.scale.set(1.1, 1.1, 0.35);
      star.position.set(0, 0.40, 0.33);
      const stripeW = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.345, 0.11, 22), whiteM);
      stripeW.position.y = 0.24;
      const stripeR = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.115, 0.05), redM);
      stripeR.position.set(0, 0.24, 0.33);
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.345, 0.352, 0.085, 22), mat(0x78350F));
      belt.position.y = 0.14;
      extras.add(star, stripeW, stripeR, belt);
      break;
    }
    case 'armor_mv_hulk': {
      // 보라 찢어진 반바지 + 글래디에이터 어깨 스트랩
      const shorts = new THREE.Mesh(new THREE.CylinderGeometry(0.348, 0.362, 0.19, 22), mat(0x7C3AED));
      shorts.position.y = 0.11;
      const strap = new THREE.Mesh(new THREE.TorusGeometry(0.355, 0.048, 8, 24), mat(0x475569));
      strap.position.set(0, 0.35, 0.01);
      strap.rotation.set(0.2, 0.1, 0.78);
      extras.add(shorts, strap);
      break;
    }
    case 'armor_mv_dr_strange': {
      // 높은 붉은 칼라 공중부양 망토 + 아가모토의 눈 목걸이
      const collar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.30, 0.30, 18, 1, true, Math.PI * 0.58, Math.PI * 0.84),
        mat(0xDC2626, { doubleSide: true })
      );
      collar.position.set(0, 0.58, -0.04);
      const eyeRim = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.022, 8, 18), goldM);
      eyeRim.position.set(0, 0.42, 0.32);
      const timeStone = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), mat(0x22C55E, { emissive: 0x22C55E, emissiveIntensity: 0.85 }));
      timeStone.position.set(0, 0.42, 0.33);
      const sash = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.348, 0.095, 22), mat(0x78350F));
      sash.position.y = 0.16;
      extras.add(collar, eyeRim, timeStone, sash);
      addCape(0xDC2626, true);
      break;
    }
    case 'armor_mv_wolverine': {
      // 노랑 X슈트 검은 줄무늬 + 파란 견갑 + 붉은 X 벨트
      [-1, 1].forEach((s) => {
        const pad = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), mat(0x1D4ED8));
        pad.position.set(s * 0.35, 0.50, 0);
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.05, 0.05), blackM);
        stripe.position.set(s * 0.22, 0.34, 0.30);
        stripe.rotation.z = s * 0.25;
        extras.add(pad, stripe);
      });
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.342, 0.35, 0.09, 22), redM);
      belt.position.y = 0.16;
      const buckle = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.05, 14), goldM);
      buckle.rotation.x = Math.PI / 2;
      buckle.position.set(0, 0.16, 0.35);
      extras.add(belt, buckle);
      break;
    }
    case 'armor_mv_scarlet_witch': {
      // 진홍 롱코트 + 검은 코르셋 띠 + 붉은 보석
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.45, 0.26, 20), mat(0x991B1B));
      skirt.position.y = 0.05;
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), mat(0xEF4444, { emissive: 0xEF4444, emissiveIntensity: 0.78 }));
      gem.position.set(0, 0.38, 0.325);
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.335, 0.342, 0.085, 22), blackM);
      belt.position.y = 0.16;
      extras.add(skirt, gem, belt);
      addCape(0x991B1B, true);
      break;
    }
    case 'armor_mv_black_panther': {
      // 은빛 발톱 목걸이 + 보라 키네틱 V라인
      const neck = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.036, 8, 22), silverM);
      neck.rotation.x = Math.PI / 2;
      neck.position.y = 0.52;
      const vLine = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.02, 6, 16, Math.PI), purpleGlow);
      vLine.rotation.z = Math.PI;
      vLine.position.set(0, 0.42, 0.31);
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.338, 0.345, 0.075, 22), purpleGlow);
      belt.position.y = 0.16;
      extras.add(neck, vLine, belt);
      break;
    }
    case 'armor_mv_hawkeye': {
      // 보라 X자 전술 벨트 + 가슴 V패널
      const vStrap = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.42, 0.05), mat(0x7C3AED));
      vStrap.position.set(0, 0.35, 0.30);
      vStrap.rotation.z = 0.55;
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.348, 0.09, 22), mat(0x475569));
      belt.position.y = 0.16;
      extras.add(vStrap, belt);
      break;
    }
    case 'armor_mv_venom': {
      // 올블랙 몸통 위 굵은 흰색 거미 문양
      const spBody = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), whiteM);
      spBody.scale.set(0.85, 1.25, 0.35);
      spBody.position.set(0, 0.36, 0.335);
      [-1, 1].forEach((s) => {
        [0.44, 0.36, 0.28].forEach((yy, idx) => {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.038, 0.04), whiteM);
          leg.position.set(s * 0.18, yy, 0.31);
          leg.rotation.z = s * (0.45 - idx * 0.35);
          extras.add(leg);
        });
      });
      extras.add(spBody);
      break;
    }
  }

  applyOutlines(extras, 1.044, 0.095);
  applyOutlines(rig.armExtrasL, 1.042, 0.095);
  applyOutlines(rig.armExtrasR, 1.042, 0.095);
}

/* ===================== 7. 마블 12종 3D 투구/마스크 빌더 ===================== */
function buildMarvelHelmet3D(helmetId) {
  const g = new THREE.Group();
  g.name = 'MarvelHelmet3D';
  if (!helmetId) return g;

  const redM = mat(0xDC2626);
  const brightRedM = mat(0xEF4444);
  const goldM = mat(0xFACC15);
  const silverM = mat(0xE2E8F0);
  const whiteM = mat(0xFFFFFF);
  const blackM = mat(0x0F172A);
  const blueM = mat(0x1D4ED8);
  const cyanGlow = mat(0x38BDF8, { emissive: 0x38BDF8, emissiveIntensity: 0.85 });
  const purpleGlow = mat(0xA855F7, { emissive: 0x7C3AED, emissiveIntensity: 0.75 });
  const orangeGlow = mat(0xF97316, { emissive: 0xEA580C, emissiveIntensity: 0.85 });

  // 풀페이스 헬멧 쉘 (얼굴 전체를 깔끔하게 덮음)
  function addFullShell(shellMat) {
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.60, 28, 22), shellMat);
    shell.scale.set(1.11, 0.98, 1.05);
    shell.position.y = 0.50;
    g.add(shell);
    return shell;
  }

  switch (helmetId) {
    case 'helm_mv_ironman': {
      addFullShell(redM);
      // 황금 페이스 플레이트
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.72, 0.24), goldM);
      plate.position.set(0, 0.50, 0.52);
      // 발광 푸른 눈 2개
      [-0.20, 0.20].forEach((x) => {
        const eye = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.085, 0.06), cyanGlow);
        eye.position.set(x, 0.54, 0.635);
        eye.rotation.z = x < 0 ? -0.10 : 0.10;
        g.add(eye);
      });
      const slit = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.035, 0.05), blackM);
      slit.position.set(0, 0.30, 0.635);
      g.add(plate, slit);
      break;
    }
    case 'helm_mv_spiderman': {
      addFullShell(brightRedM);
      // 큰 흰색 스파이더 렌즈 + 검은 테두리
      [-1, 1].forEach((s) => {
        const rim = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), blackM);
        rim.scale.set(1.15, 0.85, 0.30);
        rim.position.set(s * 0.24, 0.52, 0.57);
        rim.rotation.y = s * 0.32;
        rim.rotation.z = s * 0.24;
        const lens = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 12), whiteM);
        lens.scale.set(1.12, 0.82, 0.28);
        lens.position.set(s * 0.24, 0.52, 0.595);
        lens.rotation.y = s * 0.32;
        lens.rotation.z = s * 0.24;
        g.add(rim, lens);
      });
      break;
    }
    case 'helm_mv_thor': {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.615, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), silverM);
      dome.scale.set(1.06, 0.96, 1.03);
      dome.position.y = 0.62;
      [-1, 1].forEach((s) => {
        const w1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.38, 8, 10), whiteM);
        w1.position.set(s * 0.64, 1.02, 0.0);
        w1.rotation.z = -s * 0.55;
        const w2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.26, 8, 10), silverM);
        w2.position.set(s * 0.66, 0.86, -0.04);
        w2.rotation.z = -s * 0.88;
        g.add(w1, w2);
      });
      g.add(dome);
      break;
    }
    case 'helm_mv_thanos': {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.615, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.43), goldM);
      dome.scale.set(1.07, 0.96, 1.04);
      dome.position.y = 0.62;
      const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.48, 0.30), goldM);
      ridge.position.set(0, 1.04, 0.40);
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), purpleGlow);
      gem.position.set(0, 0.96, 0.56);
      g.add(dome, ridge, gem);
      break;
    }
    case 'helm_mv_captain_america': {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.61, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.43), blueM);
      dome.scale.set(1.06, 0.96, 1.03);
      dome.position.y = 0.62;
      // 이마 흰색 A 배지 + 양옆 미니 날개
      const aL = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.20, 0.04), whiteM);
      aL.position.set(-0.04, 0.92, 0.55); aL.rotation.z = -0.26;
      const aR = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.20, 0.04), whiteM);
      aR.position.set(0.04, 0.92, 0.55); aR.rotation.z = 0.26;
      [-1, 1].forEach((s) => {
        const wing = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.24, 5), whiteM);
        wing.position.set(s * 0.62, 0.88, 0.04);
        wing.rotation.z = -s * 0.85;
        g.add(wing);
      });
      g.add(dome, aL, aR);
      break;
    }
    case 'helm_mv_hulk': {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.615, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), mat(0x475569));
      dome.scale.set(1.07, 0.96, 1.04);
      dome.position.y = 0.62;
      const crest = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.12, 10, 20, Math.PI * 1.15), redM);
      crest.rotation.y = Math.PI / 2;
      crest.position.set(0, 1.04, -0.02);
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.57, 0.048, 8, 26), mat(0x22C55E));
      band.rotation.x = Math.PI / 2;
      band.position.y = 0.80;
      g.add(dome, crest, band);
      break;
    }
    case 'helm_mv_dr_strange': {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.555, 0.045, 8, 26), goldM);
      band.rotation.x = Math.PI / 2;
      band.position.y = 0.84;
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 8, 20), orangeGlow);
      halo.position.set(0, 1.08, 0.42);
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), mat(0x22C55E, { emissive: 0x22C55E, emissiveIntensity: 0.85 }));
      gem.position.set(0, 1.08, 0.44);
      g.add(band, halo, gem);
      break;
    }
    case 'helm_mv_wolverine': {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.615, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.44), goldM);
      dome.scale.set(1.06, 0.96, 1.03);
      dome.position.y = 0.62;
      // 울버린 상징 양옆 검은 날개 마스크
      [-1, 1].forEach((s) => {
        const wing = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.62, 5), blackM);
        wing.position.set(s * 0.56, 1.06, 0.18);
        wing.rotation.z = -s * 0.55;
        wing.rotation.x = 0.18;
        g.add(wing);
      });
      g.add(dome);
      break;
    }
    case 'helm_mv_scarlet_witch': {
      // 붉은 M자 카오스 티아라 왕관
      const base = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.042, 8, 26), redM);
      base.rotation.x = Math.PI / 2;
      base.position.y = 0.84;
      const center = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.36, 5), redM);
      center.position.set(0, 1.04, 0.52);
      [-1, 1].forEach((s) => {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.30, 5), redM);
        horn.position.set(s * 0.24, 0.98, 0.48);
        horn.rotation.z = -s * 0.32;
        g.add(horn);
      });
      g.add(base, center);
      break;
    }
    case 'helm_mv_black_panther': {
      addFullShell(blackM);
      // 뾰족한 흑표범 귀 + 은빛 눈 + 보라 발광 룬 라인
      [-1, 1].forEach((s) => {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 6), blackM);
        ear.position.set(s * 0.42, 1.06, 0.04);
        ear.rotation.z = -s * 0.28;
        const eye = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.065, 0.05), silverM);
        eye.position.set(s * 0.22, 0.54, 0.61);
        eye.rotation.y = s * 0.28;
        eye.rotation.z = s * 0.22;
        g.add(ear, eye);
      });
      const kBand = new THREE.Mesh(new THREE.TorusGeometry(0.57, 0.025, 6, 26), purpleGlow);
      kBand.rotation.x = Math.PI / 2;
      kBand.position.y = 0.72;
      g.add(kBand);
      break;
    }
    case 'helm_mv_hawkeye': {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.555, 0.06, 8, 26), blackM);
      band.rotation.x = Math.PI / 2;
      band.position.y = 0.80;
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.18, 0.12), purpleGlow);
      visor.position.set(0, 0.56, 0.56);
      g.add(band, visor);
      break;
    }
    case 'helm_mv_venom': {
      addFullShell(blackM);
      // 거친 흰색 베놈 눈 + 하얀 이빨 + 붉은 혀
      [-1, 1].forEach((s) => {
        const eye = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.36, 5), whiteM);
        eye.scale.set(1.0, 1.0, 0.32);
        eye.position.set(s * 0.25, 0.58, 0.59);
        eye.rotation.y = s * 0.32;
        eye.rotation.z = -s * 0.52;
        g.add(eye);
      });
      const teeth = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.12, 0.08), whiteM);
      teeth.position.set(0, 0.30, 0.60);
      const tongue = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.24, 6, 8), brightRedM);
      tongue.position.set(0.08, 0.18, 0.66);
      tongue.rotation.x = 0.65;
      tongue.rotation.z = -0.35;
      g.add(teeth, tongue);
      break;
    }
  }

  applyOutlines(g, 1.042, 0.09);
  return g;
}

/* ===================== 8. 마블 12종 3D 무기 빌더 ===================== */
function buildMarvelWeapon3D(weaponId) {
  const g = new THREE.Group();
  g.name = 'MarvelWeapon3D';
  if (!weaponId) return g;

  const redM = mat(0xDC2626);
  const goldM = mat(0xFACC15);
  const silverM = mat(0xE2E8F0);
  const whiteM = mat(0xFFFFFF);
  const blackM = mat(0x0F172A);
  const blueM = mat(0x1D4ED8);
  const darkWood = mat(0x78350F);
  const cyanGlow = mat(0x38BDF8, { emissive: 0x38BDF8, emissiveIntensity: 0.85 });
  const orangeGlow = mat(0xF97316, { emissive: 0xEA580C, emissiveIntensity: 0.88 });
  const purpleGlow = mat(0xA855F7, { emissive: 0x7C3AED, emissiveIntensity: 0.85 });
  const crimsonGlow = mat(0xEF4444, { emissive: 0xDC2626, emissiveIntensity: 0.88 });

  switch (weaponId) {
    case 'weapon_mv_ironman': {
      // 아크 리펄서 건틀릿 캐논
      const gaunt = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.32), redM);
      gaunt.position.y = 0.12;
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.10, 0.34), goldM);
      trim.position.y = 0.26;
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.14, 0.72, 12), cyanGlow);
      beam.position.y = 0.66;
      g.add(gaunt, trim, beam);
      break;
    }
    case 'weapon_mv_spiderman': {
      // 웹 슈터 + 거미줄 방패/발사 스트림
      const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.24, 14), mat(0xEF4444));
      wrist.position.y = 0.08;
      const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.055, 0.82, 8), whiteM);
      stream.position.y = 0.56;
      const webDisc = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.04, 8, 18), whiteM);
      webDisc.position.y = 0.98;
      const webInner = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.03, 6, 14), silverM);
      webInner.position.y = 0.98;
      g.add(wrist, stream, webDisc, webInner);
      break;
    }
    case 'weapon_mv_thor': {
      // 천둥 망치 묠니르
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.82, 12), darkWood);
      handle.position.y = 0.32;
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.36, 0.38), silverM);
      head.position.y = 0.86;
      const spark = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.032, 6, 18), cyanGlow);
      spark.position.y = 0.86;
      g.add(handle, head, spark);
      break;
    }
    case 'weapon_mv_thanos': {
      // 6보석 인피니티 건틀릿 + 황금 쌍날 장식
      const gaunt = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.48, 0.34), goldM);
      gaunt.position.y = 0.24;
      const colors = [0xA855F7, 0x3B82F6, 0xEF4444, 0xF97316];
      colors.forEach((c, idx) => {
        const gem = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), mat(c, { emissive: c, emissiveIntensity: 0.9 }));
        gem.position.set(-0.135 + idx * 0.09, 0.44, 0.175);
        g.add(gem);
      });
      const mind = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), mat(0xFACC15, { emissive: 0xFACC15, emissiveIntensity: 0.95 }));
      mind.position.set(0, 0.28, 0.19);
      const time = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), mat(0x22C55E, { emissive: 0x22C55E, emissiveIntensity: 0.9 }));
      time.position.set(-0.20, 0.24, 0.08);
      g.add(gaunt, mind, time);
      break;
    }
    case 'weapon_mv_captain_america': {
      // 비브라늄 원형 성조기 방패
      const shield = new THREE.Group();
      const outer = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.07, 26), redM);
      const midW = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.082, 24), whiteM);
      const midR = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.094, 22), redM);
      const coreB = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.106, 20), blueM);
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), whiteM);
      star.scale.set(1.0, 0.45, 1.0);
      star.position.y = 0.06;
      shield.add(outer, midW, midR, coreB, star);
      shield.rotation.x = Math.PI / 2;
      shield.position.set(0.08, 0.34, 0.12);
      g.add(shield);
      break;
    }
    case 'weapon_mv_hulk': {
      // 거대 초록 감마 스매시 주먹
      const fist = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.46, 0.44), mat(0x22C55E));
      fist.position.y = 0.22;
      const glow = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 8, 20), mat(0x4ADE80, { emissive: 0x22C55E, emissiveIntensity: 0.85 }));
      glow.rotation.x = Math.PI / 2;
      glow.position.y = 0.26;
      g.add(fist, glow);
      break;
    }
    case 'weapon_mv_dr_strange': {
      // 손 앞 발광 엘드리치 마법진 원반
      const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.042, 8, 28), orangeGlow);
      const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.032, 6, 4), goldM);
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), mat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.9 }));
      ring1.position.set(0, 0.44, 0.10);
      ring2.position.set(0, 0.44, 0.10);
      core.position.set(0, 0.44, 0.10);
      g.add(ring1, ring2, core);
      break;
    }
    case 'weapon_mv_wolverine': {
      // 아다만티움 삼중 발톱 클로
      const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.22), blueM);
      cuff.position.y = 0.08;
      [-0.09, 0, 0.09].forEach((cx) => {
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.88, 4), silverM);
        claw.scale.set(0.65, 1.0, 1.45);
        claw.position.set(cx, 0.60, 0.02);
        g.add(claw);
      });
      g.add(cuff);
      break;
    }
    case 'weapon_mv_scarlet_witch': {
      // 진홍 카오스 매직 오브 & 에너지 고리
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 14), crimsonGlow);
      orb.position.y = 0.44;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 8, 22), mat(0xFCA5A5, { emissive: 0xEF4444, emissiveIntensity: 0.85 }));
      ring.rotation.x = 0.6;
      ring.position.y = 0.44;
      g.add(orb, ring);
      break;
    }
    case 'weapon_mv_black_panther': {
      // 와칸다 비브라늄 클로 건틀릿
      const gaunt = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, 0.24), blackM);
      gaunt.position.y = 0.10;
      const trim = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.026, 6, 16), purpleGlow);
      trim.rotation.x = Math.PI / 2;
      trim.position.y = 0.20;
      [-0.085, 0, 0.085].forEach((cx) => {
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.62, 5), silverM);
        claw.position.set(cx, 0.50, 0.02);
        g.add(claw);
      });
      g.add(gaunt, trim);
      break;
    }
    case 'weapon_mv_hawkeye': {
      // 하이테크 컴파운드 보라 활 + 화살
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.056, 10, 24, Math.PI * 1.15), mat(0x7C3AED));
      arc.position.set(0, 0.36, 0.14);
      arc.rotation.y = Math.PI / 2;
      arc.rotation.z = -Math.PI * 0.56;
      const arrow = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.94, 8), purpleGlow);
      arrow.rotation.x = Math.PI / 2;
      arrow.position.set(0, 0.36, 0.36);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 6), goldM);
      tip.rotation.x = Math.PI / 2;
      tip.position.set(0, 0.36, 0.86);
      g.add(arc, arrow, tip);
      break;
    }
    case 'weapon_mv_venom': {
      // 검은 심비오트 거대 촉수 클로
      const base = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), blackM);
      base.position.y = 0.20;
      [-0.12, 0, 0.12].forEach((cx, idx) => {
        const fang = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.68 + (idx === 1 ? 0.12 : 0), 6), blackM);
        fang.position.set(cx, 0.62, 0.02);
        fang.rotation.z = -cx * 1.1;
        g.add(fang);
      });
      const vein = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.024, 6, 16), whiteM);
      vein.rotation.x = Math.PI / 2;
      vein.position.y = 0.22;
      g.add(base, vein);
      break;
    }
  }

  applyOutlines(g, 1.042, 0.095);
  return g;
}

/* ===================== 9. CuteChibiHeroRig 프로토타입 패치 (양팔 버그 수정 + 마블 12인 연결) ===================== */
if (CuteChibiHeroRig && CuteChibiHeroRig.prototype && !CuteChibiHeroRig.prototype._marvelPatched) {
  CuteChibiHeroRig.prototype._marvelPatched = true;

  const origApplyEquipped = CuteChibiHeroRig.prototype.applyEquipped;
  const origUpdate = CuteChibiHeroRig.prototype.update;

  CuteChibiHeroRig.prototype.applyEquipped = function (equipped, changedSlot) {
    origApplyEquipped.call(this, equipped, changedSlot);

    const eq = Object.assign({}, equipped || {});
    const un = getUnequipSafe();
    const stripH = !!un.helmet || !eq.helmetId;
    const stripO = !!un.outfit || !eq.outfitId;
    const stripW = !!un.weapon || !eq.weaponId;

    const dataApi = MythRPG.data;
    const hero = (dataApi && dataApi.getHero && dataApi.getHero(eq.heroId)) || { id: 'apollo_kid' };
    const hid = hero.id || 'apollo_kid';

    // [1] 양팔 버그 수정: 전 영웅 공통 어깨 위치 바깥쪽 보정 + 손목 무기 각도 교정
    let armX = 0.365;
    let armScale = 1.0;
    if (MARVEL_GIANT_HEROES[hid]) {
      this.torsoMesh.scale.set(1.13, 1.04, 1.09);
      armX = 0.415;
      armScale = 1.14;
    } else if (EXISTING_BROAD_HEROES[hid]) {
      this.torsoMesh.scale.set(1.09, 1.0, 1.06);
      armX = 0.395;
      armScale = 1.04;
    } else if (MARVEL_SLIM_HEROES[hid] || EXISTING_SLIM_HEROES[hid]) {
      this.torsoMesh.scale.set(0.95, 1.02, 0.96);
      armX = 0.345;
      armScale = 0.96;
    } else {
      this.torsoMesh.scale.set(1.0, 1.0, 1.0);
      armX = 0.365;
      armScale = 1.0;
    }
    this.armL.position.x = -armX;
    this.armR.position.x = armX;
    this.armL.scale.setScalar(armScale);
    this.armR.scale.setScalar(armScale);
    if (this.weaponAnchor) {
      this.weaponAnchor.position.set(0.03, -0.24, 0.07);
      this.weaponAnchor.rotation.set(0.16, 0, -0.60);
    }

    // [2] 마블 영웅 본체 커스텀 (헤어 · 얼굴 개성 · 고유 오라)
    const activeHelmId = stripH ? null : eq.helmetId;
    const isFullMask = !!(activeHelmId && FULL_FACE_MASKS[activeHelmId]);
    const isMvDome = !!(activeHelmId && MV_DOME_HELMETS[activeHelmId]);

    if (hid.startsWith('mv_')) {
      if (this.hairGroup) { disposeSubtree(this.hairGroup); this.headGroup.remove(this.hairGroup); }
      this.hairGroup = buildMarvelHair3D(hero, isMvDome);
      this.headGroup.add(this.hairGroup);

      if (this.faceFeaturesGroup) { disposeSubtree(this.faceFeaturesGroup); this.headGroup.remove(this.faceFeaturesGroup); }
      this.faceFeaturesGroup = buildMarvelFaceFeatures3D(hero);
      this.headGroup.add(this.faceFeaturesGroup);

      if (this.heroAuraGroup) { disposeSubtree(this.heroAuraGroup); this.torsoGroup.remove(this.heroAuraGroup); }
      this.auraAnimators = [];
      this.heroAuraGroup = buildMarvelSignatureAura3D(hero, this.auraAnimators);
      this.torsoGroup.add(this.heroAuraGroup);
    }

    // 풀페이스 마블 마스크 착용 시 어느 영웅이든 헤어/눈썹/수염이 뚫지 않도록 깔끔히 숨김
    if (this.hairGroup) this.hairGroup.visible = !isFullMask;
    if (this.faceFeaturesGroup) this.faceFeaturesGroup.visible = !isFullMask;

    // [3] 마블 의상 3D 적용
    const outfitId = eq.outfitId || '';
    if (!stripO && MV_OUTFIT_STYLES[outfitId]) {
      const st = MV_OUTFIT_STYLES[outfitId];
      this.bodyMat.color.setHex(st.body);
      this.sleeveMat.color.setHex(st.sleeve);
      this.pantsMat.color.setHex(st.pants);
      this.bootMat.color.setHex(st.boot);
      buildMarvelOutfit3D(outfitId, this);
    }

    // [4] 마블 투구/마스크 3D 적용
    if (activeHelmId && activeHelmId.startsWith('helm_mv_')) {
      if (this.helmetGroup) { disposeSubtree(this.helmetGroup); this.headGroup.remove(this.helmetGroup); }
      this.helmetGroup = buildMarvelHelmet3D(activeHelmId);
      this.headGroup.add(this.helmetGroup);
      if (changedSlot === 'helmet' || changedSlot === 'set') {
        this.helmetDropT = 1.0;
        this.helmetGroup.position.y = 0.65;
      } else {
        this.helmetDropT = 0;
      }
    }

    // [5] 마블 무기 3D 적용 (기존 slotEffects.weapon 안전 보존)
    const weaponId = stripW ? null : eq.weaponId;
    if (weaponId && weaponId.startsWith('weapon_mv_')) {
      let savedSlotFx = null;
      if (this.slotEffects && this.slotEffects.weapon && this.weaponGroup && this.slotEffects.weapon.parent === this.weaponGroup) {
        savedSlotFx = this.slotEffects.weapon;
        this.weaponGroup.remove(savedSlotFx);
      }
      if (this.weaponGroup) { disposeSubtree(this.weaponGroup); this.weaponAnchor.remove(this.weaponGroup); }
      this.weaponGroup = buildMarvelWeapon3D(weaponId);
      if (savedSlotFx) this.weaponGroup.add(savedSlotFx);
      this.weaponAnchor.add(this.weaponGroup);
    }
  };

  CuteChibiHeroRig.prototype.update = function (dt) {
    origUpdate.call(this, dt);

    // [버그 수정] 양팔 rotation.z 부호 반전 교정 (몸통 안쪽 파묻힘 → 바깥쪽 자연스러운 치비 팔)
    const lz = this.armL.rotation.z;
    const rz = this.armR.rotation.z;
    const isRaised = Math.abs(lz) > 0.72 || Math.abs(rz) > 0.72;
    const mul = isRaised ? 0.94 : 0.88;
    this.armL.rotation.z = -lz * mul;
    this.armR.rotation.z = -rz * mul;
  };
}

window.dispatchEvent(new Event('marvel3d:ready'));
