/* =========================================================
   js/myth3d/weapons-set.js · 세트 3D 무기 27종 빌더
   ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { mat } from './cel-materials.js?v=20261230a';

export function buildSetWeaponParts3D(g, weaponId, sharedMats) {
  const { woodM, darkWood, goldM, bronzeM, silverM, whiteM, blackM, cyanGlow, fireGlow } = sharedMats;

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
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.80, 0.07), mat(0xD97706));
      blade.position.y = 0.60;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.24, 4), mat(0xD97706));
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
      const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.13, 0.22, 10), mat(0xEF4444));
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
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.78, 12), mat(0xB91C1C));
      pole.position.y = 0.34;
      addSoccerBall(0.96, 0.26, mat(0xFEF08A, { emissive: 0xF59E0B, emissiveIntensity: 0.45 }), mat(0xDC2626));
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
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.36, 0.38), mat(0x334155));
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
        const stud = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), mat(0xFEF08A));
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
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.19, 0), mat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.65 }));
      star.position.y = 1.12;
      g.add(stem, cup, star);
      break;
    }
    case 'weapon_zeus_bolt': {
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.46, 12), mat(0x1D4ED8));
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
      const pinkGlow = mat(0xF472B6, { emissive: 0xEC4899, emissiveIntensity: 0.65 });
      const bow = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.052, 10, 22, Math.PI * 1.14), goldM);
      bow.position.set(0, 0.56, 0);
      bow.rotation.z = -Math.PI * 0.57;
      const bowStr = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.88, 6), whiteM);
      bowStr.position.set(-0.08, 0.56, 0);
      const arrowShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.92, 8), goldM);
      arrowShaft.rotation.z = -Math.PI / 2;
      arrowShaft.position.set(0.24, 0.56, 0.05);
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
      const crimsonM = mat(0xDC2626, { emissive: 0x7F1D1D, emissiveIntensity: 0.18 });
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
      const obsidianM = mat(0x1E1B4B);
      const violetGlow = mat(0xA855F7, { emissive: 0x7C3AED, emissiveIntensity: 0.65 });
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
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.96, 0.05), mat(0x38BDF8, { emissive: 0x1D4ED8, emissiveIntensity: 0.35 }));
      blade.position.y = 0.68;
      g.add(hilt, guard, blade);
      break;
    }
    case 'weapon_xiahoudun': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.44, 10), blackM);
      shaft.position.y = 0.16;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.92, 0.06), silverM);
      blade.position.set(0.04, 0.80, 0);
      const backEdge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.92, 0.07), mat(0xDC2626));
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
      const ball = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26, 0), mat(0x334155));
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
    default:
      break;
  }
}
