/* =========================================================
 * js/town/clinic-fx-props.js · 3종 증상 정의 & 코믹 3D 소품 메쉬 빌더
 * - clinic-fx.js 비대화 방지용 순수 소품·데이터 분리 모듈
 * ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { toonMat } from '../world/three-utils.js?v=20261207l';

export const CLINIC_SYMPTOMS = [
  {
    id: 'cold',
    emoji: '🤒',
    name: '감기',
    idleText: '콜록콜록! 추워요!',
    successEmoji: '💖',
    successText: '다 나았어요!',
    failEmoji: '🥵',
    failText: '으악, 써요!'
  },
  {
    id: 'hurt',
    emoji: '🩹',
    name: '다침',
    idleText: '아야! 무릎이 아파요!',
    successEmoji: '🌟',
    successText: '최고의 의사!',
    failEmoji: '🤕',
    failText: '앞이 안 보여요!'
  },
  {
    id: 'stomach',
    emoji: '🤢',
    name: '배탈',
    idleText: '배가 꾸르륵 아파요!',
    successEmoji: '🌈',
    successText: '배가 편안해요!',
    failEmoji: '🫧',
    failText: '앗, 실수!'
  }
];

export function pickRandomSymptom(lastId = null) {
  const list = lastId && CLINIC_SYMPTOMS.length > 1
    ? CLINIC_SYMPTOMS.filter((s) => s.id !== lastId)
    : CLINIC_SYMPTOMS;
  return list[Math.floor(Math.random() * list.length)];
}

export function buildGiantSyringe() {
  const g = new THREE.Group();
  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 1.05, 16),
    new THREE.MeshStandardMaterial({ color: 0xE0F2FE, transparent: true, opacity: 0.72, roughness: 0.2 })
  );
  barrel.rotation.z = Math.PI / 2;
  const liquid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.13, 0.72, 14),
    toonMat(0x34D399, { emissive: 0x10B981, emissiveIntensity: 0.35 })
  );
  liquid.rotation.z = Math.PI / 2;
  liquid.position.x = 0.08;
  const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.07, 14), toonMat(0xFFFFFF));
  flange.rotation.z = Math.PI / 2;
  flange.position.x = -0.52;
  const plunger = new THREE.Group();
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.56, 10), toonMat(0x38BDF8));
  rod.rotation.z = Math.PI / 2;
  rod.position.x = -0.78;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.08, 14), toonMat(0xF43F5E));
  cap.rotation.z = Math.PI / 2;
  cap.position.x = -1.04;
  plunger.add(rod, cap);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.44, 10), toonMat(0xCBD5E1, { metal: 0.5, rough: 0.25 }));
  tip.rotation.z = -Math.PI / 2;
  tip.position.x = 0.74;
  g.add(barrel, liquid, flange, plunger, tip);
  g.userData.plunger = plunger;
  return g;
}

export function buildRainbowPill() {
  const g = new THREE.Group();
  const colors = [0xF43F5E, 0xFACC15, 0x34D399, 0x38BDF8, 0xA855F7];
  colors.forEach((hex, idx) => {
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, 0.11, 14),
      toonMat(hex, { emissive: hex, emissiveIntensity: 0.25 })
    );
    seg.rotation.z = Math.PI / 2;
    seg.position.x = (idx - 2) * 0.11;
    g.add(seg);
  });
  const capL = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), toonMat(0xF43F5E));
  capL.position.x = -0.27;
  const capR = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), toonMat(0xA855F7));
  capR.position.x = 0.27;
  g.add(capL, capR);
  return g;
}

export function buildHeartMesh(colorHex) {
  const g = new THREE.Group();
  const m = toonMat(colorHex, { emissive: colorHex, emissiveIntensity: 0.35 });
  const l1 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), m);
  l1.position.set(-0.06, 0.05, 0);
  const l2 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), m);
  l2.position.set(0.06, 0.05, 0);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.145, 0.20, 10), m);
  tip.rotation.z = Math.PI;
  tip.position.set(0, -0.08, 0);
  g.add(l1, l2, tip);
  return g;
}

export function buildShockMark() {
  const g = new THREE.Group();
  const m = toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.5 });
  const bar = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.26, 6, 8), m);
  bar.position.y = 0.16;
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), m);
  dot.position.y = -0.10;
  g.add(bar, dot);
  return g;
}

export function buildBandAidProp() {
  const g = new THREE.Group();
  const matBeige = toonMat(0xFDBA74);
  const matPad = toonMat(0xFFFBEB);
  const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.06), matBeige);
  b1.rotation.z = Math.PI / 4;
  const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.06), matBeige);
  b2.rotation.z = -Math.PI / 4;
  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.075), matPad);
  g.add(b1, b2, pad);
  return g;
}

export function buildIdleSymptomProps(symptomId, headY, centerY, idleGroup) {
  const refs = {};
  if (symptomId === 'cold') {
    const bubble = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 16, 12),
      new THREE.MeshStandardMaterial({ color: 0x7DD3FC, transparent: true, opacity: 0.76, roughness: 0.12 })
    );
    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), toonMat(0xFFFFFF));
    shine.position.set(0.05, 0.05, 0.11);
    bubble.add(shine);
    bubble.position.set(-0.08, headY - 0.34, 0.48);
    idleGroup.add(bubble);
    refs.snotBubble = bubble;
  } else if (symptomId === 'hurt') {
    const band = buildBandAidProp();
    band.position.set(0, Math.max(0.32, centerY - 0.16), 0.46);
    idleGroup.add(band);
    refs.bandAid = band;
    refs.sweatDrops = [-0.48, 0.48].map((sx, idx) => {
      const d = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.17, 10), toonMat(0x38BDF8));
      d.position.set(sx, headY - 0.1 + idx * 0.18, 0.16);
      idleGroup.add(d);
      return d;
    });
  } else if (symptomId === 'stomach') {
    const aura = new THREE.Group();
    for (let i = 0; i < 2; i++) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.46 + i * 0.14, 0.045, 10, 24),
        new THREE.MeshStandardMaterial({
          color: 0x84CC16, emissive: 0x4D7C0F, emissiveIntensity: 0.45,
          transparent: true, opacity: 0.7
        })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = centerY - 0.05 + i * 0.22;
      aura.add(ring);
    }
    idleGroup.add(aura);
    refs.greenAura = aura;
  }
  return refs;
}

export function buildMummyWraps(px, py, pz) {
  const mummy = new THREE.Group();
  mummy.position.set(px, py, pz);
  const wrapMat = toonMat(0xF8FAFC);
  for (let i = 0; i < 7; i++) {
    const r = i >= 4 ? 0.54 : 0.46;
    const band = new THREE.Mesh(new THREE.TorusGeometry(r, 0.11, 10, 22), wrapMat);
    band.rotation.x = Math.PI / 2 + (i % 2 ? 0.14 : -0.14);
    band.position.y = 0.24 + i * 0.20;
    band.scale.setScalar(0.01);
    mummy.add(band);
  }
  return mummy;
}

export function buildDizzyStars(px, y, pz) {
  const stars = new THREE.Group();
  stars.position.set(px, y, pz);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const st = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.11, 0),
      toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.5 })
    );
    st.position.set(Math.cos(a) * 0.55, 0, Math.sin(a) * 0.55);
    stars.add(st);
  }
  return stars;
}
