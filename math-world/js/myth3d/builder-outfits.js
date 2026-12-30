/* =========================================================
   js/myth3d/builder-outfits.js · 27종 의상 3D 실루엣 빌더 (+ 벗기기 기본 튜닉)
   ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { mat, clearAndDisposeGroup, applyGroupOutlines, getJerseyNumberMat } from './cel-materials.js?v=20261230a';

/* ===================== 11. 27종 의상 3D 실루엣 빌더 (+ 벗기기 기본 튜닉) ===================== */
export function buildOutfitDetails3D(outfitId, st, rig, isStripped) {
  const extras = rig.outfitExtras;
  clearAndDisposeGroup(extras);
  clearAndDisposeGroup(rig.armExtrasL);
  clearAndDisposeGroup(rig.armExtrasR);
  clearAndDisposeGroup(rig.legExtrasL);
  clearAndDisposeGroup(rig.legExtrasR);
  rig.capeMesh = null;

  const goldM = mat(0xFACC15);

  if (isStripped) {
    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.332, 0.032, 8, 24), goldM);
    belt.rotation.x = Math.PI / 2;
    belt.position.y = 0.16;
    const clasp = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), goldM);
    clasp.position.set(0.16, 0.50, 0.24);
    extras.add(belt, clasp);
    applyGroupOutlines(extras, 1.045, 0.09);
    return;
  }

  const trimM = mat(st.trim);
  const emblemM = mat(st.emblem, { emissive: st.emblem, emissiveIntensity: 0.45 });
  const whiteM = mat(0xFFFFFF);
  const skinCol = rig.skinMat.color.getHex();
  const skinSockM = mat(skinCol);

  function addCape(colorHex, wide = false) {
    const capeM = mat(colorHex, { doubleSide: true });
    const cape = new THREE.Mesh(
      new THREE.CylinderGeometry(wide ? 0.26 : 0.21, wide ? 0.50 : 0.43, wide ? 0.68 : 0.62, 18, 1, true, Math.PI * (wide ? 0.60 : 0.68), Math.PI * (wide ? 0.80 : 0.64)),
      capeM
    );
    cape.position.set(0, 0.25, -0.14);
    cape.rotation.x = 0.22;
    extras.add(cape);
    rig.capeMesh = cape;
  }

  function addSoccerKit(numStr, badgeBg, badgeFg, sockColor, stripeColor) {
    [-1, 1].forEach((s) => {
      const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.045, 0.04), trimM);
      vBar.position.set(s * 0.07, 0.495, 0.245);
      vBar.rotation.z = -s * 0.58;
      extras.add(vBar);
    });
    const numDisc = new THREE.Mesh(new THREE.CircleGeometry(0.125, 20), getJerseyNumberMat(numStr, badgeBg, badgeFg));
    numDisc.position.set(0, 0.34, 0.352);
    extras.add(numDisc);
    const shortsBand = new THREE.Mesh(new THREE.CylinderGeometry(0.328, 0.338, 0.075, 24), mat(st.pants));
    shortsBand.position.y = 0.10;
    extras.add(shortsBand);
    [rig.legExtrasL, rig.legExtrasR].forEach((le) => {
      const knee = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.07, 14), skinSockM);
      knee.position.y = -0.12;
      const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.102, 0.098, 0.11, 14), mat(sockColor));
      sock.position.y = -0.185;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.101, 0.016, 8, 18), mat(stripeColor));
      ring.rotation.x = Math.PI / 2;
      ring.position.y = -0.155;
      le.add(knee, sock, ring);
    });
  }

  switch (outfitId) {
    case 'armor_trainee': {
      const sash = new THREE.Mesh(new THREE.TorusGeometry(0.335, 0.055, 10, 26), mat(0xD97706));
      sash.position.set(0, 0.34, 0.01);
      sash.rotation.set(0.22, 0.1, 0.78);
      const rope = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.038, 8, 24), mat(0x92400E));
      rope.rotation.x = Math.PI / 2;
      rope.position.y = 0.16;
      const knot = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.15, 6, 8), mat(0x92400E));
      knot.position.set(0.12, 0.08, 0.33);
      knot.rotation.z = -0.25;
      extras.add(sash, rope, knot);
      break;
    }
    case 'armor_youth_soccer': {
      [-0.17, 0.17].forEach((x) => {
        const stp = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.36, 0.04), whiteM);
        stp.position.set(x, 0.33, 0.285);
        extras.add(stp);
      });
      addSoccerKit('7', '#0284C7', '#FFFFFF', 0xFFFFFF, 0x38BDF8);
      break;
    }
    case 'armor_bronze': {
      [-1, 1].forEach((s) => {
        const xStrap = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.44, 0.05), mat(0x78350F));
        xStrap.position.set(0, 0.36, 0.285);
        xStrap.rotation.z = s * 0.58;
        const pad = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), goldM);
        pad.scale.set(1.06, 0.76, 1.06);
        pad.position.set(s * 0.31, 0.50, 0);
        pad.rotation.z = -s * 0.26;
        extras.add(xStrap, pad);
      });
      for (let i = 0; i < 6; i++) {
        const a = -0.95 + (i / 5) * 1.9;
        const flap = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.17, 0.036), i % 2 ? mat(0xDC2626) : goldM);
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
      const scarfM = mat(0x38BDF8, { emissive: 0x0284C7, emissiveIntensity: 0.12 });
      const neckWrap = new THREE.Mesh(new THREE.TorusGeometry(0.225, 0.075, 12, 24), scarfM);
      neckWrap.rotation.x = Math.PI / 2;
      neckWrap.position.y = 0.525;
      const tailFront = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.055), scarfM);
      tailFront.position.set(-0.18, 0.35, 0.285);
      tailFront.rotation.z = 0.28;
      const tailTip = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.07, 0.06), goldM);
      tailTip.position.set(-0.22, 0.20, 0.295);
      tailTip.rotation.z = 0.28;
      const sash = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.338, 0.08, 22), mat(0x0EA5E9));
      sash.position.y = 0.17;
      extras.add(neckWrap, tailFront, tailTip, sash);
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
      const shawl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.38, 0.26, 20, 1, false), mat(0x0F766E));
      shawl.position.set(0, 0.44, 0);
      shawl.rotation.z = 0.18;
      const brooch = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.024, 8, 16, Math.PI * 1.35), mat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.55 }));
      brooch.position.set(0.16, 0.45, 0.305);
      brooch.rotation.z = Math.PI * 0.65;
      const quiver = new THREE.Group();
      quiver.add(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.085, 0.44, 12), mat(0x78350F)));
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
      const apronM = mat(0x7C2D12);
      const steelM = mat(0x64748B);
      const lavaM = mat(0xF97316, { emissive: 0xEA580C, emissiveIntensity: 0.75 });
      const apronTop = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.075), apronM);
      apronTop.position.set(0, 0.33, 0.31);
      const apronSkirt = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.075), apronM);
      apronSkirt.position.set(0, 0.06, 0.325);
      [[-0.13, 0.44], [0.13, 0.44], [-0.15, 0.12], [0.15, 0.12]].forEach(([rx, ry]) => {
        const riv = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), steelM);
        riv.position.set(rx, ry, 0.355);
        extras.add(riv);
      });
      const forgeCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), lavaM);
      forgeCore.scale.set(1.2, 0.9, 0.5);
      forgeCore.position.set(0, 0.22, 0.365);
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
      const finM = mat(0x38BDF8, { emissive: 0x0284C7, emissiveIntensity: 0.22 });
      [-1, 1].forEach((s) => {
        const fin1 = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.34, 6), finM);
        fin1.position.set(s * 0.36, 0.56, 0.02);
        fin1.rotation.z = -s * 0.72;
        const fin2 = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.24, 6), goldM);
        fin2.position.set(s * 0.34, 0.45, 0.05);
        fin2.rotation.z = -s * 0.95;
        extras.add(fin1, fin2);
      });
      [[-0.11, 0.40], [0.11, 0.40], [0, 0.31], [-0.11, 0.23], [0.11, 0.23]].forEach(([sx, sy]) => {
        const sc = new THREE.Mesh(new THREE.SphereGeometry(0.082, 10, 10), finM);
        sc.scale.set(1.1, 0.85, 0.35);
        sc.position.set(sx, sy, 0.315);
        extras.add(sc);
      });
      const coralBelt = new THREE.Mesh(new THREE.TorusGeometry(0.335, 0.048, 10, 24), mat(0xFB7185));
      coralBelt.rotation.x = Math.PI / 2;
      coralBelt.position.y = 0.14;
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 14), emblemM);
      pearl.position.set(0, 0.14, 0.355);
      extras.add(coralBelt, pearl);
      addCape(0x0284C7, true);
      break;
    }
    case 'armor_athena': {
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.44, 0.26, 20), whiteM);
      skirt.position.y = 0.05;
      const skirtTrim = new THREE.Mesh(new THREE.TorusGeometry(0.435, 0.028, 8, 24), goldM);
      skirtTrim.rotation.x = Math.PI / 2;
      skirtTrim.position.y = -0.07;
      const aegis = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.045, 20), goldM);
      aegis.rotation.x = Math.PI / 2;
      aegis.position.set(0, 0.36, 0.31);
      const aegisGem = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 12), emblemM);
      aegisGem.position.set(0, 0.36, 0.338);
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
      const furM = mat(0xD97706);
      const maneM = mat(0x92400E);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 10), i % 2 ? furM : maneM);
        tuft.position.set(Math.sin(a) * 0.28, 0.52, Math.cos(a) * 0.24);
        extras.add(tuft);
      }
      [-1, 1].forEach((s) => {
        const paw = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.18, 8, 10), furM);
        paw.position.set(s * 0.13, 0.36, 0.31);
        paw.rotation.z = s * 0.68;
        extras.add(paw);
      });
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
      const cloudM = mat(0xFFFFFF, { emissive: 0xE0F2FE, emissiveIntensity: 0.24 });
      const boltGlow = mat(0x38BDF8, { emissive: 0x38BDF8, emissiveIntensity: 0.78 });
      [[-0.32, 0.55, 0.06, 0.12], [-0.20, 0.55, 0.22, 0.105], [0.20, 0.55, 0.22, 0.105], [0.32, 0.55, 0.06, 0.12], [-0.24, 0.56, -0.18, 0.125], [0.24, 0.56, -0.18, 0.125]].forEach(([cx, cy, cz, r]) => {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), cloudM);
        puff.position.set(cx, cy, cz);
        extras.add(puff);
      });
      const bolt1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.17, 0.055), boltGlow);
      bolt1.position.set(-0.025, 0.41, 0.315);
      bolt1.rotation.z = -0.35;
      const bolt2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.17, 0.055), boltGlow);
      bolt2.position.set(0.025, 0.29, 0.318);
      bolt2.rotation.z = -0.35;
      const royalBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.348, 0.095, 24), goldM);
      royalBelt.position.y = 0.16;
      const beltOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), boltGlow);
      beltOrb.position.set(0, 0.16, 0.355);
      extras.add(bolt1, bolt2, royalBelt, beltOrb);
      addCape(0x1D4ED8, true);
      break;
    }
    case 'armor_eros': {
      const pinkM = mat(0xFB7185, { emissive: 0xEC4899, emissiveIntensity: 0.35 });
      const softPink = mat(0xFBCFE8);
      const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.048, 8, 22), pinkM);
      ribbon.rotation.x = Math.PI / 2;
      ribbon.position.y = 0.52;
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 10), pinkM);
      hl.position.set(-0.048, 0.36, 0.315);
      const hr = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 10), pinkM);
      hr.position.set(0.048, 0.36, 0.315);
      const hb = new THREE.Mesh(new THREE.ConeGeometry(0.098, 0.14, 8), pinkM);
      hb.rotation.z = Math.PI;
      hb.position.set(0, 0.28, 0.315);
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
      const darkIron = mat(0x1E293B);
      const crimsonM = mat(0xDC2626, { emissive: 0x991B1B, emissiveIntensity: 0.2 });
      [-1, 1].forEach((s) => {
        const pad = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.60), crimsonM);
        pad.scale.set(1.15, 0.85, 1.05);
        pad.position.set(s * 0.33, 0.50, 0);
        pad.rotation.z = -s * 0.25;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.26, 6), goldM);
        spike.position.set(s * 0.44, 0.62, 0);
        spike.rotation.z = -s * 0.78;
        const plate = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.42, 0.055), darkIron);
        plate.position.set(0, 0.35, 0.295);
        plate.rotation.z = s * 0.56;
        extras.add(pad, spike, plate);
      });
      const warCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), mat(0xF97316, { emissive: 0xEA580C, emissiveIntensity: 0.7 }));
      warCore.scale.set(1.0, 1.2, 0.45);
      warCore.position.set(0, 0.36, 0.335);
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
      const obsidianM = mat(0x1E1B4B, { doubleSide: true });
      const violetM = mat(0x7C3AED, { emissive: 0x6D28D9, emissiveIntensity: 0.55 });
      const soulCyan = mat(0x38BDF8, { emissive: 0x38BDF8, emissiveIntensity: 0.85 });
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.28, 0.26, 18, 1, true, Math.PI * 0.65, Math.PI * 0.70), obsidianM);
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
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.345, 0.355, 0.10, 22), mat(0x1E293B));
      belt.position.y = 0.16;
      extras.add(belt);
      addCape(0x991B1B, true);
      break;
    }
    case 'armor_guanyu': {
      const jadeM = mat(0x10B981);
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
      const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.44, 0.26, 20), mat(0x991B1B));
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
      const darkM = mat(0x0F172A);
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
      const silverM = mat(0xE2E8F0);
      [-1, 1].forEach((s) => {
        const pad = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), silverM);
        pad.position.set(s * 0.31, 0.50, 0);
        extras.add(pad);
      });
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), emblemM);
      gem.position.set(0, 0.36, 0.325);
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.348, 0.09, 22), mat(0x0284C7));
      belt.position.y = 0.16;
      extras.add(gem, belt);
      addCape(0x0EA5E9, true);
      break;
    }
    case 'armor_huangzhong': {
      const shawl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.38, 0.22, 18), mat(0x92400E));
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
      const trim = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.028, 8, 24), mat(0x0284C7));
      trim.rotation.x = Math.PI / 2;
      trim.position.y = -0.07;
      const yinyang = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 18), goldM);
      yinyang.rotation.x = Math.PI / 2;
      yinyang.position.set(0, 0.36, 0.31);
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.335, 0.342, 0.085, 22), mat(0x1E293B));
      belt.position.y = 0.16;
      extras.add(robe, trim, yinyang, belt);
      addCape(0x38BDF8, true);
      break;
    }
    case 'armor_caocao': {
      const royalM = mat(0x312E81);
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
      const ironM = mat(0x1E293B);
      [-1, 1].forEach((s) => {
        const pad = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), ironM);
        pad.position.set(s * 0.33, 0.50, 0);
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.05), mat(0xDC2626));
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
      const silverM = mat(0xE2E8F0);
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
      const sash = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.06, 10, 24), mat(0x78350F));
      sash.position.set(0, 0.34, 0.01);
      sash.rotation.set(0.22, 0.1, 0.78);
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.36, 0.12, 22), mat(0x451A03));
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

  applyGroupOutlines(extras, 1.044, 0.095);
  applyGroupOutlines(rig.armExtrasL, 1.042, 0.095);
  applyGroupOutlines(rig.armExtrasR, 1.042, 0.095);
  applyGroupOutlines(rig.legExtrasL, 1.042, 0.095);
  applyGroupOutlines(rig.legExtrasR, 1.042, 0.095);
}

