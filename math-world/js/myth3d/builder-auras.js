/* =========================================================
   js/myth3d/builder-auras.js · 영웅 고유 신화 상징 3D 소품·오라 빌더
   ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { mat } from './cel-materials.js?v=20261230a';

/* ===================== 8. 영웅 고유 신화 상징 3D 소품·오라 ===================== */
export function buildHeroSignatureAura3D(hero, animList) {
  const g = new THREE.Group();
  g.name = 'HeroSignatureAura3D';
  const id = (hero && hero.id) || 'apollo_kid';

  const goldM = mat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.28 });
  const silverM = mat(0xE2E8F0, { emissive: 0x94A3B8, emissiveIntensity: 0.22 });
  const whiteM = mat(0xFFFFFF, { emissive: 0xE0F2FE, emissiveIntensity: 0.16 });
  const cyanGlow = mat(0x38BDF8, { emissive: 0x38BDF8, emissiveIntensity: 0.85 });
  const fireGlow = mat(0xF97316, { emissive: 0xEA580C, emissiveIntensity: 0.85 });
  const pinkGlow = mat(0xFB7185, { emissive: 0xEC4899, emissiveIntensity: 0.68 });
  const violetGlow = mat(0xA855F7, { emissive: 0x7C3AED, emissiveIntensity: 0.78 });

  switch (id) {
    case 'athena': {
      const owl = new THREE.Group();
      const owlBody = new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 14), mat(0xFFFBEB));
      owlBody.scale.set(0.95, 1.12, 0.9);
      const belly = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 10), mat(0xFDE68A));
      belly.position.set(0, -0.02, 0.065);
      const wingL = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), mat(0xD97706));
      wingL.scale.set(0.55, 1.25, 0.75);
      wingL.position.set(-0.135, 0.01, -0.01);
      const wingR = wingL.clone();
      wingR.position.x = 0.135;
      [-0.052, 0.052].forEach((ex) => {
        const ring = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 10), goldM);
        ring.position.set(ex, 0.05, 0.105);
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), cyanGlow);
        eye.position.set(ex, 0.05, 0.135);
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.08, 6), mat(0xB45309));
        ear.position.set(ex * 1.45, 0.155, 0.02);
        ear.rotation.z = ex < 0 ? 0.32 : -0.32;
        owl.add(ring, eye, ear);
      });
      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.06, 6), mat(0xF97316));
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
      sun.add(new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.036, 8, 28), goldM));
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
      const crescent = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.068, 10, 24, Math.PI * 1.35), mat(0xE0E7FF, { emissive: 0x818CF8, emissiveIntensity: 0.62 }));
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
      const wingGrpL = new THREE.Group();
      const wingGrpR = new THREE.Group();
      const tealGemM = mat(0x2DD4BF, { emissive: 0x0D9488, emissiveIntensity: 0.45 });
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
      const wingL = new THREE.Group();
      const wingR = new THREE.Group();
      const softPink = mat(0xFBCFE8, { emissive: 0xF472B6, emissiveIntensity: 0.16 });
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
      const spikes = [];
      const redFire = mat(0xEF4444, { emissive: 0xDC2626, emissiveIntensity: 0.85 });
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
      const fan = new THREE.Group();
      const emeraldM = mat(0x10B981, { emissive: 0x059669, emissiveIntensity: 0.50 });
      const royalBlueM = mat(0x3B82F6, { emissive: 0x2563EB, emissiveIntensity: 0.60 });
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
      animList.push((t) => { fan.scale.setScalar(1 + Math.sin(t * 2.4) * 0.035); });
      break;
    }
    case 'hades': {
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
      const waterM = mat(0x38BDF8, { emissive: 0x06B6D4, emissiveIntensity: 0.55 });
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
      const auraRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.042, 8, 28), mat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.62 }));
      auraRing.position.set(0, 0.52, -0.38);
      g.add(auraRing);
      animList.push((t) => { auraRing.scale.setScalar(1 + Math.sin(t * 3.4) * 0.06); });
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
        flames.forEach(({ fl, s }) => { fl.scale.y = 0.92 + Math.sin(t * 7.5 + s) * 0.16; });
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
      const spool = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 12), mat(0xEF4444, { emissive: 0xDC2626, emissiveIntensity: 0.35 }));
      spool.add(new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.022, 6, 16), goldM));
      spool.position.set(-0.38, 0.22, 0.12);
      g.add(spool);
      animList.push((t) => { spool.rotation.y = t * 1.8; });
      break;
    }
    case 'odysseus': {
      const scroll = new THREE.Group();
      const paper = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.34, 12), mat(0xFEF3C7));
      const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 6, 14), mat(0x0D9488));
      ribbon.rotation.x = Math.PI / 2;
      scroll.add(paper, ribbon);
      scroll.position.set(-0.39, 0.22, 0.08);
      scroll.rotation.z = 0.55;
      scroll.rotation.x = 0.35;
      g.add(scroll);
      break;
    }
    case 'lubu': {
      const redFire = mat(0xDC2626, { emissive: 0x991B1B, emissiveIntensity: 0.85 });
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
      const dragonM = mat(0x10B981, { emissive: 0x059669, emissiveIntensity: 0.72 });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.048, 10, 28, Math.PI * 1.5), dragonM);
      ring.position.set(0, 0.62, -0.34);
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 12), goldM);
      pearl.position.set(0.45, 0.95, -0.28);
      g.add(ring, pearl);
      animList.push((t) => { ring.rotation.z = t * 1.4; pearl.position.y = 0.95 + Math.sin(t * 3.5) * 0.07; });
      break;
    }
    case 'liubei': {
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
      const roarRing = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.048, 8, 26), fireGlow);
      roarRing.position.set(0, 0.56, -0.36);
      g.add(roarRing);
      animList.push((t) => { roarRing.scale.setScalar(1 + Math.sin(t * 6.5) * 0.08); });
      break;
    }
    case 'zhaoyun': {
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
      const arr = new THREE.Group();
      arr.add(new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.62, 8), goldM));
      const head = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.16, 6), fireGlow);
      head.position.y = 0.36;
      arr.add(head);
      arr.position.set(-0.58, 0.84, 0.04);
      arr.rotation.z = -0.35;
      g.add(arr);
      animList.push((t) => { arr.position.y = 0.84 + Math.sin(t * 3.2) * 0.08; });
      break;
    }
    case 'zhugeliang': {
      const bagua = new THREE.Group();
      bagua.add(new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.035, 8, 24), goldM));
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
      const wolfM = mat(0xEF4444, { emissive: 0xB91C1C, emissiveIntensity: 0.78 });
      [-1, 1].forEach((s) => {
        const fang = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.46, 6), wolfM);
        fang.position.set(s * 0.46, 0.64, -0.28);
        fang.rotation.z = -s * 0.65;
        g.add(fang);
      });
      break;
    }
    case 'machao': {
      const windRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.036, 8, 24), cyanGlow);
      windRing.rotation.x = Math.PI / 2;
      windRing.position.set(0, 0.18, 0);
      g.add(windRing);
      animList.push((t) => { windRing.rotation.z = t * 4.0; });
      break;
    }
    case 'xuzhu': {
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
      });
      break;
    }
    case 'daedalus':
    case 'phaethon': {
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.036, 8, 20), id === 'daedalus' ? goldM : fireGlow);
      wheel.position.set(0, 0.84, -0.42); g.add(wheel);
      animList.push((t) => { wheel.rotation.z = t * 1.2; });
      break;
    }
    case 'orpheus':
    case 'paris':
    case 'midas':
    case 'cassandra': {
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), id === 'cassandra' ? violetGlow : goldM);
      orb.position.set(-0.56, 0.84, 0.08); g.add(orb);
      animList.push((t) => { orb.position.y = 0.84 + Math.sin(t * 3.2) * 0.08; orb.rotation.y = t * 2.2; });
      break;
    }
    case 'andromeda':
    case 'ariadne':
    case 'penelope':
    case 'atalanta': {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.032, 8, 24), id === 'ariadne' ? pinkGlow : cyanGlow);
      ring.position.set(0, 0.62, -0.34); g.add(ring);
      animList.push((t) => { ring.rotation.z = t * 1.1; });
      break;
    }
    case 'patroclus':
    case 'hector':
    case 'ajax':
    case 'aeneas': {
      const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.05, 18), id === 'hector' ? fireGlow : goldM);
      sh.rotation.x = Math.PI / 2; sh.position.set(0, 0.64, -0.36); g.add(sh);
      break;
    }
    case 'diomedes':
    case 'hippolyta': {
      [-1, 1].forEach((s) => {
        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.42, 6), id === 'diomedes' ? fireGlow : goldM);
        sp.position.set(s * 0.44, 0.62, -0.26); sp.rotation.z = -s * 0.62; g.add(sp);
      });
      break;
    }
    case 'narcissus':
    case 'jason': {
      const drop = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), id === 'jason' ? cyanGlow : goldM);
      g.add(drop);
      animList.push((t) => { drop.position.set(Math.cos(t * 2.2) * 0.60, 0.62 + Math.sin(t * 3) * 0.12, -0.18 + Math.sin(t * 2.2) * 0.2); });
      break;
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
      const miniStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), mat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.72 }));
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

