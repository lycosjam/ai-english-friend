/* =========================================================
   js/myth3d/marvel-weapons.js · 마블 12종 3D 무기 빌더
   - js/myth3d/cel-materials.js 공용 셀 셰이딩 재질/외곽선 싱글턴 재사용
   ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { mat, applyGroupOutlines } from './cel-materials.js?v=20261230a';

export function buildMarvelWeapon3D(weaponId) {
  const g = new THREE.Group();
  g.name = 'MarvelWeapon3D';
  if (!weaponId) return g;

  const redM = mat(0xDC2626);
  const goldM = mat(0xFACC15);
  const silverM = mat(0xE2E8F0);
  const whiteM = mat(0xFFFFFF);
  const blackM = mat(0x0F172A);
  const blueM = mat(0x1D4ED8);
  const darkWood = mat(0x78350F);
  const cyanGlow = mat(0x38BDF8, { emissive: 0x38BDF8, emissiveIntensity: 0.85 });
  const orangeGlow = mat(0xF97316, { emissive: 0xEA580C, emissiveIntensity: 0.88 });
  const purpleGlow = mat(0xA855F7, { emissive: 0x7C3AED, emissiveIntensity: 0.85 });
  const crimsonGlow = mat(0xEF4444, { emissive: 0xDC2626, emissiveIntensity: 0.88 });

  switch (weaponId) {
    case 'weapon_mv_ironman': {
      // 아크 리펄서 건틀릿 캐논
      const gaunt = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.32), redM);
      gaunt.position.y = 0.12;
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.10, 0.34), goldM);
      trim.position.y = 0.26;
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.14, 0.72, 12), cyanGlow);
      beam.position.y = 0.66;
      g.add(gaunt, trim, beam);
      break;
    }
    case 'weapon_mv_spiderman': {
      // 웹 슈터 + 거미줄 방패/발사 스트림
      const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.24, 14), mat(0xEF4444));
      wrist.position.y = 0.08;
      const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.055, 0.82, 8), whiteM);
      stream.position.y = 0.56;
      const webDisc = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.04, 8, 18), whiteM);
      webDisc.position.y = 0.98;
      const webInner = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.03, 6, 14), silverM);
      webInner.position.y = 0.98;
      g.add(wrist, stream, webDisc, webInner);
      break;
    }
    case 'weapon_mv_thor': {
      // 천둥 망치 묠니르
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.82, 12), darkWood);
      handle.position.y = 0.32;
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.36, 0.38), silverM);
      head.position.y = 0.86;
      const spark = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.032, 6, 18), cyanGlow);
      spark.position.y = 0.86;
      g.add(handle, head, spark);
      break;
    }
    case 'weapon_mv_thanos': {
      // 6보석 인피니티 건틀릿 + 황금 쌍날 장식
      const gaunt = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.48, 0.34), goldM);
      gaunt.position.y = 0.24;
      const colors = [0xA855F7, 0x3B82F6, 0xEF4444, 0xF97316];
      colors.forEach((c, idx) => {
        const gem = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), mat(c, { emissive: c, emissiveIntensity: 0.9 }));
        gem.position.set(-0.135 + idx * 0.09, 0.44, 0.175);
        g.add(gem);
      });
      const mind = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), mat(0xFACC15, { emissive: 0xFACC15, emissiveIntensity: 0.95 }));
      mind.position.set(0, 0.28, 0.19);
      const time = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), mat(0x22C55E, { emissive: 0x22C55E, emissiveIntensity: 0.9 }));
      time.position.set(-0.20, 0.24, 0.08);
      g.add(gaunt, mind, time);
      break;
    }
    case 'weapon_mv_captain_america': {
      // 비브라늄 원형 성조기 방패
      const shield = new THREE.Group();
      const outer = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.07, 26), redM);
      const midW = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.082, 24), whiteM);
      const midR = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.094, 22), redM);
      const coreB = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.106, 20), blueM);
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), whiteM);
      star.scale.set(1.0, 0.45, 1.0);
      star.position.y = 0.06;
      shield.add(outer, midW, midR, coreB, star);
      shield.rotation.x = Math.PI / 2;
      shield.position.set(0.08, 0.34, 0.12);
      g.add(shield);
      break;
    }
    case 'weapon_mv_hulk': {
      // 거대 초록 감마 스매시 주먹
      const fist = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.46, 0.44), mat(0x22C55E));
      fist.position.y = 0.22;
      const glow = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 8, 20), mat(0x4ADE80, { emissive: 0x22C55E, emissiveIntensity: 0.85 }));
      glow.rotation.x = Math.PI / 2;
      glow.position.y = 0.26;
      g.add(fist, glow);
      break;
    }
    case 'weapon_mv_dr_strange': {
      // 손 앞 발광 엘드리치 마법진 원반
      const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.042, 8, 28), orangeGlow);
      const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.032, 6, 4), goldM);
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), mat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.9 }));
      ring1.position.set(0, 0.44, 0.10);
      ring2.position.set(0, 0.44, 0.10);
      core.position.set(0, 0.44, 0.10);
      g.add(ring1, ring2, core);
      break;
    }
    case 'weapon_mv_wolverine': {
      // 아다만티움 삼중 발톱 클로
      const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.22), blueM);
      cuff.position.y = 0.08;
      [-0.09, 0, 0.09].forEach((cx) => {
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.88, 4), silverM);
        claw.scale.set(0.65, 1.0, 1.45);
        claw.position.set(cx, 0.60, 0.02);
        g.add(claw);
      });
      g.add(cuff);
      break;
    }
    case 'weapon_mv_scarlet_witch': {
      // 진홍 카오스 매직 오브 & 에너지 고리
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 14), crimsonGlow);
      orb.position.y = 0.44;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 8, 22), mat(0xFCA5A5, { emissive: 0xEF4444, emissiveIntensity: 0.85 }));
      ring.rotation.x = 0.6;
      ring.position.y = 0.44;
      g.add(orb, ring);
      break;
    }
    case 'weapon_mv_black_panther': {
      // 와칸다 비브라늄 클로 건틀릿
      const gaunt = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, 0.24), blackM);
      gaunt.position.y = 0.10;
      const trim = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.026, 6, 16), purpleGlow);
      trim.rotation.x = Math.PI / 2;
      trim.position.y = 0.20;
      [-0.085, 0, 0.085].forEach((cx) => {
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.62, 5), silverM);
        claw.position.set(cx, 0.50, 0.02);
        g.add(claw);
      });
      g.add(gaunt, trim);
      break;
    }
    case 'weapon_mv_hawkeye': {
      // 하이테크 컴파운드 보라 활 + 화살
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.056, 10, 24, Math.PI * 1.15), mat(0x7C3AED));
      arc.position.set(0, 0.36, 0.14);
      arc.rotation.y = Math.PI / 2;
      arc.rotation.z = -Math.PI * 0.56;
      const arrow = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.94, 8), purpleGlow);
      arrow.rotation.x = Math.PI / 2;
      arrow.position.set(0, 0.36, 0.36);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 6), goldM);
      tip.rotation.x = Math.PI / 2;
      tip.position.set(0, 0.36, 0.86);
      g.add(arc, arrow, tip);
      break;
    }
    case 'weapon_mv_venom': {
      // 검은 심비오트 거대 촉수 클로
      const base = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), blackM);
      base.position.y = 0.20;
      [-0.12, 0, 0.12].forEach((cx, idx) => {
        const fang = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.68 + (idx === 1 ? 0.12 : 0), 6), blackM);
        fang.position.set(cx, 0.62, 0.02);
        fang.rotation.z = -cx * 1.1;
        g.add(fang);
      });
      const vein = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.024, 6, 16), whiteM);
      vein.rotation.x = Math.PI / 2;
      vein.position.y = 0.22;
      g.add(base, vein);
      break;
    }
  }

  applyGroupOutlines(g, 1.042, 0.095);
  return g;
}
