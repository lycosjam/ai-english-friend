/**
 * myhome/myhomeMeshes.js
 * 올림포스 3D 수학 월드 - 마이홈 3D 프로시저럴 메쉬 & CanvasTexture 팩토리
 *
 * [좌표 원점 규약 - myhomeScene.js 연동용]
 * - 바닥/러그 가구: 바닥 중앙 (0, 0, 0) 기준, 정면이 +Z 방향 (rot=0일 때 북벽에 등지고 배치)
 * - 벽걸이 가구: 뒷면 중앙 (0, 0, 0) 기준, 앞면이 +Z 방향 (wall_north: rotY=0, wall_west: rotY=Math.PI/2)
 */

import * as THREE from '../../math-myth-2/vendor/three.module.js';
import { MYHOME_CONFIG, getItemById } from './myhomeCatalog.js';

const UNIT = MYHOME_CONFIG.GRID_UNIT; // 0.5m

// ======================== 공용 헬퍼 ========================

function makeCanvasTexture(width, height, drawFn, repeatX = 1, repeatY = 1) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, width, height);

  const tex = new THREE.CanvasTexture(canvas);
  if ('colorSpace' in tex && THREE.SRGBColorSpace) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

function makeMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.65,
    metalness: opts.metalness ?? 0.05,
    ...opts,
  });
}

function addBox(parent, w, h, d, material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function drawStar(ctx, cx, cy, outerR, innerR, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

// ======================== 1. 이불 · 벽지 · 바닥재 CanvasTexture ========================

export function createBeddingMaterial(skinId = MYHOME_CONFIG.DEFAULT_BEDDING_ID) {
  const item = getItemById(skinId) || getItemById(MYHOME_CONFIG.DEFAULT_BEDDING_ID);
  const { pattern, primary, accent } = item.style;

  const tex = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = primary;
    ctx.fillRect(0, 0, w, h);

    if (pattern === 'solid') {
      ctx.strokeStyle = accent;
      ctx.lineWidth = 4;
      for (let i = 32; i < w; i += 48) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, h);
        ctx.stroke();
      }
    } else if (pattern === 'stars') {
      const coords = [
        [44, 44, 16], [132, 60, 12], [210, 46, 18],
        [78, 134, 20], [182, 140, 14], [46, 212, 13],
        [136, 216, 18], [218, 208, 12],
      ];
      coords.forEach(([x, y, r]) => drawStar(ctx, x, y, r, r * 0.45, accent));
    } else if (pattern === 'stripes') {
      // 공룡 이불: 대각선 스트라이프 + 발자국 도트
      ctx.fillStyle = accent;
      for (let y = 18; y < h; y += 52) {
        ctx.fillRect(0, y, w, 18);
      }
      ctx.fillStyle = '#2b7a42';
      for (let x = 36; x < w; x += 72) {
        for (let y = 44; y < h; y += 104) {
          ctx.beginPath();
          ctx.arc(x, y, 11, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (pattern === 'flame') {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, primary);
      grad.addColorStop(0.65, '#f76707');
      grad.addColorStop(1, accent);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = '#fff3bf';
      for (let x = 28; x < w; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, h);
        ctx.quadraticCurveTo(x + 16, h - 90, x + 32, h);
        ctx.fill();
      }
    }
  });

  return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, metalness: 0.0 });
}

export function createWallpaperMaterial(itemId = MYHOME_CONFIG.DEFAULT_WALLPAPER_ID, widthM = 3, heightM = 2.6) {
  const item = getItemById(itemId) || getItemById(MYHOME_CONFIG.DEFAULT_WALLPAPER_ID);
  const { pattern, primary, accent } = item.style;

  const tex = makeCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = primary;
      ctx.fillRect(0, 0, w, h);

      if (pattern === 'stripe_soft') {
        ctx.fillStyle = accent;
        for (let x = 0; x < w; x += 32) {
          ctx.fillRect(x, 0, 14, h);
        }
        // 하단 걸레받이 라인 느낌
        ctx.fillStyle = 'rgba(180, 140, 100, 0.14)';
        ctx.fillRect(0, h - 18, w, 18);
      } else if (pattern === 'space') {
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, '#0f1333');
        grad.addColorStop(1, primary);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        // 성운 원
        ctx.fillStyle = 'rgba(116, 192, 252, 0.14)';
        ctx.beginPath();
        ctx.arc(170, 90, 56, 0, Math.PI * 2);
        ctx.fill();

        // 작은 별 & 큰 별
        ctx.fillStyle = '#ffffff';
        const dots = [
          [24, 30], [72, 84], [120, 32], [220, 48], [46, 178],
          [148, 198], [210, 152], [92, 224], [240, 228],
        ];
        dots.forEach(([x, y]) => {
          ctx.beginPath();
          ctx.arc(x, y, 2.5, 0, Math.PI * 2);
          ctx.fill();
        });
        drawStar(ctx, 64, 54, 11, 5, accent);
        drawStar(ctx, 194, 194, 13, 6, accent);
      }
    },
    Math.max(1, widthM / 1.5),
    Math.max(1, heightM / 1.5)
  );

  return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, metalness: 0.0 });
}

export function createFloorMaterial(itemId = MYHOME_CONFIG.DEFAULT_FLOOR_ID, sizeM = 3) {
  const item = getItemById(itemId) || getItemById(MYHOME_CONFIG.DEFAULT_FLOOR_ID);
  const { pattern, primary, accent } = item.style;

  const tex = makeCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = primary;
      ctx.fillRect(0, 0, w, h);

      if (pattern === 'wood_plank') {
        const rows = 4;
        const rowH = h / rows;
        for (let r = 0; r < rows; r++) {
          ctx.fillStyle = r % 2 === 0 ? primary : '#cfa074';
          ctx.fillRect(0, r * rowH, w, rowH);
          ctx.strokeStyle = accent;
          ctx.lineWidth = 3;
          ctx.strokeRect(0, r * rowH, w, rowH);
          const jointX = r % 2 === 0 ? w * 0.5 : w * 0.25;
          ctx.beginPath();
          ctx.moveTo(jointX, r * rowH);
          ctx.lineTo(jointX, (r + 1) * rowH);
          ctx.stroke();
        }
      } else if (pattern === 'marble_tile') {
        ctx.strokeStyle = accent;
        ctx.lineWidth = 4;
        ctx.strokeRect(0, 0, w / 2, h / 2);
        ctx.strokeRect(w / 2, 0, w / 2, h / 2);
        ctx.strokeRect(0, h / 2, w / 2, h / 2);
        ctx.strokeRect(w / 2, h / 2, w / 2, h / 2);

        // 은은한 대리석 결
        ctx.strokeStyle = 'rgba(173, 181, 189, 0.35)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(16, 20);
        ctx.quadraticCurveTo(90, 80, 230, 140);
        ctx.moveTo(30, 210);
        ctx.quadraticCurveTo(130, 170, 240, 240);
        ctx.stroke();
      }
    },
    Math.max(1, sizeM / 1.0),
    Math.max(1, sizeM / 1.0)
  );

  return new THREE.MeshStandardMaterial({
    map: tex,
    roughness: pattern === 'marble_tile' ? 0.35 : 0.75,
    metalness: pattern === 'marble_tile' ? 0.08 : 0.0,
  });
}

// ======================== 2. 개별 가구 빌더 ========================

function buildBed(item, options) {
  const g = new THREE.Group();
  const w = item.gridW * UNIT - 0.06; // 0.94m
  const d = item.gridD * UNIT - 0.06; // 1.44m
  const { meshType, primary, accent, pillow } = item.style;

  const frameMat = makeMat(primary, {
    metalness: meshType === 'bed_royal' ? 0.45 : 0.05,
    roughness: meshType === 'bed_royal' ? 0.35 : 0.65,
  });
  const accentMat = makeMat(accent);
  const mattressMat = makeMat('#ffffff', { roughness: 0.9 });
  const pillowMat = makeMat(pillow, { roughness: 0.9 });
  const blanketMat = createBeddingMaterial(options.skinId || MYHOME_CONFIG.DEFAULT_BEDDING_ID);

  // 베이스 프레임 & 다리
  addBox(g, w, 0.16, d, frameMat, 0, 0.18, 0);
  const legOffX = w * 0.44;
  const legOffZ = d * 0.44;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    addBox(g, 0.08, 0.12, 0.08, accentMat, sx * legOffX, 0.06, sz * legOffZ);
  });

  // 헤드보드 스타일 분기
  if (meshType === 'bed_cloud') {
    const puffGeo = new THREE.SphereGeometry(0.18, 12, 10);
    [-0.28, 0, 0.28].forEach((px, idx) => {
      const puff = new THREE.Mesh(puffGeo, frameMat);
      puff.position.set(px, idx === 1 ? 0.62 : 0.54, -d / 2 + 0.08);
      puff.scale.set(1.15, 0.95, 0.55);
      puff.castShadow = true;
      g.add(puff);
    });
  } else if (meshType === 'bed_royal') {
    addBox(g, w, 0.58, 0.09, frameMat, 0, 0.52, -d / 2 + 0.045);
    addBox(g, w - 0.16, 0.38, 0.04, accentMat, 0, 0.52, -d / 2 + 0.09);
    // 4개 황금 기둥 & 상단 장식구
    const orbGeo = new THREE.SphereGeometry(0.06, 10, 10);
    [[-1, -1, 0.88], [1, -1, 0.88], [-1, 1, 0.52], [1, 1, 0.52]].forEach(([sx, sz, h]) => {
      addBox(g, 0.07, h, 0.07, frameMat, sx * legOffX, h / 2, sz * legOffZ);
      const orb = new THREE.Mesh(orbGeo, frameMat);
      orb.position.set(sx * legOffX, h + 0.05, sz * legOffZ);
      g.add(orb);
    });
  } else {
    addBox(g, w, 0.48, 0.08, frameMat, 0, 0.46, -d / 2 + 0.04);
    addBox(g, w, 0.22, 0.07, accentMat, 0, 0.32, d / 2 - 0.035);
  }

  // 매트리스 & 베개
  addBox(g, w - 0.08, 0.16, d - 0.12, mattressMat, 0, 0.34, 0.02);
  addBox(g, w * 0.58, 0.11, 0.26, pillowMat, 0, 0.46, -d / 2 + 0.28);

  // 이불 파츠 (skinId 실시간 교체 대상)
  const blanket = addBox(g, w - 0.04, 0.14, d * 0.64, blanketMat, 0, 0.43, d * 0.15);
  blanket.name = 'blanket_part';
  blanket.userData.isBlanket = true;

  return g;
}

function buildWardrobe(item) {
  const g = new THREE.Group();
  const w = item.gridW * UNIT - 0.06;
  const d = item.gridD * UNIT - 0.06;
  const h = item.heightM;
  const { meshType, primary, accent, doorLine } = item.style;

  const bodyMat = makeMat(primary, { roughness: meshType === 'wardrobe_temple' ? 0.4 : 0.7 });
  const accentMat = makeMat(accent, { metalness: 0.4, roughness: 0.35 });
  const trimMat = makeMat(doorLine);

  const bodyH = meshType === 'wardrobe_temple' ? h - 0.26 : h - 0.1;
  addBox(g, w, bodyH, d, bodyMat, 0, bodyH / 2 + 0.06, 0);

  // 문짝 2개 + 손잡이
  const doorW = w * 0.44;
  addBox(g, doorW, bodyH - 0.14, 0.03, trimMat, -w * 0.24, bodyH / 2 + 0.06, d / 2 + 0.01);
  addBox(g, doorW, bodyH - 0.14, 0.03, trimMat, w * 0.24, bodyH / 2 + 0.06, d / 2 + 0.01);

  const knobGeo = new THREE.SphereGeometry(0.03, 8, 8);
  [-0.06, 0.06].forEach((kx) => {
    const knob = new THREE.Mesh(knobGeo, accentMat);
    knob.position.set(kx, bodyH * 0.52 + 0.06, d / 2 + 0.045);
    g.add(knob);
  });

  if (meshType === 'wardrobe_temple') {
    // 그리스 신전 삼각 지붕(페디먼트) & 기둥 장식
    addBox(g, w + 0.08, 0.08, d + 0.06, accentMat, 0, bodyH + 0.09, 0);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(w * 0.62, 0.22, 4), bodyMat);
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.15, 1, d / w);
    roof.position.set(0, bodyH + 0.24, 0);
    roof.castShadow = true;
    g.add(roof);
  } else {
    addBox(g, w + 0.05, 0.06, d + 0.04, trimMat, 0, bodyH + 0.08, 0);
  }

  return g;
}

function buildDesk(item) {
  const g = new THREE.Group();
  const w = item.gridW * UNIT - 0.06;
  const d = item.gridD * UNIT - 0.06;
  const h = item.heightM;
  const { primary, accent, bookColor } = item.style;

  const woodMat = makeMat(primary);
  const accentMat = makeMat(accent);
  const bookMat = makeMat(bookColor);

  // 상판
  addBox(g, w, 0.06, d, woodMat, 0, h - 0.03, 0);
  // 좌측 다리 2개
  addBox(g, 0.06, h - 0.06, 0.06, woodMat, -w / 2 + 0.06, (h - 0.06) / 2, -d / 2 + 0.06);
  addBox(g, 0.06, h - 0.06, 0.06, woodMat, -w / 2 + 0.06, (h - 0.06) / 2, d / 2 - 0.06);
  // 우측 서랍장
  addBox(g, w * 0.34, h - 0.08, d - 0.04, woodMat, w * 0.31, (h - 0.08) / 2, 0);
  addBox(g, w * 0.26, 0.03, 0.03, accentMat, w * 0.31, h * 0.62, d / 2);
  addBox(g, w * 0.26, 0.03, 0.03, accentMat, w * 0.31, h * 0.32, d / 2);
  // 책상 위 책 2권 + 연필꽂이
  addBox(g, 0.2, 0.04, 0.15, bookMat, -w * 0.24, h + 0.02, -0.05);
  addBox(g, 0.17, 0.035, 0.13, accentMat, -w * 0.23, h + 0.055, -0.04);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.09, 10), accentMat);
  cup.position.set(w * 0.3, h + 0.045, -0.1);
  g.add(cup);

  return g;
}

function buildSofa(item) {
  const g = new THREE.Group();
  const w = item.gridW * UNIT - 0.06;
  const d = item.gridD * UNIT - 0.06;
  const { primary, accent, legColor } = item.style;

  const fabricMat = makeMat(primary, { roughness: 0.88 });
  const cushionMat = makeMat(accent, { roughness: 0.9 });
  const legMat = makeMat(legColor);

  // 다리 4개
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    addBox(g, 0.06, 0.12, 0.06, legMat, sx * (w * 0.42), 0.06, sz * (d * 0.38));
  });
  // 시트, 등받이, 팔걸이
  addBox(g, w, 0.22, d, fabricMat, 0, 0.23, 0);
  addBox(g, w, 0.42, 0.14, fabricMat, 0, 0.5, -d / 2 + 0.07);
  addBox(g, 0.12, 0.28, d, fabricMat, -w / 2 + 0.06, 0.4, 0);
  addBox(g, 0.12, 0.28, d, fabricMat, w / 2 - 0.06, 0.4, 0);
  // 미니 쿠션 2개
  addBox(g, 0.22, 0.2, 0.08, cushionMat, -w * 0.24, 0.44, -d / 2 + 0.18).rotation.z = 0.12;
  addBox(g, 0.22, 0.2, 0.08, cushionMat, w * 0.24, 0.44, -d / 2 + 0.18).rotation.z = -0.12;

  return g;
}

function buildTrophyCase(item) {
  const g = new THREE.Group();
  const w = item.gridW * UNIT - 0.06;
  const d = item.gridD * UNIT - 0.06;
  const h = item.heightM;
  const { primary, accent, glass } = item.style;

  const woodMat = makeMat(primary);
  const goldMat = makeMat(accent, { metalness: 0.6, roughness: 0.25 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: glass,
    transparent: true,
    opacity: 0.28,
    roughness: 0.1,
    metalness: 0.1,
  });

  // 하단 수납장 + 상단 프레임
  addBox(g, w, 0.42, d, woodMat, 0, 0.21, 0);
  addBox(g, w, 0.06, d, woodMat, 0, h - 0.03, 0);
  addBox(g, w, h - 0.45, 0.04, woodMat, 0, 0.42 + (h - 0.45) / 2, -d / 2 + 0.02);
  addBox(g, 0.05, h - 0.45, d, woodMat, -w / 2 + 0.025, 0.42 + (h - 0.45) / 2, 0);
  addBox(g, 0.05, h - 0.45, d, woodMat, w / 2 - 0.025, 0.42 + (h - 0.45) / 2, 0);
  // 중간 선반 & 미니 황금 트로피 3개
  const shelfY = 0.92;
  addBox(g, w - 0.1, 0.04, d - 0.06, woodMat, 0, shelfY, 0);

  const trophyPos = [
    [-0.22, 0.42], [0.22, 0.42], [0, shelfY + 0.02],
  ];
  trophyPos.forEach(([tx, ty]) => {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.03, 0.14, 10), goldMat);
    cup.position.set(tx, ty + 0.12, 0);
    g.add(cup);
    addBox(g, 0.09, 0.05, 0.09, woodMat, tx, ty + 0.025, 0);
  });
  // 전면 유리
  addBox(g, w - 0.08, h - 0.48, 0.02, glassMat, 0, 0.42 + (h - 0.48) / 2, d / 2 - 0.01);

  return g;
}

function buildClock(item) {
  const g = new THREE.Group();
  const { meshType, primary, accent, handColor, roof } = item.style;
  const r = meshType === 'clock_cuckoo' ? 0.15 : 0.22;

  const faceTex = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, w / 2 - 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#343a40';
    ctx.lineWidth = 6;
    ctx.stroke();

    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const r1 = i % 3 === 0 ? 84 : 96;
      const r2 = 112;
      ctx.beginPath();
      ctx.lineWidth = i % 3 === 0 ? 7 : 4;
      ctx.moveTo(w / 2 + Math.cos(ang) * r1, h / 2 + Math.sin(ang) * r1);
      ctx.lineTo(w / 2 + Math.cos(ang) * r2, h / 2 + Math.sin(ang) * r2);
      ctx.stroke();
    }
  });

  if (meshType === 'clock_cuckoo') {
    const bodyMat = makeMat(primary);
    const roofMat = makeMat(roof || '#c92a2a');
    const accentMat = makeMat(accent);

    addBox(g, 0.34, 0.38, 0.08, bodyMat, 0, -0.02, 0.04);
    // 삼각 지붕
    const leftRoof = addBox(g, 0.28, 0.05, 0.12, roofMat, -0.1, 0.22, 0.05);
    leftRoof.rotation.z = 0.55;
    const rightRoof = addBox(g, 0.28, 0.05, 0.12, roofMat, 0.1, 0.22, 0.05);
    rightRoof.rotation.z = -0.55;
    // 시계추
    addBox(g, 0.025, 0.16, 0.02, accentMat, 0, -0.26, 0.04);
    const bob = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.02, 12), accentMat);
    bob.rotation.x = Math.PI / 2;
    bob.position.set(0, -0.34, 0.04);
    g.add(bob);
  } else {
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.03, r + 0.03, 0.06, 24), makeMat(accent));
    rim.rotation.x = Math.PI / 2;
    rim.position.z = 0.03;
    rim.castShadow = true;
    g.add(rim);
  }

  // 시계판
  const face = new THREE.Mesh(
    new THREE.CircleGeometry(r, 24),
    new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.4 })
  );
  face.position.set(0, meshType === 'clock_cuckoo' ? -0.04 : 0, meshType === 'clock_cuckoo' ? 0.085 : 0.062);
  g.add(face);

  // 회전 가능한 시계 바늘 그룹 (Phase 5 'chime' 상호작용용)
  const hands = new THREE.Group();
  hands.position.set(0, face.position.y, face.position.z + 0.008);
  const hMat = makeMat(handColor || '#212529');
  addBox(hands, 0.018, r * 0.55, 0.01, hMat, 0, r * 0.22, 0);
  addBox(hands, r * 0.65, 0.014, 0.01, hMat, r * 0.26, 0, 0.005);
  g.add(hands);
  g.userData.clockHands = hands;

  return g;
}

function buildMirror(item) {
  const g = new THREE.Group();
  const { meshType, primary, glassTop, glassBottom } = item.style;
  const isGold = meshType === 'mirror_gold';

  const glassTex = makeCanvasTexture(256, 384, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, glassTop);
    grad.addColorStop(1, glassBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // 대각선 유리 반사 광택
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.beginPath();
    ctx.moveTo(w * 0.15, 0);
    ctx.lineTo(w * 0.35, 0);
    ctx.lineTo(0, h * 0.45);
    ctx.lineTo(0, h * 0.25);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(w * 0.55, 0);
    ctx.lineTo(w * 0.63, 0);
    ctx.lineTo(0, h * 0.72);
    ctx.lineTo(0, h * 0.62);
    ctx.closePath();
    ctx.fill();
  });

  const frameMat = makeMat(primary, {
    metalness: isGold ? 0.55 : 0.15,
    roughness: isGold ? 0.3 : 0.5,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    map: glassTex,
    roughness: 0.12,
    metalness: 0.35,
  });

  if (isGold) {
    addBox(g, 0.44, 0.72, 0.05, frameMat, 0, 0, 0.025);
    addBox(g, 0.34, 0.62, 0.02, glassMat, 0, 0, 0.055);
    // 상단 황금 장식
    const crest = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), frameMat);
    crest.position.set(0, 0.4, 0.03);
    g.add(crest);
  } else {
    const frame = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 24), frameMat);
    frame.rotation.x = Math.PI / 2;
    frame.scale.set(0.88, 1, 1.45);
    frame.position.z = 0.025;
    g.add(frame);

    const glass = new THREE.Mesh(new THREE.CircleGeometry(0.185, 24), glassMat);
    glass.scale.set(0.88, 1.45, 1);
    glass.position.z = 0.053;
    g.add(glass);
  }

  return g;
}

function buildWindow(item) {
  const g = new THREE.Group();
  const w = item.gridW * UNIT - 0.1; // 0.9m
  const h = item.heightM;
  const { primary, skyTop, skyBottom } = item.style;

  const skyTex = makeCanvasTexture(256, 256, (ctx, cw, ch) => {
    const grad = ctx.createLinearGradient(0, 0, 0, ch);
    grad.addColorStop(0, skyTop);
    grad.addColorStop(1, skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, cw, ch);

    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    [[74, 86, 28], [104, 78, 34], [136, 88, 24], [184, 160, 22], [208, 156, 26]].forEach(
      ([x, y, r]) => {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    );
  });

  const frameMat = makeMat(primary);
  const paneMat = new THREE.MeshStandardMaterial({
    map: skyTex,
    roughness: 0.2,
    emissive: '#339af0',
    emissiveIntensity: 0.12,
  });

  // 외곽 프레임 & 유리창
  addBox(g, w, h, 0.04, frameMat, 0, 0, 0.02);
  addBox(g, w - 0.1, h - 0.1, 0.02, paneMat, 0, 0, 0.042);
  // 십자 창살 & 하단 창틀
  addBox(g, 0.04, h - 0.08, 0.03, frameMat, 0, 0, 0.05);
  addBox(g, w - 0.08, 0.04, 0.03, frameMat, 0, 0, 0.05);
  addBox(g, w + 0.08, 0.06, 0.1, frameMat, 0, -h / 2 - 0.02, 0.05);

  return g;
}

function buildRug(item) {
  const g = new THREE.Group();
  const w = item.gridW * UNIT - 0.06;
  const d = item.gridD * UNIT - 0.06;
  const { primary, accent } = item.style;

  const rugTex = makeCanvasTexture(256, 192, (ctx, cw, ch) => {
    ctx.fillStyle = primary;
    ctx.fillRect(0, 0, cw, ch);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 14;
    ctx.strokeRect(12, 12, cw - 24, ch - 24);

    // 중앙 구름 아이콘
    ctx.fillStyle = '#ffffff';
    [[102, 102, 22], [128, 90, 28], [154, 102, 22]].forEach(([x, y, r]) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    });
  });

  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, 0.018, d),
    new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.95 })
  );
  mesh.position.y = 0.009;
  mesh.receiveShadow = true;
  mesh.castShadow = false;
  g.add(mesh);

  return g;
}

// ======================== 3. 통합 팩토리 & 유틸리티 ========================

/**
 * 가구 3D 메쉬 통합 생성 인터페이스 (추후 GLB 교체 시 내부 분기만 추가)
 * @param {string} itemId
 * @param {Object} [options]
 * @param {string} [options.skinId] - 침대 이불 스킨 ID
 * @param {boolean} [options.isGhost=false] - 드래그 미리보기 고스트 모드 여부
 */
export function createFurnitureMesh(itemId, options = {}) {
  const item = getItemById(itemId);
  if (!item) return new THREE.Group();

  let group;
  const meshType = item.style?.meshType;

  if (item.isBed) {
    group = buildBed(item, options);
  } else if (meshType === 'wardrobe' || meshType === 'wardrobe_temple') {
    group = buildWardrobe(item);
  } else if (meshType === 'desk') {
    group = buildDesk(item);
  } else if (meshType === 'sofa') {
    group = buildSofa(item);
  } else if (meshType === 'trophy_case') {
    group = buildTrophyCase(item);
  } else if (meshType === 'clock_round' || meshType === 'clock_cuckoo') {
    group = buildClock(item);
  } else if (meshType === 'mirror_oval' || meshType === 'mirror_gold') {
    group = buildMirror(item);
  } else if (meshType === 'window_arch') {
    group = buildWindow(item);
  } else if (item.layer === 'rug') {
    group = buildRug(item);
  } else {
    group = new THREE.Group();
    addBox(group, UNIT, UNIT, UNIT, makeMat('#adb5bd'), 0, UNIT / 2, 0);
  }

  group.userData.itemId = itemId;
  group.userData.layer = item.layer;
  group.userData.interact = item.interact || null;

  if (options.isGhost) {
    applyGhostMaterial(group, true);
  }

  return group;
}

/**
 * 배치된 침대의 이불 스킨만 즉시 교체 (기존 텍스처·재질 안전 해제)
 */
export function applyBeddingSkin(bedGroup, skinId) {
  if (!bedGroup) return;
  const nextMat = createBeddingMaterial(skinId);
  bedGroup.traverse((child) => {
    if (child.isMesh && child.userData.isBlanket) {
      if (child.material) {
        if (child.material.map) child.material.map.dispose();
        child.material.dispose();
      }
      child.material = nextMat;
    }
  });
}

/**
 * 드래그 고스트 메쉬의 배치 가능(초록) / 불가(빨강) 반투명 스타일 적용
 */
export function applyGhostMaterial(group, isValid = true) {
  const color = isValid ? 0x2ecc71 : 0xff4d4f;
  const ghostMat = new THREE.MeshStandardMaterial({
    color,
    transparent: true,
    opacity: 0.55,
    roughness: 0.4,
    depthWrite: false,
  });

  group.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = false;
      child.receiveShadow = false;
      if (child.userData.isGhostMat && child.material) {
        child.material.dispose();
      }
      child.material = ghostMat;
      child.userData.isGhostMat = true;
    }
  });
}

/**
 * CuteChibiHeroRig 미로드 환경(단독 테스트 등)용 기본 꼬마 영웅 폴백 메쉬
 */
export function createFallbackHeroMesh(accentColor = '#339af0') {
  const root = new THREE.Group();
  const bodyBounce = new THREE.Group();
  root.add(bodyBounce);

  const skinMat = makeMat('#ffe0bd', { roughness: 0.55 });
  const clothMat = makeMat(accentColor, { roughness: 0.5 });
  const hairMat = makeMat('#f59e0b', { roughness: 0.5 });
  const darkMat = makeMat('#1e293b', { roughness: 0.4 });

  const legL = new THREE.Group();
  legL.position.set(-0.08, 0.16, 0);
  const legR = new THREE.Group();
  legR.position.set(0.08, 0.16, 0);
  [legL, legR].forEach((leg) => {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.16, 0.11), darkMat);
    foot.position.y = -0.08;
    foot.castShadow = true;
    leg.add(foot);
    bodyBounce.add(leg);
  });

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.28, 12), clothMat);
  torso.position.y = 0.30;
  torso.castShadow = true;
  bodyBounce.add(torso);

  const armL = new THREE.Group();
  armL.position.set(-0.18, 0.38, 0);
  const armR = new THREE.Group();
  armR.position.set(0.18, 0.38, 0);
  [armL, armR].forEach((arm) => {
    const limb = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.20, 0.08), skinMat);
    limb.position.y = -0.09;
    limb.castShadow = true;
    arm.add(limb);
    bodyBounce.add(arm);
  });

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 14), skinMat);
  head.position.y = 0.62;
  head.castShadow = true;
  bodyBounce.add(head);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.23, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
  hair.position.y = 0.65;
  bodyBounce.add(hair);

  [-0.08, 0.08].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), darkMat);
    eye.position.set(ex, 0.62, 0.195);
    bodyBounce.add(eye);
  });

  return {
    root,
    bodyBounce,
    legL,
    legR,
    armL,
    armR,
    animMode: 'idle',
    playAnim() {},
    update() {},
    dispose() {},
  };
}

/**
 * WebGL 메모리 누수 방지용 재귀 dispose (Phase 5 unmount 시 필수 호출)
 * - myth-3d.js 공용 아웃라인 재질(_isOutline) 및 공용 gradientMap은 절대 dispose 하지 않음
 */
export function disposeObject3D(root) {
  if (!root) return;
  const disposedGeometries = new Set();
  const disposedMaterials = new Set();
  const disposedTextures = new Set();

  root.traverse((obj) => {
    if (obj.userData && obj.userData._skipDispose) return;
    if (obj.geometry && !obj.userData?._sharedGeo && !disposedGeometries.has(obj.geometry)) {
      disposedGeometries.add(obj.geometry);
      obj.geometry.dispose();
    }
    if (obj.material && !obj.userData?._isOutline && !obj.userData?._sharedMat) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((mat) => {
        if (!mat || disposedMaterials.has(mat)) return;
        disposedMaterials.add(mat);
        if (mat.map && !disposedTextures.has(mat.map)) {
          disposedTextures.add(mat.map);
          mat.map.dispose();
        }
        mat.dispose();
      });
    }
  });
}
