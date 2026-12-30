/**
 * merge-rpg/js/scene3d/merge-env-props.js
 * 3D 아레나 공용 프로시저럴 텍스처(바닥·폭포) 및 환경 소품 빌더 (스카이돔·나무·화로·크리스탈·운해·부유 입자·전쟁 깃발)
 * - 순환 참조 차단을 위해 THREE 인스턴스만 인자로 의존하며 다른 모듈을 import하지 않음
 */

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

export function makeArenaFloorTexture(THREE, theme, isBoss) {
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

export function makeWaterfallTexture(THREE) {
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

export function buildSkyDome(THREE, theme, isBoss) {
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

export function buildStylizedTree(THREE, x, z, scale, leafColors) {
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

export function buildBrazier(THREE, x, z, isBoss, animList) {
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

export function buildCrystalCluster(THREE, x, z, colorHex, animList) {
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

export function buildCloudSea(THREE, isBoss, animList) {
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

export function buildFloatingParticles(THREE, theme, isBoss, animList) {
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

export function buildWarBanner(THREE, x, z, flagHex, animList) {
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
