/* =========================================================
   js/myth3d/marvel-outfit-helmet.js · 마블 12종 3D 의상 팔레트/빌더 & 12종 투구/마스크 빌더
   - js/myth3d/cel-materials.js 공용 셀 셰이딩 재질/외곽선/GPU 해제 유틸 재사용
   ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { mat, clearAndDisposeGroup, applyGroupOutlines } from './cel-materials.js?v=20261230a';

/* ===================== 1. 마블 12종 의상 팔레트 ===================== */
export const MV_OUTFIT_STYLES = {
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

/* ===================== 2. 마블 12종 3D 의상 빌더 ===================== */
export function buildMarvelOutfit3D(outfitId, rig) {
  const extras = rig.outfitExtras;
  clearAndDisposeGroup(extras);
  clearAndDisposeGroup(rig.armExtrasL);
  clearAndDisposeGroup(rig.armExtrasR);
  clearAndDisposeGroup(rig.legExtrasL);
  clearAndDisposeGroup(rig.legExtrasR);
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

  applyGroupOutlines(extras, 1.044, 0.095);
  applyGroupOutlines(rig.armExtrasL, 1.042, 0.095);
  applyGroupOutlines(rig.armExtrasR, 1.042, 0.095);
}

/* ===================== 3. 마블 12종 3D 투구/마스크 빌더 ===================== */
export function buildMarvelHelmet3D(helmetId) {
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

  applyGroupOutlines(g, 1.042, 0.09);
  return g;
}
