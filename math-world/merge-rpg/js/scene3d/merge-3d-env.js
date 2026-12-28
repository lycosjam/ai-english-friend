/**
 * merge-rpg/js/scene3d/merge-3d-env.js (v3.3)
 * 프로시저럴 3D 아레나 환경 빌더 (총 8종 경기장 + 보스전 변형)
 * - olympus(올림포스) / scroll(두루마리) / red_cliff(적벽 화염) / stark_tower(어벤져스 타워)
 * - titan_ruins(타이탄 폐허) / colosseum(로마 콜로세움) / atlantis(아틀란티스) / tartarus(타르타로스)
 * + 5x3(15칸) 아군 기지 격자 빌더
 */
import { BOARD_SLOTS } from '../data/merge-config.js?v=20261228b';
import { disposeObject3D } from './merge-3d-actors.js?v=20261228b';

const SKY_VERT = `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SKY_FRAG = `
  uniform vec3 uTop;
  uniform vec3 uMid;
  uniform vec3 uHor;
  varying vec3 vWorldPos;
  void main() {
    float h = clamp(normalize(vWorldPos).y, -0.1, 1.0);
    vec3 col = mix(uHor, uMid, smoothstep(-0.05, 0.28, h));
    col = mix(col, uTop, smoothstep(0.24, 0.85, h));
    gl_FragColor = vec4(col, 1.0);
  }
`;

const IS_MOBILE = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '') || (navigator.maxTouchPoints > 1);
const _floorTexCache = new Map();
const _waterfallTexCache = new Map();

const FLOOR_PALETTES = {
  olympus:     { stops: ['#ffffff', '#fffbeb', '#f3e8d0', '#d4a74a'], ring: '#d97706', inner: '#facc15', centerStroke: 'rgba(217,119,6,0.55)', centerFill: 'rgba(250,204,21,0.36)', grid: 'rgba(180,130,50,0.22)' },
  scroll:      { stops: ['#fef9e7', '#ebd5b3', '#c7a274', '#8c5a2b'], ring: '#b91c1c', inner: '#facc15', centerStroke: 'rgba(185,28,28,0.55)', centerFill: 'rgba(245,158,11,0.28)', grid: 'rgba(140,90,43,0.26)' },
  red_cliff:   { stops: ['#fef3c7', '#d97706', '#991b1b', '#450a0a'], ring: '#facc15', inner: '#ef4444', centerStroke: 'rgba(250,204,21,0.72)', centerFill: 'rgba(239,68,68,0.36)', grid: 'rgba(120,20,20,0.32)' },
  stark_tower: { stops: ['#1e293b', '#0f172a', '#0c4a6e', '#020617'], ring: '#38bdf8', inner: '#0ea5e9', centerStroke: 'rgba(56,189,248,0.85)', centerFill: 'rgba(14,165,233,0.26)', grid: 'rgba(56,189,248,0.28)' },
  titan_ruins: { stops: ['#fed7aa', '#c2410c', '#7c2d12', '#3b0764'], ring: '#f59e0b', inner: '#a855f7', centerStroke: 'rgba(250,204,21,0.75)', centerFill: 'rgba(168,85,247,0.34)', grid: 'rgba(251,146,60,0.30)' },
  colosseum:   { stops: ['#fefce8', '#fde68a', '#d6b475', '#926c35'], ring: '#b45309', inner: '#dc2626', centerStroke: 'rgba(180,83,9,0.62)', centerFill: 'rgba(220,38,38,0.24)', grid: 'rgba(146,108,53,0.28)' },
  atlantis:    { stops: ['#ecfeff', '#a5f3fc', '#0891b2', '#164e63'], ring: '#22d3ee', inner: '#facc15', centerStroke: 'rgba(34,211,238,0.78)', centerFill: 'rgba(6,182,212,0.34)', grid: 'rgba(14,116,144,0.32)' },
  tartarus:    { stops: ['#27272a', '#18181b', '#450a0a', '#09090b'], ring: '#ef4444', inner: '#a855f7', centerStroke: 'rgba(239,68,68,0.82)', centerFill: 'rgba(168,85,247,0.34)', grid: 'rgba(239,68,68,0.30)' }
};

function makeArenaFloorTexture(THREE, theme, isBoss) {
  const key = `${theme}|${isBoss ? 'boss' : 'normal'}`;
  if (_floorTexCache.has(key)) return _floorTexCache.get(key);

  const pal = FLOOR_PALETTES[theme] || FLOOR_PALETTES.olympus;
  const size = IS_MOBILE ? 512 : 1024;
  const scale = size / 1024;
  const cvs = document.createElement('canvas');
  cvs.width = size;
  cvs.height = size;
  const ctx = cvs.getContext('2d');
  ctx.save();
  ctx.scale(scale, scale);
  const cx = 512, cy = 512;

  const bg = ctx.createRadialGradient(cx, cy, 30, cx, cy, 512);
  if (isBoss && (theme === 'olympus' || theme === 'scroll' || theme === 'colosseum')) {
    bg.addColorStop(0, '#fde68a');
    bg.addColorStop(0.45, '#d97706');
    bg.addColorStop(0.82, '#9a3412');
    bg.addColorStop(1, '#451a03');
  } else {
    bg.addColorStop(0, pal.stops[0]);
    bg.addColorStop(0.48, pal.stops[1]);
    bg.addColorStop(0.84, pal.stops[2]);
    bg.addColorStop(1, pal.stops[3]);
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 1024);

  ctx.strokeStyle = isBoss ? 'rgba(250,204,21,0.32)' : pal.grid;
  ctx.lineWidth = theme === 'stark_tower' ? 5 : 4;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 140, cy + Math.sin(a) * 140);
    ctx.lineTo(cx + Math.cos(a) * 485, cy + Math.sin(a) * 485);
    ctx.stroke();
  }
  [180, 310, 420, 468].forEach((r) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // 네온 타워 전용 직교 그리드 라인
  if (theme === 'stark_tower') {
    ctx.strokeStyle = 'rgba(56,189,248,0.16)';
    ctx.lineWidth = 3;
    for (let g = 128; g < 1024; g += 128) {
      ctx.beginPath(); ctx.moveTo(g, 40); ctx.lineTo(g, 984); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(40, g); ctx.lineTo(984, g); ctx.stroke();
    }
  }

  ctx.strokeStyle = isBoss ? '#fde047' : pal.ring;
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.arc(cx, cy, 468, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = pal.inner;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(cx, cy, 444, 0, Math.PI * 2);
  ctx.stroke();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = isBoss ? 'rgba(239,68,68,0.78)' : pal.centerStroke;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(0, 0, 155, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = isBoss ? 'rgba(250,204,21,0.38)' : pal.centerFill;
  ctx.beginPath();
  const points = theme === 'tartarus' ? 12 : (theme === 'stark_tower' ? 8 : 16);
  for (let i = 0; i < points; i++) {
    const a = (i / points) * Math.PI * 2;
    const rad = i % 2 === 0 ? 142 : 76;
    if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = isBoss ? 'rgba(254,240,138,0.65)' : pal.centerStroke;
  ctx.lineWidth = 6;
  ctx.setLineDash([18, 12]);
  ctx.beginPath();
  ctx.moveTo(-430, 0);
  ctx.lineTo(430, 0);
  ctx.stroke();
  ctx.restore();
  ctx.restore();

  const tex = new THREE.CanvasTexture(cvs);
  if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = IS_MOBILE ? 2 : 4;
  tex.userData = { _sharedTex: true };
  _floorTexCache.set(key, tex);
  return tex;
}

function makeWaterfallTexture(THREE) {
  const key = 'waterfall';
  if (_waterfallTexCache.has(key)) return _waterfallTexCache.get(key);

  const cvs = document.createElement('canvas');
  cvs.width = 128;
  cvs.height = 256;
  const ctx = cvs.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 128, 0);
  g.addColorStop(0, '#38bdf8');
  g.addColorStop(0.5, '#7dd3fc');
  g.addColorStop(1, '#0ea5e9');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 256);

  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  for (let i = 0; i < 24; i++) {
    const x = (i * 37) % 118;
    const y = (i * 53) % 230;
    ctx.fillRect(x, y, 6 + (i % 4) * 2, 22 + (i % 3) * 14);
  }
  const tex = new THREE.CanvasTexture(cvs);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  tex.userData = { _sharedTex: true };
  _waterfallTexCache.set(key, tex);
  return tex;
}

const SKY_PALETTES = {
  olympus:     [0x0EA5E9, 0x7DD3FC, 0xFEF9C3],
  scroll:      [0x0284C7, 0x7DD3FC, 0xFDE68A],
  red_cliff:   [0x450A0A, 0xB91C1C, 0xFB923C],
  stark_tower: [0x020617, 0x0F172A, 0x0284C7],
  titan_ruins: [0x2E1065, 0x9A3412, 0xF59E0B],
  colosseum:   [0x0369A1, 0x38BDF8, 0xFEF08A],
  atlantis:    [0x083344, 0x0E7490, 0x67E8F9],
  tartarus:    [0x09090B, 0x3B0764, 0xDC2626]
};

function buildSkyDome(THREE, theme, isBoss) {
  let top, mid, hor;
  if (isBoss && (theme === 'olympus' || theme === 'scroll' || theme === 'colosseum')) {
    top = new THREE.Color(0x3B0764);
    mid = new THREE.Color(0xC2410C);
    hor = new THREE.Color(0xFACC15);
  } else {
    const p = SKY_PALETTES[theme] || SKY_PALETTES.olympus;
    top = new THREE.Color(p[0]);
    mid = new THREE.Color(p[1]);
    hor = new THREE.Color(p[2]);
  }
  const mat = new THREE.ShaderMaterial({
    vertexShader: SKY_VERT,
    fragmentShader: SKY_FRAG,
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTop: { value: top },
      uMid: { value: mid },
      uHor: { value: hor }
    }
  });
  return new THREE.Mesh(new THREE.SphereGeometry(48, 24, 16), mat);
}

function buildStylizedTree(THREE, x, z, scale, leafColors) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.24, 1.15, 7),
    new THREE.MeshToonMaterial({ color: 0x78350F })
  );
  trunk.position.y = 0.58;
  trunk.castShadow = true;
  g.add(trunk);

  const puffs = [
    [0, 1.48, 0, 0.72, leafColors[0]],
    [-0.42, 1.24, 0.18, 0.50, leafColors[1]],
    [0.42, 1.26, -0.15, 0.52, leafColors[1]],
    [0.05, 1.92, -0.05, 0.48, leafColors[2]]
  ];
  puffs.forEach(([px, py, pz, r, col]) => {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), new THREE.MeshToonMaterial({ color: col }));
    m.position.set(px, py, pz);
    m.castShadow = true;
    g.add(m);
  });

  g.position.set(x, 0, z);
  g.scale.setScalar(scale);
  return g;
}

function buildBrazier(THREE, x, z, isBoss, animList) {
  const g = new THREE.Group();
  const ped = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.44, 0.95, 8),
    new THREE.MeshToonMaterial({ color: 0xB45309 })
  );
  ped.position.y = 0.48;
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.28, 0.36, 8),
    new THREE.MeshToonMaterial({ color: 0xF59E0B })
  );
  bowl.position.y = 1.05;
  const core = new THREE.Mesh(
    new THREE.ConeGeometry(isBoss ? 0.42 : 0.30, isBoss ? 1.15 : 0.78, 7),
    new THREE.MeshBasicMaterial({ color: 0xF97316 })
  );
  core.position.y = 1.48;
  const inner = new THREE.Mesh(
    new THREE.ConeGeometry(isBoss ? 0.24 : 0.17, isBoss ? 0.76 : 0.52, 6),
    new THREE.MeshBasicMaterial({ color: 0xFEF08A })
  );
  inner.position.y = 1.38;
  g.add(ped, bowl, core, inner);
  g.position.set(x, 0, z);

  const seed = x * 1.7 + z;
  animList.push((t) => {
    const s = 1 + Math.sin(t * 11 + seed) * 0.16;
    core.scale.set(1, s, 1);
    inner.scale.set(1, 1 + Math.cos(t * 14 + seed) * 0.2, 1);
  });
  return g;
}

function buildCrystalCluster(THREE, x, z, colorHex, animList) {
  const g = new THREE.Group();
  const mat = new THREE.MeshToonMaterial({ color: colorHex, emissive: colorHex, emissiveIntensity: 0.45 });
  [
    [0, 0.55, 0, 0.22, 1.1, 0, 0],
    [-0.22, 0.38, 0.12, 0.15, 0.76, 0.15, 0.28],
    [0.2, 0.32, -0.1, 0.14, 0.64, -0.12, -0.3]
  ].forEach(([cx, cy, cz, r, h, rx, rz]) => {
    const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 5), mat);
    c.position.set(cx, cy, cz);
    c.rotation.set(rx, 0, rz);
    g.add(c);
  });
  g.position.set(x, 0, z);
  const seed = x + z;
  animList.push((t) => {
    mat.emissiveIntensity = 0.35 + Math.sin(t * 3.5 + seed) * 0.2;
  });
  return g;
}

function buildCloudSea(THREE, isBoss, animList) {
  const grp = new THREE.Group();
  const cColor = isBoss ? 0xFDBA74 : 0xFFFFFF;
  const cMat = new THREE.MeshToonMaterial({ color: cColor, transparent: true, opacity: 0.92 });
  const clouds = [];
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const dist = 8.8 + (i % 3) * 2.1;
    const cl = new THREE.Group();
    const rMain = 1.1 + (i % 3) * 0.35;
    cl.add(new THREE.Mesh(new THREE.SphereGeometry(rMain, 10, 8), cMat));
    const p1 = new THREE.Mesh(new THREE.SphereGeometry(rMain * 0.72, 8, 6), cMat);
    p1.position.set(rMain * 0.7, -0.12, 0.15);
    const p2 = new THREE.Mesh(new THREE.SphereGeometry(rMain * 0.65, 8, 6), cMat);
    p2.position.set(-rMain * 0.65, -0.15, -0.1);
    cl.add(p1, p2);
    cl.position.set(Math.cos(a) * dist, -1.65 - (i % 2) * 0.4, Math.sin(a) * dist * 0.68 - 1.5);
    grp.add(cl);
    clouds.push({ cl, baseY: cl.position.y, seed: i * 1.13 });
  }
  animList.push((t) => {
    clouds.forEach((c) => {
      c.cl.position.y = c.baseY + Math.sin(t * 1.1 + c.seed) * 0.22;
    });
  });
  return grp;
}

function buildFloatingParticles(THREE, theme, isBoss, animList) {
  const grp = new THREE.Group();
  const PARTICLE_COLORS = {
    olympus: 0xFEF08A,
    scroll: 0xF9A8D4,
    red_cliff: 0xFB923C,
    stark_tower: 0x38BDF8,
    titan_ruins: 0xC084FC,
    colosseum: 0xFDE68A,
    atlantis: 0x67E8F9,
    tartarus: 0xEF4444
  };
  const col = isBoss && theme === 'olympus' ? 0xFB923C : (PARTICLE_COLORS[theme] || 0xFEF08A);
  const geo = theme === 'scroll' && !isBoss
    ? new THREE.PlaneGeometry(0.16, 0.12)
    : (theme === 'atlantis' ? new THREE.SphereGeometry(0.08, 7, 6) : new THREE.OctahedronGeometry(0.08, 0));
  const mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85, side: THREE.DoubleSide });
  const motes = [];
  const riseMode = isBoss || theme === 'red_cliff' || theme === 'tartarus' || theme === 'atlantis' || theme === 'stark_tower';
  for (let i = 0; i < 24; i++) {
    const m = new THREE.Mesh(geo, mat);
    const bx = (Math.random() - 0.5) * 14;
    const by = 0.6 + Math.random() * 4.5;
    const bz = (Math.random() - 0.5) * 8;
    m.position.set(bx, by, bz);
    grp.add(m);
    motes.push({ m, bx, by, bz, spd: 0.35 + Math.random() * 0.55, seed: Math.random() * 6.28 });
  }
  animList.push((t) => {
    motes.forEach((it) => {
      if (riseMode) {
        it.m.position.y = ((it.by + t * it.spd) % 5.0) + 0.3;
        it.m.position.x = it.bx + Math.sin(t * 2 + it.seed) * 0.35;
      } else {
        it.m.position.y = it.by + Math.sin(t * it.spd * 2 + it.seed) * 0.45;
        it.m.position.x = it.bx + Math.cos(t * it.spd + it.seed) * 0.55;
      }
      it.m.rotation.y = t * 1.6 + it.seed;
      it.m.rotation.x = t * 1.1 + it.seed;
    });
  });
  return grp;
}

function buildWarBanner(THREE, x, z, flagHex, animList) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.07, 3.2, 6),
    new THREE.MeshToonMaterial({ color: 0x78350F })
  );
  pole.position.y = 1.6;
  const tip = new THREE.Mesh(
    new THREE.ConeGeometry(0.12, 0.32, 5),
    new THREE.MeshToonMaterial({ color: 0xFACC15 })
  );
  tip.position.y = 3.32;
  const flag = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 1.35, 0.06),
    new THREE.MeshToonMaterial({ color: flagHex })
  );
  flag.position.set(0.5, 2.35, 0);
  const trim = new THREE.Mesh(
    new THREE.BoxGeometry(0.98, 0.16, 0.08),
    new THREE.MeshToonMaterial({ color: 0xFACC15 })
  );
  trim.position.set(0.5, 2.95, 0);
  g.add(pole, tip, flag, trim);
  g.position.set(x, 0, z);
  const seed = x * 1.3 + z;
  animList.push((t) => {
    flag.rotation.y = Math.sin(t * 3.8 + seed) * 0.22;
    trim.rotation.y = flag.rotation.y;
  });
  return g;
}

export function buildArenaEnvironment(THREE, theme, isBoss) {
  const grp = new THREE.Group();
  const animList = [];

  grp.add(buildSkyDome(THREE, theme, isBoss));

  const SUN_COLORS = {
    olympus: 0xFEF08A,
    scroll: 0xFEF08A,
    red_cliff: 0xF97316,
    stark_tower: 0xE0F2FE,
    titan_ruins: 0xA855F7,
    colosseum: 0xFEF08A,
    atlantis: 0x67E8F9,
    tartarus: 0xEF4444
  };
  const sunOrb = new THREE.Mesh(
    new THREE.SphereGeometry(isBoss || theme === 'titan_ruins' ? 2.8 : 2.1, 16, 12),
    new THREE.MeshBasicMaterial({ color: isBoss && theme === 'olympus' ? 0xF97316 : (SUN_COLORS[theme] || 0xFEF08A) })
  );
  sunOrb.position.set(isBoss ? 0 : 7.5, isBoss ? 7.2 : 10.5, -24);
  grp.add(sunOrb);

  // 5x3 기지 격자가 여유롭게 들어오도록 가로 폭 살짝 확장
  const floorTex = makeArenaFloorTexture(THREE, theme, isBoss);
  const arenaTop = new THREE.Mesh(
    new THREE.CylinderGeometry(6.3, 6.6, 0.28, 40),
    new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: theme === 'stark_tower' ? 0.32 : 0.55,
      metalness: theme === 'stark_tower' ? 0.35 : 0.08
    })
  );
  arenaTop.scale.set(0.92, 1, 1.06);
  arenaTop.position.set(0, -0.14, 0.15);
  arenaTop.receiveShadow = true;
  grp.add(arenaTop);

  const RIM_COLORS = {
    olympus: 0xF59E0B,
    scroll: 0xD97706,
    red_cliff: 0xDC2626,
    stark_tower: 0x38BDF8,
    titan_ruins: 0xA855F7,
    colosseum: 0xB45309,
    atlantis: 0x22D3EE,
    tartarus: 0xEF4444
  };
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(6.48, 0.16, 10, 48),
    new THREE.MeshToonMaterial({ color: isBoss ? 0xEF4444 : (RIM_COLORS[theme] || 0xF59E0B) })
  );
  rim.rotation.x = Math.PI / 2;
  rim.scale.set(0.92, 1.06, 1);
  rim.position.set(0, 0.02, 0.15);
  grp.add(rim);

  const BASE_COLORS = {
    olympus: 0x94A3B8,
    scroll: 0x78502A,
    red_cliff: 0x450A0A,
    stark_tower: 0x1E293B,
    titan_ruins: 0x7C2D12,
    colosseum: 0xA16207,
    atlantis: 0x0E7490,
    tartarus: 0x18181B
  };
  const islandBase = new THREE.Mesh(
    new THREE.CylinderGeometry(6.4, 4.1, 1.85, 16),
    new THREE.MeshToonMaterial({ color: BASE_COLORS[theme] || 0x94A3B8 })
  );
  islandBase.scale.set(0.92, 1, 1.06);
  islandBase.position.set(0, -1.2, 0.15);
  grp.add(islandBase);

  if (theme === 'olympus' || theme === 'scroll' || theme === 'colosseum') {
    grp.add(buildCloudSea(THREE, isBoss, animList));
  }

  if (theme === 'scroll') {
    const wallMat = new THREE.MeshToonMaterial({ color: 0x8C6239 });
    const wall = new THREE.Mesh(new THREE.BoxGeometry(15.2, 2.2, 0.9), wallMat);
    wall.position.set(0, 1.1, -6.1);
    grp.add(wall);
    for (let x = -7.0; x <= 7.0; x += 1.4) {
      const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.55, 1.0), wallMat);
      merlon.position.set(x, 2.45, -6.1);
      grp.add(merlon);
    }
    const gate = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.8, 1.3), new THREE.MeshToonMaterial({ color: 0xB91C1C }));
    gate.position.set(0, 1.4, -6.2);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.0, 1.25, 4), new THREE.MeshToonMaterial({ color: 0x1E293B }));
    roof.rotation.y = Math.PI / 4;
    roof.position.set(0, 3.35, -6.2);
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.2, 0.25), new THREE.MeshToonMaterial({ color: 0xFACC15 }));
    ridge.position.set(0, 3.95, -6.2);
    grp.add(gate, roof, ridge);

    grp.add(buildStylizedTree(THREE, -5.2, -4.4, 1.15, [0xF472B6, 0xFBCFE8, 0xEC4899]));
    grp.add(buildStylizedTree(THREE, 5.2, -4.4, 1.15, [0xF472B6, 0xFBCFE8, 0xEC4899]));
    grp.add(buildBrazier(THREE, -4.1, -5.0, isBoss, animList));
    grp.add(buildBrazier(THREE, 4.1, -5.0, isBoss, animList));

  } else if (theme === 'red_cliff') {
    // 1) 적벽 화염 성채 (삼국지)
    const wallMat = new THREE.MeshToonMaterial({ color: 0x7F1D1D });
    const stoneMat = new THREE.MeshToonMaterial({ color: 0x450A0A });
    const wall = new THREE.Mesh(new THREE.BoxGeometry(15.6, 2.5, 1.0), wallMat);
    wall.position.set(0, 1.25, -6.2);
    grp.add(wall);
    for (let x = -7.0; x <= 7.0; x += 1.4) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.65, 1.1), stoneMat);
      m.position.set(x, 2.8, -6.2);
      grp.add(m);
    }
    // 중앙 누각
    const tower = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.0, 1.5), new THREE.MeshToonMaterial({ color: 0x991B1B }));
    tower.position.set(0, 1.5, -6.3);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.4, 1.4, 4), new THREE.MeshToonMaterial({ color: 0x1E293B }));
    roof.rotation.y = Math.PI / 4;
    roof.position.set(0, 3.65, -6.3);
    const crest = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.24, 0.28), new THREE.MeshToonMaterial({ color: 0xFACC15 }));
    crest.position.set(0, 4.3, -6.3);
    grp.add(tower, roof, crest);

    // 펄럭이는 전장 깃발 & 4개 대형 화로
    grp.add(buildWarBanner(THREE, -5.2, -5.1, 0xDC2626, animList));
    grp.add(buildWarBanner(THREE, 5.2, -5.1, 0xEAB308, animList));
    grp.add(buildBrazier(THREE, -3.9, -5.1, true, animList));
    grp.add(buildBrazier(THREE, 3.9, -5.1, true, animList));
    grp.add(buildBrazier(THREE, -5.1, 1.2, true, animList));
    grp.add(buildBrazier(THREE, 5.1, 1.2, true, animList));

  } else if (theme === 'stark_tower') {
    // 2) 어벤져스 타워 옥상 (네온 시티 · 마블 지구)
    const bldgMat = new THREE.MeshToonMaterial({ color: 0x0F172A });
    const neonMat = new THREE.MeshBasicMaterial({ color: 0x38BDF8 });
    const skyline = [
      [-6.8, 4.8, -8.5, 2.0], [-4.5, 6.2, -9.2, 1.8], [-2.0, 5.4, -9.8, 2.2],
      [0.2, 7.6, -10.2, 2.4], [2.8, 5.8, -9.5, 2.0], [5.2, 6.6, -9.0, 1.8], [7.2, 4.5, -8.4, 2.0]
    ];
    skyline.forEach(([bx, bh, bz, bw]) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bw * 0.8), bldgMat);
      b.position.set(bx, bh * 0.5 - 1.4, bz);
      grp.add(b);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.72, 0.14, bw * 0.84), neonMat);
      strip.position.set(bx, bh - 1.7, bz);
      grp.add(strip);
    });
    // 좌우 에너지 코어 파일런
    const cores = [];
    [-4.8, 4.8].forEach((px) => {
      const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 2.8, 8), new THREE.MeshToonMaterial({ color: 0x334155 }));
      pylon.position.set(px, 1.4, -4.8);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.08, 8, 20), neonMat);
      ring.position.set(px, 2.9, -4.8);
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), new THREE.MeshBasicMaterial({ color: 0x7DD3FC }));
      orb.position.set(px, 2.9, -4.8);
      grp.add(pylon, ring, orb);
      cores.push({ ring, orb, px });
    });
    animList.push((t) => {
      cores.forEach((c) => {
        c.ring.rotation.y = t * 1.8;
        c.orb.rotation.y = -t * 2.4;
        c.orb.position.y = 2.9 + Math.sin(t * 3 + c.px) * 0.16;
      });
    });

  } else if (theme === 'titan_ruins') {
    // 3) 타이탄 행성 폐허 (마블 우주)
    const rockMat = new THREE.MeshToonMaterial({ color: 0x7C2D12 });
    const darkRockMat = new THREE.MeshToonMaterial({ color: 0x451A03 });
    // 기울어진 거대 폐허 기둥들
    [
      [-5.2, -5.2, 3.6, 0.22], [-2.2, -6.2, 4.4, -0.18],
      [2.4, -6.0, 4.0, 0.25], [5.4, -5.0, 3.2, -0.28]
    ].forEach(([px, pz, h, rz]) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.95, h, 0.95), rockMat);
      col.position.set(px, h * 0.45, pz);
      col.rotation.z = rz;
      grp.add(col);
    });
    // 공중에 떠서 회전하는 운석 파편들
    const rocks = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const dist = 7.4 + (i % 3) * 1.2;
      const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45 + (i % 3) * 0.22, 0), i % 2 === 0 ? rockMat : darkRockMat);
      const baseY = 1.6 + (i % 4) * 0.95;
      rk.position.set(Math.cos(a) * dist, baseY, Math.sin(a) * dist * 0.55 - 3.6);
      grp.add(rk);
      rocks.push({ rk, baseY, seed: i * 1.3 });
    }
    animList.push((t) => {
      rocks.forEach((r) => {
        r.rk.position.y = r.baseY + Math.sin(t * 1.4 + r.seed) * 0.35;
        r.rk.rotation.y = t * 0.6 + r.seed;
        r.rk.rotation.x = t * 0.4 + r.seed;
      });
    });
    grp.add(buildCrystalCluster(THREE, -4.8, 1.5, 0xA855F7, animList));
    grp.add(buildCrystalCluster(THREE, 4.8, 1.5, 0xF59E0B, animList));

  } else if (theme === 'colosseum') {
    // 4) 로마 콜로세움 원형 경기장 (그리스·로마)
    const sandStone = new THREE.MeshToonMaterial({ color: 0xE7D5B4 });
    const archDark = new THREE.MeshToonMaterial({ color: 0x78502A });
    // 원형 아치 성벽 (7개 세그먼트 반원 배치)
    for (let i = 0; i < 9; i++) {
      const a = Math.PI + (i / 8) * Math.PI; // -X ~ -Z ~ +X 반원
      const wx = Math.cos(a) * 6.8;
      const wz = Math.sin(a) * 6.8;
      const seg = new THREE.Group();
      const lower = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.2, 0.75), sandStone);
      lower.position.y = 1.1;
      const upper = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.7, 0.7), sandStone);
      upper.position.y = 3.05;
      const hole1 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.2, 0.8), archDark);
      hole1.position.y = 0.9;
      const hole2 = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.0, 0.75), archDark);
      hole2.position.y = 2.95;
      seg.add(lower, upper, hole1, hole2);
      seg.position.set(wx, 0, wz);
      seg.lookAt(0, 0, 0);
      grp.add(seg);
    }
    grp.add(buildWarBanner(THREE, -4.4, -4.6, 0xB91C1C, animList));
    grp.add(buildWarBanner(THREE, 4.4, -4.6, 0xB91C1C, animList));
    grp.add(buildBrazier(THREE, -3.4, -5.2, isBoss, animList));
    grp.add(buildBrazier(THREE, 3.4, -5.2, isBoss, animList));

  } else if (theme === 'atlantis') {
    // 5) 아틀란티스 심해 신전 (그리스 바다)
    const aquaStone = new THREE.MeshToonMaterial({ color: 0xCFFAFE });
    const tealMat = new THREE.MeshToonMaterial({ color: 0x0E7490 });
    // 부서진 해저 대리석 기둥들
    [
      [-5.2, -5.6, 3.4], [-3.0, -6.1, 2.3], [-1.0, -6.3, 4.0],
      [1.0, -6.3, 3.8], [3.0, -6.1, 2.6], [5.2, -5.6, 3.2]
    ].forEach(([px, pz, h]) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.36, h, 10), aquaStone);
      col.position.set(px, h * 0.5, pz);
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.3, 0.9), tealMat);
      base.position.set(px, 0.15, pz);
      grp.add(col, base);
    });
    // 중앙 삼지창 엠블럼
    const tridentMat = new THREE.MeshBasicMaterial({ color: 0x22D3EE });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.6, 8), tridentMat);
    shaft.position.set(0, 2.2, -6.2);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 0.14), tridentMat);
    bar.position.set(0, 3.5, -6.2);
    [-0.65, 0, 0.65].forEach((tx, idx) => {
      const prong = new THREE.Mesh(new THREE.ConeGeometry(0.12, idx === 1 ? 0.95 : 0.72, 5), tridentMat);
      prong.position.set(tx, idx === 1 ? 4.05 : 3.9, -6.2);
      grp.add(prong);
    });
    grp.add(shaft, bar);
    // 형광 산호 클러스터
    grp.add(buildCrystalCluster(THREE, -4.9, 1.5, 0x22D3EE, animList));
    grp.add(buildCrystalCluster(THREE, 4.9, 1.5, 0xF472B6, animList));
    grp.add(buildCrystalCluster(THREE, -4.4, -4.4, 0x38BDF8, animList));
    grp.add(buildCrystalCluster(THREE, 4.4, -4.4, 0x34D399, animList));

  } else if (theme === 'tartarus') {
    // 6) 타르타로스 심연 투기장 (그리스 명계)
    const obsMat = new THREE.MeshToonMaterial({ color: 0x18181B });
    const lavaMat = new THREE.MeshBasicMaterial({ color: 0xEF4444 });
    // 외곽 용암 해자 링
    const lavaRing = new THREE.Mesh(new THREE.RingGeometry(6.6, 8.2, 36), lavaMat);
    lavaRing.rotation.x = -Math.PI / 2;
    lavaRing.scale.set(0.92, 1.06, 1);
    lavaRing.position.set(0, -0.35, 0.15);
    grp.add(lavaRing);

    // 흑요석 첨탑 6개
    [-5.4, -3.2, -1.2, 1.2, 3.2, 5.4].forEach((px, idx) => {
      const h = 3.2 + (idx % 2) * 1.2;
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.48, h, 5), obsMat);
      spire.position.set(px, h * 0.5, -6.0);
      const rune = new THREE.Mesh(new THREE.BoxGeometry(0.22, h * 0.55, 0.56), new THREE.MeshBasicMaterial({ color: idx % 2 === 0 ? 0xEF4444 : 0xA855F7 }));
      rune.position.set(px, h * 0.36, -6.0);
      grp.add(spire, rune);
    });
    grp.add(buildBrazier(THREE, -4.2, -4.8, true, animList));
    grp.add(buildBrazier(THREE, 4.2, -4.8, true, animList));
    grp.add(buildCrystalCluster(THREE, -4.8, 1.6, 0xEF4444, animList));
    grp.add(buildCrystalCluster(THREE, 4.8, 1.6, 0xA855F7, animList));

  } else {
    // 기본: 올림포스 하늘 경기장 (olympus)
    const marbleMat = new THREE.MeshToonMaterial({ color: isBoss ? 0xFEF3C7 : 0xFFFDF5 });
    const goldMat = new THREE.MeshToonMaterial({ color: 0xF59E0B });

    [-5.4, -3.2, -1.2, 1.2, 3.2, 5.4].forEach((px) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 3.3, 10), marbleMat);
      col.position.set(px, 1.65, -6.0);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.24, 0.84), goldMat);
      cap.position.set(px, 3.35, -6.0);
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.26, 0.86), marbleMat);
      base.position.set(px, 0.13, -6.0);
      grp.add(col, cap, base);
    });
    const beam = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.42, 1.1), marbleMat);
    beam.position.set(0, 3.65, -6.0);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(6.6, 1.5, 4), goldMat);
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.32, 1, 0.24);
    roof.position.set(0, 4.55, -6.0);
    grp.add(beam, roof);

    const wfTex = makeWaterfallTexture(THREE);
    const wf = new THREE.Mesh(
      new THREE.PlaneGeometry(1.75, 4.4),
      new THREE.MeshBasicMaterial({ map: wfTex, transparent: true, opacity: 0.86 })
    );
    wf.position.set(0, 1.2, -6.45);
    grp.add(wf);
    animList.push((t, dt) => { wfTex.offset.y += dt * 1.1; });

    if (!isBoss) {
      const rbCols = [0xEF4444, 0xF97316, 0xFACC15, 0x22C55E, 0x3B82F6, 0x8B5CF6];
      rbCols.forEach((col, i) => {
        const arc = new THREE.Mesh(
          new THREE.TorusGeometry(6.8 - i * 0.22, 0.1, 8, 36, Math.PI),
          new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.42 })
        );
        arc.position.set(0, 0.3, -6.2);
        grp.add(arc);
      });
    }

    grp.add(buildStylizedTree(THREE, -5.3, -4.3, 1.15, [0x22C55E, 0x4ADE80, 0x86EFAC]));
    grp.add(buildStylizedTree(THREE, 5.3, -4.3, 1.15, [0x22C55E, 0x4ADE80, 0x86EFAC]));
    grp.add(buildCrystalCluster(THREE, -4.8, 1.6, isBoss ? 0xEF4444 : 0x38BDF8, animList));
    grp.add(buildCrystalCluster(THREE, 4.8, 1.6, isBoss ? 0xF59E0B : 0xA855F7, animList));
    grp.add(buildBrazier(THREE, -3.8, -5.0, isBoss, animList));
    grp.add(buildBrazier(THREE, 3.8, -5.0, isBoss, animList));
  }

  grp.add(buildFloatingParticles(THREE, theme, isBoss, animList));

  return {
    group: grp,
    update(elapsed, dt) {
      for (const fn of animList) fn(elapsed, dt);
    },
    dispose() {
      disposeObject3D(grp);
    }
  };
}

export function buildBoardGrid(THREE) {
  const group = new THREE.Group();
  const tileMeshes = [];
  const tileGeo = new THREE.PlaneGeometry(1.02, 1.02);
  const borderGeo = new THREE.EdgesGeometry(new THREE.PlaneGeometry(1.02, 1.02));

  BOARD_SLOTS.forEach((slot) => {
    const fillMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.26,
      side: THREE.DoubleSide
    });
    const tile = new THREE.Mesh(tileGeo, fillMat);
    tile.rotation.x = -Math.PI / 2;
    tile.position.set(slot.x, 0.025, slot.z);

    const borderMat = new THREE.LineBasicMaterial({
      color: 0xd97706,
      transparent: true,
      opacity: 0.72
    });
    const border = new THREE.LineSegments(borderGeo, borderMat);
    tile.add(border);

    tile.userData = { slotIdx: slot.idx, fillMat, borderMat };
    group.add(tile);
    tileMeshes.push(tile);
  });

  return { group, tileMeshes };
}
