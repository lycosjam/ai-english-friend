/* =========================================================
   js/myth-3d.js · 동글동글 2등신 넨도로이드·픽사 스타일 실시간 3D 피규어 & 3D 대리석 무대
   - 13영웅 고유 3D 입체 헤어 + 반짝이는 큰 눈(자동 눈 깜빡임 + 웃음/환호/공격 표정 변화) + 볼터치
   - 12투구 + 12의상(망토·어깨갑옷·축구유니폼·벨트·보석) + 12무기 실시간 교체 (리로드 0%)
   - 2D 배경 그림 대신 진짜 3D 대리석 받침대·떠다니는 3D 구름·신전 기둥·바닥 그림자 통합 씬!
   - createHeroRig()를 외부(3D 월드맵 myth-map3d.js)에서도 공유해 홈·옷장·월드맵·배틀 100% 동일 영웅 구현!
   ========================================================= */
import * as THREE from '../vendor/three.module.js';

const MythRPG = (window.MythRPG = window.MythRPG || {});
const activeViewers = new Set();

const OUTFIT_STYLES = {
  armor_trainee:      { body: 0xF7DC9C, sleeve: 0xF4C86A, trim: 0xB45309, pants: 0x92400E, boot: 0x9A5016, cape: null,     emblem: 0xFACC15, metal: 0.14, rough: 0.56, pauldron: false, soccer: false },
  armor_youth_soccer: { body: 0x38BDF8, sleeve: 0x0EA5E9, trim: 0xFFFFFF, pants: 0xF8FAFC, boot: 0x1E293B, cape: null,     emblem: 0xFACC15, metal: 0.12, rough: 0.44, pauldron: false, soccer: true  },
  armor_bronze:       { body: 0xE08A1E, sleeve: 0xB45309, trim: 0xFEF08A, pants: 0xB91C1C, boot: 0x78350F, cape: 0xDC2626, emblem: 0xFEF08A, metal: 0.52, rough: 0.34, pauldron: true,  soccer: false },
  armor_hermes:       { body: 0xF0FDFA, sleeve: 0x2DD4BF, trim: 0x0EA5E9, pants: 0x0F766E, boot: 0xF59E0B, cape: 0x38BDF8, emblem: 0xFACC15, metal: 0.28, rough: 0.38, pauldron: false, soccer: false },
  armor_fire_soccer:  { body: 0xEF4444, sleeve: 0xDC2626, trim: 0xFACC15, pants: 0x1E293B, boot: 0xB91C1C, cape: null,     emblem: 0xFEF08A, metal: 0.18, rough: 0.42, pauldron: false, soccer: true  },
  armor_artemis:      { body: 0x14B8A6, sleeve: 0x0F766E, trim: 0xE2E8F0, pants: 0x1E1B4B, boot: 0x312E81, cape: 0x0D9488, emblem: 0xFEF08A, metal: 0.24, rough: 0.45, pauldron: false, soccer: false },
  armor_hephaestus:   { body: 0x475569, sleeve: 0x334155, trim: 0xF97316, pants: 0x1E293B, boot: 0x7C2D12, cape: null,     emblem: 0xFACC15, metal: 0.62, rough: 0.34, pauldron: true,  soccer: false },
  armor_eros:         { body: 0xFFF1F2, sleeve: 0xFBCFE8, trim: 0xFACC15, pants: 0xF472B6, boot: 0xEC4899, cape: 0xF9A8D4, emblem: 0xFB7185, metal: 0.22, rough: 0.34, pauldron: false, soccer: false },
  armor_poseidon:     { body: 0x06B6D4, sleeve: 0x0284C7, trim: 0xFACC15, pants: 0x0369A1, boot: 0xF59E0B, cape: 0x0284C7, emblem: 0x67E8F9, metal: 0.48, rough: 0.28, pauldron: true,  soccer: false },
  armor_athena:       { body: 0xFFFFFF, sleeve: 0xE0F2FE, trim: 0xFACC15, pants: 0x2563EB, boot: 0xD97706, cape: 0x2563EB, emblem: 0x38BDF8, metal: 0.45, rough: 0.28, pauldron: true,  soccer: false },
  armor_heracles:     { body: 0xFACC15, sleeve: 0xEAB308, trim: 0x92400E, pants: 0x78350F, boot: 0xB45309, cape: 0xD97706, emblem: 0xFEF08A, metal: 0.56, rough: 0.30, pauldron: true,  soccer: false },
  armor_ares:         { body: 0x991B1B, sleeve: 0x450A0A, trim: 0xF59E0B, pants: 0x1E293B, boot: 0x7F1D1D, cape: 0xDC2626, emblem: 0xF97316, metal: 0.64, rough: 0.30, pauldron: true,  soccer: false },
  armor_champ_soccer: { body: 0x1E3A8A, sleeve: 0x1D4ED8, trim: 0xFACC15, pants: 0x0F172A, boot: 0xF59E0B, cape: 0xFACC15, emblem: 0xFEF08A, metal: 0.38, rough: 0.32, pauldron: false, soccer: true  },
  armor_zeus:         { body: 0xFFFBEB, sleeve: 0xFEF3C7, trim: 0xFACC15, pants: 0x1D4ED8, boot: 0xF59E0B, cape: 0x2563EB, emblem: 0x38BDF8, metal: 0.54, rough: 0.25, pauldron: true,  soccer: false },
  armor_hades:        { body: 0x1E1B4B, sleeve: 0x312E81, trim: 0xA855F7, pants: 0x0F172A, boot: 0x4C1D95, cape: 0x4C1D95, emblem: 0x38BDF8, metal: 0.58, rough: 0.26, pauldron: true,  soccer: false },
  armor_lubu:         { body: 0xDC2626, sleeve: 0x991B1B, trim: 0xFACC15, pants: 0x1E293B, boot: 0x7F1D1D, cape: 0xB91C1C, emblem: 0xF59E0B, metal: 0.65, rough: 0.28, pauldron: true,  soccer: false },
  armor_guanyu:       { body: 0x047857, sleeve: 0x065F46, trim: 0xFACC15, pants: 0x1E293B, boot: 0x064E3B, cape: 0x059669, emblem: 0x34D399, metal: 0.56, rough: 0.28, pauldron: true,  soccer: false },
  armor_liubei:       { body: 0xB91C1C, sleeve: 0x991B1B, trim: 0xFACC15, pants: 0x78350F, boot: 0x92400E, cape: 0xFACC15, emblem: 0xFEF08A, metal: 0.48, rough: 0.30, pauldron: true,  soccer: false },
  armor_zhangfei:     { body: 0x1E293B, sleeve: 0x0F172A, trim: 0xF59E0B, pants: 0x1E293B, boot: 0x451A03, cape: 0x7F1D1D, emblem: 0xF97316, metal: 0.68, rough: 0.30, pauldron: true,  soccer: false },
  armor_zhaoyun:      { body: 0xF8FAFC, sleeve: 0xE2E8F0, trim: 0x38BDF8, pants: 0x0284C7, boot: 0xCBD5E1, cape: 0x0EA5E9, emblem: 0x38BDF8, metal: 0.62, rough: 0.24, pauldron: true,  soccer: false },
  armor_huangzhong:   { body: 0xD97706, sleeve: 0x92400E, trim: 0xFACC15, pants: 0x78350F, boot: 0x451A03, cape: 0xB45309, emblem: 0xF59E0B, metal: 0.34, rough: 0.46, pauldron: false, soccer: false },
  armor_zhugeliang:   { body: 0xFFFFFF, sleeve: 0xE0F2FE, trim: 0x0284C7, pants: 0x1E293B, boot: 0x0F172A, cape: 0x38BDF8, emblem: 0xFACC15, metal: 0.16, rough: 0.42, pauldron: false, soccer: false },
  armor_caocao:       { body: 0x1E1B4B, sleeve: 0x312E81, trim: 0xFACC15, pants: 0x0F172A, boot: 0x312E81, cape: 0x6D28D9, emblem: 0xA855F7, metal: 0.62, rough: 0.26, pauldron: true,  soccer: false },
  armor_xiahoudun:    { body: 0x334155, sleeve: 0x1E293B, trim: 0xDC2626, pants: 0x0F172A, boot: 0x1E293B, cape: 0x991B1B, emblem: 0xEF4444, metal: 0.72, rough: 0.28, pauldron: true,  soccer: false },
  armor_machao:       { body: 0x0284C7, sleeve: 0xE2E8F0, trim: 0xFACC15, pants: 0x1E3A8A, boot: 0xCBD5E1, cape: 0xE2E8F0, emblem: 0x38BDF8, metal: 0.64, rough: 0.24, pauldron: true,  soccer: false },
  armor_xuzhu:        { body: 0xB45309, sleeve: 0xF2C195, trim: 0x78350F, pants: 0x451A03, boot: 0x78350F, cape: null,     emblem: 0xFACC15, metal: 0.32, rough: 0.54, pauldron: false, soccer: false },
  armor_zhouyu:       { body: 0xDC2626, sleeve: 0xB91C1C, trim: 0xFACC15, pants: 0xFFFBEB, boot: 0x991B1B, cape: 0xF97316, emblem: 0xFEF08A, metal: 0.42, rough: 0.30, pauldron: true,  soccer: false }
};

function mat(color, opts = {}) {
  const isMetal = (opts.metal ?? 0.08) >= 0.45;
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.rough ?? (isMetal ? 0.26 : 0.60),
    metalness: opts.metal ?? 0.06,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    transparent: !!opts.transparent,
    opacity: opts.opacity ?? 1,
    side: opts.doubleSide ? THREE.DoubleSide : THREE.FrontSide
  });
}

function colorNum(hexStr, fallback) {
  if (typeof hexStr === 'number') return hexStr;
  if (typeof hexStr === 'string' && hexStr.startsWith('#')) {
    return parseInt(hexStr.slice(1), 16);
  }
  return fallback;
}

/* --------------------- 19종 그리스 신·영웅 고유 3D 입체 헤어 빌더 --------------------- */
function buildHair3D(hero, hasDomeHelmet) {
  const g = new THREE.Group();
  g.name = 'CuteHair3D';

  const hColor = colorNum(hero && hero.hair, 0xA85B2A);
  const hShade = colorNum(hero && hero.hairShade, 0x7C3F19);
  const hairM = mat(hColor, { rough: 0.56, metal: 0.04 });
  const shadeM = mat(hShade, { rough: 0.60, metal: 0.04 });
  const goldM = mat(0xFACC15, { metal: 0.68, rough: 0.22, emissive: 0xF59E0B, emissiveIntensity: 0.16 });
  const silverM = mat(0xE2E8F0, { metal: 0.72, rough: 0.20, emissive: 0x94A3B8, emissiveIntensity: 0.12 });
  const cyanGlow = mat(0x38BDF8, { metal: 0.2, rough: 0.16, emissive: 0x38BDF8, emissiveIntensity: 0.62 });
  const pinkGlow = mat(0xFB7185, { metal: 0.12, rough: 0.22, emissive: 0xEC4899, emissiveIntensity: 0.45 });
  const violetGlow = mat(0xA855F7, { metal: 0.22, rough: 0.16, emissive: 0x7C3AED, emissiveIntensity: 0.65 });

  // 1) 볼륨감 있는 넨도로이드 정수리 헤어 캡
  const topCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.60, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.36),
    hairM
  );
  topCap.scale.set(1.10, 1.02, 1.06);
  topCap.position.set(0, 0.52, -0.02);
  g.add(topCap);

  // 2) 풍성한 뒤통수 헤어 캡
  const backCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.582, 28, 22, Math.PI * 0.90, Math.PI * 1.20, Math.PI * 0.16, Math.PI * 0.54),
    hairM
  );
  backCap.scale.set(1.09, 0.98, 1.06);
  backCap.position.set(0, 0.50, -0.02);
  g.add(backCap);

  const style = (hero && hero.hairStyle) || 'sunny';

  // 3) 굵직하게 조각된 피규어 웨이브 앞머리
  let bangSpecs = [
    { x: -0.34, y: 0.78, z: 0.39, r: 0.088, len: 0.16, rz: 0.36 },
    { x: -0.17, y: 0.83, z: 0.46, r: 0.095, len: 0.15, rz: 0.16 },
    { x:  0.00, y: 0.84, z: 0.48, r: 0.102, len: 0.16, rz: 0.00 },
    { x:  0.17, y: 0.83, z: 0.46, r: 0.095, len: 0.15, rz: -0.16 },
    { x:  0.34, y: 0.78, z: 0.39, r: 0.088, len: 0.16, rz: -0.36 }
  ];
  if (style === 'sleek' || style === 'royal_bun') {
    bangSpecs = [
      { x: -0.31, y: 0.78, z: 0.41, r: 0.096, len: 0.19, rz: 0.46 },
      { x: -0.10, y: 0.83, z: 0.47, r: 0.105, len: 0.21, rz: 0.32 },
      { x:  0.15, y: 0.84, z: 0.47, r: 0.098, len: 0.19, rz: 0.18 },
      { x:  0.34, y: 0.79, z: 0.39, r: 0.085, len: 0.15, rz: -0.28 }
    ];
  } else if (style === 'warrior' || style === 'spiky' || style === 'crimson_wild' || style === 'underworld') {
    bangSpecs = [
      { x: -0.34, y: 0.78, z: 0.40, r: 0.086, len: 0.18, rz: 0.48 },
      { x: -0.15, y: 0.83, z: 0.47, r: 0.092, len: 0.19, rz: 0.20 },
      { x:  0.00, y: 0.82, z: 0.49, r: 0.096, len: 0.21, rz: 0.00 },
      { x:  0.15, y: 0.83, z: 0.47, r: 0.092, len: 0.19, rz: -0.20 },
      { x:  0.34, y: 0.78, z: 0.40, r: 0.086, len: 0.18, rz: -0.48 }
    ];
  }
  bangSpecs.forEach((b) => {
    const lock = new THREE.Mesh(new THREE.CapsuleGeometry(b.r, b.len, 10, 14), hairM);
    lock.scale.set(1.12, 1.0, 0.78);
    lock.position.set(b.x, b.y, b.z);
    lock.rotation.set(0.24, 0, b.rz);
    g.add(lock);
  });

  // 4) 도톰한 양옆 구레나룻 사이드락
  [-1, 1].forEach((s) => {
    const side = new THREE.Mesh(new THREE.CapsuleGeometry(0.086, 0.20, 10, 14), shadeM);
    side.position.set(s * 0.505, 0.49, 0.15);
    side.rotation.z = -s * 0.08;
    g.add(side);
  });

  // 5) 19종 영웅 전용 헤어 실루엣 (투구를 써도 옆·뒤에서 개성 유지!)
  switch (style) {
    case 'sunny': {
      if (!hasDomeHelmet) {
        const ahoge = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.042, 8, 16, Math.PI * 1.15), hairM);
        ahoge.position.set(0.04, 1.09, 0.06);
        ahoge.rotation.z = -0.35;
        g.add(ahoge);
      }
      break;
    }
    case 'windy': {
      for (let i = 0; i < 3; i++) {
        const wCurl = new THREE.Mesh(new THREE.ConeGeometry(0.12 - i * 0.015, 0.32, 10), i === 1 ? shadeM : hairM);
        wCurl.position.set(0.56 + i * 0.06, 0.66 - i * 0.16, -0.04 - i * 0.06);
        wCurl.rotation.z = -1.15 - i * 0.12;
        g.add(wCurl);
      }
      if (!hasDomeHelmet) {
        const sweep = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.30, 10), hairM);
        sweep.position.set(0.18, 1.08, 0.05);
        sweep.rotation.z = -0.68;
        g.add(sweep);
      }
      break;
    }
    case 'knight': {
      [-1, 1].forEach((s) => {
        const tuft = new THREE.Mesh(new THREE.CapsuleGeometry(0.10, 0.24, 8, 12), hairM);
        tuft.position.set(s * 0.52, 0.38, -0.02);
        tuft.rotation.z = s * 0.18;
        g.add(tuft);
      });
      const knot = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.032, 8, 16), mat(0xEF4444, { rough: 0.4 }));
      knot.position.set(0, 0.24, -0.54);
      g.add(knot);
      break;
    }
    case 'forge': {
      [-0.36, -0.14, 0.14, 0.36].forEach((x, idx) => {
        const sh = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.30, 8), idx % 2 ? shadeM : hairM);
        sh.position.set(x, 0.22, -0.45);
        sh.rotation.x = -0.35;
        sh.rotation.z = -x * 0.5;
        g.add(sh);
      });
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.555, 0.044, 8, 26), mat(0xF97316, { rough: 0.45 }));
      band.rotation.x = Math.PI / 2;
      band.position.y = 0.79;
      g.add(band);
      break;
    }
    case 'wave': {
      [-1, 1].forEach((s) => {
        const w1 = new THREE.Mesh(new THREE.SphereGeometry(0.165, 14, 12), hairM);
        w1.position.set(s * 0.54, 0.34, 0.02);
        const w2 = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12), shadeM);
        w2.position.set(s * 0.56, 0.16, -0.06);
        g.add(w1, w2);
      });
      [-0.32, 0, 0.32].forEach((x) => {
        const curl = new THREE.Mesh(new THREE.SphereGeometry(0.20, 12, 12), shadeM);
        curl.position.set(x, 0.14, -0.46);
        g.add(curl);
      });
      break;
    }
    case 'long_wise': {
      [-1, 1].forEach((s) => {
        const lock = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.46, 10, 14), hairM);
        lock.position.set(s * 0.50, 0.22, 0.04);
        lock.rotation.z = s * 0.06;
        g.add(lock);
      });
      const backLong = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 0.32, 10, 14), shadeM);
      backLong.scale.set(1.24, 1.0, 0.54);
      backLong.position.set(0, 0.14, -0.45);
      const clip = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), goldM);
      clip.position.set(0.35, 0.74, 0.45);
      g.add(backLong, clip);
      break;
    }
    case 'spiky': {
      [-1, 1].forEach((s) => {
        [0.62, 0.40, 0.18].forEach((yy, idx) => {
          const mane = new THREE.Mesh(new THREE.ConeGeometry(0.155, 0.36, 9), idx % 2 ? shadeM : hairM);
          mane.position.set(s * (0.56 + idx * 0.02), yy, -0.05);
          mane.rotation.z = -s * (1.15 + idx * 0.18);
          g.add(mane);
        });
      });
      if (!hasDomeHelmet) {
        [-0.28, 0, 0.28].forEach((x, idx) => {
          const sp = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.30, 10), hairM);
          sp.position.set(x, 1.08 + (idx === 1 ? 0.05 : 0), 0.08);
          sp.rotation.z = -x * 0.85;
          g.add(sp);
        });
      }
      break;
    }
    case 'radiant': {
      [-1, 1].forEach((s) => {
        const ray1 = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.34, 10), hairM);
        ray1.position.set(s * 0.57, 0.62, 0.04);
        ray1.rotation.z = -s * 1.05;
        const ray2 = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 10), shadeM);
        ray2.position.set(s * 0.56, 0.36, 0.0);
        ray2.rotation.z = -s * 1.25;
        g.add(ray1, ray2);
      });
      if (!hasDomeHelmet) {
        [-0.22, 0, 0.22].forEach((x, idx) => {
          const topR = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 10), hairM);
          topR.position.set(x, 1.08 + (idx === 1 ? 0.05 : 0), 0.10);
          topR.rotation.z = -x * 0.9;
          g.add(topR);
        });
      }
      break;
    }
    case 'ponytail': {
      const tie = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 12), silverM);
      tie.position.set(-0.56, 0.66, -0.10);
      const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.155, 0.50, 10, 14), hairM);
      tail.position.set(-0.72, 0.38, -0.14);
      tail.rotation.z = -0.34;
      const tailTip = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.26, 10), shadeM);
      tailTip.position.set(-0.82, 0.08, -0.14);
      tailTip.rotation.z = Math.PI - 0.34;
      g.add(tie, tail, tailTip);
      break;
    }
    case 'warrior': {
      [-1, 1].forEach((s) => {
        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.135, 0.36, 9), hairM);
        sp.position.set(s * 0.55, 0.64, -0.02);
        sp.rotation.z = -s * 0.95;
        g.add(sp);
      });
      if (!hasDomeHelmet) {
        [-0.26, 0, 0.26].forEach((x, idx) => {
          const flame = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.36 + (idx === 1 ? 0.08 : 0), 9), idx === 1 ? mat(0xF97316, { emissive: 0xEA580C, emissiveIntensity: 0.18 }) : hairM);
          flame.position.set(x, 1.12, 0.06);
          flame.rotation.z = -x * 0.7;
          g.add(flame);
        });
      }
      break;
    }
    case 'sleek': {
      const longSide = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.30, 8, 12), hairM);
      longSide.position.set(-0.46, 0.36, 0.24);
      longSide.rotation.z = 0.16;
      g.add(longSide);
      break;
    }
    case 'explorer': {
      const bandM = mat(0x0D9488, { rough: 0.42 });
      const bandana = new THREE.Mesh(new THREE.TorusGeometry(0.555, 0.056, 10, 28), bandM);
      bandana.rotation.x = Math.PI / 2;
      bandana.position.y = 0.80;
      const knot = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), bandM);
      knot.position.set(0.57, 0.76, -0.05);
      const tail1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.28, 6, 10), bandM);
      tail1.position.set(0.68, 0.58, -0.08);
      tail1.rotation.z = 0.48;
      const tail2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.22, 6, 10), mat(0x2DD4BF, { rough: 0.4 }));
      tail2.position.set(0.73, 0.68, -0.10);
      tail2.rotation.z = 0.85;
      g.add(bandana, knot, tail1, tail2);
      break;
    }
    case 'zeus_crown': {
      [-1, 1].forEach((s) => {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), hairM);
        puff.position.set(s * 0.54, 0.58, -0.04);
        const bolt = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.24, 4), cyanGlow);
        bolt.position.set(s * 0.62, 0.54, 0.10);
        bolt.rotation.z = -s * 0.65;
        g.add(puff, bolt);
      });
      if (!hasDomeHelmet) {
        [-0.26, 0, 0.26].forEach((x, idx) => {
          const sp = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 12), hairM);
          sp.position.set(x, 1.04 + (idx === 1 ? 0.05 : 0), 0.04);
          g.add(sp);
        });
      }
      break;
    }
    case 'underworld': {
      // 하데스: 위로 치솟는 푸른-보라 명계 불꽃 헤어!
      [-1, 1].forEach((s) => {
        const wing1 = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 8), hairM);
        wing1.position.set(s * 0.54, 0.72, -0.04);
        wing1.rotation.z = -s * 0.82;
        const tipGlow = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.26, 6), cyanGlow);
        tipGlow.position.set(s * 0.66, 0.86, -0.02);
        tipGlow.rotation.z = -s * 0.62;
        g.add(wing1, tipGlow);
      });
      if (!hasDomeHelmet) {
        [-0.24, 0, 0.24].forEach((x, idx) => {
          const fl = new THREE.Mesh(new THREE.ConeGeometry(0.145, 0.44 + (idx === 1 ? 0.1 : 0), 8), idx === 1 ? cyanGlow : violetGlow);
          fl.position.set(x, 1.16, 0.02);
          fl.rotation.z = -x * 0.65;
          g.add(fl);
        });
      }
      break;
    }
    case 'rose_wave': {
      // 아프로디테: 풍성한 장미빛 웨이브 장발 + 반짝이는 하트 머리핀!
      [-1, 1].forEach((s) => {
        const w1 = new THREE.Mesh(new THREE.SphereGeometry(0.175, 14, 12), hairM);
        w1.position.set(s * 0.54, 0.36, 0.04);
        const w2 = new THREE.Mesh(new THREE.SphereGeometry(0.165, 14, 12), shadeM);
        w2.position.set(s * 0.56, 0.15, -0.02);
        const w3 = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), hairM);
        w3.position.set(s * 0.52, -0.02, -0.06);
        g.add(w1, w2, w3);
      });
      const backWave = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.38, 10, 14), shadeM);
      backWave.scale.set(1.22, 1.0, 0.56);
      backWave.position.set(0, 0.14, -0.45);
      // 하트 헤어핀
      const hL = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), pinkGlow);
      hL.position.set(0.30, 0.76, 0.46);
      const hR = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), pinkGlow);
      hR.position.set(0.37, 0.78, 0.44);
      g.add(backWave, hL, hR);
      break;
    }
    case 'crimson_wild': {
      // 아레스: 날카롭게 뻗친 진홍빛 전쟁 스파이크 헤어!
      [-1, 1].forEach((s) => {
        [0.70, 0.46, 0.24].forEach((yy, idx) => {
          const sp = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.40, 7), idx === 0 ? mat(0xEF4444, { emissive: 0xDC2626, emissiveIntensity: 0.22 }) : shadeM);
          sp.position.set(s * 0.58, yy, -0.04);
          sp.rotation.z = -s * (0.95 + idx * 0.24);
          g.add(sp);
        });
      });
      if (!hasDomeHelmet) {
        [-0.28, 0, 0.28].forEach((x, idx) => {
          const topSp = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42 + (idx === 1 ? 0.08 : 0), 7), hairM);
          topSp.position.set(x, 1.15, 0.06);
          topSp.rotation.z = -x * 0.85;
          g.add(topSp);
        });
      }
      break;
    }
    case 'royal_bun': {
      // 헤라: 우아한 로열 퍼플 올림머리 번 + 황금 머리링 + 긴 옆머리!
      [-1, 1].forEach((s) => {
        const sideLock = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.42, 8, 12), hairM);
        sideLock.position.set(s * 0.51, 0.24, 0.05);
        sideLock.rotation.z = s * 0.08;
        g.add(sideLock);
      });
      if (!hasDomeHelmet) {
        const bun = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 14), hairM);
        bun.position.set(0, 1.15, -0.06);
        const bunRing = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.036, 8, 22), goldM);
        bunRing.rotation.x = Math.PI / 2;
        bunRing.position.set(0, 1.03, -0.05);
        g.add(bun, bunRing);
      }
      break;
    }
    case 'victory_bob': {
      // 니케: 발랄한 에메랄드 스포티 단발 보브 + 황금 월계 헤어밴드!
      [-1, 1].forEach((s) => {
        const bob = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), hairM);
        bob.scale.set(0.95, 1.35, 1.05);
        bob.position.set(s * 0.52, 0.36, 0.0);
        g.add(bob);
      });
      const vBand = new THREE.Mesh(new THREE.TorusGeometry(0.558, 0.044, 8, 28), goldM);
      vBand.rotation.x = Math.PI / 2;
      vBand.position.y = 0.82;
      g.add(vBand);
      break;
    }
    case 'cupid_curl': {
      // 에로스: 통통한 허니골드 곱슬곱슬 큐피드 컬!
      [-1, 1].forEach((s) => {
        const c1 = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), hairM);
        c1.position.set(s * 0.53, 0.58, 0.02);
        const c2 = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 12), shadeM);
        c2.position.set(s * 0.52, 0.36, -0.04);
        g.add(c1, c2);
      });
      if (!hasDomeHelmet) {
        const curlTop = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.046, 8, 16, Math.PI * 1.4), hairM);
        curlTop.position.set(0.02, 1.11, 0.08);
        curlTop.rotation.z = -0.25;
        g.add(curlTop);
      }
      break;
    }
    case 'tk_lubu_topknot': {
      // 1. 여포: 진홍 하이 상투 + 금테 + 날카로운 M자 앞머리
      [-1, 1].forEach((s) => {
        const sideSp = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.34, 8), hairM);
        sideSp.position.set(s * 0.54, 0.66, 0.02);
        sideSp.rotation.z = -s * 0.85;
        g.add(sideSp);
      });
      if (!hasDomeHelmet) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.036, 8, 18), goldM);
        ring.rotation.x = Math.PI / 2;
        ring.position.set(0, 1.05, -0.02);
        const knot = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.38, 10), hairM);
        knot.position.set(0, 1.24, -0.02);
        g.add(ring, knot);
      }
      break;
    }
    case 'tk_guanyu_flow': {
      // 2. 관우: 무신 상투 + 귀 옆으로 흐르는 긴 구레나룻 장발
      [-1, 1].forEach((s) => {
        const lock = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.48, 8, 12), hairM);
        lock.position.set(s * 0.51, 0.22, 0.06);
        lock.rotation.z = s * 0.06;
        g.add(lock);
      });
      const backLong = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 0.32, 8, 12), shadeM);
      backLong.scale.set(1.2, 1.0, 0.52);
      backLong.position.set(0, 0.14, -0.45);
      g.add(backLong);
      if (!hasDomeHelmet) {
        const bun = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.22, 14), hairM);
        bun.position.set(0, 1.12, -0.04);
        g.add(bun);
      }
      break;
    }
    case 'tk_liubei_noble': {
      // 3. 유비: 단정한 황제 이중 상투 + 귀족 애교머리
      [-1, 1].forEach((s) => {
        const curl = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.22, 8, 10), hairM);
        curl.position.set(s * 0.49, 0.44, 0.18);
        curl.rotation.z = s * 0.12;
        g.add(curl);
      });
      if (!hasDomeHelmet) {
        const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), hairM);
        b1.position.set(0, 1.08, -0.04);
        const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), shadeM);
        b2.position.set(0, 1.24, -0.04);
        const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.46, 8), goldM);
        pin.rotation.z = Math.PI / 2;
        pin.position.set(0, 1.10, -0.04);
        g.add(b1, b2, pin);
      }
      break;
    }
    case 'tk_zhangfei_lion': {
      // 4. 장비: 사자 갈기처럼 사방으로 폭발하듯 뻗친 굵은 폭탄 스파이크 헤어
      [-1, 1].forEach((s) => {
        [0.68, 0.44, 0.22].forEach((yy, idx) => {
          const sp = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.42, 8), idx % 2 ? shadeM : hairM);
          sp.position.set(s * 0.58, yy, -0.04);
          sp.rotation.z = -s * (0.95 + idx * 0.22);
          g.add(sp);
        });
      });
      if (!hasDomeHelmet) {
        [-0.26, 0, 0.26].forEach((x, idx) => {
          const topSp = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.36 + (idx === 1 ? 0.06 : 0), 8), hairM);
          topSp.position.set(x, 1.12, 0.04);
          topSp.rotation.z = -x * 0.8;
          g.add(topSp);
        });
      }
      break;
    }
    case 'tk_zhaoyun_tail': {
      // 5. 조운: 은백색 하이 포니테일 + 한쪽 눈을 스치는 비대칭 앞머리
      const sweep = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 10), hairM);
      sweep.position.set(-0.24, 0.72, 0.46);
      sweep.rotation.z = 0.48;
      const tie = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), cyanGlow);
      tie.position.set(0, 0.82, -0.54);
      const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.56, 10, 14), hairM);
      tail.position.set(0, 0.48, -0.68);
      tail.rotation.x = -0.35;
      g.add(sweep, tie, tail);
      break;
    }
    case 'tk_huangzhong_elder': {
      // 6. 황충: 풍성한 백발 노장 상투 + 양옆으로 뻗은 흰 구름 옆머리
      [-1, 1].forEach((s) => {
        const cloud1 = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 12), hairM);
        cloud1.position.set(s * 0.55, 0.56, 0.0);
        const cloud2 = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), shadeM);
        cloud2.position.set(s * 0.54, 0.34, -0.04);
        g.add(cloud1, cloud2);
      });
      if (!hasDomeHelmet) {
        const bun = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), hairM);
        bun.position.set(0, 1.14, -0.05);
        g.add(bun);
      }
      break;
    }
    case 'tk_zhugeliang_sage': {
      // 7. 제갈량: 5:5 가르마 단정한 책사 장발 + 뒤로 묶은 머리
      [-1, 1].forEach((s) => {
        const drape = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.44, 8, 12), hairM);
        drape.position.set(s * 0.49, 0.26, 0.08);
        drape.rotation.z = s * 0.05;
        g.add(drape);
      });
      const backHair = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 0.34, 8, 12), shadeM);
      backHair.scale.set(1.2, 1.0, 0.5);
      backHair.position.set(0, 0.16, -0.45);
      g.add(backHair);
      break;
    }
    case 'tk_caocao_slick': {
      // 8. 조조: 뒤로 깔끔하게 넘긴 올백 패왕 헤어 + 샤프 사이드번
      [-1, 1].forEach((s) => {
        const sb = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.28, 6), shadeM);
        sb.rotation.x = Math.PI;
        sb.position.set(s * 0.49, 0.44, 0.16);
        g.add(sb);
      });
      if (!hasDomeHelmet) {
        for (let i = -2; i <= 2; i++) {
          const ridge = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.34, 8, 10), i % 2 ? shadeM : hairM);
          ridge.rotation.x = Math.PI * 0.42;
          ridge.position.set(i * 0.13, 1.03, -0.05);
          g.add(ridge);
        }
      }
      break;
    }
    case 'tk_xiahoudun_wild': {
      // 9. 하후돈: 왼쪽 눈(안대 쪽)을 반쯤 덮는 비대칭 야성 스파이크
      const eyeBang = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.38, 8), hairM);
      eyeBang.position.set(-0.22, 0.68, 0.46);
      eyeBang.rotation.z = 2.75;
      [-1, 1].forEach((s) => {
        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.38, 7), shadeM);
        sp.position.set(s * 0.56, 0.66, -0.02);
        sp.rotation.z = -s * 0.92;
        g.add(sp);
      });
      if (!hasDomeHelmet) {
        const crest = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.42, 8), hairM);
        crest.position.set(0.08, 1.15, 0.04);
        crest.rotation.z = -0.25;
        g.add(crest);
      }
      break;
    }
    case 'tk_machao_mane': {
      // 10. 마초: 서량 사자처럼 풍성하게 웨이브진 황금빛 갈기 장발
      [-1, 1].forEach((s) => {
        const m1 = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), hairM);
        m1.position.set(s * 0.54, 0.46, 0.02);
        const m2 = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 12), shadeM);
        m2.position.set(s * 0.56, 0.22, -0.04);
        g.add(m1, m2);
      });
      const maneBack = new THREE.Mesh(new THREE.SphereGeometry(0.46, 16, 14), shadeM);
      maneBack.scale.set(1.18, 1.25, 0.65);
      maneBack.position.set(0, 0.24, -0.42);
      g.add(maneBack);
      break;
    }
    case 'tk_xuzhu_mohawk': {
      // 11. 허저: 굵직한 3단 모히칸 돌기 헤어 + 짧은 옆머리
      if (!hasDomeHelmet) {
        [-0.22, 0.02, 0.26].forEach((zz, idx) => {
          const mohawk = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.36, 8), idx === 1 ? hairM : shadeM);
          mohawk.position.set(0, 1.12 - Math.abs(idx - 1) * 0.04, zz);
          mohawk.rotation.x = zz * 0.65;
          g.add(mohawk);
        });
      }
      break;
    }
    case 'tk_zhouyu_ribbon': {
      // 12. 주유: 길게 늘어뜨린 붉은 비단 리본 반묶음 장발
      const silkM = mat(0xEF4444, { rough: 0.35, emissive: 0xDC2626, emissiveIntensity: 0.18 });
      [-1, 1].forEach((s) => {
        const lock = new THREE.Mesh(new THREE.CapsuleGeometry(0.10, 0.44, 8, 12), hairM);
        lock.position.set(s * 0.50, 0.24, 0.04);
        const rib = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.46, 6, 10), silkM);
        rib.position.set(s * 0.58, 0.32, -0.16);
        rib.rotation.z = -s * 0.28;
        g.add(lock, rib);
      });
      const backSilk = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 0.36, 8, 12), shadeM);
      backSilk.scale.set(1.18, 1.0, 0.52);
      backSilk.position.set(0, 0.14, -0.45);
      g.add(backSilk);
      break;
    }
    case 'gr_icarus_feather': {
      const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.28, 6, 10), mat(0xFFFFFF));
      f.position.set(0.54, 0.84, 0.04); f.rotation.z = -0.55; g.add(f); break;
    }
    case 'gr_daedalus_craft': {
      [-0.20, 0.20].forEach((x) => {
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.032, 8, 16), goldM);
        rim.position.set(x, 0.88, 0.48); g.add(rim);
      }); break;
    }
    case 'gr_orpheus_bard':
    case 'gr_aeneas_destiny': {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.555, 0.04, 8, 24), style === 'gr_orpheus_bard' ? mat(0x22C55E) : goldM);
      band.rotation.x = Math.PI / 2; band.position.y = 0.80; g.add(band); break;
    }
    case 'gr_paris_prince': {
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.32, 8), hairM);
      tuft.position.set(0.24, 0.78, 0.44); tuft.rotation.z = -0.5; g.add(tuft); break;
    }
    case 'gr_andromeda_star':
    case 'gr_cassandra_seer':
    case 'gr_penelope_queen': {
      [-1, 1].forEach((s) => {
        const lock = new THREE.Mesh(new THREE.CapsuleGeometry(0.10, 0.42, 8, 10), hairM);
        lock.position.set(s * 0.50, 0.24, 0.04); g.add(lock);
      });
      const pin = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), style === 'gr_cassandra_seer' ? violetGlow : goldM);
      pin.position.set(style === 'gr_cassandra_seer' ? 0 : 0.34, 0.76, 0.46); g.add(pin); break;
    }
    case 'gr_ariadne_braid':
    case 'gr_hippolyta_amazon': {
      [-1, 1].forEach((s) => {
        const br = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.44, 8, 10), hairM);
        br.position.set(s * 0.52, 0.22, 0.08); br.rotation.z = s * 0.14; g.add(br);
      }); break;
    }
    case 'gr_midas_king': {
      if (!hasDomeHelmet) {
        const cr = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.40, 0.18, 16), goldM);
        cr.position.y = 1.04; g.add(cr);
      } break;
    }
    case 'gr_patroclus_squire':
    case 'gr_hector_guardian': {
      const bd = new THREE.Mesh(new THREE.TorusGeometry(0.555, 0.044, 8, 24), style === 'gr_hector_guardian' ? mat(0xDC2626) : cyanGlow);
      bd.rotation.x = Math.PI / 2; bd.position.y = 0.80; g.add(bd); break;
    }
    case 'gr_diomedes_crest':
    case 'gr_phaethon_flare':
    case 'gr_ajax_titan': {
      if (!hasDomeHelmet) {
        [-0.24, 0, 0.24].forEach((x, i) => {
          const sp = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.36 + (i === 1 ? 0.06 : 0), 7), hairM);
          sp.position.set(x, 1.12, 0.04); sp.rotation.z = -x * 0.8; g.add(sp);
        });
      } break;
    }
    case 'gr_narcissus_bloom': {
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), mat(0xFFFFFF));
      fl.position.set(0.54, 0.72, 0.14); g.add(fl); break;
    }
    case 'gr_atalanta_runner': {
      const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.48, 8, 12), hairM);
      tail.position.set(0, 0.52, -0.66); tail.rotation.x = -0.35; g.add(tail); break;
    }
    case 'gr_jason_captain':
    case 'gr_bellerophon_sky': {
      [-1, 1].forEach((s) => {
        const w = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.34, 8), hairM);
        w.position.set(s * 0.56, 0.64, -0.02); w.rotation.z = -s * 1.05; g.add(w);
      }); break;
    }
    case 'tk2_guanping_knot':
    case 'tk2_lidian_neat':
    case 'tk2_jiangwei_sage': {
      if (!hasDomeHelmet) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.03, 8, 16), style === 'tk2_jiangwei_sage' ? cyanGlow : goldM);
        ring.rotation.x = Math.PI / 2; ring.position.set(0, 1.04, -0.02);
        const bun = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 12), hairM);
        bun.position.set(0, 1.15, -0.02);
        g.add(ring, bun);
      }
      break;
    }
    case 'tk2_zhoucang_wild':
    case 'tk2_huaxiong_mane':
    case 'tk2_weiyan_wolf': {
      [-1, 1].forEach((s) => {
        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.38, 7), hairM);
        sp.position.set(s * 0.56, 0.62, -0.02); sp.rotation.z = -s * 0.95; g.add(sp);
      });
      if (!hasDomeHelmet) {
        [-0.22, 0, 0.22].forEach((x, i) => {
          const tSp = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.36 + (i === 1 ? 0.06 : 0), 7), shadeM);
          tSp.position.set(x, 1.12, 0.04); tSp.rotation.z = -x * 0.8; g.add(tSp);
        });
      }
      break;
    }
    case 'tk2_liaohua_band':
    case 'tk2_xusheng_guard':
    case 'tk2_ganning_bell': {
      const bd = new THREE.Mesh(new THREE.TorusGeometry(0.555, 0.045, 8, 24), style === 'tk2_ganning_bell' ? goldM : mat(0xDC2626));
      bd.rotation.x = Math.PI / 2; bd.position.y = 0.80; g.add(bd);
      if (style === 'tk2_ganning_bell') {
        const bell = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), goldM);
        bell.position.set(0.56, 0.78, 0.08); g.add(bell);
      }
      break;
    }
    case 'tk2_masu_scholar':
    case 'tk2_yujin_strict':
    case 'tk2_lumeng_crest': {
      if (!hasDomeHelmet) {
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.22, 12), style === 'tk2_yujin_strict' ? silverM : goldM);
        cap.position.set(0, 1.10, -0.02); g.add(cap);
      }
      break;
    }
    case 'tk2_yanyan_white':
    case 'tk2_chengpu_elder': {
      [-1, 1].forEach((s) => {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), hairM);
        puff.position.set(s * 0.54, 0.52, 0.0); g.add(puff);
      });
      if (!hasDomeHelmet) {
        const bun = new THREE.Mesh(new THREE.SphereGeometry(0.20, 12, 12), shadeM);
        bun.position.set(0, 1.12, -0.04); g.add(bun);
      }
      break;
    }
    case 'tk2_yuejin_spike':
    case 'tk2_dingfeng_short':
    case 'tk2_gaoshun_iron': {
      if (!hasDomeHelmet) {
        const crest = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.36, 8), hairM);
        crest.position.set(0, 1.14, 0.06); g.add(crest);
      }
      break;
    }
    case 'tk2_lingtong_tail':
    case 'tk2_pangde_white': {
      const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.50, 8, 12), hairM);
      tail.position.set(0, 0.50, -0.66); tail.rotation.x = -0.35; g.add(tail);
      break;
    }
    case 'tk2_wenchou_horn': {
      [-1, 1].forEach((s) => {
        const h = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.36, 6), hairM);
        h.position.set(s * 0.44, 0.94, 0.06); h.rotation.z = -s * 0.65; g.add(h);
      });
      break;
    }
    default:
      break;
  }

  return g;
}

/* --------------------- 19종 영웅 얼굴 개성(눈썹·수염·속눈썹·볼포인트) 빌더 --------------------- */
function buildHeroFaceFeatures3D(hero) {
  const g = new THREE.Group();
  g.name = 'HeroFaceFeatures3D';
  const id = (hero && hero.id) || 'apollo_kid';
  const hColor = colorNum(hero && hero.hair, 0x5C3A21);
  const hShade = colorNum(hero && hero.hairShade, 0x3B2314);
  const browColor = id === 'zeus' ? 0xF1F5F9 : (id === 'apollon' || id === 'eros' ? 0xCA8A04 : hShade);
  const browM = mat(browColor, { rough: 0.42 });

  // 1) 신별 표정 눈썹 (굵기·각도·높이로 성격 표현!)
  let browTilt = 0.06;
  let browThick = 0.022;
  let browLen = 0.11;
  let browY = 0.635;

  if (id === 'heracles' || id === 'achilles' || id === 'hephaestus' || id === 'ares') {
    browTilt = id === 'ares' ? -0.24 : -0.18;
    browThick = 0.032;
    browLen = 0.135;
    browY = 0.625;
  } else if (id === 'zeus' || id === 'poseidon' || id === 'hades') {
    browTilt = id === 'hades' ? -0.16 : -0.08;
    browThick = 0.034;
    browLen = 0.14;
    browY = 0.636;
  } else if (id === 'athena' || id === 'artemis' || id === 'aphrodite' || id === 'hera' || id === 'nike') {
    browTilt = 0.13;
    browThick = 0.017;
    browLen = 0.115;
    browY = 0.642;
  } else if (id === 'perseus' || id === 'odysseus' || id === 'theseus') {
    browTilt = -0.10;
    browThick = 0.024;
    browLen = 0.12;
  }

  [-1, 1].forEach((s) => {
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(browThick, browLen, 6, 10), browM);
    brow.position.set(s * 0.215, browY, 0.488);
    brow.rotation.z = Math.PI / 2 + s * browTilt;
    brow.rotation.y = s * 0.26;
    g.add(brow);
  });

  // 2) 여신 5인방: 우아한 윙 속눈썹!
  if (id === 'athena' || id === 'artemis' || id === 'aphrodite' || id === 'hera' || id === 'nike') {
    const lashM = mat(0x1E1B2E, { rough: 0.25 });
    [-1, 1].forEach((s) => {
      const wing = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.065, 6, 8), lashM);
      wing.position.set(s * 0.305, 0.545, 0.455);
      wing.rotation.z = s * 0.55;
      wing.rotation.y = s * 0.35;
      g.add(wing);
    });
  }

  // 3) 신화 대표 2등신 수염 & 얼굴 포인트 마크
  if (id === 'zeus') {
    const cloudBeardM = mat(0xF8FAFC, { rough: 0.46, emissive: 0xE0F2FE, emissiveIntensity: 0.12 });
    [-1, 1].forEach((s) => {
      const must = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 10), cloudBeardM);
      must.scale.set(1.35, 0.65, 0.58);
      must.position.set(s * 0.10, 0.40, 0.535);
      must.rotation.z = -s * 0.25;
      g.add(must);
    });
    [
      [0, 0.145, 0.445, 0.155],
      [-0.15, 0.205, 0.425, 0.125],
      [ 0.15, 0.205, 0.425, 0.125],
      [0, 0.085, 0.415, 0.115]
    ].forEach(([bx, by, bz, r]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), cloudBeardM);
      puff.scale.set(1.12, 0.92, 0.62);
      puff.position.set(bx, by, bz);
      g.add(puff);
    });
  } else if (id === 'poseidon') {
    const seaBeardM = mat(hColor, { rough: 0.36 });
    const seaShadeM = mat(hShade, { rough: 0.38 });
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
    // 하데스: 카리스마 넘치는 명계 남보라 뾰족 턱수염!
    const hBeardM = mat(0x1E1B4B, { rough: 0.35, emissive: 0x312E81, emissiveIntensity: 0.22 });
    const goatee = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 8), hBeardM);
    goatee.rotation.x = Math.PI;
    goatee.scale.set(1.0, 1.0, 0.52);
    goatee.position.set(0, 0.165, 0.45);
    g.add(goatee);
  } else if (id === 'hephaestus') {
    const forgeBeardM = mat(hShade, { rough: 0.52 });
    [-0.14, 0, 0.14].forEach((bx, idx) => {
      const b = new THREE.Mesh(new THREE.SphereGeometry(idx === 1 ? 0.13 : 0.105, 12, 10), forgeBeardM);
      b.scale.set(1.05, 0.9, 0.55);
      b.position.set(bx, idx === 1 ? 0.17 : 0.21, 0.435);
      g.add(b);
    });
    const soot = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), mat(0x78350F, { rough: 0.7, transparent: true, opacity: 0.65 }));
    soot.scale.set(1.3, 0.65, 0.25);
    soot.position.set(-0.32, 0.41, 0.445);
    soot.rotation.y = -0.48;
    g.add(soot);
  } else if (id === 'achilles') {
    const bandM = mat(0xFEF3C7, { rough: 0.48 });
    [-0.45, 0.45].forEach((ang) => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.036, 0.018), bandM);
      strip.position.set(0.325, 0.405, 0.445);
      strip.rotation.y = 0.48;
      strip.rotation.z = ang;
      g.add(strip);
    });
  } else if (id === 'ares') {
    // 아레스: 양볼에 진홍빛 전사 페인트 줄무늬!
    const paintM = mat(0xDC2626, { rough: 0.4 });
    [-1, 1].forEach((s) => {
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.028, 0.016), paintM);
      line.position.set(s * 0.33, 0.40, 0.442);
      line.rotation.y = s * 0.50;
      line.rotation.z = -s * 0.18;
      g.add(line);
    });
  } else if (id === 'artemis') {
    const mark = new THREE.Mesh(
      new THREE.TorusGeometry(0.032, 0.009, 6, 12, Math.PI * 1.3),
      mat(0xE0E7FF, { emissive: 0x818CF8, emissiveIntensity: 0.8 })
    );
    mark.position.set(-0.315, 0.405, 0.452);
    mark.rotation.y = -0.45;
    mark.rotation.z = Math.PI * 0.65;
    g.add(mark);
  } else if (id === 'apollon') {
    const star = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.032, 0),
      mat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.8 })
    );
    star.scale.set(1, 1, 0.35);
    star.position.set(0.32, 0.41, 0.452);
    star.rotation.y = 0.45;
    g.add(star);
  } else if (id === 'aphrodite' || id === 'eros') {
    // 아프로디테·에로스: 볼에 사랑스러운 작은 핑크 하트 포인트!
    const heartM = mat(0xFB7185, { emissive: 0xEC4899, emissiveIntensity: 0.65 });
    const hDot = new THREE.Mesh(new THREE.OctahedronGeometry(0.03, 0), heartM);
    hDot.scale.set(1.1, 1.0, 0.35);
    hDot.position.set(0.32, 0.40, 0.452);
    hDot.rotation.y = 0.46;
    g.add(hDot);
  } else if (id === 'hera') {
    // 헤라: 이마 중앙에 빛나는 여왕 황금 다이아몬드 보석!
    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.042, 0),
      mat(0xFACC15, { metal: 0.7, rough: 0.16, emissive: 0xF59E0B, emissiveIntensity: 0.6 })
    );
    gem.scale.set(0.85, 1.2, 0.4);
    gem.position.set(0, 0.68, 0.515);
    g.add(gem);
  } else if (id === 'guanyu') {
    // 관우: 길게 뻗은 미염공 검은 턱수염
    const beardM = mat(0x0F172A, { rough: 0.36 });
    const longBeard = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.42, 8, 12), beardM);
    longBeard.scale.set(1.15, 1.0, 0.48);
    longBeard.position.set(0, 0.08, 0.46);
    g.add(longBeard);
  } else if (id === 'zhangfei') {
    // 장비: 복슬복슬한 검은 구레나룻 & 호방한 콧수염
    const zBeardM = mat(0x090D16, { rough: 0.48 });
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
    // 황충: 풍성한 백발 구름 턱수염 & 흰 콧수염
    const wBeardM = mat(0xF8FAFC, { rough: 0.45 });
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
    // 유비: 큼직한 복귀(큰 귀) 강조
    const earM = mat(colorNum(hero && hero.skin, 0xFDE4C8), { rough: 0.36 });
    [-1, 1].forEach((s) => {
      const bigEar = new THREE.Mesh(new THREE.SphereGeometry(0.145, 14, 12), earM);
      bigEar.scale.set(0.62, 1.25, 0.75);
      bigEar.position.set(s * 0.58, 0.46, 0.02);
      g.add(bigEar);
    });
  } else if (id === 'xiahoudun') {
    // 하후돈: 왼쪽 눈 검은 전사 안대 + 사선 끈!
    const patchM = mat(0x0F172A, { metal: 0.35, rough: 0.3 });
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
    // 조조: 날카로운 패왕 짧은 턱수염
    const cBeard = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.20, 8), mat(0x1E1B4B, { rough: 0.36 }));
    cBeard.rotation.x = Math.PI;
    cBeard.scale.set(1.0, 1.0, 0.5);
    cBeard.position.set(0, 0.17, 0.45);
    g.add(cBeard);
  }

  if (id === 'daedalus' || id === 'midas' || id === 'hector' || id === 'ajax') {
    const bCol = id === 'daedalus' ? 0x64748B : id === 'ajax' ? 0x0F172A : 0x451A03;
    const beard = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), mat(bCol, { rough: 0.45 }));
    beard.scale.set(1.25, 0.75, 0.52); beard.position.set(0, 0.22, 0.45); g.add(beard);
  }

  if (id === 'yanyan' || id === 'chengpu' || id === 'zhoucang' || id === 'huaxiong') {
    const bCol = (id === 'yanyan' || id === 'chengpu') ? 0xF1F5F9 : 0x1E293B;
    const beard = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.26, 8), mat(bCol, { rough: 0.45 }));
    beard.rotation.x = Math.PI; beard.scale.set(1.1, 1.0, 0.5); beard.position.set(0, 0.16, 0.45); g.add(beard);
  }

  return g;
}

/* --------------------- 19종 영웅 고유 신화 상징 3D 소품·오라 (장비 바꿔도 유지!) --------------------- */
function buildHeroSignatureAura3D(hero, animList) {
  const g = new THREE.Group();
  g.name = 'HeroSignatureAura3D';
  const id = (hero && hero.id) || 'apollo_kid';

  const goldM = mat(0xFACC15, { metal: 0.72, rough: 0.2, emissive: 0xF59E0B, emissiveIntensity: 0.25 });
  const silverM = mat(0xE2E8F0, { metal: 0.78, rough: 0.16, emissive: 0x94A3B8, emissiveIntensity: 0.2 });
  const whiteM = mat(0xFFFFFF, { rough: 0.3, emissive: 0xE0F2FE, emissiveIntensity: 0.15 });
  const cyanGlow = mat(0x38BDF8, { emissive: 0x38BDF8, emissiveIntensity: 0.85, rough: 0.12 });
  const fireGlow = mat(0xF97316, { emissive: 0xEA580C, emissiveIntensity: 0.85, rough: 0.15 });
  const pinkGlow = mat(0xFB7185, { emissive: 0xEC4899, emissiveIntensity: 0.68, rough: 0.18 });
  const violetGlow = mat(0xA855F7, { emissive: 0x7C3AED, emissiveIntensity: 0.78, rough: 0.15 });

  switch (id) {
    case 'athena': {
      const owl = new THREE.Group();
      const owlBody = new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 14), mat(0xFFFBEB, { rough: 0.35 }));
      owlBody.scale.set(0.95, 1.12, 0.9);
      const belly = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 10), mat(0xFDE68A, { rough: 0.4 }));
      belly.position.set(0, -0.02, 0.065);
      const wingL = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), mat(0xD97706, { rough: 0.4 }));
      wingL.scale.set(0.55, 1.25, 0.75);
      wingL.position.set(-0.135, 0.01, -0.01);
      const wingR = wingL.clone();
      wingR.position.x = 0.135;
      [-0.052, 0.052].forEach((ex) => {
        const ring = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 10), goldM);
        ring.position.set(ex, 0.05, 0.105);
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), cyanGlow);
        eye.position.set(ex, 0.05, 0.135);
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.08, 6), mat(0xB45309, { rough: 0.4 }));
        ear.position.set(ex * 1.45, 0.155, 0.02);
        ear.rotation.z = ex < 0 ? 0.32 : -0.32;
        owl.add(ring, eye, ear);
      });
      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.06, 6), mat(0xF97316, { rough: 0.3 }));
      beak.rotation.x = Math.PI * 0.55;
      beak.position.set(0, 0.01, 0.145);
      owl.add(owlBody, belly, wingL, wingR, beak);
      owl.position.set(-0.62, 0.88, 0.08);
      g.add(owl);
      animList.push((t) => {
        owl.position.y = 0.88 + Math.sin(t * 3.2) * 0.07;
        wingL.rotation.z = 0.25 + Math.sin(t * 9.0) * 0.32;
        wingR.rotation.z = -0.25 - Math.sin(t * 9.0) * 0.32;
      });
      break;
    }
    case 'apollon': {
      const sun = new THREE.Group();
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.036, 8, 28), goldM);
      sun.add(ring);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const ray = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.24, 6), goldM);
        ray.position.set(Math.cos(a) * 0.70, Math.sin(a) * 0.70, 0);
        ray.rotation.z = a - Math.PI / 2;
        sun.add(ray);
      }
      sun.position.set(0, 0.92, -0.46);
      g.add(sun);
      animList.push((t) => { sun.rotation.z = t * 0.65; });
      break;
    }
    case 'artemis': {
      const moonGrp = new THREE.Group();
      const crescent = new THREE.Mesh(
        new THREE.TorusGeometry(0.46, 0.068, 10, 24, Math.PI * 1.35),
        mat(0xE0E7FF, { metal: 0.55, rough: 0.16, emissive: 0x818CF8, emissiveIntensity: 0.62 })
      );
      crescent.rotation.z = Math.PI * 0.68;
      moonGrp.add(crescent);
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), mat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.8 }));
      star.position.set(0.32, 0.34, 0.08);
      moonGrp.add(star);
      moonGrp.position.set(0.06, 0.92, -0.44);
      g.add(moonGrp);
      animList.push((t) => {
        moonGrp.position.y = 0.92 + Math.sin(t * 2.4) * 0.06;
        star.rotation.y = t * 2.5;
      });
      break;
    }
    case 'hermes': {
      const wingGrpL = new THREE.Group();
      const wingGrpR = new THREE.Group();
      [-1, 1].forEach((s) => {
        const wg = s < 0 ? wingGrpL : wingGrpR;
        for (let i = 0; i < 3; i++) {
          const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.065 - i * 0.008, 0.28 - i * 0.04, 8, 12), i === 0 ? goldM : whiteM);
          f.position.set(s * (0.16 + i * 0.09), 0.12 - i * 0.09, -i * 0.03);
          f.rotation.z = -s * (0.65 + i * 0.22);
          wg.add(f);
        }
        wg.position.set(s * 0.26, 0.48, -0.24);
        g.add(wg);
      });
      animList.push((t) => {
        const flap = Math.sin(t * 6.5) * 0.24;
        wingGrpL.rotation.y = 0.25 + flap;
        wingGrpR.rotation.y = -0.25 - flap;
      });
      break;
    }
    case 'nike': {
      // 니케: 등 뒤에서 힘차게 펄럭이는 거대한 황금 승리 날개!!
      const wingGrpL = new THREE.Group();
      const wingGrpR = new THREE.Group();
      const tealGemM = mat(0x2DD4BF, { emissive: 0x0D9488, emissiveIntensity: 0.45, rough: 0.2 });
      [-1, 1].forEach((s) => {
        const wg = s < 0 ? wingGrpL : wingGrpR;
        for (let i = 0; i < 4; i++) {
          const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.075 - i * 0.008, 0.42 - i * 0.055, 8, 12), i === 3 ? tealGemM : goldM);
          f.position.set(s * (0.20 + i * 0.10), 0.24 - i * 0.11, -i * 0.03);
          f.rotation.z = -s * (0.58 + i * 0.20);
          wg.add(f);
        }
        wg.position.set(s * 0.24, 0.56, -0.24);
        g.add(wg);
      });
      animList.push((t) => {
        const flap = Math.sin(t * 5.2) * 0.26;
        wingGrpL.rotation.y = 0.22 + flap;
        wingGrpR.rotation.y = -0.22 - flap;
      });
      break;
    }
    case 'eros': {
      // 에로스: 보송보송 흰-분홍 큐피드 날개 + 어깨 옆 둥실 떠있는 황금 하트!
      const wingL = new THREE.Group();
      const wingR = new THREE.Group();
      const softPink = mat(0xFBCFE8, { rough: 0.35, emissive: 0xF472B6, emissiveIntensity: 0.16 });
      [-1, 1].forEach((s) => {
        const wg = s < 0 ? wingL : wingR;
        for (let i = 0; i < 3; i++) {
          const f = new THREE.Mesh(new THREE.SphereGeometry(0.11 - i * 0.015, 10, 10), i === 0 ? whiteM : softPink);
          f.scale.set(1.45, 0.85, 0.52);
          f.position.set(s * (0.15 + i * 0.08), 0.10 - i * 0.08, -0.02);
          f.rotation.z = -s * (0.35 + i * 0.2);
          wg.add(f);
        }
        wg.position.set(s * 0.22, 0.50, -0.24);
        g.add(wg);
      });
      const heart = new THREE.Group();
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), pinkGlow);
      hl.position.set(-0.045, 0.03, 0);
      const hr = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), pinkGlow);
      hr.position.set(0.045, 0.03, 0);
      const hb = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.13, 8), pinkGlow);
      hb.rotation.z = Math.PI;
      hb.position.set(0, -0.045, 0);
      heart.add(hl, hr, hb);
      heart.position.set(-0.56, 0.86, 0.08);
      g.add(heart);
      animList.push((t) => {
        const flap = Math.sin(t * 7.2) * 0.28;
        wingL.rotation.y = 0.24 + flap;
        wingR.rotation.y = -0.24 - flap;
        heart.position.y = 0.86 + Math.sin(t * 3.4) * 0.08;
        heart.rotation.y = t * 2.2;
      });
      break;
    }
    case 'aphrodite': {
      // 아프로디테: 주변을 공전하는 빛나는 3D 핑크 하트 & 장미 꽃잎 오라!
      const petals = [];
      for (let i = 0; i < 4; i++) {
        const p = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), i % 2 === 0 ? pinkGlow : mat(0xFDE047, { emissive: 0xF59E0B, emissiveIntensity: 0.6 }));
        p.scale.set(1.15, 0.9, 0.45);
        g.add(p);
        petals.push(p);
      }
      animList.push((t) => {
        petals.forEach((p, i) => {
          const a = t * 1.9 + (i / 4) * Math.PI * 2;
          p.position.set(Math.cos(a) * 0.64, 0.62 + Math.sin(a * 2 + i) * 0.16, -0.22 + Math.sin(a) * 0.22);
          p.rotation.y = t * 2.6;
        });
      });
      break;
    }
    case 'ares': {
      // 아레스: 어깨 뒤로 타오르는 진홍-황금 전쟁 화염 스파이크!
      const spikes = [];
      const redFire = mat(0xEF4444, { emissive: 0xDC2626, emissiveIntensity: 0.85, rough: 0.16 });
      [-1, 1].forEach((s) => {
        const sp1 = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.52, 6), redFire);
        sp1.position.set(s * 0.48, 0.66, -0.28);
        sp1.rotation.z = -s * 0.58;
        const sp2 = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.36, 6), goldM);
        sp2.position.set(s * 0.54, 0.44, -0.26);
        sp2.rotation.z = -s * 0.95;
        g.add(sp1, sp2);
        spikes.push({ sp1, sp2, s });
      });
      animList.push((t) => {
        spikes.forEach(({ sp1, sp2, s }) => {
          sp1.scale.y = 0.92 + Math.sin(t * 8.2 + s) * 0.16;
          sp2.scale.y = 0.94 + Math.cos(t * 7.4 + s) * 0.14;
        });
      });
      break;
    }
    case 'hera': {
      // 헤라: 등 뒤로 화려하게 펼쳐진 올림포스 여왕 황금 공작 깃털 후광!!
      const fan = new THREE.Group();
      const emeraldM = mat(0x10B981, { metal: 0.4, rough: 0.22, emissive: 0x059669, emissiveIntensity: 0.50 });
      const royalBlueM = mat(0x3B82F6, { metal: 0.35, rough: 0.18, emissive: 0x2563EB, emissiveIntensity: 0.60 });
      for (let i = -3; i <= 3; i++) {
        const ang = i * 0.36;
        const feather = new THREE.Group();
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.014, 0.94, 6), goldM);
        stem.position.y = 0.47;
        const plume = new THREE.Mesh(new THREE.SphereGeometry(0.135, 12, 12), emeraldM);
        plume.scale.set(0.88, 1.38, 0.34);
        plume.position.y = 0.98;
        const goldRing = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.016, 6, 14), goldM);
        goldRing.position.set(0, 1.00, 0.042);
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 10), royalBlueM);
        eye.scale.set(0.9, 1.12, 0.45);
        eye.position.set(0, 1.00, 0.048);
        feather.add(stem, plume, goldRing, eye);
        feather.rotation.z = -ang;
        fan.add(feather);
      }
      fan.position.set(0, 0.54, -0.40);
      g.add(fan);
      animList.push((t) => {
        fan.scale.setScalar(1 + Math.sin(t * 2.4) * 0.035);
      });
      break;
    }
    case 'hades': {
      // 하데스: 주변을 맴도는 3개의 청보라 명계 영혼불꽃 + 왕관 오브!
      const wisps = [];
      for (let i = 0; i < 3; i++) {
        const w = new THREE.Group();
        const core = new THREE.Mesh(new THREE.SphereGeometry(0.082, 12, 12), i === 0 ? cyanGlow : violetGlow);
        const tail = new THREE.Mesh(new THREE.ConeGeometry(0.072, 0.22, 8), i === 0 ? violetGlow : cyanGlow);
        tail.position.y = 0.12;
        w.add(core, tail);
        g.add(w);
        wisps.push(w);
      }
      animList.push((t) => {
        wisps.forEach((w, i) => {
          const a = t * 2.2 + (i / 3) * Math.PI * 2;
          w.position.set(Math.cos(a) * 0.64, 0.60 + Math.sin(t * 3.5 + i * 2) * 0.14, -0.22 + Math.sin(a) * 0.24);
          w.rotation.y = t * 2.4;
        });
      });
      break;
    }
    case 'zeus': {
      const bolts = [];
      [-1, 1].forEach((s, idx) => {
        const b = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), cyanGlow);
        b.scale.set(0.65, 1.45, 0.65);
        b.position.set(s * 0.60, 0.68, -0.05);
        g.add(b);
        bolts.push({ mesh: b, s, phase: idx * Math.PI });
      });
      animList.push((t) => {
        bolts.forEach(({ mesh, s, phase }) => {
          mesh.position.y = 0.68 + Math.sin(t * 4.5 + phase) * 0.10;
          mesh.rotation.y = t * 3.0;
          mesh.rotation.z = s * 0.32;
        });
      });
      break;
    }
    case 'poseidon': {
      const drops = [];
      const waterM = mat(0x38BDF8, { metal: 0.18, rough: 0.08, emissive: 0x06B6D4, emissiveIntensity: 0.55 });
      for (let i = 0; i < 3; i++) {
        const d = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), waterM);
        d.scale.set(0.9, 1.25, 0.9);
        g.add(d);
        drops.push(d);
      }
      animList.push((t) => {
        drops.forEach((d, i) => {
          const a = t * 2.1 + (i / 3) * Math.PI * 2;
          d.position.set(Math.cos(a) * 0.62, 0.55 + Math.sin(a * 2) * 0.14, -0.26 + Math.sin(a) * 0.18);
        });
      });
      break;
    }
    case 'hephaestus': {
      const embers = [];
      for (let i = 0; i < 3; i++) {
        const em = new THREE.Mesh(new THREE.OctahedronGeometry(0.072, 0), fireGlow);
        g.add(em);
        embers.push({ em, x: (i - 1) * 0.42, phase: i * 2.1 });
      }
      animList.push((t) => {
        embers.forEach(({ em, x, phase }) => {
          const u = ((t * 0.8 + phase) % 1);
          em.position.set(x + Math.sin(t * 3 + phase) * 0.08, 0.35 + u * 0.68, -0.32);
          em.scale.setScalar(0.55 + Math.sin(u * Math.PI) * 0.65);
          em.rotation.y = t * 3;
        });
      });
      break;
    }
    case 'heracles': {
      const auraRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.56, 0.042, 8, 28),
        mat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.62, rough: 0.2 })
      );
      auraRing.position.set(0, 0.52, -0.38);
      g.add(auraRing);
      animList.push((t) => {
        const sc = 1 + Math.sin(t * 3.4) * 0.06;
        auraRing.scale.setScalar(sc);
      });
      break;
    }
    case 'achilles': {
      const flames = [];
      [-1, 1].forEach((s) => {
        const fl = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.44, 6), fireGlow);
        fl.position.set(s * 0.45, 0.58, -0.26);
        fl.rotation.z = -s * 0.72;
        g.add(fl);
        flames.push({ fl, s });
      });
      animList.push((t) => {
        flames.forEach(({ fl, s }) => {
          fl.scale.y = 0.92 + Math.sin(t * 7.5 + s) * 0.16;
        });
      });
      break;
    }
    case 'perseus': {
      const sh = new THREE.Group();
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 22), goldM);
      rim.rotation.x = Math.PI / 2;
      const mirror = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.072, 22), silverM);
      mirror.rotation.x = Math.PI / 2;
      sh.add(rim, mirror);
      sh.position.set(-0.36, 0.46, -0.28);
      sh.rotation.y = -0.35;
      g.add(sh);
      break;
    }
    case 'theseus': {
      const spool = new THREE.Mesh(
        new THREE.SphereGeometry(0.12, 14, 12),
        mat(0xEF4444, { emissive: 0xDC2626, emissiveIntensity: 0.35, rough: 0.4 })
      );
      const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.022, 6, 16), goldM);
      spool.add(wrap);
      spool.position.set(-0.38, 0.22, 0.12);
      g.add(spool);
      animList.push((t) => { spool.rotation.y = t * 1.8; });
      break;
    }
    case 'odysseus': {
      const scroll = new THREE.Group();
      const paper = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.34, 12), mat(0xFEF3C7, { rough: 0.55 }));
      const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 6, 14), mat(0x0D9488, { rough: 0.4 }));
      ribbon.rotation.x = Math.PI / 2;
      scroll.add(paper, ribbon);
      scroll.position.set(-0.39, 0.22, 0.08);
      scroll.rotation.z = 0.55;
      scroll.rotation.x = 0.35;
      g.add(scroll);
      break;
    }
    case 'lubu': {
      // 여포: 등 뒤로 타오르는 진홍-황금 패왕 투기 스파이크
      const redFire = mat(0xDC2626, { emissive: 0x991B1B, emissiveIntensity: 0.85, rough: 0.18 });
      const spList = [];
      [-1, 1].forEach((s) => {
        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.56, 6), redFire);
        sp.position.set(s * 0.48, 0.68, -0.28);
        sp.rotation.z = -s * 0.58;
        g.add(sp);
        spList.push({ sp, s });
      });
      animList.push((t) => { spList.forEach(({ sp, s }) => { sp.scale.y = 0.92 + Math.sin(t * 8 + s) * 0.16; }); });
      break;
    }
    case 'guanyu': {
      // 관우: 등 뒤를 감도는 에메랄드 청룡 링 & 용의 구슬
      const dragonM = mat(0x10B981, { emissive: 0x059669, emissiveIntensity: 0.72, rough: 0.2 });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.048, 10, 28, Math.PI * 1.5), dragonM);
      ring.position.set(0, 0.62, -0.34);
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 12), goldM);
      pearl.position.set(0.45, 0.95, -0.28);
      g.add(ring, pearl);
      animList.push((t) => { ring.rotation.z = t * 1.4; pearl.position.y = 0.95 + Math.sin(t * 3.5) * 0.07; });
      break;
    }
    case 'liubei': {
      // 유비: 주변을 공전하는 황금 쌍룡 오브 & 옥새 빛
      const orbs = [];
      [-1, 1].forEach((s, i) => {
        const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), goldM);
        g.add(orb);
        orbs.push({ orb, phase: i * Math.PI });
      });
      animList.push((t) => {
        orbs.forEach(({ orb, phase }) => {
          const a = t * 2.0 + phase;
          orb.position.set(Math.cos(a) * 0.62, 0.66 + Math.sin(t * 3 + phase) * 0.1, -0.18 + Math.sin(a) * 0.24);
          orb.rotation.y = t * 2.6;
        });
      });
      break;
    }
    case 'zhangfei': {
      // 장비: 포효하듯 일렁이는 붉은-주황 투기 고리
      const roarRing = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.048, 8, 26), fireGlow);
      roarRing.position.set(0, 0.56, -0.36);
      g.add(roarRing);
      animList.push((t) => { roarRing.scale.setScalar(1 + Math.sin(t * 6.5) * 0.08); });
      break;
    }
    case 'zhaoyun': {
      // 조운: 등 뒤로 펼쳐지는 순백의 백룡 날개 오라
      const wL = new THREE.Group();
      const wR = new THREE.Group();
      [-1, 1].forEach((s) => {
        const wg = s < 0 ? wL : wR;
        for (let i = 0; i < 3; i++) {
          const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.38 - i * 0.05, 8, 12), i === 0 ? cyanGlow : whiteM);
          f.position.set(s * (0.18 + i * 0.09), 0.20 - i * 0.10, -i * 0.03);
          f.rotation.z = -s * (0.58 + i * 0.2);
          wg.add(f);
        }
        wg.position.set(s * 0.24, 0.54, -0.24);
        g.add(wg);
      });
      animList.push((t) => {
        const fl = Math.sin(t * 5.0) * 0.22;
        wL.rotation.y = 0.2 + fl;
        wR.rotation.y = -0.2 - fl;
      });
      break;
    }
    case 'huangzhong': {
      // 황충: 어깨 옆에 둥실 떠 있는 황금 화살 오라
      const arr = new THREE.Group();
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.62, 8), goldM);
      const head = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.16, 6), fireGlow);
      head.position.y = 0.36;
      arr.add(shaft, head);
      arr.position.set(-0.58, 0.84, 0.04);
      arr.rotation.z = -0.35;
      g.add(arr);
      animList.push((t) => { arr.position.y = 0.84 + Math.sin(t * 3.2) * 0.08; });
      break;
    }
    case 'zhugeliang': {
      // 제갈량: 등 뒤에서 회전하는 황금 팔괘 문양 링
      const bagua = new THREE.Group();
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.035, 8, 24), goldM);
      bagua.add(ring);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.03), cyanGlow);
        bar.position.set(Math.cos(a) * 0.64, Math.sin(a) * 0.64, 0);
        bar.rotation.z = a + Math.PI / 2;
        bagua.add(bar);
      }
      bagua.position.set(0, 0.84, -0.44);
      g.add(bagua);
      animList.push((t) => { bagua.rotation.z = t * 0.75; });
      break;
    }
    case 'caocao': {
      // 조조: 어깨 뒤로 피어오르는 자줏빛 패기 불꽃 오라
      const wisps = [];
      for (let i = 0; i < 3; i++) {
        const w = new THREE.Mesh(new THREE.OctahedronGeometry(0.088, 0), violetGlow);
        g.add(w);
        wisps.push(w);
      }
      animList.push((t) => {
        wisps.forEach((w, i) => {
          const a = t * 2.3 + (i / 3) * Math.PI * 2;
          w.position.set(Math.cos(a) * 0.64, 0.62 + Math.sin(t * 3.4 + i) * 0.14, -0.2 + Math.sin(a) * 0.22);
          w.rotation.y = t * 2.5;
        });
      });
      break;
    }
    case 'xiahoudun': {
      // 하후돈: 등 뒤의 진홍빛 늑대 송곳니 스파이크
      const wolfM = mat(0xEF4444, { emissive: 0xB91C1C, emissiveIntensity: 0.78, rough: 0.2 });
      [-1, 1].forEach((s) => {
        const fang = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.46, 6), wolfM);
        fang.position.set(s * 0.46, 0.64, -0.28);
        fang.rotation.z = -s * 0.65;
        g.add(fang);
      });
      break;
    }
    case 'machao': {
      // 마초: 발밑과 등 뒤를 감싸는 푸른 질풍 고리
      const windRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.036, 8, 24), cyanGlow);
      windRing.rotation.x = Math.PI / 2;
      windRing.position.set(0, 0.18, 0);
      g.add(windRing);
      animList.push((t) => { windRing.rotation.z = t * 4.0; });
      break;
    }
    case 'xuzhu': {
      // 허저: 주변을 맴도는 황금 바위 파편 3개
      const rocks = [];
      for (let i = 0; i < 3; i++) {
        const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(0.085, 0), goldM);
        g.add(rk);
        rocks.push(rk);
      }
      animList.push((t) => {
        rocks.forEach((rk, i) => {
          const a = t * 1.8 + (i / 3) * Math.PI * 2;
          rk.position.set(Math.cos(a) * 0.66, 0.56 + Math.sin(t * 3 + i) * 0.12, -0.16 + Math.sin(a) * 0.24);
          rk.rotation.x = t * 2;
        });
      });
      break;
    }
    case 'zhouyu': {
      // 주유: 주위를 맴도는 적벽 화염 불씨 4개
      const sparks = [];
      for (let i = 0; i < 4; i++) {
        const sp = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), i % 2 ? fireGlow : goldM);
        g.add(sp);
        sparks.push(sp);
      }
      animList.push((t) => {
        sparks.forEach((sp, i) => {
          const a = t * 2.2 + (i / 4) * Math.PI * 2;
          sp.position.set(Math.cos(a) * 0.62, 0.60 + Math.sin(a * 2 + i) * 0.15, -0.18 + Math.sin(a) * 0.22);
        });
      });
      break;
    }
    case 'icarus':
    case 'bellerophon': {
      [-1, 1].forEach((s) => {
        const wg = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.34, 8, 10), whiteM);
        wg.position.set(s * 0.34, 0.56, -0.26); wg.rotation.z = -s * 0.68; g.add(wg);
      }); break;
    }
    case 'daedalus':
    case 'phaethon': {
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.036, 8, 20), id === 'daedalus' ? goldM : fireGlow);
      wheel.position.set(0, 0.84, -0.42); g.add(wheel);
      animList.push((t) => { wheel.rotation.z = t * 1.2; }); break;
    }
    case 'orpheus':
    case 'paris':
    case 'midas':
    case 'cassandra': {
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), id === 'cassandra' ? violetGlow : goldM);
      orb.position.set(-0.56, 0.84, 0.08); g.add(orb);
      animList.push((t) => { orb.position.y = 0.84 + Math.sin(t * 3.2) * 0.08; orb.rotation.y = t * 2.2; }); break;
    }
    case 'andromeda':
    case 'ariadne':
    case 'penelope':
    case 'atalanta': {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.032, 8, 24), id === 'ariadne' ? pinkGlow : cyanGlow);
      ring.position.set(0, 0.62, -0.34); g.add(ring);
      animList.push((t) => { ring.rotation.z = t * 1.1; }); break;
    }
    case 'patroclus':
    case 'hector':
    case 'ajax':
    case 'aeneas': {
      const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.05, 18), id === 'hector' ? fireGlow : goldM);
      sh.rotation.x = Math.PI / 2; sh.position.set(0, 0.64, -0.36); g.add(sh); break;
    }
    case 'diomedes':
    case 'hippolyta': {
      [-1, 1].forEach((s) => {
        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.42, 6), id === 'diomedes' ? fireGlow : goldM);
        sp.position.set(s * 0.44, 0.62, -0.26); sp.rotation.z = -s * 0.62; g.add(sp);
      }); break;
    }
    case 'narcissus':
    case 'jason': {
      const drop = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), id === 'jason' ? cyanGlow : goldM);
      g.add(drop);
      animList.push((t) => { drop.position.set(Math.cos(t * 2.2) * 0.60, 0.62 + Math.sin(t * 3) * 0.12, -0.18 + Math.sin(t * 2.2) * 0.2); }); break;
    }
    case 'guanping':
    case 'jiangwei':
    case 'lumeng': {
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.088, 0), id === 'guanping' ? mat(0x10B981, { emissive: 0x059669, emissiveIntensity: 0.7 }) : cyanGlow);
      g.add(orb);
      animList.push((t) => { orb.position.set(Math.cos(t * 2.3) * 0.60, 0.66 + Math.sin(t * 3.2) * 0.1, -0.18 + Math.sin(t * 2.3) * 0.2); });
      break;
    }
    case 'zhoucang':
    case 'huaxiong':
    case 'wenchou':
    case 'weiyan': {
      [-1, 1].forEach((s) => {
        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.42, 6), fireGlow);
        sp.position.set(s * 0.44, 0.62, -0.26); sp.rotation.z = -s * 0.62; g.add(sp);
      });
      break;
    }
    case 'liaohua':
    case 'yuejin':
    case 'dingfeng':
    case 'ganning': {
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), goldM);
      star.position.set(-0.56, 0.84, 0.08); g.add(star);
      animList.push((t) => { star.position.y = 0.84 + Math.sin(t * 3.4) * 0.08; star.rotation.y = t * 2.4; });
      break;
    }
    case 'masu':
    case 'lidian':
    case 'yujin': {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.032, 8, 24), cyanGlow);
      ring.position.set(0, 0.62, -0.34); g.add(ring);
      animList.push((t) => { ring.rotation.z = t * 1.1; });
      break;
    }
    case 'yanyan':
    case 'chengpu':
    case 'xusheng':
    case 'gaoshun':
    case 'pangde':
    case 'lingtong': {
      const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.30, 0.05, 18), id === 'pangde' ? whiteM : goldM);
      sh.rotation.x = Math.PI / 2; sh.position.set(0, 0.64, -0.36); g.add(sh);
      break;
    }
    default: {
      const miniStar = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.09, 0),
        mat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.72, metal: 0.4, rough: 0.15 })
      );
      miniStar.position.set(-0.56, 0.80, 0.08);
      g.add(miniStar);
      animList.push((t) => {
        miniStar.position.y = 0.80 + Math.sin(t * 3.4) * 0.08;
        miniStar.rotation.y = t * 2.4;
      });
      break;
    }
  }

  return g;
}

/* --------------------- 부위별(영웅·투구·의상·무기) × 등급별(희귀·영웅·전설) 독립 3D 이펙트 --------------------- */
function buildSlotEffects3D(rarities, hasSetMatch, animList) {
  const groups = {
    hero: new THREE.Group(),
    helmet: new THREE.Group(),
    outfit: new THREE.Group(),
    weapon: new THREE.Group()
  };

  const rareMat = mat(0x7DD3FC, { emissive: 0x0284C7, emissiveIntensity: 0.85, rough: 0.14 });
  const epicMat = mat(0xE879F9, { emissive: 0x9333EA, emissiveIntensity: 0.9, rough: 0.12 });
  const legMat  = mat(0xFEF08A, { emissive: 0xF59E0B, emissiveIntensity: 0.92, rough: 0.1 });

  // 1) [영웅 본체] 발밑 & 전신 궤도 (rarities.hero)
  if (rarities.hero === 'rare') {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.56, 0.69, 32),
      new THREE.MeshBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.012;
    const dots = [0, 1].map(() => {
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), rareMat);
      groups.hero.add(d);
      return d;
    });
    groups.hero.add(ring);
    animList.push((p, st) => {
      ring.scale.setScalar(st.scaleMul * (1 + Math.sin(p * 2.4) * 0.04));
      dots.forEach((d, i) => {
        const a = p * 1.6 + i * Math.PI;
        d.position.set(Math.cos(a) * 0.64, 0.14 + Math.sin(p * 3 + i) * 0.06, Math.sin(a) * 0.64);
      });
    });
  } else if (rarities.hero === 'epic') {
    const outer = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.022, 8, 32), epicMat);
    outer.rotation.x = Math.PI / 2;
    outer.position.y = 0.02;
    const inner = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.018, 8, 28), epicMat);
    inner.rotation.x = Math.PI / 2;
    inner.position.y = 0.02;
    const pillars = [0, 1, 2].map(() => {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.48, 6), epicMat);
      groups.hero.add(c);
      return c;
    });
    groups.hero.add(outer, inner);
    animList.push((p, st) => {
      outer.rotation.z = p * 1.8;
      inner.rotation.z = -p * 2.4;
      outer.scale.setScalar(st.scaleMul);
      pillars.forEach((c, i) => {
        const a = p * 1.5 + (i / 3) * Math.PI * 2;
        const u = (p * 0.45 + i * 0.33) % 1;
        c.position.set(Math.cos(a) * 0.64, 0.22 + u * 1.1, Math.sin(a) * 0.64);
        c.scale.y = Math.sin(u * Math.PI) + 0.15;
      });
    });
  } else if (rarities.hero === 'legendary') {
    const floorRing = new THREE.Mesh(
      new THREE.RingGeometry(0.56, 0.78, 36),
      new THREE.MeshBasicMaterial({ color: 0xFACC15, transparent: true, opacity: 0.88, side: THREE.DoubleSide })
    );
    floorRing.rotation.x = -Math.PI / 2;
    floorRing.position.y = 0.015;
    const wave = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.022, 8, 32),
      mat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.9, transparent: true, opacity: 0.8 })
    );
    wave.rotation.x = Math.PI / 2;
    const orbit = new THREE.Group();
    orbit.position.y = 0.76;
    orbit.rotation.z = 0.42;
    const stars = Array.from({ length: 6 }, () => {
      const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.068, 0), legMat);
      orbit.add(s);
      return s;
    });
    groups.hero.add(floorRing, wave, orbit);
    animList.push((p, st) => {
      const u = (p * 0.4) % 1;
      wave.position.y = 0.04 + u * 1.45;
      wave.scale.setScalar(st.scaleMul * (1 + u * 0.22));
      wave.material.opacity = (1 - u) * 0.82;
      orbit.scale.setScalar(st.scaleMul);
      stars.forEach((s, i) => {
        const a = p * 2.2 + (i / 6) * Math.PI * 2;
        s.position.set(Math.cos(a) * 0.76, Math.sin(a * 2) * 0.14, Math.sin(a) * 0.76);
        s.rotation.y = p * 3.5;
      });
    });
  }

  // 2) [투구] 머리 위 이펙트 (rarities.helmet)
  if (rarities.helmet === 'rare') {
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.068, 0), rareMat);
    gem.position.set(0, 1.38, 0.14);
    groups.helmet.add(gem);
    animList.push((p, st) => {
      gem.position.y = 1.38 + Math.sin(p * 3) * 0.04;
      gem.rotation.y = p * 2.4;
      gem.scale.setScalar(st.scaleMul);
    });
  } else if (rarities.helmet === 'epic') {
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.02, 8, 24), epicMat);
    halo.rotation.x = Math.PI / 2;
    halo.position.y = 1.36;
    const sparks = [-1, 1].map((s) => {
      const sp = new THREE.Mesh(new THREE.OctahedronGeometry(0.045, 0), epicMat);
      sp.position.set(s * 0.35, 1.36, 0);
      halo.add(sp);
      return sp;
    });
    groups.helmet.add(halo);
    animList.push((p, st) => {
      halo.rotation.z = p * 2.6;
      halo.scale.setScalar(st.scaleMul);
      sparks.forEach((sp) => { sp.rotation.y = p * 4; });
    });
  } else if (rarities.helmet === 'legendary') {
    const crown = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.022, 8, 24), legMat);
    ring.rotation.x = Math.PI / 2;
    crown.add(ring);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const ray = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.18, 5), legMat);
      ray.position.set(Math.cos(a) * 0.36, 0.08, Math.sin(a) * 0.36);
      ray.rotation.z = -Math.cos(a) * 0.45;
      ray.rotation.x = Math.sin(a) * 0.45;
      crown.add(ray);
    }
    const topGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), legMat);
    topGem.position.y = 0.14;
    crown.add(topGem);
    crown.position.y = 1.38;
    groups.helmet.add(crown);
    animList.push((p, st) => {
      crown.rotation.y = p * 1.8;
      crown.position.y = 1.38 + Math.sin(p * 2.8) * 0.035;
      crown.scale.setScalar(st.scaleMul);
    });
  }

  // 3) [의상] 어깨·몸통·등 뒤 이펙트 (rarities.outfit)
  if (rarities.outfit === 'rare') {
    const orbs = [-1, 1].map((s) => {
      const o = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), rareMat);
      o.position.set(s * 0.42, 0.62, 0.04);
      groups.outfit.add(o);
      return { o, s };
    });
    animList.push((p, st) => {
      orbs.forEach(({ o, s }) => {
        o.position.y = 0.62 + Math.sin(p * 3.2 + s) * 0.05;
        o.scale.setScalar(st.scaleMul);
      });
    });
  } else if (rarities.outfit === 'epic') {
    const spiral = Array.from({ length: 4 }, () => {
      const node = new THREE.Mesh(new THREE.OctahedronGeometry(0.048, 0), epicMat);
      groups.outfit.add(node);
      return node;
    });
    animList.push((p, st) => {
      spiral.forEach((node, i) => {
        const u = (p * 0.5 + i * 0.25) % 1;
        const a = u * Math.PI * 4 + p * 1.5;
        const r = 0.42 - u * 0.08;
        node.position.set(Math.cos(a) * r, 0.10 + u * 0.54, Math.sin(a) * r);
        node.scale.setScalar(st.scaleMul * Math.sin(u * Math.PI));
      });
    });
  } else if (rarities.outfit === 'legendary') {
    const wingFan = new THREE.Group();
    [-1, 1].forEach((s) => {
      for (let i = 0; i < 3; i++) {
        const blade = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.34 - i * 0.05, 6, 10), legMat);
        blade.position.set(s * (0.24 + i * 0.09), 0.14 - i * 0.08, 0);
        blade.rotation.z = -s * (0.55 + i * 0.22);
        wingFan.add(blade);
      }
    });
    wingFan.position.set(0, 0.44, -0.34);
    groups.outfit.add(wingFan);
    animList.push((p, st) => {
      wingFan.scale.setScalar(st.scaleMul * (1 + Math.sin(p * 3.4) * 0.06));
    });
  }

  // 4) [무기] 무기 끝 & 칼날 이펙트 (rarities.weapon)
  if (rarities.weapon === 'rare') {
    const tipStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.072, 0), rareMat);
    tipStar.position.set(0, 1.15, 0);
    groups.weapon.add(tipStar);
    animList.push((p, st) => {
      const wScale = st.isAttack ? 1.55 : st.scaleMul;
      tipStar.position.y = 1.15 + Math.sin(p * 4) * 0.05;
      tipStar.rotation.y = p * 3.2;
      tipStar.scale.setScalar(wScale);
    });
  } else if (rarities.weapon === 'epic') {
    const gyro = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.02, 8, 22), epicMat);
    gyro.position.set(0, 1.00, 0);
    gyro.rotation.x = 0.55;
    groups.weapon.add(gyro);
    animList.push((p, st) => {
      const wScale = st.isAttack ? 1.6 : st.scaleMul;
      gyro.rotation.y = p * 3.4;
      gyro.scale.setScalar(wScale);
    });
  } else if (rarities.weapon === 'legendary') {
    const g1 = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.02, 8, 24), legMat);
    const g2 = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.018, 8, 20), legMat);
    g1.position.set(0, 1.02, 0);
    g2.position.set(0, 1.02, 0);
    g2.rotation.x = Math.PI / 2;
    const embers = [0, 1, 2].map(() => {
      const e = new THREE.Mesh(new THREE.OctahedronGeometry(0.045, 0), legMat);
      groups.weapon.add(e);
      return e;
    });
    groups.weapon.add(g1, g2);
    animList.push((p, st) => {
      const wScale = st.isAttack ? 1.65 : st.scaleMul;
      g1.rotation.y = p * 3.6;
      g2.rotation.z = -p * 4.2;
      g1.scale.setScalar(wScale);
      g2.scale.setScalar(wScale);
      embers.forEach((e, i) => {
        const u = (p * 0.6 + i * 0.33) % 1;
        const a = p * 3 + i * 2.1;
        e.position.set(Math.cos(a) * 0.16, 0.85 + u * 0.45, Math.sin(a) * 0.16);
        e.scale.setScalar(wScale * (1 - u));
      });
    });
  }

  // 5) [풀세트 보너스] 3종 동일 세트 착용 시 허리 회전 황금 엠블럼 링
  if (hasSetMatch) {
    const setRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.54, 0.02, 8, 28),
      mat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.78, transparent: true, opacity: 0.85 })
    );
    setRing.rotation.x = Math.PI / 2;
    setRing.position.y = 0.22;
    groups.outfit.add(setRing);
    animList.push((p, st) => {
      setRing.rotation.z = -p * 1.6;
      setRing.scale.setScalar(st.scaleMul);
    });
  }

  return groups;
}

/* --------------------- 축구 유니폼 번호 텍스처 캐시 --------------------- */
const numberTexCache = {};
function getJerseyNumberMat(numStr, bgHex, fgHex) {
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
    numberTexCache[key] = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35, metalness: 0.1, transparent: true });
  }
  return numberTexCache[key];
}

/* --------------------- 12종 의상 전용 정면 3D 실루엣 빌더 (색깔놀이 NO, 조형 자체 차별화!) --------------------- */
function buildOutfitDetails3D(outfitId, st, rig) {
  const extras = rig.outfitExtras;
  extras.clear();
  rig.armExtrasL.clear();
  rig.armExtrasR.clear();
  rig.legExtrasL.clear();
  rig.legExtrasR.clear();
  rig.capeMesh = null;

  const trimM = mat(st.trim, { metal: Math.max(0.32, st.metal), rough: 0.28 });
  const emblemM = mat(st.emblem, { metal: 0.42, rough: 0.18, emissive: st.emblem, emissiveIntensity: 0.48 });
  const goldM = mat(0xFACC15, { metal: 0.72, rough: 0.22 });
  const whiteM = mat(0xFFFFFF, { rough: 0.34 });
  const skinCol = rig.skinMat.color.getHex();
  const skinSockM = mat(skinCol, { rough: 0.38 });

  // 헬퍼: 등 뒤 망토 추가
  function addCape(colorHex, wide = false) {
    const capeM = mat(colorHex, { rough: 0.44, metal: 0.08, doubleSide: true });
    const cape = new THREE.Mesh(
      new THREE.CylinderGeometry(wide ? 0.26 : 0.21, wide ? 0.50 : 0.43, wide ? 0.68 : 0.62, 18, 1, true, Math.PI * (wide ? 0.60 : 0.68), Math.PI * (wide ? 0.80 : 0.64)),
      capeM
    );
    cape.position.set(0, 0.25, -0.14);
    cape.rotation.x = 0.22;
    extras.add(cape);
    rig.capeMesh = cape;
  }

  // 헬퍼: 축구 유니폼 공통 V넥 + 등번호 + 반바지/스타킹 다리 파츠
  function addSoccerKit(numStr, badgeBg, badgeFg, sockColor, stripeColor) {
    // V넥 스포츠 칼라
    [-1, 1].forEach((s) => {
      const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.045, 0.04), trimM);
      vBar.position.set(s * 0.07, 0.495, 0.245);
      vBar.rotation.z = -s * 0.58;
      extras.add(vBar);
    });
    // 앞면 둥근 등번호 엠블럼!
    const numDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.125, 20),
      getJerseyNumberMat(numStr, badgeBg, badgeFg)
    );
    numDisc.position.set(0, 0.34, 0.352);
    extras.add(numDisc);
    // 반바지 허리밴드
    const shortsBand = new THREE.Mesh(new THREE.CylinderGeometry(0.328, 0.338, 0.075, 24), mat(st.pants, { rough: 0.48 }));
    shortsBand.position.y = 0.10;
    extras.add(shortsBand);
    // 다리: 반바지 아래 무릎(피부색) + 줄무늬 축구 스타킹!
    [rig.legExtrasL, rig.legExtrasR].forEach((le) => {
      const knee = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.07, 14), skinSockM);
      knee.position.y = -0.12;
      const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.102, 0.098, 0.11, 14), mat(sockColor, { rough: 0.45 }));
      sock.position.y = -0.185;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.101, 0.016, 8, 18), mat(stripeColor, { rough: 0.35 }));
      ring.rotation.x = Math.PI / 2;
      ring.position.y = -0.155;
      le.add(knee, sock, ring);
    });
  }

  switch (outfitId) {
    case 'armor_trainee': {
      // 1) 베이지 튜닉 복장: 고대 그리스 사선 토가 숄더 띠 + 갈색 밧줄 벨트 매듭!
      const sash = new THREE.Mesh(new THREE.TorusGeometry(0.335, 0.055, 10, 26), mat(0xD97706, { rough: 0.55 }));
      sash.position.set(0, 0.34, 0.01);
      sash.rotation.set(0.22, 0.1, 0.78);
      const rope = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.038, 8, 24), mat(0x92400E, { rough: 0.65 }));
      rope.rotation.x = Math.PI / 2;
      rope.position.y = 0.16;
      const knot = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.15, 6, 8), mat(0x92400E, { rough: 0.65 }));
      knot.position.set(0.12, 0.08, 0.33);
      knot.rotation.z = -0.25;
      extras.add(sash, rope, knot);
      break;
    }

    case 'armor_youth_soccer': {
      // 2) 하늘색 신전 축구 유니폼: #7 번호 + 흰 세로 스트라이프 + 하늘 줄무늬 스타킹!
      [-0.17, 0.17].forEach((x) => {
        const stp = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.36, 0.04), whiteM);
        stp.position.set(x, 0.33, 0.285);
        extras.add(stp);
      });
      addSoccerKit('7', '#0284C7', '#FFFFFF', 0xFFFFFF, 0x38BDF8);
      break;
    }

    case 'armor_bronze': {
      // 3) 청동 가슴갑옷: X자 흉갑 스트랩 + 로마식 붉은 치마 술(프테리게스) + 붉은 망토!
      [-1, 1].forEach((s) => {
        const xStrap = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.44, 0.05), mat(0x78350F, { rough: 0.5 }));
        xStrap.position.set(0, 0.36, 0.285);
        xStrap.rotation.z = s * 0.58;
        extras.add(xStrap);
        const pad = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), goldM);
        pad.scale.set(1.06, 0.76, 1.06);
        pad.position.set(s * 0.31, 0.50, 0);
        pad.rotation.z = -s * 0.26;
        extras.add(pad);
      });
      // 로마 전사 치마 술 6장
      for (let i = 0; i < 6; i++) {
        const a = -0.95 + (i / 5) * 1.9;
        const flap = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.17, 0.036), i % 2 ? mat(0xDC2626, { rough: 0.45 }) : goldM);
        flap.position.set(Math.sin(a) * 0.325, 0.05, Math.cos(a) * 0.325);
        flap.rotation.y = a;
        extras.add(flap);
      }
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.345, 0.085, 22), goldM);
      belt.position.y = 0.16;
      extras.add(belt);
      addCape(0xDC2626, false);
      break;
    }

    case 'armor_hermes': {
      // 4) 바람의 망토 복장: 목에 두른 두툼한 하늘색 바람 머플러(앞으로 길게 펄럭!) + 부츠 황금 날개!!
      const scarfM = mat(0x38BDF8, { rough: 0.38, emissive: 0x0284C7, emissiveIntensity: 0.12 });
      const neckWrap = new THREE.Mesh(new THREE.TorusGeometry(0.225, 0.075, 12, 24), scarfM);
      neckWrap.rotation.x = Math.PI / 2;
      neckWrap.position.y = 0.525;
      const tailFront = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.055), scarfM);
      tailFront.position.set(-0.18, 0.35, 0.285);
      tailFront.rotation.z = 0.28;
      const tailTip = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.07, 0.06), goldM);
      tailTip.position.set(-0.22, 0.20, 0.295);
      tailTip.rotation.z = 0.28;
      const sash = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.338, 0.08, 22), mat(0x0EA5E9, { rough: 0.38 }));
      sash.position.y = 0.17;
      extras.add(neckWrap, tailFront, tailTip, sash);
      // 양쪽 부츠 바깥쪽에 달린 황금 날개!
      [rig.legExtrasL, rig.legExtrasR].forEach((le, idx) => {
        const s = idx === 0 ? -1 : 1;
        const bw = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.22, 6), goldM);
        bw.position.set(s * 0.155, -0.22, 0.02);
        bw.rotation.z = -s * 1.15;
        le.add(bw);
      });
      addCape(0x38BDF8, false);
      break;
    }

    case 'armor_fire_soccer': {
      // 5) 붉은 에이스 축구 유니폼: #10 번호 + 노란 번개 사선 띠 + 불꽃 아대 + 검정 반바지·붉은 스타킹!
      const diag = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.04), goldM);
      diag.position.set(0, 0.34, 0.285);
      diag.rotation.z = 0.65;
      extras.add(diag);
      addSoccerKit('10', '#B91C1C', '#FEF08A', 0xEF4444, 0xFACC15);
      [rig.armExtrasL, rig.armExtrasR].forEach((ae) => {
        const wb = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.112, 0.07, 14), mat(0xFACC15, { emissive: 0xF97316, emissiveIntensity: 0.3 }));
        wb.position.y = -0.17;
        ae.add(wb);
      });
      break;
    }

    case 'armor_artemis': {
      // 6) 숲의 사냥꾼 망토: 초록 비대칭 어깨 케이프 + 은빛 초승달 브로치 + 등 뒤 화살통(화살 3개!)
      const leafM = mat(0x0F766E, { rough: 0.48 });
      const shawl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.38, 0.26, 20, 1, false), leafM);
      shawl.position.set(0, 0.44, 0);
      shawl.rotation.z = 0.18;
      const brooch = new THREE.Mesh(
        new THREE.TorusGeometry(0.08, 0.024, 8, 16, Math.PI * 1.35),
        mat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.55 })
      );
      brooch.position.set(0.16, 0.45, 0.305);
      brooch.rotation.z = Math.PI * 0.65;
      // 등 뒤 3D 가죽 화살통 + 왼쪽 어깨 위로 삐죽 나온 깃털 화살 3개!!
      const quiver = new THREE.Group();
      const qCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.085, 0.44, 12), mat(0x78350F, { rough: 0.58 }));
      quiver.add(qCyl);
      [-0.04, 0, 0.04].forEach((ax, i) => {
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.28, 8), mat(0xD97706));
        shaft.position.set(ax, 0.26, (i - 1) * 0.025);
        const fletch = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.10, 6), whiteM);
        fletch.position.set(ax, 0.40, (i - 1) * 0.025);
        quiver.add(shaft, fletch);
      });
      quiver.position.set(-0.24, 0.44, -0.26);
      quiver.rotation.z = 0.42;
      extras.add(shawl, brooch, quiver);
      addCape(0x0D9488, false);
      break;
    }

    case 'armor_hephaestus': {
      // 7) 강철 앞치마 갑옷: 정면 두꺼운 가죽·강철 대장장이 앞치마 + 리벳 + 용암 버클 + 강철 팔토시!
      const apronM = mat(0x7C2D12, { rough: 0.48, metal: 0.25 });
      const steelM = mat(0x64748B, { metal: 0.72, rough: 0.28 });
      const lavaM = mat(0xF97316, { emissive: 0xEA580C, emissiveIntensity: 0.75, rough: 0.2 });
      const apronTop = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.075), apronM);
      apronTop.position.set(0, 0.33, 0.31);
      const apronSkirt = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.075), apronM);
      apronSkirt.position.set(0, 0.06, 0.325);
      // 4개 강철 리벳 + 용암로 코어 버클
      [[-0.13, 0.44], [0.13, 0.44], [-0.15, 0.12], [0.15, 0.12]].forEach(([rx, ry]) => {
        const riv = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), steelM);
        riv.position.set(rx, ry, 0.355);
        extras.add(riv);
      });
      const forgeCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), lavaM);
      forgeCore.scale.set(1.2, 0.9, 0.5);
      forgeCore.position.set(0, 0.22, 0.365);
      // 어깨 끈 + 강철 팔토시
      [-0.14, 0.14].forEach((sx) => {
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 0.06), steelM);
        strap.position.set(sx, 0.51, 0.23);
        extras.add(strap);
      });
      [rig.armExtrasL, rig.armExtrasR].forEach((ae) => {
        const bracer = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.112, 0.11, 14), steelM);
        bracer.position.y = -0.15;
        ae.add(bracer);
      });
      extras.add(apronTop, apronSkirt, forgeCore);
      break;
    }

    case 'armor_poseidon': {
      // 8) 파도 비늘 갑옷: 위로 솟은 파도 지느러미 견갑 + 가슴 겹비늘 장갑 + 분홍 산호 허리띠!
      const finM = mat(0x38BDF8, { metal: 0.42, rough: 0.22, emissive: 0x0284C7, emissiveIntensity: 0.22 });
      const coralM = mat(0xFB7185, { rough: 0.36 });
      // 파도 지느러미 양어깨 견갑
      [-1, 1].forEach((s) => {
        const fin1 = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.34, 6), finM);
        fin1.position.set(s * 0.36, 0.56, 0.02);
        fin1.rotation.z = -s * 0.72;
        const fin2 = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.24, 6), goldM);
        fin2.position.set(s * 0.34, 0.45, 0.05);
        fin2.rotation.z = -s * 0.95;
        extras.add(fin1, fin2);
      });
      // 가슴 3단 반짝이 물고기 비늘!
      [[-0.11, 0.40], [0.11, 0.40], [0, 0.31], [-0.11, 0.23], [0.11, 0.23]].forEach(([sx, sy]) => {
        const sc = new THREE.Mesh(new THREE.SphereGeometry(0.082, 10, 10), finM);
        sc.scale.set(1.1, 0.85, 0.35);
        sc.position.set(sx, sy, 0.315);
        extras.add(sc);
      });
      const coralBelt = new THREE.Mesh(new THREE.TorusGeometry(0.335, 0.048, 10, 24), coralM);
      coralBelt.rotation.x = Math.PI / 2;
      coralBelt.position.y = 0.14;
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 14), emblemM);
      pearl.position.set(0, 0.14, 0.355);
      extras.add(coralBelt, pearl);
      addCape(0x0284C7, true);
      break;
    }

    case 'armor_athena': {
      // 9) 순백의 여신 전신갑옷: 우아한 하얀 플리츠 여신 스커트 + 황금 흉갑 + 가슴 황금 아이기스 방패 문장!
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.44, 0.26, 20), whiteM);
      skirt.position.y = 0.05;
      const skirtTrim = new THREE.Mesh(new THREE.TorusGeometry(0.435, 0.028, 8, 24), goldM);
      skirtTrim.rotation.x = Math.PI / 2;
      skirtTrim.position.y = -0.07;
      // 황금 아이기스 원형 방패 문장
      const aegis = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.045, 20), goldM);
      aegis.rotation.x = Math.PI / 2;
      aegis.position.set(0, 0.36, 0.31);
      const aegisGem = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 12), emblemM);
      aegisGem.position.set(0, 0.36, 0.338);
      // 여신 황금 어깨 견갑 + 황금 팔찌
      [-1, 1].forEach((s) => {
        const wingPad = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), goldM);
        wingPad.scale.set(1.12, 0.72, 1.0);
        wingPad.position.set(s * 0.30, 0.51, 0);
        wingPad.rotation.z = -s * 0.25;
        extras.add(wingPad);
      });
      [rig.armExtrasL, rig.armExtrasR].forEach((ae) => {
        const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.024, 8, 16), goldM);
        cuff.rotation.x = Math.PI / 2;
        cuff.position.y = -0.17;
        ae.add(cuff);
      });
      extras.add(skirt, skirtTrim, aegis, aegisGem);
      addCape(0x2563EB, true);
      break;
    }

    case 'armor_heracles': {
      // 10) 황금 근육 전사 갑옷: 네메아 사자 가죽 망토(앞가슴에 귀여운 사자 앞발 매듭!) + 챔프 벨트!
      const furM = mat(0xD97706, { rough: 0.62 });
      const maneM = mat(0x92400E, { rough: 0.65 });
      // 복슬복슬한 사자 가죽 어깨 망토 칼라
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 10), i % 2 ? furM : maneM);
        tuft.position.set(Math.sin(a) * 0.28, 0.52, Math.cos(a) * 0.24);
        extras.add(tuft);
      }
      // 앞가슴에 X자로 묶인 귀여운 사자 앞발 2개!
      [-1, 1].forEach((s) => {
        const paw = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.18, 8, 10), furM);
        paw.position.set(s * 0.13, 0.36, 0.31);
        paw.rotation.z = s * 0.68;
        extras.add(paw);
      });
      // 대형 황금 챔피언 벨트
      const champBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.345, 0.355, 0.125, 24), maneM);
      champBelt.position.y = 0.16;
      const sunBuckle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 16), goldM);
      sunBuckle.rotation.x = Math.PI / 2;
      sunBuckle.position.set(0, 0.16, 0.34);
      extras.add(champBelt, sunBuckle);
      addCape(0xD97706, true);
      break;
    }

    case 'armor_champ_soccer': {
      // 11) 별빛 챔피언 축구 유니폼: #1 챔피언 번호 + 양어깨 황금 별 견장 + 황금 챔피언 망토 + 골드 스타킹!
      addSoccerKit('1', '#1E3A8A', '#FACC15', 0x0F172A, 0xFACC15);
      [-1, 1].forEach((s) => {
        const ep = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.055, 0.14), goldM);
        ep.position.set(s * 0.29, 0.54, 0);
        ep.rotation.z = -s * 0.22;
        const stStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), emblemM);
        stStar.position.set(s * 0.31, 0.59, 0.02);
        extras.add(ep, stStar);
      });
      addCape(0xFACC15, true);
      break;
    }

    case 'armor_zeus': {
      // 12) 구름과 번개의 제왕 망토: 어깨 위 3D 뭉게구름 칼라 + 정면 로열 블루 망토 깃 + 가슴 번개 코어!
      const cloudM = mat(0xFFFFFF, { rough: 0.45, emissive: 0xE0F2FE, emissiveIntensity: 0.24 });
      const boltGlow = mat(0x38BDF8, { emissive: 0x38BDF8, emissiveIntensity: 0.78, rough: 0.12 });
      // 어깨를 감싸는 3D 구름 칼라 6송이!
      [
        [-0.32, 0.55, 0.06, 0.12],
        [-0.20, 0.55, 0.22, 0.105],
        [ 0.20, 0.55, 0.22, 0.105],
        [ 0.32, 0.55, 0.06, 0.12],
        [-0.24, 0.56, -0.18, 0.125],
        [ 0.24, 0.56, -0.18, 0.125]
      ].forEach(([cx, cy, cz, r]) => {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), cloudM);
        puff.position.set(cx, cy, cz);
        extras.add(puff);
      });
      // 정면 황금·로열블루 흉갑 깃 + 빛나는 지그재그 번개 코어!
      const bolt1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.17, 0.055), boltGlow);
      bolt1.position.set(-0.025, 0.41, 0.315);
      bolt1.rotation.z = -0.35;
      const bolt2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.17, 0.055), boltGlow);
      bolt2.position.set(0.025, 0.29, 0.318);
      bolt2.rotation.z = -0.35;
      // 황금 제왕 허리띠
      const royalBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.348, 0.095, 24), goldM);
      royalBelt.position.y = 0.16;
      const beltOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), boltGlow);
      beltOrb.position.set(0, 0.16, 0.355);
      extras.add(bolt1, bolt2, royalBelt, beltOrb);
      addCape(0x1D4ED8, true);
      break;
    }

    case 'armor_eros': {
      // 13) 사랑의 날개 튜닉: 분홍-흰 사랑의 리본 칼라 + 가슴 3D 하트 브로치 + 귀여운 미니 어깨 날개!
      const pinkM = mat(0xFB7185, { rough: 0.3, emissive: 0xEC4899, emissiveIntensity: 0.35 });
      const softPink = mat(0xFBCFE8, { rough: 0.38 });
      const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.048, 8, 22), pinkM);
      ribbon.rotation.x = Math.PI / 2;
      ribbon.position.y = 0.52;
      // 가슴 3D 하트 엠블럼!
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 10), pinkM);
      hl.position.set(-0.048, 0.36, 0.315);
      const hr = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 10), pinkM);
      hr.position.set(0.048, 0.36, 0.315);
      const hb = new THREE.Mesh(new THREE.ConeGeometry(0.098, 0.14, 8), pinkM);
      hb.rotation.z = Math.PI;
      hb.position.set(0, 0.28, 0.315);
      // 플리츠 분홍-화이트 스커트 + 황금 허리띠
      const tunicSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.42, 0.22, 20), softPink);
      tunicSkirt.position.y = 0.06;
      const gBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.335, 0.34, 0.07, 22), goldM);
      gBelt.position.y = 0.16;
      [-1, 1].forEach((s) => {
        const sw = new THREE.Mesh(new THREE.SphereGeometry(0.10, 10, 10), whiteM);
        sw.scale.set(1.3, 0.7, 0.55);
        sw.position.set(s * 0.32, 0.53, -0.02);
        sw.rotation.z = -s * 0.4;
        extras.add(sw);
      });
      extras.add(ribbon, hl, hr, hb, tunicSkirt, gBelt);
      addCape(0xF9A8D4, false);
      break;
    }

    case 'armor_ares': {
      // 14) 진홍빛 전쟁 갑옷: 가시 달린 대형 전쟁 견갑 + 붉은-흑철 흉갑 + 스파이크 전사 벨트!
      const darkIron = mat(0x1E293B, { metal: 0.78, rough: 0.28 });
      const crimsonM = mat(0xDC2626, { metal: 0.42, rough: 0.30, emissive: 0x991B1B, emissiveIntensity: 0.2 });
      [-1, 1].forEach((s) => {
        const pad = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.60), crimsonM);
        pad.scale.set(1.15, 0.85, 1.05);
        pad.position.set(s * 0.33, 0.50, 0);
        pad.rotation.z = -s * 0.25;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.26, 6), goldM);
        spike.position.set(s * 0.44, 0.62, 0);
        spike.rotation.z = -s * 0.78;
        extras.add(pad, spike);
      });
      // X자 흑철·황금 흉갑 + 중앙 화염 문장
      [-1, 1].forEach((s) => {
        const plate = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.42, 0.055), darkIron);
        plate.position.set(0, 0.35, 0.295);
        plate.rotation.z = s * 0.56;
        extras.add(plate);
      });
      const warCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), mat(0xF97316, { emissive: 0xEA580C, emissiveIntensity: 0.7 }));
      warCore.scale.set(1.0, 1.2, 0.45);
      warCore.position.set(0, 0.36, 0.335);
      // 스파이크 벨트 + 흑철 팔토시
      const wBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.345, 0.355, 0.10, 22), darkIron);
      wBelt.position.y = 0.16;
      [-0.20, 0, 0.20].forEach((sx) => {
        const stud = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.09, 6), goldM);
        stud.rotation.x = Math.PI / 2;
        stud.position.set(sx, 0.16, 0.37);
        extras.add(stud);
      });
      [rig.armExtrasL, rig.armExtrasR].forEach((ae) => {
        const bracer = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.112, 0.11, 14), darkIron);
        bracer.position.y = -0.15;
        ae.add(bracer);
      });
      extras.add(warCore, wBelt);
      addCape(0xB91C1C, true);
      break;
    }

    case 'armor_hades': {
      // 15) 명계 불꽃 제왕 망토: 어깨를 감싸는 청보라 3D 영혼불꽃 칼라 + 황금-보라 제왕 흉갑 + 명계 브로치!
      const obsidianM = mat(0x1E1B4B, { metal: 0.58, rough: 0.28 });
      const violetM = mat(0x7C3AED, { metal: 0.35, rough: 0.22, emissive: 0x6D28D9, emissiveIntensity: 0.55 });
      const soulCyan = mat(0x38BDF8, { emissive: 0x38BDF8, emissiveIntensity: 0.85, rough: 0.12 });
      // 목 뒤로 높이 솟은 명계 제왕 깃 칼라 + 불꽃 뿔!
      const collar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.38, 0.28, 0.26, 18, 1, true, Math.PI * 0.65, Math.PI * 0.70),
        obsidianM
      );
      collar.position.set(0, 0.56, -0.04);
      extras.add(collar);
      [-1, 1].forEach((s) => {
        const flamePad = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.36, 6), violetM);
        flamePad.position.set(s * 0.35, 0.56, 0.02);
        flamePad.rotation.z = -s * 0.68;
        const innerF = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.24, 6), soulCyan);
        innerF.position.set(s * 0.38, 0.62, 0.06);
        innerF.rotation.z = -s * 0.58;
        extras.add(flamePad, innerF);
      });
      // 정면 황금-보라 명계 보석 문장 + 어둠 허리띠
      const clasp = new THREE.Mesh(new THREE.OctahedronGeometry(0.115, 0), soulCyan);
      clasp.scale.set(0.9, 1.25, 0.45);
      clasp.position.set(0, 0.36, 0.325);
      const claspRim = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.024, 8, 18), goldM);
      claspRim.position.set(0, 0.36, 0.325);
      const hBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.342, 0.35, 0.095, 24), violetM);
      hBelt.position.y = 0.16;
      const beltGem = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 12), soulCyan);
      beltGem.position.set(0, 0.16, 0.355);
      extras.add(clasp, claspRim, hBelt, beltGem);
      addCape(0x312E81, true);
      break;
    }

    case 'armor_lubu': {
      [-1, 1].forEach((s) => {
        const pad = new THREE.Mesh(new THREE.SphereGeometry(0.175, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), goldM);
        pad.position.set(s * 0.33, 0.50, 0);
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.05), goldM);
        strap.position.set(0, 0.35, 0.295);
        strap.rotation.z = s * 0.55;
        extras.add(pad, strap);
      });
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.345, 0.355, 0.10, 22), mat(0x1E293B, { metal: 0.7 }));
      belt.position.y = 0.16;
      extras.add(belt);
      addCape(0x991B1B, true);
      break;
    }
    case 'armor_guanyu': {
      const jadeM = mat(0x10B981, { metal: 0.45, rough: 0.24 });
      [-1, 1].forEach((s) => {
        const pad = new THREE.Mesh(new THREE.SphereGeometry(0.165, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), goldM);
        pad.position.set(s * 0.32, 0.50, 0);
        extras.add(pad);
      });
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.05, 18), jadeM);
      plate.rotation.x = Math.PI / 2;
      plate.position.set(0, 0.36, 0.31);
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.345, 0.355, 0.10, 22), goldM);
      belt.position.y = 0.16;
      extras.add(plate, belt);
      addCape(0x065F46, true);
      break;
    }
    case 'armor_liubei': {
      const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.44, 0.26, 20), mat(0x991B1B, { rough: 0.36 }));
      robe.position.y = 0.05;
      const sash = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.44, 0.05), goldM);
      sash.position.set(0, 0.35, 0.295);
      sash.rotation.z = 0.55;
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.342, 0.35, 0.095, 22), goldM);
      belt.position.y = 0.16;
      extras.add(robe, sash, belt);
      addCape(0xFACC15, true);
      break;
    }
    case 'armor_zhangfei': {
      const darkM = mat(0x0F172A, { metal: 0.76, rough: 0.28 });
      [-1, 1].forEach((s) => {
        const pad = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), darkM);
        pad.position.set(s * 0.34, 0.50, 0);
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.24, 6), goldM);
        spike.position.set(s * 0.45, 0.62, 0);
        spike.rotation.z = -s * 0.75;
        extras.add(pad, spike);
      });
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.36, 0.11, 22), goldM);
      belt.position.y = 0.16;
      extras.add(belt);
      addCape(0x7F1D1D, true);
      break;
    }
    case 'armor_zhaoyun': {
      const silverM = mat(0xE2E8F0, { metal: 0.78, rough: 0.2 });
      [-1, 1].forEach((s) => {
        const pad = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), silverM);
        pad.position.set(s * 0.31, 0.50, 0);
        extras.add(pad);
      });
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), emblemM);
      gem.position.set(0, 0.36, 0.325);
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.348, 0.09, 22), mat(0x0284C7, { rough: 0.35 }));
      belt.position.y = 0.16;
      extras.add(gem, belt);
      addCape(0x0EA5E9, true);
      break;
    }
    case 'armor_huangzhong': {
      const furM = mat(0x92400E, { rough: 0.6 });
      const shawl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.38, 0.22, 18), furM);
      shawl.position.set(0, 0.46, 0);
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.348, 0.095, 22), goldM);
      belt.position.y = 0.16;
      extras.add(shawl, belt);
      addCape(0xB45309, false);
      break;
    }
    case 'armor_zhugeliang': {
      const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.45, 0.28, 20), whiteM);
      robe.position.y = 0.05;
      const trim = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.028, 8, 24), mat(0x0284C7, { rough: 0.35 }));
      trim.rotation.x = Math.PI / 2;
      trim.position.y = -0.07;
      const yinyang = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 18), goldM);
      yinyang.rotation.x = Math.PI / 2;
      yinyang.position.set(0, 0.36, 0.31);
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.335, 0.342, 0.085, 22), mat(0x1E293B, { rough: 0.4 }));
      belt.position.y = 0.16;
      extras.add(robe, trim, yinyang, belt);
      addCape(0x38BDF8, true);
      break;
    }
    case 'armor_caocao': {
      const royalM = mat(0x312E81, { metal: 0.62, rough: 0.26 });
      [-1, 1].forEach((s) => {
        const pad = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), goldM);
        pad.position.set(s * 0.32, 0.50, 0);
        extras.add(pad);
      });
      const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.105, 0), emblemM);
      crest.position.set(0, 0.36, 0.33);
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.345, 0.352, 0.10, 22), royalM);
      belt.position.y = 0.16;
      extras.add(crest, belt);
      addCape(0x6D28D9, true);
      break;
    }
    case 'armor_xiahoudun': {
      const ironM = mat(0x1E293B, { metal: 0.78, rough: 0.28 });
      [-1, 1].forEach((s) => {
        const pad = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), ironM);
        pad.position.set(s * 0.33, 0.50, 0);
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.05), mat(0xDC2626, { rough: 0.4 }));
        strap.position.set(0, 0.35, 0.295);
        strap.rotation.z = s * 0.55;
        extras.add(pad, strap);
      });
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.345, 0.355, 0.10, 22), goldM);
      belt.position.y = 0.16;
      extras.add(belt);
      addCape(0x991B1B, true);
      break;
    }
    case 'armor_machao': {
      const silverM = mat(0xE2E8F0, { metal: 0.78, rough: 0.2 });
      [-1, 1].forEach((s) => {
        const pad = new THREE.Mesh(new THREE.SphereGeometry(0.165, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), silverM);
        pad.position.set(s * 0.32, 0.50, 0);
        extras.add(pad);
      });
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.348, 0.095, 22), goldM);
      belt.position.y = 0.16;
      extras.add(belt);
      addCape(0xE2E8F0, true);
      break;
    }
    case 'armor_xuzhu': {
      const sash = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.06, 10, 24), mat(0x78350F, { rough: 0.6 }));
      sash.position.set(0, 0.34, 0.01);
      sash.rotation.set(0.22, 0.1, 0.78);
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.36, 0.12, 22), mat(0x451A03, { rough: 0.55 }));
      belt.position.y = 0.16;
      const buckle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 16), goldM);
      buckle.rotation.x = Math.PI / 2;
      buckle.position.set(0, 0.16, 0.35);
      extras.add(sash, belt, buckle);
      break;
    }
    case 'armor_zhouyu': {
      [-1, 1].forEach((s) => {
        const pad = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), goldM);
        pad.position.set(s * 0.32, 0.50, 0);
        extras.add(pad);
      });
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), emblemM);
      gem.position.set(0, 0.36, 0.325);
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.348, 0.095, 22), whiteM);
      belt.position.y = 0.16;
      extras.add(gem, belt);
      addCape(0xF97316, true);
      break;
    }
    default: {
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.335, 0.345, 0.09, 22), trimM);
      belt.position.y = 0.17;
      extras.add(belt);
      break;
    }
  }
}

/* --------------------- 12종 3D 투구 빌더 (동글 2등신 headGroup 로컬 좌표, 머리중심 y=0.50, r=0.56) --------------------- */
function buildHelmet3D(helmetId) {
  const g = new THREE.Group();
  g.name = 'CustomHelmet3D';

  const goldM = mat(0xFACC15, { metal: 0.72, rough: 0.22, emissive: 0xB45309, emissiveIntensity: 0.08 });
  const silverM = mat(0xE2E8F0, { metal: 0.78, rough: 0.2 });
  const bronzeM = mat(0xD97706, { metal: 0.65, rough: 0.28 });
  const whiteM = mat(0xFFFFFF, { metal: 0.04, rough: 0.32 });
  const redM = mat(0xEF4444, { metal: 0.08, rough: 0.38 });
  const cyanGlow = mat(0x38BDF8, { metal: 0.18, rough: 0.14, emissive: 0x38BDF8, emissiveIntensity: 0.65 });
  const fireGlow = mat(0xF97316, { metal: 0.08, rough: 0.22, emissive: 0xF97316, emissiveIntensity: 0.58 });

  const addHood = (c, rimC) => {
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.62, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.44), mat(c, { rough: 0.44 }));
    h.scale.set(1.06, 0.96, 1.03);
    h.position.y = 0.62;
    g.add(h);
    if (rimC) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.57, 0.045, 8, 26), mat(rimC, { rough: 0.4 }));
      r.rotation.x = Math.PI / 2;
      r.position.y = 0.80;
      g.add(r);
    }
  };

  switch (helmetId) {
    case 'helm_trainee': {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.605, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.40), mat(0x9A5016, { rough: 0.52, metal: 0.08 }));
      cap.scale.set(1.06, 0.96, 1.03);
      cap.position.y = 0.62;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.052, 10, 28), bronzeM);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.80;
      const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), goldM);
      rivet.position.set(0, 0.82, 0.57);
      g.add(cap, rim, rivet);
      break;
    }
    case 'helm_youth_soccer': {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.08, 12, 28), whiteM);
      band.rotation.x = Math.PI / 2;
      band.position.y = 0.83;
      const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.565, 0.03, 8, 28), mat(0x0EA5E9, { rough: 0.32 }));
      stripe.rotation.x = Math.PI / 2;
      stripe.position.y = 0.83;
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.105, 0), goldM);
      gem.position.set(0, 0.85, 0.59);
      g.add(band, stripe, gem);
      break;
    }
    case 'helm_bronze': {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.61, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), bronzeM);
      dome.scale.set(1.06, 0.96, 1.03);
      dome.position.y = 0.62;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.57, 0.048, 10, 28), goldM);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.80;
      const crest = new THREE.Mesh(new THREE.TorusGeometry(0.40, 0.11, 12, 20, Math.PI * 1.1), redM);
      crest.rotation.y = Math.PI / 2;
      crest.position.set(0, 1.01, -0.02);
      g.add(dome, rim, crest);
      break;
    }
    case 'helm_hermes': {
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.80, 0.072, 28), goldM);
      brim.position.y = 0.90;
      const crown = new THREE.Mesh(new THREE.SphereGeometry(0.52, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), goldM);
      crown.position.y = 0.90;
      [-1, 1].forEach((side) => {
        const wing = new THREE.Group();
        for (let i = 0; i < 3; i++) {
          const feather = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.24 - i * 0.035, 8, 12), whiteM);
          feather.position.set(side * (0.14 + i * 0.08), 0.11 - i * 0.06, -i * 0.07);
          feather.rotation.z = -side * (0.62 + i * 0.16);
          wing.add(feather);
        }
        wing.position.set(side * 0.54, 1.00, 0.02);
        g.add(wing);
      });
      g.add(brim, crown);
      break;
    }
    case 'helm_fire_soccer': {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.085, 12, 26), redM);
      band.rotation.x = Math.PI / 2;
      band.position.y = 0.83;
      for (let i = -2; i <= 2; i++) {
        const flame = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34 - Math.abs(i) * 0.05, 10), i === 0 ? goldM : fireGlow);
        const ang = i * 0.38;
        flame.position.set(Math.sin(ang) * 0.44, 1.02 + (2 - Math.abs(i)) * 0.04, Math.cos(ang) * 0.44);
        flame.rotation.z = -ang * 0.5;
        g.add(flame);
      }
      g.add(band);
      break;
    }
    case 'helm_artemis': {
      const tiara = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.055, 10, 26), silverM);
      tiara.rotation.x = Math.PI / 2;
      tiara.position.y = 0.85;
      const moon = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.068, 10, 22, Math.PI * 1.35), mat(0xFEF08A, { metal: 0.42, rough: 0.18, emissive: 0xFACC15, emissiveIntensity: 0.48 }));
      moon.position.set(0, 1.12, 0.44);
      moon.rotation.z = Math.PI * 0.65;
      g.add(tiara, moon);
      break;
    }
    case 'helm_hephaestus': {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.61, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), mat(0x475569, { metal: 0.68, rough: 0.32 }));
      dome.scale.set(1.06, 0.96, 1.03);
      dome.position.y = 0.62;
      [-0.21, 0.21].forEach((x) => {
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.04, 10, 20), bronzeM);
        rim.position.set(x, 0.88, 0.50);
        const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.05, 16), mat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.65, rough: 0.14 }));
        lens.rotation.x = Math.PI / 2;
        lens.position.set(x, 0.88, 0.49);
        g.add(rim, lens);
      });
      g.add(dome);
      break;
    }
    case 'helm_poseidon': {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.49, 0.22, 20), goldM);
      base.position.y = 0.98;
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 8), goldM);
        spike.position.set(Math.sin(a) * 0.44, 1.21, Math.cos(a) * 0.44);
        g.add(spike);
      }
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 16), cyanGlow);
      pearl.position.set(0, 1.03, 0.51);
      const coralM = mat(0xFB7185, { rough: 0.36 });
      [-1, 1].forEach((s) => {
        const branch = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.26, 6, 10), coralM);
        branch.position.set(s * 0.54, 1.12, 0);
        branch.rotation.z = -s * 0.45;
        g.add(branch);
      });
      g.add(base, pearl);
      break;
    }
    case 'helm_athena': {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.61, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.41), goldM);
      dome.scale.set(1.06, 0.96, 1.03);
      dome.position.y = 0.62;
      const plume = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.10, 10, 20, Math.PI * 1.08), mat(0x2563EB, { rough: 0.32 }));
      plume.rotation.y = Math.PI / 2;
      plume.position.set(0, 1.04, -0.04);
      [-0.16, 0.16].forEach((x) => {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 14), cyanGlow);
        eye.position.set(x, 0.93, 0.47);
        g.add(eye);
      });
      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.15, 6), mat(0xF97316, { rough: 0.32 }));
      beak.rotation.x = Math.PI;
      beak.position.set(0, 0.85, 0.54);
      g.add(dome, plume, beak);
      break;
    }
    case 'helm_heracles': {
      const maneM = mat(0xD97706, { rough: 0.5 });
      const goldFur = mat(0xFACC15, { rough: 0.42 });
      const hood = new THREE.Mesh(new THREE.SphereGeometry(0.62, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.44), maneM);
      hood.scale.set(1.06, 0.96, 1.03);
      hood.position.y = 0.62;
      [-0.42, 0.42].forEach((x) => {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 14), goldFur);
        ear.position.set(x, 1.10, 0.08);
        g.add(ear);
      });
      const snout = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 12), goldFur);
      snout.scale.set(1.2, 0.72, 0.85);
      snout.position.set(0, 0.98, 0.46);
      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), mat(0x78350F, { rough: 0.36 }));
      nose.position.set(0, 0.98, 0.64);
      g.add(hood, snout, nose);
      break;
    }
    case 'helm_champ_soccer': {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.07, 10, 28), goldM);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.90;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), goldM);
        leaf.scale.set(0.65, 1.45, 0.36);
        leaf.position.set(Math.sin(a) * 0.58, 1.00, Math.cos(a) * 0.58);
        leaf.rotation.y = a;
        leaf.rotation.z = 0.28;
        g.add(leaf);
      }
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), mat(0xFEF08A, { metal: 0.55, rough: 0.14, emissive: 0xFACC15, emissiveIntensity: 0.58 }));
      star.position.set(0, 1.18, 0.40);
      g.add(ring, star);
      break;
    }
    case 'helm_zeus': {
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.50, 0.24, 16), goldM);
      crown.position.y = 0.98;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const ray = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.38, 6), i % 2 === 0 ? cyanGlow : goldM);
        ray.position.set(Math.sin(a) * 0.46, 1.25, Math.cos(a) * 0.46);
        g.add(ray);
      }
      const bolt = new THREE.Mesh(new THREE.ConeGeometry(0.105, 0.44, 4), cyanGlow);
      bolt.position.set(0, 1.29, 0.49);
      bolt.rotation.z = 0.25;
      g.add(crown, bolt);
      break;
    }
    case 'helm_eros': {
      // 황금 하트 월계관: 황금 잎사귀 왕관 + 정면 빛나는 3D 핑크 하트 보석!
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.055, 10, 28), goldM);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.88;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 8), goldM);
        leaf.scale.set(0.65, 1.4, 0.35);
        leaf.position.set(Math.sin(a) * 0.57, 0.96, Math.cos(a) * 0.57);
        leaf.rotation.y = a;
        leaf.rotation.z = 0.25;
        g.add(leaf);
      }
      const pinkHeartM = mat(0xFB7185, { emissive: 0xEC4899, emissiveIntensity: 0.65, rough: 0.18 });
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 12), pinkHeartM);
      hl.position.set(-0.07, 1.15, 0.45);
      const hr = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 12), pinkHeartM);
      hr.position.set(0.07, 1.15, 0.45);
      const hb = new THREE.Mesh(new THREE.ConeGeometry(0.145, 0.19, 8), pinkHeartM);
      hb.rotation.z = Math.PI;
      hb.position.set(0, 1.03, 0.45);
      g.add(ring, hl, hr, hb);
      break;
    }
    case 'helm_ares': {
      // 붉은 뿔 전쟁 투구: 흑철·진홍 전쟁 투구 + 양옆 곡선 황금 뿔 + 거대한 진홍 깃털!
      const darkSteel = mat(0x1E293B, { metal: 0.78, rough: 0.28 });
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.615, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), darkSteel);
      dome.scale.set(1.06, 0.96, 1.03);
      dome.position.y = 0.62;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.57, 0.05, 10, 28), goldM);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.80;
      const crest = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.115, 12, 20, Math.PI * 1.15), redM);
      crest.rotation.y = Math.PI / 2;
      crest.position.set(0, 1.04, -0.02);
      [-1, 1].forEach((s) => {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.44, 8), goldM);
        horn.position.set(s * 0.56, 1.08, 0.08);
        horn.rotation.z = -s * 0.52;
        g.add(horn);
      });
      g.add(dome, rim, crest);
      break;
    }
    case 'helm_hades': {
      // 명계의 어둠 왕관: 흑요석-보라 뾰족 제왕관 + 중앙 푸른 영혼 불꽃 보석!
      const obsidianM = mat(0x1E1B4B, { metal: 0.72, rough: 0.22 });
      const violetGlow = mat(0xA855F7, { metal: 0.35, rough: 0.16, emissive: 0x7C3AED, emissiveIntensity: 0.72 });
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.50, 0.24, 18), obsidianM);
      base.position.y = 0.98;
      const trim = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.04, 8, 24), violetGlow);
      trim.rotation.x = Math.PI / 2;
      trim.position.y = 0.90;
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const spire = new THREE.Mesh(new THREE.ConeGeometry(0.095, i === 0 ? 0.48 : 0.36, 6), i === 0 ? cyanGlow : obsidianM);
        spire.position.set(Math.sin(a) * 0.46, 1.24 + (i === 0 ? 0.05 : 0), Math.cos(a) * 0.46);
        g.add(spire);
      }
      const soulGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.145, 0), cyanGlow);
      soulGem.scale.set(0.85, 1.25, 0.65);
      soulGem.position.set(0, 1.05, 0.51);
      g.add(base, trim, soulGem);
      break;
    }
    case 'helm_lubu': {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.50, 0.22, 18), goldM);
      base.position.y = 0.97;
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), redM);
      gem.position.set(0, 0.99, 0.52);
      [-1, 1].forEach((s) => {
        const p1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.58, 8, 12), redM);
        p1.position.set(s * 0.46, 1.38, -0.04);
        p1.rotation.z = -s * 0.62;
        const p2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.34, 8, 10), goldM);
        p2.position.set(s * 0.72, 1.54, -0.10);
        p2.rotation.z = -s * 1.05;
        g.add(p1, p2);
      });
      g.add(base, gem);
      break;
    }
    case 'helm_guanyu': {
      const jadeM = mat(0x047857, { metal: 0.35, rough: 0.32 });
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.61, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), jadeM);
      dome.scale.set(1.06, 0.96, 1.03);
      dome.position.y = 0.62;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.57, 0.05, 10, 28), goldM);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.80;
      const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), goldM);
      crest.position.set(0, 0.96, 0.55);
      g.add(dome, rim, crest);
      break;
    }
    case 'helm_liubei': {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.50, 0.24, 18), goldM);
      base.position.y = 0.98;
      const board = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.06, 0.54), mat(0x991B1B, { rough: 0.35 }));
      board.position.y = 1.12;
      [-0.24, 0, 0.24].forEach((x) => {
        const bead = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), cyanGlow);
        bead.position.set(x, 1.02, 0.30);
        g.add(bead);
      });
      g.add(base, board);
      break;
    }
    case 'helm_zhangfei': {
      const darkM = mat(0x1E293B, { metal: 0.78, rough: 0.28 });
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.615, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), darkM);
      dome.scale.set(1.06, 0.96, 1.03);
      dome.position.y = 0.62;
      [-1, 1].forEach((s) => {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.42, 8), goldM);
        horn.position.set(s * 0.55, 1.08, 0.06);
        horn.rotation.z = -s * 0.5;
        g.add(horn);
      });
      g.add(dome);
      break;
    }
    case 'helm_zhaoyun': {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.61, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.41), silverM);
      dome.scale.set(1.06, 0.96, 1.03);
      dome.position.y = 0.62;
      const plume = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.42, 8), cyanGlow);
      plume.position.set(0, 1.24, -0.04);
      g.add(dome, plume);
      break;
    }
    case 'helm_huangzhong': {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.555, 0.065, 10, 28), redM);
      band.rotation.x = Math.PI / 2;
      band.position.y = 0.83;
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.06), goldM);
      plate.position.set(0, 0.84, 0.56);
      g.add(band, plate);
      break;
    }
    case 'helm_zhugeliang': {
      const capM = mat(0x1E293B, { rough: 0.45 });
      const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 0.34, 6), capM);
      hat.position.y = 0.98;
      const trim = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.038, 8, 24), goldM);
      trim.rotation.x = Math.PI / 2;
      trim.position.y = 0.83;
      const jade = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), cyanGlow);
      jade.position.set(0, 0.96, 0.50);
      g.add(hat, trim, jade);
      break;
    }
    case 'helm_caocao': {
      const obsidianM = mat(0x1E1B4B, { metal: 0.72, rough: 0.24 });
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.50, 0.24, 18), obsidianM);
      crown.position.y = 0.98;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.045, 8, 24), goldM);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.90;
      const crest = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.38, 6), goldM);
      crest.position.set(0, 1.24, 0.38);
      g.add(crown, rim, crest);
      break;
    }
    case 'helm_xiahoudun': {
      const ironM = mat(0x334155, { metal: 0.78, rough: 0.28 });
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.61, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), ironM);
      dome.scale.set(1.06, 0.96, 1.03);
      dome.position.y = 0.62;
      const fang = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.38, 6), redM);
      fang.position.set(0, 1.22, 0.22);
      g.add(dome, fang);
      break;
    }
    case 'helm_machao': {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.61, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), silverM);
      dome.scale.set(1.06, 0.96, 1.03);
      dome.position.y = 0.62;
      [-0.38, 0.38].forEach((x) => {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), goldM);
        ear.position.set(x, 1.10, 0.08);
        g.add(ear);
      });
      g.add(dome);
      break;
    }
    case 'helm_xuzhu': {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.555, 0.068, 10, 28), mat(0x451A03, { rough: 0.5 }));
      band.rotation.x = Math.PI / 2;
      band.position.y = 0.83;
      [-0.24, 0, 0.24].forEach((x) => {
        const stud = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), silverM);
        stud.position.set(x, 0.84, 0.55);
        g.add(stud);
      });
      g.add(band);
      break;
    }
    case 'helm_zhouyu': {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.48, 0.20, 18), goldM);
      base.position.y = 0.96;
      const ruby = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), fireGlow);
      ruby.position.set(0, 0.98, 0.50);
      g.add(base, ruby);
      break;
    }
    case 'helm_dino_tyranno': {
      addHood(0x16A34A, 0x86EFAC);
      [-0.24, -0.08, 0.08, 0.24].forEach((x) => {
        const t = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.13, 5), whiteM);
        t.rotation.x = Math.PI;
        t.position.set(x, 0.77, 0.56);
        g.add(t);
      });
      [-0.22, 0.22].forEach((x) => {
        const e = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), goldM);
        e.position.set(x, 1.02, 0.44);
        g.add(e);
      });
      break;
    }
    case 'helm_dino_spino': {
      addHood(0xB91C1C, 0x1E293B);
      const sail = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.06, 18, 1, false, 0, Math.PI), fireGlow);
      sail.rotation.z = Math.PI / 2;
      sail.rotation.y = Math.PI / 2;
      sail.position.set(0, 1.04, -0.04);
      g.add(sail);
      break;
    }
    case 'helm_dino_triceratops': {
      addHood(0xB45309, 0xFDE68A);
      const frill = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.58, 0.07, 18, 1, false, -Math.PI * 0.4, Math.PI * 0.8), mat(0x92400E, { rough: 0.45 }));
      frill.rotation.x = 0.45;
      frill.position.set(0, 1.06, -0.18);
      [-0.26, 0.26].forEach((x) => {
        const h = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.44, 8), whiteM);
        h.rotation.x = Math.PI * 0.36;
        h.position.set(x, 0.98, 0.58);
        g.add(h);
      });
      const noseH = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.22, 8), whiteM);
      noseH.rotation.x = Math.PI * 0.32;
      noseH.position.set(0, 0.86, 0.62);
      g.add(frill, noseH);
      break;
    }
    case 'helm_dino_stegosaurus': {
      addHood(0x0D9488, 0x99F6E4);
      [-0.32, -0.12, 0.08, 0.28].forEach((z, i) => {
        const p = new THREE.Mesh(new THREE.OctahedronGeometry(0.14 - Math.abs(i - 1.5) * 0.015, 0), fireGlow);
        p.scale.set(0.35, 1.25, 1.0);
        p.position.set(0, 1.18 - Math.abs(z) * 0.22, z);
        g.add(p);
      });
      break;
    }
    case 'helm_dino_pteranodon': {
      addHood(0x0284C7, 0xBAE6FD);
      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.52, 6), fireGlow);
      beak.rotation.x = Math.PI * 0.48;
      beak.position.set(0, 0.88, 0.68);
      const crest = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.54, 6), mat(0x0369A1));
      crest.rotation.x = -Math.PI * 0.42;
      crest.position.set(0, 1.10, -0.56);
      g.add(beak, crest);
      break;
    }
    case 'helm_dino_ankylosaurus': {
      addHood(0x4D7C0F, 0xD9F99D);
      [-1, 1].forEach((s) => {
        [0.14, -0.14].forEach((z) => {
          const sp = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.28, 6), whiteM);
          sp.position.set(s * 0.62, 0.92, z);
          sp.rotation.z = -s * 1.1;
          g.add(sp);
        });
      });
      break;
    }
    case 'helm_dino_parasauro': {
      addHood(0x7E22CE, 0xE9D5FF);
      const tube = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.56, 8, 12), redM);
      tube.rotation.x = -0.78;
      tube.position.set(0, 1.16, -0.24);
      g.add(tube);
      break;
    }
    case 'helm_dino_brachio': {
      addHood(0x10B981, 0xA7F3D0);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.12, 0.46, 12), mat(0x10B981));
      neck.position.set(0, 1.24, 0.08);
      const miniHead = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), mat(0x34D399));
      miniHead.scale.set(0.9, 0.85, 1.3);
      miniHead.position.set(0, 1.48, 0.14);
      g.add(neck, miniHead);
      break;
    }
    case 'helm_animal_whitetiger': {
      addHood(0xF8FAFC, 0x1E293B);
      [-0.40, 0.40].forEach((x) => {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), whiteM);
        ear.position.set(x, 1.08, 0.08);
        g.add(ear);
      });
      const wang = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.04), redM);
      wang.position.set(0, 0.94, 0.56);
      g.add(wang);
      break;
    }
    case 'helm_animal_stag': {
      addHood(0x92400E, 0xFDE68A);
      [-1, 1].forEach((s) => {
        const main = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.048, 0.54, 8), goldM);
        main.position.set(s * 0.34, 1.24, 0.04);
        main.rotation.z = -s * 0.42;
        const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.035, 0.28, 8), goldM);
        branch.position.set(s * 0.26, 1.32, 0.06);
        branch.rotation.z = s * 0.35;
        g.add(main, branch);
      });
      break;
    }
    case 'helm_animal_shark': {
      addHood(0x0284C7, 0xE0F2FE);
      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 6), mat(0x0369A1));
      fin.rotation.x = -0.35;
      fin.position.set(0, 1.24, -0.06);
      [-0.22, -0.07, 0.07, 0.22].forEach((x) => {
        const t = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.11, 4), whiteM);
        t.rotation.x = Math.PI;
        t.position.set(x, 0.77, 0.56);
        g.add(t);
      });
      g.add(fin);
      break;
    }
    case 'helm_animal_octopus': {
      addHood(0xEA580C, 0xFDBA74);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.34, 6, 10), mat(0xF97316));
        leg.position.set(Math.sin(a) * 0.56, 0.72, Math.cos(a) * 0.56);
        leg.rotation.z = -Math.sin(a) * 0.35;
        g.add(leg);
      }
      break;
    }
    case 'helm_animal_fox': {
      addHood(0xEA580C, 0xFFF7ED);
      [-1, 1].forEach((s) => {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.38, 6), mat(0xEA580C));
        ear.position.set(s * 0.38, 1.16, 0.06);
        ear.rotation.z = -s * 0.28;
        g.add(ear);
      });
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), redM);
      orb.position.set(0, 0.92, 0.56);
      g.add(orb);
      break;
    }
    case 'helm_animal_panda': {
      addHood(0xFFFFFF, 0x1E293B);
      const blackM = mat(0x1E293B);
      [-0.42, 0.42].forEach((x) => {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), blackM);
        ear.position.set(x, 1.08, 0.06);
        g.add(ear);
      });
      const leaf = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.22, 6, 8), mat(0x22C55E));
      leaf.position.set(0.54, 0.96, 0.22);
      leaf.rotation.z = -0.65;
      g.add(leaf);
      break;
    }
    case 'helm_animal_elephant': {
      addHood(0x94A3B8, 0xE2E8F0);
      [-1, 1].forEach((s) => {
        const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.06, 16), mat(0x94A3B8));
        ear.rotation.x = Math.PI / 2;
        ear.position.set(s * 0.64, 0.86, 0.02);
        g.add(ear);
      });
      const trunk = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.065, 8, 16, Math.PI * 1.1), mat(0x94A3B8));
      trunk.rotation.y = Math.PI / 2;
      trunk.position.set(0, 0.96, 0.58);
      g.add(trunk);
      break;
    }
    case 'helm_animal_parrot': {
      addHood(0xDC2626, 0xFACC15);
      [-0.14, 0, 0.14].forEach((x, idx) => {
        const f = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.34, 6), idx === 1 ? goldM : cyanGlow);
        f.position.set(x, 1.22, 0.04);
        f.rotation.z = -x * 1.2;
        g.add(f);
      });
      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 6), goldM);
      beak.rotation.x = Math.PI * 0.68;
      beak.position.set(0, 0.84, 0.60);
      g.add(beak);
      break;
    }
    case 'helm_animal_frog': {
      addHood(0x4ADE80, 0xBBF7D0);
      [-0.32, 0.32].forEach((x) => {
        const eyeBall = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), mat(0x4ADE80));
        eyeBall.position.set(x, 1.12, 0.24);
        const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), mat(0x1E293B));
        pupil.position.set(x, 1.14, 0.37);
        g.add(eyeBall, pupil);
      });
      break;
    }
    case 'helm_animal_rabbit': {
      addHood(0xFFFFFF, 0xFBCFE8);
      const earL = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.44, 8, 12), whiteM);
      earL.position.set(-0.26, 1.28, 0.04);
      const earR = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.36, 8, 12), whiteM);
      earR.position.set(0.32, 1.16, 0.12);
      earR.rotation.z = -0.85;
      g.add(earL, earR);
      break;
    }
    case 'helm_animal_bee': {
      addHood(0xFACC15, 0x1E293B);
      [-1, 1].forEach((s) => {
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.28, 8), mat(0x1E293B));
        stem.position.set(s * 0.22, 1.18, 0.18);
        stem.rotation.z = -s * 0.25;
        const tip = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), goldM);
        tip.position.set(s * 0.26, 1.32, 0.18);
        g.add(stem, tip);
      });
      break;
    }
    case 'helm_animal_penguin': {
      addHood(0x1E293B, 0xFFFFFF);
      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 6), fireGlow);
      beak.rotation.x = Math.PI * 0.55;
      beak.position.set(0, 0.86, 0.58);
      [-1, 1].forEach((s) => {
        const wing = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.28, 6, 10), mat(0x1E293B));
        wing.position.set(s * 0.62, 0.84, 0.04);
        wing.rotation.z = -s * 0.45;
        g.add(wing);
      });
      g.add(beak);
      break;
    }
    default:
      break;
  }
  return g;
}

/* --------------------- 12종 청키 토이 3D 무기 빌더 (+Y 방향) --------------------- */
function buildWeapon3D(weaponId) {
  const g = new THREE.Group();
  g.name = 'CustomWeapon3D';

  const woodM = mat(0xB45309, { rough: 0.6, metal: 0.05 });
  const darkWood = mat(0x78350F, { rough: 0.65 });
  const goldM = mat(0xFACC15, { metal: 0.76, rough: 0.2, emissive: 0xB45309, emissiveIntensity: 0.08 });
  const bronzeM = mat(0xD97706, { metal: 0.68, rough: 0.26 });
  const silverM = mat(0xE2E8F0, { metal: 0.82, rough: 0.18 });
  const whiteM = mat(0xFFFFFF, { rough: 0.3 });
  const blackM = mat(0x1E293B, { rough: 0.38 });
  const cyanGlow = mat(0x38BDF8, { metal: 0.2, rough: 0.12, emissive: 0x38BDF8, emissiveIntensity: 0.72 });
  const fireGlow = mat(0xF97316, { rough: 0.2, emissive: 0xF97316, emissiveIntensity: 0.65 });

  function addSoccerBall(yPos, radius, primaryM, patchM) {
    const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(radius, 1), primaryM);
    ball.position.y = yPos;
    const pent = new THREE.Mesh(new THREE.DodecahedronGeometry(radius * 0.96, 0), patchM);
    pent.position.y = yPos;
    g.add(ball, pent);
  }

  switch (weaponId) {
    case 'weapon_wood': {
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.34, 12), darkWood);
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.085, 0.13), woodM);
      guard.position.y = 0.18;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.80, 0.07), mat(0xD97706, { rough: 0.5 }));
      blade.position.y = 0.60;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.24, 4), mat(0xD97706, { rough: 0.5 }));
      tip.rotation.y = Math.PI / 4;
      tip.position.y = 1.12;
      g.add(handle, guard, blade, tip);
      break;
    }
    case 'weapon_soccer_basic': {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.72, 12), silverM);
      pole.position.y = 0.30;
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.075, 0.17, 16), goldM);
      cup.position.y = 0.70;
      addSoccerBall(0.98, 0.26, whiteM, blackM);
      g.add(pole, cup);
      break;
    }
    case 'weapon_bronze_spear': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 1.42, 12), darkWood);
      shaft.position.y = 0.50;
      const head = new THREE.Mesh(new THREE.ConeGeometry(0.145, 0.44, 6), bronzeM);
      head.position.y = 1.40;
      const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.13, 0.22, 10), mat(0xEF4444, { rough: 0.46 }));
      tassel.position.y = 1.10;
      g.add(shaft, head, tassel);
      break;
    }
    case 'weapon_hermes_staff': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 1.24, 12), goldM);
      shaft.position.y = 0.50;
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 16), cyanGlow);
      orb.position.y = 1.22;
      [-1, 1].forEach((s) => {
        const wing = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.32, 8, 12), whiteM);
        wing.position.set(s * 0.26, 1.15, 0);
        wing.rotation.z = -s * 0.88;
        g.add(wing);
      });
      g.add(shaft, orb);
      break;
    }
    case 'weapon_fire_soccer': {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.78, 12), mat(0xB91C1C, { metal: 0.4, rough: 0.3 }));
      pole.position.y = 0.34;
      addSoccerBall(0.96, 0.26, mat(0xFEF08A, { emissive: 0xF59E0B, emissiveIntensity: 0.45 }), mat(0xDC2626, { rough: 0.35 }));
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.055, 10, 22), fireGlow);
      halo.position.y = 0.96;
      g.add(pole, halo);
      break;
    }
    case 'weapon_artemis_bow': {
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.06, 10, 24, Math.PI * 1.15), silverM);
      arc.position.set(0, 0.34, 0.16);
      arc.rotation.y = Math.PI / 2;
      arc.rotation.z = -Math.PI * 0.56;
      const arrow = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.94, 8), mat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.58 }));
      arrow.rotation.x = Math.PI / 2;
      arrow.position.set(0, 0.34, 0.36);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.20, 6), cyanGlow);
      tip.rotation.x = Math.PI / 2;
      tip.position.set(0, 0.34, 0.88);
      g.add(arc, arrow, tip);
      break;
    }
    case 'weapon_hephaestus_hammer': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.065, 1.0, 12), darkWood);
      shaft.position.y = 0.42;
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.36, 0.38), mat(0x334155, { metal: 0.78, rough: 0.3 }));
      head.position.y = 0.98;
      const core = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.13, 0.40), fireGlow);
      core.position.y = 0.98;
      g.add(shaft, head, core);
      break;
    }
    case 'weapon_poseidon_trident': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 1.32, 12), goldM);
      shaft.position.y = 0.48;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.095, 0.095), goldM);
      bar.position.y = 1.18;
      [-0.26, 0, 0.26].forEach((x, idx) => {
        const h = idx === 1 ? 0.52 : 0.38;
        const prong = new THREE.Mesh(new THREE.ConeGeometry(0.072, h, 8), goldM);
        prong.position.set(x, 1.20 + h * 0.5, 0);
        g.add(prong);
      });
      const gem = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), cyanGlow);
      gem.position.set(0, 1.18, 0.06);
      g.add(shaft, bar, gem);
      break;
    }
    case 'weapon_athena_spear': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 1.38, 12), goldM);
      shaft.position.y = 0.50;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.44, 6), silverM);
      tip.position.y = 1.38;
      const aegis = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.065, 20), goldM);
      aegis.rotation.x = Math.PI / 2;
      aegis.position.set(0, 0.90, 0.07);
      const gem = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 12), cyanGlow);
      gem.position.set(0, 0.90, 0.12);
      g.add(shaft, tip, aegis, gem);
      break;
    }
    case 'weapon_heracles_club': {
      const club = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.065, 1.22, 14), goldM);
      club.position.y = 0.54;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const stud = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), mat(0xFEF08A, { metal: 0.7, rough: 0.2 }));
        stud.position.set(Math.sin(a) * 0.20, 0.84 + (i % 2) * 0.16, Math.cos(a) * 0.20);
        g.add(stud);
      }
      g.add(club);
      break;
    }
    case 'weapon_champ_trophy': {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 0.54, 14), goldM);
      stem.position.y = 0.26;
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.15, 0.44, 20), goldM);
      cup.position.y = 0.74;
      [-1, 1].forEach((s) => {
        const hdl = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.038, 8, 16), goldM);
        hdl.position.set(s * 0.28, 0.76, 0);
        g.add(hdl);
      });
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.19, 0), mat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.65, metal: 0.5, rough: 0.15 }));
      star.position.y = 1.12;
      g.add(stem, cup, star);
      break;
    }
    case 'weapon_zeus_bolt': {
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.46, 12), mat(0x1D4ED8, { metal: 0.5, rough: 0.28 }));
      grip.position.y = 0.16;
      const seg1 = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.48, 0.11), goldM);
      seg1.position.set(-0.075, 0.58, 0);
      seg1.rotation.z = -0.35;
      const seg2 = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.48, 0.11), goldM);
      seg2.position.set(0.075, 0.94, 0);
      seg2.rotation.z = 0.35;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.42, 4), cyanGlow);
      tip.position.set(0, 1.32, 0);
      g.add(grip, seg1, seg2, tip);
      break;
    }
    case 'weapon_eros_bow': {
      // 에로스의 하트 황금 활: 곡선 황금 활 + 팽팽한 줄 + 핑크빛 하트 화살!
      const pinkGlow = mat(0xF472B6, { metal: 0.25, rough: 0.14, emissive: 0xEC4899, emissiveIntensity: 0.65 });
      const bow = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.052, 10, 22, Math.PI * 1.14), goldM);
      bow.position.set(0, 0.56, 0);
      bow.rotation.z = -Math.PI * 0.57;
      const bowStr = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.88, 6), whiteM);
      bowStr.position.set(-0.08, 0.56, 0);
      const arrowShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.92, 8), goldM);
      arrowShaft.rotation.z = -Math.PI / 2;
      arrowShaft.position.set(0.24, 0.56, 0.05);
      // 하트 촉 (두 개의 핑크 구체 + 뾰족한 끝)
      const hTip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.22, 6), pinkGlow);
      hTip.rotation.z = -Math.PI / 2;
      hTip.position.set(0.74, 0.56, 0.05);
      [-1, 1].forEach((s) => {
        const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 12), pinkGlow);
        lobe.position.set(0.64, 0.56 + s * 0.068, 0.05);
        g.add(lobe);
      });
      const fletch = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.18, 4), whiteM);
      fletch.rotation.z = Math.PI / 2;
      fletch.position.set(-0.20, 0.56, 0.05);
      g.add(bow, bowStr, arrowShaft, hTip, fletch);
      break;
    }
    case 'weapon_ares_axe': {
      // 아레스의 진홍 쌍날 전투도끼: 흑철 자루 + 자루에 빈틈없이 결합된 양면 진홍-은빛 라브리스 도끼날 + 중앙 화염 코어!
      const crimsonM = mat(0xDC2626, { metal: 0.62, rough: 0.24, emissive: 0x7F1D1D, emissiveIntensity: 0.18 });
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.062, 1.38, 12), blackM);
      shaft.position.y = 0.50;
      const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.088, 10, 10), goldM);
      pommel.position.y = -0.18;
      const housing = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.28, 0.15), blackM);
      housing.position.y = 1.02;
      const ringTop = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.032, 8, 16), goldM);
      ringTop.rotation.x = Math.PI / 2;
      ringTop.position.y = 0.84;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 6), goldM);
      spike.position.y = 1.32;
      [-1, 1].forEach((s) => {
        // 자루 중앙에서 바깥으로 넓어지는 견고한 진홍 양날 블레이드
        const innerBlade = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.085), crimsonM);
        innerBlade.position.set(s * 0.16, 1.02, 0);
        const outerBlade = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.075, 16), crimsonM);
        outerBlade.rotation.x = Math.PI / 2;
        outerBlade.scale.set(0.62, 1.0, 1.05);
        outerBlade.position.set(s * 0.26, 1.02, 0);
        const edge = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.038, 8, 18, Math.PI * 0.92), silverM);
        edge.position.set(s * 0.23, 1.02, 0);
        edge.rotation.z = s === 1 ? -Math.PI * 0.46 : Math.PI * 0.54;
        g.add(innerBlade, outerBlade, edge);
      });
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), fireGlow);
      core.position.set(0, 1.02, 0.085);
      g.add(shaft, pommel, housing, ringTop, spike, core);
      break;
    }
    case 'weapon_hades_bident': {
      // 하데스의 명계 쌍지창: 흑요석-자수정 쌍날 창 + 두 날 사이에 떠 있는 영혼의 푸른 불꽃!
      const obsidianM = mat(0x1E1B4B, { metal: 0.74, rough: 0.22 });
      const violetGlow = mat(0xA855F7, { metal: 0.32, rough: 0.16, emissive: 0x7C3AED, emissiveIntensity: 0.65 });
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.050, 0.056, 1.24, 12), obsidianM);
      shaft.position.y = 0.44;
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.036, 8, 16), violetGlow);
      collar.rotation.x = Math.PI / 2;
      collar.position.y = 0.96;
      const crossBar = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.11, 0.11), obsidianM);
      crossBar.position.y = 1.04;
      [-1, 1].forEach((s) => {
        const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.056, 0.34, 10), obsidianM);
        lower.position.set(s * 0.22, 1.22, 0);
        lower.rotation.z = -s * 0.10;
        const prong = new THREE.Mesh(new THREE.ConeGeometry(0.088, 0.46, 6), silverM);
        prong.position.set(s * 0.24, 1.56, 0);
        prong.rotation.z = s * 0.08;
        const barb = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.18, 4), violetGlow);
        barb.position.set(s * 0.29, 1.24, 0);
        barb.rotation.z = -s * 0.85;
        g.add(lower, prong, barb);
      });
      const soulCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.145, 0), cyanGlow);
      soulCore.scale.set(0.88, 1.24, 0.88);
      soulCore.position.set(0, 1.34, 0);
      const soulHalo = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.025, 8, 20), violetGlow);
      soulHalo.position.set(0, 1.34, 0);
      g.add(shaft, collar, crossBar, soulCore, soulHalo);
      break;
    }
    case 'weapon_lubu': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 1.50, 12), blackM);
      shaft.position.y = 0.54;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.46, 6), silverM);
      tip.position.y = 1.48;
      const crescent = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.045, 8, 18, Math.PI * 1.15), silverM);
      crescent.position.set(0.18, 1.16, 0);
      crescent.rotation.z = -Math.PI * 0.58;
      g.add(shaft, tip, crescent);
      break;
    }
    case 'weapon_guanyu': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.06, 1.44, 12), goldM);
      shaft.position.y = 0.50;
      const blade = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.065, 18, 1, false, 0, Math.PI), silverM);
      blade.rotation.x = Math.PI / 2;
      blade.scale.set(0.75, 1.0, 1.45);
      blade.position.set(0.10, 1.24, 0);
      const dragon = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), mat(0x10B981, { emissive: 0x059669, emissiveIntensity: 0.6 }));
      dragon.position.set(0, 0.96, 0);
      g.add(shaft, blade, dragon);
      break;
    }
    case 'weapon_liubei': {
      [-0.08, 0.08].forEach((x, idx) => {
        const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.30, 10), goldM);
        hilt.position.set(x, 0.02, 0);
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.88, 0.04), idx === 0 ? goldM : silverM);
        blade.position.set(x, 0.62, 0);
        blade.rotation.z = idx === 0 ? 0.08 : -0.08;
        g.add(hilt, blade);
      });
      break;
    }
    case 'weapon_zhangfei': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 1.48, 12), blackM);
      shaft.position.y = 0.52;
      const s1 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.26, 0.05), silverM);
      s1.position.set(-0.04, 1.24, 0);
      s1.rotation.z = -0.32;
      const s2 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.26, 0.05), silverM);
      s2.position.set(0.04, 1.44, 0);
      s2.rotation.z = 0.32;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.24, 4), silverM);
      tip.position.set(-0.02, 1.64, 0);
      g.add(shaft, s1, s2, tip);
      break;
    }
    case 'weapon_zhaoyun': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 1.48, 12), silverM);
      shaft.position.y = 0.52;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.125, 0.48, 6), cyanGlow);
      tip.position.y = 1.48;
      const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.13, 0.22, 10), whiteM);
      tassel.position.y = 1.16;
      g.add(shaft, tip, tassel);
      break;
    }
    case 'weapon_huangzhong': {
      const bow = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.058, 10, 24, Math.PI * 1.15), goldM);
      bow.position.set(0, 0.36, 0.14);
      bow.rotation.y = Math.PI / 2;
      bow.rotation.z = -Math.PI * 0.56;
      const arrow = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.92, 8), fireGlow);
      arrow.rotation.x = Math.PI / 2;
      arrow.position.set(0, 0.36, 0.36);
      g.add(bow, arrow);
      break;
    }
    case 'weapon_zhugeliang': {
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.42, 10), goldM);
      handle.position.y = 0.16;
      for (let i = -2; i <= 2; i++) {
        const feather = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.42, 8, 12), whiteM);
        feather.position.set(i * 0.10, 0.64 - Math.abs(i) * 0.03, 0);
        feather.rotation.z = -i * 0.26;
        g.add(feather);
      }
      g.add(handle);
      break;
    }
    case 'weapon_caocao': {
      const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.32, 10), goldM);
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.09, 0.12), goldM);
      guard.position.y = 0.18;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.96, 0.05), mat(0x38BDF8, { metal: 0.75, rough: 0.16, emissive: 0x1D4ED8, emissiveIntensity: 0.35 }));
      blade.position.y = 0.68;
      g.add(hilt, guard, blade);
      break;
    }
    case 'weapon_xiahoudun': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.44, 10), blackM);
      shaft.position.y = 0.16;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.92, 0.06), silverM);
      blade.position.set(0.04, 0.80, 0);
      const backEdge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.92, 0.07), mat(0xDC2626, { rough: 0.3 }));
      backEdge.position.set(-0.08, 0.80, 0);
      g.add(shaft, blade, backEdge);
      break;
    }
    case 'weapon_machao': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 1.48, 12), goldM);
      shaft.position.y = 0.52;
      const lionHead = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 12), goldM);
      lionHead.position.y = 1.18;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.44, 6), silverM);
      tip.position.y = 1.48;
      g.add(shaft, lionHead, tip);
      break;
    }
    case 'weapon_xuzhu': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.065, 1.04, 12), darkWood);
      shaft.position.y = 0.44;
      const ball = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26, 0), mat(0x334155, { metal: 0.8, rough: 0.28 }));
      ball.position.y = 1.04;
      g.add(shaft, ball);
      break;
    }
    case 'weapon_zhouyu': {
      const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.054, 0.32, 10), goldM);
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.12), goldM);
      guard.position.y = 0.18;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.94, 0.05), fireGlow);
      blade.position.y = 0.68;
      g.add(hilt, guard, blade);
      break;
    }
    case 'weapon_food_baguette': {
      // 1. 바삭한 바게트 대검
      const crustM = mat(0xD97706, { rough: 0.55 });
      const crumbM = mat(0xFEF3C7, { rough: 0.65 });
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.065, 0.30, 12), crustM);
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.88, 10, 14), crustM);
      body.position.y = 0.68;
      for (let i = 0; i < 4; i++) {
        const slash = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.045, 0.27), crumbM);
        slash.position.y = 0.38 + i * 0.20;
        slash.rotation.z = 0.35;
        g.add(slash);
      }
      g.add(grip, body);
      break;
    }
    case 'weapon_food_lollipop': {
      // 2. 무지개 롤리팝 해머
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.92, 12), whiteM);
      stick.position.y = 0.38;
      const candy = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.14, 24), mat(0xEC4899, { rough: 0.18, metal: 0.1 }));
      candy.rotation.x = Math.PI / 2;
      candy.position.y = 1.04;
      const swirl1 = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.032, 8, 22), mat(0xFACC15, { rough: 0.2 }));
      swirl1.position.set(0, 1.04, 0.075);
      const swirl2 = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.03, 8, 18), mat(0x38BDF8, { rough: 0.2 }));
      swirl2.position.set(0, 1.04, 0.08);
      g.add(stick, candy, swirl1, swirl2);
      break;
    }
    case 'weapon_food_carrot': {
      // 3. 왕당근 찌르기 창
      const carrotM = mat(0xF97316, { rough: 0.42 });
      const leafM = mat(0x16A34A, { rough: 0.45 });
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.62, 12), leafM);
      shaft.position.y = 0.22;
      [-0.4, 0, 0.4].forEach((ang) => {
        const leaf = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.22, 6, 10), leafM);
        leaf.position.set(Math.sin(ang) * 0.12, 0.56, 0);
        leaf.rotation.z = -ang * 1.4;
        g.add(leaf);
      });
      const root = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.88, 14), carrotM);
      root.position.y = 1.04;
      g.add(shaft, root);
      break;
    }
    case 'weapon_food_corn': {
      // 4. 알알이 옥수수 방망이
      const cornM = mat(0xFACC15, { rough: 0.35 });
      const huskM = mat(0x22C55E, { rough: 0.48 });
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.42, 12), huskM);
      handle.position.y = 0.14;
      const cob = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.66, 10, 16), cornM);
      cob.position.y = 0.78;
      [-1, 1].forEach((s) => {
        const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.44, 6), huskM);
        leaf.position.set(s * 0.16, 0.52, 0);
        leaf.rotation.z = -s * 0.42;
        g.add(leaf);
      });
      g.add(handle, cob);
      break;
    }
    case 'weapon_food_greenonion': {
      // 5. 싱싱 대파 검
      const whiteStem = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.58, 14), whiteM);
      whiteStem.position.y = 0.24;
      const greenLeaf = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.86, 12), mat(0x15803D, { rough: 0.42 }));
      greenLeaf.position.y = 0.94;
      const sideShoot = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.42, 10), mat(0x22C55E, { rough: 0.42 }));
      sideShoot.position.set(0.11, 0.72, 0);
      sideShoot.rotation.z = -0.35;
      g.add(whiteStem, greenLeaf, sideShoot);
      break;
    }
    case 'weapon_food_icecream': {
      // 6. 트리플 아이스크림 지팡이
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.78, 14), mat(0xD97706, { rough: 0.55 }));
      cone.rotation.x = Math.PI;
      cone.position.y = 0.36;
      const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), mat(0xFB7185, { rough: 0.35 }));
      s1.position.y = 0.78;
      const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), mat(0x34D399, { rough: 0.35 }));
      s2.position.y = 0.98;
      const s3 = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), mat(0xFFFBEB, { rough: 0.35 }));
      s3.position.y = 1.15;
      const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), mat(0xDC2626, { rough: 0.15 }));
      cherry.position.y = 1.29;
      g.add(cone, s1, s2, s3, cherry);
      break;
    }
    case 'weapon_food_skewers': {
      // 7. 왕꼬치 삼지창
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 1.44, 10), woodM);
      stick.position.y = 0.52;
      const meat1 = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), mat(0x92400E, { rough: 0.45 }));
      meat1.position.y = 0.76;
      const pepper = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.24), mat(0x22C55E, { rough: 0.35 }));
      pepper.position.y = 0.96;
      const pine = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 12), mat(0xFACC15, { rough: 0.35 }));
      pine.position.y = 1.14;
      const meat2 = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), mat(0xB91C1C, { rough: 0.4 }));
      meat2.position.y = 1.32;
      g.add(stick, meat1, pepper, pine, meat2);
      break;
    }
    case 'weapon_food_donut': {
      // 8. 딸기 도넛 완드
      const wand = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.054, 0.86, 12), mat(0xF472B6, { rough: 0.3 }));
      wand.position.y = 0.34;
      const dough = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.11, 14, 24), mat(0xF59E0B, { rough: 0.48 }));
      dough.position.y = 1.02;
      const glaze = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.115, 14, 24, Math.PI * 1.4), mat(0xFB7185, { rough: 0.22 }));
      glaze.position.set(0, 1.02, 0.01);
      glaze.rotation.z = -0.2;
      g.add(wand, dough, glaze);
      break;
    }
    case 'weapon_food_banana': {
      // 9. 황금 바나나 부메랑검
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.26, 10), darkWood);
      grip.position.y = 0.04;
      const banana = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.11, 12, 22, Math.PI * 0.78), mat(0xFACC15, { rough: 0.32 }));
      banana.position.set(-0.42, 0.64, 0);
      banana.rotation.z = -0.55;
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), darkWood);
      tip.position.set(-0.08, 1.12, 0);
      g.add(grip, banana, tip);
      break;
    }
    case 'weapon_food_drumstick': {
      // 10. 왕닭다리 철퇴
      const bone = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.68, 12), whiteM);
      bone.position.y = 0.24;
      [-0.06, 0.06].forEach((x) => {
        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), whiteM);
        knob.position.set(x, -0.10, 0);
        g.add(knob);
      });
      const meat = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 14), mat(0xB45309, { rough: 0.38 }));
      meat.scale.set(0.92, 1.45, 0.92);
      meat.position.y = 0.84;
      g.add(bone, meat);
      break;
    }
    case 'weapon_food_pizza': {
      // 11. 페퍼로니 피자 도끼
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 1.18, 12), mat(0xD97706, { rough: 0.5 }));
      stick.position.y = 0.46;
      const slice = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.62, 3), mat(0xFACC15, { rough: 0.32 }));
      slice.scale.set(1.0, 1.0, 0.25);
      slice.rotation.z = -Math.PI / 2;
      slice.position.set(0.28, 0.96, 0);
      const crust = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.62, 0.14), mat(0xB45309, { rough: 0.55 }));
      crust.position.set(0.56, 0.96, 0);
      [0.86, 1.06].forEach((py, idx) => {
        const pep = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.16, 12), mat(0xDC2626, { rough: 0.35 }));
        pep.rotation.x = Math.PI / 2;
        pep.position.set(0.32 + idx * 0.06, py, 0);
        g.add(pep);
      });
      g.add(stick, slice, crust);
      break;
    }
    case 'weapon_food_watermelon': {
      // 12. 시원한 수박 반달도끼
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.056, 1.24, 12), woodM);
      shaft.position.y = 0.48;
      const redFlesh = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.09, 18, 1, false, 0, Math.PI), mat(0xEF4444, { rough: 0.32 }));
      redFlesh.rotation.x = Math.PI / 2;
      redFlesh.position.set(0.06, 1.02, 0);
      const rind = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.055, 8, 18, Math.PI), mat(0x16A34A, { rough: 0.4 }));
      rind.rotation.z = -Math.PI / 2;
      rind.position.set(0.06, 1.02, 0);
      g.add(shaft, redFlesh, rind);
      break;
    }
    case 'weapon_food_hotdog': {
      // 13. 메가 핫도그 창
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.44, 10), woodM);
      handle.position.y = 0.14;
      const bun = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.72, 10, 14), mat(0xD97706, { rough: 0.5 }));
      bun.position.y = 0.78;
      const sausage = new THREE.Mesh(new THREE.CapsuleGeometry(0.10, 0.88, 10, 14), mat(0xDC2626, { rough: 0.3 }));
      sausage.position.set(0, 0.84, 0.09);
      const mustard = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.76, 0.04), mat(0xFACC15));
      mustard.position.set(0, 0.84, 0.19);
      g.add(handle, bun, sausage, mustard);
      break;
    }
    case 'weapon_food_tteokbokki': {
      // 14. 불꽃 떡볶이 화염검
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 1.24, 10), woodM);
      stick.position.y = 0.46;
      const spicyM = mat(0xDC2626, { emissive: 0x991B1B, emissiveIntensity: 0.35, rough: 0.22 });
      [-0.11, 0, 0.11].forEach((x, idx) => {
        const tteok = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.68 + (idx === 1 ? 0.14 : 0), 8, 12), spicyM);
        tteok.position.set(x, 0.88, 0);
        g.add(tteok);
      });
      g.add(stick);
      break;
    }
    case 'weapon_food_pineapple': {
      // 15. 파인애플 스파이크 철퇴
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.82, 12), darkWood);
      shaft.position.y = 0.34;
      const pine = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), mat(0xF59E0B, { rough: 0.42 }));
      pine.scale.set(0.95, 1.32, 0.95);
      pine.position.y = 0.96;
      [-0.35, 0, 0.35].forEach((ang) => {
        const crown = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.28, 6), mat(0x16A34A, { rough: 0.45 }));
        crown.position.set(Math.sin(ang) * 0.12, 1.34, 0);
        crown.rotation.z = -ang;
        g.add(crown);
      });
      g.add(shaft, pine);
      break;
    }
    case 'weapon_food_tanghulu': {
      // 16. 왕딸기 탕후루 창
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 1.44, 10), whiteM);
      stick.position.y = 0.52;
      const sugarM = mat(0xEF4444, { metal: 0.35, rough: 0.08, emissive: 0xDC2626, emissiveIntensity: 0.25 });
      const grapeM = mat(0x4ADE80, { metal: 0.35, rough: 0.08, emissive: 0x16A34A, emissiveIntensity: 0.2 });
      [0.74, 0.98, 1.22, 1.44].forEach((yy, idx) => {
        const berry = new THREE.Mesh(new THREE.SphereGeometry(0.135 - idx * 0.01, 14, 12), idx === 1 ? grapeM : sugarM);
        berry.position.y = yy;
        g.add(berry);
      });
      g.add(stick);
      break;
    }
    case 'weapon_food_choco': {
      // 17. 황금 초콜릿 대검
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.30, 10), goldM);
      const foil = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.14), goldM);
      foil.position.y = 0.20;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.96, 0.09), mat(0x451A03, { rough: 0.28, metal: 0.15 }));
      bar.position.y = 0.72;
      g.add(grip, foil, bar);
      break;
    }
    case 'weapon_food_cake': {
      // 18. 생크림 딸기케이크 봉
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.056, 0.78, 12), goldM);
      pole.position.y = 0.32;
      const baseCake = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.22, 18), whiteM);
      baseCake.position.y = 0.80;
      const topCake = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.18, 18), mat(0xFBCFE8, { rough: 0.35 }));
      topCake.position.y = 0.98;
      const berry = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.18, 10), mat(0xDC2626, { rough: 0.25 }));
      berry.position.y = 1.15;
      g.add(pole, baseCake, topCake, berry);
      break;
    }
    case 'weapon_food_ramen': {
      // 19. 황금 라면 회오리 봉
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.14, 0.24, 18), mat(0xDC2626, { metal: 0.3, rough: 0.28 }));
      bowl.position.y = 0.32;
      const noodleM = mat(0xFDE047, { rough: 0.35, emissive: 0xFACC15, emissiveIntensity: 0.2 });
      for (let i = 0; i < 4; i++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.18 - i * 0.02, 0.035, 8, 18), noodleM);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.52 + i * 0.16;
        g.add(ring);
      }
      const chopstick = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 1.15, 8), goldM);
      chopstick.position.set(0.06, 0.74, 0);
      g.add(bowl, chopstick);
      break;
    }
    case 'weapon_food_burger': {
      // 20. 슈퍼 더블버거 해머
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.064, 0.96, 12), woodM);
      stick.position.y = 0.40;
      const bunM = mat(0xD97706, { rough: 0.48 });
      const botBun = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.30, 0.12, 18), bunM);
      botBun.position.y = 0.86;
      const patty = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.11, 18), mat(0x451A03, { rough: 0.55 }));
      patty.position.y = 0.97;
      const lettuce = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.06, 18), mat(0x22C55E, { rough: 0.4 }));
      lettuce.position.y = 1.05;
      const topBun = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), bunM);
      topBun.position.y = 1.08;
      g.add(stick, botBun, patty, lettuce, topBun);
      break;
    }
    default:
      break;
  }
  return g;
}

/* =========================================================
   재사용 가능한 2등신 초귀요미 3D 치비 피규어 리그 (홈 · 옷장 · 3D 월드맵 · 배틀 공용!)
   ========================================================= */
export class CuteChibiHeroRig {
  constructor(equipped) {
    this.root = new THREE.Group();
    this.root.name = 'CuteChibiHeroRoot';

    this.bodyBounce = new THREE.Group();
    this.root.add(this.bodyBounce);

    // 1. 통통한 다리 & 발목 커프스가 달린 둥근 피규어 부츠
    this.legL = new THREE.Group();
    this.legL.position.set(-0.16, 0.35, 0);
    this.legR = new THREE.Group();
    this.legR.position.set(0.16, 0.35, 0);

    this.pantsMat = mat(0x92400E, { rough: 0.58 });
    this.bootMat = mat(0x9A5016, { rough: 0.42, metal: 0.10 });
    this.bodyMat = mat(0xF7DC9C, { rough: 0.56, metal: 0.10 });
    this.sleeveMat = mat(0xF4C86A, { rough: 0.56, metal: 0.10 });
    this.skinMat = mat(0xFFE2C6, { rough: 0.58, metal: 0.01 });

    this.legExtrasL = new THREE.Group();
    this.legExtrasR = new THREE.Group();
    [this.legL, this.legR].forEach((leg, idx) => {
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.11, 10, 14), this.pantsMat);
      thigh.position.y = -0.10;
      const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.024, 8, 18), this.bootMat);
      cuff.rotation.x = Math.PI / 2;
      cuff.position.y = -0.17;
      const boot = new THREE.Mesh(new THREE.SphereGeometry(0.152, 20, 16), this.bootMat);
      boot.scale.set(1.05, 0.76, 1.32);
      boot.position.set(0, -0.252, 0.04);
      leg.add(thigh, cuff, boot, idx === 0 ? this.legExtrasL : this.legExtrasR);
      this.bodyBounce.add(leg);
    });

    // 2. 도톰한 2등신 피규어 몸통
    this.torsoGroup = new THREE.Group();
    this.torsoGroup.position.set(0, 0.34, 0);
    this.bodyBounce.add(this.torsoGroup);

    const torsoPts = [
      new THREE.Vector2(0.01, 0.00),
      new THREE.Vector2(0.26, 0.02),
      new THREE.Vector2(0.345, 0.10),
      new THREE.Vector2(0.355, 0.24),
      new THREE.Vector2(0.31, 0.40),
      new THREE.Vector2(0.255, 0.52),
      new THREE.Vector2(0.16, 0.57),
      new THREE.Vector2(0.01, 0.58)
    ];
    this.torsoMesh = new THREE.Mesh(new THREE.LatheGeometry(torsoPts, 30), this.bodyMat);
    this.torsoGroup.add(this.torsoMesh);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.12, 16), this.skinMat);
    neck.position.y = 0.59;
    this.torsoGroup.add(neck);

    this.outfitExtras = new THREE.Group();
    this.torsoGroup.add(this.outfitExtras);

    // 3. 통통한 양팔 & 마시멜로 주먹 손
    this.armL = new THREE.Group();
    this.armL.position.set(-0.33, 0.46, 0);
    this.armR = new THREE.Group();
    this.armR.position.set(0.33, 0.46, 0);
    this.armExtrasL = new THREE.Group();
    this.armExtrasR = new THREE.Group();

    const makeArm = (armGrp, isRight) => {
      const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.116, 0.16, 10, 14), this.sleeveMat);
      sleeve.position.y = -0.10;
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.122, 18, 14), this.skinMat);
      hand.position.y = -0.25;
      armGrp.add(sleeve, hand, isRight ? this.armExtrasR : this.armExtrasL);
      if (isRight) {
        this.weaponAnchor = new THREE.Group();
        this.weaponAnchor.position.set(0.03, -0.24, 0.07);
        this.weaponAnchor.rotation.set(0.14, 0, -0.24);
        armGrp.add(this.weaponAnchor);
      }
      this.torsoGroup.add(armGrp);
    };
    makeArm(this.armL, false);
    makeArm(this.armR, true);

    // 4. 넨도로이드·픽사 비율의 통통한 볼살 머리 + 대형 반짝이는 눈
    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 0.62, 0);
    this.torsoGroup.add(this.headGroup);

    const faceSphere = new THREE.Mesh(new THREE.SphereGeometry(0.555, 36, 28), this.skinMat);
    faceSphere.scale.set(1.10, 0.96, 1.03);
    faceSphere.position.y = 0.50;
    this.headGroup.add(faceSphere);

    [-1, 1].forEach((s) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), this.skinMat);
      ear.scale.set(0.68, 1.02, 0.74);
      ear.position.set(s * 0.575, 0.48, 0.02);
      this.headGroup.add(ear);
    });

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.034, 12, 10), mat(0xF2B896, { rough: 0.55 }));
    nose.scale.set(1.15, 0.85, 0.78);
    nose.position.set(0, 0.43, 0.572);
    this.headGroup.add(nose);

    const blushM = mat(0xFF7B9C, { rough: 0.5, transparent: true, opacity: 0.62 });
    [-1, 1].forEach((s) => {
      const blush = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 12), blushM);
      blush.scale.set(1.28, 0.70, 0.25);
      blush.position.set(s * 0.325, 0.355, 0.468);
      blush.rotation.y = s * 0.46;
      this.headGroup.add(blush);
    });

    // 대형 넨도로이드·픽사 글로시 눈
    this.irisMat = mat(0x3B82F6, { rough: 0.06, metal: 0.06, emissive: 0x3B82F6, emissiveIntensity: 0.36 });
    const pupilM = mat(0x141422, { rough: 0.04, metal: 0.08 });
    const whiteGlow = mat(0xFFFFFF, { rough: 0.01, emissive: 0xFFFFFF, emissiveIntensity: 0.98 });
    const lashM = mat(0x1E1B2E, { rough: 0.36 });

    this.eyesOpen = [];
    this.eyesHappy = [];
    [-1, 1].forEach((s) => {
      const eyeWrap = new THREE.Group();
      eyeWrap.position.set(s * 0.212, 0.485, 0.515);
      eyeWrap.rotation.y = s * 0.28;

      const openGrp = new THREE.Group();
      const base = new THREE.Mesh(new THREE.SphereGeometry(0.130, 24, 20), pupilM);
      base.scale.set(0.88, 1.10, 0.34);

      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.102, 20, 16), this.irisMat);
      iris.scale.set(0.86, 0.86, 0.30);
      iris.position.set(0, -0.028, 0.015);

      const catchBig = new THREE.Mesh(new THREE.SphereGeometry(0.043, 12, 10), whiteGlow);
      catchBig.scale.set(1.0, 1.12, 0.4);
      catchBig.position.set(-0.036, 0.050, 0.042);

      const catchSmall = new THREE.Mesh(new THREE.SphereGeometry(0.021, 10, 10), whiteGlow);
      catchSmall.scale.set(1.0, 1.0, 0.4);
      catchSmall.position.set(0.038, -0.046, 0.040);

      const lash = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.018, 8, 20, Math.PI * 0.88), lashM);
      lash.position.set(0, 0.042, 0.018);
      lash.rotation.z = Math.PI * 0.06;

      openGrp.add(base, iris, catchBig, catchSmall, lash);
      eyeWrap.add(openGrp);
      this.eyesOpen.push(openGrp);

      const happyGrp = new THREE.Group();
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.023, 10, 20, Math.PI * 0.9), lashM);
      arc.position.set(0, -0.02, 0.028);
      arc.rotation.z = Math.PI * 0.05;
      happyGrp.add(arc);
      happyGrp.visible = false;
      eyeWrap.add(happyGrp);
      this.eyesHappy.push(happyGrp);

      this.headGroup.add(eyeWrap);
    });

    this.mouthIdle = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.017, 8, 18, Math.PI * 0.80), lashM);
    this.mouthIdle.position.set(0, 0.37, 0.548);
    this.mouthIdle.rotation.z = Math.PI * 1.10;
    this.headGroup.add(this.mouthIdle);

    this.mouthHappy = new THREE.Mesh(new THREE.SphereGeometry(0.074, 14, 12), mat(0xFB7185, { rough: 0.4 }));
    this.mouthHappy.scale.set(1.26, 0.90, 0.38);
    this.mouthHappy.position.set(0, 0.335, 0.544);
    this.mouthHappy.visible = false;
    this.headGroup.add(this.mouthHappy);

    this.hairGroup = null;
    this.faceFeaturesGroup = null;
    this.heroAuraGroup = null;
    this.auraAnimators = [];
    this.slotEffects = null;
    this.slotAnimators = [];
    this.fxPhase = Math.random() * 6;
    this.topRarity = 'common';
    this.helmetGroup = null;
    this.weaponGroup = null;
    this.capeMesh = null;

    this.t = Math.random() * 6;
    this.blinkTimer = 1.6 + Math.random() * 2.2;
    this.blinkPhase = 0;
    this.animMode = 'idle';
    this.animTime = 0;
    this.animDur = 0;
    this.helmetDropT = 0;

    if (equipped) this.applyEquipped(equipped, null);
  }

  setMood(isHappy) {
    this.eyesOpen.forEach((e) => { e.visible = !isHappy; });
    this.eyesHappy.forEach((e) => { e.visible = isHappy; });
    this.mouthIdle.visible = !isHappy;
    this.mouthHappy.visible = isHappy;
  }

  playAnim(mode, dur = 0.75) {
    this.animMode = mode;
    this.animTime = 0;
    this.animDur = dur;
    this.setMood(mode === 'cheer' || mode === 'jump');
  }

  applyEquipped(equipped, changedSlot) {
    const eq = equipped || {};
    const hero = (MythRPG.data && MythRPG.data.getHero(eq.heroId)) || {
      id: 'little_apollon', skin: '#FFE2C6', hair: '#A85B2A', hairShade: '#7C3F19', eyeColor: '#2563EB', accent: '#38BDF8', hairStyle: 'sunny'
    };
    const outfitId = eq.outfitId || 'armor_trainee';
    const st = OUTFIT_STYLES[outfitId] || OUTFIT_STYLES.armor_trainee;
    const hasDomeHelmet = /helm_trainee|helm_bronze|helm_hephaestus|helm_athena|helm_heracles|helm_ares|helm_lubu|helm_guanyu|helm_zhangfei|helm_zhaoyun|helm_xiahoudun|helm_machao|helm_dino_|helm_animal_/.test(eq.helmetId || '');

    // 피부 & 눈 색상 업데이트
    this.skinMat.color.setHex(colorNum(hero.skin, 0xFFE2C6));
    const eyeHex = colorNum(hero.accent || hero.eyeColor, 0x3B82F6);
    this.irisMat.color.setHex(eyeHex);
    this.irisMat.emissive.setHex(eyeHex);

    // 신별 미세 체형 개성 (헤라클레스·헤파이스토스·아레스·하데스는 다부지게, 아테나·아르테미스·아프로디테·헤라·니케·에로스는 날렵하게!)
    if (hero.id === 'heracles' || hero.id === 'hephaestus' || hero.id === 'ares' || hero.id === 'hades') {
      this.torsoMesh.scale.set(1.09, 1.0, 1.06);
      this.armL.position.x = -0.34;
      this.armR.position.x = 0.34;
    } else if (hero.id === 'athena' || hero.id === 'artemis' || hero.id === 'aphrodite' || hero.id === 'hera' || hero.id === 'nike' || hero.id === 'eros') {
      this.torsoMesh.scale.set(0.95, 1.02, 0.96);
      this.armL.position.x = -0.295;
      this.armR.position.x = 0.295;
    } else {
      this.torsoMesh.scale.set(1.0, 1.0, 1.0);
      this.armL.position.x = -0.31;
      this.armR.position.x = 0.31;
    }

    // 의상 기본 재질 컬러 업데이트
    this.bodyMat.color.setHex(st.body);
    this.bodyMat.metalness = st.metal;
    this.bodyMat.roughness = st.rough;
    this.sleeveMat.color.setHex(st.sleeve);
    this.sleeveMat.metalness = st.metal * 0.7;
    this.sleeveMat.roughness = st.rough;
    this.pantsMat.color.setHex(st.pants);
    this.bootMat.color.setHex(st.boot);

    // 1) 영웅 고유 3D 헤어 교체
    if (this.hairGroup) this.headGroup.remove(this.hairGroup);
    this.hairGroup = buildHair3D(hero, hasDomeHelmet);
    this.headGroup.add(this.hairGroup);

    // 2) 영웅 고유 얼굴 개성(눈썹·수염·속눈썹·볼포인트) 교체
    if (this.faceFeaturesGroup) this.headGroup.remove(this.faceFeaturesGroup);
    this.faceFeaturesGroup = buildHeroFaceFeatures3D(hero);
    this.headGroup.add(this.faceFeaturesGroup);

    // 3) 영웅 고유 신화 상징 3D 소품·오라 교체 (부엉이·태양후광·초승달·날개·번개 등!)
    if (this.heroAuraGroup) this.torsoGroup.remove(this.heroAuraGroup);
    this.auraAnimators = [];
    this.heroAuraGroup = buildHeroSignatureAura3D(hero, this.auraAnimators);
    this.torsoGroup.add(this.heroAuraGroup);

    // 4) 12종 의상 전용 정면 3D 실루엣 파츠 교체!
    buildOutfitDetails3D(outfitId, st, this);

    // 5) 투구 교체
    if (this.helmetGroup) this.headGroup.remove(this.helmetGroup);
    this.helmetGroup = buildHelmet3D(eq.helmetId);
    this.headGroup.add(this.helmetGroup);
    if (changedSlot === 'helmet' || changedSlot === 'set') {
      this.helmetDropT = 1.0;
      this.helmetGroup.position.y = 0.65;
    }

    // 6) 무기 교체
    if (this.weaponGroup) this.weaponAnchor.remove(this.weaponGroup);
    this.weaponGroup = buildWeapon3D(eq.weaponId);
    this.weaponAnchor.add(this.weaponGroup);

    const dataApi = MythRPG.data;
    const helmItem = dataApi && dataApi.getItem ? dataApi.getItem(eq.helmetId) : null;
    const outItem  = dataApi && dataApi.getItem ? dataApi.getItem(eq.outfitId) : null;
    const weapItem = dataApi && dataApi.getItem ? dataApi.getItem(eq.weaponId) : null;
    const setMatch = dataApi && dataApi.getEquippedSetMatch ? dataApi.getEquippedSetMatch(eq) : null;

    const slotRarities = {
      hero:   hero.rarity || 'common',
      helmet: (helmItem && helmItem.rarity) || 'common',
      outfit: (outItem && outItem.rarity) || 'common',
      weapon: (weapItem && weapItem.rarity) || 'common'
    };
    const rankMap = { common: 1, rare: 2, epic: 3, legendary: 4 };
    this.topRarity = Object.values(slotRarities).reduce((best, r) => (rankMap[r] > rankMap[best] ? r : best), 'common');

    if (this.slotEffects) {
      this.root.remove(this.slotEffects.hero);
      this.headGroup.remove(this.slotEffects.helmet);
      this.torsoGroup.remove(this.slotEffects.outfit);
      if (this.slotEffects.weapon.parent) this.slotEffects.weapon.parent.remove(this.slotEffects.weapon);
    }
    this.slotAnimators = [];
    this.slotEffects = buildSlotEffects3D(slotRarities, !!setMatch, this.slotAnimators);
    this.root.add(this.slotEffects.hero);
    this.headGroup.add(this.slotEffects.helmet);
    this.torsoGroup.add(this.slotEffects.outfit);
    this.weaponGroup.add(this.slotEffects.weapon);

    if (changedSlot === 'helmet') this.playAnim('cheer', 0.85);
    else if (changedSlot === 'outfit' || changedSlot === 'set') this.playAnim('jump', 0.78);
    else if (changedSlot === 'weapon') this.playAnim('attack', 0.62);
    else if (changedSlot === 'hero') this.playAnim('cheer', 0.9);
  }

  update(dt) {
    this.t += dt;

    // 1. 자동 눈 깜빡임 (3초마다 귀엽게 깜빡!)
    if (this.eyesOpen[0] && this.eyesOpen[0].visible) {
      this.blinkTimer -= dt;
      if (this.blinkTimer <= 0) {
        this.blinkPhase += dt * 11;
        const sy = Math.max(0.08, Math.abs(Math.cos(this.blinkPhase)));
        this.eyesOpen.forEach((e) => { e.scale.y = sy; });
        if (this.blinkPhase >= Math.PI) {
          this.blinkPhase = 0;
          this.blinkTimer = 2.4 + Math.random() * 2.4;
          this.eyesOpen.forEach((e) => { e.scale.y = 1; });
        }
      }
    }

    // 2. 투구 낙하 탄성 바운스
    if (this.helmetDropT > 0 && this.helmetGroup) {
      this.helmetDropT = Math.max(0, this.helmetDropT - dt * 3.1);
      const u = 1 - this.helmetDropT;
      const bounce = Math.sin(u * Math.PI * 2.2) * (1 - u) * 0.22;
      this.helmetGroup.position.y = Math.max(0, (1 - u) * (1 - u) * 0.65 + bounce);
    }

    // 3. 망토 부드러운 바람 펄럭임 & 영웅 고유 신화 오라/동료 애니메이션!
    if (this.capeMesh) {
      this.capeMesh.rotation.x = 0.22 + Math.sin(this.t * 3.4) * 0.06;
    }
    for (let i = 0; i < this.auraAnimators.length; i++) {
      this.auraAnimators[i](this.t);
    }
    const isCheer  = this.animMode === 'cheer' || this.animMode === 'jump';
    const isAttack = this.animMode === 'attack';
    const speedMul = isAttack ? 3.2 : isCheer ? 2.5 : 1.0;
    const scaleMul = isAttack ? 1.35 : isCheer ? 1.22 : 1.0;
    this.fxPhase += dt * speedMul;
    const fxState = { mode: this.animMode, speedMul, scaleMul, isCheer, isAttack };
    for (let i = 0; i < this.slotAnimators.length; i++) {
      this.slotAnimators[i](this.fxPhase, fxState);
    }

    // 4. 기본 호흡 및 액션 애니메이션
    const breathe = Math.sin(this.t * 3.1);
    let bounceY = Math.max(0, breathe) * 0.025;
    let scaleY = 1 + breathe * 0.018;
    let scaleXZ = 1 - breathe * 0.01;
    let headTilt = Math.sin(this.t * 1.55) * 0.055;
    let armLz = 0.42 + Math.sin(this.t * 2.4) * 0.06;
    let armRz = -0.42 - Math.sin(this.t * 2.4) * 0.06;
    let armRx = -0.18;
    let armLx = 0.05;
    let legLx = 0;
    let legRx = 0;

    if (this.animMode !== 'idle') {
      this.animTime += dt;
      const p = Math.min(1, this.animTime / Math.max(0.01, this.animDur));
      if (this.animMode === 'cheer') {
        const hop = Math.abs(Math.sin(p * Math.PI * 2));
        bounceY = hop * 0.34;
        scaleY = 1 + (hop - 0.3) * 0.09;
        scaleXZ = 1 - (hop - 0.3) * 0.05;
        armLz = 2.45 + Math.sin(p * Math.PI * 4) * 0.22;
        armRz = -2.45 - Math.sin(p * Math.PI * 4) * 0.22;
        headTilt = Math.sin(p * Math.PI * 4) * 0.14;
      } else if (this.animMode === 'jump') {
        const arc = Math.sin(p * Math.PI);
        bounceY = arc * 0.46;
        scaleY = 1 + (arc - 0.25) * 0.11;
        scaleXZ = 1 - (arc - 0.25) * 0.06;
        armLz = 0.9 + arc * 1.3;
        armRz = -0.9 - arc * 1.3;
        legLx = arc * 0.42;
        legRx = -arc * 0.32;
      } else if (this.animMode === 'attack') {
        if (p < 0.35) {
          const w = p / 0.35;
          armRx = -0.18 - w * 1.45;
          armRz = -0.42 - w * 0.4;
          bounceY = w * 0.12;
        } else {
          const s = (p - 0.35) / 0.65;
          const swing = Math.sin(s * Math.PI);
          armRx = -1.63 + swing * 2.55;
          armRz = -0.82 + swing * 0.95;
          bounceY = swing * 0.18;
        }
      }
      if (p >= 1) {
        this.animMode = 'idle';
        this.setMood(false);
      }
    }

    this.bodyBounce.position.y = bounceY;
    this.bodyBounce.scale.set(scaleXZ, scaleY, scaleXZ);
    this.headGroup.rotation.z = headTilt;
    this.armL.rotation.set(armLx, 0, armLz);
    this.armR.rotation.set(armRx, 0, armRz);
    this.legL.rotation.x = legLx;
    this.legR.rotation.x = legRx;
  }
}

/* --------------------- 진짜 3D 대리석 받침대 + 구름 + 신전 기둥 무대 빌더 --------------------- */
const magicRuneCache = {};
function getMagicCircleMat(hexColor) {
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
    // 육각 별빛 마법진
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
    magicRuneCache[hexColor] = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      side: THREE.DoubleSide
    });
  }
  return magicRuneCache[hexColor];
}

function buildOlympusStage3D() {
  const stage = new THREE.Group();
  stage.name = 'OlympusStage3D';

  const marbleM = mat(0xFFFDF9, { rough: 0.52, metal: 0.04 });
  const marbleShade = mat(0xE2E8F0, { rough: 0.58, metal: 0.04 });
  const goldM = mat(0xFACC15, { metal: 0.72, rough: 0.24, emissive: 0xB45309, emissiveIntensity: 0.08 });
  const cloudM = mat(0xFFFFFF, { rough: 0.65, metal: 0.01, emissive: 0xE0F2FE, emissiveIntensity: 0.14 });

  // 1. 시안 스타일의 금테 사각 대리석 기둥 받침대 (발바닥 y=0 밀착)
  const topSlab = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.18, 1.78), marbleM);
  topSlab.position.y = -0.09;
  const goldTrimTop = new THREE.Mesh(new THREE.BoxGeometry(1.83, 0.055, 1.83), goldM);
  goldTrimTop.position.y = -0.19;

  const columnCore = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.86, 1.36), marbleShade);
  columnCore.position.y = -0.64;

  // 사각 기둥 4면 세로 대리석 홈 디테일
  [-0.42, 0, 0.42].forEach((offset) => {
    [-1, 1].forEach((s) => {
      const ribZ = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.68, 6, 8), marbleM);
      ribZ.position.set(offset, -0.64, s * 0.68);
      const ribX = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.68, 6, 8), marbleM);
      ribX.position.set(s * 0.68, -0.64, offset);
      stage.add(ribZ, ribX);
    });
  });

  const baseRing = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.20, 1.86), marbleM);
  baseRing.position.y = -1.14;

  // 발밑 별빛 마법진 & 부드러운 접촉 그림자
  const magicRing = new THREE.Mesh(
    new THREE.PlaneGeometry(1.54, 1.54),
    getMagicCircleMat(0x7DD3FC)
  );
  magicRing.rotation.x = -Math.PI / 2;
  magicRing.position.y = 0.008;

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.64, 28),
    new THREE.MeshBasicMaterial({ color: 0x1E293B, transparent: true, opacity: 0.20 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.004;

  stage.add(topSlab, goldTrimTop, columnCore, baseRing, magicRing, shadow);

  // 2. 원경 신전 기둥 & 뭉게구름
  const bgGroup = new THREE.Group();
  [-2.15, 2.2].forEach((x, idx) => {
    const colGrp = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 2.2, 14), marbleShade);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.14, 0.54), marbleM);
    cap.position.y = 1.14;
    const capGold = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.46), goldM);
    capGold.position.y = 1.04;
    colGrp.add(shaft, cap, capGold);
    colGrp.position.set(x, 0.55 + idx * 0.15, -2.5);
    bgGroup.add(colGrp);
  });

  const clouds = [];
  [
    { x: -1.85, y: 0.15, z: -1.6, s: 0.72 },
    { x:  1.95, y: 0.45, z: -1.8, s: 0.68 },
    { x: -1.45, y: 2.35, z: -2.4, s: 0.58 },
    { x:  1.55, y: 2.55, z: -2.6, s: 0.62 },
    { x:  0.00, y: -0.78, z: -1.1, s: 1.05 }
  ].forEach((cs) => {
    const cg = new THREE.Group();
    [[0, 0, 0, 0.45], [-0.36, -0.06, 0.04, 0.34], [0.38, -0.08, 0.02, 0.33], [0.14, 0.18, -0.05, 0.32]]
      .forEach(([cx, cy, cz, r]) => {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), cloudM);
        puff.position.set(cx, cy, cz);
        cg.add(puff);
      });
    cg.position.set(cs.x, cs.y, cs.z);
    cg.scale.setScalar(cs.s);
    cg.userData = { baseX: cs.x, baseY: cs.y, phase: Math.random() * 6.28 };
    bgGroup.add(cg);
    clouds.push(cg);
  });

  stage.add(bgGroup);
  return { stage, bgGroup, clouds, magicRing };
}

/* --------------------- 3D 인터랙티브 영웅 뷰어 인스턴스 --------------------- */
class Hero3DViewer {
  constructor(container, opts = {}) {
    this.container = container;
    this.mode = opts.mode || 'home'; // 'home' | 'wardrobe' | 'battle' | 'box'
    this.onTap = opts.onTap || null;
    this.disposed = false;
    this.equipped = Object.assign({}, opts.equipped);

    this.scene = new THREE.Scene();
    const w = Math.max(96, container.clientWidth || 260);
    const h = Math.max(96, container.clientHeight || 260);

    this.camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 40);
    if (this.mode === 'battle') {
      this.camera.position.set(0, 1.32, 4.95);
      this.camera.lookAt(0, 1.06, 0);
    } else if (this.mode === 'wardrobe') {
      this.camera.position.set(0, 1.42, 5.95);
      this.camera.lookAt(0, 1.00, 0);
    } else if (this.mode === 'box') {
      this.camera.position.set(0, 1.38, 5.55);
      this.camera.lookAt(0, 1.02, 0);
    } else {
      this.camera.position.set(0, 1.38, 5.45);
      this.camera.lookAt(0, 0.96, 0);
    }

    this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.setSize(w, h);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;

    this.canvas = this.renderer.domElement;
    this.canvas.className = 'hero-3d-canvas';
    container.innerHTML = '';
    container.appendChild(this.canvas);

    // 따뜻한 픽사 토이 4점 스튜디오 조명 (턱 아래까지 화사한 피치 바운스 라이트!)
    const hemi = new THREE.HemisphereLight(0xFFFFFF, 0xFFD4B8, 1.75);
    const key = new THREE.DirectionalLight(0xFFF9EE, 1.38);
    key.position.set(3.2, 6.2, 5.4);
    const rim = new THREE.DirectionalLight(0xBAE6FD, 1.05);
    rim.position.set(-4.0, 3.8, -3.2);
    const fill = new THREE.DirectionalLight(0xFFCBA4, 0.78);
    fill.position.set(0, -1.8, 4.2);
    this.scene.add(hemi, key, rim, fill);

    // 3D 대리석 무대 (home / wardrobe는 진짜 3D 받침대·구름·기둥 씬 통합!)
    this.stageFX = null;
    if (this.mode !== 'battle') {
      this.stageFX = buildOlympusStage3D();
      this.scene.add(this.stageFX.stage);
    }

    // 회전 그룹 + 초귀요미 2등신 3D 피규어 즉시 생성 (로딩 0초!)
    this.pivot = new THREE.Group();
    this.pivot.rotation.y = this.mode === 'battle' ? 0.58 : 0.08;
    this.scene.add(this.pivot);

    this.heroRig = new CuteChibiHeroRig(this.equipped);
    this.pivot.add(this.heroRig.root);
    this._syncStageRarity();

    // 3D 반짝이 파티클 그룹
    this.particles = [];
    this.particleGroup = new THREE.Group();
    this.scene.add(this.particleGroup);
    this.ringFX = null;

    this.spinVelocity = 0;
    this.isDragging = false;
    this.dragDist = 0;
    this.lastX = 0;
    this.clock = new THREE.Clock();

    if (container.dataset) container.dataset.ready3d = '1';

    this._bindPointer();
    this._bindResize();
    activeViewers.add(this);
    this._tick();
  }

  _bindPointer() {
    if (this.mode === 'battle') return;
    const el = this.canvas;
    const onDown = (e) => {
      this.isDragging = true;
      this.dragDist = 0;
      this.lastX = e.clientX;
      this.spinVelocity = 0;
      if (el.setPointerCapture) {
        try { el.setPointerCapture(e.pointerId); } catch (_) {}
      }
    };
    const onMove = (e) => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastX;
      this.lastX = e.clientX;
      this.dragDist += Math.abs(dx);
      const delta = dx * 0.015;
      this.pivot.rotation.y += delta;
      this.spinVelocity = delta;
    };
    const onUp = () => {
      if (!this.isDragging) return;
      this.isDragging = false;
      if (this.dragDist < 8) {
        this.playCheer();
        this.triggerSituationBurst('tap');
        if (this.onTap) this.onTap();
      }
    };
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    this._cleanupPointer = () => {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
    };
  }

  _bindResize() {
    if (typeof ResizeObserver !== 'undefined') {
      this._ro = new ResizeObserver(() => {
        if (this.disposed) return;
        const w = Math.max(80, this.container.clientWidth);
        const h = Math.max(80, this.container.clientHeight);
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(w, h);
      });
      this._ro.observe(this.container);
    }
  }

  equip(equipped, changedSlot) {
    this.equipped = Object.assign({}, equipped);
    this.heroRig.applyEquipped(this.equipped, changedSlot);

    if (changedSlot === 'helmet') {
      this.burstParticles(0xFACC15, 18, 1.85);
    } else if (changedSlot === 'outfit') {
      this.spawnTransformRing();
      this.burstParticles(0x38BDF8, 22, 1.15);
    } else if (changedSlot === 'weapon') {
      this.burstParticles(0xF59E0B, 20, 1.35);
    } else if (changedSlot === 'set') {
      this.spinVelocity = 0;
      this.twirlState = { t: 0, dur: 0.56, startY: this.pivot.rotation.y, endY: 0.08 + Math.PI * 2 };
      this.spawnTransformRing();
      this.burstParticles(0xFACC15, 28, 1.45);
    } else if (changedSlot === 'hero') {
      this.spinVelocity = 0;
      this.twirlState = { t: 0, dur: 0.52, startY: this.pivot.rotation.y, endY: 0.08 + Math.PI * 2 };
      this.burstParticles(0xFEF08A, 24, 1.45);
    }
  }

  playOneShot(name) {
    if (name === 'Cheer') this.heroRig.playAnim('cheer', 0.85);
    else if (name === 'Jump_Full_Short') this.heroRig.playAnim('jump', 0.72);
    else this.heroRig.playAnim('attack', 0.62);
  }

  playCheer() {
    this.heroRig.playAnim(Math.random() < 0.6 ? 'cheer' : 'jump', 0.85);
  }

  _syncStageRarity() {
    if (!this.stageFX || !this.stageFX.magicRing) return;
    const r = (this.heroRig && this.heroRig.topRarity) || 'common';
    const colMap = { common: 0xBAE6FD, rare: 0x38BDF8, epic: 0xC084FC, legendary: 0xFACC15 };
    this.stageFX.magicRing.material = getMagicCircleMat(colMap[r] || 0xBAE6FD);
    this.stageFX.magicRing.visible = r !== 'common';
  }

  playAttack() {
    this.heroRig.playAnim('attack', 0.64);
    this.triggerSituationBurst('attack');
  }

  triggerSituationBurst(kind) {
    const r = (this.heroRig && this.heroRig.topRarity) || 'common';
    if (kind === 'attack') {
      const col = r === 'legendary' ? 0xFACC15 : r === 'epic' ? 0xC084FC : r === 'rare' ? 0x38BDF8 : 0xFEF08A;
      this.burstParticles(col, r === 'legendary' ? 28 : 18, 1.35);
      return;
    }
    if (r === 'common') {
      this.burstParticles(0xA7F3D0, 6, 1.35);
    } else if (r === 'rare') {
      this.burstParticles(0x38BDF8, 14, 1.4);
    } else if (r === 'epic') {
      this.spawnTransformRing();
      this.burstParticles(0xC084FC, 22, 1.45);
    } else {
      this.spawnTransformRing();
      this.burstParticles(0xFACC15, 28, 1.5);
      this.burstParticles(0x38BDF8, 14, 1.25);
    }
  }

  spawnTransformRing() {
    if (this.ringFX) this.scene.remove(this.ringFX);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.74, 0.055, 10, 28),
      mat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.9, rough: 0.1, transparent: true, opacity: 1 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.15;
    ring.userData = { life: 0 };
    this.scene.add(ring);
    this.ringFX = ring;
  }

  burstParticles(colorHex, count = 16, yCenter = 1.3) {
    const geo = new THREE.OctahedronGeometry(0.075, 0);
    const pMat = mat(colorHex, { emissive: colorHex, emissiveIntensity: 0.85, rough: 0.14 });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, pMat);
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const spd = 1.15 + Math.random() * 1.35;
      m.position.set(Math.cos(a) * 0.25, yCenter + (Math.random() - 0.5) * 0.28, Math.sin(a) * 0.25);
      m.userData = {
        vx: Math.cos(a) * spd,
        vy: 1.0 + Math.random() * 1.5,
        vz: Math.sin(a) * spd,
        life: 0,
        maxLife: 0.52 + Math.random() * 0.24
      };
      this.particleGroup.add(m);
      this.particles.push(m);
    }
  }

  _tick() {
    if (this.disposed) return;
    this._raf = window.requestAnimationFrame(() => this._tick());
    if (this.mode === 'home' && document.querySelector('#myth-modal-root .myth-modal-backdrop')) {
      this.clock.getDelta();
      return;
    }
    const dt = Math.min(0.05, this.clock.getDelta());
    const elapsed = this.clock.elapsedTime;

    this.heroRig.update(dt);

    // 관성 회전 · 변신 360° 한 바퀴 정면 착지 · 3D 구름 미세 패럴랙스
    if (this.isDragging) {
      this.twirlState = null;
    } else if (this.twirlState) {
      const tw = this.twirlState;
      tw.t += dt;
      const u = Math.min(1, tw.t / tw.dur);
      const ease = 1 - Math.pow(1 - u, 3);
      this.pivot.rotation.y = tw.startY + (tw.endY - tw.startY) * ease;
      if (u >= 1) {
        this.pivot.rotation.y = 0.08;
        this.twirlState = null;
      }
    } else {
      if (Math.abs(this.spinVelocity) > 0.001) {
        this.pivot.rotation.y += this.spinVelocity;
        this.spinVelocity *= 0.91;
      } else if (this.mode !== 'battle') {
        this.pivot.rotation.y += Math.sin(elapsed * 0.85) * 0.0008;
      }
    }

    if (this.stageFX) {
      this.stageFX.magicRing.rotation.z = elapsed * 0.5;
      this.stageFX.clouds.forEach((c) => {
        c.position.y = c.userData.baseY + Math.sin(elapsed * 0.9 + c.userData.phase) * 0.08;
        c.position.x = c.userData.baseX + Math.sin(this.pivot.rotation.y) * 0.14;
      });
    }

    // 변신 빛고리 업데이트
    if (this.ringFX) {
      this.ringFX.userData.life += dt * 2.2;
      const l = this.ringFX.userData.life;
      if (l >= 1) {
        this.scene.remove(this.ringFX);
        this.ringFX = null;
      } else {
        this.ringFX.position.y = 0.15 + l * 2.0;
        this.ringFX.scale.setScalar(1 + l * 0.82);
        this.ringFX.material.opacity = 1 - l;
      }
    }

    // 3D 반짝이 파티클
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.userData.life += dt;
      if (p.userData.life >= p.userData.maxLife) {
        this.particleGroup.remove(p);
        this.particles.splice(i, 1);
      } else {
        p.position.x += p.userData.vx * dt;
        p.position.y += p.userData.vy * dt;
        p.position.z += p.userData.vz * dt;
        p.userData.vy -= 3.5 * dt;
        p.rotation.y += 6 * dt;
        p.scale.setScalar(Math.max(0.01, 1 - p.userData.life / p.userData.maxLife));
      }
    }

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    activeViewers.delete(this);
    if (this._raf) window.cancelAnimationFrame(this._raf);
    if (this._cleanupPointer) this._cleanupPointer();
    if (this._ro) this._ro.disconnect();
    try {
      this.renderer.dispose();
      this.renderer.forceContextLoss();
    } catch (_) {}
    if (this.canvas && this.canvas.parentNode) {
      this.canvas.parentNode.removeChild(this.canvas);
    }
  }
}

function mount(container, opts) {
  if (!container) return null;
  try {
    return new Hero3DViewer(container, opts);
  } catch (err) {
    console.warn('3D viewer fallback:', err);
    if (MythRPG.art && MythRPG.art.renderPaperDoll) {
      const cls = opts && opts.mode === 'battle' ? 'is-battle' : opts && opts.mode === 'wardrobe' ? 'is-wardrobe' : 'is-home-hero';
      container.innerHTML = MythRPG.art.renderPaperDoll(opts && opts.equipped, { className: cls });
    }
    return null;
  }
}

function disposeAll(except) {
  for (const v of [...activeViewers]) {
    if (v !== except) v.dispose();
  }
}

MythRPG.viewer3d = {
  mount,
  disposeAll,
  createHeroRig: (equipped) => new CuteChibiHeroRig(equipped)
};

window.dispatchEvent(new Event('myth3d:ready'));
