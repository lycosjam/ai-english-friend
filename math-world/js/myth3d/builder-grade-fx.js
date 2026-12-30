/* =========================================================
   js/myth3d/builder-grade-fx.js · 부위별 × 등급별 독립 3D 이펙트 빌더
   ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { mat } from './cel-materials.js?v=20261230a';

/* ===================== 9. 부위별 × 등급별 독립 3D 이펙트 ===================== */
export function buildSlotEffects3D(rarities, hasSetMatch, animList) {
  const groups = {
    hero: new THREE.Group(),
    helmet: new THREE.Group(),
    outfit: new THREE.Group(),
    weapon: new THREE.Group()
  };

  const rareMat = mat(0x7DD3FC, { emissive: 0x0284C7, emissiveIntensity: 0.85 });
  const epicMat = mat(0xE879F9, { emissive: 0x9333EA, emissiveIntensity: 0.9 });
  const legMat = mat(0xFEF08A, { emissive: 0xF59E0B, emissiveIntensity: 0.92 });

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

