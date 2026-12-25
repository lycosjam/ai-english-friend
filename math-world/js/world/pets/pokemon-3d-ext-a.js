/* =========================================================
   js/world/pets/pokemon-3d-ext-a.js · 3D 셀 셰이딩 포켓몬 확장 A (이상해씨·꼬부기 계열 6종)
   - #1 이상해씨, #2 이상해풀, #3 이상해꽃 / #7 꼬부기, #8 어니부기, #9 거북왕
   - pokemon-3d-catalog.js 공용 헬퍼(H) 주입 · 발바닥 y = 0 · 정면 +Z · animatePokemon3D 호환
   ========================================================= */

export function createPokemon3DExtA(THREE, H) {
  const {
    celMat, addPart, addMirror, addExpressiveEyes, addSmileArc,
    createTaperedTubeGeometry, makeBaseRig, recordBasePose, registerAnimLimbs
  } = H;

  function buildQuadLegs(body, skinMat, clawMat, { fx, fz, bx, bz, rTop, rBot, h }) {
    const front = addMirror(body, () => new THREE.CylinderGeometry(rTop, rBot, h, 10), skinMat, {
      pos: [fx, h * 0.5, fz], rot: [0.06, 0, 0]
    });
    const back = addMirror(body, () => new THREE.CylinderGeometry(rTop * 1.05, rBot * 1.02, h, 10), skinMat, {
      pos: [bx, h * 0.5, bz], rot: [-0.05, 0, 0]
    });
    for (const leg of [...front, ...back]) {
      for (const c of [-0.032, 0, 0.032]) {
        addPart(leg, new THREE.ConeGeometry(0.018, 0.045, 6), clawMat, {
          pos: [c, -h * 0.5 + 0.022, rBot * 0.92], rot: [1.35, 0, 0], outline: false, castShadow: false
        });
      }
    }
    return { front, back };
  }

  function buildTurtleShell(body, shellColor, rimColor, bellyColor, cfg) {
    const { y, z, rx, ry, rz, bellyZ, bellyRx, bellyRy } = cfg;
    const shellMat = celMat(shellColor);
    const rimMat = celMat(rimColor);
    const bellyMat = celMat(bellyColor);
    const lineMat = celMat(0x8D6E4A, { unlit: true });
    const maxR = Math.max(rx, ry);

    addPart(body, new THREE.SphereGeometry(1, 18, 14), shellMat, { pos: [0, y, z], scale: [rx, ry, rz] });
    addPart(body, new THREE.TorusGeometry(maxR * 0.94, 0.038, 10, 22), rimMat, {
      pos: [0, y, z + rz * 0.36], rot: [0.12, 0, 0], scale: [rx / maxR, ry / maxR, 0.72]
    });
    addPart(body, new THREE.SphereGeometry(1, 16, 12), bellyMat, {
      pos: [0, y - 0.01, bellyZ], scale: [bellyRx, bellyRy, rz * 0.52]
    });
    addPart(body, new THREE.BoxGeometry(0.016, bellyRy * 1.35, 0.016), lineMat, {
      pos: [0, y - 0.01, bellyZ + rz * 0.50], outline: false, castShadow: false
    });
    for (const dy of [-bellyRy * 0.25, bellyRy * 0.25]) {
      addPart(body, new THREE.BoxGeometry(bellyRx * 1.4, 0.014, 0.016), lineMat, {
        pos: [0, y + dy, bellyZ + rz * 0.49], outline: false, castShadow: false
      });
    }
  }

  function addLeafCrown(parent, leafMat, radius, dist, tilt, scale) {
    for (let i = 0; i < 4; i++) {
      const leaf = new THREE.Group();
      leaf.rotation.y = (i * Math.PI) / 2 + Math.PI / 4;
      addPart(leaf, new THREE.SphereGeometry(radius, 12, 10), leafMat, {
        pos: [0, 0.05, dist], rot: [tilt, 0, 0], scale
      });
      parent.add(leaf);
    }
  }

  // #1 이상해씨 (Bulbasaur)
  function buildBulbasaur() {
    const { group, body, animParts } = makeBaseRig('Bulbasaur3D');
    const skinMat = celMat(0x5CC8B0), spotMat = celMat(0x1D6E64);
    const bulbMat = celMat(0x43A047), bulbLightMat = celMat(0x66BB6A), bulbTipMat = celMat(0x2E7D32);
    const clawMat = celMat(0xF8FAFC), darkMat = celMat(0x1A1829, { unlit: true });

    const { front, back } = buildQuadLegs(body, skinMat, clawMat, {
      fx: 0.20, fz: 0.20, bx: 0.21, bz: -0.20, rTop: 0.088, rBot: 0.078, h: 0.28
    });

    addPart(body, new THREE.SphereGeometry(0.32, 18, 14), skinMat, { pos: [0, 0.36, -0.02], scale: [1.06, 0.78, 1.24] });
    addPart(body, new THREE.SphereGeometry(0.075, 10, 8), spotMat, { pos: [-0.24, 0.42, 0.04], scale: [0.45, 0.8, 1.0], outline: false, castShadow: false });
    addPart(body, new THREE.SphereGeometry(0.068, 10, 8), spotMat, { pos: [0.24, 0.38, -0.10], scale: [0.45, 0.75, 0.95], outline: false, castShadow: false });

    addPart(body, new THREE.SphereGeometry(0.28, 18, 14), skinMat, { pos: [0, 0.46, 0.32], scale: [1.14, 0.88, 0.96] });
    addPart(body, new THREE.SphereGeometry(0.065, 10, 8), spotMat, { pos: [-0.11, 0.65, 0.44], scale: [0.9, 0.55, 0.6], outline: false, castShadow: false });
    addPart(body, new THREE.SphereGeometry(0.045, 10, 8), spotMat, { pos: [0.09, 0.64, 0.48], scale: [0.85, 0.5, 0.55], outline: false, castShadow: false });

    const ears = addMirror(body, () => new THREE.ConeGeometry(0.082, 0.17, 10), skinMat, {
      pos: [0.21, 0.67, 0.25], rot: [-0.18, 0, -0.34]
    });
    addExpressiveEyes(body, {
      x: 0.145, y: 0.49, z: 0.55, radius: 0.060,
      irisColor: 0xD92B3A, scleraColor: 0xFFFFFF, pupilColor: 0x5A0F18, scale: [1.05, 1.12, 0.52]
    });
    addSmileArc(body, 0.36, 0.57, darkMat, 0.095, 0.012);

    // 등 위 초록 양파 씨앗 (LatheGeometry)
    const bulbPts = [
      new THREE.Vector2(0.02, 0.0), new THREE.Vector2(0.28, 0.08), new THREE.Vector2(0.35, 0.24),
      new THREE.Vector2(0.26, 0.44), new THREE.Vector2(0.11, 0.58), new THREE.Vector2(0.02, 0.64)
    ];
    const bulb = new THREE.Group();
    bulb.position.set(0, 0.48, -0.14);
    bulb.rotation.set(-0.36, 0, 0);
    addPart(bulb, new THREE.LatheGeometry(bulbPts, 18), bulbMat);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      addPart(bulb, new THREE.SphereGeometry(0.095, 10, 8), bulbLightMat, {
        pos: [Math.cos(a) * 0.21, 0.27, Math.sin(a) * 0.21], scale: [0.55, 1.55, 0.55], outline: false, castShadow: false
      });
    }
    addPart(bulb, new THREE.CylinderGeometry(0.055, 0.075, 0.08, 10), bulbTipMat, { pos: [0, 0.61, 0], outline: false });
    body.add(bulb);
    recordBasePose(bulb);
    animParts.tail = bulb;

    registerAnimLimbs(animParts, { armL: front[0], armR: front[1], legL: back[0], legR: back[1], earL: ears[0], earR: ears[1] });
    return { group, animParts, animStyle: 'normal', baseHeight: 1.04 };
  }

  // #2 이상해풀 (Ivysaur)
  function buildIvysaur() {
    const { group, body, animParts } = makeBaseRig('Ivysaur3D');
    const skinMat = celMat(0x46B5A8), spotMat = celMat(0x1A5E59);
    const leafMat = celMat(0x2E9E47), budMat = celMat(0xF06292), budTopMat = celMat(0xF8BBD0);
    const earInMat = celMat(0x1D3557, { unlit: true }), clawMat = celMat(0xF8FAFC), darkMat = celMat(0x1A1829, { unlit: true });

    const { front, back } = buildQuadLegs(body, skinMat, clawMat, {
      fx: 0.24, fz: 0.24, bx: 0.25, bz: -0.22, rTop: 0.10, rBot: 0.088, h: 0.34
    });

    addPart(body, new THREE.SphereGeometry(0.37, 18, 14), skinMat, { pos: [0, 0.42, -0.02], scale: [1.08, 0.80, 1.24] });
    addPart(body, new THREE.SphereGeometry(0.085, 10, 8), spotMat, { pos: [-0.28, 0.48, 0.04], scale: [0.42, 0.78, 0.96], outline: false, castShadow: false });
    addPart(body, new THREE.SphereGeometry(0.08, 10, 8), spotMat, { pos: [0.27, 0.45, -0.10], scale: [0.42, 0.72, 0.92], outline: false, castShadow: false });

    addPart(body, new THREE.SphereGeometry(0.30, 18, 14), skinMat, { pos: [0, 0.54, 0.36], scale: [1.14, 0.86, 0.96] });
    const ears = addMirror(body, () => new THREE.ConeGeometry(0.09, 0.21, 10), skinMat, { pos: [0.22, 0.78, 0.28], rot: [-0.22, 0, -0.34] });
    addMirror(body, () => new THREE.ConeGeometry(0.048, 0.12, 8), earInMat, { pos: [0.215, 0.76, 0.32], rot: [-0.22, 0, -0.34], outline: false, castShadow: false });

    addExpressiveEyes(body, {
      x: 0.155, y: 0.57, z: 0.61, radius: 0.062,
      irisColor: 0xD92B3A, scleraColor: 0xFFFFFF, pupilColor: 0x4A0C14,
      browAngle: 0.20, browColor: 0x1A5E59, scale: [1.06, 1.08, 0.52]
    });
    addSmileArc(body, 0.43, 0.63, darkMat, 0.105, 0.013);
    addMirror(body, () => new THREE.ConeGeometry(0.022, 0.055, 6), clawMat, { pos: [0.082, 0.45, 0.63], rot: [Math.PI, 0, 0], outline: false, castShadow: false });

    const plant = new THREE.Group();
    plant.position.set(0, 0.64, -0.12);
    addLeafCrown(plant, leafMat, 0.18, 0.28, 0.34, [0.85, 0.16, 1.95]);
    const budPts = [
      new THREE.Vector2(0.02, 0.0), new THREE.Vector2(0.22, 0.10), new THREE.Vector2(0.26, 0.26),
      new THREE.Vector2(0.18, 0.44), new THREE.Vector2(0.03, 0.56)
    ];
    addPart(plant, new THREE.LatheGeometry(budPts, 16), budMat, { pos: [0, 0.05, 0] });
    addPart(plant, new THREE.SphereGeometry(0.12, 10, 8), budTopMat, { pos: [0, 0.48, 0], scale: [0.78, 1.05, 0.78], outline: false });
    body.add(plant);
    recordBasePose(plant);
    animParts.tail = plant;

    registerAnimLimbs(animParts, { armL: front[0], armR: front[1], legL: back[0], legR: back[1], earL: ears[0], earR: ears[1] });
    return { group, animParts, animStyle: 'normal', baseHeight: 1.24 };
  }

  // #3 이상해꽃 (Venusaur)
  function buildVenusaur() {
    const { group, body, animParts } = makeBaseRig('Venusaur3D');
    const skinMat = celMat(0x3DA69C), spotMat = celMat(0x1F6E67), trunkMat = celMat(0x8D5524);
    const leafMat = celMat(0x2E9E47), petalMat = celMat(0xE8536D), stamenMat = celMat(0xF5B041);
    const dotMat = celMat(0xFFF3E0, { unlit: true }), earInMat = celMat(0xF48FB1, { unlit: true });
    const clawMat = celMat(0xF8FAFC), darkMat = celMat(0x1A1829, { unlit: true });

    const { front, back } = buildQuadLegs(body, skinMat, clawMat, {
      fx: 0.32, fz: 0.28, bx: 0.33, bz: -0.26, rTop: 0.13, rBot: 0.115, h: 0.38
    });

    addPart(body, new THREE.SphereGeometry(0.46, 20, 14), skinMat, { pos: [0, 0.48, -0.02], scale: [1.15, 0.76, 1.22] });
    addPart(body, new THREE.SphereGeometry(0.095, 10, 8), spotMat, { pos: [-0.36, 0.54, 0.08], scale: [0.45, 0.72, 0.95], outline: false, castShadow: false });
    addPart(body, new THREE.SphereGeometry(0.09, 10, 8), spotMat, { pos: [0.35, 0.50, -0.12], scale: [0.45, 0.70, 0.92], outline: false, castShadow: false });

    addPart(body, new THREE.SphereGeometry(0.35, 18, 14), skinMat, { pos: [0, 0.56, 0.42], scale: [1.24, 0.80, 0.92] });
    const ears = addMirror(body, () => new THREE.ConeGeometry(0.095, 0.20, 10), skinMat, { pos: [0.29, 0.79, 0.34], rot: [-0.15, 0, -0.42] });
    addMirror(body, () => new THREE.ConeGeometry(0.052, 0.12, 8), earInMat, { pos: [0.285, 0.77, 0.38], rot: [-0.15, 0, -0.42], outline: false, castShadow: false });

    addExpressiveEyes(body, {
      x: 0.20, y: 0.61, z: 0.70, radius: 0.064,
      irisColor: 0xE11D48, scleraColor: 0xFFFFFF, pupilColor: 0x450A0A,
      browAngle: 0.24, browColor: 0x1F6E67, scale: [1.12, 0.95, 0.52]
    });
    addSmileArc(body, 0.44, 0.72, darkMat, 0.15, 0.015);
    addMirror(body, () => new THREE.ConeGeometry(0.028, 0.065, 6), clawMat, { pos: [0.12, 0.46, 0.72], rot: [Math.PI, 0, 0], outline: false, castShadow: false });

    // 등 위 나무줄기 + 4장 큰 잎 + 5장 붉은 라플레시아 꽃
    const flower = new THREE.Group();
    flower.position.set(0, 0.74, -0.06);
    addPart(flower, new THREE.CylinderGeometry(0.11, 0.16, 0.38, 12), trunkMat, { pos: [0, 0.16, 0] });
    addLeafCrown(flower, leafMat, 0.22, 0.38, 0.42, [0.95, 0.14, 2.05]);
    for (let i = 0; i < 5; i++) {
      const pWrap = new THREE.Group();
      pWrap.position.set(0, 0.38, 0);
      pWrap.rotation.y = (i * Math.PI * 2) / 5;
      addPart(pWrap, new THREE.SphereGeometry(0.24, 12, 10), petalMat, { pos: [0, 0.04, 0.29], rot: [0.26, 0, 0], scale: [1.15, 0.18, 1.32] });
      addPart(pWrap, new THREE.SphereGeometry(0.045, 8, 6), dotMat, { pos: [0.06, 0.09, 0.33], scale: [1, 0.35, 1], outline: false, castShadow: false });
      addPart(pWrap, new THREE.SphereGeometry(0.036, 8, 6), dotMat, { pos: [-0.07, 0.08, 0.25], scale: [1, 0.35, 1], outline: false, castShadow: false });
      flower.add(pWrap);
    }
    addPart(flower, new THREE.SphereGeometry(0.16, 14, 10), stamenMat, { pos: [0, 0.44, 0], scale: [1, 0.72, 1] });
    body.add(flower);
    recordBasePose(flower);
    animParts.tail = flower;

    registerAnimLimbs(animParts, { armL: front[0], armR: front[1], legL: back[0], legR: back[1], earL: ears[0], earR: ears[1] });
    return { group, animParts, animStyle: 'normal', baseHeight: 1.48 };
  }

  // #7 꼬부기 (Squirtle)
  function buildSquirtle() {
    const { group, body, animParts } = makeBaseRig('Squirtle3D');
    const blueMat = celMat(0x5AC8E8), darkMat = celMat(0x1A1829, { unlit: true });

    const legs = addMirror(body, () => new THREE.CapsuleGeometry(0.078, 0.11, 6, 10), blueMat, { pos: [0.14, 0.13, 0.04], rot: [0.05, 0, 0] });
    buildTurtleShell(body, 0xA85832, 0xF8FAFC, 0xFCE49C, {
      y: 0.44, z: -0.05, rx: 0.29, ry: 0.32, rz: 0.23, bellyZ: 0.09, bellyRx: 0.25, bellyRy: 0.28
    });

    addPart(body, new THREE.SphereGeometry(0.27, 20, 16), blueMat, { pos: [0, 0.86, 0.05], scale: [1.02, 0.96, 1.02] });
    addExpressiveEyes(body, {
      x: 0.115, y: 0.89, z: 0.28, radius: 0.058,
      irisColor: 0x8B2635, scleraColor: 0xFFFFFF, pupilColor: 0x2A0A10, scale: [0.95, 1.18, 0.52]
    });
    addSmileArc(body, 0.77, 0.29, darkMat, 0.075, 0.012);

    const arms = addMirror(body, () => new THREE.CapsuleGeometry(0.064, 0.14, 6, 10), blueMat, { pos: [0.27, 0.52, 0.11], rot: [0.35, 0, -0.58] });

    const tail = new THREE.Group();
    tail.position.set(0, 0.28, -0.22);
    const tailGeo = createTaperedTubeGeometry([
      new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0.08, -0.18),
      new THREE.Vector3(0, 0.26, -0.24), new THREE.Vector3(0, 0.32, -0.12), new THREE.Vector3(0, 0.21, -0.10)
    ], 20, 0.085, 0.068, 10);
    addPart(tail, tailGeo, blueMat);
    addPart(tail, new THREE.SphereGeometry(0.095, 12, 10), blueMat, { pos: [0, 0.24, -0.14], scale: [0.9, 1.0, 1.0] });
    body.add(tail);
    recordBasePose(tail);
    animParts.tail = tail;

    registerAnimLimbs(animParts, { armL: arms[0], armR: arms[1], legL: legs[0], legR: legs[1] });
    return { group, animParts, animStyle: 'normal', baseHeight: 1.14 };
  }

  // #8 어니부기 (Wartortle)
  function buildWartortle() {
    const { group, body, animParts } = makeBaseRig('Wartortle3D');
    const blueMat = celMat(0x4B8EE2), fluffMat = celMat(0xE6F4FF), fluffTintMat = celMat(0x93C5FD);
    const clawMat = celMat(0xF8FAFC), darkMat = celMat(0x1A1829, { unlit: true });

    const legs = addMirror(body, () => new THREE.CapsuleGeometry(0.088, 0.14, 6, 10), blueMat, { pos: [0.16, 0.16, 0.04], rot: [0.05, 0, 0] });
    buildTurtleShell(body, 0x8C4326, 0xF8FAFC, 0xFDE6A4, {
      y: 0.52, z: -0.05, rx: 0.32, ry: 0.36, rz: 0.25, bellyZ: 0.10, bellyRx: 0.27, bellyRy: 0.31
    });

    addPart(body, new THREE.SphereGeometry(0.28, 20, 16), blueMat, { pos: [0, 1.00, 0.06], scale: [1.0, 0.98, 1.04] });
    const ears = [];
    for (const s of [-1, 1]) {
      const ear = new THREE.Group();
      ear.position.set(s * 0.22, 1.08, 0.0);
      ear.rotation.set(0.18, s * 0.32, -s * 0.25);
      addPart(ear, new THREE.ConeGeometry(0.09, 0.30, 8), fluffMat, {
        pos: [s * 0.08, 0.08, -0.08], rot: [-0.85, 0, -s * 0.55], scale: [0.55, 1, 1.1]
      });
      body.add(ear);
      ears.push(ear);
    }

    addExpressiveEyes(body, {
      x: 0.115, y: 1.03, z: 0.31, radius: 0.056,
      irisColor: 0x7C2D12, scleraColor: 0xFFFFFF, pupilColor: 0x260E06,
      browAngle: 0.18, browColor: 0x1D4ED8, scale: [0.98, 1.14, 0.52]
    });
    addSmileArc(body, 0.90, 0.32, darkMat, 0.08, 0.012);
    addPart(body, new THREE.ConeGeometry(0.018, 0.045, 6), clawMat, { pos: [0.055, 0.92, 0.33], rot: [Math.PI, 0, 0], outline: false, castShadow: false });

    const arms = addMirror(body, () => new THREE.CapsuleGeometry(0.072, 0.17, 6, 10), blueMat, { pos: [0.30, 0.62, 0.12], rot: [0.38, 0, -0.52] });

    const tail = new THREE.Group();
    tail.position.set(0, 0.32, -0.25);
    const tailGeo = createTaperedTubeGeometry([
      new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0.10, -0.22),
      new THREE.Vector3(0, 0.36, -0.34), new THREE.Vector3(0, 0.58, -0.22)
    ], 20, 0.10, 0.14, 10);
    addPart(tail, tailGeo, fluffTintMat);
    addPart(tail, new THREE.SphereGeometry(0.16, 12, 10), fluffMat, { pos: [0, 0.52, -0.26], scale: [0.95, 1.18, 1.1] });
    addPart(tail, new THREE.SphereGeometry(0.13, 12, 10), fluffMat, { pos: [0, 0.34, -0.35], scale: [0.9, 1.0, 1.0] });
    body.add(tail);
    recordBasePose(tail);
    animParts.tail = tail;

    registerAnimLimbs(animParts, { armL: arms[0], armR: arms[1], legL: legs[0], legR: legs[1], earL: ears[0], earR: ears[1] });
    return { group, animParts, animStyle: 'normal', baseHeight: 1.32 };
  }

  // #9 거북왕 (Blastoise)
  function buildBlastoise() {
    const { group, body, animParts } = makeBaseRig('Blastoise3D');
    const blueMat = celMat(0x3B7AC7), steelMat = celMat(0x94A3B8), collarMat = celMat(0xCBD5E1);
    const muzzleMat = celMat(0x1E293B, { unlit: true }), clawMat = celMat(0xF8FAFC);
    const jawMat = celMat(0xF4DC9A), darkMat = celMat(0x1A1829, { unlit: true });

    const legs = addMirror(body, () => new THREE.CylinderGeometry(0.125, 0.135, 0.34, 12), blueMat, { pos: [0.22, 0.17, 0.05] });
    for (const leg of legs) {
      for (const c of [-0.045, 0, 0.045]) {
        addPart(leg, new THREE.ConeGeometry(0.024, 0.06, 6), clawMat, {
          pos: [c, -0.14, 0.13], rot: [1.35, 0, 0], outline: false, castShadow: false
        });
      }
    }

    buildTurtleShell(body, 0x7A3A1E, 0xF8FAFC, 0xF4DC9A, {
      y: 0.66, z: -0.06, rx: 0.44, ry: 0.46, rz: 0.34, bellyZ: 0.14, bellyRx: 0.38, bellyRy: 0.40
    });

    // 양어깨 트윈 물대포 캐논
    for (const s of [-1, 1]) {
      const cannon = new THREE.Group();
      cannon.position.set(s * 0.27, 1.04, -0.04);
      cannon.rotation.set(0.58, s * 0.14, -s * 0.18);
      addPart(cannon, new THREE.CylinderGeometry(0.072, 0.088, 0.38, 12), steelMat, { pos: [0, 0.16, 0] });
      addPart(cannon, new THREE.TorusGeometry(0.084, 0.022, 8, 14), collarMat, { pos: [0, 0.04, 0], rot: [Math.PI / 2, 0, 0], outline: false });
      addPart(cannon, new THREE.CylinderGeometry(0.052, 0.052, 0.04, 10), muzzleMat, { pos: [0, 0.35, 0], outline: false, castShadow: false });
      body.add(cannon);
    }

    addPart(body, new THREE.SphereGeometry(0.29, 18, 14), blueMat, { pos: [0, 1.18, 0.12], scale: [1.06, 0.94, 1.06] });
    addPart(body, new THREE.SphereGeometry(0.16, 12, 10), jawMat, { pos: [0, 1.07, 0.26], scale: [1.12, 0.62, 0.85] });
    const ears = addMirror(body, () => new THREE.ConeGeometry(0.055, 0.13, 8), blueMat, { pos: [0.22, 1.35, 0.04], rot: [-0.25, 0, -0.45] });

    addExpressiveEyes(body, {
      x: 0.125, y: 1.22, z: 0.38, radius: 0.054,
      irisColor: 0x7C2D12, scleraColor: 0xFFFFFF, pupilColor: 0x1E1B4B,
      browAngle: 0.26, browColor: 0x1E3A8A, scale: [1.04, 0.96, 0.52]
    });
    addSmileArc(body, 1.09, 0.39, darkMat, 0.09, 0.014);

    const arms = addMirror(body, () => new THREE.CapsuleGeometry(0.105, 0.22, 6, 10), blueMat, { pos: [0.44, 0.78, 0.14], rot: [0.35, 0, -0.58] });
    const tail = new THREE.Group();
    tail.position.set(0, 0.34, -0.34);
    addPart(tail, new THREE.ConeGeometry(0.11, 0.28, 10), blueMat, { pos: [0, -0.04, -0.10], rot: [-1.25, 0, 0] });
    body.add(tail);
    recordBasePose(tail);
    animParts.tail = tail;

    registerAnimLimbs(animParts, { armL: arms[0], armR: arms[1], legL: legs[0], legR: legs[1], earL: ears[0], earR: ears[1] });
    return { group, animParts, animStyle: 'normal', baseHeight: 1.56 };
  }

  return { 1: buildBulbasaur, 2: buildIvysaur, 3: buildVenusaur, 7: buildSquirtle, 8: buildWartortle, 9: buildBlastoise };
}
