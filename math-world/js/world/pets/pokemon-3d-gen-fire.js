/* =========================================================
   js/world/pets/pokemon-3d-gen-fire.js · 불꽃 계열 3D 포켓몬 3종 & 불꽃/날개 빌더
   - #4 파이리, #5 리자드, #6 리자몽 + 공용 불꽃(buildFlameTip) · 날개(buildWing)
   ========================================================= */
import * as THREE from '../../../vendor/three.module.js';
import {
  celMat,
  addPart,
  addMirror,
  addExpressiveEyes,
  addSmileArc,
  createTaperedTubeGeometry,
  createDragonWingMembrane,
  createChibiTorsoGeometry,
  makeBaseRig,
  recordBasePose,
  registerAnimLimbs
} from './pokemon-3d-core.js?v=20261230a';

// 공용 꼬리 불꽃 생성 헬퍼 (파이리·리자드·리자몽)
export function buildFlameTip(scale = 1.0) {
  const flame = new THREE.Group();
  const outerMat = celMat(0xF97316, {
    emissive: 0xEA580C,
    emissiveIntensity: 0.95,
    unlit: true
  });
  const midMat = celMat(0xFB923C, {
    emissive: 0xF97316,
    emissiveIntensity: 0.95,
    unlit: true
  });
  const innerMat = celMat(0xFEF08A, {
    emissive: 0xFACC15,
    emissiveIntensity: 1.0,
    unlit: true
  });
  addPart(flame, new THREE.ConeGeometry(0.125 * scale, 0.34 * scale, 12), outerMat, {
    pos: [0, 0.16 * scale, 0], outline: false, castShadow: false
  });
  addPart(flame, new THREE.SphereGeometry(0.115 * scale, 12, 10), outerMat, {
    pos: [0, 0.04 * scale, 0], outline: false, castShadow: false
  });
  addPart(flame, new THREE.ConeGeometry(0.09 * scale, 0.25 * scale, 10), midMat, {
    pos: [0.02 * scale, 0.14 * scale, 0.015 * scale], outline: false, castShadow: false
  });
  addPart(flame, new THREE.ConeGeometry(0.064 * scale, 0.19 * scale, 8), innerMat, {
    pos: [0, 0.10 * scale, 0.025 * scale], outline: false, castShadow: false
  });
  recordBasePose(flame);
  return flame;
}

// 정교한 드래곤 날개 (청록색 스캘럽 날개 막 + 주황색 날개 뼈대 + 날개 끝 발톱)
export function buildWing(side, mats = {}) {
  const teal = mats.teal || celMat(0x0D9488);
  const orange = mats.orange || celMat(0xF97316);
  const claw = mats.claw || celMat(0xF8FAFC);

  const wing = new THREE.Group();
  wing.position.set(side * 0.24, 0.88, -0.20);
  wing.rotation.set(0.06, side * 0.24, side * 0.10);

  addPart(wing, createDragonWingMembrane(side), teal, {
    pos: [0, 0, 0], outline: 1.03
  });
  const boneGeo = createTaperedTubeGeometry([
    new THREE.Vector3(0, 0, 0.01),
    new THREE.Vector3(side * 0.32, 0.24, 0.01),
    new THREE.Vector3(side * 0.54, 0.36, 0.0),
    new THREE.Vector3(side * 0.72, 0.18, -0.02)
  ], 12, 0.048, 0.026, 8);
  addPart(wing, boneGeo, orange);
  addPart(wing, new THREE.ConeGeometry(0.028, 0.09, 6), claw, {
    pos: [side * 0.55, 0.40, 0.01], rot: [0, 0, -side * 0.2], outline: false
  });

  recordBasePose(wing);
  return wing;
}

// #4 파이리
export function buildCharmander() {
  const { group, body, animParts } = makeBaseRig('Poke3D_4_Charmander');
  const orange = celMat(0xF97316);
  const cream = celMat(0xFEF3C7);
  const dark = celMat(0x1A1829);
  const claw = celMat(0xF8FAFC);

  // 다리 & 발 + 귀여운 발톱
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.16, 0.14, 0.02);
    addPart(leg, new THREE.SphereGeometry(0.115, 12, 10), orange, {
      pos: [0, 0, 0], scale: [0.95, 0.95, 1.25]
    });
    addPart(leg, new THREE.SphereGeometry(0.095, 10, 8), orange, {
      pos: [0, -0.08, 0.08], scale: [0.95, 0.62, 1.35]
    });
    addPart(leg, new THREE.ConeGeometry(0.024, 0.06, 6), claw, {
      pos: [0, -0.09, 0.20], rot: [Math.PI / 2, 0, 0], outline: false
    });
    body.add(leg);
    legs.push(leg);
  }

  // 몸통 & 크림색 배
  addPart(body, createChibiTorsoGeometry(0.22, 0.30, 0.19, 0.48), orange, {
    pos: [0, 0.14, 0], scale: [0.98, 1.0, 0.94]
  });
  addPart(body, new THREE.SphereGeometry(0.22, 14, 12), cream, {
    pos: [0, 0.38, 0.14], scale: [0.9, 1.05, 0.62], outline: false
  });

  // 짧은 공룡 팔
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(s * 0.23, 0.50, 0.10);
    arm.rotation.set(0.4, 0, -s * 0.35);
    addPart(arm, new THREE.CapsuleGeometry(0.062, 0.12, 6, 8), orange, {
      pos: [s * 0.04, -0.06, 0.05]
    });
    body.add(arm);
    arms.push(arm);
  }

  // 머리 & 주둥이 + 콧구멍 + 눈 + 미소
  addPart(body, new THREE.SphereGeometry(0.27, 18, 14), orange, {
    pos: [0, 0.81, 0.05], scale: [0.98, 0.96, 1.04]
  });
  addPart(body, new THREE.SphereGeometry(0.14, 12, 10), orange, {
    pos: [0, 0.76, 0.24], scale: [1.15, 0.78, 0.92]
  });
  addMirror(body, () => new THREE.SphereGeometry(0.015, 6, 6), dark, {
    pos: [0.045, 0.80, 0.365], outline: false, castShadow: false
  });
  addExpressiveEyes(body, {
    x: 0.115, y: 0.86, z: 0.28, radius: 0.055,
    scleraColor: 0xFFFFFF, irisColor: 0x0F766E, pupilColor: 0x0F172A
  });
  addSmileArc(body, 0.71, 0.35, dark, 0.065, 0.012);

  // 곡선 꼬리 + 발광 불꽃
  const tail = new THREE.Group();
  tail.position.set(0, 0.20, -0.23);
  const tailGeo = createTaperedTubeGeometry([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.02, -0.22),
    new THREE.Vector3(0, 0.12, -0.38),
    new THREE.Vector3(0, 0.28, -0.44)
  ], 14, 0.11, 0.042, 10);
  addPart(tail, tailGeo, orange);
  const flame = buildFlameTip(0.95);
  flame.position.set(0, 0.30, -0.44);
  tail.add(flame);
  body.add(tail);
  recordBasePose(tail);
  animParts.tail = tail;
  animParts.flame = flame;

  registerAnimLimbs(animParts, {
    armL: arms[0], armR: arms[1],
    legL: legs[0], legR: legs[1]
  });

  return { group, animParts, animStyle: 'normal', baseHeight: 1.16 };
}

// #5 리자드
export function buildCharmeleon() {
  const { group, body, animParts } = makeBaseRig('Poke3D_5_Charmeleon');
  const crimson = celMat(0xDC2626);
  const cream = celMat(0xFEF3C7);
  const claw = celMat(0xF8FAFC);
  const dark = celMat(0x1A1829);

  // 다리 & 발톱
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.18, 0.24, 0.02);
    addPart(leg, new THREE.CapsuleGeometry(0.082, 0.16, 6, 10), crimson, { pos: [0, -0.06, 0] });
    addPart(leg, new THREE.SphereGeometry(0.11, 10, 8), crimson, {
      pos: [0, -0.17, 0.08], scale: [1.0, 0.65, 1.35]
    });
    addPart(leg, new THREE.ConeGeometry(0.032, 0.09, 6), claw, {
      pos: [0, -0.18, 0.21], rot: [Math.PI / 2, 0, 0], outline: false
    });
    body.add(leg);
    legs.push(leg);
  }

  // 몸통 & 크림 배
  addPart(body, createChibiTorsoGeometry(0.24, 0.32, 0.18, 0.54), crimson, {
    pos: [0, 0.24, 0], scale: [0.98, 1.0, 0.94]
  });
  addPart(body, new THREE.SphereGeometry(0.24, 14, 12), cream, {
    pos: [0, 0.49, 0.15], scale: [0.9, 1.08, 0.62], outline: false
  });

  // 팔
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(s * 0.26, 0.65, 0.08);
    arm.rotation.set(0.45, 0, -s * 0.45);
    addPart(arm, new THREE.CapsuleGeometry(0.055, 0.18, 6, 8), crimson, {
      pos: [s * 0.05, -0.08, 0.05]
    });
    addPart(arm, new THREE.ConeGeometry(0.025, 0.07, 6), claw, {
      pos: [s * 0.07, -0.20, 0.08], rot: [Math.PI, 0, 0], outline: false
    });
    body.add(arm);
    arms.push(arm);
  }

  // 머리 + 주둥이 + 뒤로 뻗은 뿔 1개 + 콧구멍
  addPart(body, new THREE.SphereGeometry(0.27, 18, 14), crimson, {
    pos: [0, 0.98, 0.06], scale: [0.95, 0.94, 1.08]
  });
  addPart(body, new THREE.SphereGeometry(0.15, 12, 10), crimson, {
    pos: [0, 0.93, 0.25], scale: [1.05, 0.78, 1.1]
  });
  addMirror(body, () => new THREE.SphereGeometry(0.016, 6, 6), dark, {
    pos: [0.05, 0.97, 0.39], outline: false, castShadow: false
  });
  addPart(body, new THREE.ConeGeometry(0.095, 0.34, 10), crimson, {
    pos: [0, 1.16, -0.14], rot: [-1.05, 0, 0]
  });

  // 날카로운 눈
  addExpressiveEyes(body, {
    x: 0.115, y: 1.02, z: 0.29, radius: 0.052,
    scleraColor: 0xFFFFFF, irisColor: 0x0F766E, browAngle: 0.22, browColor: 0x991B1B
  });

  // 곡선 꼬리 + 더 커진 발광 불꽃
  const tail = new THREE.Group();
  tail.position.set(0, 0.26, -0.24);
  const tailGeo = createTaperedTubeGeometry([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.02, -0.26),
    new THREE.Vector3(0, 0.15, -0.46),
    new THREE.Vector3(0, 0.34, -0.52)
  ], 16, 0.125, 0.045, 10);
  addPart(tail, tailGeo, crimson);
  const flame = buildFlameTip(1.2);
  flame.position.set(0, 0.36, -0.52);
  tail.add(flame);
  body.add(tail);
  recordBasePose(tail);
  animParts.tail = tail;
  animParts.flame = flame;

  registerAnimLimbs(animParts, {
    armL: arms[0], armR: arms[1],
    legL: legs[0], legR: legs[1]
  });

  return { group, animParts, animStyle: 'normal', baseHeight: 1.36 };
}

// #6 리자몽
export function buildCharizard() {
  const { group, body, animParts } = makeBaseRig('Poke3D_6_Charizard');
  const orange = celMat(0xF97316);
  const cream = celMat(0xFEF3C7);
  const teal = celMat(0x0D9488);
  const claw = celMat(0xF8FAFC);
  const dark = celMat(0x1A1829);

  // 듬직한 드래곤 다리 & 발톱
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.21, 0.26, 0.02);
    addPart(leg, new THREE.CapsuleGeometry(0.095, 0.18, 6, 10), orange, { pos: [0, -0.06, 0] });
    addPart(leg, new THREE.SphereGeometry(0.13, 12, 10), orange, {
      pos: [0, -0.18, 0.09], scale: [1.05, 0.65, 1.4]
    });
    addPart(leg, new THREE.ConeGeometry(0.036, 0.10, 6), claw, {
      pos: [0, -0.19, 0.25], rot: [Math.PI / 2, 0, 0], outline: false
    });
    body.add(leg);
    legs.push(leg);
  }

  // 몸통 & 크림색 배
  addPart(body, createChibiTorsoGeometry(0.28, 0.39, 0.20, 0.62), orange, {
    pos: [0, 0.25, 0], scale: [1.02, 1.0, 0.96]
  });
  addPart(body, new THREE.SphereGeometry(0.30, 14, 12), cream, {
    pos: [0, 0.52, 0.18], scale: [0.95, 1.06, 0.65], outline: false
  });

  // 팔
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(s * 0.30, 0.78, 0.10);
    arm.rotation.set(0.45, 0, -s * 0.45);
    addPart(arm, new THREE.CapsuleGeometry(0.06, 0.22, 6, 8), orange, {
      pos: [s * 0.06, -0.10, 0.05]
    });
    addPart(arm, new THREE.ConeGeometry(0.026, 0.08, 6), claw, {
      pos: [s * 0.08, -0.23, 0.08], rot: [Math.PI, 0, 0], outline: false
    });
    body.add(arm);
    arms.push(arm);
  }

  // 목 & 드래곤 머리 + 뿔 2개 + 콧구멍
  addPart(body, new THREE.CylinderGeometry(0.14, 0.18, 0.30, 12), orange, {
    pos: [0, 1.02, 0.04], rot: [0.12, 0, 0]
  });
  addPart(body, new THREE.SphereGeometry(0.25, 18, 14), orange, {
    pos: [0, 1.24, 0.09], scale: [0.96, 0.90, 1.12]
  });
  addPart(body, new THREE.SphereGeometry(0.16, 12, 10), orange, {
    pos: [0, 1.18, 0.29], scale: [1.06, 0.75, 1.15]
  });
  addMirror(body, () => new THREE.SphereGeometry(0.017, 6, 6), dark, {
    pos: [0.055, 1.22, 0.44], outline: false, castShadow: false
  });
  addMirror(body, () => new THREE.ConeGeometry(0.068, 0.36, 10), orange, {
    pos: [0.12, 1.42, -0.10], rot: [-0.95, 0, -0.18]
  });
  addExpressiveEyes(body, {
    x: 0.11, y: 1.28, z: 0.31, radius: 0.048,
    scleraColor: 0xFFFFFF, irisColor: 0x0F766E, browAngle: 0.22, browColor: 0xC2410C
  });

  const wingMats = { teal, orange, claw };
  const wingL = buildWing(-1, wingMats);
  const wingR = buildWing(1, wingMats);
  body.add(wingL, wingR);
  animParts.wingL = wingL;
  animParts.wingR = wingR;

  // 굵은 곡선 꼬리 + 활활 타는 불꽃
  const tail = new THREE.Group();
  tail.position.set(0, 0.28, -0.30);
  const tailGeo = createTaperedTubeGeometry([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.02, -0.30),
    new THREE.Vector3(0, 0.18, -0.54),
    new THREE.Vector3(0, 0.40, -0.62)
  ], 16, 0.145, 0.048, 10);
  addPart(tail, tailGeo, orange);
  const flame = buildFlameTip(1.42);
  flame.position.set(0, 0.42, -0.62);
  tail.add(flame);
  body.add(tail);
  recordBasePose(tail);
  animParts.tail = tail;
  animParts.flame = flame;

  registerAnimLimbs(animParts, {
    armL: arms[0], armR: arms[1],
    legL: legs[0], legR: legs[1]
  });

  return { group, animParts, animStyle: 'normal', baseHeight: 1.62 };
}

export const FIRE_BUILDERS = {
  4: buildCharmander,
  5: buildCharmeleon,
  6: buildCharizard
};
