/* =========================================================
   js/myth-3d.js · 실시간 360° 인터랙티브 3D 피규어 뷰어 (Three.js + KayKit CC0)
   - 손가락/마우스 360도 드래그 회전 + 관성 + 터치 점프/환호
   - 13영웅 + 12투구 + 12의상 + 12무기 실시간 3D 파츠 교체 (리로드 0%)
   - 부위별 장착 모션(투구 낙하 바운스 · 의상 빛고리 점프 · 무기 스윙) + 3D 반짝이 파티클
   ========================================================= */
import * as THREE from '../vendor/three.module.js';
import { GLTFLoader } from '../vendor/GLTFLoader.js';
import * as SkeletonUtils from '../vendor/SkeletonUtils.js';

const MythRPG = (window.MythRPG = window.MythRPG || {});

const loader = new GLTFLoader();
const modelCache = new Map(); // archetype -> Promise<gltf>
const activeViewers = new Set();

const HERO_ARCHETYPE = {
  apollo_kid: 'rogue',
  hermes: 'rogue',
  theseus: 'knight',
  hephaestus: 'barbarian',
  poseidon: 'mage',
  athena: 'knight',
  heracles: 'barbarian',
  apollon: 'rogue',
  artemis: 'rogue',
  achilles: 'knight',
  perseus: 'knight',
  odysseus: 'rogue',
  zeus: 'mage'
};

const OUTFIT_STYLES = {
  armor_trainee:      { body: 0xF5D58E, cape: null,     trim: 0xB45309, emblem: 0xFACC15, metal: 0.15, rough: 0.65 },
  armor_youth_soccer: { body: 0x38BDF8, cape: null,     trim: 0xFFFFFF, emblem: 0xFACC15, metal: 0.12, rough: 0.52 },
  armor_bronze:       { body: 0xD97706, cape: 0xDC2626, trim: 0xF59E0B, emblem: 0xFEF08A, metal: 0.55, rough: 0.36 },
  armor_hermes:       { body: 0x2DD4BF, cape: 0x38BDF8, trim: 0xFACC15, emblem: 0xFFFFFF, metal: 0.28, rough: 0.42 },
  armor_fire_soccer:  { body: 0xEF4444, cape: null,     trim: 0xF97316, emblem: 0xFEF08A, metal: 0.2,  rough: 0.45 },
  armor_artemis:      { body: 0x0F766E, cape: 0x14B8A6, trim: 0xE2E8F0, emblem: 0xFEF08A, metal: 0.25, rough: 0.5  },
  armor_hephaestus:   { body: 0x475569, cape: null,     trim: 0xF97316, emblem: 0xFACC15, metal: 0.65, rough: 0.35 },
  armor_poseidon:     { body: 0x06B6D4, cape: 0x0284C7, trim: 0xFACC15, emblem: 0x67E8F9, metal: 0.52, rough: 0.3  },
  armor_athena:       { body: 0xF8FAFC, cape: 0x2563EB, trim: 0xFACC15, emblem: 0x38BDF8, metal: 0.48, rough: 0.3  },
  armor_heracles:     { body: 0xFACC15, cape: 0xD97706, trim: 0x92400E, emblem: 0xFEF08A, metal: 0.62, rough: 0.32 },
  armor_champ_soccer: { body: 0x1E3A8A, cape: 0xFACC15, trim: 0xFACC15, emblem: 0xFEF08A, metal: 0.42, rough: 0.32 },
  armor_zeus:         { body: 0xFFFBEB, cape: 0x2563EB, trim: 0xFACC15, emblem: 0x38BDF8, metal: 0.58, rough: 0.26 }
};

function loadArchetype(archetype) {
  const key = archetype || 'rogue';
  if (!modelCache.has(key)) {
    modelCache.set(key, new Promise((resolve, reject) => {
      loader.load(`./assets/models/${key}.glb`, resolve, undefined, reject);
    }));
  }
  return modelCache.get(key);
}

function mat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.rough ?? 0.35,
    metalness: opts.metal ?? 0.2,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0
  });
}

/* --------------------- 12종 3D 투구 메시 빌더 (head 본 로컬 좌표) --------------------- */
function buildHelmet3D(helmetId) {
  const g = new THREE.Group();
  g.name = 'CustomHelmet3D';

  const goldM = mat(0xFACC15, { metal: 0.72, rough: 0.22, emissive: 0xB45309, emissiveIntensity: 0.08 });
  const silverM = mat(0xE2E8F0, { metal: 0.78, rough: 0.2 });
  const bronzeM = mat(0xD97706, { metal: 0.68, rough: 0.28 });
  const whiteM = mat(0xFFFFFF, { metal: 0.05, rough: 0.35 });
  const redM = mat(0xEF4444, { metal: 0.1, rough: 0.4 });
  const cyanGlow = mat(0x38BDF8, { metal: 0.2, rough: 0.15, emissive: 0x38BDF8, emissiveIntensity: 0.65 });
  const fireGlow = mat(0xF97316, { metal: 0.1, rough: 0.25, emissive: 0xF97316, emissiveIntensity: 0.55 });

  switch (helmetId) {
    case 'helm_trainee': {
      // 가죽 훈련 투구 (따뜻한 가죽 캡 + 청동 테두리)
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.57, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), mat(0x92400E, { rough: 0.65, metal: 0.08 }));
      cap.position.y = 0.62;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.055, 10, 24), bronzeM);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.63;
      g.add(cap, rim);
      break;
    }
    case 'helm_youth_soccer': {
      // 하얀 헤어밴드 + 하늘색 스트라이프 + 황금 별
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.085, 12, 28), whiteM);
      band.rotation.x = Math.PI / 2;
      band.position.y = 0.74;
      const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.565, 0.032, 8, 28), mat(0x0EA5E9, { rough: 0.35 }));
      stripe.rotation.x = Math.PI / 2;
      stripe.position.y = 0.74;
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), goldM);
      gem.position.set(0, 0.76, 0.58);
      g.add(band, stripe, gem);
      break;
    }
    case 'helm_bronze': {
      // 붉은 깃털 청동 투구
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.58, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), bronzeM);
      dome.position.y = 0.62;
      const crest = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.11, 10, 18, Math.PI * 1.15), redM);
      crest.rotation.y = Math.PI / 2;
      crest.position.set(0, 0.96, -0.02);
      const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.68), goldM);
      ridge.position.set(0, 1.16, 0);
      g.add(dome, crest, ridge);
      break;
    }
    case 'helm_hermes': {
      // 날개 달린 황금 모자
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.82, 0.07, 24), goldM);
      brim.position.y = 0.84;
      const crown = new THREE.Mesh(new THREE.SphereGeometry(0.52, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), goldM);
      crown.position.y = 0.84;
      [-1, 1].forEach((side) => {
        const wing = new THREE.Group();
        for (let i = 0; i < 3; i++) {
          const feather = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.24 - i * 0.03, 6, 10), whiteM);
          feather.position.set(side * (0.14 + i * 0.07), 0.1 - i * 0.06, -i * 0.07);
          feather.rotation.z = -side * (0.65 + i * 0.16);
          wing.add(feather);
        }
        wing.position.set(side * 0.56, 0.96, 0.02);
        g.add(wing);
      });
      g.add(brim, crown);
      break;
    }
    case 'helm_fire_soccer': {
      // 불꽃 무늬 헤드기어
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.09, 12, 24), redM);
      band.rotation.x = Math.PI / 2;
      band.position.y = 0.75;
      for (let i = -2; i <= 2; i++) {
        const flame = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.38 - Math.abs(i) * 0.06, 8), i === 0 ? goldM : fireGlow);
        const ang = i * 0.38;
        flame.position.set(Math.sin(ang) * 0.44, 0.96 + (2 - Math.abs(i)) * 0.04, Math.cos(ang) * 0.44);
        flame.rotation.z = -ang * 0.55;
        g.add(flame);
      }
      g.add(band);
      break;
    }
    case 'helm_artemis': {
      // 은빛 초승달 머리띠
      const tiara = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.06, 10, 24), silverM);
      tiara.rotation.x = Math.PI / 2;
      tiara.position.y = 0.78;
      const moon = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.07, 10, 20, Math.PI * 1.35), mat(0xFEF08A, { metal: 0.4, rough: 0.2, emissive: 0xFACC15, emissiveIntensity: 0.45 }));
      moon.position.set(0, 1.06, 0.46);
      moon.rotation.z = Math.PI * 0.65;
      g.add(tiara, moon);
      break;
    }
    case 'helm_hephaestus': {
      // 대장장이 고글 투구
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.58, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), mat(0x475569, { metal: 0.7, rough: 0.35 }));
      dome.position.y = 0.62;
      [-0.22, 0.22].forEach((x) => {
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.04, 10, 20), bronzeM);
        rim.position.set(x, 0.78, 0.52);
        const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.05, 16), mat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.6, rough: 0.15 }));
        lens.rotation.x = Math.PI / 2;
        lens.position.set(x, 0.78, 0.51);
        g.add(rim, lens);
      });
      g.add(dome);
      break;
    }
    case 'helm_poseidon': {
      // 산호 황금 왕관
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.5, 0.22, 16), goldM);
      base.position.y = 0.9;
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.36, 8), goldM);
        spike.position.set(Math.sin(a) * 0.45, 1.14, Math.cos(a) * 0.45);
        g.add(spike);
      }
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 14), cyanGlow);
      pearl.position.set(0, 0.96, 0.52);
      const coralM = mat(0xFB7185, { rough: 0.4 });
      [-1, 1].forEach((s) => {
        const branch = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.28, 6, 10), coralM);
        branch.position.set(s * 0.56, 1.06, 0);
        branch.rotation.z = -s * 0.45;
        g.add(branch);
      });
      g.add(base, pearl);
      break;
    }
    case 'helm_athena': {
      // 올빼미 황금 투구
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.58, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), goldM);
      dome.position.y = 0.62;
      const plume = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.1, 10, 18, Math.PI * 1.1), mat(0x2563EB, { rough: 0.35 }));
      plume.rotation.y = Math.PI / 2;
      plume.position.set(0, 1.02, -0.05);
      [-0.17, 0.17].forEach((x) => {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 12), cyanGlow);
        eye.position.set(x, 0.86, 0.48);
        g.add(eye);
      });
      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.16, 6), mat(0xF97316, { rough: 0.35 }));
      beak.rotation.x = Math.PI;
      beak.position.set(0, 0.78, 0.56);
      g.add(dome, plume, beak);
      break;
    }
    case 'helm_heracles': {
      // 네메아 사자 머리 투구
      const maneM = mat(0xD97706, { rough: 0.55 });
      const goldFur = mat(0xFACC15, { rough: 0.45 });
      const hood = new THREE.Mesh(new THREE.SphereGeometry(0.62, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.58), maneM);
      hood.position.y = 0.62;
      [-0.44, 0.44].forEach((x) => {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), goldFur);
        ear.position.set(x, 1.08, 0.1);
        g.add(ear);
      });
      const snout = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), goldFur);
      snout.scale.set(1.2, 0.72, 0.85);
      snout.position.set(0, 0.92, 0.48);
      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), mat(0x78350F, { rough: 0.4 }));
      nose.position.set(0, 0.92, 0.68);
      g.add(hood, snout, nose);
      break;
    }
    case 'helm_champ_soccer': {
      // 황금 월계관 왕관
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.07, 10, 28), goldM);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.82;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), goldM);
        leaf.scale.set(0.65, 1.5, 0.35);
        leaf.position.set(Math.sin(a) * 0.58, 0.92, Math.cos(a) * 0.58);
        leaf.rotation.y = a;
        leaf.rotation.z = 0.3;
        g.add(leaf);
      }
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), mat(0xFEF08A, { metal: 0.6, rough: 0.15, emissive: 0xFACC15, emissiveIntensity: 0.55 }));
      star.position.set(0, 1.12, 0.42);
      g.add(ring, star);
      break;
    }
    case 'helm_zeus': {
      // 번개 면류관 투구
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.52, 0.24, 12), goldM);
      crown.position.y = 0.88;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const ray = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.42, 6), i % 2 === 0 ? cyanGlow : goldM);
        ray.position.set(Math.sin(a) * 0.48, 1.18, Math.cos(a) * 0.48);
        g.add(ray);
      }
      const bolt1 = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.48, 4), cyanGlow);
      bolt1.position.set(0, 1.24, 0.5);
      bolt1.rotation.z = 0.28;
      g.add(crown, bolt1);
      break;
    }
    default:
      break;
  }
  return g;
}

/* --------------------- 12종 3D 무기 메시 빌더 (handslot.r 본 로컬 좌표, +Y 방향) --------------------- */
function buildWeapon3D(weaponId) {
  const g = new THREE.Group();
  g.name = 'CustomWeapon3D';

  const woodM = mat(0xB45309, { rough: 0.65, metal: 0.05 });
  const darkWood = mat(0x78350F, { rough: 0.7 });
  const goldM = mat(0xFACC15, { metal: 0.76, rough: 0.2, emissive: 0xB45309, emissiveIntensity: 0.08 });
  const bronzeM = mat(0xD97706, { metal: 0.68, rough: 0.26 });
  const silverM = mat(0xE2E8F0, { metal: 0.82, rough: 0.18 });
  const whiteM = mat(0xFFFFFF, { rough: 0.32 });
  const blackM = mat(0x1E293B, { rough: 0.4 });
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
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.065, 0.4, 10), darkWood);
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.09, 0.14), woodM);
      guard.position.y = 0.2;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.95, 0.07), mat(0xD97706, { rough: 0.55 }));
      blade.position.y = 0.72;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.125, 0.26, 4), mat(0xD97706, { rough: 0.55 }));
      tip.rotation.y = Math.PI / 4;
      tip.position.y = 1.32;
      g.add(handle, guard, blade, tip);
      break;
    }
    case 'weapon_soccer_basic': {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.88, 12), silverM);
      pole.position.y = 0.36;
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.08, 0.18, 16), goldM);
      cup.position.y = 0.82;
      addSoccerBall(1.12, 0.28, whiteM, blackM);
      g.add(pole, cup);
      break;
    }
    case 'weapon_bronze_spear': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 1.65, 10), darkWood);
      shaft.position.y = 0.58;
      const head = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.52, 6), bronzeM);
      head.position.y = 1.64;
      const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 0.26, 10), mat(0xEF4444, { rough: 0.5 }));
      tassel.position.y = 1.28;
      g.add(shaft, head, tassel);
      break;
    }
    case 'weapon_hermes_staff': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 1.45, 12), goldM);
      shaft.position.y = 0.58;
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), cyanGlow);
      orb.position.y = 1.42;
      [-1, 1].forEach((s) => {
        const wing = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.34, 6, 10), whiteM);
        wing.position.set(s * 0.28, 1.34, 0);
        wing.rotation.z = -s * 0.9;
        g.add(wing);
      });
      g.add(shaft, orb);
      break;
    }
    case 'weapon_fire_soccer': {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.92, 12), mat(0xB91C1C, { metal: 0.4, rough: 0.3 }));
      pole.position.y = 0.38;
      addSoccerBall(1.1, 0.28, mat(0xFEF08A, { emissive: 0xF59E0B, emissiveIntensity: 0.45 }), mat(0xDC2626, { rough: 0.35 }));
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.06, 10, 20), fireGlow);
      halo.position.y = 1.1;
      g.add(pole, halo);
      break;
    }
    case 'weapon_artemis_bow': {
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.065, 10, 24, Math.PI * 1.1), silverM);
      arc.position.set(0, 0.2, 0.25);
      arc.rotation.y = Math.PI / 2;
      arc.rotation.z = -Math.PI * 0.55;
      const arrow = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 8), mat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.55 }));
      arrow.rotation.x = Math.PI / 2;
      arrow.position.set(0, 0.2, 0.45);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 6), cyanGlow);
      tip.rotation.x = Math.PI / 2;
      tip.position.set(0, 0.2, 1.05);
      g.add(arc, arrow, tip);
      break;
    }
    case 'weapon_hephaestus_hammer': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.07, 1.15, 10), darkWood);
      shaft.position.y = 0.48;
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.4, 0.42), mat(0x334155, { metal: 0.78, rough: 0.3 }));
      head.position.y = 1.14;
      const core = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.14, 0.44), fireGlow);
      core.position.y = 1.14;
      g.add(shaft, head, core);
      break;
    }
    case 'weapon_poseidon_trident': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 1.5, 12), goldM);
      shaft.position.y = 0.54;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.1, 0.1), goldM);
      bar.position.y = 1.32;
      [-0.28, 0, 0.28].forEach((x, idx) => {
        const h = idx === 1 ? 0.56 : 0.42;
        const prong = new THREE.Mesh(new THREE.ConeGeometry(0.075, h, 8), goldM);
        prong.position.set(x, 1.34 + h * 0.5, 0);
        g.add(prong);
      });
      const gem = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), cyanGlow);
      gem.position.set(0, 1.32, 0.06);
      g.add(shaft, bar, gem);
      break;
    }
    case 'weapon_athena_spear': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 1.6, 12), goldM);
      shaft.position.y = 0.56;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.5, 6), silverM);
      tip.position.y = 1.58;
      const aegis = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.07, 18), goldM);
      aegis.rotation.x = Math.PI / 2;
      aegis.position.set(0, 1.04, 0.07);
      const gem = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), cyanGlow);
      gem.position.set(0, 1.04, 0.12);
      g.add(shaft, tip, aegis, gem);
      break;
    }
    case 'weapon_heracles_club': {
      const club = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.07, 1.38, 12), goldM);
      club.position.y = 0.62;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const stud = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), mat(0xFEF08A, { metal: 0.7, rough: 0.2 }));
        stud.position.set(Math.sin(a) * 0.22, 0.96 + (i % 2) * 0.18, Math.cos(a) * 0.22);
        g.add(stud);
      }
      g.add(club);
      break;
    }
    case 'weapon_champ_trophy': {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.12, 0.62, 14), goldM);
      stem.position.y = 0.3;
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.16, 0.48, 18), goldM);
      cup.position.y = 0.84;
      [-1, 1].forEach((s) => {
        const hdl = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.04, 8, 16), goldM);
        hdl.position.set(s * 0.3, 0.86, 0);
        g.add(hdl);
      });
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), mat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.65, metal: 0.5, rough: 0.15 }));
      star.position.y = 1.24;
      g.add(stem, cup, star);
      break;
    }
    case 'weapon_zeus_bolt': {
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.065, 0.52, 12), mat(0x1D4ED8, { metal: 0.5, rough: 0.3 }));
      grip.position.y = 0.18;
      const seg1 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.54, 0.12), goldM);
      seg1.position.set(-0.08, 0.66, 0);
      seg1.rotation.z = -0.35;
      const seg2 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.54, 0.12), goldM);
      seg2.position.set(0.08, 1.06, 0);
      seg2.rotation.z = 0.35;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.48, 4), cyanGlow);
      tip.position.set(0, 1.48, 0);
      g.add(grip, seg1, seg2, tip);
      break;
    }
    default:
      break;
  }
  return g;
}

/* --------------------- 3D 인터랙티브 뷰어 인스턴스 --------------------- */
class Hero3DViewer {
  constructor(container, opts = {}) {
    this.container = container;
    this.mode = opts.mode || 'home'; // 'home' | 'wardrobe' | 'battle'
    this.onTap = opts.onTap || null;
    this.disposed = false;
    this.equipped = Object.assign({}, opts.equipped);

    this.scene = new THREE.Scene();
    const w = Math.max(120, container.clientWidth || 260);
    const h = Math.max(120, container.clientHeight || 260);

    this.camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 40);
    if (this.mode === 'battle') {
      this.camera.position.set(0, 1.5, 5.85);
      this.camera.lookAt(0, 1.24, 0);
    } else if (this.mode === 'wardrobe') {
      this.camera.position.set(0, 1.56, 6.25);
      this.camera.lookAt(0, 1.28, 0);
    } else {
      this.camera.position.set(0, 1.54, 6.05);
      this.camera.lookAt(0, 1.25, 0);
    }

    this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;

    this.canvas = this.renderer.domElement;
    this.canvas.className = 'hero-3d-canvas';
    container.innerHTML = '';
    container.appendChild(this.canvas);

    // 3점 픽사 토이 스튜디오 조명
    const hemi = new THREE.HemisphereLight(0xFFFDF7, 0x7DD3FC, 1.55);
    const key = new THREE.DirectionalLight(0xFFF8EB, 1.65);
    key.position.set(3.2, 6.5, 5.2);
    const rim = new THREE.DirectionalLight(0x7DD3FC, 1.05);
    rim.position.set(-4.2, 3.8, -3.5);
    const fill = new THREE.DirectionalLight(0xFEF08A, 0.55);
    fill.position.set(-2.5, 2.0, 4.0);
    this.scene.add(hemi, key, rim, fill);

    // 회전 컨테이너 (사용자가 360도 돌리는 그룹)
    this.pivot = new THREE.Group();
    this.pivot.rotation.y = this.mode === 'battle' ? 0.68 : 0.15;
    this.scene.add(this.pivot);

    // 3D 반짝이 파티클 그룹
    this.particles = [];
    this.particleGroup = new THREE.Group();
    this.scene.add(this.particleGroup);

    // 상태 변수
    this.currentArchetype = null;
    this.charRoot = null;
    this.mixer = null;
    this.actions = {};
    this.activeAction = null;
    this.bones = {};
    this.customHelmet = null;
    this.customWeapon = null;
    this.customCrest = null;
    this.helmetDropT = 0;
    this.ringFX = null;
    this.spinVelocity = 0;
    this.isDragging = false;
    this.dragDist = 0;
    this.lastX = 0;
    this.clock = new THREE.Clock();

    this._bindPointer();
    this._bindResize();
    activeViewers.add(this);
    this._tick();

    this.equip(this.equipped, null);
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
      const delta = dx * 0.014;
      this.pivot.rotation.y += delta;
      this.spinVelocity = delta;
    };
    const onUp = () => {
      if (!this.isDragging) return;
      this.isDragging = false;
      if (this.dragDist < 8) {
        this.playCheer();
        this.burstParticles(0xFACC15, 16);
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

  async equip(equipped, changedSlot) {
    const token = (this._equipToken = (this._equipToken || 0) + 1);
    this.equipped = Object.assign({}, equipped);
    const heroId = this.equipped.heroId || 'apollo_kid';
    const archetype = HERO_ARCHETYPE[heroId] || 'rogue';

    if (archetype !== this.currentArchetype || !this.charRoot) {
      await this._loadCharacterModel(archetype);
      if (this.disposed || token !== this._equipToken) return;
    }

    this._applyOutfitStyle(this.equipped.outfitId, heroId);
    this._applyHelmet(this.equipped.helmetId, changedSlot === 'helmet' || changedSlot === 'set');
    this._applyWeapon(this.equipped.weaponId);

    if (changedSlot === 'helmet') {
      this.playOneShot('Cheer');
      this.burstParticles(0xFACC15, 18, 2.05);
    } else if (changedSlot === 'outfit') {
      this.playOneShot('Jump_Full_Short');
      this.spawnTransformRing();
      this.burstParticles(0x38BDF8, 22, 1.25);
    } else if (changedSlot === 'weapon') {
      const item = MythRPG.data && MythRPG.data.getItem(this.equipped.weaponId);
      const isCast = item && /staff|bow|fire_soccer|champ_trophy|zeus_bolt/.test(item.id);
      this.playOneShot(isCast ? 'Spellcast_Shoot' : '1H_Melee_Attack_Slice_Diagonal');
      this.burstParticles(0xF59E0B, 20, 1.45);
    } else if (changedSlot === 'set') {
      this.spinVelocity = 0.22;
      this.playOneShot('Jump_Full_Short');
      this.spawnTransformRing();
      this.burstParticles(0xFACC15, 28, 1.55);
    } else if (changedSlot === 'hero') {
      this.spinVelocity = 0.24;
      this.playOneShot('Cheer');
      this.burstParticles(0xFEF08A, 24, 1.5);
    }
  }

  async _loadCharacterModel(archetype) {
    const gltf = await loadArchetype(archetype);
    if (this.disposed) return;

    if (this.charRoot) {
      this.pivot.remove(this.charRoot);
    }
    this.currentArchetype = archetype;
    const cloned = SkeletonUtils.clone(gltf.scene);
    this.charRoot = cloned;
    this.bones = {};

    // 내장 투구·무기·방패 숨기기 & 뼈대/파츠 참조 수집 (GLTFLoader가 '.'을 제거하므로 정규화 비교!)
    const hideNames = /Helmet|Hat|Sword|Shield|Wand|Staff|Spellbook|Knife|Crossbow|Throwable|Axe|Mug/i;
    cloned.traverse((obj) => {
      const cleanName = (obj.name || '').replace(/\./g, '').toLowerCase();
      if (obj.isBone) {
        this.bones[obj.name] = obj;
      }
      if (cleanName === 'head') this.bones.head = obj;
      if (cleanName === 'chest') this.bones.chest = obj;
      if (cleanName === 'handslotr') this.bones.rightHand = obj;
      if (cleanName === 'handr' && !this.bones.rightHand) this.bones.rightHand = obj;
      if (cleanName === 'handslotl') this.bones.leftHand = obj;

      if (hideNames.test(obj.name) && obj.name !== 'CustomHelmet3D' && obj.name !== 'CustomWeapon3D') {
        obj.visible = false;
      }
      if (obj.isMesh && obj.material) {
        obj.material = obj.material.clone();
        obj.material.roughness = 0.44;
        obj.material.metalness = 0.12;
      }
    });

    // 아담하고 귀여운 2~2.5등신 피규어 비율 강조 (머리 살짝 볼륨업!)
    if (this.bones.head) {
      this.bones.head.scale.set(1.18, 1.15, 1.18);
    }

    this.pivot.add(cloned);
    if (this.container && this.container.dataset) {
      this.container.dataset.ready3d = '1';
    }

    // 애니메이션 세팅
    this.mixer = new THREE.AnimationMixer(cloned);
    this.actions = {};
    (gltf.animations || []).forEach((clip) => {
      const act = this.mixer.clipAction(clip);
      this.actions[clip.name] = act;
    });
    if (this.actions.Idle) {
      this.actions.Idle.play();
      this.activeAction = this.actions.Idle;
    }
  }

  _applyOutfitStyle(outfitId, heroId) {
    if (!this.charRoot) return;
    const st = OUTFIT_STYLES[outfitId] || OUTFIT_STYLES.armor_trainee;
    const isSoccer = /soccer/.test(outfitId || '');
    const hasPauldrons = /bronze|hephaestus|poseidon|athena|heracles|zeus/.test(outfitId || '');

    this.charRoot.traverse((obj) => {
      if (!obj.isMesh) return;
      const n = obj.name || '';
      if (/Cape/i.test(n)) {
        if (st.cape != null) {
          obj.visible = true;
          obj.material.map = null;
          obj.material.color.setHex(st.cape);
          obj.material.roughness = 0.45;
          obj.material.metalness = 0.14;
          obj.material.needsUpdate = true;
        } else {
          obj.visible = false;
        }
      } else if (/Body|Arm/i.test(n)) {
        obj.material.map = null;
        obj.material.color.setHex(st.body);
        obj.material.metalness = st.metal;
        obj.material.roughness = st.rough;
        obj.material.needsUpdate = true;
      } else if (/Leg/i.test(n)) {
        obj.material.map = null;
        obj.material.color.setHex(st.trim);
        obj.material.metalness = st.metal * 0.55;
        obj.material.roughness = Math.min(0.65, st.rough + 0.08);
        obj.material.needsUpdate = true;
      } else if (/Head/i.test(n)) {
        // 캐릭터 얼굴 텍스처(눈·표정·헤어)를 선명하고 밝게 유지
        obj.material.color.setHex(0xFFFFFF);
        obj.material.roughness = 0.46;
        obj.material.metalness = 0.04;
      }
    });

    // 가슴·어깨·벨트 3D 의상 파츠 장착 (의상 교체 시 입체적으로 확 바뀜!)
    if (this.bones.chest) {
      if (this.customCrest) this.bones.chest.remove(this.customCrest);
      const outfitGrp = new THREE.Group();
      outfitGrp.name = 'CustomOutfit3D';

      const trimM = mat(st.trim, { metal: Math.max(0.35, st.metal), rough: 0.28 });
      const emblemM = mat(st.emblem, { metal: 0.45, rough: 0.2, emissive: st.emblem, emissiveIntensity: 0.45 });

      // 허리 벨트 + 버클
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.43, 0.14, 18), trimM);
      belt.position.set(0, -0.24, 0);
      const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.12), emblemM);
      buckle.position.set(0, -0.24, 0.41);
      outfitGrp.add(belt, buckle);

      // 가슴 엠블럼 보석 또는 축구 엠블럼
      const crest = new THREE.Mesh(
        isSoccer ? new THREE.CylinderGeometry(0.14, 0.14, 0.06, 16) : new THREE.OctahedronGeometry(0.14, 0),
        emblemM
      );
      if (isSoccer) {
        crest.rotation.x = Math.PI / 2;
        const stripeL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.06), trimM);
        stripeL.position.set(-0.18, 0.06, 0.37);
        const stripeR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.06), trimM);
        stripeR.position.set(0.18, 0.06, 0.37);
        outfitGrp.add(stripeL, stripeR);
      } else {
        crest.scale.set(1.15, 1.15, 0.55);
      }
      crest.position.set(0, 0.12, 0.39);
      outfitGrp.add(crest);

      // 갑옷형 의상은 어깨에 꼭 맞는 3D 견갑 장착
      if (hasPauldrons) {
        [-1, 1].forEach((s) => {
          const pad = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), trimM);
          pad.scale.set(1.05, 0.72, 1.05);
          pad.position.set(s * 0.35, 0.19, 0);
          pad.rotation.z = -s * 0.25;
          outfitGrp.add(pad);
        });
      }

      this.bones.chest.add(outfitGrp);
      this.customCrest = outfitGrp;
    }
  }

  _applyHelmet(helmetId, animateDrop) {
    if (!this.bones.head) return;
    if (this.customHelmet) {
      this.bones.head.remove(this.customHelmet);
      this.customHelmet = null;
    }
    const meshGroup = buildHelmet3D(helmetId);
    this.bones.head.add(meshGroup);
    this.customHelmet = meshGroup;
    if (animateDrop) {
      this.helmetDropT = 1.0;
      meshGroup.position.y = 0.65;
    }
  }

  _applyWeapon(weaponId) {
    const hand = this.bones.rightHand || this.bones['handslot.r'] || this.bones.handslotr;
    if (!hand) return;
    if (this.customWeapon) {
      hand.remove(this.customWeapon);
      this.customWeapon = null;
    }
    const wGroup = buildWeapon3D(weaponId);
    // Idle 자세에서 검·지팡이·삼지창·번개창이 앞으로 눕지 않고 영웅 옆으로 당당히 치켜세워지도록 그립 각도 보정
    wGroup.rotation.set(-1.18, 0, 0.16);
    hand.add(wGroup);
    this.customWeapon = wGroup;
  }

  playOneShot(name) {
    if (!this.mixer || !this.actions[name]) return;
    const next = this.actions[name];
    const idle = this.actions.Idle;
    next.reset();
    next.setLoop(THREE.LoopOnce, 1);
    next.clampWhenFinished = false;
    next.fadeIn(0.12).play();
    if (this.activeAction && this.activeAction !== next) {
      this.activeAction.fadeOut(0.12);
    }
    this.activeAction = next;

    const dur = Math.max(0.45, next.getClip().duration - 0.12);
    window.setTimeout(() => {
      if (this.disposed || this.activeAction !== next || !idle) return;
      idle.reset().fadeIn(0.2).play();
      next.fadeOut(0.2);
      this.activeAction = idle;
    }, dur * 1000);
  }

  playCheer() {
    this.playOneShot(Math.random() < 0.5 ? 'Cheer' : 'Jump_Full_Short');
  }

  playAttack() {
    const item = MythRPG.data && MythRPG.data.getItem(this.equipped.weaponId);
    const isCast = item && /staff|bow|fire_soccer|champ_trophy|zeus_bolt/.test(item.id);
    this.playOneShot(isCast ? 'Spellcast_Shoot' : '1H_Melee_Attack_Slice_Diagonal');
    this.burstParticles(0xFEF08A, 18, 1.45);
  }

  spawnTransformRing() {
    if (this.ringFX) this.scene.remove(this.ringFX);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.7, 0.06, 10, 28),
      mat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.9, rough: 0.1 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.25;
    ring.userData = { life: 0 };
    this.scene.add(ring);
    this.ringFX = ring;
  }

  burstParticles(colorHex, count = 16, yCenter = 1.4) {
    const geo = new THREE.OctahedronGeometry(0.08, 0);
    const pMat = mat(colorHex, { emissive: colorHex, emissiveIntensity: 0.85, rough: 0.15 });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, pMat);
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const spd = 1.2 + Math.random() * 1.4;
      m.position.set(Math.cos(a) * 0.25, yCenter + (Math.random() - 0.5) * 0.3, Math.sin(a) * 0.25);
      m.userData = {
        vx: Math.cos(a) * spd,
        vy: 1.0 + Math.random() * 1.6,
        vz: Math.sin(a) * spd,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.25
      };
      this.particleGroup.add(m);
      this.particles.push(m);
    }
  }

  _tick() {
    if (this.disposed) return;
    this._raf = window.requestAnimationFrame(() => this._tick());
    const dt = Math.min(0.05, this.clock.getDelta());

    if (this.mixer) this.mixer.update(dt);

    // 관성 회전 + 미세 생동감
    if (!this.isDragging) {
      if (Math.abs(this.spinVelocity) > 0.001) {
        this.pivot.rotation.y += this.spinVelocity;
        this.spinVelocity *= 0.91;
      } else if (this.mode !== 'battle') {
        // 아주 살짝 살아 숨쉬듯 좌우 흔들림
        this.pivot.rotation.y += Math.sin(this.clock.elapsedTime * 0.9) * 0.0007;
      }
    }

    // 투구 낙하 바운스 애니메이션
    if (this.helmetDropT > 0 && this.customHelmet) {
      this.helmetDropT = Math.max(0, this.helmetDropT - dt * 3.2);
      const t = 1 - this.helmetDropT;
      // 탄성 바운스 곡선
      const bounce = Math.sin(t * Math.PI * 2.2) * (1 - t) * 0.24;
      this.customHelmet.position.y = Math.max(0, (1 - t) * (1 - t) * 0.72 + bounce);
    }

    // 의상 변신 빛고리
    if (this.ringFX) {
      this.ringFX.userData.life += dt * 2.2;
      const l = this.ringFX.userData.life;
      if (l >= 1) {
        this.scene.remove(this.ringFX);
        this.ringFX = null;
      } else {
        this.ringFX.position.y = 0.2 + l * 2.1;
        this.ringFX.scale.setScalar(1 + l * 0.85);
        this.ringFX.material.opacity = 1 - l;
        this.ringFX.material.transparent = true;
      }
    }

    // 3D 반짝이 파티클 업데이트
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
        p.userData.vy -= 3.6 * dt;
        p.rotation.y += 6 * dt;
        const s = 1 - p.userData.life / p.userData.maxLife;
        p.scale.setScalar(Math.max(0.01, s));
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

// 초기 로딩 속도 최적화를 위해 기본 모델(rogue) 백그라운드 프리로드
loadArchetype('rogue').catch(() => {});

MythRPG.viewer3d = {
  mount,
  disposeAll,
  preload: loadArchetype
};

window.dispatchEvent(new Event('myth3d:ready'));
