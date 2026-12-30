/* =========================================================
   js/world/pets/pokemon-3d-gen-electric-water.js · 전기·물 계열 3D 포켓몬 5종 빌더
   - #25 피카츄, #26 라이츄, #656 개구마르, #657 개굴반장, #658 개굴닌자
   ========================================================= */
import * as THREE from '../../../vendor/three.module.js';
import {
  celMat,
  addPart,
  addMirror,
  addExpressiveEyes,
  addWavyMouth,
  addSmileArc,
  createTaperedTubeGeometry,
  createLightningBoltGeometry,
  createChibiTorsoGeometry,
  makeBaseRig,
  recordBasePose,
  registerAnimLimbs
} from './pokemon-3d-core.js?v=20261230a';

// #25 피카츄
export function buildPikachu() {
  const { group, body, animParts } = makeBaseRig('Poke3D_25_Pikachu');
  const yellow = celMat(0xFACC15);
  const dark = celMat(0x1A1829);
  const red = celMat(0xEF4444);
  const brown = celMat(0x92400E);
  const pink = celMat(0xFB7185);

  // 통통한 다리 + 길쭉한 발 + 발가락 구분
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.16, 0.14, 0.02);
    addPart(leg, new THREE.SphereGeometry(0.115, 12, 10), yellow, {
      pos: [0, 0.02, -0.02], scale: [0.95, 1.05, 1.05]
    });
    addPart(leg, new THREE.SphereGeometry(0.10, 12, 10), yellow, {
      pos: [0, -0.08, 0.08], scale: [0.85, 0.58, 1.55]
    });
    body.add(leg);
    legs.push(leg);
  }

  // 서양배형 통통 몸통 (LatheGeometry) + 부드러운 등 갈색 줄무늬 2개
  addPart(body, createChibiTorsoGeometry(0.24, 0.33, 0.22, 0.48), yellow, {
    pos: [0, 0.12, 0], scale: [1.02, 1.0, 0.94]
  });
  addPart(body, new THREE.TorusGeometry(0.26, 0.036, 8, 18, Math.PI * 0.62), brown, {
    pos: [0, 0.42, -0.07], rot: [Math.PI / 2, 0, Math.PI * 1.19], outline: false
  });
  addPart(body, new THREE.TorusGeometry(0.29, 0.038, 8, 18, Math.PI * 0.68), brown, {
    pos: [0, 0.28, -0.06], rot: [Math.PI / 2, 0, Math.PI * 1.16], outline: false
  });

  // 귀여운 팔 (앞으로 뻗은 포즈)
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(s * 0.27, 0.47, 0.08);
    arm.rotation.set(0.35, 0, -s * 0.38);
    addPart(arm, new THREE.CapsuleGeometry(0.068, 0.13, 6, 10), yellow, {
      pos: [s * 0.04, -0.06, 0.05]
    });
    body.add(arm);
    arms.push(arm);
  }

  // 볼이 통통한 치비 머리
  addPart(body, new THREE.SphereGeometry(0.30, 20, 16), yellow, {
    pos: [0, 0.77, 0.03], scale: [1.06, 0.93, 0.97]
  });
  addPart(body, new THREE.SphereGeometry(0.24, 16, 12), yellow, {
    pos: [0, 0.69, 0.06], scale: [1.22, 0.72, 0.95], outline: false
  });

  // 뾰족한 귀 (이중 분할 + 검은 귀 끝)
  const ears = [];
  for (const s of [-1, 1]) {
    const earPivot = new THREE.Group();
    earPivot.position.set(s * 0.19, 0.97, -0.01);
    earPivot.rotation.set(-0.08, 0, -s * 0.44);
    addPart(earPivot, new THREE.CylinderGeometry(0.055, 0.082, 0.22, 12), yellow, {
      pos: [0, 0.11, 0]
    });
    addPart(earPivot, new THREE.ConeGeometry(0.058, 0.17, 12), dark, {
      pos: [0, 0.29, 0]
    });
    body.add(earPivot);
    ears.push(earPivot);
  }

  // 초롱초롱 눈 + 빨간 전기 볼 + 코 + W자 미소(:3) + 작은 혀
  addExpressiveEyes(body, { x: 0.125, y: 0.80, z: 0.295, radius: 0.054 });
  addMirror(body, () => new THREE.SphereGeometry(0.072, 12, 10), red, {
    pos: [0.205, 0.715, 0.255], scale: [1.05, 0.92, 0.52], outline: false, castShadow: false
  });
  addPart(body, new THREE.SphereGeometry(0.022, 10, 8), dark, {
    pos: [0, 0.765, 0.325], scale: [1.15, 0.75, 0.7], outline: false, castShadow: false
  });
  addWavyMouth(body, 0.715, 0.312, dark, 0.028);
  addPart(body, new THREE.SphereGeometry(0.025, 8, 6), pink, {
    pos: [0, 0.688, 0.305], scale: [1.0, 0.85, 0.5], outline: false, castShadow: false
  });

  // 선명한 입체 번개 꼬리 (갈색 뿌리 + 베벨 처리된 번개 ExtrudeGeometry)
  const tail = new THREE.Group();
  tail.position.set(0, 0.24, -0.26);
  const boltGroup = new THREE.Group();
  boltGroup.rotation.set(0.18, Math.PI / 2, 0);
  addPart(boltGroup, new THREE.BoxGeometry(0.10, 0.13, 0.06), brown, {
    pos: [0.02, 0.04, 0], rot: [0, 0, -0.5]
  });
  addPart(boltGroup, createLightningBoltGeometry(0.048), yellow, {
    pos: [0, 0.02, 0]
  });
  tail.add(boltGroup);
  body.add(tail);
  recordBasePose(tail);
  animParts.tail = tail;

  registerAnimLimbs(animParts, {
    armL: arms[0], armR: arms[1],
    legL: legs[0], legR: legs[1],
    earL: ears[0], earR: ears[1]
  });

  return { group, animParts, animStyle: 'normal', baseHeight: 1.28 };
}

// #26 라이츄
export function buildRaichu() {
  const { group, body, animParts } = makeBaseRig('Poke3D_26_Raichu');
  const orange = celMat(0xF59E0B);
  const belly = celMat(0xFFFBEB);
  const brown = celMat(0x78350F);
  const cheekYellow = celMat(0xFDE047);
  const dark = celMat(0x1A1829);

  // 통통한 갈색 발
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.19, 0.16, 0.03);
    addPart(leg, new THREE.SphereGeometry(0.13, 12, 10), orange, { pos: [0, 0.04, -0.02] });
    addPart(leg, new THREE.SphereGeometry(0.125, 12, 10), brown, {
      pos: [0, -0.09, 0.09], scale: [0.92, 0.56, 1.65]
    });
    body.add(leg);
    legs.push(leg);
  }

  // 포동포동 몸통 + 크림 배 + 등 갈색 줄무늬
  addPart(body, createChibiTorsoGeometry(0.30, 0.40, 0.24, 0.58), orange, {
    pos: [0, 0.14, 0], scale: [1.02, 1.0, 0.94]
  });
  addPart(body, new THREE.SphereGeometry(0.28, 14, 12), belly, {
    pos: [0, 0.42, 0.18], scale: [0.94, 1.02, 0.64], outline: false
  });
  addPart(body, new THREE.TorusGeometry(0.31, 0.04, 8, 18, Math.PI * 0.6), brown, {
    pos: [0, 0.42, -0.10], rot: [Math.PI / 2, 0, Math.PI * 1.2], outline: false
  });

  // 갈색 앞발
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(s * 0.33, 0.57, 0.10);
    arm.rotation.set(0.4, 0, -s * 0.35);
    addPart(arm, new THREE.CapsuleGeometry(0.075, 0.16, 6, 10), brown, {
      pos: [s * 0.04, -0.06, 0.06]
    });
    body.add(arm);
    arms.push(arm);
  }

  // 머리
  addPart(body, new THREE.SphereGeometry(0.32, 20, 16), orange, {
    pos: [0, 0.92, 0.04], scale: [1.08, 0.93, 0.97]
  });

  // 말린 갈색 귀 + 노란 안쪽
  const ears = [];
  for (const s of [-1, 1]) {
    const ear = new THREE.Group();
    ear.position.set(s * 0.25, 1.12, 0);
    ear.rotation.set(0, 0, -s * 0.55);
    addPart(ear, new THREE.ConeGeometry(0.11, 0.32, 12), brown, { pos: [0, 0.14, 0] });
    addPart(ear, new THREE.TorusGeometry(0.08, 0.036, 8, 16, Math.PI * 1.45), brown, {
      pos: [s * 0.08, 0.25, 0], rot: [0, 0, s * 0.4]
    });
    addPart(ear, new THREE.SphereGeometry(0.055, 8, 6), cheekYellow, {
      pos: [s * 0.04, 0.19, 0.045], outline: false
    });
    body.add(ear);
    ears.push(ear);
  }

  // 얼굴
  addExpressiveEyes(body, { x: 0.13, y: 0.96, z: 0.325, radius: 0.054 });
  addMirror(body, () => new THREE.SphereGeometry(0.078, 12, 10), cheekYellow, {
    pos: [0.22, 0.87, 0.265], scale: [1.02, 0.9, 0.52], outline: false, castShadow: false
  });
  addPart(body, new THREE.SphereGeometry(0.026, 8, 6), dark, {
    pos: [0, 0.915, 0.348], scale: [1.15, 0.75, 0.7], outline: false, castShadow: false
  });
  addWavyMouth(body, 0.865, 0.335, dark, 0.032);

  // 부드러운 곡선 채찍 꼬리 + 입체 번개 날개 끝
  const tail = new THREE.Group();
  tail.position.set(0, 0.26, -0.30);
  const whipGeo = createTaperedTubeGeometry([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.08, 0.14, -0.26),
    new THREE.Vector3(-0.06, 0.42, -0.44),
    new THREE.Vector3(0.0, 0.68, -0.34)
  ], 18, 0.044, 0.026, 8);
  addPart(tail, whipGeo, brown);

  const tipShape = new THREE.Shape();
  tipShape.moveTo(0, 0);
  tipShape.lineTo(0.14, 0.12);
  tipShape.lineTo(0.04, 0.28);
  tipShape.lineTo(-0.12, 0.14);
  tipShape.closePath();
  const tipGeo = new THREE.ExtrudeGeometry(tipShape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2
  });
  tipGeo.translate(0, 0, -0.018);
  addPart(tail, tipGeo, cheekYellow, {
    pos: [0, 0.66, -0.34], rot: [0.1, Math.PI / 2, -0.2]
  });

  body.add(tail);
  recordBasePose(tail);
  animParts.tail = tail;

  registerAnimLimbs(animParts, {
    armL: arms[0], armR: arms[1],
    legL: legs[0], legR: legs[1],
    earL: ears[0], earR: ears[1]
  });

  return { group, animParts, animStyle: 'normal', baseHeight: 1.46 };
}

// #656 개구마르
export function buildFroakie() {
  const { group, body, animParts } = makeBaseRig('Poke3D_656_Froakie');
  const sky = celMat(0x38BDF8);
  const deepBlue = celMat(0x0284C7);
  const foam = celMat(0xF8FAFC);
  const eyeYellow = celMat(0xFDE047);
  const dark = celMat(0x1A1829);

  // 웅크린 개구리 뒷다리 & 물갈퀴 발
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.22, 0.14, 0.0);
    addPart(leg, new THREE.SphereGeometry(0.135, 12, 10), sky, {
      pos: [0, 0.02, -0.02], scale: [0.85, 0.88, 1.25]
    });
    addPart(leg, new THREE.SphereGeometry(0.10, 12, 10), deepBlue, {
      pos: [0, -0.08, 0.12], scale: [1.15, 0.48, 1.42]
    });
    body.add(leg);
    legs.push(leg);
  }

  // 몸통 & 앞발
  addPart(body, new THREE.SphereGeometry(0.27, 18, 14), sky, {
    pos: [0, 0.32, 0], scale: [1.05, 0.92, 1.0]
  });
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(s * 0.16, 0.22, 0.19);
    addPart(arm, new THREE.CapsuleGeometry(0.045, 0.14, 6, 8), sky, {
      pos: [0, -0.08, 0.02], rot: [0.22, 0, -s * 0.12]
    });
    addPart(arm, new THREE.SphereGeometry(0.058, 8, 6), deepBlue, {
      pos: [0, -0.17, 0.06], scale: [1.1, 0.55, 1.3]
    });
    body.add(arm);
    arms.push(arm);
  }

  // 풍성하고 입체적인 케로무스(거품 목도리 + 등 뭉게구름)
  const foamCoords = [
    [0, 0.47, 0.22, 0.135],
    [-0.16, 0.47, 0.16, 0.125],
    [0.16, 0.47, 0.16, 0.125],
    [-0.24, 0.45, -0.02, 0.135],
    [0.24, 0.45, -0.02, 0.135],
    [-0.16, 0.47, -0.21, 0.145],
    [0.16, 0.47, -0.21, 0.145],
    [0, 0.46, -0.27, 0.16],
    [0, 0.32, -0.27, 0.14],
    [-0.10, 0.56, -0.23, 0.11],
    [0.10, 0.56, -0.23, 0.11]
  ];
  for (const [fx, fy, fz, fr] of foamCoords) {
    addPart(body, new THREE.SphereGeometry(fr, 12, 10), foam, {
      pos: [fx, fy, fz], outline: 1.05
    });
  }

  // 머리 + 흰 코줄 + 큰 노란 눈 + 미소 호 입
  addPart(body, new THREE.SphereGeometry(0.28, 20, 16), sky, {
    pos: [0, 0.68, 0.05], scale: [1.12, 0.88, 0.98]
  });
  addPart(body, new THREE.CapsuleGeometry(0.032, 0.11, 6, 8), foam, {
    pos: [0, 0.78, 0.305], outline: false
  });
  addMirror(body, () => new THREE.SphereGeometry(0.138, 14, 12), eyeYellow, {
    pos: [0.165, 0.91, 0.13], scale: [0.95, 1.06, 0.95]
  });
  addExpressiveEyes(body, {
    x: 0.165, y: 0.91, z: 0.245, radius: 0.068,
    scleraColor: 0xFFFFFF, irisColor: 0xF59E0B, pupilColor: 0x1A1829
  });
  addSmileArc(body, 0.61, 0.315, dark, 0.075, 0.013);

  registerAnimLimbs(animParts, {
    armL: arms[0], armR: arms[1],
    legL: legs[0], legR: legs[1]
  });

  return { group, animParts, animStyle: 'normal', baseHeight: 1.12 };
}

// #657 개굴반장
export function buildFrogadier() {
  const { group, body, animParts } = makeBaseRig('Poke3D_657_Frogadier');
  const blue = celMat(0x2563EB);
  const lightBlue = celMat(0x60A5FA);
  const navy = celMat(0x1E3A8A);
  const foam = celMat(0xF8FAFC);
  const eyeYellow = celMat(0xFDE047);

  // 다리 & 허벅지
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.17, 0.34, 0);
    addPart(leg, new THREE.SphereGeometry(0.12, 12, 10), navy, {
      pos: [s * 0.02, 0.02, 0.02], scale: [0.95, 1.12, 1.15]
    });
    addPart(leg, new THREE.CapsuleGeometry(0.062, 0.22, 6, 8), blue, {
      pos: [0, -0.16, 0]
    });
    addPart(leg, new THREE.SphereGeometry(0.095, 10, 8), lightBlue, {
      pos: [0, -0.28, 0.09], scale: [1.0, 0.52, 1.45]
    });
    body.add(leg);
    legs.push(leg);
  }

  // 날렵한 몸통
  addPart(body, createChibiTorsoGeometry(0.18, 0.23, 0.16, 0.44), blue, {
    pos: [0, 0.34, 0]
  });
  addPart(body, new THREE.SphereGeometry(0.17, 12, 10), lightBlue, {
    pos: [0, 0.55, 0.12], scale: [0.95, 1.15, 0.62], outline: false
  });

  // 팔
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(s * 0.22, 0.68, 0.04);
    arm.rotation.set(0.35, 0, -s * 0.45);
    addPart(arm, new THREE.CapsuleGeometry(0.052, 0.22, 6, 8), blue, {
      pos: [s * 0.06, -0.10, 0.04]
    });
    addPart(arm, new THREE.SphereGeometry(0.065, 8, 6), lightBlue, {
      pos: [s * 0.09, -0.22, 0.07]
    });
    body.add(arm);
    arms.push(arm);
  }

  // 풍성한 하얀 거품 머플러
  const scarf = [
    [0, 0.78, 0.20, 0.13], [-0.16, 0.79, 0.15, 0.13], [0.16, 0.79, 0.15, 0.13],
    [-0.24, 0.79, 0, 0.13], [0.24, 0.79, 0, 0.13],
    [-0.15, 0.80, -0.18, 0.14], [0.15, 0.80, -0.18, 0.14], [0, 0.80, -0.22, 0.15]
  ];
  for (const [fx, fy, fz, fr] of scarf) {
    addPart(body, new THREE.SphereGeometry(fr, 10, 8), foam, { pos: [fx, fy, fz] });
  }

  // 머리 + 3갈래 볏 + 날카로운 눈
  addPart(body, new THREE.SphereGeometry(0.24, 18, 14), blue, {
    pos: [0, 1.01, 0.04], scale: [1.05, 0.92, 1.02]
  });
  addPart(body, new THREE.ConeGeometry(0.085, 0.30, 10), navy, {
    pos: [0, 1.24, -0.08], rot: [-0.55, 0, 0]
  });
  addMirror(body, () => new THREE.ConeGeometry(0.07, 0.26, 10), navy, {
    pos: [0.15, 1.18, -0.06], rot: [-0.45, 0, -0.5]
  });
  addMirror(body, () => new THREE.SphereGeometry(0.088, 10, 8), eyeYellow, {
    pos: [0.12, 1.05, 0.22], scale: [1.1, 0.82, 0.55], outline: false
  });
  addExpressiveEyes(body, {
    x: 0.12, y: 1.05, z: 0.255, radius: 0.046,
    browAngle: 0.22, browColor: 0x1E3A8A
  });

  registerAnimLimbs(animParts, {
    armL: arms[0], armR: arms[1],
    legL: legs[0], legR: legs[1]
  });

  return { group, animParts, animStyle: 'normal', baseHeight: 1.38 };
}

// #658 개굴닌자
export function buildGreninja() {
  const { group, body, animParts } = makeBaseRig('Poke3D_658_Greninja');
  const navy = celMat(0x1E3A8A);
  const cream = celMat(0xFEF3C7);
  const pink = celMat(0xF472B6);
  const white = celMat(0xFFFFFF);
  const shurikenMat = celMat(0x38BDF8, {
    emissive: 0x0EA5E9,
    emissiveIntensity: 0.85,
    transparent: true,
    opacity: 0.84,
    side: THREE.DoubleSide
  });

  // 닌자 다리 (허벅지 + 무릎 수리검 포인트)
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.18, 0.44, 0);
    addPart(leg, new THREE.SphereGeometry(0.115, 12, 10), navy, {
      pos: [s * 0.02, 0.02, 0.03], scale: [0.9, 1.22, 1.15]
    });
    addPart(leg, new THREE.SphereGeometry(0.056, 8, 6), cream, {
      pos: [s * 0.02, -0.04, 0.13], outline: false
    });
    addPart(leg, new THREE.CapsuleGeometry(0.06, 0.30, 6, 8), navy, {
      pos: [0, -0.20, 0]
    });
    addPart(leg, new THREE.SphereGeometry(0.095, 10, 8), navy, {
      pos: [s * 0.01, -0.38, 0.10], scale: [1.0, 0.5, 1.5]
    });
    body.add(leg);
    legs.push(leg);
  }

  // 날렵한 몸통 + 크림색 가슴
  addPart(body, createChibiTorsoGeometry(0.16, 0.22, 0.16, 0.50), navy, {
    pos: [0, 0.46, 0]
  });
  addPart(body, new THREE.SphereGeometry(0.16, 12, 10), cream, {
    pos: [0, 0.71, 0.12], scale: [0.95, 1.15, 0.6], outline: false
  });

  // 팔
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(s * 0.21, 0.86, 0.04);
    arm.rotation.set(0.35, 0, -s * 0.5);
    addPart(arm, new THREE.CapsuleGeometry(0.048, 0.26, 6, 8), navy, {
      pos: [s * 0.06, -0.12, 0.04]
    });
    addPart(arm, new THREE.SphereGeometry(0.062, 8, 6), cream, {
      pos: [s * 0.10, -0.26, 0.07]
    });
    body.add(arm);
    arms.push(arm);
  }

  // 분홍색 혀 머플러 (목 둘레 + 부드러운 곡선 TubeGeometry 휘날리는 자락)
  addPart(body, new THREE.TorusGeometry(0.21, 0.072, 12, 20), pink, {
    pos: [0, 0.96, 0.02], rot: [Math.PI / 2, 0, 0]
  });
  const tail = new THREE.Group();
  tail.position.set(0.08, 0.96, -0.18);
  const scarfGeo = createTaperedTubeGeometry([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.06, -0.06, -0.24),
    new THREE.Vector3(-0.04, -0.16, -0.52),
    new THREE.Vector3(0.05, -0.22, -0.76)
  ], 16, 0.075, 0.038, 10);
  addPart(tail, scarfGeo, pink, { scale: [1.35, 0.65, 1.0] });
  body.add(tail);
  recordBasePose(tail);
  animParts.tail = tail;

  // 머리 + 뾰족한 양쪽 귀 지느러미 + 중앙 볏
  addPart(body, new THREE.SphereGeometry(0.23, 18, 14), navy, {
    pos: [0, 1.16, 0.04], scale: [1.05, 0.92, 1.05]
  });
  addPart(body, new THREE.ConeGeometry(0.075, 0.34, 10), navy, {
    pos: [0, 1.38, -0.08], rot: [-0.65, 0, 0]
  });
  addMirror(body, () => new THREE.ConeGeometry(0.095, 0.40, 10), navy, {
    pos: [0.24, 1.24, -0.02], rot: [-0.25, 0, -1.05], scale: [0.65, 1.0, 1.1]
  });
  addMirror(body, () => new THREE.ConeGeometry(0.055, 0.25, 8), cream, {
    pos: [0.22, 1.22, 0.04], rot: [-0.2, 0, -1.0], outline: false
  });

  // 날카로운 닌자 눈
  addMirror(body, () => new THREE.BoxGeometry(0.115, 0.065, 0.04), white, {
    pos: [0.11, 1.19, 0.24], rot: [0, 0, -0.22], outline: false
  });
  addExpressiveEyes(body, {
    x: 0.11, y: 1.19, z: 0.265, radius: 0.038,
    irisColor: 0xDC2626, browAngle: 0.26, browColor: 0x1E3A8A
  });

  // 등 뒤 반투명 하늘색 회전 물수리검 (다중 날 + 빛나는 중심 코어)
  const shuriken = new THREE.Group();
  shuriken.position.set(0, 0.84, -0.34);
  shuriken.userData.propType = 'shuriken';
  addPart(shuriken, new THREE.TorusGeometry(0.18, 0.036, 10, 20), shurikenMat, {
    outline: false, castShadow: false
  });
  addPart(shuriken, new THREE.SphereGeometry(0.07, 10, 8), shurikenMat, {
    outline: false, castShadow: false
  });
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    addPart(shuriken, new THREE.ConeGeometry(0.098, 0.34, 4), shurikenMat, {
      pos: [Math.cos(a) * 0.29, Math.sin(a) * 0.29, 0],
      rot: [0, 0, a - Math.PI / 2],
      scale: [0.85, 1.0, 0.26],
      outline: false,
      castShadow: false
    });
  }
  body.add(shuriken);
  recordBasePose(shuriken);
  animParts.prop = shuriken;

  registerAnimLimbs(animParts, {
    armL: arms[0], armR: arms[1],
    legL: legs[0], legR: legs[1]
  });

  return { group, animParts, animStyle: 'normal', baseHeight: 1.56 };
}

export const ELECTRIC_WATER_BUILDERS = {
  25: buildPikachu,
  26: buildRaichu,
  656: buildFroakie,
  657: buildFrogadier,
  658: buildGreninja
};
