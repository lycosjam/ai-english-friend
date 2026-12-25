/* =========================================================
   js/world/pets/pokemon-3d-ext-b.js · 3D 셀 셰이딩 포켓몬 확장 B (고오스·이브이·잠만보 계열 7종)
   - #92 고오스, #93 고우스트, #94 팬텀 / #133 이브이, #134 샤미드 / #446 먹고자, #143 잠만보
   - pokemon-3d-catalog.js 공용 헬퍼(H) 주입 · 발바닥 y = 0 · 정면 +Z · animatePokemon3D 호환
   ========================================================= */

export function createPokemon3DExtB(THREE, H) {
  const {
    celMat, addPart, addMirror, addExpressiveEyes, addWavyMouth, addSmileArc,
    createTaperedTubeGeometry, createChibiTorsoGeometry, makeBaseRig, recordBasePose, registerAnimLimbs
  } = H;

  // #92 고오스 (Gastly) — 부유하는 칠흑 구체 + 회전 보라 독가스 오라
  function buildGastly() {
    const { group, body, animParts } = makeBaseRig('Gastly3D');
    const coreMat = celMat(0x261E35, { emissive: 0x160E24, emissiveIntensity: 0.35 });
    const gasOuterMat = celMat(0x8B3DFF, { unlit: true, transparent: true, opacity: 0.44 });
    const gasInnerMat = celMat(0xC084FC, { unlit: true, transparent: true, opacity: 0.34 });
    const mouthMat = celMat(0xE11D48, { unlit: true }), fangMat = celMat(0xFFFFFF, { unlit: true });

    addPart(body, new THREE.SphereGeometry(0.32, 20, 16), coreMat, { pos: [0, 0.62, 0] });
    addExpressiveEyes(body, {
      x: 0.13, y: 0.68, z: 0.28, radius: 0.085,
      irisColor: 0x1A1829, scleraColor: 0xFFFFFF, pupilColor: 0x0F172A,
      browAngle: 0.34, browColor: 0x140E22, scale: [1.18, 0.92, 0.45]
    });
    addPart(body, new THREE.SphereGeometry(0.14, 14, 10, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), mouthMat, {
      pos: [0, 0.55, 0.27], scale: [1.18, 0.82, 0.32], outline: false, castShadow: false
    });
    addMirror(body, () => new THREE.ConeGeometry(0.022, 0.062, 6), fangMat, {
      pos: [0.095, 0.52, 0.31], rot: [Math.PI, 0, 0], outline: false, castShadow: false
    });

    const aura = new THREE.Group();
    aura.position.set(0, 0.64, -0.02);
    const puffs = [
      [0, 0.26, -0.14, 0.24], [-0.30, 0.14, -0.08, 0.21], [0.30, 0.12, -0.10, 0.22],
      [-0.22, -0.22, -0.12, 0.18], [0.24, -0.20, -0.08, 0.19], [0, -0.28, -0.14, 0.16],
      [-0.36, -0.04, 0.04, 0.15], [0.35, -0.02, 0.02, 0.16], [0.08, 0.36, -0.22, 0.17]
    ];
    puffs.forEach(([x, y, z, r], i) => {
      addPart(aura, new THREE.SphereGeometry(r, 10, 8), i % 2 === 0 ? gasOuterMat : gasInnerMat, {
        pos: [x, y, z], outline: false, castShadow: false
      });
    });
    body.add(aura);
    recordBasePose(aura);
    animParts.prop = aura;

    return { group, animParts, animStyle: 'normal', baseHeight: 1.22 };
  }

  // #93 고우스트 (Haunter) — 뾰족 부유 유령 + 떠다니는 손 한 쌍
  function buildHaunter() {
    const { group, body, animParts } = makeBaseRig('Haunter3D');
    const bodyMat = celMat(0x5B358C, { emissive: 0x260F47, emissiveIntensity: 0.22 });
    const mouthMat = celMat(0xBE123C, { unlit: true }), toothMat = celMat(0x7C3AED, { unlit: true });

    addPart(body, new THREE.SphereGeometry(0.35, 18, 14), bodyMat, { pos: [0, 0.80, 0], scale: [1.08, 0.96, 1.02] });
    for (let i = 0; i < 3; i++) {
      addMirror(body, () => new THREE.ConeGeometry(0.082 - i * 0.012, 0.34 - i * 0.03, 8), bodyMat, {
        pos: [0.30, 0.96 - i * 0.12, -0.18 - i * 0.04], rot: [-1.15 - i * 0.14, 0, -0.62 - i * 0.10]
      });
    }

    addExpressiveEyes(body, {
      x: 0.14, y: 0.90, z: 0.31, radius: 0.072,
      irisColor: 0x1E1B4B, scleraColor: 0xFFFFFF, pupilColor: 0x0F172A,
      browAngle: 0.36, browColor: 0x3B1D68, scale: [1.22, 0.85, 0.45]
    });
    addPart(body, new THREE.SphereGeometry(0.20, 14, 10, 0, Math.PI * 2, Math.PI * 0.48, Math.PI * 0.52), mouthMat, {
      pos: [0, 0.72, 0.28], scale: [1.16, 0.95, 0.35], outline: false, castShadow: false
    });
    for (const tx of [-0.11, -0.04, 0.04, 0.11]) {
      addPart(body, new THREE.ConeGeometry(0.026, 0.075, 5), toothMat, {
        pos: [tx, 0.69, 0.34], rot: [Math.PI, 0, 0], outline: false, castShadow: false
      });
    }

    const tail = new THREE.Group();
    tail.position.set(0, 0.50, -0.02);
    addPart(tail, new THREE.ConeGeometry(0.21, 0.42, 10), bodyMat, { pos: [0, -0.16, -0.04], rot: [Math.PI - 0.18, 0, 0] });
    body.add(tail);
    recordBasePose(tail);
    animParts.tail = tail;

    const hands = [];
    for (const s of [-1, 1]) {
      const hand = new THREE.Group();
      hand.position.set(s * 0.48, 0.64, 0.24);
      addPart(hand, new THREE.SphereGeometry(0.095, 10, 8), bodyMat, { scale: [1.1, 0.72, 1.15] });
      for (let f = -1; f <= 1; f++) {
        addPart(hand, new THREE.ConeGeometry(0.026, 0.14, 6), bodyMat, { pos: [f * 0.055, 0.02, 0.12], rot: [1.35, f * 0.25, 0] });
      }
      body.add(hand);
      hands.push(hand);
    }

    registerAnimLimbs(animParts, { armL: hands[0], armR: hands[1] });
    return { group, animParts, animStyle: 'normal', baseHeight: 1.38 };
  }

  // #94 팬텀 (Gengar) — 둥글 통통 보라 악동 유령 + 거대 초승달 미소
  function buildGengar() {
    const { group, body, animParts } = makeBaseRig('Gengar3D');
    const bodyMat = celMat(0x5A3D8A);
    const toothMat = celMat(0xFFFFFF, { unlit: true }), lineMat = celMat(0x2E1065, { unlit: true });

    const legs = addMirror(body, () => new THREE.CapsuleGeometry(0.115, 0.12, 6, 10), bodyMat, { pos: [0.22, 0.17, 0.04], rot: [0.06, 0, 0] });
    addPart(body, new THREE.SphereGeometry(0.46, 22, 18), bodyMat, { pos: [0, 0.66, 0], scale: [1.08, 1.02, 1.02] });

    const ears = addMirror(body, () => new THREE.ConeGeometry(0.13, 0.36, 10), bodyMat, { pos: [0.30, 1.12, -0.02], rot: [-0.12, 0, -0.46] });
    for (let i = 0; i < 4; i++) {
      addPart(body, new THREE.ConeGeometry(0.068 - i * 0.008, 0.22 - i * 0.02, 8), bodyMat, {
        pos: [0, 1.12 - i * 0.12, -0.06 - i * 0.13], rot: [-0.28 - i * 0.32, 0, 0]
      });
    }

    addExpressiveEyes(body, {
      x: 0.175, y: 0.80, z: 0.42, radius: 0.072,
      irisColor: 0xEF4444, scleraColor: 0xDC2626, pupilColor: 0x1A1829,
      browAngle: 0.38, browColor: 0x3B1D68, scale: [1.26, 0.82, 0.46]
    });

    addPart(body, new THREE.TorusGeometry(0.19, 0.055, 8, 16, Math.PI * 0.86), toothMat, {
      pos: [0, 0.67, 0.42], rot: [0, 0, Math.PI * 1.07], scale: [1.25, 0.72, 0.45], outline: false, castShadow: false
    });
    for (const tx of [-0.14, -0.07, 0, 0.07, 0.14]) {
      addPart(body, new THREE.BoxGeometry(0.012, 0.09, 0.015), lineMat, {
        pos: [tx, 0.54 + Math.abs(tx) * 0.32, 0.455], outline: false, castShadow: false
      });
    }

    const arms = addMirror(body, () => new THREE.CapsuleGeometry(0.095, 0.18, 6, 10), bodyMat, { pos: [0.46, 0.62, 0.14], rot: [0.35, 0, -0.68] });
    const tail = new THREE.Group();
    tail.position.set(0, 0.32, -0.40);
    addPart(tail, new THREE.ConeGeometry(0.12, 0.28, 10), bodyMat, { pos: [0, 0.02, -0.10], rot: [-1.35, 0, 0] });
    body.add(tail);
    recordBasePose(tail);
    animParts.tail = tail;

    registerAnimLimbs(animParts, { armL: arms[0], armR: arms[1], legL: legs[0], legR: legs[1], earL: ears[0], earR: ears[1] });
    return { group, animParts, animStyle: 'normal', baseHeight: 1.40 };
  }

  // #133 이브이 (Eevee) — 갈색 아기 여우 + 풍성한 크림 목털 + 복슬 꼬리
  function buildEevee() {
    const { group, body, animParts } = makeBaseRig('Eevee3D');
    const furMat = celMat(0xB87A45), creamMat = celMat(0xF7E8C8);
    const earInMat = celMat(0x5C351E, { unlit: true }), darkMat = celMat(0x1A1829, { unlit: true });

    const front = addMirror(body, () => new THREE.CapsuleGeometry(0.055, 0.16, 6, 10), furMat, { pos: [0.12, 0.135, 0.16], rot: [0.05, 0, 0] });
    const back = addMirror(body, () => new THREE.CapsuleGeometry(0.060, 0.16, 6, 10), furMat, { pos: [0.13, 0.14, -0.17], rot: [-0.06, 0, 0] });
    addPart(body, new THREE.SphereGeometry(0.22, 16, 12), furMat, { pos: [0, 0.34, -0.02], scale: [0.96, 0.86, 1.38] });

    const ruffPos = [
      [0, 0.44, 0.24, 0.155], [-0.14, 0.46, 0.17, 0.13], [0.14, 0.46, 0.17, 0.13],
      [-0.12, 0.49, 0.04, 0.115], [0.12, 0.49, 0.04, 0.115]
    ];
    for (const [rx, ry, rz, rr] of ruffPos) {
      addPart(body, new THREE.SphereGeometry(rr, 12, 10), creamMat, { pos: [rx, ry, rz] });
    }

    addPart(body, new THREE.SphereGeometry(0.23, 18, 14), furMat, { pos: [0, 0.68, 0.18], scale: [1.02, 0.96, 1.02] });
    addPart(body, new THREE.ConeGeometry(0.055, 0.11, 8), furMat, { pos: [0, 0.90, 0.22], rot: [0.35, 0, 0], outline: false });

    const ears = [];
    for (const s of [-1, 1]) {
      const ear = new THREE.Group();
      ear.position.set(s * 0.14, 0.84, 0.15);
      ear.rotation.set(-0.14, -s * 0.15, -s * 0.44);
      addPart(ear, new THREE.ConeGeometry(0.095, 0.36, 10), furMat, { pos: [0, 0.16, 0], scale: [0.85, 1.0, 0.45] });
      addPart(ear, new THREE.ConeGeometry(0.058, 0.24, 8), earInMat, { pos: [0, 0.15, 0.03], scale: [0.8, 1.0, 0.35], outline: false, castShadow: false });
      body.add(ear);
      ears.push(ear);
    }

    addExpressiveEyes(body, {
      x: 0.095, y: 0.70, z: 0.38, radius: 0.052,
      irisColor: 0x4A2511, scleraColor: 0xFFFFFF, pupilColor: 0x1A0C04, scale: [0.95, 1.18, 0.52]
    });
    addPart(body, new THREE.SphereGeometry(0.022, 8, 6), darkMat, { pos: [0, 0.64, 0.415], scale: [1.2, 0.8, 0.8], outline: false, castShadow: false });
    addWavyMouth(body, 0.59, 0.405, darkMat, 0.028);

    const tail = new THREE.Group();
    tail.position.set(0, 0.36, -0.28);
    const tailGeo = createTaperedTubeGeometry([
      new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0.14, -0.18), new THREE.Vector3(0, 0.34, -0.24)
    ], 14, 0.09, 0.15, 10);
    addPart(tail, tailGeo, furMat);
    addPart(tail, new THREE.SphereGeometry(0.15, 12, 10), creamMat, { pos: [0, 0.42, -0.26], scale: [0.95, 1.22, 1.0] });
    addPart(tail, new THREE.ConeGeometry(0.11, 0.18, 10), creamMat, { pos: [0, 0.57, -0.27], rot: [-0.15, 0, 0] });
    body.add(tail);
    recordBasePose(tail);
    animParts.tail = tail;

    registerAnimLimbs(animParts, { armL: front[0], armR: front[1], legL: back[0], legR: back[1], earL: ears[0], earR: ears[1] });
    return { group, animParts, animStyle: 'normal', baseHeight: 1.12 };
  }

  // #134 샤미드 (Vaporeon) — 아쿠아 수생 여우 + 하얀 주름 목깃 + 인어 지느러미 꼬리
  function buildVaporeon() {
    const { group, body, animParts } = makeBaseRig('Vaporeon3D');
    const aquaMat = celMat(0x38B2D8), finMat = celMat(0xFDE68A), frillMat = celMat(0xF8FAFC);
    const spineMat = celMat(0x1E5A8A), darkMat = celMat(0x1A1829, { unlit: true });

    const front = addMirror(body, () => new THREE.CapsuleGeometry(0.056, 0.22, 6, 10), aquaMat, { pos: [0.13, 0.165, 0.18], rot: [0.05, 0, 0] });
    const back = addMirror(body, () => new THREE.CapsuleGeometry(0.064, 0.22, 6, 10), aquaMat, { pos: [0.14, 0.17, -0.19], rot: [-0.06, 0, 0] });
    addPart(body, new THREE.SphereGeometry(0.23, 18, 14), aquaMat, { pos: [0, 0.42, -0.02], scale: [0.94, 0.86, 1.52] });

    for (let i = 0; i < 4; i++) {
      addPart(body, new THREE.ConeGeometry(0.042, 0.13, 6), spineMat, {
        pos: [0, 0.62 - i * 0.02, 0.08 - i * 0.12], rot: [-0.35, 0, 0], scale: [0.45, 1, 1.2]
      });
    }

    // 하얀 주름 목깃
    const frill = new THREE.Group();
    frill.position.set(0, 0.56, 0.22);
    frill.rotation.set(0.38, 0, 0);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI * 2) / 8;
      addPart(frill, new THREE.SphereGeometry(0.11, 10, 8), frillMat, {
        pos: [Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0], scale: [1.1, 1.1, 0.30]
      });
    }
    body.add(frill);

    addPart(body, new THREE.SphereGeometry(0.22, 18, 14), aquaMat, { pos: [0, 0.78, 0.24], scale: [0.98, 0.94, 1.06] });
    const ears = [];
    for (const s of [-1, 1]) {
      const ear = new THREE.Group();
      ear.position.set(s * 0.18, 0.84, 0.20);
      ear.rotation.set(0.05, s * 0.25, -s * 0.85);
      addPart(ear, new THREE.ConeGeometry(0.11, 0.30, 8), finMat, { pos: [0, 0.14, 0], scale: [0.95, 1.0, 0.22] });
      body.add(ear);
      ears.push(ear);
    }
    addPart(body, new THREE.ConeGeometry(0.085, 0.28, 8), finMat, { pos: [0, 1.06, 0.16], rot: [-0.32, 0, 0], scale: [0.22, 1.0, 1.05] });

    addExpressiveEyes(body, {
      x: 0.095, y: 0.80, z: 0.43, radius: 0.048,
      irisColor: 0x1E293B, scleraColor: 0xFFFFFF, pupilColor: 0x0F172A, scale: [0.98, 1.14, 0.52]
    });
    addWavyMouth(body, 0.70, 0.46, darkMat, 0.026);

    const tail = new THREE.Group();
    tail.position.set(0, 0.40, -0.32);
    const tailGeo = createTaperedTubeGeometry([
      new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -0.04, -0.24),
      new THREE.Vector3(0, 0.14, -0.44), new THREE.Vector3(0, 0.36, -0.52)
    ], 18, 0.11, 0.045, 10);
    addPart(tail, tailGeo, aquaMat);
    addMirror(tail, () => new THREE.SphereGeometry(0.15, 10, 8), aquaMat, {
      pos: [0.11, 0.42, -0.56], rot: [0.2, 0.35, -0.45], scale: [1.25, 0.22, 0.85]
    });
    body.add(tail);
    recordBasePose(tail);
    animParts.tail = tail;

    registerAnimLimbs(animParts, { armL: front[0], armR: front[1], legL: back[0], legR: back[1], earL: ears[0], earR: ears[1] });
    return { group, animParts, animStyle: 'normal', baseHeight: 1.28 };
  }

  // #446 먹고자 (Munchlax) — 통통 청록 먹보 + 크림 배·얼굴 + 뾰족 귀
  function buildMunchlax() {
    const { group, body, animParts } = makeBaseRig('Munchlax3D');
    const tealMat = celMat(0x2D7A8C), creamMat = celMat(0xF5E6C4);
    const clawMat = celMat(0xFFFFFF, { unlit: true }), darkMat = celMat(0x1A1829, { unlit: true });

    const legs = addMirror(body, () => new THREE.CapsuleGeometry(0.088, 0.08, 6, 10), creamMat, { pos: [0.15, 0.125, 0.04] });
    addPart(body, createChibiTorsoGeometry(0.24, 0.34, 0.22, 0.50), tealMat, { pos: [0, 0.16, 0] });
    addPart(body, new THREE.SphereGeometry(0.23, 16, 12), creamMat, { pos: [0, 0.36, 0.15], scale: [0.95, 0.92, 0.72] });
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI * 2) / 6;
      addPart(body, new THREE.ConeGeometry(0.068, 0.12, 6), tealMat, {
        pos: [Math.cos(a) * 0.25, 0.56, Math.sin(a) * 0.22], rot: [Math.PI, 0, 0], outline: false
      });
    }

    addPart(body, new THREE.SphereGeometry(0.26, 18, 14), tealMat, { pos: [0, 0.80, 0.02], scale: [1.06, 0.96, 1.0] });
    addPart(body, new THREE.SphereGeometry(0.22, 16, 12), creamMat, { pos: [0, 0.72, 0.10], scale: [1.06, 0.72, 0.86] });
    const ears = addMirror(body, () => new THREE.ConeGeometry(0.085, 0.23, 10), tealMat, { pos: [0.19, 1.05, 0.0], rot: [0, 0, -0.34] });

    addExpressiveEyes(body, {
      x: 0.105, y: 0.83, z: 0.255, radius: 0.046,
      irisColor: 0x1E293B, scleraColor: 0xFFFFFF, pupilColor: 0x0F172A, scale: [0.96, 1.08, 0.52]
    });
    addSmileArc(body, 0.69, 0.285, darkMat, 0.075, 0.012);
    addMirror(body, () => new THREE.ConeGeometry(0.018, 0.042, 6), clawMat, { pos: [0.05, 0.71, 0.29], rot: [Math.PI, 0, 0], outline: false, castShadow: false });

    const arms = addMirror(body, () => new THREE.CapsuleGeometry(0.072, 0.14, 6, 10), tealMat, { pos: [0.33, 0.50, 0.08], rot: [0.25, 0, -0.68] });
    registerAnimLimbs(animParts, { armL: arms[0], armR: arms[1], legL: legs[0], legR: legs[1], earL: ears[0], earR: ears[1] });
    return { group, animParts, animStyle: 'normal', baseHeight: 1.14 };
  }

  // #143 잠만보 (Snorlax) — 거대 푸근 곰 체형 + 크림 빅배 + 평온한 실눈 미소
  function buildSnorlax() {
    const { group, body, animParts } = makeBaseRig('Snorlax3D');
    const tealMat = celMat(0x266B7A), creamMat = celMat(0xF7EAD0), padMat = celMat(0xB88B5A);
    const clawMat = celMat(0xFFFFFF, { unlit: true }), darkMat = celMat(0x1A1829, { unlit: true });

    const legs = addMirror(body, () => new THREE.SphereGeometry(0.21, 16, 12), creamMat, { pos: [0.27, 0.18, 0.14], scale: [1.02, 0.86, 1.24] });
    for (const leg of legs) {
      addPart(leg, new THREE.SphereGeometry(0.11, 10, 8), padMat, { pos: [0, -0.02, 0.18], scale: [0.95, 0.85, 0.30], outline: false, castShadow: false });
      for (const c of [-0.06, 0, 0.06]) {
        addPart(leg, new THREE.ConeGeometry(0.024, 0.065, 6), clawMat, { pos: [c, 0.14, 0.18], rot: [0.45, 0, 0], outline: false, castShadow: false });
      }
    }

    addPart(body, new THREE.SphereGeometry(0.56, 22, 18), tealMat, { pos: [0, 0.68, -0.02], scale: [1.08, 1.06, 0.96] });
    addPart(body, new THREE.SphereGeometry(0.45, 20, 16), creamMat, { pos: [0, 0.64, 0.18], scale: [1.02, 0.98, 0.78] });
    addPart(body, new THREE.SphereGeometry(0.32, 18, 14), tealMat, { pos: [0, 1.32, 0.04], scale: [1.08, 0.96, 0.98] });
    addPart(body, new THREE.SphereGeometry(0.26, 16, 12), creamMat, { pos: [0, 1.27, 0.14], scale: [1.06, 0.84, 0.78] });
    const ears = addMirror(body, () => new THREE.ConeGeometry(0.095, 0.21, 10), tealMat, { pos: [0.22, 1.56, 0.02], rot: [0, 0, -0.34] });

    for (const s of [-1, 1]) {
      addPart(body, new THREE.BoxGeometry(0.115, 0.022, 0.022), darkMat, {
        pos: [s * 0.115, 1.33, 0.34], rot: [0, 0, -s * 0.08], outline: false, castShadow: false
      });
    }
    addSmileArc(body, 1.20, 0.345, darkMat, 0.095, 0.014);
    addMirror(body, () => new THREE.ConeGeometry(0.020, 0.052, 6), clawMat, { pos: [0.068, 1.24, 0.35], outline: false, castShadow: false });

    const arms = addMirror(body, () => new THREE.CapsuleGeometry(0.135, 0.26, 6, 10), tealMat, { pos: [0.56, 0.84, 0.10], rot: [0.28, 0, -0.54] });
    for (const arm of arms) {
      for (const c of [-0.045, 0, 0.045]) {
        addPart(arm, new THREE.ConeGeometry(0.022, 0.06, 6), clawMat, { pos: [c, -0.22, 0.05], rot: [Math.PI, 0, 0], outline: false, castShadow: false });
      }
    }

    registerAnimLimbs(animParts, { armL: arms[0], armR: arms[1], legL: legs[0], legR: legs[1], earL: ears[0], earR: ears[1] });
    return { group, animParts, animStyle: 'normal', baseHeight: 1.62 };
  }

  return {
    92: buildGastly, 93: buildHaunter, 94: buildGengar,
    133: buildEevee, 134: buildVaporeon,
    446: buildMunchlax, 143: buildSnorlax
  };
}
