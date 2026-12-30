/* =========================================================
   js/world/pets/pokemon-3d-gen-fight-etc.js · 격투·염버니·메타몽 계열 3D 포켓몬 6종 빌더
   - #447 리오르, #448 루카리오, #813 염버니, #814 래비풋, #815 에이스번, #132 메타몽
   ========================================================= */
import * as THREE from '../../../vendor/three.module.js';
import {
  celMat,
  addPart,
  addMirror,
  addExpressiveEyes,
  addWavyMouth,
  createTaperedTubeGeometry,
  createChibiTorsoGeometry,
  makeBaseRig,
  recordBasePose,
  registerAnimLimbs
} from './pokemon-3d-core.js?v=20261230a';

// #447 리오르
export function buildRiolu() {
  const { group, body, animParts } = makeBaseRig('Poke3D_447_Riolu');
  const blue = celMat(0x2563EB);
  const dark = celMat(0x1E293B);
  const yellow = celMat(0xFACC15);

  // 검은 다리 + 파란 허벅지
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.14, 0.30, 0);
    addPart(leg, new THREE.SphereGeometry(0.11, 10, 8), blue, {
      pos: [s * 0.01, 0.02, 0], scale: [0.95, 1.15, 1.0]
    });
    addPart(leg, new THREE.CapsuleGeometry(0.062, 0.16, 6, 8), dark, { pos: [0, -0.14, 0] });
    addPart(leg, new THREE.SphereGeometry(0.095, 10, 8), dark, {
      pos: [0, -0.24, 0.08], scale: [0.95, 0.6, 1.35]
    });
    body.add(leg);
    legs.push(leg);
  }

  // 검은 몸통 + 파란 팔 + 노란 목 카라
  addPart(body, createChibiTorsoGeometry(0.16, 0.20, 0.15, 0.38), dark, { pos: [0, 0.29, 0] });
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(s * 0.20, 0.58, 0.04);
    arm.rotation.set(0.35, 0, -s * 0.45);
    addPart(arm, new THREE.CapsuleGeometry(0.052, 0.18, 6, 8), blue, {
      pos: [s * 0.04, -0.09, 0.04]
    });
    addPart(arm, new THREE.SphereGeometry(0.062, 8, 6), dark, {
      pos: [s * 0.06, -0.20, 0.06]
    });
    body.add(arm);
    arms.push(arm);
  }
  addPart(body, new THREE.TorusGeometry(0.17, 0.052, 10, 18), yellow, {
    pos: [0, 0.67, 0], rot: [Math.PI / 2, 0, 0]
  });

  // 파란 머리 + 주둥이 + 검은 마스크 + 붉은 눈
  addPart(body, new THREE.SphereGeometry(0.25, 18, 14), blue, {
    pos: [0, 0.89, 0.03], scale: [1.0, 0.96, 1.02]
  });
  addPart(body, new THREE.SphereGeometry(0.11, 10, 8), blue, {
    pos: [0, 0.84, 0.22], scale: [1.1, 0.8, 0.92]
  });
  addPart(body, new THREE.BoxGeometry(0.38, 0.13, 0.14), dark, {
    pos: [0, 0.92, 0.19], outline: false
  });
  addExpressiveEyes(body, {
    x: 0.105, y: 0.92, z: 0.265, radius: 0.048,
    irisColor: 0xEF4444, browAngle: 0.14, browColor: 0x0F172A
  });

  // 강아지 귀 + 뒤 오라 장식
  const ears = [];
  for (const s of [-1, 1]) {
    const ear = new THREE.Group();
    ear.position.set(s * 0.16, 1.04, 0.02);
    ear.rotation.set(0.1, 0, -s * 0.25);
    addPart(ear, new THREE.ConeGeometry(0.075, 0.22, 10), blue, { pos: [0, 0.08, 0] });
    body.add(ear);
    ears.push(ear);
  }
  addMirror(body, () => new THREE.SphereGeometry(0.065, 8, 6), dark, {
    pos: [0.14, 0.85, -0.18], scale: [0.8, 1.35, 0.9]
  });

  // 파란 꼬리
  const tail = new THREE.Group();
  tail.position.set(0, 0.30, -0.19);
  addPart(tail, new THREE.ConeGeometry(0.075, 0.28, 10), blue, {
    pos: [0, 0.06, -0.11], rot: [-1.0, 0, 0]
  });
  body.add(tail);
  recordBasePose(tail);
  animParts.tail = tail;

  registerAnimLimbs(animParts, {
    armL: arms[0], armR: arms[1],
    legL: legs[0], legR: legs[1],
    earL: ears[0], earR: ears[1]
  });

  return { group, animParts, animStyle: 'normal', baseHeight: 1.18 };
}

// #448 루카리오
export function buildLucario() {
  const { group, body, animParts } = makeBaseRig('Poke3D_448_Lucario');
  const blue = celMat(0x2563EB);
  const dark = celMat(0x1E293B);
  const cream = celMat(0xFEF3C7);
  const silver = celMat(0xE2E8F0);

  // 늘씬한 전사 다리 (검은 하퇴 + 파란 반바지형 허벅지)
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.16, 0.44, 0);
    addPart(leg, new THREE.SphereGeometry(0.145, 14, 12), blue, {
      pos: [s * 0.01, 0.02, 0], scale: [0.95, 1.25, 1.05]
    });
    addPart(leg, new THREE.CapsuleGeometry(0.062, 0.28, 6, 8), dark, { pos: [0, -0.22, 0] });
    addPart(leg, new THREE.SphereGeometry(0.095, 10, 8), dark, {
      pos: [0, -0.38, 0.09], scale: [0.95, 0.55, 1.45]
    });
    body.add(leg);
    legs.push(leg);
  }

  // 크림색 가슴 털 + 검은 몸통 코어 + 은빛 가슴 스파이크
  addPart(body, createChibiTorsoGeometry(0.18, 0.22, 0.16, 0.48), cream, {
    pos: [0, 0.54, 0]
  });
  addPart(body, new THREE.BoxGeometry(0.32, 0.14, 0.30), dark, {
    pos: [0, 0.98, 0]
  });
  addPart(body, new THREE.ConeGeometry(0.055, 0.19, 10), silver, {
    pos: [0, 0.80, 0.22], rot: [Math.PI / 2, 0, 0]
  });

  // 전사 팔 + 손등 스파이크
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(s * 0.22, 0.92, 0.04);
    arm.rotation.set(0.35, 0, -s * 0.42);
    addPart(arm, new THREE.CapsuleGeometry(0.052, 0.24, 6, 8), blue, {
      pos: [s * 0.05, -0.12, 0.04]
    });
    addPart(arm, new THREE.SphereGeometry(0.072, 8, 6), dark, {
      pos: [s * 0.08, -0.26, 0.07]
    });
    addPart(arm, new THREE.ConeGeometry(0.028, 0.09, 6), silver, {
      pos: [s * 0.10, -0.24, 0.13], rot: [Math.PI / 2, 0, 0], outline: false
    });
    body.add(arm);
    arms.push(arm);
  }

  // 머리 & 늑대 주둥이 + 검은 마스크 + 붉은 눈
  addPart(body, new THREE.SphereGeometry(0.22, 18, 14), blue, {
    pos: [0, 1.18, 0.04], scale: [0.96, 0.96, 1.06]
  });
  addPart(body, new THREE.ConeGeometry(0.11, 0.26, 10), blue, {
    pos: [0, 1.12, 0.24], rot: [Math.PI / 2, 0, 0]
  });
  addPart(body, new THREE.BoxGeometry(0.34, 0.12, 0.14), dark, {
    pos: [0, 1.21, 0.18], outline: false
  });
  addExpressiveEyes(body, {
    x: 0.095, y: 1.21, z: 0.255, radius: 0.042,
    irisColor: 0xEF4444, browAngle: 0.22, browColor: 0x0F172A
  });

  // 뾰족한 늑대 귀 + 뒤 파동 오라 4가닥
  const ears = [];
  for (const s of [-1, 1]) {
    const ear = new THREE.Group();
    ear.position.set(s * 0.13, 1.34, 0.02);
    ear.rotation.set(0.08, 0, -s * 0.18);
    addPart(ear, new THREE.ConeGeometry(0.075, 0.34, 10), blue, { pos: [0, 0.14, 0] });
    body.add(ear);
    ears.push(ear);
  }
  addMirror(body, () => new THREE.CapsuleGeometry(0.048, 0.24, 6, 8), dark, {
    pos: [0.16, 1.04, -0.18], rot: [0.55, 0, -0.22]
  });

  // 파란 꼬리
  const tail = new THREE.Group();
  tail.position.set(0, 0.48, -0.20);
  const tailGeo = createTaperedTubeGeometry([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.04, -0.18),
    new THREE.Vector3(0, 0.14, -0.34)
  ], 12, 0.085, 0.03, 8);
  addPart(tail, tailGeo, blue);
  body.add(tail);
  recordBasePose(tail);
  animParts.tail = tail;

  registerAnimLimbs(animParts, {
    armL: arms[0], armR: arms[1],
    legL: legs[0], legR: legs[1],
    earL: ears[0], earR: ears[1]
  });

  return { group, animParts, animStyle: 'normal', baseHeight: 1.58 };
}

// #813 염버니
export function buildScorbunny() {
  const { group, body, animParts } = makeBaseRig('Poke3D_813_Scorbunny');
  const white = celMat(0xF8FAFC);
  const orange = celMat(0xF97316);
  const yellow = celMat(0xFACC15);
  const dark = celMat(0x1A1829);

  // 긴 토끼 발 + 주황 발바닥 패드
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.13, 0.24, 0);
    addPart(leg, new THREE.CapsuleGeometry(0.055, 0.16, 6, 8), white, { pos: [0, -0.08, 0] });
    addPart(leg, new THREE.SphereGeometry(0.095, 10, 8), white, {
      pos: [s * 0.01, -0.18, 0.09], scale: [0.95, 0.55, 1.65]
    });
    addPart(leg, new THREE.BoxGeometry(0.11, 0.03, 0.16), orange, {
      pos: [s * 0.01, -0.215, 0.12], outline: false
    });
    body.add(leg);
    legs.push(leg);
  }

  // 몸통 & 주황 목 칼라
  addPart(body, createChibiTorsoGeometry(0.18, 0.24, 0.16, 0.42), white, {
    pos: [0, 0.23, 0], scale: [0.94, 1.0, 0.9]
  });
  addPart(body, new THREE.TorusGeometry(0.17, 0.055, 10, 18), orange, {
    pos: [0, 0.64, 0], rot: [Math.PI / 2, 0, 0]
  });

  // 팔
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(s * 0.19, 0.56, 0.04);
    arm.rotation.set(0.35, 0, -s * 0.5);
    addPart(arm, new THREE.CapsuleGeometry(0.045, 0.16, 6, 8), white, {
      pos: [s * 0.04, -0.08, 0.04]
    });
    body.add(arm);
    arms.push(arm);
  }

  // 머리 + 노란 반창고 무늬 + 활기찬 눈 + 귀여운 W 입
  addPart(body, new THREE.SphereGeometry(0.24, 18, 14), white, {
    pos: [0, 0.84, 0.03], scale: [1.02, 0.96, 0.96]
  });
  addPart(body, new THREE.BoxGeometry(0.16, 0.065, 0.05), yellow, {
    pos: [0, 0.845, 0.25], outline: false
  });
  addExpressiveEyes(body, {
    x: 0.105, y: 0.88, z: 0.245, radius: 0.048,
    scleraColor: 0xFFFFFF, irisColor: 0xDC2626
  });
  addWavyMouth(body, 0.77, 0.26, dark, 0.022);

  // 끝이 주황색인 긴 토끼 귀
  const ears = [];
  for (const s of [-1, 1]) {
    const ear = new THREE.Group();
    ear.position.set(s * 0.12, 1.04, 0);
    ear.rotation.set(-0.1, 0, -s * 0.22);
    addPart(ear, new THREE.CapsuleGeometry(0.058, 0.22, 6, 10), white, { pos: [0, 0.14, 0] });
    addPart(ear, new THREE.ConeGeometry(0.058, 0.16, 10), orange, { pos: [0, 0.34, 0] });
    body.add(ear);
    ears.push(ear);
  }

  // 몽실몽실 토끼 꼬리
  const tail = new THREE.Group();
  tail.position.set(0, 0.32, -0.22);
  addPart(tail, new THREE.SphereGeometry(0.095, 10, 8), white, { pos: [0, 0, -0.05] });
  body.add(tail);
  recordBasePose(tail);
  animParts.tail = tail;

  registerAnimLimbs(animParts, {
    armL: arms[0], armR: arms[1],
    legL: legs[0], legR: legs[1],
    earL: ears[0], earR: ears[1]
  });

  return { group, animParts, animStyle: 'normal', baseHeight: 1.32 };
}

// #814 래비풋
export function buildRaboot() {
  const { group, body, animParts } = makeBaseRig('Poke3D_814_Raboot');
  const charcoal = celMat(0x1F2937);
  const red = celMat(0xEF4444);
  const white = celMat(0xF8FAFC);
  const yellow = celMat(0xFACC15);

  // 하얀 다리 & 붉은 발 포인트
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.14, 0.36, 0);
    addPart(leg, new THREE.CapsuleGeometry(0.06, 0.24, 6, 8), white, { pos: [0, -0.14, 0] });
    addPart(leg, new THREE.SphereGeometry(0.095, 10, 8), white, {
      pos: [s * 0.01, -0.30, 0.09], scale: [0.95, 0.55, 1.55]
    });
    addPart(leg, new THREE.BoxGeometry(0.12, 0.04, 0.12), red, {
      pos: [s * 0.01, -0.33, 0.14], outline: false
    });
    body.add(leg);
    legs.push(leg);
  }

  // 검은 몸통 (후드 재킷 느낌)
  addPart(body, createChibiTorsoGeometry(0.19, 0.23, 0.17, 0.48), charcoal, { pos: [0, 0.36, 0] });
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(s * 0.21, 0.72, 0.04);
    arm.rotation.set(0.25, 0, -s * 0.35);
    addPart(arm, new THREE.CapsuleGeometry(0.052, 0.22, 6, 8), charcoal, {
      pos: [s * 0.04, -0.12, 0.03]
    });
    body.add(arm);
    arms.push(arm);
  }

  // 붉은 후드 칼라(스카프)
  addPart(body, new THREE.CylinderGeometry(0.24, 0.25, 0.22, 16), red, {
    pos: [0, 0.88, 0.02]
  });

  // 머리 + 삐쭉 솟은 붉은 귀 + 쿨한 노란 테두리 눈
  addPart(body, new THREE.SphereGeometry(0.22, 18, 14), charcoal, {
    pos: [0, 1.04, 0.03], scale: [1.0, 0.94, 0.96]
  });
  const ears = [];
  for (const s of [-1, 1]) {
    const ear = new THREE.Group();
    ear.position.set(s * 0.12, 1.20, -0.02);
    ear.rotation.set(-0.22, 0, -s * 0.36);
    addPart(ear, new THREE.ConeGeometry(0.075, 0.38, 10), red, { pos: [0, 0.18, 0] });
    addPart(ear, new THREE.BoxGeometry(0.04, 0.14, 0.04), yellow, {
      pos: [0, 0.12, 0.04], outline: false
    });
    body.add(ear);
    ears.push(ear);
  }
  addMirror(body, () => new THREE.SphereGeometry(0.065, 8, 6), yellow, {
    pos: [0.095, 1.06, 0.21], scale: [1.1, 0.85, 0.5], outline: false
  });
  addExpressiveEyes(body, {
    x: 0.095, y: 1.06, z: 0.24, radius: 0.038,
    browAngle: 0.22, browColor: 0xEF4444
  });

  registerAnimLimbs(animParts, {
    armL: arms[0], armR: arms[1],
    legL: legs[0], legR: legs[1],
    earL: ears[0], earR: ears[1]
  });

  return { group, animParts, animStyle: 'normal', baseHeight: 1.46 };
}

// #815 에이스번
export function buildCinderace() {
  const { group, body, animParts } = makeBaseRig('Poke3D_815_Cinderace');
  const white = celMat(0xF8FAFC);
  const navy = celMat(0x1E293B);
  const red = celMat(0xEF4444);
  const orange = celMat(0xF97316);
  const yellow = celMat(0xFACC15);

  // 축구 선수 다리 (하얀 하퇴 + 주황 양말 커프스 + 네이비 반바지)
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.16, 0.44, 0);
    addPart(leg, new THREE.SphereGeometry(0.145, 12, 10), navy, {
      pos: [s * 0.01, 0.04, 0], scale: [0.95, 1.15, 1.05]
    });
    addPart(leg, new THREE.CapsuleGeometry(0.062, 0.28, 6, 8), white, { pos: [0, -0.22, 0] });
    addPart(leg, new THREE.CylinderGeometry(0.076, 0.076, 0.10, 12), orange, {
      pos: [0, -0.26, 0], outline: false
    });
    addPart(leg, new THREE.SphereGeometry(0.10, 10, 8), white, {
      pos: [0, -0.38, 0.10], scale: [0.95, 0.55, 1.55]
    });
    body.add(leg);
    legs.push(leg);
  }
  addPart(body, new THREE.CylinderGeometry(0.21, 0.23, 0.18, 14), navy, {
    pos: [0, 0.52, 0]
  });

  // 하얀 유니폼 상체 + 붉은 어깨 포인트 + 노란 가슴 줄
  addPart(body, createChibiTorsoGeometry(0.18, 0.21, 0.16, 0.44), white, {
    pos: [0, 0.58, 0]
  });
  addPart(body, new THREE.BoxGeometry(0.28, 0.08, 0.26), red, {
    pos: [0, 0.94, 0], outline: false
  });
  addPart(body, new THREE.BoxGeometry(0.16, 0.10, 0.06), yellow, {
    pos: [0, 0.78, 0.18], outline: false
  });

  // 팔
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(s * 0.22, 0.90, 0.04);
    arm.rotation.set(0.35, 0, -s * 0.48);
    addPart(arm, new THREE.CapsuleGeometry(0.048, 0.24, 6, 8), white, {
      pos: [s * 0.05, -0.12, 0.04]
    });
    addPart(arm, new THREE.SphereGeometry(0.058, 8, 6), red, {
      pos: [s * 0.08, -0.24, 0.06]
    });
    body.add(arm);
    arms.push(arm);
  }

  // 머리 + 이마 붉은 왕관 문양
  addPart(body, new THREE.SphereGeometry(0.22, 18, 14), white, {
    pos: [0, 1.16, 0.03], scale: [1.0, 0.96, 0.98]
  });
  addPart(body, new THREE.ConeGeometry(0.11, 0.16, 5), red, {
    pos: [0, 1.32, 0.14], rot: [0.35, 0, 0]
  });
  addPart(body, new THREE.SphereGeometry(0.042, 8, 6), yellow, {
    pos: [0, 1.29, 0.21], outline: false
  });

  // 긴 토끼 귀 (하얀 바탕 + 붉은/노란 줄무늬)
  const ears = [];
  for (const s of [-1, 1]) {
    const ear = new THREE.Group();
    ear.position.set(s * 0.11, 1.34, -0.02);
    ear.rotation.set(-0.28, 0, -s * 0.26);
    addPart(ear, new THREE.CapsuleGeometry(0.054, 0.24, 6, 10), white, { pos: [0, 0.16, 0] });
    addPart(ear, new THREE.CylinderGeometry(0.058, 0.058, 0.09, 10), red, { pos: [0, 0.24, 0], outline: false });
    addPart(ear, new THREE.ConeGeometry(0.054, 0.14, 10), yellow, { pos: [0, 0.38, 0] });
    body.add(ear);
    ears.push(ear);
  }
  addExpressiveEyes(body, {
    x: 0.095, y: 1.18, z: 0.23, radius: 0.044,
    scleraColor: 0xFFFFFF, irisColor: 0xDC2626, browAngle: 0.16, browColor: 0x1E293B
  });

  // 발 옆에 떠 있는 정교한 불꽃 축구공 (animParts.prop)
  const fireball = new THREE.Group();
  fireball.position.set(0.46, 0.24, 0.22);
  fireball.userData.propType = 'fireball';
  const fireCoreMat = celMat(0xF97316, {
    emissive: 0xEA580C,
    emissiveIntensity: 0.9,
    unlit: true
  });
  const fireGlowMat = celMat(0xFEF08A, {
    emissive: 0xFACC15,
    emissiveIntensity: 1.0,
    transparent: true,
    opacity: 0.62,
    unlit: true
  });
  addPart(fireball, new THREE.IcosahedronGeometry(0.135, 1), fireCoreMat, { outline: 1.06 });
  addPart(fireball, new THREE.TorusGeometry(0.165, 0.028, 8, 18), fireGlowMat, {
    rot: [Math.PI / 3, 0.4, 0], outline: false, castShadow: false
  });
  addPart(fireball, new THREE.TorusGeometry(0.165, 0.022, 8, 18), fireGlowMat, {
    rot: [-Math.PI / 4, -0.5, 0.4], outline: false, castShadow: false
  });
  body.add(fireball);
  recordBasePose(fireball);
  animParts.prop = fireball;

  registerAnimLimbs(animParts, {
    armL: arms[0], armR: arms[1],
    legL: legs[0], legR: legs[1],
    earL: ears[0], earR: ears[1]
  });

  return { group, animParts, animStyle: 'normal', baseHeight: 1.62 };
}

// #132 메타몽 (젤리 슬라임 실루엣 + animStyle: 'jelly')
export function buildDitto() {
  const { group, body, animParts } = makeBaseRig('Poke3D_132_Ditto');
  const purple = celMat(0xC084FC);
  const dark = celMat(0x1A1829, { unlit: true });
  const glossy = celMat(0xF3E8FF, { unlit: true, transparent: true, opacity: 0.55 });

  // 여러 구체를 부드럽게 겹친 물결 형태 젤리 몸체 (발바닥 y = 0 밀착)
  addPart(body, new THREE.SphereGeometry(0.44, 20, 16), purple, {
    pos: [0, 0.34, 0], scale: [1.18, 0.84, 1.02]
  });
  const skirtLobes = [
    [-0.36, 0.16, 0.14, 0.20],
    [0.36, 0.16, 0.14, 0.20],
    [-0.24, 0.15, -0.26, 0.22],
    [0.24, 0.15, -0.26, 0.22],
    [0, 0.16, 0.32, 0.21],
    [0, 0.15, -0.32, 0.20]
  ];
  for (const [lx, ly, lz, lr] of skirtLobes) {
    addPart(body, new THREE.SphereGeometry(lr, 14, 12), purple, {
      pos: [lx, ly, lz], scale: [1.15, 0.78, 1.05], outline: 1.045
    });
  }
  // 양쪽 귀여운 말랑 팔 돌기
  addMirror(body, () => new THREE.SphereGeometry(0.15, 14, 12), purple, {
    pos: [0.46, 0.44, 0.04], rot: [0, 0, -0.35], scale: [1.25, 0.82, 0.88]
  });
  // 머리 위 물결 2봉우리 + 광택 하이라이트
  addPart(body, new THREE.SphereGeometry(0.24, 14, 12), purple, {
    pos: [-0.14, 0.66, -0.02], scale: [1.05, 0.88, 0.95]
  });
  addPart(body, new THREE.SphereGeometry(0.22, 14, 12), purple, {
    pos: [0.16, 0.64, 0.0], scale: [1.02, 0.84, 0.95]
  });
  addPart(body, new THREE.SphereGeometry(0.085, 10, 8), glossy, {
    pos: [-0.18, 0.72, 0.18], scale: [1.3, 0.7, 0.6], outline: false, castShadow: false
  });

  // 트레이드마크 점 눈 2개 (· ·) + 심플한 가로 미소 입 (‿)
  addMirror(body, () => new THREE.SphereGeometry(0.036, 10, 8), dark, {
    pos: [0.14, 0.50, 0.43], scale: [1, 1, 0.5], outline: false, castShadow: false
  });
  addPart(body, new THREE.TorusGeometry(0.14, 0.022, 8, 16, Math.PI * 0.78), dark, {
    pos: [0, 0.46, 0.435],
    rot: [0, 0, Math.PI * 1.11],
    scale: [1.15, 0.62, 0.5],
    outline: false,
    castShadow: false
  });

  return { group, animParts, animStyle: 'jelly', baseHeight: 1.05 };
}

export const FIGHT_ETC_BUILDERS = {
  447: buildRiolu,
  448: buildLucario,
  813: buildScorbunny,
  814: buildRaboot,
  815: buildCinderace,
  132: buildDitto
};
