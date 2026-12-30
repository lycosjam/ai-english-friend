/* =========================================================
   js/myth3d/builder-helmets.js · 47종 3D 투구 빌더 (세트 27 + 공룡 8 + 동물 12)
   ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { mat, applyGroupOutlines } from './cel-materials.js?v=20261230a';

/* ===================== 12. 47종 3D 투구 빌더 (세트 27종 + 공룡 8종 + 동물 12종) ===================== */
export function buildHelmet3D(helmetId) {
  const g = new THREE.Group();
  g.name = 'CustomHelmet3D';
  if (!helmetId) return g;

  const goldM = mat(0xFACC15, { emissive: 0xB45309, emissiveIntensity: 0.08 });
  const silverM = mat(0xE2E8F0);
  const bronzeM = mat(0xD97706);
  const whiteM = mat(0xFFFFFF);
  const redM = mat(0xEF4444);
  const cyanGlow = mat(0x38BDF8, { emissive: 0x38BDF8, emissiveIntensity: 0.65 });
  const fireGlow = mat(0xF97316, { emissive: 0xF97316, emissiveIntensity: 0.58 });

  const addHood = (c, rimC) => {
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.62, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.44), mat(c));
    h.scale.set(1.06, 0.96, 1.03);
    h.position.y = 0.62;
    g.add(h);
    if (rimC) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.57, 0.045, 8, 26), mat(rimC));
      r.rotation.x = Math.PI / 2;
      r.position.y = 0.80;
      g.add(r);
    }
  };

  switch (helmetId) {
    case 'helm_trainee': {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.605, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.40), mat(0x9A5016));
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
      const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.565, 0.03, 8, 28), mat(0x0EA5E9));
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
      const moon = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.068, 10, 22, Math.PI * 1.35), mat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.48 }));
      moon.position.set(0, 1.12, 0.44);
      moon.rotation.z = Math.PI * 0.65;
      g.add(tiara, moon);
      break;
    }
    case 'helm_hephaestus': {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.61, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), mat(0x475569));
      dome.scale.set(1.06, 0.96, 1.03);
      dome.position.y = 0.62;
      [-0.21, 0.21].forEach((x) => {
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.04, 10, 20), bronzeM);
        rim.position.set(x, 0.88, 0.50);
        const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.05, 16), mat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.65 }));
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
      const coralM = mat(0xFB7185);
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
      const plume = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.10, 10, 20, Math.PI * 1.08), mat(0x2563EB));
      plume.rotation.y = Math.PI / 2;
      plume.position.set(0, 1.04, -0.04);
      [-0.16, 0.16].forEach((x) => {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 14), cyanGlow);
        eye.position.set(x, 0.93, 0.47);
        g.add(eye);
      });
      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.15, 6), mat(0xF97316));
      beak.rotation.x = Math.PI;
      beak.position.set(0, 0.85, 0.54);
      g.add(dome, plume, beak);
      break;
    }
    case 'helm_heracles': {
      const hood = new THREE.Mesh(new THREE.SphereGeometry(0.62, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.44), mat(0xD97706));
      hood.scale.set(1.06, 0.96, 1.03);
      hood.position.y = 0.62;
      const goldFur = mat(0xFACC15);
      [-0.42, 0.42].forEach((x) => {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 14), goldFur);
        ear.position.set(x, 1.10, 0.08);
        g.add(ear);
      });
      const snout = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 12), goldFur);
      snout.scale.set(1.2, 0.72, 0.85);
      snout.position.set(0, 0.98, 0.46);
      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), mat(0x78350F));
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
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), mat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.58 }));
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
      const pinkHeartM = mat(0xFB7185, { emissive: 0xEC4899, emissiveIntensity: 0.65 });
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
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.615, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), mat(0x1E293B));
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
      const obsidianM = mat(0x1E1B4B);
      const violetGlow = mat(0xA855F7, { emissive: 0x7C3AED, emissiveIntensity: 0.72 });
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
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.61, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), mat(0x047857));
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
      const board = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.06, 0.54), mat(0x991B1B));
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
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.615, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), mat(0x1E293B));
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
      const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 0.34, 6), mat(0x1E293B));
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
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.50, 0.24, 18), mat(0x1E1B4B));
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
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.61, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), mat(0x334155));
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
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.555, 0.068, 10, 28), mat(0x451A03));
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
      const frill = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.58, 0.07, 18, 1, false, -Math.PI * 0.4, Math.PI * 0.8), mat(0x92400E));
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

  applyGroupOutlines(g, 1.044, 0.09);
  return g;
}

