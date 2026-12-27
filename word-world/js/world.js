(function () {
  "use strict";

  const STORAGE_KEY = "word_world_3d_b02_v1";
  const DATA = window.WORLD_DATA;

  // ===== State =====
  let state = loadState();
  let activeQuizWord = null;
  let activeTriggerWord = null;
  let currentWbFilter = "all";

  function defaultState() {
    const statuses = {};
    DATA.words.forEach((w) => {
      statuses[w.id] = "new";
    });
    return {
      stage: 1,
      statuses
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      return {
        stage: parsed.stage || 1,
        statuses: Object.assign(base.statuses, parsed.statuses || {})
      };
    } catch (e) {
      return defaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  // ===== TTS & Toast =====
  function speak(text) {
    if (!("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "en-US";
      u.rate = 0.92;
      u.pitch = 1.05;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add("hidden"), 2300);
  }

  // ===== Three.js Core Setup =====
  const container = document.getElementById("canvas-container");
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87ceeb);
  scene.fog = new THREE.FogExp2(0x87ceeb, 0.0115);

  const camera = new THREE.PerspectiveCamera(
    52,
    window.innerWidth / window.innerHeight,
    0.1,
    180
  );

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;
  container.appendChild(renderer.domElement);

  // Lights
  const hemiLight = new THREE.HemisphereLight(0xdff4ff, 0x4f8a5b, 0.78);
  hemiLight.position.set(0, 40, 0);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff6e0, 0.95);
  sunLight.position.set(22, 34, 18);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 90;
  const d = 26;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  // ===== World Environment (B02 숲과 바다 섬) =====
  const ISLAND_RADIUS = 16.2;

  // Ocean
  const oceanGeo = new THREE.CircleGeometry(95, 48);
  const oceanMat = new THREE.MeshStandardMaterial({
    color: 0x2aa8e0,
    roughness: 0.25,
    metalness: 0.1
  });
  const ocean = new THREE.Mesh(oceanGeo, oceanMat);
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.y = -0.65;
  ocean.receiveShadow = true;
  scene.add(ocean);

  // Foam ring
  const foamGeo = new THREE.RingGeometry(18.0, 19.3, 48);
  const foamMat = new THREE.MeshBasicMaterial({
    color: 0xe6f8ff,
    transparent: true,
    opacity: 0.55,
    side: THREE.DoubleSide
  });
  const foamRing = new THREE.Mesh(foamGeo, foamMat);
  foamRing.rotation.x = -Math.PI / 2;
  foamRing.position.y = -0.6;
  scene.add(foamRing);

  // Sand Beach
  const beachGeo = new THREE.CylinderGeometry(17.8, 19.2, 0.8, 40);
  const beachMat = new THREE.MeshStandardMaterial({ color: 0xf4d8a8, roughness: 0.9 });
  const beach = new THREE.Mesh(beachGeo, beachMat);
  beach.position.y = -0.5;
  beach.receiveShadow = true;
  scene.add(beach);

  // Grass Island Top
  const grassGeo = new THREE.CylinderGeometry(15.2, 16.0, 0.55, 40);
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x62c36c, roughness: 0.85 });
  const grass = new THREE.Mesh(grassGeo, grassMat);
  grass.position.y = -0.22;
  grass.receiveShadow = true;
  scene.add(grass);

  // Stepping stone path
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xd8dce0, roughness: 0.9 });
  const pathCoords = [
    [0, 0], [0, 2.2], [0, 4.4], [-2.2, 1.5], [-4.2, 1.5],
    [2.4, 0.5], [4.6, 1.0], [0, -2.5], [0, -4.6], [2.2, -3.2]
  ];
  pathCoords.forEach(([px, pz]) => {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.7, 0.12, 8), stoneMat);
    st.position.set(px, 0.05, pz);
    st.receiveShadow = true;
    scene.add(st);
  });

  // Helper: Low-Poly Pine Tree
  function createPineTree(x, z, scale = 1) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24 * scale, 0.34 * scale, 1.4 * scale, 7),
      new THREE.MeshStandardMaterial({ color: 0x7c4a21, roughness: 0.9 })
    );
    trunk.position.y = 0.7 * scale;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    g.add(trunk);

    const leafMat = new THREE.MeshStandardMaterial({ color: 0x2d8a4e, roughness: 0.8 });
    const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x39a35f, roughness: 0.8 });
    const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.35 * scale, 1.9 * scale, 7), leafMat);
    c1.position.y = 2.0 * scale;
    c1.castShadow = true;
    g.add(c1);

    const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.0 * scale, 1.6 * scale, 7), leafMat2);
    c2.position.y = 3.1 * scale;
    c2.castShadow = true;
    g.add(c2);

    g.position.set(x, 0, z);
    scene.add(g);
    return g;
  }

  // Helper: Round Tree
  function createRoundTree(x, z, scale = 1) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22 * scale, 0.32 * scale, 1.5 * scale, 7),
      new THREE.MeshStandardMaterial({ color: 0x8d5524, roughness: 0.9 })
    );
    trunk.position.y = 0.75 * scale;
    trunk.castShadow = true;
    g.add(trunk);

    const crown = new THREE.Mesh(
      new THREE.DodecahedronGeometry(1.2 * scale, 0),
      new THREE.MeshStandardMaterial({ color: 0x45b864, roughness: 0.8 })
    );
    crown.position.y = 2.15 * scale;
    crown.castShadow = true;
    g.add(crown);

    g.position.set(x, 0, z);
    scene.add(g);
    return g;
  }

  // Decorative Trees & Rocks
  createPineTree(-11.5, -1.8, 1.05);
  createRoundTree(-12.0, 5.2, 0.95);
  createRoundTree(-6.0, 10.5, 1.0);
  createPineTree(2.8, -11.5, 1.15);
  createRoundTree(12.2, -1.2, 0.9);
  createPineTree(1.2, 11.2, 0.95);
  createRoundTree(-5.2, -10.8, 1.1);

  // Drifting 3D Clouds
  const clouds = [];
  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
  for (let i = 0; i < 6; i++) {
    const cg = new THREE.Group();
    const p1 = new THREE.Mesh(new THREE.SphereGeometry(1.3, 10, 8), cloudMat);
    const p2 = new THREE.Mesh(new THREE.SphereGeometry(1.0, 10, 8), cloudMat);
    p2.position.set(1.1, -0.2, 0.1);
    const p3 = new THREE.Mesh(new THREE.SphereGeometry(0.95, 10, 8), cloudMat);
    p3.position.set(-1.1, -0.25, -0.1);
    cg.add(p1, p2, p3);
    cg.position.set(-22 + i * 9, 10.5 + (i % 3) * 1.4, -18 + (i % 2) * 16);
    scene.add(cg);
    clouds.push(cg);
  }

  // ===== 3D Explorer Character =====
  const player = new THREE.Group();
  scene.add(player);

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xffd5b8, roughness: 0.7 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0x3182f6, roughness: 0.6 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x2b3a55, roughness: 0.7 });
  const capMat = new THREE.MeshStandardMaterial({ color: 0xff6b35, roughness: 0.5 });
  const packMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.6 });

  const bodyMesh = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.72, 0.38), shirtMat);
  bodyMesh.position.y = 0.96;
  bodyMesh.castShadow = true;
  player.add(bodyMesh);

  const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, 0.24), packMat);
  backpack.position.set(0, 0.98, -0.28);
  backpack.castShadow = true;
  player.add(backpack);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 12), skinMat);
  head.position.y = 1.62;
  head.castShadow = true;
  player.add(head);

  const capTop = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), capMat);
  capTop.position.y = 1.68;
  capTop.castShadow = true;
  player.add(capTop);

  const capVisor = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.07, 0.32), capMat);
  capVisor.position.set(0, 1.72, 0.32);
  player.add(capVisor);

  // Eyes
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x191f28 });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), eyeMat);
  eyeL.position.set(-0.12, 1.62, 0.32);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.12;
  player.add(eyeL, eyeR);

  // Limbs
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.55, 0.22), pantsMat);
  legL.position.set(-0.16, 0.32, 0);
  legL.castShadow = true;
  const legR = legL.clone();
  legR.position.x = 0.16;
  player.add(legL, legR);

  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.54, 0.18), skinMat);
  armL.position.set(-0.42, 0.98, 0);
  armL.castShadow = true;
  const armR = armL.clone();
  armR.position.x = 0.42;
  player.add(armL, armR);

  let playerPos = new THREE.Vector3(0, 0, 2.5);
  let playerYaw = Math.PI;
  let playerVelY = 0;
  let isJumping = false;
  let walkCycle = 0;
  player.position.copy(playerPos);

  // ===== Stage 1, 2, 3 World Objects =====
  const clickableMeshes = [];
  const wordVisuals = {}; // wordId -> { group, sprite, ring, gimmickObj }
  const stage2Group = new THREE.Group();
  const stage3Group = new THREE.Group();
  scene.add(stage2Group);
  scene.add(stage3Group);

  const gimmickRefs = {};

  function buildStage1Words() {
    DATA.words
      .filter((w) => w.stage === 1)
      .forEach((w) => {
        const g = new THREE.Group();
        g.position.set(w.pos[0], 0, w.pos[2]);

        const status = state.statuses[w.id] || "new";

        // 3D Glowing Pedestal Ring
        const ringGeo = new THREE.RingGeometry(0.65, 0.92, 24);
        const ringMat = new THREE.MeshBasicMaterial({
          color: statusColor(status),
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.78
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.09;
        g.add(ring);

        // 2.5D Billboard Sticker Sprite
        const tex = window.StickerFactory.getTexture(w, status);
        const spMat = new THREE.SpriteMaterial({ map: tex, transparent: true });
        const sprite = new THREE.Sprite(spMat);
        sprite.scale.set(1.9, 2.2, 1);
        sprite.position.y = 1.55;
        sprite.userData = { wordId: w.id, kind: "sticker" };
        g.add(sprite);

        clickableMeshes.push(sprite);
        scene.add(g);
        wordVisuals[w.id] = { group: g, sprite, ring, baseY: 1.55 };
      });
  }

  function buildStage2Gimmicks() {
    // 1. Wooden Fence (jump)
    const fenceW = DATA.words.find((w) => w.id === "w_jump");
    const fenceGroup = new THREE.Group();
    fenceGroup.position.set(fenceW.pos[0], 0, fenceW.pos[2]);
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x9c6644, roughness: 0.85 });
    for (let dx of [-1.4, 0, 1.4]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.3, 0.24), woodMat);
      post.position.set(dx, 0.65, 0);
      post.castShadow = true;
      fenceGroup.add(post);
    }
    for (let dy of [0.45, 0.95]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.16, 0.12), woodMat);
      rail.position.set(0, dy, 0);
      rail.castShadow = true;
      fenceGroup.add(rail);
    }
    stage2Group.add(fenceGroup);
    gimmickRefs.fence = fenceGroup;

    // 2. Sparkling Pond (swim)
    const pondW = DATA.words.find((w) => w.id === "w_swim");
    const pondGroup = new THREE.Group();
    pondGroup.position.set(pondW.pos[0], 0, pondW.pos[2]);
    const pondWater = new THREE.Mesh(
      new THREE.CylinderGeometry(2.5, 2.5, 0.16, 24),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.2, metalness: 0.1 })
    );
    pondWater.position.y = 0.06;
    pondGroup.add(pondWater);
    const lilyMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.7 });
    const lily1 = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.05, 12), lilyMat);
    lily1.position.set(-0.9, 0.16, 0.6);
    const lily2 = lily1.clone();
    lily2.position.set(1.0, 0.16, -0.7);
    pondGroup.add(lily1, lily2);
    stage2Group.add(pondGroup);
    gimmickRefs.pond = pondGroup;

    // 3. Giant Boulder (small)
    const rockW = DATA.words.find((w) => w.id === "w_small");
    const rockGroup = new THREE.Group();
    rockGroup.position.set(rockW.pos[0], 0, rockW.pos[2]);
    const giantRock = new THREE.Mesh(
      new THREE.DodecahedronGeometry(1.85, 0),
      new THREE.MeshStandardMaterial({ color: 0x7c8594, roughness: 0.92 })
    );
    giantRock.position.y = 1.45;
    giantRock.castShadow = true;
    rockGroup.add(giantRock);
    stage2Group.add(rockGroup);
    gimmickRefs.giant_rock = giantRock;

    // 4. Glowing Ice Wall (hot)
    const iceW = DATA.words.find((w) => w.id === "w_hot");
    const iceGroup = new THREE.Group();
    iceGroup.position.set(iceW.pos[0], 0, iceW.pos[2]);
    const iceWall = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 2.4, 0.9),
      new THREE.MeshStandardMaterial({
        color: 0x7dd3fc,
        emissive: 0x0284c7,
        emissiveIntensity: 0.25,
        roughness: 0.15,
        transparent: true,
        opacity: 0.84
      })
    );
    iceWall.position.y = 1.2;
    iceWall.castShadow = true;
    iceGroup.add(iceWall);
    stage2Group.add(iceGroup);
    gimmickRefs.ice_wall = iceWall;

    // 5. Sad Bear NPC (happy)
    const bearW = DATA.words.find((w) => w.id === "w_happy");
    const bearGroup = new THREE.Group();
    bearGroup.position.set(bearW.pos[0], 0, bearW.pos[2]);
    const furMat = new THREE.MeshStandardMaterial({ color: 0x8d5524, roughness: 0.85 });
    const bearBody = new THREE.Mesh(new THREE.SphereGeometry(0.85, 14, 12), furMat);
    bearBody.position.y = 0.85;
    bearBody.castShadow = true;
    const bearHead = new THREE.Mesh(new THREE.SphereGeometry(0.6, 14, 12), furMat);
    bearHead.position.y = 1.85;
    bearHead.castShadow = true;
    const earL = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), furMat);
    earL.position.set(-0.42, 2.32, 0);
    const earR = earL.clone();
    earR.position.x = 0.42;

    // Raincloud above bear
    const rainCloud = new THREE.Group();
    const darkCloudMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 });
    const rc1 = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), darkCloudMat);
    const rc2 = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 8), darkCloudMat);
    rc2.position.set(0.38, -0.05, 0);
    const rc3 = rc2.clone();
    rc3.position.x = -0.38;
    rainCloud.add(rc1, rc2, rc3);
    rainCloud.position.y = 3.1;

    bearGroup.add(bearBody, bearHead, earL, earR, rainCloud);
    stage2Group.add(bearGroup);
    gimmickRefs.sad_bear = { group: bearGroup, rainCloud };

    // Floating indicator rings for Stage 2 gimmicks
    DATA.words
      .filter((w) => w.stage === 2)
      .forEach((w) => {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(1.4, 1.75, 28),
          new THREE.MeshBasicMaterial({
            color: statusColor(state.statuses[w.id] || "new"),
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.65
          })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(w.pos[0], 0.1, w.pos[2]);
        stage2Group.add(ring);
        wordVisuals[w.id] = { ring };
      });
  }

  function buildStage3Prepositions() {
    // 1. Big Pine Tree + Hidden Star BEHIND it
    const wBehind = DATA.words.find((w) => w.id === "w_behind");
    const bigTree = createPineTree(wBehind.landmarkPos[0], wBehind.landmarkPos[2], 1.75);
    stage3Group.add(bigTree);

    const starMesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.58, 0),
      new THREE.MeshStandardMaterial({
        color: 0xffd43b,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.45,
        roughness: 0.25,
        metalness: 0.4
      })
    );
    starMesh.position.set(wBehind.pos[0], wBehind.pos[1], wBehind.pos[2]);
    starMesh.castShadow = true;
    starMesh.userData = { wordId: wBehind.id, kind: "treasure" };
    stage3Group.add(starMesh);
    clickableMeshes.push(starMesh);
    wordVisuals[wBehind.id] = { treasure: starMesh, baseY: wBehind.pos[1] };

    // 2. Wooden Bridge + Golden Key UNDER it
    const wUnder = DATA.words.find((w) => w.id === "w_under");
    const bridgeGroup = new THREE.Group();
    bridgeGroup.position.set(wUnder.landmarkPos[0], 0, wUnder.landmarkPos[2]);
    const bWood = new THREE.MeshStandardMaterial({ color: 0xa47148, roughness: 0.85 });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.25, 2.2), bWood);
    deck.position.y = 1.45;
    deck.castShadow = true;
    bridgeGroup.add(deck);
    for (let sx of [-1.8, 1.8]) {
      for (let sz of [-0.9, 0.9]) {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.5, 0.3), bWood);
        pillar.position.set(sx, 0.75, sz);
        pillar.castShadow = true;
        bridgeGroup.add(pillar);
      }
    }
    stage3Group.add(bridgeGroup);

    const keyMesh = new THREE.Mesh(
      new THREE.TorusGeometry(0.38, 0.14, 10, 18),
      new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xd97706,
        emissiveIntensity: 0.45,
        metalness: 0.6,
        roughness: 0.2
      })
    );
    keyMesh.position.set(wUnder.pos[0], wUnder.pos[1], wUnder.pos[2]);
    keyMesh.userData = { wordId: wUnder.id, kind: "treasure" };
    stage3Group.add(keyMesh);
    clickableMeshes.push(keyMesh);
    wordVisuals[wUnder.id] = { treasure: keyMesh, baseY: wUnder.pos[1] };

    // 3. Tall Flat Rock + Treasure Box ON it
    const wOn = DATA.words.find((w) => w.id === "w_on");
    const tallRock = new THREE.Mesh(
      new THREE.CylinderGeometry(1.5, 2.0, 2.1, 8),
      new THREE.MeshStandardMaterial({ color: 0x868e96, roughness: 0.9 })
    );
    tallRock.position.set(wOn.landmarkPos[0], 1.05, wOn.landmarkPos[2]);
    tallRock.castShadow = true;
    tallRock.receiveShadow = true;
    stage3Group.add(tallRock);

    const boxMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.72, 0.72),
      new THREE.MeshStandardMaterial({
        color: 0xd97706,
        emissive: 0x92400e,
        emissiveIntensity: 0.3,
        roughness: 0.4
      })
    );
    boxMesh.position.set(wOn.pos[0], wOn.pos[1], wOn.pos[2]);
    boxMesh.castShadow = true;
    boxMesh.userData = { wordId: wOn.id, kind: "treasure" };
    stage3Group.add(boxMesh);
    clickableMeshes.push(boxMesh);
    wordVisuals[wOn.id] = { treasure: boxMesh, baseY: wOn.pos[1] };
  }

  function statusColor(status) {
    if (status === "mastered") return 0x00c471;
    if (status === "wrong") return 0xff9f0a;
    return 0x3182f6;
  }

  // ===== 3D Confetti / Magic Particles =====
  const particles = [];
  function spawnBurst(pos, colorHex = 0xffd43b, count = 24) {
    const geo = new THREE.BoxGeometry(0.18, 0.18, 0.18);
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? colorHex : 0x3182f6 });
      const m = new THREE.Mesh(geo, mat);
      m.position.copy(pos);
      m.position.y += 0.8;
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.0 + Math.random() * 3.5;
      scene.add(m);
      particles.push({
        mesh: m,
        vx: Math.cos(angle) * speed,
        vy: 3.5 + Math.random() * 4.0,
        vz: Math.sin(angle) * speed,
        life: 1.0
      });
    }
  }

  // ===== Visual Refresh =====
  function refreshWorldVisuals() {
    stage2Group.visible = state.stage >= 2;
    stage3Group.visible = state.stage >= 3;

    // Apply mastered transformations on Stage 2 gimmicks
    if (gimmickRefs.giant_rock) {
      const smallDone = state.statuses["w_small"] === "mastered";
      gimmickRefs.giant_rock.scale.setScalar(smallDone ? 0.28 : 1.0);
      gimmickRefs.giant_rock.position.y = smallDone ? 0.4 : 1.45;
    }
    if (gimmickRefs.ice_wall) {
      const hotDone = state.statuses["w_hot"] === "mastered";
      gimmickRefs.ice_wall.scale.y = hotDone ? 0.08 : 1.0;
      gimmickRefs.ice_wall.position.y = hotDone ? 0.1 : 1.2;
    }
    if (gimmickRefs.sad_bear) {
      const happyDone = state.statuses["w_happy"] === "mastered";
      gimmickRefs.sad_bear.rainCloud.visible = !happyDone;
    }

    // Update stickers & rings
    DATA.words.forEach((w) => {
      const vis = wordVisuals[w.id];
      const st = state.statuses[w.id] || "new";
      if (!vis) return;
      if (vis.ring) vis.ring.material.color.setHex(statusColor(st));
      if (vis.sprite) {
        if (vis.sprite.material.map) vis.sprite.material.map.dispose();
        vis.sprite.material.map = window.StickerFactory.getTexture(w, st);
        vis.sprite.material.needsUpdate = true;
      }
    });

    updateHUD();
  }

  function updateHUD() {
    const masteredCount = DATA.words.filter((w) => state.statuses[w.id] === "mastered").length;
    document.getElementById("progress-text").textContent = `${masteredCount} / ${DATA.words.length}`;

    document.querySelectorAll(".stage-btn").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.stage) === state.stage);
    });

    const m = DATA.stageMissions[state.stage];
    document.getElementById("mission-text").textContent = m.text;
    const dot = document.getElementById("mission-dot");
    dot.className = "mission-dot" + (state.stage === 2 ? " stage2" : state.stage === 3 ? " stage3" : "");
  }

  // ===== Controls: Camera Orbit, Virtual Joystick, Keyboard =====
  let camYaw = 0;
  let camPitch = 0.42;
  let camDist = 11.5;

  const keys = {};
  window.addEventListener("keydown", (e) => {
    keys[e.code] = true;
    if (e.code === "Space") triggerJump();
  });
  window.addEventListener("keyup", (e) => {
    keys[e.code] = false;
  });

  // Virtual Joystick
  const joyZone = document.getElementById("joystick-zone");
  const joyKnob = document.getElementById("joystick-knob");
  let joyActive = false;
  let joyPointerId = null;
  let joyVec = { x: 0, y: 0 };

  function updateJoystick(clientX, clientY) {
    const rect = joyZone.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const maxR = 42;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    joyVec.x = dx / maxR;
    joyVec.y = dy / maxR;
  }

  joyZone.addEventListener("pointerdown", (e) => {
    joyActive = true;
    joyPointerId = e.pointerId;
    joyZone.setPointerCapture(e.pointerId);
    updateJoystick(e.clientX, e.clientY);
  });

  joyZone.addEventListener("pointermove", (e) => {
    if (!joyActive || e.pointerId !== joyPointerId) return;
    updateJoystick(e.clientX, e.clientY);
  });

  function resetJoystick() {
    joyActive = false;
    joyPointerId = null;
    joyVec.x = 0;
    joyVec.y = 0;
    joyKnob.style.transform = "translate(0px, 0px)";
  }
  joyZone.addEventListener("pointerup", resetJoystick);
  joyZone.addEventListener("pointercancel", resetJoystick);

  // Camera Orbit Drag & Raycast Tap
  let dragActive = false;
  let dragMoved = false;
  let dragStart = { x: 0, y: 0 };
  let lastDrag = { x: 0, y: 0 };
  const raycaster = new THREE.Raycaster();
  const pointerNDC = new THREE.Vector2();

  renderer.domElement.addEventListener("pointerdown", (e) => {
    dragActive = true;
    dragMoved = false;
    dragStart = { x: e.clientX, y: e.clientY };
    lastDrag = { x: e.clientX, y: e.clientY };
  });

  window.addEventListener("pointermove", (e) => {
    if (!dragActive) return;
    const dx = e.clientX - lastDrag.x;
    const dy = e.clientY - lastDrag.y;
    if (Math.hypot(e.clientX - dragStart.x, e.clientY - dragStart.y) > 8) {
      dragMoved = true;
    }
    camYaw -= dx * 0.0065;
    camPitch = Math.max(0.18, Math.min(1.12, camPitch + dy * 0.005));
    lastDrag = { x: e.clientX, y: e.clientY };
  });

  window.addEventListener("pointerup", (e) => {
    if (!dragActive) return;
    dragActive = false;
    if (!dragMoved) {
      handleCanvasTap(e.clientX, e.clientY);
    }
  });

  renderer.domElement.addEventListener("wheel", (e) => {
    camDist = Math.max(6.5, Math.min(20, camDist + e.deltaY * 0.008));
  }, { passive: true });

  function handleCanvasTap(clientX, clientY) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNDC, camera);

    const visibleTargets = clickableMeshes.filter((m) => {
      let cur = m;
      while (cur) {
        if (!cur.visible) return false;
        cur = cur.parent;
      }
      return true;
    });

    const hits = raycaster.intersectObjects(visibleTargets, false);
    if (hits.length > 0) {
      const wordId = hits[0].object.userData.wordId;
      const w = DATA.words.find((item) => item.id === wordId);
      if (w) openQuizModal(w);
    }
  }

  function triggerJump() {
    if (!isJumping) {
      isJumping = true;
      playerVelY = 7.6;
    }
  }
  document.getElementById("btn-jump-fab").addEventListener("click", triggerJump);

  // ===== Stage 1 & 3 Quiz Modal =====
  const quizModal = document.getElementById("quiz-modal");
  function openQuizModal(wordObj) {
    activeQuizWord = wordObj;
    speak(wordObj.tts || wordObj.word);

    document.getElementById("quiz-badge").textContent =
      wordObj.stage === 1 ? "STAGE 1 · 명사 수집" : "STAGE 3 · 전치사 숨바꼭질";
    document.getElementById("quiz-sticker-img").src = window.StickerFactory.getIconDataUrl(wordObj.word);
    document.getElementById("quiz-word").textContent = wordObj.word;
    document.getElementById("quiz-sub").textContent =
      wordObj.stage === 3 ? wordObj.hint : "알맞은 뜻을 골라 주민으로 초대하세요";

    const optsWrap = document.getElementById("quiz-options");
    optsWrap.innerHTML = "";
    const shuffled = [...wordObj.options].sort(() => Math.random() - 0.5);
    shuffled.forEach((opt) => {
      const btn = document.createElement("button");
      btn.className = "quiz-opt-btn";
      btn.textContent = opt;
      btn.addEventListener("click", () => handleQuizAnswer(btn, opt, wordObj));
      optsWrap.appendChild(btn);
    });

    quizModal.classList.remove("hidden");
  }

  function handleQuizAnswer(btn, chosen, wordObj) {
    if (chosen === wordObj.meaning) {
      btn.classList.add("correct");
      state.statuses[wordObj.id] = "mastered";
      saveState();
      refreshWorldVisuals();
      spawnBurst(new THREE.Vector3(wordObj.pos[0], 0.5, wordObj.pos[2]), 0x00c471, 26);
      showToast(`정답! '${wordObj.word}' 주민이 섬에 정착했어요`);
      setTimeout(() => quizModal.classList.add("hidden"), 450);
    } else {
      btn.classList.add("wrong");
      state.statuses[wordObj.id] = "wrong";
      saveState();
      refreshWorldVisuals();
      showToast("아쉬워요! 황금 오라로 표시해 두었어요");
    }
  }

  document.getElementById("btn-quiz-tts").addEventListener("click", () => {
    if (activeQuizWord) speak(activeQuizWord.word);
  });
  document.getElementById("btn-quiz-close").addEventListener("click", () => {
    quizModal.classList.add("hidden");
  });

  // ===== Stage 2 Proximity Trigger Bar =====
  const triggerBar = document.getElementById("trigger-bar");
  function checkStage2Proximity() {
    if (state.stage < 2) {
      if (activeTriggerWord) hideTriggerBar();
      return;
    }

    let nearest = null;
    let minDist = 3.6;
    DATA.words
      .filter((w) => w.stage === 2)
      .forEach((w) => {
        const d = Math.hypot(playerPos.x - w.pos[0], playerPos.z - w.pos[2]);
        if (d < minDist) {
          minDist = d;
          nearest = w;
        }
      });

    if (nearest && (!activeTriggerWord || activeTriggerWord.id !== nearest.id)) {
      showTriggerBar(nearest);
    } else if (!nearest && activeTriggerWord) {
      hideTriggerBar();
    }
  }

  function showTriggerBar(w) {
    activeTriggerWord = w;
    const badge = document.getElementById("trigger-badge");
    badge.textContent = w.badge;
    badge.className = "trigger-badge" + (w.pattern === "MODIFIER_WAND" ? " wand" : "");
    document.getElementById("trigger-prompt").textContent = w.prompt;

    const wrap = document.getElementById("trigger-choices");
    wrap.innerHTML = "";
    w.choices.forEach((c) => {
      const btn = document.createElement("button");
      btn.className = "trigger-choice-btn";
      btn.innerHTML = `<span class="en">${c.word}</span><span class="ko">${c.ko}</span>`;
      btn.addEventListener("click", () => {
        speak(c.word);
        if (c.word === w.word) {
          btn.classList.add("correct");
          state.statuses[w.id] = "mastered";
          saveState();
          refreshWorldVisuals();
          executeStage2Effect(w);
          showToast(`성공! '${w.word}' (${w.meaning}) 발동!`);
          setTimeout(hideTriggerBar, 520);
        } else {
          btn.classList.add("wrong");
          state.statuses[w.id] = "wrong";
          saveState();
          refreshWorldVisuals();
          showToast("다시 생각해 볼까요?");
        }
      });
      wrap.appendChild(btn);
    });
    triggerBar.classList.remove("hidden");
  }

  function hideTriggerBar() {
    activeTriggerWord = null;
    triggerBar.classList.add("hidden");
  }

  function executeStage2Effect(w) {
    const targetPos = new THREE.Vector3(w.pos[0], 0.5, w.pos[2]);
    if (w.gimmick === "fence") {
      triggerJump();
      spawnBurst(targetPos, 0x3182f6, 22);
    } else if (w.gimmick === "pond") {
      spawnBurst(targetPos, 0x38bdf8, 28);
    } else if (w.gimmick === "giant_rock") {
      spawnBurst(targetPos, 0x7c3aed, 26);
    } else if (w.gimmick === "ice_wall") {
      spawnBurst(targetPos, 0xf97316, 28);
    } else if (w.gimmick === "sad_bear") {
      spawnBurst(targetPos, 0xfde047, 30);
    }
  }

  // ===== Wordbook Modal =====
  const wbModal = document.getElementById("wordbook-modal");
  function renderWordbook() {
    const list = document.getElementById("wb-list");
    list.innerHTML = "";
    DATA.words
      .filter((w) => currentWbFilter === "all" || (state.statuses[w.id] || "new") === currentWbFilter)
      .forEach((w) => {
        const st = state.statuses[w.id] || "new";
        const label = st === "mastered" ? "졸업 주민" : st === "wrong" ? "오답 복습" : "미학습";
        const item = document.createElement("div");
        item.className = "wb-item";
        item.innerHTML = `
          <img class="wb-thumb" src="${window.StickerFactory.getIconDataUrl(w.word)}" alt="${w.word}" />
          <div class="wb-info">
            <div class="wb-word">${w.word}</div>
            <div class="wb-meaning">Stage ${w.stage} · ${w.meaning}</div>
          </div>
          <span class="wb-status ${st}">${label}</span>
        `;
        item.addEventListener("click", () => speak(w.word));
        list.appendChild(item);
      });
  }

  document.getElementById("btn-wordbook").addEventListener("click", () => {
    renderWordbook();
    wbModal.classList.remove("hidden");
  });
  document.getElementById("btn-wordbook-close").addEventListener("click", () => {
    wbModal.classList.add("hidden");
  });
  document.querySelectorAll(".wb-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".wb-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      currentWbFilter = tab.dataset.filter;
      renderWordbook();
    });
  });

  // Stage Buttons, Mission TTS, Reset
  document.querySelectorAll(".stage-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.stage = Number(btn.dataset.stage);
      saveState();
      refreshWorldVisuals();
      hideTriggerBar();
      const m = DATA.stageMissions[state.stage];
      showToast(`Stage ${state.stage} 모드로 전환했어요`);
      speak(m.tts);
    });
  });

  document.getElementById("btn-mission-tts").addEventListener("click", () => {
    speak(DATA.stageMissions[state.stage].tts);
  });

  document.getElementById("btn-reset").addEventListener("click", () => {
    state = defaultState();
    saveState();
    playerPos.set(0, 0, 2.5);
    refreshWorldVisuals();
    hideTriggerBar();
    showToast("섬 진행 상태를 초기화했어요");
  });

  // Resize
  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // ===== Main Animation Loop =====
  buildStage1Words();
  buildStage2Gimmicks();
  buildStage3Prepositions();
  refreshWorldVisuals();

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    // Input vector
    let ix = joyVec.x;
    let iy = joyVec.y;
    if (keys["KeyW"] || keys["ArrowUp"]) iy -= 1;
    if (keys["KeyS"] || keys["ArrowDown"]) iy += 1;
    if (keys["KeyA"] || keys["ArrowLeft"]) ix -= 1;
    if (keys["KeyD"] || keys["ArrowRight"]) ix += 1;

    const len = Math.hypot(ix, iy);
    if (len > 0.08) {
      const nx = ix / Math.max(len, 1);
      const ny = iy / Math.max(len, 1);
      const speed = 6.2;

      // Move relative to camera yaw
      const sinY = Math.sin(camYaw);
      const cosY = Math.cos(camYaw);
      const moveX = (nx * cosY + ny * sinY) * speed * dt;
      const moveZ = (-nx * sinY + ny * cosY) * speed * dt;

      playerPos.x += moveX;
      playerPos.z += moveZ;

      // Clamp to island
      const r = Math.hypot(playerPos.x, playerPos.z);
      if (r > ISLAND_RADIUS) {
        playerPos.x = (playerPos.x / r) * ISLAND_RADIUS;
        playerPos.z = (playerPos.z / r) * ISLAND_RADIUS;
      }

      const targetYaw = Math.atan2(moveX, moveZ);
      let diff = targetYaw - playerYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      playerYaw += diff * Math.min(1, dt * 12);

      walkCycle += dt * 11;
      legL.rotation.x = Math.sin(walkCycle) * 0.65;
      legR.rotation.x = -Math.sin(walkCycle) * 0.65;
      armL.rotation.x = -Math.sin(walkCycle) * 0.55;
      armR.rotation.x = Math.sin(walkCycle) * 0.55;
    } else {
      legL.rotation.x *= 0.85;
      legR.rotation.x *= 0.85;
      armL.rotation.x *= 0.85;
      armR.rotation.x *= 0.85;
    }

    // Jump physics
    if (isJumping) {
      playerVelY -= 21.0 * dt;
      playerPos.y += playerVelY * dt;
      if (playerPos.y <= 0) {
        playerPos.y = 0;
        playerVelY = 0;
        isJumping = false;
      }
    }

    player.position.copy(playerPos);
    player.rotation.y = playerYaw;

    // Smooth third-person orbit camera
    const camX = playerPos.x + Math.sin(camYaw) * Math.cos(camPitch) * camDist;
    const camY = playerPos.y + 1.6 + Math.sin(camPitch) * camDist;
    const camZ = playerPos.z + Math.cos(camYaw) * Math.cos(camPitch) * camDist;
    camera.position.lerp(new THREE.Vector3(camX, camY, camZ), Math.min(1, dt * 10));
    camera.lookAt(playerPos.x, playerPos.y + 1.35, playerPos.z);

    // Animate ocean foam, clouds, floating stickers & Stage 3 treasures
    foamRing.scale.setScalar(1 + Math.sin(t * 1.8) * 0.018);
    clouds.forEach((c, idx) => {
      c.position.x += dt * (0.45 + (idx % 3) * 0.15);
      if (c.position.x > 34) c.position.x = -34;
    });

    Object.keys(wordVisuals).forEach((id, idx) => {
      const v = wordVisuals[id];
      if (v.sprite) {
        v.sprite.position.y = v.baseY + Math.sin(t * 2.2 + idx) * 0.12;
      }
      if (v.treasure) {
        v.treasure.rotation.y += dt * 1.8;
        v.treasure.position.y = v.baseY + Math.sin(t * 2.6 + idx) * 0.12;
      }
    });

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vy -= 12 * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.mesh.rotation.x += 6 * dt;
      p.mesh.rotation.y += 6 * dt;
      p.life -= dt * 1.1;
      p.mesh.scale.setScalar(Math.max(0.01, p.life));
      if (p.life <= 0) {
        scene.remove(p.mesh);
        particles.splice(i, 1);
      }
    }

    checkStage2Proximity();
    renderer.render(scene, camera);
  }

  animate();
})();
