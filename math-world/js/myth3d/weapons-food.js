/* =========================================================
   js/myth3d/weapons-food.js · 푸드 3D 무기 20종 빌더
   ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { mat } from './cel-materials.js?v=20261230a';

export function buildFoodWeaponParts3D(g, weaponId, sharedMats) {
  const { woodM, darkWood, goldM, whiteM } = sharedMats;

  switch (weaponId) {
    case 'weapon_food_baguette': {
      const crustM = mat(0xD97706);
      const crumbM = mat(0xFEF3C7);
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
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.92, 12), whiteM);
      stick.position.y = 0.38;
      const candy = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.14, 24), mat(0xEC4899));
      candy.rotation.x = Math.PI / 2;
      candy.position.y = 1.04;
      const swirl1 = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.032, 8, 22), mat(0xFACC15));
      swirl1.position.set(0, 1.04, 0.075);
      const swirl2 = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.03, 8, 18), mat(0x38BDF8));
      swirl2.position.set(0, 1.04, 0.08);
      g.add(stick, candy, swirl1, swirl2);
      break;
    }
    case 'weapon_food_carrot': {
      const leafM = mat(0x16A34A);
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.62, 12), leafM);
      shaft.position.y = 0.22;
      [-0.4, 0, 0.4].forEach((ang) => {
        const leaf = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.22, 6, 10), leafM);
        leaf.position.set(Math.sin(ang) * 0.12, 0.56, 0);
        leaf.rotation.z = -ang * 1.4;
        g.add(leaf);
      });
      const root = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.88, 14), mat(0xF97316));
      root.position.y = 1.04;
      g.add(shaft, root);
      break;
    }
    case 'weapon_food_corn': {
      const huskM = mat(0x22C55E);
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.42, 12), huskM);
      handle.position.y = 0.14;
      const cob = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.66, 10, 16), mat(0xFACC15));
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
      const whiteStem = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.58, 14), whiteM);
      whiteStem.position.y = 0.24;
      const greenLeaf = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.86, 12), mat(0x15803D));
      greenLeaf.position.y = 0.94;
      const sideShoot = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.42, 10), mat(0x22C55E));
      sideShoot.position.set(0.11, 0.72, 0);
      sideShoot.rotation.z = -0.35;
      g.add(whiteStem, greenLeaf, sideShoot);
      break;
    }
    case 'weapon_food_icecream': {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.78, 14), mat(0xD97706));
      cone.rotation.x = Math.PI;
      cone.position.y = 0.36;
      const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), mat(0xFB7185));
      s1.position.y = 0.78;
      const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), mat(0x34D399));
      s2.position.y = 0.98;
      const s3 = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), mat(0xFFFBEB));
      s3.position.y = 1.15;
      const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), mat(0xDC2626));
      cherry.position.y = 1.29;
      g.add(cone, s1, s2, s3, cherry);
      break;
    }
    case 'weapon_food_skewers': {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 1.44, 10), woodM);
      stick.position.y = 0.52;
      const meat1 = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), mat(0x92400E));
      meat1.position.y = 0.76;
      const pepper = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.24), mat(0x22C55E));
      pepper.position.y = 0.96;
      const pine = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 12), mat(0xFACC15));
      pine.position.y = 1.14;
      const meat2 = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), mat(0xB91C1C));
      meat2.position.y = 1.32;
      g.add(stick, meat1, pepper, pine, meat2);
      break;
    }
    case 'weapon_food_donut': {
      const wand = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.054, 0.86, 12), mat(0xF472B6));
      wand.position.y = 0.34;
      const dough = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.11, 14, 24), mat(0xF59E0B));
      dough.position.y = 1.02;
      const glaze = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.115, 14, 24, Math.PI * 1.4), mat(0xFB7185));
      glaze.position.set(0, 1.02, 0.01);
      glaze.rotation.z = -0.2;
      g.add(wand, dough, glaze);
      break;
    }
    case 'weapon_food_banana': {
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.26, 10), darkWood);
      grip.position.y = 0.04;
      const banana = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.11, 12, 22, Math.PI * 0.78), mat(0xFACC15));
      banana.position.set(-0.42, 0.64, 0);
      banana.rotation.z = -0.55;
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), darkWood);
      tip.position.set(-0.08, 1.12, 0);
      g.add(grip, banana, tip);
      break;
    }
    case 'weapon_food_drumstick': {
      const bone = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.68, 12), whiteM);
      bone.position.y = 0.24;
      [-0.06, 0.06].forEach((x) => {
        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), whiteM);
        knob.position.set(x, -0.10, 0);
        g.add(knob);
      });
      const meat = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 14), mat(0xB45309));
      meat.scale.set(0.92, 1.45, 0.92);
      meat.position.y = 0.84;
      g.add(bone, meat);
      break;
    }
    case 'weapon_food_pizza': {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 1.18, 12), mat(0xD97706));
      stick.position.y = 0.46;
      const slice = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.62, 3), mat(0xFACC15));
      slice.scale.set(1.0, 1.0, 0.25);
      slice.rotation.z = -Math.PI / 2;
      slice.position.set(0.28, 0.96, 0);
      const crust = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.62, 0.14), mat(0xB45309));
      crust.position.set(0.56, 0.96, 0);
      [0.86, 1.06].forEach((py, idx) => {
        const pep = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.16, 12), mat(0xDC2626));
        pep.rotation.x = Math.PI / 2;
        pep.position.set(0.32 + idx * 0.06, py, 0);
        g.add(pep);
      });
      g.add(stick, slice, crust);
      break;
    }
    case 'weapon_food_watermelon': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.056, 1.24, 12), woodM);
      shaft.position.y = 0.48;
      const redFlesh = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.09, 18, 1, false, 0, Math.PI), mat(0xEF4444));
      redFlesh.rotation.x = Math.PI / 2;
      redFlesh.position.set(0.06, 1.02, 0);
      const rind = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.055, 8, 18, Math.PI), mat(0x16A34A));
      rind.rotation.z = -Math.PI / 2;
      rind.position.set(0.06, 1.02, 0);
      g.add(shaft, redFlesh, rind);
      break;
    }
    case 'weapon_food_hotdog': {
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.44, 10), woodM);
      handle.position.y = 0.14;
      const bun = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.72, 10, 14), mat(0xD97706));
      bun.position.y = 0.78;
      const sausage = new THREE.Mesh(new THREE.CapsuleGeometry(0.10, 0.88, 10, 14), mat(0xDC2626));
      sausage.position.set(0, 0.84, 0.09);
      const mustard = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.76, 0.04), mat(0xFACC15));
      mustard.position.set(0, 0.84, 0.19);
      g.add(handle, bun, sausage, mustard);
      break;
    }
    case 'weapon_food_tteokbokki': {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 1.24, 10), woodM);
      stick.position.y = 0.46;
      const spicyM = mat(0xDC2626, { emissive: 0x991B1B, emissiveIntensity: 0.35 });
      [-0.11, 0, 0.11].forEach((x, idx) => {
        const tteok = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.68 + (idx === 1 ? 0.14 : 0), 8, 12), spicyM);
        tteok.position.set(x, 0.88, 0);
        g.add(tteok);
      });
      g.add(stick);
      break;
    }
    case 'weapon_food_pineapple': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.82, 12), darkWood);
      shaft.position.y = 0.34;
      const pine = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), mat(0xF59E0B));
      pine.scale.set(0.95, 1.32, 0.95);
      pine.position.y = 0.96;
      [-0.35, 0, 0.35].forEach((ang) => {
        const crown = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.28, 6), mat(0x16A34A));
        crown.position.set(Math.sin(ang) * 0.12, 1.34, 0);
        crown.rotation.z = -ang;
        g.add(crown);
      });
      g.add(shaft, pine);
      break;
    }
    case 'weapon_food_tanghulu': {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 1.44, 10), whiteM);
      stick.position.y = 0.52;
      const sugarM = mat(0xEF4444, { emissive: 0xDC2626, emissiveIntensity: 0.25 });
      const grapeM = mat(0x4ADE80, { emissive: 0x16A34A, emissiveIntensity: 0.2 });
      [0.74, 0.98, 1.22, 1.44].forEach((yy, idx) => {
        const berry = new THREE.Mesh(new THREE.SphereGeometry(0.135 - idx * 0.01, 14, 12), idx === 1 ? grapeM : sugarM);
        berry.position.y = yy;
        g.add(berry);
      });
      g.add(stick);
      break;
    }
    case 'weapon_food_choco': {
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.30, 10), goldM);
      const foil = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.14), goldM);
      foil.position.y = 0.20;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.96, 0.09), mat(0x451A03));
      bar.position.y = 0.72;
      g.add(grip, foil, bar);
      break;
    }
    case 'weapon_food_cake': {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.056, 0.78, 12), goldM);
      pole.position.y = 0.32;
      const baseCake = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.22, 18), whiteM);
      baseCake.position.y = 0.80;
      const topCake = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.18, 18), mat(0xFBCFE8));
      topCake.position.y = 0.98;
      const berry = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.18, 10), mat(0xDC2626));
      berry.position.y = 1.15;
      g.add(pole, baseCake, topCake, berry);
      break;
    }
    case 'weapon_food_ramen': {
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.14, 0.24, 18), mat(0xDC2626));
      bowl.position.y = 0.32;
      const noodleM = mat(0xFDE047, { emissive: 0xFACC15, emissiveIntensity: 0.2 });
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
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.064, 0.96, 12), woodM);
      stick.position.y = 0.40;
      const bunM = mat(0xD97706);
      const botBun = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.30, 0.12, 18), bunM);
      botBun.position.y = 0.86;
      const patty = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.11, 18), mat(0x451A03));
      patty.position.y = 0.97;
      const lettuce = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.06, 18), mat(0x22C55E));
      lettuce.position.y = 1.05;
      const topBun = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), bunM);
      topBun.position.y = 1.08;
      g.add(stick, botBun, patty, lettuce, topBun);
      break;
    }
    default:
      break;
  }
}
