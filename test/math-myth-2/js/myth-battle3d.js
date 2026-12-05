/* =========================================================
   js/myth-battle3d.js · 2단계 통합 3D 배틀 아레나 (Three.js r187)
   - 단일 3D WebGL 캔버스에 3D 영웅(CuteChibiHeroRig) + 2.5D 커스텀 셰이더 몬스터 통합
   - 단원별 3D 테마 무대 + 환경 파티클 + 무기별 3D 파티클 투사체/번개/화염/파도/검기
   - 3D 카메라 줌인/쉐이크 + 몬스터 히트스톱 화이트 플래시/보스 분노/불꽃 소멸 셰이더
   - 오답 시 3D 황금 육각 방패(Aegis) 전개 및 반격 차단
   ========================================================= */
import * as THREE from '../vendor/three.module.js';
import { CuteChibiHeroRig } from './myth-3d.js?v=20261203a';

const MythRPG = (window.MythRPG = window.MythRPG || {});
const texLoader = new THREE.TextureLoader();

const ARENA_THEMES = {
  olympus:  { floor: 0xF1F5F9, rim: 0xFACC15, pedHero: 0x38BDF8, pedMon: 0xF59E0B, fog: 0xBAE6FD, light: 0xFFF7E0, particle: 0xFEF08A, mode: 'motes',  pillar: 0xFFFFFF },
  maze:     { floor: 0xE7C591, rim: 0xD97706, pedHero: 0x38BDF8, pedMon: 0xB45309, fog: 0xFDE68A, light: 0xFFFBEB, particle: 0xFDE047, mode: 'motes',  pillar: 0xF5DEB3 },
  forge:    { floor: 0x44403C, rim: 0xF97316, pedHero: 0x38BDF8, pedMon: 0xEA580C, fog: 0x9A3412, light: 0xFDBA74, particle: 0xFB923C, mode: 'embers', pillar: 0x57534E },
  ocean:    { floor: 0x0EA5E9, rim: 0x67E8F9, pedHero: 0x7DD3FC, pedMon: 0x06B6D4, fog: 0x0284C7, light: 0xE0F2FE, particle: 0xBAE6FD, mode: 'bubbles',pillar: 0xCFFAFE },
  academy:  { floor: 0xE2E8F0, rim: 0x3B82F6, pedHero: 0x38BDF8, pedMon: 0x2563EB, fog: 0xDBEAFE, light: 0xFFFFFF, particle: 0x93C5FD, mode: 'motes',  pillar: 0xFFFFFF },
  meadow:   { floor: 0x86EFAC, rim: 0xFACC15, pedHero: 0x38BDF8, pedMon: 0x16A34A, fog: 0xDCFCE7, light: 0xFFFBEB, particle: 0xFEF08A, mode: 'motes',  pillar: 0xFFFDF7 },
  oracle:   { floor: 0xDDD6FE, rim: 0x8B5CF6, pedHero: 0x38BDF8, pedMon: 0x7C3AED, fog: 0xC4B5FD, light: 0xF5F3FF, particle: 0xDDD6FE, mode: 'stars',  pillar: 0xF5F3FF },
  moon:     { floor: 0x312E81, rim: 0xA5B4FC, pedHero: 0x38BDF8, pedMon: 0x6366F1, fog: 0x1E1B4B, light: 0xE0E7FF, particle: 0xFEF08A, mode: 'stars',  pillar: 0xC7D2FE },
  fortress: { floor: 0xD6B48C, rim: 0xD97706, pedHero: 0x38BDF8, pedMon: 0xB45309, fog: 0xFED7AA, light: 0xFFF7ED, particle: 0xFDBA74, mode: 'motes',  pillar: 0xE7D2B8 },
  clock:    { floor: 0xBFDBFE, rim: 0xFACC15, pedHero: 0x38BDF8, pedMon: 0x1D4ED8, fog: 0x93C5FD, light: 0xEFF6FF, particle: 0xFEF08A, mode: 'stars',  pillar: 0xE0F2FE },
  festival: { floor: 0xF5D0FE, rim: 0xEC4899, pedHero: 0x38BDF8, pedMon: 0x9333EA, fog: 0xFAE8FF, light: 0xFFF1F2, particle: 0xF9A8D4, mode: 'stars',  pillar: 0xFFFFFF },
  typhon:   { floor: 0x3B0764, rim: 0xF97316, pedHero: 0x38BDF8, pedMon: 0x9333EA, fog: 0x4C1D95, light: 0xFDBA74, particle: 0xF97316, mode: 'embers', pillar: 0x581C87 }
};

const UNIT_TO_THEME = {
  '2-1-u1': 'olympus',  '2-1-u2': 'maze',     '2-1-u3': 'forge',
  '2-1-u4': 'ocean',    '2-1-u5': 'academy',  '2-1-u6': 'meadow',
  '2-2-u1': 'oracle',   '2-2-u2': 'moon',     '2-2-u3': 'fortress',
  '2-2-u4': 'clock',    '2-2-u5': 'festival', '2-2-u6': 'typhon',
  '1-1-u1': 'olympus',  '1-1-u2': 'maze',     '1-1-u3': 'forge',
  '1-1-u4': 'ocean',    '1-1-u5': 'meadow',
  '1-2-u1': 'oracle',   '1-2-u2': 'fortress', '1-2-u3': 'clock',
  '1-2-u4': 'moon',     '1-2-u5': 'festival', '1-2-u6': 'typhon'
};

function pickTheme(unitId, region) {
  const key = UNIT_TO_THEME[unitId] || (region && region.scenery && ARENA_THEMES[region.scenery] ? region.scenery : 'olympus');
  return ARENA_THEMES[key] || ARENA_THEMES.olympus;
}

function stdMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.rough ?? 0.42,
    metalness: opts.metal ?? 0.12,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    transparent: !!opts.transparent,
    opacity: opts.opacity ?? 1,
    side: opts.doubleSide ? THREE.DoubleSide : THREE.FrontSide
  });
}

/* 2.5D 커스텀 GLSL 셰이더: 호흡 움직임 + 히트스톱 화이트 플래시 + 보스 분노 오라 + 불꽃 소멸(Dissolve) */
const MONSTER_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uHitWobble;
  uniform float uRage;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // 아래쪽 발밑을 축으로 자연스러운 숨쉬기 신축
    float breatheSpeed = mix(2.8, 5.4, uRage);
    float breatheAmp = mix(0.032, 0.055, uRage);
    float b = sin(uTime * breatheSpeed);
    float anchorY = (uv.y);
    pos.y += anchorY * b * breatheAmp;
    pos.x *= 1.0 - b * (breatheAmp * 0.45);

    // 피격 시 찌그러짐 & 젤리 진동
    if (uHitWobble > 0.001) {
      pos.x += sin(uv.y * 12.0 + uTime * 42.0) * 0.14 * uHitWobble;
      pos.y -= 0.08 * uHitWobble * (1.0 - anchorY);
    }

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const MONSTER_FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uTime;
  uniform float uFlash;
  uniform float uRage;
  uniform float uDissolve;
  uniform vec3 uRageColor;
  varying vec2 vUv;

  float hash21(vec2 p) {
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  float noise2D(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    vec4 tex = texture2D(uMap, vUv);
    if (tex.a < 0.06) discard;

    vec3 col = tex.rgb;

    // 보스 분노 페이즈: 가장자리와 밝은 부위에 맥동하는 붉은 에너지 틴트
    if (uRage > 0.01) {
      float pulse = 0.5 + 0.5 * sin(uTime * 7.5);
      float edgeDist = length(vUv - vec2(0.5)) * 1.45;
      float rim = smoothstep(0.28, 0.85, edgeDist);
      col = mix(col, col + uRageColor * (0.28 + 0.34 * pulse), uRage * (0.35 + 0.65 * rim));
    }

    // 히트스톱 순간 순백 섬광
    col = mix(col, vec3(1.0, 0.99, 0.95), clamp(uFlash, 0.0, 1.0));

    float alpha = tex.a;

    // 격파 시 불꽃-황금 입자 소멸(Dissolve)
    if (uDissolve > 0.001) {
      float n = noise2D(vUv * 10.5 + vec2(0.0, -uTime * 1.2)) * 0.72 + (1.0 - vUv.y) * 0.28;
      float edge = uDissolve * 1.18;
      if (n < edge - 0.10) discard;
      float burnBand = smoothstep(edge - 0.10, edge + 0.06, n);
      vec3 burnCol = mix(vec3(1.0, 0.36, 0.05), vec3(1.0, 0.94, 0.45), burnBand);
      col = mix(burnCol * 1.5, col, smoothstep(edge, edge + 0.12, n));
      alpha *= smoothstep(edge - 0.10, edge - 0.01, n);
    }

    gl_FragColor = vec4(col, alpha);
  }
`;

function makeFallbackMonsterTexture(colorHex) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 22, 128, 128, 108);
  g.addColorStop(0, '#FEF08A');
  g.addColorStop(0.55, colorHex || '#F59E0B');
  g.addColorStop(1, 'rgba(15,23,42,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(128, 128, 108, 0, Math.PI * 2);
  ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildCrown3D() {
  const g = new THREE.Group();
  const gold = stdMat(0xFACC15, { metal: 0.78, rough: 0.2, emissive: 0xB45309, emissiveIntensity: 0.35 });
  const ruby = stdMat(0xEF4444, { metal: 0.2, rough: 0.15, emissive: 0xDC2626, emissiveIntensity: 0.6 });
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.16, 12), gold);
  g.add(band);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.24, 6), gold);
    spike.position.set(Math.sin(a) * 0.24, 0.18, Math.cos(a) * 0.24);
    g.add(spike);
  }
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), ruby);
  gem.position.set(0, 0.02, 0.27);
  g.add(gem);
  return g;
}

function buildLightningGeometry(start, end, segments = 7) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const p = new THREE.Vector3().lerpVectors(start, end, t);
    if (i > 0 && i < segments) {
      p.x += (Math.random() - 0.5) * 0.55;
      p.z += (Math.random() - 0.5) * 0.35;
    }
    pts.push(p);
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, segments * 3, 0.085, 6, false);
}

class BattleArena3D {
  constructor(container, opts) {
    this.container = container;
    this.opts = opts || {};
    this.disposed = false;

    this.unitId = this.opts.unitId || '2-1-u1';
    this.region = this.opts.region || {};
    this.isBoss = !!this.opts.isBoss;
    this.theme = pickTheme(this.unitId, this.region);

    const w = Math.max(240, container.clientWidth || 720);
    const h = Math.max(90, container.clientHeight || 150);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(30, w / h, 0.1, 60);

    this.renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.setSize(w, h);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;

    this.canvas = this.renderer.domElement;
    this.canvas.className = 'battle-3d-canvas';
    container.innerHTML = '';
    container.appendChild(this.canvas);

    // 조명 세팅
    this.hemiLight = new THREE.HemisphereLight(0xFFFFFF, this.theme.fog, 1.45);
    this.sunLight = new THREE.DirectionalLight(this.theme.light, 1.55);
    this.sunLight.position.set(4, 9, 8);
    this.rimLight = new THREE.DirectionalLight(this.theme.pedHero, 0.78);
    this.rimLight.position.set(-6, 5, -4);
    this.flashLight = new THREE.PointLight(0xFEF08A, 0, 12);
    this.flashLight.position.set(2.4, 1.8, 1.5);
    this.rageLight = new THREE.PointLight(0xEF4444, 0, 10);
    this.rageLight.position.set(2.9, 1.5, -0.9);
    this.scene.add(this.hemiLight, this.sunLight, this.rimLight, this.flashLight, this.rageLight);

    // 3D 좌표계: 포켓몬 대각선 원근 구도
    this.heroHome = new THREE.Vector3(-2.65, 0.16, 0.42);
    this.monHome = new THREE.Vector3(2.65, 0.16, -0.32);

    this._buildStage();
    this._buildHero(this.opts.equipped);
    this._buildMonster();
    this._buildAegisShield();
    this._buildAmbientParticles();

    // 동적 VFX 풀
    this.vfxGroup = new THREE.Group();
    this.scene.add(this.vfxGroup);
    this.projectiles = [];
    this.particles = [];
    this.shockwaves = [];
    this.bolts = [];

    // 애니메이션 상태
    this.clock = new THREE.Clock();
    this.heroAnim = null;
    this.monAnim = null;
    this.shieldAnim = null;
    this.bossRage = false;
    this.rageLevel = 0;
    this.defeated = false;
    this.dissolveVal = 0;
    this.hitStopTimer = 0;

    // 카메라 제어 (줌인 + 쉐이크)
    this.camBasePos = new THREE.Vector3(0, 2.25, 8.6);
    this.camBaseLook = new THREE.Vector3(0, 1.08, 0);
    this.camZoom = 0;
    this.camZoomTarget = 0;
    this.camFocusX = 0;
    this.camShake = 0;
    this._tmpLook = new THREE.Vector3();

    this._updateCameraForSize(w, h);
    this._bindResize();
    this._tick();
  }

  _buildStage() {
    this.stageGroup = new THREE.Group();
    const t = this.theme;

    // 대리석/테마 배틀 바닥 원판
    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(5.6, 5.9, 0.26, 36),
      stdMat(t.floor, { rough: 0.55, metal: 0.08, transparent: true, opacity: 0.88 })
    );
    floor.scale.set(1.18, 1, 0.56);
    floor.position.set(0, -0.14, 0);
    this.stageGroup.add(floor);

    const floorRim = new THREE.Mesh(
      new THREE.TorusGeometry(5.55, 0.07, 10, 48),
      stdMat(t.rim, { metal: 0.55, rough: 0.28, emissive: t.rim, emissiveIntensity: 0.25 })
    );
    floorRim.rotation.x = Math.PI / 2;
    floorRim.scale.set(1.18, 0.56, 1);
    floorRim.position.y = 0.01;
    this.stageGroup.add(floorRim);

    // 영웅 받침대 + 회전 마법진 링
    const heroPed = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.08, 0.18, 24),
      stdMat(0xFFFDF7, { rough: 0.34, metal: 0.1 })
    );
    heroPed.position.set(this.heroHome.x, 0.07, this.heroHome.z);
    this.heroRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.06, 0.045, 8, 32),
      stdMat(t.pedHero, { emissive: t.pedHero, emissiveIntensity: 0.85, rough: 0.2 })
    );
    this.heroRing.rotation.x = Math.PI / 2;
    this.heroRing.position.set(this.heroHome.x, 0.16, this.heroHome.z);
    this.stageGroup.add(heroPed, this.heroRing);

    // 몬스터 받침대 + 회전 오라 링
    const monPed = new THREE.Mesh(
      new THREE.CylinderGeometry(this.isBoss ? 1.12 : 0.96, this.isBoss ? 1.24 : 1.08, 0.18, 24),
      stdMat(this.isBoss ? 0xFEF3C7 : 0xF8FAFC, { rough: 0.34, metal: 0.18 })
    );
    monPed.position.set(this.monHome.x, 0.07, this.monHome.z);
    this.monRingMat = stdMat(this.isBoss ? 0xFACC15 : t.pedMon, {
      emissive: this.isBoss ? 0xF59E0B : t.pedMon,
      emissiveIntensity: this.isBoss ? 0.95 : 0.65,
      rough: 0.2
    });
    this.monRing = new THREE.Mesh(
      new THREE.TorusGeometry(this.isBoss ? 1.24 : 1.06, 0.05, 8, 32),
      this.monRingMat
    );
    this.monRing.rotation.x = Math.PI / 2;
    this.monRing.position.set(this.monHome.x, 0.16, this.monHome.z);
    this.stageGroup.add(monPed, this.monRing);

    // 외곽 미니 신전 기둥/크리스탈 (중앙 시야는 100% 비워둠)
    const pMat = stdMat(t.pillar, { rough: 0.4, metal: 0.15 });
    const gMat = stdMat(t.rim, { metal: 0.6, rough: 0.25, emissive: t.rim, emissiveIntensity: 0.25 });
    [[-4.7, -1.25], [4.7, -1.25]].forEach(([px, pz]) => {
      if (t.mode === 'embers') {
        const crys = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.8, 6), gMat);
        crys.position.set(px, 0.85, pz);
        crys.rotation.z = px < 0 ? 0.14 : -0.14;
        this.stageGroup.add(crys);
      } else {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 2.1, 12), pMat);
        col.position.set(px, 1.02, pz);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.14, 0.5), gMat);
        cap.position.set(px, 2.08, pz);
        this.stageGroup.add(col, cap);
      }
    });

    this.scene.add(this.stageGroup);
  }

  _buildHero(equipped) {
    this.heroPivot = new THREE.Group();
    this.heroPivot.position.copy(this.heroHome);

    this.heroRig = new CuteChibiHeroRig(equipped);
    this.heroRig.root.scale.setScalar(0.98);
    this.heroRig.root.rotation.y = 0.56;
    this.heroPivot.add(this.heroRig.root);

    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.62, 20),
      new THREE.MeshBasicMaterial({ color: 0x0F172A, transparent: true, opacity: 0.3 })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.02;
    this.heroPivot.add(shadow);

    this.scene.add(this.heroPivot);
  }

  _buildMonster() {
    this.monPivot = new THREE.Group();
    this.monPivot.position.copy(this.monHome);

    const monId = (this.region && this.region.monster && this.region.monster.id) || 'harpy';
    const monColor = (this.region && this.region.monster && this.region.monster.color) || '#F59E0B';
    const fallbackTex = makeFallbackMonsterTexture(monColor);

    this.monUniforms = {
      uMap: { value: fallbackTex },
      uTime: { value: 0 },
      uFlash: { value: 0 },
      uRage: { value: 0 },
      uDissolve: { value: 0 },
      uHitWobble: { value: 0 },
      uRageColor: { value: new THREE.Color(0xEF4444) }
    };

    this.monMat = new THREE.ShaderMaterial({
      vertexShader: MONSTER_VERT,
      fragmentShader: MONSTER_FRAG,
      uniforms: this.monUniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide
    });

    const sz = this.isBoss ? 2.48 : 2.15;
    this.monMesh = new THREE.Mesh(new THREE.PlaneGeometry(sz, sz, 8, 12), this.monMat);
    this.monMesh.position.set(0, sz * 0.49, 0);
    this.monPivot.add(this.monMesh);

    const monShadow = new THREE.Mesh(
      new THREE.CircleGeometry(this.isBoss ? 0.78 : 0.64, 20),
      new THREE.MeshBasicMaterial({ color: 0x0F172A, transparent: true, opacity: 0.32 })
    );
    monShadow.rotation.x = -Math.PI / 2;
    monShadow.position.y = 0.02;
    this.monPivot.add(monShadow);

    if (this.isBoss) {
      this.bossCrown = buildCrown3D();
      this.bossCrown.position.set(0, sz + 0.16, 0.08);
      this.monPivot.add(this.bossCrown);
    }

    this.scene.add(this.monPivot);

    const monUrl = './assets/mon-' + monId + '.webp';
    texLoader.load(
      monUrl,
      (tex) => {
        if (this.disposed) { tex.dispose(); return; }
        tex.colorSpace = THREE.SRGBColorSpace;
        this.monUniforms.uMap.value = tex;
        fallbackTex.dispose();
      },
      undefined,
      () => {
        texLoader.load('./assets/mon-titan.webp', (tex2) => {
          if (this.disposed) { tex2.dispose(); return; }
          tex2.colorSpace = THREE.SRGBColorSpace;
          this.monUniforms.uMap.value = tex2;
          fallbackTex.dispose();
        });
      }
    );
  }

  _buildAegisShield() {
    this.shieldGroup = new THREE.Group();
    this.shieldGroup.position.set(-1.35, 1.05, 0.32);
    this.shieldGroup.rotation.y = 0.42;
    this.shieldGroup.visible = false;

    const hexMat = new THREE.MeshStandardMaterial({
      color: 0x38BDF8,
      emissive: 0xFACC15,
      emissiveIntensity: 0.55,
      roughness: 0.15,
      metalness: 0.35,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide
    });
    const hexBody = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.07, 6), hexMat);
    hexBody.rotation.x = Math.PI / 2;

    const hexRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.92, 0.065, 8, 6),
      stdMat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.95, rough: 0.15, metal: 0.7 })
    );
    hexRim.rotation.z = Math.PI / 6;

    this.shieldRipple = new THREE.Mesh(
      new THREE.TorusGeometry(1.05, 0.04, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0xFEF08A, transparent: true, opacity: 0.85 })
    );

    this.shieldGroup.add(hexBody, hexRim, this.shieldRipple);
    this.scene.add(this.shieldGroup);
  }

  _buildAmbientParticles() {
    const count = 38;
    const positions = new Float32Array(count * 3);
    this.ambSpeeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 10.5;
      positions[i * 3 + 1] = Math.random() * 3.2;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 3.6;
      this.ambSpeeds[i] = 0.25 + Math.random() * 0.55;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: this.theme.particle,
      size: this.theme.mode === 'bubbles' ? 0.14 : 0.11,
      transparent: true,
      opacity: 0.78,
      depthWrite: false
    });
    this.ambPoints = new THREE.Points(geo, mat);
    this.scene.add(this.ambPoints);
  }

  _spawnSparks(origin, count, colorHex, speed, gravity) {
    const geo = new THREE.OctahedronGeometry(0.095, 0);
    const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 1 });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, mat.clone());
      m.position.copy(origin);
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.25) * Math.PI;
      const spd = speed * (0.45 + Math.random() * 0.85);
      m.userData = {
        vx: Math.cos(theta) * Math.cos(phi) * spd,
        vy: Math.abs(Math.sin(phi)) * spd + 1.2,
        vz: Math.sin(theta) * Math.cos(phi) * spd * 0.7,
        g: gravity ?? 5.5,
        life: 0,
        maxLife: 0.42 + Math.random() * 0.28
      };
      this.vfxGroup.add(m);
      this.particles.push(m);
    }
  }

  _spawnShockwave(origin, colorHex, maxScale, horizontal) {
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.46, 28), mat);
    mesh.position.copy(origin);
    if (horizontal) mesh.rotation.x = -Math.PI / 2;
    mesh.userData = { life: 0, maxLife: 0.42, maxScale: maxScale || 3.4 };
    this.vfxGroup.add(mesh);
    this.shockwaves.push(mesh);
  }

  _spawnLightning(targetPos, isUltimate) {
    const topPos = new THREE.Vector3(targetPos.x + (Math.random() - 0.5) * 0.5, 4.4, targetPos.z);
    const core = new THREE.Mesh(
      buildLightningGeometry(topPos, targetPos, 8),
      new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 1 })
    );
    const glow = new THREE.Mesh(
      buildLightningGeometry(topPos, targetPos, 6),
      new THREE.MeshBasicMaterial({ color: isUltimate ? 0xFACC15 : 0x38BDF8, transparent: true, opacity: 0.85 })
    );
    const grp = new THREE.Group();
    grp.add(glow, core);
    grp.userData = { life: 0, maxLife: isUltimate ? 0.44 : 0.30 };
    this.vfxGroup.add(grp);
    this.bolts.push(grp);
  }

  _launchProjectile(effect, isUltimate, onImpact) {
    const start = new THREE.Vector3(this.heroHome.x + 0.65, 1.15, this.heroHome.z);
    const end = new THREE.Vector3(this.monHome.x - 0.15, 1.15, this.monHome.z);

    let color = 0x38BDF8;
    let trailColor = 0xFEF08A;
    let mesh;

    if (effect === 'fire_shoot' || effect === 'lava_spark' || effect === 'underworld_flame') {
      color = effect === 'underworld_flame' ? 0xA855F7 : 0xF97316;
      trailColor = effect === 'underworld_flame' ? 0x38BDF8 : 0xFEF08A;
      mesh = new THREE.Group();
      mesh.add(
        new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), new THREE.MeshBasicMaterial({ color: 0xFFFBEB })),
        new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 10), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.65 }))
      );
    } else if (effect === 'giant_wave') {
      color = 0x06B6D4;
      trailColor = 0xBAE6FD;
      mesh = new THREE.Mesh(
        new THREE.TorusGeometry(0.42, 0.14, 10, 20, Math.PI * 1.4),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.92 })
      );
    } else if (effect === 'moon_arrow' || effect === 'heart_arrow' || effect === 'rainbow_shoot' || effect === 'shoot') {
      color = effect === 'heart_arrow' ? 0xF472B6 : effect === 'rainbow_shoot' ? 0xFACC15 : 0x7DD3FC;
      trailColor = 0xFFFFFF;
      mesh = new THREE.Mesh(
        new THREE.ConeGeometry(0.18, 0.95, 8),
        new THREE.MeshBasicMaterial({ color })
      );
      mesh.rotation.z = -Math.PI / 2;
    } else {
      // slash / pierce / golden_shield / sky_thunder / war_smash / default
      color = isUltimate ? 0xFACC15 : 0x38BDF8;
      trailColor = 0xFEF08A;
      mesh = new THREE.Mesh(
        new THREE.TorusGeometry(0.48, 0.1, 8, 20, Math.PI * 1.15),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95 })
      );
      mesh.rotation.z = -Math.PI * 0.45;
    }

    if (isUltimate) mesh.scale.setScalar(1.38);
    mesh.position.copy(start);
    this.vfxGroup.add(mesh);

    this.projectiles.push({
      mesh,
      start,
      end,
      effect,
      color,
      trailColor,
      isUltimate,
      t: 0,
      dur: 0.22,
      onImpact
    });
  }

  playAttack(opts = {}) {
    if (this.disposed) return;
    const effect = opts.effect || 'slash';
    const isUltimate = !!opts.isUltimate;
    const isCrit = !!opts.isCrit;
    const isWisdom = !!opts.isWisdom;
    const monsterHp = typeof opts.monsterHp === 'number' ? opts.monsterHp : 1;

    // 1. 영웅 돌진 & 3D 공격 모션
    if (this.heroRig && typeof this.heroRig.playAnim === 'function') {
      try { this.heroRig.playAnim('attack', 0.55); } catch (_) {}
    }
    this.heroAnim = { kind: 'attack', t: 0, dur: 0.48 };

    // 2. 무기별 3D 투사체 발사 -> 명중 시 임팩트 시퀀스
    const triggerImpact = () => {
      if (this.disposed) return;
      const impactPos = new THREE.Vector3(this.monHome.x, 1.15, this.monHome.z + 0.15);

      // 히트스톱 + 몬스터 플래시/넉백
      this.hitStopTimer = isUltimate ? 0.10 : 0.065;
      this.monUniforms.uFlash.value = 1.0;
      this.monAnim = { kind: 'hit', t: 0, dur: 0.44 };

      // 3D 카메라 줌인 + 쉐이크 + 포인트 라이트 섬광
      this.camFocusX = 1.15;
      this.camZoomTarget = isUltimate ? 0.95 : isCrit ? 0.62 : 0.40;
      this.camShake = isUltimate ? 0.34 : isCrit ? 0.21 : 0.14;
      this.flashLight.color.setHex(isUltimate ? 0xFACC15 : isWisdom ? 0x7DD3FC : 0xFEF08A);
      this.flashLight.intensity = isUltimate ? 6.5 : 3.6;

      // 3D 임팩트 파티클 & 쇼크웨이브
      if (effect === 'sky_thunder' || isUltimate) {
        this._spawnLightning(impactPos, isUltimate);
        if (isUltimate) {
          this._spawnLightning(new THREE.Vector3(this.monHome.x - 0.5, 1.1, this.monHome.z), true);
        }
      }
      const burstColor =
        effect === 'fire_shoot' || effect === 'lava_spark' ? 0xF97316 :
        effect === 'giant_wave' ? 0x38BDF8 :
        effect === 'heart_arrow' ? 0xF472B6 :
        effect === 'underworld_flame' ? 0xA855F7 : 0xFACC15;

      this._spawnShockwave(impactPos, burstColor, isUltimate ? 4.4 : 3.0, false);
      if (effect === 'earth_quake' || effect === 'war_smash' || isUltimate) {
        this._spawnShockwave(new THREE.Vector3(this.monHome.x, 0.22, this.monHome.z), 0xFEF08A, 4.2, true);
      }
      this._spawnSparks(impactPos, isUltimate ? 42 : isCrit ? 30 : 22, burstColor, isUltimate ? 5.2 : 3.8, 6.0);
      this._spawnSparks(impactPos, 10, 0xFFFFFF, 3.2, 4.5);

      // 격파 시 불꽃 소멸 셰이더 + 영웅 승리 점프
      if (monsterHp <= 0) {
        this.defeated = true;
        this._spawnSparks(impactPos, 38, 0xFACC15, 4.5, 2.2);
        if (this.heroRig && typeof this.heroRig.playAnim === 'function') {
          try { this.heroRig.playAnim('jump', 0.7); } catch (_) {}
        }
        this.heroAnim = { kind: 'victory', t: 0, dur: 0.75 };
      }
    };

    if (effect === 'sky_thunder') {
      window.setTimeout(triggerImpact, 110);
    } else {
      this._launchProjectile(effect, isUltimate, triggerImpact);
    }
  }

  playGuard() {
    if (this.disposed) return;
    // 몬스터가 영웅 쪽으로 돌진 -> 3D 황금 방패 전개 -> 스파크 튕김
    this.monAnim = { kind: 'counter', t: 0, dur: 0.56 };
    this.shieldAnim = { t: 0, dur: 0.68 };
    this.shieldGroup.visible = true;
    this.shieldGroup.scale.setScalar(0.2);

    if (this.heroRig && typeof this.heroRig.playAnim === 'function') {
      try { this.heroRig.playAnim('cheer', 0.55); } catch (_) {}
    }

    window.setTimeout(() => {
      if (this.disposed) return;
      this.camShake = 0.13;
      this.flashLight.position.set(-1.35, 1.2, 0.8);
      this.flashLight.color.setHex(0xFACC15);
      this.flashLight.intensity = 3.2;
      this._spawnSparks(new THREE.Vector3(-1.25, 1.1, 0.35), 20, 0xFEF08A, 3.6, 5.2);
      this._spawnShockwave(new THREE.Vector3(-1.25, 1.1, 0.35), 0x38BDF8, 2.4, false);
    }, 180);
  }

  playOneShot(name) {
    if (this.disposed || !this.heroRig || typeof this.heroRig.playAnim !== 'function') return;
    const key = String(name || 'cheer').toLowerCase();
    try { this.heroRig.playAnim(key, 0.55); } catch (_) {}
  }

  setBossRage(flag) {
    this.bossRage = !!flag;
    if (this.bossRage && this.monRingMat) {
      this.monRingMat.color.setHex(0xEF4444);
      this.monRingMat.emissive.setHex(0xDC2626);
      this.monRingMat.emissiveIntensity = 1.25;
    }
  }

  _updateCameraForSize(w, h) {
    const aspect = Math.max(1.2, w / Math.max(1, h));
    this.camera.aspect = aspect;

    // 가로/세로 모든 배틀 박스 비율에서 좌(-2.65) 영웅과 우(+2.65) 몬스터가 100% 프레임 안에 들도록 자동 거리 계산
    const halfSpan = 3.65;
    const vFovRad = THREE.MathUtils.degToRad(31);
    const tanHalfV = Math.tan(vFovRad / 2);
    const tanHalfH = tanHalfV * aspect;
    const neededZ = Math.max(7.2, Math.min(13.8, halfSpan / Math.max(0.28, tanHalfH)));

    this.camBasePos.set(0, 1.95 + (neededZ - 7.5) * 0.14, neededZ);
    this.camBaseLook.set(0, 1.02, 0);
    this.camera.fov = 31;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  _bindResize() {
    if (typeof ResizeObserver !== 'undefined') {
      this._ro = new ResizeObserver(() => {
        if (this.disposed || !this.container) return;
        const w = Math.max(200, this.container.clientWidth);
        const h = Math.max(80, this.container.clientHeight);
        this._updateCameraForSize(w, h);
      });
      this._ro.observe(this.container);
    }
  }

  _tick() {
    if (this.disposed) return;
    this._raf = window.requestAnimationFrame(() => this._tick());
    if (document.querySelector('#myth-modal-root .myth-modal-backdrop')) {
      this.clock.getDelta();
      return;
    }

    const rawDt = Math.min(0.05, this.clock.getDelta());
    const elapsed = this.clock.elapsedTime;

    // 히트스톱 순간에는 캐릭터/투사체 시간을 아주 잠깐 멈춰 묵직한 타격감 생성
    let dt = rawDt;
    if (this.hitStopTimer > 0) {
      this.hitStopTimer = Math.max(0, this.hitStopTimer - rawDt);
      dt = rawDt * 0.08;
    }

    // 1. 링 회전 & 보스 왕관 호버링
    this.heroRing.rotation.z = elapsed * 0.9;
    this.monRing.rotation.z = -elapsed * (this.bossRage ? 2.2 : 0.9);
    if (this.bossCrown) {
      this.bossCrown.rotation.y = elapsed * 1.4;
      this.bossCrown.position.y = (this.isBoss ? 2.64 : 2.3) + Math.sin(elapsed * 3.2) * 0.08;
    }

    // 2. 몬스터 셰이더 유니폼 업데이트
    this.monUniforms.uTime.value = elapsed;
    this.monUniforms.uFlash.value = Math.max(0, this.monUniforms.uFlash.value - rawDt * 4.5);
    this.rageLevel += ((this.bossRage ? 1 : 0) - this.rageLevel) * Math.min(1, rawDt * 3.5);
    this.monUniforms.uRage.value = this.rageLevel;
    this.rageLight.intensity = this.rageLevel * (2.2 + Math.sin(elapsed * 7.0) * 0.7);
    this.flashLight.intensity = Math.max(0, this.flashLight.intensity - rawDt * 14.0);

    if (this.defeated) {
      this.dissolveVal = Math.min(1.05, this.dissolveVal + rawDt * 1.35);
      this.monUniforms.uDissolve.value = this.dissolveVal;
      if (this.bossCrown) this.bossCrown.visible = this.dissolveVal < 0.6;
    }

    // 3. 영웅 3D 애니메이션 (돌진 / 승리 점프)
    if (this.heroAnim) {
      this.heroAnim.t += dt;
      const u = Math.min(1, this.heroAnim.t / this.heroAnim.dur);
      if (this.heroAnim.kind === 'attack') {
        const lunge = Math.sin(u * Math.PI);
        this.heroPivot.position.set(
          this.heroHome.x + lunge * 1.25,
          this.heroHome.y + Math.sin(u * Math.PI) * 0.32,
          this.heroHome.z - lunge * 0.18
        );
        this.heroRig.root.rotation.z = -lunge * 0.16;
      } else if (this.heroAnim.kind === 'victory') {
        const hop = Math.abs(Math.sin(u * Math.PI * 2));
        this.heroPivot.position.set(this.heroHome.x, this.heroHome.y + hop * 0.65, this.heroHome.z);
        this.heroRig.root.rotation.y = 0.56 - Math.sin(u * Math.PI) * 0.42;
      }
      if (u >= 1) {
        this.heroPivot.position.copy(this.heroHome);
        this.heroRig.root.rotation.z = 0;
        this.heroRig.root.rotation.y = 0.56;
        this.heroAnim = null;
      }
    }
    if (this.heroRig) this.heroRig.update(dt);

    // 4. 몬스터 피격 넉백 & 반격 돌진
    if (this.monAnim) {
      this.monAnim.t += dt;
      const u = Math.min(1, this.monAnim.t / this.monAnim.dur);
      if (this.monAnim.kind === 'hit') {
        const k = Math.sin(u * Math.PI);
        this.monPivot.position.set(
          this.monHome.x + k * 0.55,
          this.monHome.y + k * 0.22,
          this.monHome.z
        );
        this.monUniforms.uHitWobble.value = 1 - u;
      } else if (this.monAnim.kind === 'counter') {
        // 0..0.42 돌진, 0.42..1.0 방패에 튕겨 복귀
        const lunge = u < 0.42 ? (u / 0.42) : Math.max(0, 1 - (u - 0.42) / 0.58);
        const eased = Math.sin(lunge * Math.PI * 0.5);
        this.monPivot.position.set(
          this.monHome.x - eased * 2.45,
          this.monHome.y + Math.sin(u * Math.PI) * 0.25,
          this.monHome.z + eased * 0.35
        );
      }
      if (u >= 1) {
        this.monPivot.position.copy(this.monHome);
        this.monUniforms.uHitWobble.value = 0;
        this.monAnim = null;
      }
    }

    // 5. 3D 황금 방패(Aegis) 가드 연출
    if (this.shieldAnim) {
      this.shieldAnim.t += rawDt;
      const u = Math.min(1, this.shieldAnim.t / this.shieldAnim.dur);
      const pop = u < 0.22 ? (u / 0.22) * 1.12 : u < 0.75 ? 1.0 : Math.max(0.01, 1 - (u - 0.75) / 0.25);
      this.shieldGroup.scale.setScalar(pop);
      this.shieldRipple.scale.setScalar(1 + u * 0.9);
      this.shieldRipple.material.opacity = Math.max(0, (1 - u) * 0.85);
      if (u >= 1) {
        this.shieldGroup.visible = false;
        this.shieldAnim = null;
      }
    }

    // 6. 3D 투사체 이동 & 꼬리 파티클
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.t += dt;
      const u = Math.min(1, p.t / p.dur);
      p.mesh.position.lerpVectors(p.start, p.end, u);
      p.mesh.position.y += Math.sin(u * Math.PI) * 0.65;
      p.mesh.rotation.x += dt * 11;
      p.mesh.rotation.y += dt * 8;
      if (Math.random() < 0.85) {
        this._spawnSparks(p.mesh.position, 1, p.trailColor, 1.1, 1.5);
      }
      if (u >= 1) {
        this.vfxGroup.remove(p.mesh);
        this.projectiles.splice(i, 1);
        if (typeof p.onImpact === 'function') p.onImpact();
      }
    }

    // 7. 3D 임팩트 파티클 업데이트
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const sp = this.particles[i];
      sp.userData.life += rawDt;
      if (sp.userData.life >= sp.userData.maxLife) {
        this.vfxGroup.remove(sp);
        if (sp.material) sp.material.dispose();
        this.particles.splice(i, 1);
      } else {
        sp.position.x += sp.userData.vx * rawDt;
        sp.position.y += sp.userData.vy * rawDt;
        sp.position.z += sp.userData.vz * rawDt;
        sp.userData.vy -= sp.userData.g * rawDt;
        sp.rotation.x += rawDt * 8;
        sp.rotation.y += rawDt * 6;
        const r = 1 - sp.userData.life / sp.userData.maxLife;
        sp.scale.setScalar(Math.max(0.01, r));
        sp.material.opacity = r;
      }
    }

    // 8. 쇼크웨이브 & 번개
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.userData.life += rawDt;
      const u = sw.userData.life / sw.userData.maxLife;
      if (u >= 1) {
        this.vfxGroup.remove(sw);
        sw.geometry.dispose();
        sw.material.dispose();
        this.shockwaves.splice(i, 1);
      } else {
        sw.scale.setScalar(0.4 + u * sw.userData.maxScale);
        sw.material.opacity = (1 - u) * 0.9;
      }
    }
    for (let i = this.bolts.length - 1; i >= 0; i--) {
      const b = this.bolts[i];
      b.userData.life += rawDt;
      const u = b.userData.life / b.userData.maxLife;
      if (u >= 1) {
        this.vfxGroup.remove(b);
        b.children.forEach((c) => { c.geometry.dispose(); c.material.dispose(); });
        this.bolts.splice(i, 1);
      } else {
        const op = 1 - u;
        b.children.forEach((c) => { c.material.opacity = op; });
      }
    }

    // 9. 환경 파티클 (불티 / 물방울 / 빛가루)
    const ambPos = this.ambPoints.geometry.attributes.position;
    const rageBoost = 1 + this.rageLevel * 1.4;
    for (let i = 0; i < ambPos.count; i++) {
      let y = ambPos.getY(i) + this.ambSpeeds[i] * rawDt * rageBoost;
      let x = ambPos.getX(i) + Math.sin(elapsed * 1.4 + i) * 0.004;
      if (y > 3.3) y = 0.05;
      ambPos.setXY(i, x, y);
    }
    ambPos.needsUpdate = true;

    // 10. 3D 카메라 줌인 & 감쇠 쉐이크
    this.camZoom += (this.camZoomTarget - this.camZoom) * Math.min(1, rawDt * 12);
    this.camZoomTarget *= Math.pow(0.06, rawDt);
    this.camShake *= Math.pow(0.003, rawDt);

    const sx = (Math.random() - 0.5) * 2 * this.camShake;
    const sy = (Math.random() - 0.5) * 2 * this.camShake;
    this.camera.position.set(
      this.camBasePos.x + this.camFocusX * this.camZoom * 0.55 + sx,
      this.camBasePos.y - this.camZoom * 0.22 + sy,
      this.camBasePos.z - this.camZoom * 1.65
    );
    this._tmpLook.set(
      this.camBaseLook.x + this.camFocusX * this.camZoom * 0.45,
      this.camBaseLook.y,
      this.camBaseLook.z
    );
    this.camera.lookAt(this._tmpLook);

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    if (this._raf) window.cancelAnimationFrame(this._raf);
    if (this._ro) this._ro.disconnect();
    try {
      if (this.monMat) this.monMat.dispose();
      if (this.ambPoints) {
        this.ambPoints.geometry.dispose();
        this.ambPoints.material.dispose();
      }
      this.renderer.dispose();
      this.renderer.forceContextLoss();
    } catch (_) {}
    if (this.canvas && this.canvas.parentNode) {
      this.canvas.parentNode.removeChild(this.canvas);
    }
  }
}

let activeArena = null;

function mount(container, opts) {
  dispose();
  if (!container) return null;
  try {
    activeArena = new BattleArena3D(container, opts);
    return activeArena;
  } catch (err) {
    console.warn('3D BattleArena fallback:', err);
    return null;
  }
}

function dispose() {
  if (activeArena) {
    activeArena.dispose();
    activeArena = null;
  }
}

function getActive() {
  return activeArena;
}

MythRPG.battle3d = {
  mount,
  dispose,
  getActive
};

window.dispatchEvent(new Event('mythbattle3d:ready'));
