/* =========================================================
   js/myth3d/marvel-face-aura.js · 마블 12인 언마스크 헤어 · 얼굴 개성 · 고유 3D 상징 오라
   - js/myth3d/cel-materials.js 공용 셀 셰이딩 재질/외곽선 싱글턴 재사용
   ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { mat, addOutline, applyGroupOutlines, colorNum } from './cel-materials.js?v=20261230a';

/* ===================== 1. 마블 12인 언마스크 3D 헤어 빌더 ===================== */
export function buildMarvelHair3D(hero, hasDome) {
  const g = new THREE.Group();
  g.name = 'MarvelHair3D';
  const id = hero.id;
  if (id === 'mv_thanos') return g; // 타노스는 매끈한 보라 타이탄 민머리

  const hairM = mat(colorNum(hero.hair, 0x1E293B));
  const shadeM = mat(colorNum(hero.hairShade, 0x0F172A));
  const whiteM = mat(0xE2E8F0);

  const add = (geo, mtrl, pos, rot, scl) => {
    const m = new THREE.Mesh(geo, mtrl);
    if (pos) m.position.set(pos[0], pos[1], pos[2]);
    if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
    if (scl) m.scale.set(scl[0], scl[1], scl[2]);
    addOutline(m, 1.05);
    g.add(m);
  };

  // 기본 정수리·뒤통수 캡
  add(new THREE.SphereGeometry(0.588, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.37), hairM, [0, 0.52, -0.02], null, [1.10, 1.02, 1.06]);
  add(new THREE.SphereGeometry(0.574, 22, 16, Math.PI * 0.88, Math.PI * 1.24, Math.PI * 0.15, Math.PI * 0.55), hairM, [0, 0.50, -0.02], null, [1.09, 0.98, 1.06]);

  switch (id) {
    case 'mv_ironman':
      for (let i = -2; i <= 2; i++) {
        add(new THREE.CapsuleGeometry(0.085, 0.22, 8, 10), i % 2 ? shadeM : hairM, [i * 0.135, 0.90 - Math.abs(i) * 0.04, 0.35 - Math.abs(i) * 0.05], [1.05, 0, -i * 0.12], [1.08, 1, 0.78]);
      }
      break;
    case 'mv_spiderman':
      add(new THREE.ConeGeometry(0.15, 0.40, 8), hairM, [-0.16, 0.74, 0.47], [0.22, 0, 0.48], [1.1, 1, 0.7]);
      add(new THREE.ConeGeometry(0.13, 0.34, 8), shadeM, [0.12, 0.78, 0.48], [0.20, 0, -0.35], [1.05, 1, 0.7]);
      [-1, 1].forEach((s) => add(new THREE.SphereGeometry(0.16, 12, 10), hairM, [s * 0.50, 0.52, 0.04]));
      break;
    case 'mv_thor':
      [-1, 1].forEach((s) => {
        add(new THREE.CapsuleGeometry(0.13, 0.46, 8, 12), hairM, [s * 0.52, 0.24, 0.02], [0, 0, s * 0.08]);
      });
      add(new THREE.BoxGeometry(0.94, 0.70, 0.22), shadeM, [0, 0.16, -0.44]);
      add(new THREE.CapsuleGeometry(0.10, 0.26, 8, 10), hairM, [-0.22, 0.78, 0.45], [0.22, 0.2, 0.38]);
      add(new THREE.CapsuleGeometry(0.10, 0.26, 8, 10), hairM, [0.22, 0.78, 0.45], [0.22, -0.2, -0.38]);
      break;
    case 'mv_captain_america':
      add(new THREE.CapsuleGeometry(0.11, 0.30, 8, 10), hairM, [-0.14, 0.84, 0.44], [0.24, 0.15, 0.55], [1.15, 1, 0.75]);
      add(new THREE.CapsuleGeometry(0.095, 0.24, 8, 10), shadeM, [0.24, 0.80, 0.42], [0.22, -0.2, -0.35], [1.05, 1, 0.75]);
      break;
    case 'mv_hulk':
      for (let i = -2; i <= 2; i++) {
        add(new THREE.BoxGeometry(0.17, 0.24, 0.11), hairM, [i * 0.14, 0.79, 0.47 - Math.abs(i) * 0.04], [0.18, -i * 0.2, 0]);
      }
      if (!hasDome) {
        [-0.24, 0, 0.24].forEach((x) => add(new THREE.ConeGeometry(0.16, 0.36, 7), hairM, [x, 1.12, 0.02], [0, 0, -x * 0.8]));
      }
      break;
    case 'mv_dr_strange':
      for (let i = -2; i <= 2; i++) {
        add(new THREE.CapsuleGeometry(0.085, 0.22, 8, 10), hairM, [i * 0.135, 0.90 - Math.abs(i) * 0.04, 0.35 - Math.abs(i) * 0.05], [1.08, 0, -i * 0.12]);
      }
      // 양옆 관자놀이 상징 흰 새치
      [-1, 1].forEach((s) => add(new THREE.CapsuleGeometry(0.085, 0.22, 8, 10), whiteM, [s * 0.52, 0.58, 0.14], [0, 0, -s * 0.12]));
      break;
    case 'mv_wolverine':
      [-1, 1].forEach((s) => {
        if (!hasDome) {
          add(new THREE.ConeGeometry(0.18, 0.56, 7), hairM, [s * 0.52, 0.98, 0.0], [0, 0, -s * 0.62]);
          add(new THREE.ConeGeometry(0.14, 0.40, 7), shadeM, [s * 0.56, 0.68, -0.04], [0, 0, -s * 1.05]);
        }
      });
      add(new THREE.ConeGeometry(0.11, 0.28, 7), hairM, [0, 0.78, 0.49], [0.25, 0, Math.PI]);
      break;
    case 'mv_scarlet_witch':
      [-1, 1].forEach((s) => {
        add(new THREE.SphereGeometry(0.175, 12, 10), hairM, [s * 0.53, 0.38, 0.04]);
        add(new THREE.SphereGeometry(0.17, 12, 10), shadeM, [s * 0.56, 0.16, -0.02]);
        add(new THREE.SphereGeometry(0.15, 12, 10), hairM, [s * 0.52, -0.04, -0.06]);
      });
      add(new THREE.CapsuleGeometry(0.42, 0.42, 10, 12), shadeM, [0, 0.12, -0.45], null, [1.24, 1, 0.56]);
      add(new THREE.CapsuleGeometry(0.10, 0.26, 8, 10), hairM, [-0.22, 0.78, 0.45], [0.22, 0.2, 0.38]);
      add(new THREE.CapsuleGeometry(0.10, 0.26, 8, 10), hairM, [0.22, 0.78, 0.45], [0.22, -0.2, -0.38]);
      break;
    case 'mv_black_panther':
      // 단정한 짧은 와칸다 페이드 헤어
      add(new THREE.SphereGeometry(0.56, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.33), hairM, [0, 0.54, 0.0], null, [1.08, 1.02, 1.04]);
      break;
    case 'mv_hawkeye':
    case 'mv_venom':
    default:
      add(new THREE.ConeGeometry(0.14, 0.34, 7), hairM, [-0.14, 0.78, 0.46], [0.22, 0, 0.42]);
      add(new THREE.ConeGeometry(0.13, 0.32, 7), shadeM, [0.16, 0.78, 0.46], [0.22, 0, -0.42]);
      break;
  }
  return g;
}

/* ===================== 2. 마블 12인 얼굴 개성 (수염·구레나룻·눈썹) ===================== */
export function buildMarvelFaceFeatures3D(hero) {
  const g = new THREE.Group();
  g.name = 'MarvelFaceFeatures3D';
  const id = hero.id;
  const browCol = id === 'mv_thanos' ? 0x581C87 : colorNum(hero.hairShade, 0x1E293B);
  const browM = new THREE.MeshBasicMaterial({ color: browCol });

  let tilt = -0.06, thick = 0.022, len = 0.115;
  if (id === 'mv_hulk' || id === 'mv_wolverine' || id === 'mv_thanos' || id === 'mv_venom') {
    tilt = -0.20; thick = 0.030; len = 0.13;
  } else if (id === 'mv_scarlet_witch') {
    tilt = 0.10; thick = 0.016; len = 0.105;
  }
  [-1, 1].forEach((s) => {
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(thick, len, 6, 10), browM);
    brow.position.set(s * 0.215, 0.656, 0.490);
    brow.rotation.z = Math.PI / 2 + s * tilt;
    brow.rotation.y = s * 0.26;
    brow.userData._noOutline = true;
    g.add(brow);
  });

  if (id === 'mv_ironman' || id === 'mv_dr_strange') {
    const goateeM = mat(0x1E293B);
    const must = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.036, 0.04), goateeM);
    must.position.set(0, 0.405, 0.542);
    const chin = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.16, 8), goateeM);
    chin.rotation.x = Math.PI;
    chin.scale.set(1.0, 1.0, 0.45);
    chin.position.set(0, 0.23, 0.48);
    g.add(must, chin);
  } else if (id === 'mv_thor') {
    const goldBeard = mat(0xD97706);
    const chin = new THREE.Mesh(new THREE.SphereGeometry(0.135, 12, 10), goldBeard);
    chin.scale.set(1.25, 0.85, 0.52);
    chin.position.set(0, 0.22, 0.45);
    g.add(chin);
  } else if (id === 'mv_wolverine') {
    const sideM = mat(0x0F172A);
    [-1, 1].forEach((s) => {
      const sb = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.22, 6, 8), sideM);
      sb.position.set(s * 0.45, 0.30, 0.26);
      sb.rotation.z = s * 0.25;
      g.add(sb);
    });
  } else if (id === 'mv_thanos') {
    const grooveM = mat(0x581C87);
    [-0.10, -0.035, 0.035, 0.10].forEach((gx) => {
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.14, 0.03), grooveM);
      line.position.set(gx, 0.24, 0.505);
      line.userData._noOutline = true;
      g.add(line);
    });
  }
  applyGroupOutlines(g, 1.04, 0.10);
  return g;
}

/* ===================== 3. 마블 12인 고유 3D 상징 오라 ===================== */
export function buildMarvelSignatureAura3D(hero, animList) {
  const g = new THREE.Group();
  g.name = 'MarvelSignatureAura3D';
  const id = hero.id;
  const cyanGlow = mat(0x38BDF8, { emissive: 0x38BDF8, emissiveIntensity: 0.85 });
  const redGlow = mat(0xEF4444, { emissive: 0xDC2626, emissiveIntensity: 0.85 });
  const goldM = mat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.55 });
  const orangeGlow = mat(0xF97316, { emissive: 0xEA580C, emissiveIntensity: 0.88 });
  const greenGlow = mat(0x4ADE80, { emissive: 0x22C55E, emissiveIntensity: 0.82 });
  const purpleGlow = mat(0xA855F7, { emissive: 0x7C3AED, emissiveIntensity: 0.82 });

  switch (id) {
    case 'mv_ironman': {
      // 등 뒤 푸른 아크 제트 부스터 불꽃 2기
      const jets = [];
      [-0.16, 0.16].forEach((x) => {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.42, 8), cyanGlow);
        cone.rotation.x = Math.PI - 0.35;
        cone.position.set(x, 0.24, -0.40);
        g.add(cone);
        jets.push(cone);
      });
      animList.push((t) => {
        jets.forEach((j, i) => { j.scale.y = 0.85 + Math.sin(t * 12 + i) * 0.22; });
      });
      break;
    }
    case 'mv_spiderman': {
      // 등 뒤 거미줄 별빛 링 + 공전 거미 스파크
      const webRing = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.024, 6, 20), mat(0xF8FAFC, { emissive: 0xE2E8F0, emissiveIntensity: 0.5 }));
      webRing.position.set(0, 0.68, -0.38);
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), redGlow);
      g.add(webRing, orb);
      animList.push((t) => {
        webRing.rotation.z = t * 0.9;
        orb.position.set(Math.cos(t * 2.6) * 0.58, 0.68 + Math.sin(t * 2.6) * 0.58, -0.34);
      });
      break;
    }
    case 'mv_thor': {
      const bolts = [];
      [-1, 1].forEach((s, i) => {
        const b = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), cyanGlow);
        b.scale.set(0.6, 1.5, 0.6);
        g.add(b);
        bolts.push({ b, s, ph: i * Math.PI });
      });
      animList.push((t) => {
        bolts.forEach(({ b, s, ph }) => {
          b.position.set(s * 0.62, 0.66 + Math.sin(t * 5.2 + ph) * 0.12, -0.06);
          b.rotation.y = t * 4;
        });
      });
      break;
    }
    case 'mv_thanos': {
      // 등 뒤 공전하는 6색 인피니티 스톤!
      const stoneCols = [0xA855F7, 0x3B82F6, 0xEF4444, 0xF97316, 0x22C55E, 0xFACC15];
      const stones = stoneCols.map((col) => {
        const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), mat(col, { emissive: col, emissiveIntensity: 0.9 }));
        g.add(st);
        return st;
      });
      animList.push((t) => {
        stones.forEach((st, i) => {
          const a = t * 1.8 + (i / 6) * Math.PI * 2;
          st.position.set(Math.cos(a) * 0.68, 0.72 + Math.sin(a) * 0.42, -0.34);
          st.rotation.y = t * 3;
        });
      });
      break;
    }
    case 'mv_captain_america': {
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), mat(0xFFFFFF, { emissive: 0x38BDF8, emissiveIntensity: 0.7 }));
      star.scale.set(1.1, 1.1, 0.35);
      star.position.set(0, 0.88, -0.40);
      g.add(star);
      animList.push((t) => { star.rotation.z = t * 2.2; });
      break;
    }
    case 'mv_hulk': {
      const shards = [0, 1, 2].map(() => {
        const s = new THREE.Mesh(new THREE.DodecahedronGeometry(0.088, 0), greenGlow);
        g.add(s);
        return s;
      });
      animList.push((t) => {
        shards.forEach((s, i) => {
          const a = t * 2.1 + (i / 3) * Math.PI * 2;
          s.position.set(Math.cos(a) * 0.68, 0.56 + Math.sin(t * 4 + i) * 0.14, -0.18 + Math.sin(a) * 0.24);
          s.rotation.x = t * 2.5;
        });
      });
      break;
    }
    case 'mv_dr_strange': {
      // 회전하는 주황색 엘드리치 마법진 링
      const mandala = new THREE.Group();
      mandala.add(new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.032, 8, 28), orangeGlow));
      mandala.add(new THREE.Mesh(new THREE.TorusGeometry(0.40, 0.024, 6, 4), goldM));
      mandala.position.set(0, 0.78, -0.44);
      g.add(mandala);
      animList.push((t) => { mandala.rotation.z = t * 1.1; });
      break;
    }
    case 'mv_wolverine': {
      const arcs = [-1, 1].map((s) => {
        const c = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.44, 5), goldM);
        c.position.set(s * 0.46, 0.62, -0.28);
        c.rotation.z = -s * 0.65;
        g.add(c);
        return { c, s };
      });
      animList.push((t) => {
        arcs.forEach(({ c, s }) => { c.scale.y = 0.92 + Math.sin(t * 7 + s) * 0.16; });
      });
      break;
    }
    case 'mv_scarlet_witch': {
      const orbs = [0, 1, 2].map(() => {
        const o = new THREE.Mesh(new THREE.SphereGeometry(0.082, 12, 12), redGlow);
        g.add(o);
        return o;
      });
      animList.push((t) => {
        orbs.forEach((o, i) => {
          const a = t * 2.4 + (i / 3) * Math.PI * 2;
          o.position.set(Math.cos(a) * 0.64, 0.64 + Math.sin(a * 2) * 0.14, -0.18 + Math.sin(a) * 0.24);
        });
      });
      break;
    }
    case 'mv_black_panther': {
      const kRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.032, 8, 28), purpleGlow);
      kRing.rotation.x = Math.PI / 2;
      kRing.position.set(0, 0.22, 0);
      g.add(kRing);
      animList.push((t) => { kRing.scale.setScalar(1 + Math.sin(t * 4.2) * 0.06); });
      break;
    }
    case 'mv_hawkeye': {
      // 등 뒤 하이테크 화살통
      const q = new THREE.Group();
      q.add(new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.08, 0.44, 12), mat(0x1E293B)));
      [-0.035, 0, 0.035].forEach((ax) => {
        const fletch = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.14, 5), purpleGlow);
        fletch.position.set(ax, 0.30, 0);
        q.add(fletch);
      });
      q.position.set(-0.24, 0.48, -0.28);
      q.rotation.z = 0.42;
      g.add(q);
      break;
    }
    case 'mv_venom': {
      // 등 뒤 출렁이는 검은 심비오트 촉수 2가닥
      const blackM = mat(0x0F172A);
      const tents = [-1, 1].map((s) => {
        const tMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.54, 8, 10), blackM);
        tMesh.position.set(s * 0.38, 0.66, -0.30);
        tMesh.rotation.z = -s * 0.58;
        g.add(tMesh);
        return { tMesh, s };
      });
      animList.push((t) => {
        tents.forEach(({ tMesh, s }) => {
          tMesh.rotation.z = -s * (0.58 + Math.sin(t * 4.5 + s) * 0.18);
        });
      });
      break;
    }
  }
  return g;
}
