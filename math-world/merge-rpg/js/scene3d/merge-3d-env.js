/**
 * merge-rpg/js/scene3d/merge-3d-env.js
 * B안 화려한 프로시저럴 3D 아레나 환경 빌더 (안1 올림포스 하늘 경기장 / 안2 삼국지 성곽 / 보스전)
 */
import { FORMATION_SLOTS } from '../data/merge-config.js?v=20261209m';
import { disposeObject3D } from './merge-3d-actors.js?v=20261209m';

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

function makeArenaFloorTexture(THREE, theme, isBoss) {
  const cvs = document.createElement('canvas');
  cvs.width = 1024;
  cvs.height = 1024;
  const ctx = cvs.getContext('2d');
  const cx = 512, cy = 512;

  // 기본 석재/대리석 그라데이션
  const bg = ctx.createRadialGradient(cx, cy, 30, cx, cy, 512);
  if (isBoss) {
    bg.addColorStop(0, '#fde68a');
    bg.addColorStop(0.45, '#d97706');
    bg.addColorStop(0.82, '#9a3412');
    bg.addColorStop(1, '#451a03');
  } else if (theme === 'scroll') {
    bg.addColorStop(0, '#fef9e7');
    bg.addColorStop(0.5, '#ebd5b3');
    bg.addColorStop(0.86, '#c7a274');
    bg.addColorStop(1, '#8c5a2b');
  } else {
    bg.addColorStop(0, '#ffffff');
    bg.addColorStop(0.52, '#fffbeb');
    bg.addColorStop(0.85, '#f3e8d0');
    bg.addColorStop(1, '#d4a74a');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 1024);

  // 방사형 타일 분할선
  ctx.strokeStyle = isBoss ? 'rgba(120,30,10,0.28)' : 'rgba(180,130,50,0.22)';
  ctx.lineWidth = 4;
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

  // 외곽 황금/루비 장식 테두리
  ctx.strokeStyle = isBoss ? '#fde047' : (theme === 'scroll' ? '#b91c1c' : '#d97706');
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.arc(cx, cy, 468, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(cx, cy, 444, 0, Math.PI * 2);
  ctx.stroke();

  // 중앙 마법진·태양 문양
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = isBoss ? 'rgba(239,68,68,0.75)' : (theme === 'scroll' ? 'rgba(185,28,28,0.55)' : 'rgba(217,119,6,0.55)');
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(0, 0, 155, 0, Math.PI * 2);
  ctx.stroke();

  // 8각 별 장식
  ctx.fillStyle = isBoss ? 'rgba(250,204,21,0.38)' : (theme === 'scroll' ? 'rgba(245,158,11,0.28)' : 'rgba(250,204,21,0.36)');
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const rad = i % 2 === 0 ? 142 : 76;
    if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 아군/적군 경계선
  ctx.strokeStyle = isBoss ? 'rgba(254,240,138,0.65)' : 'rgba(217,119,6,0.45)';
  ctx.lineWidth = 6;
  ctx.setLineDash([18, 12]);
  ctx.beginPath();
  ctx.moveTo(-430, 0);
  ctx.lineTo(430, 0);
  ctx.stroke();
  ctx.restore();

  const tex = new THREE.CanvasTexture(cvs);
  if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeWaterfallTexture(THREE) {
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
  return tex;
}

function buildSkyDome(THREE, theme, isBoss) {
  let top, mid, hor;
  if (isBoss) {
    top = new THREE.Color(0x3B0764);
    mid = new THREE.Color(0xC2410C);
    hor = new THREE.Color(0xFACC15);
  } else if (theme === 'scroll') {
    top = new THREE.Color(0x0284C7);
    mid = new THREE.Color(0x7DD3FC);
    hor = new THREE.Color(0xFDE68A);
  } else {
    top = new THREE.Color(0x0EA5E9);
    mid = new THREE.Color(0x7DD3FC);
    hor = new THREE.Color(0xFEF9C3);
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
    const dist = 8.4 + (i % 3) * 2.1;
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
  const col = isBoss ? 0xFB923C : (theme === 'scroll' ? 0xF9A8D4 : 0xFEF08A);
  const geo = theme === 'scroll' && !isBoss
    ? new THREE.PlaneGeometry(0.16, 0.12)
    : new THREE.OctahedronGeometry(0.08, 0);
  const mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85, side: THREE.DoubleSide });
  const motes = [];
  for (let i = 0; i < 28; i++) {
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
      if (isBoss) {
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

export function buildArenaEnvironment(THREE, theme, isBoss) {
  const grp = new THREE.Group();
  const animList = [];

  // 1. 그라데이션 스카이돔 + 빛나는 태양
  grp.add(buildSkyDome(THREE, theme, isBoss));
  const sunOrb = new THREE.Mesh(
    new THREE.SphereGeometry(isBoss ? 2.6 : 2.1, 16, 12),
    new THREE.MeshBasicMaterial({ color: isBoss ? 0xF97316 : 0xFEF08A })
  );
  sunOrb.position.set(isBoss ? 0 : 7.5, isBoss ? 7.2 : 10.5, -24);
  grp.add(sunOrb);

  // 2. 부유 아레나 원형 석재 대좌 + 고해상도 룬 경기장 바닥
  const floorTex = makeArenaFloorTexture(THREE, theme, isBoss);
  const arenaTop = new THREE.Mesh(
    new THREE.CylinderGeometry(6.3, 6.6, 0.28, 40),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.55, metalness: 0.08 })
  );
  arenaTop.scale.set(0.72, 1, 0.96);
  arenaTop.position.set(0, -0.14, 0);
  arenaTop.receiveShadow = true;
  grp.add(arenaTop);

  // 외곽 황금 림 & 하부 부유 암반
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(6.48, 0.16, 10, 48),
    new THREE.MeshToonMaterial({ color: isBoss ? 0xEF4444 : 0xF59E0B })
  );
  rim.rotation.x = Math.PI / 2;
  rim.scale.set(0.72, 0.96, 1);
  rim.position.set(0, 0.02, 0);
  grp.add(rim);

  const islandBase = new THREE.Mesh(
    new THREE.CylinderGeometry(6.4, 4.1, 1.85, 16),
    new THREE.MeshToonMaterial({ color: theme === 'scroll' ? 0x78502A : 0x94A3B8 })
  );
  islandBase.scale.set(0.72, 1, 0.96);
  islandBase.position.set(0, -1.2, 0);
  grp.add(islandBase);

  // 3. 구름 바다 (부유 하늘 경기장 감성)
  grp.add(buildCloudSea(THREE, isBoss, animList));

  // 4. 테마별 웅장한 배경 구조물
  if (theme === 'scroll') {
    // [안 2] 삼국지 성곽 + 기와 성루 + 펄럭이는 붉은 용 깃발 + 벚꽃 나무
    const wallMat = new THREE.MeshToonMaterial({ color: 0x8C6239 });
    const wall = new THREE.Mesh(new THREE.BoxGeometry(15.2, 2.2, 0.9), wallMat);
    wall.position.set(0, 1.1, -6.1);
    grp.add(wall);
    for (let x = -7.0; x <= 7.0; x += 1.4) {
      const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.55, 1.0), wallMat);
      merlon.position.set(x, 2.45, -6.1);
      grp.add(merlon);
    }

    // 중앙 기와 성루
    const gate = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.8, 1.3), new THREE.MeshToonMaterial({ color: 0xB91C1C }));
    gate.position.set(0, 1.4, -6.2);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.0, 1.25, 4), new THREE.MeshToonMaterial({ color: 0x1E293B }));
    roof.rotation.y = Math.PI / 4;
    roof.position.set(0, 3.35, -6.2);
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.2, 0.25), new THREE.MeshToonMaterial({ color: 0xFACC15 }));
    ridge.position.set(0, 3.95, -6.2);
    grp.add(gate, roof, ridge);

    // 펄럭이는 붉은 깃발 4개
    const flags = [];
    [-5.6, -2.5, 2.5, 5.6].forEach((fx, idx) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 3.8, 6), new THREE.MeshToonMaterial({ color: 0x78350F }));
      pole.position.set(fx, 2.4, -5.75);
      const cloth = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.72, 0.06), new THREE.MeshToonMaterial({ color: idx % 2 === 0 ? 0xDC2626 : 0xB91C1C }));
      cloth.position.set(fx + 0.58, 3.85, -5.75);
      const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.1, 0.08), new THREE.MeshToonMaterial({ color: 0xFACC15 }));
      goldTrim.position.set(fx + 0.58, 3.52, -5.75);
      grp.add(pole, cloth, goldTrim);
      flags.push({ cloth, goldTrim, seed: idx * 1.4 });
    });
    animList.push((t) => {
      flags.forEach((f) => {
        const w = Math.sin(t * 4.5 + f.seed) * 0.16;
        f.cloth.rotation.y = w;
        f.goldTrim.rotation.y = w;
      });
    });

    // 벚꽃 나무 + 청동 화로
    grp.add(buildStylizedTree(THREE, -5.0, -4.4, 1.15, [0xF472B6, 0xFBCFE8, 0xEC4899]));
    grp.add(buildStylizedTree(THREE, 5.0, -4.4, 1.15, [0xF472B6, 0xFBCFE8, 0xEC4899]));
    grp.add(buildBrazier(THREE, -6.0, -3.5, isBoss, animList));
    grp.add(buildBrazier(THREE, 3.8, -5.0, isBoss, animList));
  } else {
    // [안 1] 올림포스 황금 신전 + 무지개 아치 + 반짝이는 폭포 + 동화풍 나무·수정·화로
    const marbleMat = new THREE.MeshToonMaterial({ color: isBoss ? 0xFEF3C7 : 0xFFFDF5 });
    const goldMat = new THREE.MeshToonMaterial({ color: 0xF59E0B });

    // 대리석 신전 기둥 6개 + 황금 띠 + 지붕 페디먼트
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

    // 반짝이는 폭포 (중앙 뒤편)
    const wfTex = makeWaterfallTexture(THREE);
    const wf = new THREE.Mesh(
      new THREE.PlaneGeometry(1.75, 4.4),
      new THREE.MeshBasicMaterial({ map: wfTex, transparent: true, opacity: 0.86 })
    );
    wf.position.set(0, 1.2, -6.45);
    grp.add(wf);
    animList.push((t, dt) => { wfTex.offset.y += dt * 1.1; });

    // 일반 스테이지 무지개 아치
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

    // 동화풍 푸른 나무 + 마법 수정 + 황금 화로
    grp.add(buildStylizedTree(THREE, -5.1, -4.3, 1.15, [0x22C55E, 0x4ADE80, 0x86EFAC]));
    grp.add(buildStylizedTree(THREE, 5.1, -4.3, 1.15, [0x22C55E, 0x4ADE80, 0x86EFAC]));
    grp.add(buildCrystalCluster(THREE, -4.3, 1.6, isBoss ? 0xEF4444 : 0x38BDF8, animList));
    grp.add(buildCrystalCluster(THREE, 4.3, 1.6, isBoss ? 0xF59E0B : 0xA855F7, animList));
    grp.add(buildBrazier(THREE, -3.8, -5.0, isBoss, animList));
    grp.add(buildBrazier(THREE, 3.8, -5.0, isBoss, animList));
  }

  // 5. 꽃밭 소품 (아레나 뒤쪽 가장자리)
  const fCols = [0xF472B6, 0xFACC15, 0xFFFFFF, 0x38BDF8];
  [-5.1, -3.8, -2.4, 2.4, 3.8, 5.1].forEach((fx, i) => {
    const bush = new THREE.Mesh(new THREE.SphereGeometry(0.36, 8, 6), new THREE.MeshToonMaterial({ color: 0x16A34A }));
    bush.scale.set(1.2, 0.72, 1.0);
    bush.position.set(fx * 0.75, 0.2, -5.15 - (i % 2) * 0.25);
    const fl = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), new THREE.MeshBasicMaterial({ color: fCols[i % fCols.length] }));
    fl.position.set(fx, 0.48, bush.position.z + 0.08);
    grp.add(bush, fl);
  });

  // 6. 공기 중 부유 파티클 (금빛 빛가루 / 벚꽃잎 / 불티)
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

export function buildCrystalPads(THREE) {
  const grp = new THREE.Group();
  const padMeshes = [];
  const slotColors = [0xF97316, 0xA855F7, 0x0EA5E9]; // 앞(방패 주황) · 중(스킬 보라) · 뒤(원거리 하늘)

  FORMATION_SLOTS.forEach((slot, idx) => {
    const ped = new THREE.Group();
    ped.position.set(slot.x, 0.04, slot.z);

    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.70, 0.08, 24),
      new THREE.MeshToonMaterial({ color: 0xFFFDF5 })
    );
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.64, 0.065, 8, 28),
      new THREE.MeshBasicMaterial({ color: slotColors[idx] })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.06;

    const hitMesh = new THREE.Mesh(
      new THREE.CircleGeometry(0.76, 20),
      new THREE.MeshBasicMaterial({ color: 0xFACC15, transparent: true, opacity: 0.25, side: THREE.DoubleSide })
    );
    hitMesh.rotation.x = -Math.PI / 2;
    hitMesh.position.y = 0.08;
    hitMesh.userData.formationSlotIdx = slot.idx;
    hitMesh.userData.ringMesh = ring;
    hitMesh.userData.baseColor = slotColors[idx];

    ped.add(disc, ring, hitMesh);
    grp.add(ped);
    padMeshes.push(hitMesh);
  });

  return { group: grp, padMeshes };
}
