/* =========================================================
 * js/world/playground/items-carousel.js · 놀이터 미니 회전목마 3D 빌더
 * - 미니 회전목마(buildCarouselMesh) 다층 구조체 (4x4m 랜드마크)
 * - setPreviewMode 호환을 위해 각 메시 및 userData/animParts 핸들을 그대로 보존
 * ========================================================= */
import * as THREE from '../../../vendor/three.module.js';
import { toonMat } from '../three-utils.js?v=20261207l';

export function buildCarouselMesh() {
  const group = new THREE.Group();
  group.name = 'PG_Carousel';

  const stepMat = toonMat(0xF8FAFC);
  const goldMat = toonMat(0xFACC15, { metal: 0.35, rough: 0.32 });
  const floorMat = toonMat(0xFDE68A);
  const columnMat = toonMat(0xEC4899);
  const roofPinkMat = toonMat(0xF472B6);
  const roofWhiteMat = toonMat(0xFFFFFF);
  const bulbMat = toonMat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.85 });
  const poleMat = toonMat(0xFDE047, { metal: 0.45, rough: 0.28 });

  // 바닥 원형 계단 받침 (4x4m 랜드마크)
  const baseStep = new THREE.Mesh(new THREE.CylinderGeometry(1.88, 1.96, 0.22, 24), stepMat);
  baseStep.position.y = 0.11;
  baseStep.receiveShadow = true;
  baseStep.castShadow = true;
  const baseRim = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.06, 8, 28), goldMat);
  baseRim.rotation.x = Math.PI / 2;
  baseRim.position.y = 0.22;
  group.add(baseStep, baseRim);

  // 회전 본체 피벗
  const carouselPivot = new THREE.Group();
  carouselPivot.position.y = 0.22;

  const deck = new THREE.Mesh(new THREE.CylinderGeometry(1.78, 1.82, 0.08, 24), floorMat);
  deck.position.y = 0.04;
  deck.receiveShadow = true;
  carouselPivot.add(deck);

  // 중앙 화려한 기둥
  const centerCol = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 2.38, 12), columnMat);
  centerCol.position.y = 1.22;
  centerCol.castShadow = true;
  const colRingBot = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.055, 8, 18), goldMat);
  colRingBot.rotation.x = Math.PI / 2;
  colRingBot.position.y = 0.25;
  const colRingMid = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.05, 8, 18), goldMat);
  colRingMid.rotation.x = Math.PI / 2;
  colRingMid.position.y = 1.25;
  carouselPivot.add(centerCol, colRingBot, colRingMid);

  // 줄무늬 서커스 캐노피 지붕
  const canopyBaseY = 2.42;
  const roofCone = new THREE.Mesh(new THREE.ConeGeometry(1.94, 0.92, 16), roofPinkMat);
  roofCone.position.y = canopyBaseY + 0.46;
  roofCone.castShadow = true;
  carouselPivot.add(roofCone);

  const eaveBand = new THREE.Mesh(new THREE.CylinderGeometry(1.92, 1.94, 0.22, 20), roofWhiteMat);
  eaveBand.position.y = canopyBaseY - 0.06;
  eaveBand.castShadow = true;
  carouselPivot.add(eaveBand);

  // 지붕 장식 깃발/별 장식 & 8개 반짝 전구
  const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), bulbMat);
  finial.position.y = canopyBaseY + 1.04;
  carouselPivot.add(finial);

  const bulbGeo = new THREE.SphereGeometry(0.075, 8, 6);
  const bulbs = [];
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const b = new THREE.Mesh(bulbGeo, bulbMat);
    b.position.set(Math.sin(ang) * 1.93, canopyBaseY - 0.06, Math.cos(ang) * 1.93);
    carouselPivot.add(b);
    bulbs.push(b);

    // 처마 포인트 세모 장식
    const scallop = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.14, 0.08),
      i % 2 === 0 ? roofPinkMat : goldMat
    );
    scallop.position.set(Math.sin(ang) * 1.90, canopyBaseY - 0.20, Math.cos(ang) * 1.90);
    scallop.rotation.y = ang;
    carouselPivot.add(scallop);
  }

  // 4개 기둥 + 승강하는 파스텔 목마 4마리 + 탑승 앵커
  const horseSpecs = [
    { x: 0, z: 1.22, yaw: Math.PI / 2, body: 0xFB7185, mane: 0xFEF08A, saddle: 0x2563EB },
    { x: 1.22, z: 0, yaw: Math.PI, body: 0x38BDF8, mane: 0xFFFFFF, saddle: 0xEF4444 },
    { x: 0, z: -1.22, yaw: -Math.PI / 2, body: 0x4ADE80, mane: 0xFEF08A, saddle: 0x9333EA },
    { x: -1.22, z: 0, yaw: 0, body: 0xFACC15, mane: 0xFB7185, saddle: 0x10B981 }
  ];

  const poleGeo = new THREE.CylinderGeometry(0.042, 0.042, 2.34, 8);
  const horseGroups = [];
  const seatAnchors = [];

  horseSpecs.forEach((sp, idx) => {
    const pole = new THREE.Mesh(poleGeo, poleMat);
    pole.position.set(sp.x, 1.2, sp.z);
    pole.castShadow = true;
    carouselPivot.add(pole);

    const hGrp = new THREE.Group();
    hGrp.position.set(sp.x, 0.72, sp.z);
    hGrp.rotation.y = sp.yaw;

    const hBodyMat = toonMat(sp.body);
    const hManeMat = toonMat(sp.mane);
    const hSaddleMat = toonMat(sp.saddle);

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.68), hBodyMat);
    torso.castShadow = true;
    const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.08, 0.30), hSaddleMat);
    saddle.position.set(0, 0.14, -0.02);
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.32, 0.18), hBodyMat);
    neck.position.set(0, 0.24, 0.28);
    neck.rotation.x = 0.26;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.18, 0.28), hBodyMat);
    head.position.set(0, 0.40, 0.38);
    head.castShadow = true;
    const mane = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.30, 0.10), hManeMat);
    mane.position.set(0, 0.28, 0.18);
    mane.rotation.x = 0.26;
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.26, 0.12), hManeMat);
    tail.position.set(0, -0.04, -0.38);
    tail.rotation.x = 0.35;

    // 4개 말 다리 (앞다리 살짝 들고 뛰는 포즈)
    const legGeo = new THREE.BoxGeometry(0.08, 0.28, 0.08);
    for (const sx of [-0.1, 0.1]) {
      const fLeg = new THREE.Mesh(legGeo, hBodyMat);
      fLeg.position.set(sx, -0.22, 0.22);
      fLeg.rotation.x = -0.38;
      const bLeg = new THREE.Mesh(legGeo, hBodyMat);
      bLeg.position.set(sx, -0.24, -0.22);
      bLeg.rotation.x = 0.24;
      hGrp.add(fLeg, bLeg);
    }

    hGrp.add(torso, saddle, neck, head, mane, tail);

    const anchor = new THREE.Object3D();
    anchor.position.set(0, 0.20, -0.02);
    hGrp.add(anchor);

    carouselPivot.add(hGrp);
    horseGroups.push({ group: hGrp, phase: idx * (Math.PI * 0.5) });
    seatAnchors.push(anchor);
  });

  group.add(carouselPivot);

  const animParts = {
    carouselPivot,
    horseGroups,
    seatAnchors,
    spinAngle: 0,
    spinSpeed: 0.28
  };

  const update = (t, dt, activeCount) => {
    const targetSpeed = activeCount > 0 ? 0.92 : 0.28;
    animParts.spinSpeed += (targetSpeed - animParts.spinSpeed) * Math.min(1, dt * 3.0);
    animParts.spinAngle = (animParts.spinAngle + animParts.spinSpeed * dt) % (Math.PI * 2);
    carouselPivot.rotation.y = animParts.spinAngle;

    const bobAmp = activeCount > 0 ? 0.22 : 0.07;
    const bobFreq = activeCount > 0 ? 2.9 : 1.5;
    for (let i = 0; i < horseGroups.length; i++) {
      const hg = horseGroups[i];
      hg.group.position.y = 0.72 + Math.sin(t * bobFreq + hg.phase) * bobAmp;
    }
    bulbMat.emissiveIntensity = 0.65 + Math.sin(t * 4.5) * 0.28;
  };

  return { group, animParts, update };
}
