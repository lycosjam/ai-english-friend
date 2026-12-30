/* =========================================================
   js/world/pokemon-arena/arena-stadium.js · 스타디움 3D 무대·조명·관중석·서치라이트·포켓몬 스탠드 빌더
   ========================================================= */
import * as THREE from '../../../vendor/three.module.js';
import {
  PK_SKY_VERT,
  PK_SKY_FRAG,
  PK_STAND_VERT,
  PK_STAND_FRAG,
  pkMakeTurfTexture,
  pkMakeCrowdTexture,
  pkMakeScoreboardTexture,
  pkMakeMagicCircleTexture,
  pkMakeBokehTexture,
  pkMakeSoftShadowTexture,
  pkMakeFallbackSpriteTexture
} from './arena-textures.js?v=20261230a';

const WorldApp = (window.WorldApp = window.WorldApp || {});

export function buildSkyAndLights(stage) {
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(48, 24, 16),
    new THREE.ShaderMaterial({
      vertexShader: PK_SKY_VERT,
      fragmentShader: PK_SKY_FRAG,
      side: THREE.BackSide,
      depthWrite: false
    })
  );
  stage.root.add(sky);

  stage.partnerLight = new THREE.PointLight(stage.partnerEl.num, 2.2, 11);
  stage.partnerLight.position.set(-2.1, 2.0, 2.6);
  stage.enemyLight = new THREE.PointLight(stage.enemyEl.num, 2.4, 12);
  stage.enemyLight.position.set(2.2, 2.2, -2.0);
  stage.impactLight = new THREE.PointLight(0xFEF08A, 0, 14);
  stage.impactLight.position.set(2.2, 1.8, -1.8);
  stage.stadiumRimLight = new THREE.DirectionalLight(0x7DD3FC, 0.72);
  stage.stadiumRimLight.position.set(-8, 10, -10);
  stage.root.add(stage.partnerLight, stage.enemyLight, stage.impactLight, stage.stadiumRimLight);
}

export function buildStadiumFloorAndStands(stage) {
  const turfTex = pkMakeTurfTexture();
  const turf = new THREE.Mesh(
    new THREE.CylinderGeometry(8.6, 9.1, 0.55, 48),
    new THREE.MeshStandardMaterial({ map: turfTex, roughness: 0.76, metalness: 0.04 })
  );
  turf.position.y = -0.275;
  turf.receiveShadow = true;
  stage.root.add(turf);

  const centerCircle = new THREE.Mesh(
    new THREE.RingGeometry(1.52, 1.66, 48),
    new THREE.MeshBasicMaterial({ color: 0xFFFFFF, side: THREE.DoubleSide, transparent: true, opacity: 0.92 })
  );
  centerCircle.rotation.x = -Math.PI / 2;
  centerCircle.position.y = 0.012;
  stage.root.add(centerCircle);

  const goldRim = new THREE.Mesh(
    new THREE.TorusGeometry(8.66, 0.16, 12, 64),
    new THREE.MeshStandardMaterial({
      color: 0xFACC15,
      metalness: 0.78,
      roughness: 0.22,
      emissive: 0xB45309,
      emissiveIntensity: 0.35
    })
  );
  goldRim.rotation.x = Math.PI / 2;
  goldRim.position.y = 0.05;
  stage.root.add(goldRim);

  const apron = new THREE.Mesh(
    new THREE.CylinderGeometry(10.6, 11.2, 0.5, 48),
    new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.65, metalness: 0.32 })
  );
  apron.position.y = -0.42;
  apron.receiveShadow = true;
  stage.root.add(apron);

  const crowdTex = pkMakeCrowdTexture();
  const standWall = new THREE.Mesh(
    new THREE.CylinderGeometry(12.2, 10.6, 4.8, 40, 1, true),
    new THREE.MeshStandardMaterial({
      map: crowdTex,
      roughness: 0.7,
      metalness: 0.12,
      side: THREE.BackSide
    })
  );
  standWall.position.y = 2.15;
  stage.root.add(standWall);

  const fenceRing = new THREE.Mesh(
    new THREE.TorusGeometry(10.35, 0.11, 8, 56),
    new THREE.MeshStandardMaterial({ color: 0x38BDF8, emissive: 0x0284C7, emissiveIntensity: 0.55, metalness: 0.5, roughness: 0.25 })
  );
  fenceRing.rotation.x = Math.PI / 2;
  fenceRing.position.y = 0.52;
  const roofRing = new THREE.Mesh(
    new THREE.TorusGeometry(12.2, 0.42, 10, 56),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.62, roughness: 0.3 })
  );
  roofRing.rotation.x = Math.PI / 2;
  roofRing.position.y = 4.65;
  stage.root.add(fenceRing, roofRing);

  const ledGroup = new THREE.Group();
  ledGroup.position.set(1.6, 4.35, -10.8);
  ledGroup.rotation.y = -0.22;
  ledGroup.scale.setScalar(0.84);

  const bezel = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 3.2, 0.45),
    new THREE.MeshStandardMaterial({ color: 0x0F172A, metalness: 0.75, roughness: 0.25 })
  );
  const trim = new THREE.Mesh(
    new THREE.BoxGeometry(7.45, 3.45, 0.32),
    new THREE.MeshStandardMaterial({ color: 0xFACC15, emissive: 0xD97706, emissiveIntensity: 0.4, metalness: 0.8, roughness: 0.2 })
  );
  trim.position.z = -0.05;
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(6.7, 2.75),
    new THREE.MeshBasicMaterial({ map: pkMakeScoreboardTexture() })
  );
  screen.position.z = 0.24;
  const pillarL = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.24, 3.6, 10),
    new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.6, roughness: 0.35 })
  );
  pillarL.position.set(-2.4, -3.1, 0);
  const pillarR = pillarL.clone();
  pillarR.position.x = 2.4;
  ledGroup.add(bezel, trim, screen, pillarL, pillarR);
  stage.root.add(ledGroup);
}

export function buildSearchlights(stage) {
  const towerCoords = [
    { x: -9.6, z: -7.8, col: 0xFEF9C3, aimX: 1.6, aimZ: -1.6 },
    { x: 9.6, z: -7.8, col: 0x7DD3FC, aimX: -1.2, aimZ: 1.4 },
    { x: -9.2, z: 6.4, col: 0xBAE6FD, aimX: 1.8, aimZ: -2.0 },
    { x: 9.2, z: 6.4, col: 0xFEF08A, aimX: -1.5, aimZ: 1.6 }
  ];

  towerCoords.forEach((tc, idx) => {
    const tower = new THREE.Group();
    tower.position.set(tc.x, 0, tc.z);

    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.36, 8.2, 10),
      new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.65, roughness: 0.32 })
    );
    pole.position.y = 4.1;
    const head = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 0.72, 0.55),
      new THREE.MeshStandardMaterial({ color: 0xFEF08A, emissive: tc.col, emissiveIntensity: 0.9 })
    );
    head.position.y = 8.3;
    head.lookAt(0, 0, 0);
    tower.add(pole, head);
    stage.root.add(tower);

    const beamPivot = new THREE.Group();
    beamPivot.position.set(tc.x, 8.1, tc.z);
    const beamGeo = new THREE.ConeGeometry(2.65, 15.5, 24, 1, true);
    beamGeo.translate(0, -7.75, 0);
    const beamMat = new THREE.MeshBasicMaterial({
      color: tc.col,
      transparent: true,
      opacity: 0.11,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const beamMesh = new THREE.Mesh(beamGeo, beamMat);
    beamPivot.add(beamMesh);

    const dir = new THREE.Vector3(tc.aimX - tc.x, -8.1, tc.aimZ - tc.z).normalize();
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
    beamPivot.quaternion.copy(quat);

    stage.root.add(beamPivot);
    stage.searchlights.push({
      pivot: beamPivot,
      baseQuat: quat.clone(),
      phase: idx * 1.57,
      mat: beamMat
    });
  });
}

export function buildBokehParticles(stage) {
  const count = 40;
  const positions = new Float32Array(count * 3);
  stage.bokehMeta = [];
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 1.2 + Math.random() * 7.4;
    const x = Math.cos(angle) * radius;
    const y = 0.4 + Math.random() * 5.6;
    const z = Math.sin(angle) * radius;
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
    stage.bokehMeta.push({
      baseX: x,
      baseZ: z,
      speedY: 0.22 + Math.random() * 0.45,
      swayAmp: 0.18 + Math.random() * 0.35,
      phase: Math.random() * Math.PI * 2
    });
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    map: pkMakeBokehTexture(),
    size: 0.46,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true
  });
  stage.bokehPoints = new THREE.Points(geo, mat);
  stage.root.add(stage.bokehPoints);
}

export function createPokemonStand(stage, pokeId, pos, scaleMul, elColor, isEnemy) {
  const dex = WorldApp.pokemonDex;
  const grp = new THREE.Group();
  grp.position.set(pos.x, 0, pos.z);

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(1.05 * scaleMul, 28),
    new THREE.MeshBasicMaterial({
      map: pkMakeSoftShadowTexture(),
      transparent: true,
      depthWrite: false
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.018;
  grp.add(shadow);

  const magicInner = new THREE.Mesh(
    new THREE.PlaneGeometry(2.35 * scaleMul, 2.35 * scaleMul),
    new THREE.MeshBasicMaterial({
      map: pkMakeMagicCircleTexture(elColor.hex),
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    })
  );
  magicInner.rotation.x = -Math.PI / 2;
  magicInner.position.y = 0.032;
  grp.add(magicInner);

  const ringOuterGroup = new THREE.Group();
  ringOuterGroup.position.y = 0.055;
  const torusOuter = new THREE.Mesh(
    new THREE.TorusGeometry(1.12 * scaleMul, 0.042, 10, 44),
    new THREE.MeshStandardMaterial({
      color: elColor.num,
      emissive: elColor.num,
      emissiveIntensity: 0.95,
      roughness: 0.2,
      metalness: 0.45
    })
  );
  torusOuter.rotation.x = Math.PI / 2;
  const ringGlowFlat = new THREE.Mesh(
    new THREE.RingGeometry(0.95 * scaleMul, 1.24 * scaleMul, 40),
    new THREE.MeshBasicMaterial({
      color: elColor.num,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    })
  );
  ringGlowFlat.rotation.x = -Math.PI / 2;
  ringOuterGroup.add(torusOuter, ringGlowFlat);

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.065 * scaleMul, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xFFFFFF })
    );
    orb.position.set(Math.cos(a) * 1.12 * scaleMul, 0.04, Math.sin(a) * 1.12 * scaleMul);
    ringOuterGroup.add(orb);
  }
  grp.add(ringOuterGroup);

  const fallbackTex = pkMakeFallbackSpriteTexture(elColor.hex);
  const uniforms = {
    uMap: { value: fallbackTex },
    uTime: { value: 0 },
    uFlash: { value: 0 },
    uHitWobble: { value: 0 },
    uAbsorb: { value: 0 },
    uElementColor: { value: new THREE.Color(elColor.num) }
  };
  const mat = new THREE.ShaderMaterial({
    vertexShader: PK_STAND_VERT,
    fragmentShader: PK_STAND_FRAG,
    uniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  const planeSize = 2.05 * scaleMul;
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(planeSize, planeSize, 8, 12), mat);
  const baseY = planeSize * 0.51;
  plane.position.y = baseY;

  const spritePivot = new THREE.Group();
  spritePivot.add(plane);
  grp.add(spritePivot);

  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin('anonymous');
  const homeUrl = dex && dex.pokeHomeArtUrl
    ? dex.pokeHomeArtUrl(pokeId)
    : `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/home/${pokeId}.png`;
  const artUrl = dex && dex.pokeArtUrl
    ? dex.pokeArtUrl(pokeId)
    : `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokeId}.png`;

  const applyTex = (tex) => {
    if (stage.disposed) { tex.dispose(); return; }
    tex.colorSpace = THREE.SRGBColorSpace;
    uniforms.uMap.value = tex;
    fallbackTex.dispose();
  };
  loader.load(
    homeUrl,
    applyTex,
    undefined,
    () => {
      loader.load(artUrl, applyTex, undefined, () => {});
    }
  );

  return {
    group: grp,
    spritePivot,
    plane,
    mat,
    uniforms,
    shadow,
    magicInner,
    ringOuterGroup,
    baseX: pos.x,
    baseZ: pos.z,
    baseY,
    scaleMul,
    isEnemy,
    phaseOffset: isEnemy ? 1.5 : 0
  };
}

export function buildPokemonStands(stage) {
  stage.partnerStand = stage._createPokemonStand(
    stage.partnerId,
    { x: -2.1, z: 2.2 },
    1.3,
    stage.partnerEl,
    false
  );
  const enemyScale = stage.isBoss ? 1.45 : 1.15;
  stage.enemyStand = stage._createPokemonStand(
    stage.enemyId,
    { x: 2.2, z: -2.4 },
    enemyScale,
    stage.enemyEl,
    true
  );
  stage.root.add(stage.partnerStand.group, stage.enemyStand.group);
}
