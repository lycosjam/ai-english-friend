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
  armor_poseidon:     { body: 0x06B6D4, sleeve: 0x0284C7, trim: 0xFACC15, pants: 0x0369A1, boot: 0xF59E0B, cape: 0x0284C7, emblem: 0x67E8F9, metal: 0.48, rough: 0.28, pauldron: true,  soccer: false },
  armor_athena:       { body: 0xFFFFFF, sleeve: 0xE0F2FE, trim: 0xFACC15, pants: 0x2563EB, boot: 0xD97706, cape: 0x2563EB, emblem: 0x38BDF8, metal: 0.45, rough: 0.28, pauldron: true,  soccer: false },
  armor_heracles:     { body: 0xFACC15, sleeve: 0xEAB308, trim: 0x92400E, pants: 0x78350F, boot: 0xB45309, cape: 0xD97706, emblem: 0xFEF08A, metal: 0.56, rough: 0.30, pauldron: true,  soccer: false },
  armor_champ_soccer: { body: 0x1E3A8A, sleeve: 0x1D4ED8, trim: 0xFACC15, pants: 0x0F172A, boot: 0xF59E0B, cape: 0xFACC15, emblem: 0xFEF08A, metal: 0.38, rough: 0.32, pauldron: false, soccer: true  },
  armor_zeus:         { body: 0xFFFBEB, sleeve: 0xFEF3C7, trim: 0xFACC15, pants: 0x1D4ED8, boot: 0xF59E0B, cape: 0x2563EB, emblem: 0x38BDF8, metal: 0.54, rough: 0.25, pauldron: true,  soccer: false }
};

function mat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.rough ?? 0.36,
    metalness: opts.metal ?? 0.12,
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

/* --------------------- 13종 영웅 3D 몽글몽글 입체 헤어 빌더 --------------------- */
function buildHair3D(hero, hasDomeHelmet) {
  const g = new THREE.Group();
  g.name = 'CuteHair3D';

  const hColor = colorNum(hero && hero.hair, 0xA85B2A);
  const hShade = colorNum(hero && hero.hairShade, 0x7C3F19);
  const hairM = mat(hColor, { rough: 0.40, metal: 0.06 });
  const shadeM = mat(hShade, { rough: 0.44, metal: 0.05 });
  const goldM = mat(0xFACC15, { metal: 0.68, rough: 0.20, emissive: 0xF59E0B, emissiveIntensity: 0.16 });

  // [중요] Three.js SphereGeometry: phi=0.5π가 정면(+Z), phi=1.5π가 뒤통수(-Z)!
  // 1) 정수리 캡 (이마 위 헤어라인까지만 덮어 얼굴과 눈을 100% 시원하게 노출!)
  const topCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.575, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.34),
    hairM
  );
  topCap.scale.set(1.07, 0.99, 1.03);
  topCap.position.set(0, 0.52, -0.02);
  g.add(topCap);

  // 2) 뒤통수 캡 (오른쪽 귀 0.92π → 뒤통수 1.5π → 왼쪽 귀 2.08π만 부드럽게 감싸 턱 아래 틈새 0%!)
  const backCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.556, 28, 22, Math.PI * 0.92, Math.PI * 1.16, Math.PI * 0.18, Math.PI * 0.52),
    hairM
  );
  backCap.scale.set(1.055, 0.96, 1.03);
  backCap.position.set(0, 0.50, -0.02);
  g.add(backCap);

  // 3) 이마 위쪽을 부드럽게 감싸는 넨도로이드 3D 앞머리 (눈 위에서 깔끔히 정리!)
  const bangSpecs = [
    { x: -0.32, y: 0.77, z: 0.37, sx: 0.145, sy: 0.12, sz: 0.095, rz: 0.34 },
    { x: -0.16, y: 0.81, z: 0.43, sx: 0.15,  sy: 0.115, sz: 0.095, rz: 0.14 },
    { x:  0.00, y: 0.82, z: 0.45, sx: 0.16,  sy: 0.115, sz: 0.095, rz: 0.00 },
    { x:  0.16, y: 0.81, z: 0.43, sx: 0.15,  sy: 0.115, sz: 0.095, rz: -0.14 },
    { x:  0.32, y: 0.77, z: 0.37, sx: 0.145, sy: 0.12, sz: 0.095, rz: -0.34 }
  ];
  bangSpecs.forEach((b) => {
    const tuft = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 12), hairM);
    tuft.scale.set(b.sx, b.sy, b.sz);
    tuft.position.set(b.x, b.y, b.z);
    tuft.rotation.z = b.rz;
    g.add(tuft);
  });

  // 4) 귀 앞 볼 옆으로 부드럽게 얼굴을 감싸는 슬림 사이드락
  [-1, 1].forEach((s) => {
    const side = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.18, 8, 12), shadeM);
    side.position.set(s * 0.485, 0.50, 0.14);
    side.rotation.z = -s * 0.08;
    g.add(side);
  });

  const style = (hero && hero.hairStyle) || 'sunny';
  if (style === 'long_wise') {
    // 아테나: 부드러운 단발 옆머리 + 뒤 긴머리 + 황금 머리핀
    [-1, 1].forEach((s) => {
      const lock = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.38, 8, 12), hairM);
      lock.position.set(s * 0.51, 0.25, -0.05);
      g.add(lock);
    });
    const backLong = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 0.22, 10, 14), shadeM);
    backLong.scale.set(1.22, 1.0, 0.55);
    backLong.position.set(0, 0.20, -0.44);
    const clip = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), goldM);
    clip.position.set(0.34, 0.75, 0.45);
    g.add(backLong, clip);
  } else if (style === 'ponytail') {
    // 아르테미스: 통통하고 귀여운 사이드 포니테일 + 황금 방울 리본
    const tie = new THREE.Mesh(new THREE.SphereGeometry(0.10, 12, 12), goldM);
    tie.position.set(-0.56, 0.62, -0.18);
    const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.44, 10, 14), hairM);
    tail.position.set(-0.70, 0.38, -0.24);
    tail.rotation.z = -0.34;
    g.add(tie, tail);
  } else if (style === 'spiky' || style === 'zeus_crown') {
    if (!hasDomeHelmet) {
      [-0.30, 0, 0.30].forEach((x, idx) => {
        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.28, 10), hairM);
        sp.position.set(x, 1.07 + (idx === 1 ? 0.04 : 0), 0.10);
        sp.rotation.z = -x * 0.8;
        g.add(sp);
      });
    }
    if (style === 'zeus_crown') {
      [-1, 1].forEach((s) => {
        const bolt = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.22, 4), goldM);
        bolt.position.set(s * 0.56, 0.48, 0.10);
        bolt.rotation.z = -s * 0.55;
        g.add(bolt);
      });
    }
  } else if (style === 'wave') {
    [-0.34, 0, 0.34].forEach((x) => {
      const curl = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 12), shadeM);
      curl.position.set(x, 0.16, -0.44);
      g.add(curl);
    });
  } else if (!hasDomeHelmet) {
    // 꼬마 아폴론 등: 귀여운 정수리 바보털(아호게)!
    const ahoge = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.042, 8, 16, Math.PI * 1.15), hairM);
    ahoge.position.set(0.04, 1.09, 0.06);
    ahoge.rotation.z = -0.35;
    g.add(ahoge);
  }

  return g;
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

    // 전체 바운스/스쿼시-스트레치 그룹
    this.bodyBounce = new THREE.Group();
    this.root.add(this.bodyBounce);

    // 1. 통통한 다리 & 반짝이는 둥근 장난감 부츠
    this.legL = new THREE.Group();
    this.legL.position.set(-0.15, 0.35, 0);
    this.legR = new THREE.Group();
    this.legR.position.set(0.15, 0.35, 0);

    this.pantsMat = mat(0x92400E, { rough: 0.5 });
    this.bootMat = mat(0x9A5016, { rough: 0.32, metal: 0.12 });
    this.bodyMat = mat(0xF7DC9C, { rough: 0.45, metal: 0.12 });
    this.sleeveMat = mat(0xF4C86A, { rough: 0.45, metal: 0.12 });
    this.skinMat = mat(0xFFE2C6, { rough: 0.36, metal: 0.02 });

    [this.legL, this.legR].forEach((leg) => {
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.12, 8, 14), this.pantsMat);
      thigh.position.y = -0.10;
      const boot = new THREE.Mesh(new THREE.SphereGeometry(0.135, 18, 14), this.bootMat);
      boot.scale.set(1.02, 0.72, 1.28);
      boot.position.set(0, -0.255, 0.035);
      leg.add(thigh, boot);
      this.bodyBounce.add(leg);
    });

    // 2. 말랑한 서양배 곡선 2등신 몸통 (LatheGeometry)
    this.torsoGroup = new THREE.Group();
    this.torsoGroup.position.set(0, 0.34, 0);
    this.bodyBounce.add(this.torsoGroup);

    const torsoPts = [
      new THREE.Vector2(0.01, 0.00),
      new THREE.Vector2(0.24, 0.02),
      new THREE.Vector2(0.32, 0.10),
      new THREE.Vector2(0.33, 0.24),
      new THREE.Vector2(0.29, 0.40),
      new THREE.Vector2(0.24, 0.52),
      new THREE.Vector2(0.15, 0.57),
      new THREE.Vector2(0.01, 0.58)
    ];
    this.torsoMesh = new THREE.Mesh(new THREE.LatheGeometry(torsoPts, 28), this.bodyMat);
    this.torsoGroup.add(this.torsoMesh);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.12, 16), this.skinMat);
    neck.position.y = 0.59;
    this.torsoGroup.add(neck);

    this.outfitExtras = new THREE.Group();
    this.torsoGroup.add(this.outfitExtras);

    // 3. 통통한 양팔 + 복숭아빛 둥근 마시멜로 손 (오른손 무기 앵커 포함!)
    this.armL = new THREE.Group();
    this.armL.position.set(-0.31, 0.46, 0);
    this.armR = new THREE.Group();
    this.armR.position.set(0.31, 0.46, 0);

    const makeArm = (armGrp, isRight) => {
      const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.102, 0.17, 10, 14), this.sleeveMat);
      sleeve.position.y = -0.10;
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.108, 18, 14), this.skinMat);
      hand.position.y = -0.25;
      armGrp.add(sleeve, hand);
      if (isRight) {
        this.weaponAnchor = new THREE.Group();
        this.weaponAnchor.position.set(0.03, -0.24, 0.06);
        this.weaponAnchor.rotation.set(0.14, 0, -0.26);
        armGrp.add(this.weaponAnchor);
      }
      this.torsoGroup.add(armGrp);
    };
    makeArm(this.armL, false);
    makeArm(this.armR, true);

    // 4. 동글동글 초귀요미 2등신 머리 + 반짝이는 큰 눈 + 볼터치 + 표정 변화!
    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 0.62, 0);
    this.torsoGroup.add(this.headGroup);

    const faceSphere = new THREE.Mesh(new THREE.SphereGeometry(0.54, 36, 28), this.skinMat);
    faceSphere.scale.set(1.07, 0.96, 1.01);
    faceSphere.position.y = 0.50;
    this.headGroup.add(faceSphere);

    // 귀여운 둥근 양귀
    [-1, 1].forEach((s) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.108, 14, 12), this.skinMat);
      ear.scale.set(0.65, 1.0, 0.72);
      ear.position.set(s * 0.555, 0.48, 0.02);
      this.headGroup.add(ear);
    });

    // 아주 작은 단추 코
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), mat(0xF4BFA0, { rough: 0.4 }));
    nose.scale.set(1.1, 0.85, 0.75);
    nose.position.set(0, 0.435, 0.548);
    this.headGroup.add(nose);

    // 핑크 젤리 볼터치 (귀여움 핵심!)
    const blushM = mat(0xFF7B9C, { rough: 0.35, transparent: true, opacity: 0.55 });
    [-1, 1].forEach((s) => {
      const blush = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), blushM);
      blush.scale.set(1.25, 0.68, 0.25);
      blush.position.set(s * 0.315, 0.36, 0.445);
      blush.rotation.y = s * 0.46;
      this.headGroup.add(blush);
    });

    // 반짝이는 픽사·넨도로이드 큰 눈 (일반 눈 + 웃는 눈 ^ ^ 전환!)
    this.irisMat = mat(0x3B82F6, { rough: 0.08, metal: 0.08, emissive: 0x3B82F6, emissiveIntensity: 0.32 });
    const pupilM = mat(0x181826, { rough: 0.05, metal: 0.1 });
    const whiteGlow = mat(0xFFFFFF, { rough: 0.02, emissive: 0xFFFFFF, emissiveIntensity: 0.95 });
    const lashM = mat(0x1E1B2E, { rough: 0.28 });

    this.eyesOpen = [];
    this.eyesHappy = [];
    [-1, 1].forEach((s) => {
      const eyeWrap = new THREE.Group();
      eyeWrap.position.set(s * 0.205, 0.485, 0.495);
      eyeWrap.rotation.y = s * 0.28;

      // 반짝이는 큰 눈동자
      const openGrp = new THREE.Group();
      const base = new THREE.Mesh(new THREE.SphereGeometry(0.112, 22, 18), pupilM);
      base.scale.set(0.86, 1.08, 0.34);

      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.088, 18, 14), this.irisMat);
      iris.scale.set(0.84, 0.84, 0.30);
      iris.position.set(0, -0.026, 0.014);

      // 픽사 핵심! 대형 + 소형 2단 흰색 하이라이트
      const catchBig = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), whiteGlow);
      catchBig.scale.set(1.0, 1.1, 0.4);
      catchBig.position.set(-0.032, 0.044, 0.036);

      const catchSmall = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), whiteGlow);
      catchSmall.scale.set(1.0, 1.0, 0.4);
      catchSmall.position.set(0.034, -0.042, 0.035);

      // 동그란 귀여운 속눈썹 호
      const lash = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.014, 8, 18, Math.PI * 0.85), lashM);
      lash.position.set(0, 0.038, 0.015);
      lash.rotation.z = Math.PI * 0.075;

      openGrp.add(base, iris, catchBig, catchSmall, lash);
      eyeWrap.add(openGrp);
      this.eyesOpen.push(openGrp);

      // 환호할 때 ^ ^ 반달 웃는 눈!
      const happyGrp = new THREE.Group();
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.02, 10, 20, Math.PI * 0.9), lashM);
      arc.position.set(0, -0.02, 0.025);
      arc.rotation.z = Math.PI * 0.05;
      happyGrp.add(arc);
      happyGrp.visible = false;
      eyeWrap.add(happyGrp);
      this.eyesHappy.push(happyGrp);

      this.headGroup.add(eyeWrap);
    });

    // 귀여운 미소 입 (기본 ◡ 미소 / 환호 활짝 웃는 입)
    this.mouthIdle = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.015, 8, 18, Math.PI * 0.78), lashM);
    this.mouthIdle.position.set(0, 0.375, 0.525);
    this.mouthIdle.rotation.z = Math.PI * 1.11;
    this.headGroup.add(this.mouthIdle);

    this.mouthHappy = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 12), mat(0xFB7185, { rough: 0.3 }));
    this.mouthHappy.scale.set(1.25, 0.88, 0.38);
    this.mouthHappy.position.set(0, 0.34, 0.522);
    this.mouthHappy.visible = false;
    this.headGroup.add(this.mouthHappy);

    // 동적 파츠 슬롯
    this.hairGroup = null;
    this.helmetGroup = null;
    this.weaponGroup = null;
    this.capeMesh = null;

    // 애니메이션 상태
    this.t = Math.random() * 6;
    this.blinkTimer = 1.6 + Math.random() * 2.2;
    this.blinkPhase = 0;
    this.animMode = 'idle'; // 'idle' | 'cheer' | 'jump' | 'attack'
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
      skin: '#FFE2C6', hair: '#A85B2A', hairShade: '#7C3F19', eyeColor: '#2563EB', accent: '#38BDF8', hairStyle: 'sunny'
    };
    const st = OUTFIT_STYLES[eq.outfitId] || OUTFIT_STYLES.armor_trainee;
    const hasDomeHelmet = /helm_trainee|helm_bronze|helm_hephaestus|helm_athena|helm_heracles/.test(eq.helmetId || '');

    // 피부 & 눈 색상 업데이트
    this.skinMat.color.setHex(colorNum(hero.skin, 0xFFE2C6));
    const eyeHex = colorNum(hero.accent || hero.eyeColor, 0x3B82F6);
    this.irisMat.color.setHex(eyeHex);
    this.irisMat.emissive.setHex(eyeHex);

    // 의상 컬러 업데이트
    this.bodyMat.color.setHex(st.body);
    this.bodyMat.metalness = st.metal;
    this.bodyMat.roughness = st.rough;
    this.sleeveMat.color.setHex(st.sleeve);
    this.sleeveMat.metalness = st.metal * 0.7;
    this.sleeveMat.roughness = st.rough;
    this.pantsMat.color.setHex(st.pants);
    this.bootMat.color.setHex(st.boot);

    // 헤어 교체
    if (this.hairGroup) this.headGroup.remove(this.hairGroup);
    this.hairGroup = buildHair3D(hero, hasDomeHelmet);
    this.headGroup.add(this.hairGroup);

    // 의상 3D 디테일 (칼라·벨트·보석·어깨갑옷·망토)
    this.outfitExtras.clear();
    this.capeMesh = null;

    const trimM = mat(st.trim, { metal: Math.max(0.32, st.metal), rough: 0.28 });
    const emblemM = mat(st.emblem, { metal: 0.42, rough: 0.18, emissive: st.emblem, emissiveIntensity: 0.45 });

    // 둥근 옷깃 칼라
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.046, 10, 24), trimM);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.54;
    this.outfitExtras.add(collar);

    // 허리 벨트 + 버클
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.335, 0.345, 0.095, 24), trimM);
    belt.position.y = 0.17;
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.09), emblemM);
    buckle.position.set(0, 0.17, 0.33);
    this.outfitExtras.add(belt, buckle);

    // 가슴 엠블럼 or 축구 줄무늬
    if (st.soccer) {
      [-0.12, 0.12].forEach((x) => {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.32, 0.045), trimM);
        stripe.position.set(x, 0.36, 0.295);
        this.outfitExtras.add(stripe);
      });
      const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.04, 16), emblemM);
      badge.rotation.x = Math.PI / 2;
      badge.position.set(0, 0.39, 0.305);
      this.outfitExtras.add(badge);
    } else {
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.105, 0), emblemM);
      gem.scale.set(1.05, 1.1, 0.55);
      gem.position.set(0, 0.39, 0.305);
      this.outfitExtras.add(gem);
    }

    // 갑옷형 둥근 미니 어깨 견갑 (몸에 찰싹 밀착!)
    if (st.pauldron) {
      [-1, 1].forEach((s) => {
        const pad = new THREE.Mesh(new THREE.SphereGeometry(0.145, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), trimM);
        pad.scale.set(1.05, 0.74, 1.05);
        pad.position.set(s * 0.30, 0.49, 0);
        pad.rotation.z = -s * 0.24;
        this.outfitExtras.add(pad);
      });
    }

    // 펄럭이는 3D 망토
    if (st.cape != null) {
      const capeM = mat(st.cape, { rough: 0.45, metal: 0.08, doubleSide: true });
      const cape = new THREE.Mesh(
        new THREE.CylinderGeometry(0.20, 0.42, 0.62, 16, 1, true, Math.PI * 0.68, Math.PI * 0.64),
        capeM
      );
      cape.position.set(0, 0.25, -0.14);
      cape.rotation.x = 0.22;
      this.outfitExtras.add(cape);
      this.capeMesh = cape;
    }

    // 투구 교체
    if (this.helmetGroup) this.headGroup.remove(this.helmetGroup);
    this.helmetGroup = buildHelmet3D(eq.helmetId);
    this.headGroup.add(this.helmetGroup);
    if (changedSlot === 'helmet' || changedSlot === 'set') {
      this.helmetDropT = 1.0;
      this.helmetGroup.position.y = 0.65;
    }

    // 무기 교체
    if (this.weaponGroup) this.weaponAnchor.remove(this.weaponGroup);
    this.weaponGroup = buildWeapon3D(eq.weaponId);
    this.weaponAnchor.add(this.weaponGroup);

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

    // 3. 망토 부드러운 바람 펄럭임
    if (this.capeMesh) {
      this.capeMesh.rotation.x = 0.22 + Math.sin(this.t * 3.4) * 0.06;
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
function buildOlympusStage3D() {
  const stage = new THREE.Group();
  stage.name = 'OlympusStage3D';

  const marbleM = mat(0xFFFDF8, { rough: 0.34, metal: 0.05 });
  const marbleShade = mat(0xE2E8F0, { rough: 0.42, metal: 0.05 });
  const goldM = mat(0xFACC15, { metal: 0.72, rough: 0.22, emissive: 0xB45309, emissiveIntensity: 0.08 });
  const cloudM = mat(0xFFFFFF, { rough: 0.55, metal: 0.02, emissive: 0xE0F2FE, emissiveIntensity: 0.15 });

  // 1. 입체 3D 대리석 받침대 (캐릭터 발 아래 y=0에 딱 밀착!)
  const topSlab = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.16, 0.16, 36), marbleM);
  topSlab.position.y = -0.08;
  const goldTrimTop = new THREE.Mesh(new THREE.TorusGeometry(1.14, 0.045, 10, 36), goldM);
  goldTrimTop.rotation.x = Math.PI / 2;
  goldTrimTop.position.y = -0.02;

  const columnCore = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.96, 0.62, 24), marbleShade);
  columnCore.position.y = -0.47;

  // 대리석 홈(Fluting) 디테일
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.46, 6, 8), marbleM);
    rib.position.set(Math.sin(a) * 0.88, -0.47, Math.cos(a) * 0.88);
    stage.add(rib);
  }

  const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.24, 0.18, 32), marbleM);
  baseRing.position.y = -0.84;

  // 마법 빛고리 & 캐릭터 발바닥 접촉 그림자!
  const magicRing = new THREE.Mesh(
    new THREE.RingGeometry(0.82, 0.98, 36),
    new THREE.MeshBasicMaterial({ color: 0x7DD3FC, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
  );
  magicRing.rotation.x = -Math.PI / 2;
  magicRing.position.y = 0.008;

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.62, 28),
    new THREE.MeshBasicMaterial({ color: 0x0F172A, transparent: true, opacity: 0.22 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.004;

  stage.add(topSlab, goldTrimTop, columnCore, baseRing, magicRing, shadow);

  // 2. 원경 3D 올림포스 신전 기둥 2개 + 몽글몽글 3D 떠다니는 구름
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
  const cloudSpots = [
    { x: -1.85, y: 0.15, z: -1.6, s: 0.72 },
    { x:  1.95, y: 0.45, z: -1.8, s: 0.68 },
    { x: -1.45, y: 2.35, z: -2.4, s: 0.58 },
    { x:  1.55, y: 2.55, z: -2.6, s: 0.62 },
    { x:  0.00, y: -0.78, z: -1.1, s: 1.05 }
  ];
  cloudSpots.forEach((cs) => {
    const cg = new THREE.Group();
    [
      [0, 0, 0, 0.45],
      [-0.36, -0.06, 0.04, 0.34],
      [0.38, -0.08, 0.02, 0.33],
      [0.14, 0.18, -0.05, 0.32]
    ].forEach(([cx, cy, cz, r]) => {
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
    this.mode = opts.mode || 'home'; // 'home' | 'wardrobe' | 'battle'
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
    const hemi = new THREE.HemisphereLight(0xFFFDF9, 0xFFD9C0, 1.65);
    const key = new THREE.DirectionalLight(0xFFF7E6, 1.48);
    key.position.set(3.2, 6.2, 5.4);
    const rim = new THREE.DirectionalLight(0x7DD3FC, 0.95);
    rim.position.set(-4.0, 3.6, -3.2);
    const fill = new THREE.DirectionalLight(0xFFE8CC, 0.62);
    fill.position.set(-2.5, 1.6, 4.5);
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
        this.burstParticles(0xFACC15, 16, 1.45);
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
      this.spinVelocity = 0.22;
      this.spawnTransformRing();
      this.burstParticles(0xFACC15, 28, 1.45);
    } else if (changedSlot === 'hero') {
      this.spinVelocity = 0.24;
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

  playAttack() {
    this.heroRig.playAnim('attack', 0.64);
    this.burstParticles(0xFEF08A, 18, 1.35);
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

    // 관성 회전 & 3D 구름 미세 패럴랙스
    if (!this.isDragging) {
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
