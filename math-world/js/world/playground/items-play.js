/* =========================================================
 * js/world/playground/items-play.js · 놀이터 놀이·휴식 기구 4종 3D 빌더
 * - 벤치(buildBenchMesh) · 시소(buildSeesawMesh) · 회전 뺑뺑이(buildSpinnerMesh) · 스프링 목마(buildSpringHorseMesh)
 * - setPreviewMode 호환을 위해 각 메시 및 userData/animParts 핸들을 그대로 보존
 * ========================================================= */
import * as THREE from '../../../vendor/three.module.js';
import { toonMat } from '../three-utils.js?v=20261207l';

export function buildBenchMesh() {
  const group = new THREE.Group();
  group.name = 'PG_Bench';

  const woodMat = toonMat(0xD97706);
  const woodLight = toonMat(0xF59E0B);
  const ironMat = toonMat(0x334155, { metal: 0.4, rough: 0.42 });

  // 좌판 나무 판자 2개
  const plankGeo = new THREE.BoxGeometry(1.74, 0.08, 0.26);
  const seat1 = new THREE.Mesh(plankGeo, woodLight);
  seat1.position.set(0, 0.44, 0.14);
  seat1.castShadow = true;
  seat1.receiveShadow = true;
  const seat2 = new THREE.Mesh(plankGeo, woodMat);
  seat2.position.set(0, 0.44, -0.14);
  seat2.castShadow = true;
  seat2.receiveShadow = true;

  // 등받이 나무 판자 2개 (-Z 쪽)
  const back1 = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.18, 0.07), woodLight);
  back1.position.set(0, 0.84, -0.34);
  back1.rotation.x = -0.16;
  back1.castShadow = true;
  const back2 = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.16, 0.07), woodMat);
  back2.position.set(0, 0.63, -0.30);
  back2.rotation.x = -0.16;
  back2.castShadow = true;

  group.add(seat1, seat2, back1, back2);

  // 양쪽 철제 다리 & 팔걸이
  const legGeo = new THREE.BoxGeometry(0.1, 0.44, 0.62);
  const backPostGeo = new THREE.BoxGeometry(0.09, 0.56, 0.09);
  const armGeo = new THREE.BoxGeometry(0.1, 0.07, 0.58);

  for (const sx of [-0.74, 0.74]) {
    const leg = new THREE.Mesh(legGeo, ironMat);
    leg.position.set(sx, 0.22, 0);
    leg.castShadow = true;

    const backPost = new THREE.Mesh(backPostGeo, ironMat);
    backPost.position.set(sx, 0.7, -0.31);
    backPost.rotation.x = -0.16;

    const arm = new THREE.Mesh(armGeo, ironMat);
    arm.position.set(sx, 0.64, -0.02);

    group.add(leg, backPost, arm);
  }

  return { group, animParts: {}, update: () => {} };
}

export function buildSeesawMesh() {
  const group = new THREE.Group();
  group.name = 'PG_Seesaw';

  const baseMat = toonMat(0x334155, { metal: 0.3, rough: 0.48 });
  const fulcrumMat = toonMat(0x2563EB);
  const plankMat = toonMat(0xF97316);
  const stripeMat = toonMat(0xFDE047);
  const seatLMat = toonMat(0xEF4444);
  const seatRMat = toonMat(0x38BDF8);
  const handleMat = toonMat(0xF8FAFC, { metal: 0.35, rough: 0.35 });
  const bumperMat = toonMat(0x1E293B);

  // 바닥 지지대 + 중앙 삼각 받침대
  const basePlate = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.1, 0.72), baseMat);
  basePlate.position.y = 0.05;
  basePlate.receiveShadow = true;
  group.add(basePlate);

  const standL = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.62, 4), fulcrumMat);
  standL.position.set(0, 0.34, -0.22);
  standL.rotation.y = Math.PI / 4;
  standL.scale.set(1.0, 1.0, 0.35);
  standL.castShadow = true;
  const standR = standL.clone();
  standR.position.z = 0.22;
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.62, 10), handleMat);
  axle.rotation.x = Math.PI / 2;
  axle.position.y = 0.56;
  group.add(standL, standR, axle);

  // 양쪽 바닥 고무 완충 타이어
  const padGeo = new THREE.CylinderGeometry(0.18, 0.22, 0.14, 12);
  for (const sx of [-1.05, 1.05]) {
    const pad = new THREE.Mesh(padGeo, bumperMat);
    pad.position.set(sx, 0.07, 0);
    pad.receiveShadow = true;
    group.add(pad);
  }

  // 시소 판자 피벗 (y = 0.56)
  const beamPivot = new THREE.Group();
  beamPivot.position.set(0, 0.56, 0);

  const plank = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.11, 0.42), plankMat);
  plank.castShadow = true;
  plank.receiveShadow = true;
  const centerStripe = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.44), stripeMat);
  beamPivot.add(plank, centerStripe);

  // 좌·우 좌석, 손잡이, 탑승 앵커
  const seatAnchors = [];
  const sideSpecs = [
    { sx: -1.02, hx: -0.68, mat: seatLMat },
    { sx: 1.02, hx: 0.68, mat: seatRMat }
  ];
  const handlePostGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.36, 8);
  const handleBarGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.38, 8);

  sideSpecs.forEach((sp) => {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.09, 0.46), sp.mat);
    seat.position.set(sp.sx, 0.09, 0);
    seat.castShadow = true;
    beamPivot.add(seat);

    const hPost = new THREE.Mesh(handlePostGeo, handleMat);
    hPost.position.set(sp.hx, 0.22, 0);
    hPost.castShadow = true;
    const hBar = new THREE.Mesh(handleBarGeo, stripeMat);
    hBar.rotation.x = Math.PI / 2;
    hBar.position.set(sp.hx, 0.39, 0);
    beamPivot.add(hPost, hBar);

    const bumper = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 10), bumperMat);
    bumper.position.set(sp.sx, -0.09, 0);
    beamPivot.add(bumper);

    const anchor = new THREE.Object3D();
    anchor.position.set(sp.sx, 0.14, 0);
    beamPivot.add(anchor);
    seatAnchors.push(anchor);
  });

  group.add(beamPivot);

  const animParts = { beamPivot, seatAnchors, tiltAngle: 0 };
  const update = (t, dt, activeCount, seatStates) => {
    const leftOn = Array.isArray(seatStates) && !!seatStates[0];
    const rightOn = Array.isArray(seatStates) && !!seatStates[1];
    let target = Math.sin(t * 1.15) * 0.04;
    if (leftOn && rightOn) {
      target = Math.sin(t * 2.85) * 0.27;
    } else if (leftOn) {
      target = 0.17 + Math.sin(t * 3.8) * 0.095;
    } else if (rightOn) {
      target = -0.17 + Math.sin(t * 3.8) * 0.095;
    } else if (activeCount > 0) {
      target = Math.sin(t * 2.85) * 0.24;
    }
    animParts.tiltAngle += (target - animParts.tiltAngle) * Math.min(1, dt * 7.5);
    beamPivot.rotation.z = animParts.tiltAngle;
  };

  return { group, animParts, update };
}

export function buildSpinnerMesh() {
  const group = new THREE.Group();
  group.name = 'PG_Spinner';

  const baseMat = toonMat(0x334155, { metal: 0.35, rough: 0.45 });
  const deckMat = toonMat(0xEDE9FE);
  const rimMat = toonMat(0x8B5CF6);
  const poleMat = toonMat(0xF8FAFC, { metal: 0.35, rough: 0.32 });
  const wheelMat = toonMat(0xEF4444);
  const wedgeColors = [0x38BDF8, 0xFACC15, 0xF472B6, 0x4ADE80, 0xFB923C, 0xA855F7];
  const seatColors = [0xEF4444, 0x38BDF8, 0xFACC15];

  // 바닥 고정 축 받침
  const basePedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.16, 14), baseMat);
  basePedestal.position.y = 0.08;
  basePedestal.receiveShadow = true;
  group.add(basePedestal);

  // 회전 원판 그룹
  const spinPivot = new THREE.Group();
  spinPivot.position.y = 0.16;

  const deck = new THREE.Mesh(new THREE.CylinderGeometry(1.26, 1.3, 0.12, 24), deckMat);
  deck.position.y = 0.06;
  deck.castShadow = true;
  deck.receiveShadow = true;
  spinPivot.add(deck);

  const outerRim = new THREE.Mesh(new THREE.TorusGeometry(1.26, 0.075, 8, 28), rimMat);
  outerRim.rotation.x = Math.PI / 2;
  outerRim.position.y = 0.11;
  spinPivot.add(outerRim);

  // 6분할 무지개 포인트 타일
  const tileGeo = new THREE.BoxGeometry(0.32, 0.03, 0.86);
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const tile = new THREE.Mesh(tileGeo, toonMat(wedgeColors[i]));
    tile.position.set(Math.sin(ang) * 0.68, 0.125, Math.cos(ang) * 0.68);
    tile.rotation.y = ang;
    spinPivot.add(tile);
  }

  // 중앙 핸들 기둥 + 원형 핸들
  const centerPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.86, 10), poleMat);
  centerPost.position.y = 0.48;
  centerPost.castShadow = true;
  const wheelRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.052, 8, 20), wheelMat);
  wheelRing.rotation.x = Math.PI / 2;
  wheelRing.position.y = 0.90;
  wheelRing.castShadow = true;
  const spokeA = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.045, 0.06), poleMat);
  spokeA.position.y = 0.90;
  const spokeB = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.045, 0.62), poleMat);
  spokeB.position.y = 0.90;
  spinPivot.add(centerPost, wheelRing, spokeA, spokeB);

  // 3개 외곽 안전 손잡이 + 3개 쿠션 좌석 & 앵커
  const seatAnchors = [];
  const railPostGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.62, 8);
  const seatGeo = new THREE.CylinderGeometry(0.28, 0.3, 0.08, 14);
  const slotAngles = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];

  slotAngles.forEach((ang, idx) => {
    const sx = Math.sin(ang) * 0.84;
    const sz = Math.cos(ang) * 0.84;
    const seat = new THREE.Mesh(seatGeo, toonMat(seatColors[idx]));
    seat.position.set(sx, 0.15, sz);
    seat.castShadow = true;
    spinPivot.add(seat);

    const anchor = new THREE.Object3D();
    anchor.position.set(sx, 0.18, sz);
    spinPivot.add(anchor);
    seatAnchors.push(anchor);

    // 좌석 사이 안전 바 (60도 오프셋)
    const railAng = ang + Math.PI / 3;
    const rx = Math.sin(railAng) * 1.15;
    const rz = Math.cos(railAng) * 1.15;
    const post = new THREE.Mesh(railPostGeo, poleMat);
    post.position.set(rx, 0.42, rz);
    post.castShadow = true;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.055, 0.055), toonMat(seatColors[idx]));
    bar.position.set(rx, 0.72, rz);
    bar.rotation.y = railAng;
    spinPivot.add(post, bar);
  });

  group.add(spinPivot);

  const animParts = { spinPivot, seatAnchors, spinAngle: 0, spinSpeed: 0.2 };
  const update = (t, dt, activeCount) => {
    const targetSpeed = activeCount > 0 ? (1.65 + Math.min(2, activeCount - 1) * 0.25) : 0.22;
    animParts.spinSpeed += (targetSpeed - animParts.spinSpeed) * Math.min(1, dt * 3.2);
    animParts.spinAngle = (animParts.spinAngle + animParts.spinSpeed * dt) % (Math.PI * 2);
    spinPivot.rotation.y = animParts.spinAngle;
  };

  return { group, animParts, update };
}

export function buildSpringHorseMesh() {
  const group = new THREE.Group();
  group.name = 'PG_SpringHorse';

  const padMat = toonMat(0x10B981);
  const springMat = toonMat(0x94A3B8, { metal: 0.55, rough: 0.3 });
  const bodyMat = toonMat(0xFACC15);
  const earTipMat = toonMat(0x1E293B);
  const cheekMat = toonMat(0xEF4444);
  const saddleMat = toonMat(0xEF4444);
  const handleMat = toonMat(0x38BDF8);
  const eyeMat = toonMat(0x0F172A);

  // 바닥 안전 패드
  const basePad = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.08, 16), padMat);
  basePad.position.y = 0.04;
  basePad.receiveShadow = true;
  group.add(basePad);

  // 코일 스프링 3단
  const coilGeo = new THREE.TorusGeometry(0.14, 0.036, 8, 16);
  for (let i = 0; i < 3; i++) {
    const coil = new THREE.Mesh(coilGeo, springMat);
    coil.rotation.x = Math.PI / 2 + (i % 2 === 0 ? 0.08 : -0.08);
    coil.position.y = 0.13 + i * 0.085;
    group.add(coil);
  }

  // 흔들리는 피카츄 테마 목마 본체 피벗
  const rockPivot = new THREE.Group();
  rockPivot.position.set(0, 0.34, 0);

  // 몸통 & 안장
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.32, 0.68), bodyMat);
  body.position.set(0, 0.16, 0);
  body.castShadow = true;
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.08, 0.32), saddleMat);
  saddle.position.set(0, 0.31, -0.04);
  saddle.castShadow = true;
  rockPivot.add(body, saddle);

  // 발판 페그 (좌/우)
  const footBar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.56, 8), handleMat);
  footBar.rotation.z = Math.PI / 2;
  footBar.position.set(0, 0.06, 0.06);
  rockPivot.add(footBar);

  // 목 & 귀여운 머리 (+Z 앞쪽)
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.3), bodyMat);
  head.position.set(0, 0.44, 0.26);
  head.castShadow = true;
  rockPivot.add(head);

  // 눈 & 빨간 볼터치
  const eyeGeo = new THREE.SphereGeometry(0.032, 8, 6);
  const cheekGeo = new THREE.SphereGeometry(0.042, 8, 6);
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(eyeGeo, eyeMat);
    eye.position.set(sx * 0.09, 0.48, 0.41);
    const cheek = new THREE.Mesh(cheekGeo, cheekMat);
    cheek.position.set(sx * 0.13, 0.40, 0.39);
    rockPivot.add(eye, cheek);

    // 뾰족한 피카츄 귀 + 검정 끝부분
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.24, 6), bodyMat);
    ear.position.set(sx * 0.13, 0.67, 0.24);
    ear.rotation.z = -sx * 0.28;
    ear.castShadow = true;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.09, 6), earTipMat);
    tip.position.set(sx * 0.16, 0.76, 0.24);
    tip.rotation.z = -sx * 0.28;
    rockPivot.add(ear, tip);
  }

  // 앞 손잡이 바
  const gripBar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.48, 8), handleMat);
  gripBar.rotation.z = Math.PI / 2;
  gripBar.position.set(0, 0.45, 0.14);
  rockPivot.add(gripBar);

  // 번개 꼬리 (-Z 뒤쪽)
  const tailA = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.12), bodyMat);
  tailA.position.set(0, 0.30, -0.38);
  tailA.rotation.x = -0.45;
  const tailB = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 0.14), toonMat(0xF59E0B));
  tailB.position.set(0, 0.44, -0.46);
  tailB.rotation.x = 0.25;
  rockPivot.add(tailA, tailB);

  const seatAnchor = new THREE.Object3D();
  seatAnchor.position.set(0, 0.34, -0.04);
  rockPivot.add(seatAnchor);

  group.add(rockPivot);

  const animParts = { rockPivot, seatAnchor, rockAngle: 0, pulse: 0 };
  const update = (t, dt, activeCount) => {
    const targetPulse = activeCount > 0 ? 1 : 0;
    animParts.pulse += (targetPulse - animParts.pulse) * Math.min(1, dt * 6.0);
    const amp = 0.04 + animParts.pulse * 0.30;
    const freq = activeCount > 0 ? 5.2 : 1.9;
    const targetRot = Math.sin(t * freq) * amp;
    animParts.rockAngle += (targetRot - animParts.rockAngle) * Math.min(1, dt * 10);
    rockPivot.rotation.x = animParts.rockAngle;
    rockPivot.position.y = 0.34 + Math.abs(Math.sin(t * freq)) * 0.04 * animParts.pulse;
  };

  return { group, animParts, update };
}
