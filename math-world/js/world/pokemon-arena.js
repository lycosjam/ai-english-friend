/* =========================================================
   js/world/pokemon-arena.js · ⚡ 풀스크린 3D 포켓몬 스타디움 배틀 아레나 (GSAP 연동)
   ========================================================= */
import * as THREE from '../../../math-myth-2/vendor/three.module.js';
import { disposeObject3D } from './three-utils.js?v=20261207e';

const WorldApp = (window.WorldApp = window.WorldApp || {});

const PK_SKY_VERT = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const PK_SKY_FRAG = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    float h = clamp(normalize(vWorldPos).y, -0.15, 1.0);
    vec3 horizon = vec3(0.99, 0.65, 0.34);
    vec3 midSky = vec3(0.22, 0.52, 0.92);
    vec3 zenith = vec3(0.11, 0.22, 0.52);
    vec3 col = mix(horizon, midSky, smoothstep(-0.04, 0.28, h));
    col = mix(col, zenith, smoothstep(0.24, 0.82, h));
    gl_FragColor = vec4(col, 1.0);
  }
`;

const PK_STAND_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uHitWobble;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 pos = position;
    float breathe = sin(uTime * 2.9);
    float anchorY = uv.y;
    pos.y += anchorY * breathe * 0.036;
    pos.x *= 1.0 - breathe * 0.016;
    if (uHitWobble > 0.001) {
      pos.x += sin(uv.y * 14.0 + uTime * 46.0) * 0.16 * uHitWobble;
      pos.y -= 0.07 * uHitWobble * (1.0 - anchorY);
    }
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const PK_STAND_FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uFlash;
  uniform float uAbsorb;
  uniform vec3 uElementColor;
  varying vec2 vUv;
  void main() {
    vec4 c = texture2D(uMap, vUv);
    if (c.a < 0.06) discard;
    vec3 col = c.rgb;
    float edge = smoothstep(0.32, 0.56, length(vUv - vec2(0.5)));
    col += uElementColor * edge * 0.09;
    col = mix(col, vec3(1.0, 0.99, 0.92), clamp(uFlash, 0.0, 1.0));
    if (uAbsorb > 0.001) {
      vec3 redBeam = vec3(1.0, 0.18, 0.28);
      col = mix(col, redBeam * 1.45, clamp(uAbsorb, 0.0, 1.0));
    }
    gl_FragColor = vec4(col, c.a);
  }
`;

function pkMakeTurfTexture() {
  const cvs = document.createElement('canvas');
  cvs.width = 1024;
  cvs.height = 1024;
  const ctx = cvs.getContext('2d');
  const cx = 512, cy = 512;

  ctx.fillStyle = '#15803D';
  ctx.fillRect(0, 0, 1024, 1024);

  const stripeW = 1024 / 12;
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#15803D' : '#22C55E';
    ctx.fillRect(0, i * stripeW, 1024, stripeW);
  }

  const rad = ctx.createRadialGradient(cx, cy, 40, cx, cy, 512);
  rad.addColorStop(0, 'rgba(134, 239, 172, 0.22)');
  rad.addColorStop(0.65, 'rgba(22, 163, 74, 0.04)');
  rad.addColorStop(1, 'rgba(5, 46, 22, 0.42)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, 1024, 1024);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.lineWidth = 10;

  ctx.beginPath();
  ctx.arc(cx, cy, 456, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(56, cy);
  ctx.lineTo(968, cy);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 118, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(cx, cy, 14, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeRect(cx - 210, 82, 420, 150);
  ctx.strokeRect(cx - 210, 1024 - 232, 420, 150);

  ctx.beginPath();
  ctx.arc(cx, 232, 82, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, 1024 - 232, 82, 1.15 * Math.PI, 1.85 * Math.PI);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function pkMakeCrowdTexture() {
  const cvs = document.createElement('canvas');
  cvs.width = 1024;
  cvs.height = 256;
  const ctx = cvs.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 0, 256);
  bg.addColorStop(0, '#0F172A');
  bg.addColorStop(0.55, '#1E293B');
  bg.addColorStop(1, '#334155');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 256);

  for (let row = 0; row < 6; row++) {
    const y = 26 + row * 34;
    ctx.fillStyle = row % 2 === 0 ? 'rgba(30, 58, 138, 0.85)' : 'rgba(15, 23, 42, 0.9)';
    ctx.fillRect(0, y, 1024, 28);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.fillRect(0, y, 1024, 2);
  }

  const palette = ['#FACC15', '#38BDF8', '#F472B6', '#4ADE80', '#FB923C', '#FFFFFF', '#C084FC'];
  for (let i = 0; i < 420; i++) {
    const x = (Math.sin(i * 78.233) * 0.5 + 0.5) * 1024;
    const row = i % 6;
    const y = 36 + row * 34 + (Math.cos(i * 19.7) * 5);
    ctx.fillStyle = palette[i % palette.length];
    ctx.globalAlpha = 0.55 + (i % 4) * 0.11;
    ctx.beginPath();
    ctx.arc(x, y, 3.2 + (i % 2) * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  const led = ctx.createLinearGradient(0, 224, 1024, 224);
  led.addColorStop(0, '#0284C7');
  led.addColorStop(0.25, '#FACC15');
  led.addColorStop(0.5, '#10B981');
  led.addColorStop(0.75, '#F97316');
  led.addColorStop(1, '#0284C7');
  ctx.fillStyle = led;
  ctx.fillRect(0, 228, 1024, 14);

  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  return tex;
}

function pkMakeScoreboardTexture() {
  const cvs = document.createElement('canvas');
  cvs.width = 512;
  cvs.height = 224;
  const ctx = cvs.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 512, 224);
  g.addColorStop(0, '#020617');
  g.addColorStop(0.5, '#0F172A');
  g.addColorStop(1, '#1E1B4B');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 224);

  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 204);
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 20, 472, 184);

  ctx.fillStyle = '#FACC15';
  ctx.font = '900 34px "Jua", "Noto Sans KR", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('⚡ POKÉMON STADIUM ⚡', 256, 72);

  ctx.fillStyle = '#38BDF8';
  ctx.font = '800 22px "Noto Sans KR", sans-serif';
  ctx.fillText('CHAMPIONSHIP BATTLE ARENA', 256, 122);

  const cols = ['#22C55E', '#38BDF8', '#FACC15', '#F97316', '#EC4899'];
  for (let i = 0; i < 20; i++) {
    const bh = 18 + Math.abs(Math.sin(i * 0.72)) * 34;
    ctx.fillStyle = cols[i % cols.length];
    ctx.fillRect(54 + i * 20.5, 192 - bh, 14, bh);
  }

  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function pkMakeMagicCircleTexture(colorHex) {
  const cvs = document.createElement('canvas');
  cvs.width = 256;
  cvs.height = 256;
  const ctx = cvs.getContext('2d');
  const cx = 128, cy = 128;

  ctx.clearRect(0, 0, 256, 256);

  const glow = ctx.createRadialGradient(cx, cy, 18, cx, cy, 124);
  glow.addColorStop(0, 'rgba(255,255,255,0.22)');
  glow.addColorStop(0.55, colorHex + '44');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = colorHex;
  ctx.shadowColor = colorHex;
  ctx.shadowBlur = 12;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, 110, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 4;
  ctx.setLineDash([18, 12]);
  ctx.beginPath();
  ctx.arc(cx, cy, 92, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.5;
  for (let tri = 0; tri < 2; tri++) {
    ctx.beginPath();
    for (let i = 0; i <= 3; i++) {
      const a = (i / 3) * Math.PI * 2 + (tri * Math.PI) / 3;
      const x = cx + Math.cos(a) * 78;
      const y = cy + Math.sin(a) * 78;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  ctx.fillStyle = '#FFFFFF';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * 101, cy + Math.sin(a) * 101, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function pkMakeBokehTexture() {
  const cvs = document.createElement('canvas');
  cvs.width = 64;
  cvs.height = 64;
  const ctx = cvs.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, 'rgba(255, 253, 230, 1)');
  g.addColorStop(0.35, 'rgba(250, 204, 21, 0.85)');
  g.addColorStop(0.7, 'rgba(251, 146, 60, 0.25)');
  g.addColorStop(1, 'rgba(251, 146, 60, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function pkMakeSoftShadowTexture() {
  const cvs = document.createElement('canvas');
  cvs.width = 128;
  cvs.height = 128;
  const ctx = cvs.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  g.addColorStop(0, 'rgba(2, 6, 23, 0.62)');
  g.addColorStop(0.55, 'rgba(2, 6, 23, 0.30)');
  g.addColorStop(1, 'rgba(2, 6, 23, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function pkMakeFallbackSpriteTexture(colorHex) {
  const cvs = document.createElement('canvas');
  cvs.width = 256;
  cvs.height = 256;
  const ctx = cvs.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 18, 128, 128, 105);
  g.addColorStop(0, '#FFFFFF');
  g.addColorStop(0.45, colorHex || '#38BDF8');
  g.addColorStop(1, 'rgba(15,23,42,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(128, 128, 105, 0, Math.PI * 2);
  ctx.fill();
  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function pkBuildLightningGeo(start, end, segments = 8) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const p = new THREE.Vector3().lerpVectors(start, end, t);
    if (i > 0 && i < segments) {
      p.x += (Math.random() - 0.5) * 0.65;
      p.z += (Math.random() - 0.5) * 0.55;
    }
    pts.push(p);
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, segments * 3, 0.085, 6, false);
}

export class PokemonBattleArenaStage {
  constructor(scene, camera, renderer, opts = {}) {
    this.scene = scene;
    this.camera = camera;
    this.renderer = renderer;
    this.opts = opts;
    this.disposed = false;

    const dex = WorldApp.pokemonDex;
    this.partnerId = opts.partnerId || 25;
    this.enemyId = opts.enemyId || 1;
    const pObj = dex ? dex.getPokemonById(this.partnerId) : { type: 'electric', stage: 0, rarity: 'C' };
    const eObj = dex ? dex.getPokemonById(this.enemyId) : { type: 'grass', stage: 0, rarity: 'C' };
    this.isBoss = opts.isBoss != null ? !!opts.isBoss : !!(dex && dex.isBossPokemon && dex.isBossPokemon(eObj));
    this.partnerEl = dex && dex.getElementColor ? dex.getElementColor(pObj.type) : { hex: '#FACC15', num: 0xFACC15 };
    this.enemyEl = dex && dex.getElementColor ? dex.getElementColor(eObj.type) : { hex: '#22C55E', num: 0x22C55E };

    this.root = new THREE.Group();
    this.root.name = 'PokemonBattleArenaStage';
    this.vfxGroup = new THREE.Group();
    this.root.add(this.vfxGroup);

    this.particles = [];
    this.shockwaves = [];
    this.bolts = [];
    this.searchlights = [];
    this.tweens = [];
    this.camShake = 0;
    this.camHome = new THREE.Vector3();
    this.camLook = new THREE.Vector3(-0.22, 1.05, -0.25);
    this.camCurrentPos = new THREE.Vector3();
    this.introPlaying = false;
    this.captureState = null;

    this._buildSkyAndLights();
    this._buildStadiumFloorAndStands();
    this._buildSearchlights();
    this._buildBokehParticles();
    this._buildPokemonStands();

    this.scene.add(this.root);
    this.updateViewport();
    this.playIntro();
  }

  _trackTween(tw) {
    if (tw) this.tweens.push(tw);
    return tw;
  }

  _buildSkyAndLights() {
    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(48, 24, 16),
      new THREE.ShaderMaterial({
        vertexShader: PK_SKY_VERT,
        fragmentShader: PK_SKY_FRAG,
        side: THREE.BackSide,
        depthWrite: false
      })
    );
    this.root.add(sky);

    this.partnerLight = new THREE.PointLight(this.partnerEl.num, 2.2, 11);
    this.partnerLight.position.set(-2.1, 2.0, 2.6);
    this.enemyLight = new THREE.PointLight(this.enemyEl.num, 2.4, 12);
    this.enemyLight.position.set(2.2, 2.2, -2.0);
    this.impactLight = new THREE.PointLight(0xFEF08A, 0, 14);
    this.impactLight.position.set(2.2, 1.8, -1.8);
    this.stadiumRimLight = new THREE.DirectionalLight(0x7DD3FC, 0.72);
    this.stadiumRimLight.position.set(-8, 10, -10);
    this.root.add(this.partnerLight, this.enemyLight, this.impactLight, this.stadiumRimLight);
  }

  _buildStadiumFloorAndStands() {
    const turfTex = pkMakeTurfTexture();
    const turf = new THREE.Mesh(
      new THREE.CylinderGeometry(8.6, 9.1, 0.55, 48),
      new THREE.MeshStandardMaterial({ map: turfTex, roughness: 0.76, metalness: 0.04 })
    );
    turf.position.y = -0.275;
    turf.receiveShadow = true;
    this.root.add(turf);

    const centerCircle = new THREE.Mesh(
      new THREE.RingGeometry(1.52, 1.66, 48),
      new THREE.MeshBasicMaterial({ color: 0xFFFFFF, side: THREE.DoubleSide, transparent: true, opacity: 0.92 })
    );
    centerCircle.rotation.x = -Math.PI / 2;
    centerCircle.position.y = 0.012;
    this.root.add(centerCircle);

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
    this.root.add(goldRim);

    const apron = new THREE.Mesh(
      new THREE.CylinderGeometry(10.6, 11.2, 0.5, 48),
      new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.65, metalness: 0.32 })
    );
    apron.position.y = -0.42;
    apron.receiveShadow = true;
    this.root.add(apron);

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
    this.root.add(standWall);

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
    this.root.add(fenceRing, roofRing);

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
    this.root.add(ledGroup);
  }

  _buildSearchlights() {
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
      this.root.add(tower);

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

      this.root.add(beamPivot);
      this.searchlights.push({
        pivot: beamPivot,
        baseQuat: quat.clone(),
        phase: idx * 1.57,
        mat: beamMat
      });
    });
  }

  _buildBokehParticles() {
    const count = 40;
    const positions = new Float32Array(count * 3);
    this.bokehMeta = [];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 1.2 + Math.random() * 7.4;
      const x = Math.cos(angle) * radius;
      const y = 0.4 + Math.random() * 5.6;
      const z = Math.sin(angle) * radius;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      this.bokehMeta.push({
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
    this.bokehPoints = new THREE.Points(geo, mat);
    this.root.add(this.bokehPoints);
  }

  _createPokemonStand(pokeId, pos, scaleMul, elColor, isEnemy) {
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
      if (this.disposed) { tex.dispose(); return; }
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

  _buildPokemonStands() {
    this.partnerStand = this._createPokemonStand(
      this.partnerId,
      { x: -2.1, z: 2.2 },
      1.3,
      this.partnerEl,
      false
    );
    const enemyScale = this.isBoss ? 1.45 : 1.15;
    this.enemyStand = this._createPokemonStand(
      this.enemyId,
      { x: 2.2, z: -2.4 },
      enemyScale,
      this.enemyEl,
      true
    );
    this.root.add(this.partnerStand.group, this.enemyStand.group);
  }

  updateViewport() {
    const el = this.renderer.domElement;
    const w = Math.max(240, el.clientWidth || window.innerWidth);
    const h = Math.max(240, el.clientHeight || window.innerHeight);
    const aspect = w / h;
    const isPortrait = aspect < 0.85;

    this.camera.fov = isPortrait ? 46 : 44;
    this.camera.aspect = aspect;

    const pull = isPortrait
      ? Math.min(1.80, Math.max(1.36, 0.80 / aspect))
      : 1.32;
    this.camHome.set(-2.7 * pull, 2.95 + (pull - 1) * 0.72, 7.1 * pull);
    this.camLook.set(-0.22, 1.05, -0.25);

    this.camera.setViewOffset(w, h, 0, Math.round(h * 0.14), w, h);
    this.camera.updateProjectionMatrix();

    if (!this.introPlaying) {
      this.camCurrentPos.copy(this.camHome);
      this.camera.position.copy(this.camHome);
      this.camera.lookAt(this.camLook);
    }
  }

  getProjectedScreenPos(target = 'enemy', yOffset = 1.9) {
    const stand = target === 'partner' ? this.partnerStand : this.enemyStand;
    const wp = new THREE.Vector3(
      stand.group.position.x,
      stand.group.position.y + yOffset * stand.scaleMul,
      stand.group.position.z
    );
    wp.project(this.camera);
    const rect = this.renderer.domElement.getBoundingClientRect();
    return {
      x: (wp.x * 0.5 + 0.5) * rect.width,
      y: (-wp.y * 0.5 + 0.5) * rect.height
    };
  }

  _spawnBurstParticles(origin, count, colorHex, speed = 3.2) {
    const geo = new THREE.OctahedronGeometry(0.11, 0);
    for (let i = 0; i < count; i++) {
      const col = i % 3 === 0 ? 0xFFFFFF : colorHex;
      const mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 1 });
      const m = new THREE.Mesh(geo, mat);
      m.position.copy(origin);
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.25) * Math.PI;
      const spd = speed * (0.45 + Math.random() * 0.9);
      m.userData = {
        vx: Math.cos(theta) * Math.cos(phi) * spd,
        vy: Math.abs(Math.sin(phi)) * spd + 1.6,
        vz: Math.sin(theta) * Math.cos(phi) * spd,
        g: 6.2,
        life: 0,
        maxLife: 0.48 + Math.random() * 0.34,
        sharedGeo: true
      };
      this.vfxGroup.add(m);
      this.particles.push(m);
    }
  }

  _spawnShockwave(origin, colorHex, maxScale = 3.4, horizontal = true) {
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.48, 32), mat);
    mesh.position.copy(origin);
    if (horizontal) mesh.rotation.x = -Math.PI / 2;
    else mesh.lookAt(this.camera.position);
    mesh.userData = { life: 0, maxLife: 0.45, maxScale };
    this.vfxGroup.add(mesh);
    this.shockwaves.push(mesh);
  }

  _spawnLightning(targetPos) {
    const topPos = new THREE.Vector3(targetPos.x + (Math.random() - 0.5) * 0.5, 6.2, targetPos.z);
    const core = new THREE.Mesh(
      pkBuildLightningGeo(topPos, targetPos, 9),
      new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 1 })
    );
    const glow = new THREE.Mesh(
      pkBuildLightningGeo(topPos, targetPos, 7),
      new THREE.MeshBasicMaterial({ color: 0xFACC15, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    const grp = new THREE.Group();
    grp.add(glow, core);
    grp.userData = { life: 0, maxLife: 0.42 };
    this.vfxGroup.add(grp);
    this.bolts.push(grp);
  }

  /* 1) 배틀 입장 연출: 상공 → 대각선 구도 0.7초 줌인 + 빛기둥 착지 */
  playIntro() {
    const gsap = window.gsap;
    const startCam = new THREE.Vector3(this.camHome.x - 1.2, this.camHome.y + 6.2, this.camHome.z + 4.4);
    this.camCurrentPos.copy(startCam);
    this.camera.position.copy(startCam);
    this.camera.lookAt(this.camLook);

    const pillarGeo = new THREE.CylinderGeometry(0.95, 1.35, 10, 20, 1, true);
    const pillarMat = new THREE.MeshBasicMaterial({
      color: this.enemyEl.num,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const pillar = new THREE.Mesh(pillarGeo, pillarMat);
    pillar.position.set(this.enemyStand.baseX, 5.0, this.enemyStand.baseZ);
    this.vfxGroup.add(pillar);

    this.enemyStand.spritePivot.position.y = 3.2;
    this.enemyStand.spritePivot.scale.set(0.35, 1.45, 0.35);

    this._spawnShockwave(new THREE.Vector3(this.enemyStand.baseX, 0.08, this.enemyStand.baseZ), this.enemyEl.num, 3.8, true);

    if (gsap) {
      this.introPlaying = true;
      this._trackTween(gsap.to(this.camCurrentPos, {
        x: this.camHome.x,
        y: this.camHome.y,
        z: this.camHome.z,
        duration: 0.7,
        ease: 'power3.out',
        onComplete: () => { this.introPlaying = false; }
      }));
      this._trackTween(gsap.to(this.enemyStand.spritePivot.position, {
        y: 0,
        duration: 0.58,
        ease: 'bounce.out'
      }));
      this._trackTween(gsap.to(this.enemyStand.spritePivot.scale, {
        x: 1,
        y: 1,
        z: 1,
        duration: 0.52,
        ease: 'back.out(1.5)'
      }));
      this._trackTween(gsap.to(pillarMat, {
        opacity: 0,
        duration: 0.75,
        ease: 'power2.out',
        onComplete: () => {
          this.vfxGroup.remove(pillar);
          pillarGeo.dispose();
          pillarMat.dispose();
        }
      }));
    } else {
      this.camCurrentPos.copy(this.camHome);
      this.enemyStand.spritePivot.position.y = 0;
      this.enemyStand.spritePivot.scale.set(1, 1, 1);
      this.vfxGroup.remove(pillar);
      pillarGeo.dispose();
      pillarMat.dispose();
    }
  }

  /* 2) 정답 공격 연출: 파트너 돌진 + 3D 속성 투사체 포물선 + 28파티클 폭발 + 백색 점멸·넉백 + 카메라 셰이크 */
  playAttack(opts = {}) {
    const isCritical = !!opts.isCritical;
    const onImpact = opts.onImpact || (() => {});
    const onComplete = opts.onComplete || (() => {});
    const gsap = window.gsap;

    const pGroup = this.partnerStand.group;
    const eGroup = this.enemyStand.group;
    const startPos = new THREE.Vector3(this.partnerStand.baseX + 0.45, 1.35, this.partnerStand.baseZ - 0.35);
    const endPos = new THREE.Vector3(this.enemyStand.baseX, 1.45, this.enemyStand.baseZ);
    const dir = new THREE.Vector3().subVectors(endPos, startPos).normalize();

    const projGrp = new THREE.Group();
    projGrp.position.copy(startPos);
    const projColor = isCritical ? 0xFACC15 : this.partnerEl.num;
    const coreRadius = isCritical ? 0.42 : 0.28;
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(coreRadius, 14, 12),
      new THREE.MeshBasicMaterial({ color: 0xFFFBEB })
    );
    const aura = new THREE.Mesh(
      new THREE.SphereGeometry(coreRadius * 1.55, 14, 12),
      new THREE.MeshBasicMaterial({
        color: projColor,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    projGrp.add(core, aura);

    let halo1 = null, halo2 = null;
    if (isCritical) {
      halo1 = new THREE.Mesh(
        new THREE.TorusGeometry(0.85, 0.08, 8, 28),
        new THREE.MeshBasicMaterial({ color: 0xFACC15, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      halo2 = new THREE.Mesh(
        new THREE.TorusGeometry(0.68, 0.06, 8, 24),
        new THREE.MeshBasicMaterial({ color: 0xF97316, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      halo2.rotation.x = Math.PI / 2;
      projGrp.add(halo1, halo2);
    }
    this.vfxGroup.add(projGrp);

    const triggerImpact = () => {
      this.vfxGroup.remove(projGrp);
      disposeObject3D(projGrp);

      this._spawnBurstParticles(endPos, 28, projColor, isCritical ? 4.8 : 3.4);
      this._spawnShockwave(endPos, projColor, isCritical ? 4.8 : 3.4, false);
      this._spawnShockwave(new THREE.Vector3(this.enemyStand.baseX, 0.08, this.enemyStand.baseZ), projColor, isCritical ? 4.2 : 2.9, true);
      if (isCritical) {
        this._spawnLightning(endPos);
      }

      this.camShake = isCritical ? 0.42 : 0.22;
      this.impactLight.color.setHex(projColor);
      this.impactLight.intensity = isCritical ? 7.5 : 4.5;

      this.enemyStand.uniforms.uFlash.value = 1.0;
      this.enemyStand.uniforms.uHitWobble.value = isCritical ? 1.2 : 0.85;

      const screenPos = this.getProjectedScreenPos('enemy', 1.85);
      onImpact(screenPos);

      if (gsap) {
        this._trackTween(gsap.to(this.enemyStand.uniforms.uFlash, { value: 0, duration: 0.36, ease: 'power2.out' }));
        this._trackTween(gsap.to(this.enemyStand.uniforms.uHitWobble, { value: 0, duration: 0.42, ease: 'power2.out' }));
        this._trackTween(gsap.to(this.impactLight, { intensity: 0, duration: 0.45, ease: 'power2.out' }));
        const kbDist = isCritical ? 0.95 : 0.55;
        const tlKb = gsap.timeline({ onComplete });
        tlKb.to(eGroup.position, {
          x: this.enemyStand.baseX + dir.x * kbDist,
          z: this.enemyStand.baseZ + dir.z * kbDist,
          duration: 0.12,
          ease: 'power2.out'
        }).to(eGroup.position, {
          x: this.enemyStand.baseX,
          z: this.enemyStand.baseZ,
          duration: 0.36,
          ease: 'elastic.out(1, 0.45)'
        });
        this._trackTween(tlKb);
      } else {
        this.enemyStand.uniforms.uFlash.value = 0;
        this.enemyStand.uniforms.uHitWobble.value = 0;
        this.impactLight.intensity = 0;
        setTimeout(onComplete, 420);
      }
    };

    if (gsap) {
      const lungeDist = isCritical ? 1.45 : 1.05;
      const tlLunge = gsap.timeline();
      tlLunge.to(pGroup.position, {
        x: this.partnerStand.baseX + dir.x * lungeDist,
        z: this.partnerStand.baseZ + dir.z * lungeDist,
        y: 0.36,
        duration: 0.16,
        ease: 'power2.in'
      }).to(pGroup.position, {
        x: this.partnerStand.baseX,
        z: this.partnerStand.baseZ,
        y: 0,
        duration: 0.34,
        ease: 'back.out(1.4)'
      });
      this._trackTween(tlLunge);

      const state = { t: 0 };
      this._trackTween(gsap.to(state, {
        t: 1,
        duration: isCritical ? 0.40 : 0.34,
        delay: 0.10,
        ease: 'power1.in',
        onUpdate: () => {
          const t = state.t;
          projGrp.position.lerpVectors(startPos, endPos, t);
          projGrp.position.y += Math.sin(t * Math.PI) * (isCritical ? 1.85 : 1.25);
          if (halo1) halo1.rotation.z += 0.28;
          if (halo2) halo2.rotation.y += 0.34;
          if (Math.random() < 0.65) {
            this._spawnBurstParticles(projGrp.position, 1, projColor, 1.0);
          }
        },
        onComplete: triggerImpact
      }));
    } else {
      triggerImpact();
    }
  }

  /* 3) 최종 클리어 3D 몬스터볼 포획 연출: 포물선 투척 → 붉은 흡수 → 3회 흔들림 → 별빛 폭발 */
  playCapture(opts = {}) {
    const onThrow = opts.onThrow || (() => {});
    const onAbsorb = opts.onAbsorb || (() => {});
    const onShake = opts.onShake || (() => {});
    const onCaught = opts.onCaught || (() => {});
    const gsap = window.gsap;

    const ballPivot = new THREE.Group();
    const ballMesh = new THREE.Group();
    const topGeo = new THREE.SphereGeometry(0.42, 22, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    const botGeo = new THREE.SphereGeometry(0.42, 22, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
    const topHalf = new THREE.Mesh(topGeo, new THREE.MeshStandardMaterial({ color: 0xEF4444, roughness: 0.22, metalness: 0.25 }));
    const botHalf = new THREE.Mesh(botGeo, new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.25, metalness: 0.15 }));
    const belt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.432, 0.432, 0.085, 24),
      new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.4, metalness: 0.5 })
    );
    const btnRing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.135, 0.135, 0.06, 18),
      new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.4 })
    );
    btnRing.rotation.x = Math.PI / 2;
    btnRing.position.set(0, 0, 0.39);
    const btnMat = new THREE.MeshStandardMaterial({
      color: 0xFFFFFF,
      emissive: 0xFFFFFF,
      emissiveIntensity: 0.35,
      roughness: 0.2
    });
    const btnCore = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 14), btnMat);
    btnCore.position.set(0, 0, 0.405);

    ballMesh.add(topHalf, botHalf, belt, btnRing, btnCore);
    ballPivot.add(ballMesh);

    const startBall = new THREE.Vector3(-1.4, 0.65, 4.6);
    const hitBall = new THREE.Vector3(this.enemyStand.baseX, 1.85, this.enemyStand.baseZ + 0.15);
    const landBall = new THREE.Vector3(this.enemyStand.baseX, 0.42, this.enemyStand.baseZ);
    ballPivot.position.copy(startBall);
    this.vfxGroup.add(ballPivot);

    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xFF2E4C,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const beamMesh = new THREE.Mesh(new THREE.ConeGeometry(1.3, 2.2, 20, 1, true), beamMat);
    beamMesh.position.set(this.enemyStand.baseX, 0.95, this.enemyStand.baseZ);
    this.vfxGroup.add(beamMesh);

    onThrow();

    if (!gsap) {
      this.enemyStand.group.visible = false;
      ballPivot.position.copy(landBall);
      this._spawnBurstParticles(landBall, 28, 0xFACC15, 4.0);
      setTimeout(() => onCaught(this.getProjectedScreenPos('enemy', 1.1)), 600);
      return;
    }

    const tl = gsap.timeline();
    const arcState = { t: 0 };

    tl.to(arcState, {
      t: 1,
      duration: 0.56,
      ease: 'power1.inOut',
      onUpdate: () => {
        const t = arcState.t;
        ballPivot.position.lerpVectors(startBall, hitBall, t);
        ballPivot.position.y += Math.sin(t * Math.PI) * 2.85;
        ballMesh.rotation.x += 0.28;
        ballMesh.rotation.y += 0.14;
      }
    });

    tl.add(() => {
      onAbsorb();
      btnMat.emissive.setHex(0xEF4444);
      btnMat.emissiveIntensity = 1.6;
      this.impactLight.color.setHex(0xEF4444);
      this.impactLight.intensity = 5.5;
      this._spawnShockwave(hitBall, 0xEF4444, 3.6, false);
    });
    tl.to(beamMat, { opacity: 0.72, duration: 0.14 }, '<');
    tl.to(this.enemyStand.uniforms.uAbsorb, { value: 1.0, duration: 0.20 }, '<');
    tl.to(this.enemyStand.spritePivot.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.34, ease: 'power3.in' }, '<0.06');
    tl.to(this.enemyStand.spritePivot.position, { y: 1.15, duration: 0.34, ease: 'power2.in' }, '<');
    tl.to(beamMat, { opacity: 0, duration: 0.20 });
    tl.add(() => {
      this.enemyStand.group.visible = false;
      this.vfxGroup.remove(beamMesh);
      beamMesh.geometry.dispose();
      beamMat.dispose();
    });
    tl.to(this.impactLight, { intensity: 0, duration: 0.25 }, '<');

    tl.to(ballMesh.rotation, { x: 0, y: -0.35, z: 0, duration: 0.22 }, '<');
    tl.to(ballPivot.position, {
      x: landBall.x,
      y: landBall.y,
      z: landBall.z,
      duration: 0.44,
      ease: 'bounce.out'
    });

    for (let s = 1; s <= 3; s++) {
      tl.add(() => {
        onShake(s);
        btnMat.emissive.setHex(0xF97316);
        btnMat.emissiveIntensity = 1.4;
      }, '+=0.18');
      tl.to(ballPivot.rotation, { z: 0.46, duration: 0.12, ease: 'power2.out' });
      tl.to(ballPivot.rotation, { z: -0.42, duration: 0.16, ease: 'power2.inOut' });
      tl.to(ballPivot.rotation, { z: 0, duration: 0.14, ease: 'power2.out' });
      tl.add(() => {
        btnMat.emissive.setHex(0xFFFFFF);
        btnMat.emissiveIntensity = 0.35;
      });
    }

    tl.add(() => {
      btnMat.emissive.setHex(0xFACC15);
      btnMat.emissiveIntensity = 2.0;
      this.impactLight.color.setHex(0xFACC15);
      this.impactLight.intensity = 6.5;
      this._spawnBurstParticles(new THREE.Vector3(landBall.x, 0.72, landBall.z), 34, 0xFACC15, 4.6);
      this._spawnShockwave(new THREE.Vector3(landBall.x, 0.12, landBall.z), 0xFACC15, 4.4, true);
      onCaught(this.getProjectedScreenPos('enemy', 0.95));
    }, '+=0.22');
    tl.to(this.impactLight, { intensity: 0, duration: 0.5 });

    this._trackTween(tl);
  }

  update(dt, elapsed) {
    if (this.disposed) return;

    [this.partnerStand, this.enemyStand].forEach((st) => {
      if (!st || !st.group.visible) return;
      st.uniforms.uTime.value = elapsed + st.phaseOffset;
      const bob = Math.sin(elapsed * 2.7 + st.phaseOffset) * 0.065;
      const tilt = Math.sin(elapsed * 1.9 + st.phaseOffset) * 0.042;
      st.plane.position.y = st.baseY + bob;
      st.plane.lookAt(this.camera.position);
      st.plane.rotateZ(tilt);

      st.magicInner.rotation.z = elapsed * 0.65 * (st.isEnemy ? -1 : 1);
      st.ringOuterGroup.rotation.y = elapsed * -0.92 * (st.isEnemy ? -1 : 1);
      const pulse = 1 + Math.sin(elapsed * 3.0 + st.phaseOffset) * 0.04;
      st.ringOuterGroup.scale.setScalar(pulse);
    });

    const swayAxis = new THREE.Vector3(0, 0, 1);
    const swayQ = new THREE.Quaternion();
    for (const sl of this.searchlights) {
      const ang = Math.sin(elapsed * 0.55 + sl.phase) * 0.16;
      swayQ.setFromAxisAngle(swayAxis, ang);
      sl.pivot.quaternion.copy(sl.baseQuat).multiply(swayQ);
      sl.mat.opacity = 0.095 + Math.sin(elapsed * 1.3 + sl.phase) * 0.025;
    }

    if (this.bokehPoints) {
      const arr = this.bokehPoints.geometry.attributes.position.array;
      for (let i = 0; i < this.bokehMeta.length; i++) {
        const m = this.bokehMeta[i];
        arr[i * 3 + 1] += m.speedY * dt;
        if (arr[i * 3 + 1] > 6.4) arr[i * 3 + 1] = 0.35;
        arr[i * 3] = m.baseX + Math.sin(elapsed * 0.9 + m.phase) * m.swayAmp;
        arr[i * 3 + 2] = m.baseZ + Math.cos(elapsed * 0.8 + m.phase) * m.swayAmp;
      }
      this.bokehPoints.geometry.attributes.position.needsUpdate = true;
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.userData.life += dt;
      if (p.userData.life >= p.userData.maxLife) {
        this.vfxGroup.remove(p);
        if (p.material) p.material.dispose();
        this.particles.splice(i, 1);
      } else {
        p.position.x += p.userData.vx * dt;
        p.position.y += p.userData.vy * dt;
        p.position.z += p.userData.vz * dt;
        p.userData.vy -= p.userData.g * dt;
        p.rotation.x += 7 * dt;
        p.rotation.y += 6 * dt;
        const frac = 1 - p.userData.life / p.userData.maxLife;
        p.scale.setScalar(Math.max(0.01, frac));
        if (p.material) p.material.opacity = frac;
      }
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.userData.life += dt;
      if (sw.userData.life >= sw.userData.maxLife) {
        this.vfxGroup.remove(sw);
        sw.geometry.dispose();
        sw.material.dispose();
        this.shockwaves.splice(i, 1);
      } else {
        const p = sw.userData.life / sw.userData.maxLife;
        sw.scale.setScalar(1 + p * sw.userData.maxScale);
        sw.material.opacity = Math.max(0, 0.92 * (1 - p));
      }
    }

    for (let i = this.bolts.length - 1; i >= 0; i--) {
      const b = this.bolts[i];
      b.userData.life += dt;
      if (b.userData.life >= b.userData.maxLife) {
        this.vfxGroup.remove(b);
        disposeObject3D(b);
        this.bolts.splice(i, 1);
      } else {
        const op = Math.max(0, 1 - b.userData.life / b.userData.maxLife);
        b.children.forEach((c) => { if (c.material) c.material.opacity = op; });
      }
    }

    let sx = 0, sy = 0, sz = 0;
    if (this.camShake > 0.002) {
      sx = (Math.random() - 0.5) * this.camShake;
      sy = (Math.random() - 0.5) * this.camShake * 0.85;
      sz = (Math.random() - 0.5) * this.camShake * 0.5;
      this.camShake = Math.max(0, this.camShake - dt * 1.45);
    }
    const idleX = this.introPlaying ? 0 : Math.sin(elapsed * 0.65) * 0.14;
    const idleY = this.introPlaying ? 0 : Math.cos(elapsed * 0.8) * 0.06;
    this.camera.position.set(
      this.camCurrentPos.x + idleX + sx,
      this.camCurrentPos.y + idleY + sy,
      this.camCurrentPos.z + sz
    );
    this.camera.lookAt(this.camLook);
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.tweens.forEach((tw) => { try { tw.kill(); } catch (_) {} });
    this.tweens = [];
    this.scene.remove(this.root);
    disposeObject3D(this.root);
    this.particles = [];
    this.shockwaves = [];
    this.bolts = [];
  }
}
