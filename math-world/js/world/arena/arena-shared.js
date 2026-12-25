/* =========================================================
 * js/world/arena/arena-shared.js · 경기장 공용 3D 빌더 & 포켓몬 액터/카운트다운 헬퍼
 * - 관중석, 스타트/피니시 아치, 응원 깃발, 1·2·3·4위 시상대
 * - 출전 포켓몬 3마리 생성 (3D 우선 + 미지원 시 2.5D 빌보드 폴백)
 * - 튜브 썰매, 미니 카트, 이모지 말풍선, 카운트다운, 시상대 카메라
 * ========================================================= */
import * as THREE from '../../../vendor/three.module.js';
import { createLabelSprite, toonMat } from '../three-utils.js?v=20261207l';
import { hasPokemon3D, buildPokemon3D, animatePokemon3D, disposePokemon3D } from '../pokemon-3d-catalog.js?v=20261225h';
import { FALLBACK_NPC_PET_IDS, EXTRA_FALLBACK_PET_IDS, COUNTDOWN_STEPS } from './arena-config.js?v=20261220e';

const FALLBACK_NAMES = {
  25: '피카츄',
  26: '라이츄',
  4: '파이리',
  5: '리자드',
  6: '리자몽',
  656: '개구마르',
  657: '개굴반장',
  658: '개굴닌자',
  447: '리오르',
  448: '루카리오',
  813: '염버니',
  814: '래비풋',
  815: '에이스번',
  132: '메타몽'
};

export function resolveArenaPetIds(activePetIds) {
  const result = [];
  const seen = new Set();

  const pushIfValid = (rawId) => {
    const n = Math.floor(Number(rawId));
    if (!Number.isFinite(n) || n < 1 || seen.has(n)) return;
    seen.add(n);
    result.push(n);
  };

  if (Array.isArray(activePetIds)) {
    for (const id of activePetIds) {
      pushIfValid(id);
      if (result.length >= 3) return result;
    }
  }
  for (const id of FALLBACK_NPC_PET_IDS) {
    pushIfValid(id);
    if (result.length >= 3) return result;
  }
  for (const id of EXTRA_FALLBACK_PET_IDS) {
    pushIfValid(id);
    if (result.length >= 3) return result;
  }
  return result.slice(0, 3);
}

export function getPokemonDisplayName(pokeId) {
  const id = Math.floor(Number(pokeId) || 25);
  try {
    const dex = window.WorldApp && window.WorldApp.pokemonDex;
    if (dex && typeof dex.getPokemonById === 'function') {
      const info = dex.getPokemonById(id);
      if (info && (info.ko || info.name)) return info.ko || info.name;
    }
  } catch (_) {}
  return FALLBACK_NAMES[id] || ('포켓몬 #' + id);
}

function drawEmojiBubbleCanvas(ctx, emoji) {
  ctx.clearRect(0, 0, 128, 128);
  ctx.beginPath();
  ctx.roundRect(14, 10, 100, 88, 30);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = emoji === '😵' ? '#EF4444' : (emoji === '🏆' || emoji === '🔥' ? '#F59E0B' : '#38BDF8');
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(52, 96);
  ctx.lineTo(64, 118);
  ctx.lineTo(76, 96);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.fill();
  ctx.stroke();

  ctx.font = '54px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(emoji || '✨', 64, 56);
}

export function createEmojiBubbleSprite(emoji = '✨') {
  const cvs = document.createElement('canvas');
  cvs.width = 128;
  cvs.height = 128;
  const ctx = cvs.getContext('2d');
  drawEmojiBubbleCanvas(ctx, emoji);

  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(0.72, 0.72, 1);
  sprite.renderOrder = 14;
  let currentEmoji = emoji;

  return {
    sprite,
    setEmoji(nextEmoji) {
      if (!nextEmoji || nextEmoji === currentEmoji) return;
      currentEmoji = nextEmoji;
      drawEmojiBubbleCanvas(ctx, nextEmoji);
      tex.needsUpdate = true;
    },
    dispose() {
      try { tex.dispose(); } catch (_) {}
      try { mat.dispose(); } catch (_) {}
      if (sprite.parent) sprite.parent.remove(sprite);
    }
  };
}

export function createArenaPokemonActor(pokeId, opts = {}) {
  const id = Math.max(1, Math.floor(Number(pokeId) || 25));
  const scale = Number(opts.scale) || 0.78;
  const group = new THREE.Group();
  group.name = 'ArenaPokemon_' + id;

  const modelHolder = new THREE.Group();
  modelHolder.scale.setScalar(scale);
  group.add(modelHolder);

  let is3D = false;
  let model3D = null;
  let billboardMesh = null;
  let billboardMat = null;
  let billboardGeo = null;
  let billboardTex = null;
  let disposed = false;

  if (hasPokemon3D(id)) {
    try {
      const built = buildPokemon3D(id);
      if (built && built.group) {
        is3D = true;
        model3D = built;
        modelHolder.add(built.group);
      }
    } catch (_) {}
  }

  if (!is3D) {
    billboardGeo = new THREE.PlaneGeometry(1.25, 1.25);
    billboardMat = new THREE.MeshBasicMaterial({
      color: 0xFFFFFF,
      transparent: true,
      alphaTest: 0.08,
      side: THREE.DoubleSide
    });
    billboardMesh = new THREE.Mesh(billboardGeo, billboardMat);
    billboardMesh.position.y = 0.65;
    modelHolder.add(billboardMesh);

    const dex = window.WorldApp && window.WorldApp.pokemonDex;
    const urls = [];
    if (dex && typeof dex.pokeHomeArtUrl === 'function') urls.push(dex.pokeHomeArtUrl(id));
    if (dex && typeof dex.pokeArtUrl === 'function') urls.push(dex.pokeArtUrl(id));
    if (dex && dex.POKEBALL_SVG) urls.push(dex.POKEBALL_SVG);

    if (urls.length > 0) {
      const loader = new THREE.TextureLoader();
      loader.setCrossOrigin('anonymous');
      const tryLoad = (idx) => {
        if (disposed || idx >= urls.length) return;
        loader.load(
          urls[idx],
          (tex) => {
            if (disposed) {
              try { tex.dispose(); } catch (_) {}
              return;
            }
            tex.colorSpace = THREE.SRGBColorSpace;
            if (billboardTex) {
              try { billboardTex.dispose(); } catch (_) {}
            }
            billboardTex = tex;
            billboardMat.map = tex;
            billboardMat.needsUpdate = true;
          },
          undefined,
          () => tryLoad(idx + 1)
        );
      };
      tryLoad(0);
    }
  }

  const bubble = createEmojiBubbleSprite('✨');
  const bubbleY = (is3D && model3D && Number(model3D.baseHeight)
    ? Number(model3D.baseHeight) * scale
    : 1.15) + 0.58;
  bubble.sprite.position.set(0, bubbleY, 0);
  bubble.sprite.visible = false;
  group.add(bubble.sprite);

  let bubbleTimer = 0;

  return {
    id,
    name: getPokemonDisplayName(id),
    group,
    is3D,
    showBubble(emoji, dur = 1.6) {
      bubble.setEmoji(emoji);
      bubble.sprite.visible = true;
      bubbleTimer = Math.max(0.2, Number(dur) || 1.6);
    },
    clearBubble() {
      bubbleTimer = 0;
      bubble.sprite.visible = false;
    },
    update(dt, elapsed, isMoving = true, mood = null, camera = null) {
      if (disposed) return;
      if (is3D && model3D) {
        animatePokemon3D(model3D, dt, elapsed, isMoving, mood);
      } else if (billboardMesh && camera) {
        billboardMesh.lookAt(camera.position);
      }
      if (bubbleTimer > 0) {
        bubbleTimer -= dt;
        bubble.sprite.position.y = bubbleY + Math.sin(elapsed * 7) * 0.06;
        if (bubbleTimer <= 0) {
          bubble.sprite.visible = false;
          bubbleTimer = 0;
        }
      }
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      if (is3D && model3D) {
        disposePokemon3D(model3D);
        model3D = null;
      }
      if (billboardTex) {
        try { billboardTex.dispose(); } catch (_) {}
        billboardTex = null;
      }
      if (billboardGeo) {
        try { billboardGeo.dispose(); } catch (_) {}
        billboardGeo = null;
      }
      if (billboardMat) {
        try { billboardMat.dispose(); } catch (_) {}
        billboardMat = null;
      }
      bubble.dispose();
      if (group.parent) group.parent.remove(group);
    }
  };
}

export function buildSledTubeMesh(colorHex = 0xEF4444) {
  const g = new THREE.Group();
  const tubeMat = toonMat(colorHex, { rough: 0.35, metal: 0.08 });
  const stripeMat = toonMat(0xFFFFFF, { rough: 0.4 });
  const handleMat = toonMat(0x1E293B, { rough: 0.6 });

  const torus = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.24, 12, 24), tubeMat);
  torus.rotation.x = Math.PI / 2;
  torus.position.y = 0.24;
  torus.castShadow = true;
  torus.receiveShadow = true;
  g.add(torus);

  const floorPad = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.52, 0.14, 18), toonMat(0xFEF3C7, { rough: 0.65 }));
  floorPad.position.y = 0.14;
  floorPad.receiveShadow = true;
  g.add(floorPad);

  // 흰색 띠 장식 4곳
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2 + Math.PI / 4;
    const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.045, 8, 12), stripeMat);
    stripe.position.set(Math.cos(ang) * 0.68, 0.24, Math.sin(ang) * 0.68);
    stripe.rotation.y = -ang;
    g.add(stripe);
  }

  // 앞쪽 손잡이 2개 (-Z/+Z 정면 기준 +Z가 진행방향일 수 있으므로 양옆 앞쪽 배치)
  const hGeo = new THREE.BoxGeometry(0.14, 0.1, 0.32);
  const hL = new THREE.Mesh(hGeo, handleMat);
  hL.position.set(-0.66, 0.44, 0.22);
  const hR = new THREE.Mesh(hGeo, handleMat);
  hR.position.set(0.66, 0.44, 0.22);
  g.add(hL, hR);

  // 하단 반짝이 슬라이딩 스키 테두리
  const basePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.62, 0.06, 20), toonMat(0xE2E8F0, { rough: 0.2, metal: 0.2 }));
  basePlate.position.y = 0.03;
  g.add(basePlate);

  return g;
}

export function buildMiniKartMesh(colorHex = 0xEF4444) {
  const g = new THREE.Group();
  const bodyMat = toonMat(colorHex, { rough: 0.38, metal: 0.15 });
  const trimMat = toonMat(0xFFFFFF, { rough: 0.45 });
  const darkMat = toonMat(0x1E293B, { rough: 0.72 });
  const tireMat = toonMat(0x0F172A, { rough: 0.85 });
  const rimMat = toonMat(0xFACC15, { rough: 0.3, metal: 0.35 });

  // 차체 베이스 (정면 = +Z)
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.28, 1.62), bodyMat);
  chassis.position.set(0, 0.32, 0);
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  g.add(chassis);

  // 앞쪽 범퍼/노즈
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.24, 0.56), trimMat);
  nose.position.set(0, 0.30, 0.86);
  nose.castShadow = true;
  g.add(nose);

  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.14, 0.22), darkMat);
  frontBumper.position.set(0, 0.22, 1.08);
  g.add(frontBumper);

  // 측면 스트라이프 & 등받이 시트
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 1.56), trimMat);
  stripe.position.set(0, 0.48, 0.02);
  g.add(stripe);

  const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.48, 0.18), darkMat);
  seatBack.position.set(0, 0.58, -0.44);
  seatBack.rotation.x = -0.18;
  g.add(seatBack);

  // 리어 스포일러
  const wingPostL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, 0.1), darkMat);
  wingPostL.position.set(-0.36, 0.62, -0.74);
  const wingPostR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, 0.1), darkMat);
  wingPostR.position.set(0.36, 0.62, -0.74);
  const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.09, 0.28), bodyMat);
  wingBlade.position.set(0, 0.80, -0.78);
  wingBlade.rotation.x = 0.18;
  g.add(wingPostL, wingPostR, wingBlade);

  // 핸들
  const steerCol = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.42, 8), darkMat);
  steerCol.position.set(0, 0.56, 0.36);
  steerCol.rotation.x = -0.5;
  const steerWheel = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 8, 14), rimMat);
  steerWheel.position.set(0, 0.70, 0.24);
  steerWheel.rotation.x = -0.5;
  g.add(steerCol, steerWheel);

  // 바퀴 4개
  const wheels = [];
  const wheelGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.22, 14);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.24, 10);
  rimGeo.rotateZ(Math.PI / 2);
  const wheelCoords = [
    [-0.64, 0.24, 0.56],
    [0.64, 0.24, 0.56],
    [-0.66, 0.26, -0.52],
    [0.66, 0.26, -0.52]
  ];
  wheelCoords.forEach(([wx, wy, wz], idx) => {
    const wg = new THREE.Group();
    wg.position.set(wx, wy, wz);
    const tire = new THREE.Mesh(wheelGeo, tireMat);
    const rim = new THREE.Mesh(rimGeo, rimMat);
    tire.castShadow = true;
    wg.add(tire, rim);
    if (idx >= 2) wg.scale.setScalar(1.08);
    g.add(wg);
    wheels.push(wg);
  });

  // 머플러 & 부스터 불꽃
  const pipeGeo = new THREE.CylinderGeometry(0.075, 0.09, 0.32, 10);
  pipeGeo.rotateX(Math.PI / 2);
  const pipeL = new THREE.Mesh(pipeGeo, toonMat(0x94A3B8, { metal: 0.5, rough: 0.3 }));
  pipeL.position.set(-0.28, 0.44, -0.88);
  const pipeR = new THREE.Mesh(pipeGeo, toonMat(0x94A3B8, { metal: 0.5, rough: 0.3 }));
  pipeR.position.set(0.28, 0.44, -0.88);
  g.add(pipeL, pipeR);

  const flameMat = new THREE.MeshBasicMaterial({ color: 0xFB923C, transparent: true, opacity: 0.92 });
  const flameInnerMat = new THREE.MeshBasicMaterial({ color: 0xFEF08A, transparent: true, opacity: 0.95 });
  const flameGeo = new THREE.ConeGeometry(0.14, 0.65, 8);
  flameGeo.rotateX(-Math.PI / 2);
  const flames = [-0.28, 0.28].map((fx) => {
    const fg = new THREE.Group();
    fg.position.set(fx, 0.44, -1.22);
    const outer = new THREE.Mesh(flameGeo, flameMat);
    const inner = new THREE.Mesh(flameGeo, flameInnerMat);
    inner.scale.set(0.55, 0.55, 0.72);
    inner.position.z = 0.08;
    fg.add(outer, inner);
    fg.visible = false;
    g.add(fg);
    return fg;
  });

  return {
    group: g,
    wheels,
    flames,
    setBoosting(flag) {
      const on = !!flag;
      flames.forEach((f) => { f.visible = on; });
    }
  };
}

function createCheckeredTexture(repeatX = 8, repeatY = 2) {
  const cvs = document.createElement('canvas');
  cvs.width = 256;
  cvs.height = 64;
  const ctx = cvs.getContext('2d');
  const cols = 16;
  const rows = 4;
  const cw = cvs.width / cols;
  const ch = cvs.height / rows;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? '#FFFFFF' : '#0F172A';
      ctx.fillRect(x * cw, y * ch, cw, ch);
    }
  }
  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

export function buildStartFinishArch(titleText = 'FINISH', width = 8.4, accentColor = 0xFACC15) {
  const g = new THREE.Group();
  const half = width * 0.5;
  const pillarMat = toonMat(0x2563EB, { rough: 0.45 });
  const accentMat = toonMat(accentColor, { emissive: accentColor, emissiveIntensity: 0.25 });

  const postGeo = new THREE.BoxGeometry(0.55, 4.6, 0.55);
  const postL = new THREE.Mesh(postGeo, pillarMat);
  postL.position.set(-half, 2.3, 0);
  postL.castShadow = true;
  const postR = new THREE.Mesh(postGeo, pillarMat);
  postR.position.set(half, 2.3, 0);
  postR.castShadow = true;

  const baseGeo = new THREE.BoxGeometry(0.9, 0.35, 0.9);
  const baseL = new THREE.Mesh(baseGeo, accentMat);
  baseL.position.set(-half, 0.175, 0);
  const baseR = new THREE.Mesh(baseGeo, accentMat);
  baseR.position.set(half, 0.175, 0);

  const checkerTex = createCheckeredTexture(2, 1);
  const bannerMat = new THREE.MeshStandardMaterial({ map: checkerTex, roughness: 0.55 });
  const banner = new THREE.Mesh(new THREE.BoxGeometry(width + 0.6, 0.95, 0.45), bannerMat);
  banner.position.set(0, 4.25, 0);
  banner.castShadow = true;

  const topTrim = new THREE.Mesh(new THREE.BoxGeometry(width + 0.9, 0.22, 0.55), accentMat);
  topTrim.position.set(0, 4.82, 0);

  const flagL = buildCheerFlag(0xEF4444);
  flagL.group.position.set(-half, 4.65, 0);
  flagL.group.scale.setScalar(0.8);
  const flagR = buildCheerFlag(0x38BDF8);
  flagR.group.position.set(half, 4.65, 0);
  flagR.group.scale.setScalar(0.8);

  const label = createLabelSprite(titleText, {
    bg: 'rgba(15, 23, 42, 0.9)',
    border: '#FACC15',
    w: 4.8,
    h: 1.1
  });
  label.position.set(0, 5.8, 0);

  // 바닥 체크 라인
  const lineTex = createCheckeredTexture(4, 1);
  const lineMat = new THREE.MeshBasicMaterial({ map: lineTex });
  const finishLine = new THREE.Mesh(new THREE.PlaneGeometry(width - 0.5, 1.35), lineMat);
  finishLine.rotation.x = -Math.PI / 2;
  finishLine.position.set(0, 0.04, 0);

  g.add(postL, postR, baseL, baseR, banner, topTrim, flagL.group, flagR.group, label, finishLine);

  return {
    group: g,
    update(t) {
      flagL.update(t);
      flagR.update(t + 1.2);
    }
  };
}

export function buildCheerFlag(colorHex = 0xEF4444) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.2, 8), toonMat(0xF8FAFC));
  pole.position.y = 1.1;
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.3 }));
  ball.position.y = 2.22;
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.52, 0.06), toonMat(colorHex, { rough: 0.55 }));
  cloth.position.set(0.48, 1.88, 0);
  const pivot = new THREE.Group();
  pivot.position.set(0, 0, 0);
  pivot.add(cloth);
  g.add(pole, ball, pivot);

  return {
    group: g,
    update(t) {
      pivot.rotation.y = Math.sin(t * 5.2) * 0.28;
    }
  };
}

export function buildSpectatorStand(length = 12, facingSign = 1) {
  const g = new THREE.Group();
  const stepMat = toonMat(0xE2E8F0, { rough: 0.72 });
  const roofMat = toonMat(0x1D4ED8, { rough: 0.5 });
  const crowdCols = [0xEF4444, 0x38BDF8, 0xFACC15, 0xEC4899, 0x4ADE80, 0xA855F7, 0xFB923C];
  const crowdMeshes = [];

  for (let tier = 0; tier < 3; tier++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55 * (tier + 1), length), stepMat);
    step.position.set(-facingSign * tier * 0.95, (0.55 * (tier + 1)) * 0.5, 0);
    step.castShadow = true;
    step.receiveShadow = true;
    g.add(step);

    const count = Math.max(4, Math.floor(length / 1.4));
    for (let i = 0; i < count; i++) {
      if ((i + tier) % 3 === 1 && Math.random() < 0.2) continue;
      const cz = -length * 0.42 + (length * 0.84) * (i / Math.max(1, count - 1));
      const baseY = 0.55 * (tier + 1) + 0.34;
      const fan = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.62, 0.46),
        toonMat(crowdCols[(i * 3 + tier * 2) % crowdCols.length])
      );
      fan.position.set(-facingSign * tier * 0.95, baseY, cz);
      fan.userData._baseY = baseY;
      fan.userData._phase = i * 0.8 + tier * 1.1;
      g.add(fan);
      crowdMeshes.push(fan);
    }
  }

  const roof = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.24, length + 0.6), roofMat);
  roof.position.set(-facingSign * 0.95, 3.65, 0);
  roof.castShadow = true;
  g.add(roof);

  const postGeo = new THREE.BoxGeometry(0.18, 2.2, 0.18);
  const backX = -facingSign * 2.1;
  [-length * 0.45, length * 0.45].forEach((pz) => {
    const p = new THREE.Mesh(postGeo, toonMat(0x475569));
    p.position.set(backX, 2.55, pz);
    g.add(p);
  });

  return {
    group: g,
    update(t) {
      for (const f of crowdMeshes) {
        const hop = Math.max(0, Math.sin(t * 6.5 + f.userData._phase)) * 0.22;
        f.position.y = f.userData._baseY + hop;
      }
    }
  };
}

export function buildPodiumStage(originPos, facingYaw = 0) {
  const g = new THREE.Group();
  g.position.set(originPos.x || 0, originPos.y || 0, originPos.z || 0);
  g.rotation.y = facingYaw;

  // 바닥 카펫
  const carpet = new THREE.Mesh(
    new THREE.CylinderGeometry(4.4, 4.6, 0.1, 28),
    toonMat(0x1E3A8A, { rough: 0.65 })
  );
  carpet.position.y = 0.05;
  carpet.receiveShadow = true;
  g.add(carpet);

  const goldTrim = new THREE.Mesh(
    new THREE.TorusGeometry(4.45, 0.09, 8, 32),
    toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.35 })
  );
  goldTrim.rotation.x = Math.PI / 2;
  goldTrim.position.y = 0.1;
  g.add(goldTrim);

  // 1·2·3·4위 단상 (정면 = +Z)
  const specs = [
    { x: 0, z: 0, h: 1.35, color: 0xFACC15, label: '1위' },
    { x: -1.75, z: 0.18, h: 0.92, color: 0xCBD5E1, label: '2위' },
    { x: 1.75, z: 0.18, h: 0.62, color: 0xD97706, label: '3위' },
    { x: 3.15, z: 0.65, h: 0.24, color: 0x64748B, label: '4위' }
  ];

  const localSlots = specs.map((sp) => {
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.45, sp.h, 1.45), toonMat(sp.color, { rough: 0.35, metal: 0.22 }));
    box.position.set(sp.x, sp.h * 0.5, sp.z);
    box.castShadow = true;
    box.receiveShadow = true;
    g.add(box);

    const numSp = createLabelSprite(sp.label, {
      bg: 'rgba(15, 23, 42, 0.88)',
      border: '#FEF08A',
      w: 1.35,
      h: 0.42
    });
    numSp.position.set(sp.x, Math.max(0.42, sp.h * 0.55), sp.z + 0.8);
    g.add(numSp);

    return new THREE.Vector3(sp.x, sp.h, sp.z);
  });

  // 뒤쪽 트로피 배너
  const backLabel = createLabelSprite('🏆 CHAMPIONS 🏆', {
    bg: 'rgba(180, 83, 9, 0.94)',
    border: '#FEF08A',
    w: 4.8,
    h: 1.05
  });
  backLabel.position.set(0, 3.85, -1.8);
  g.add(backLabel);

  g.updateMatrixWorld(true);
  const worldSlots = localSlots.map((lv) => lv.clone().applyMatrix4(g.matrixWorld));
  const camLocalPos = new THREE.Vector3(0.2, 3.3, 7.6);
  const camLocalLook = new THREE.Vector3(0.2, 1.65, 0);
  const camPos = camLocalPos.clone().applyMatrix4(g.matrixWorld);
  const camLook = camLocalLook.clone().applyMatrix4(g.matrixWorld);

  return { group: g, slots: worldSlots, camPos, camLook, origin: g.position.clone(), facingYaw };
}

export class CountdownController {
  constructor(onStep) {
    this.onStep = typeof onStep === 'function' ? onStep : () => {};
    this.stepIdx = -1;
    this.elapsed = 0;
    this.active = false;
    this.finished = false;
  }

  start() {
    this.stepIdx = 0;
    this.elapsed = 0;
    this.active = true;
    this.finished = false;
    if (COUNTDOWN_STEPS.length > 0) {
      this.onStep(COUNTDOWN_STEPS[0].text);
    }
  }

  update(dt) {
    if (!this.active || this.finished) return false;
    this.elapsed += dt;
    const cur = COUNTDOWN_STEPS[this.stepIdx];
    if (!cur) {
      this.active = false;
      this.finished = true;
      this.onStep('');
      return true;
    }
    if (this.elapsed >= cur.duration) {
      this.elapsed -= cur.duration;
      this.stepIdx += 1;
      if (this.stepIdx >= COUNTDOWN_STEPS.length) {
        this.active = false;
        this.finished = true;
        this.onStep('');
        return true;
      }
      this.onStep(COUNTDOWN_STEPS[this.stepIdx].text);
    }
    return false;
  }

  getText() {
    if (!this.active || this.finished) return '';
    const cur = COUNTDOWN_STEPS[this.stepIdx];
    return cur ? cur.text : '';
  }

  isActive() {
    return this.active && !this.finished;
  }

  isFinished() {
    return this.finished;
  }
}

export function computePodiumCamera(podium, podiumTime) {
  const sway = Math.sin(podiumTime * 1.1) * 0.9;
  const dist = 7.4 - Math.min(0.8, podiumTime * 0.25);
  const localPos = new THREE.Vector3(sway, 3.25 + Math.sin(podiumTime * 1.6) * 0.12, dist);
  const localLook = new THREE.Vector3(0.2, 1.7, 0);
  const rotMat = new THREE.Matrix4().makeRotationY(podium.facingYaw || 0);
  const pos = localPos.applyMatrix4(rotMat).add(podium.origin);
  const lookAt = localLook.applyMatrix4(rotMat).add(podium.origin);
  return { pos, lookAt, fov: 46, lerpSpeed: 5.5, lookLerp: 7.0 };
}

/* ===================== 마리오카트 스타일 공용 아이템·방해물 빌더 ===================== */
let _itemBoxTexCache = null;

function getItemBoxTexture() {
  if (_itemBoxTexCache) return _itemBoxTexCache;
  if (typeof document === 'undefined') return null;
  const cvs = document.createElement('canvas');
  cvs.width = 128;
  cvs.height = 128;
  const ctx = cvs.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 128, 128);
  grad.addColorStop(0.0, '#F43F5E');
  grad.addColorStop(0.25, '#FACC15');
  grad.addColorStop(0.5, '#4ADE80');
  grad.addColorStop(0.75, '#38BDF8');
  grad.addColorStop(1.0, '#A855F7');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 118, 118);

  ctx.font = '900 84px "Jua", "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#0F172A';
  ctx.strokeText('?', 64, 68);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('?', 64, 68);

  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = THREE.SRGBColorSpace;
  _itemBoxTexCache = tex;
  return tex;
}

export function buildBananaPeelMesh() {
  const g = new THREE.Group();
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.68, 14),
    new THREE.MeshBasicMaterial({ color: 0x0F172A, transparent: true, opacity: 0.28 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  g.add(shadow);

  const peelMat = toonMat(0xFACC15, { emissive: 0xCA8A04, emissiveIntensity: 0.22, rough: 0.35 });
  const stemMat = toonMat(0x78350F, { rough: 0.85 });

  // 3갈래로 활짝 펼쳐진 노란 바나나 껍질 (설원·아스팔트 어디서든 선명한 실루엣)
  for (let i = 0; i < 3; i++) {
    const ang = (i * Math.PI * 2) / 3;
    const pivot = new THREE.Group();
    pivot.rotation.y = ang;
    const seg1 = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.72, 7), peelMat);
    seg1.position.set(0, 0.34, 0.24);
    seg1.rotation.x = 0.78;
    const seg2 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.1, 0.42), peelMat);
    seg2.position.set(0, 0.12, 0.56);
    seg2.rotation.x = 0.18;
    pivot.add(seg1, seg2);
    g.add(pivot);
  }

  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.34, 8), peelMat);
  core.position.y = 0.56;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.24, 6), stemMat);
  stem.position.y = 0.80;
  g.add(core, stem);
  g.scale.setScalar(1.08);
  return g;
}

export function buildOilSlickMesh() {
  const g = new THREE.Group();
  const puddle = new THREE.Mesh(
    new THREE.CylinderGeometry(1.32, 1.44, 0.04, 14),
    toonMat(0x1E1B4B, { rough: 0.18, metal: 0.35 })
  );
  puddle.scale.set(1.18, 1, 0.86);
  puddle.position.y = 0.03;
  g.add(puddle);

  const ring1 = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.82, 14),
    new THREE.MeshBasicMaterial({ color: 0x6366F1, transparent: true, opacity: 0.55 })
  );
  ring1.rotation.x = -Math.PI / 2;
  ring1.position.set(-0.22, 0.056, 0.08);
  const ring2 = new THREE.Mesh(
    new THREE.RingGeometry(0.24, 0.52, 12),
    new THREE.MeshBasicMaterial({ color: 0xEC4899, transparent: true, opacity: 0.52 })
  );
  ring2.rotation.x = -Math.PI / 2;
  ring2.position.set(0.32, 0.058, -0.14);
  g.add(ring1, ring2);
  return g;
}

export function buildItemBoxMesh() {
  const g = new THREE.Group();
  const tex = getItemBoxTexture();
  const boxMat = tex
    ? new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.92 })
    : toonMat(0xA855F7, { emissive: 0xFACC15, emissiveIntensity: 0.55, transparent: true, opacity: 0.88 });
  const box = new THREE.Mesh(new THREE.BoxGeometry(1.36, 1.36, 1.36), boxMat);
  box.position.y = 1.25;
  const core = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.46, 0),
    toonMat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.8 })
  );
  core.position.y = 1.25;
  g.add(box, core);
  return { group: g, box, core };
}

export function buildPokeballProjectileMesh(isEnemy = false) {
  const g = new THREE.Group();
  const ball = new THREE.Group();
  const topMat = toonMat(0xEF4444, {
    emissive: isEnemy ? 0xDC2626 : 0xB91C1C,
    emissiveIntensity: isEnemy ? 0.55 : 0.25,
    rough: 0.28
  });
  const botMat = toonMat(0xFFFFFF, { rough: 0.32 });
  const beltMat = toonMat(0x0F172A, { rough: 0.6 });
  const btnMat = toonMat(0xFFFFFF, { emissive: 0xFEF08A, emissiveIntensity: 0.75 });

  const top = new THREE.Mesh(new THREE.SphereGeometry(0.56, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), topMat);
  const bot = new THREE.Mesh(new THREE.SphereGeometry(0.56, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), botMat);
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.065, 6, 16), beltMat);
  belt.rotation.x = Math.PI / 2;
  const btn = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), btnMat);
  btn.position.set(0, 0, 0.54);
  ball.add(top, bot, belt, btn);
  ball.position.y = 0.65;

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.76, 0.075, 6, 18),
    new THREE.MeshBasicMaterial({
      color: isEnemy ? 0xEF4444 : 0xFACC15,
      transparent: true,
      opacity: 0.82
    })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.65;

  g.add(ball, ring);
  return { group: g, ball, ring };
}

export function buildStarShieldMesh() {
  const g = new THREE.Group();
  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(1.38, 14, 10),
    new THREE.MeshBasicMaterial({ color: 0xFACC15, transparent: true, opacity: 0.24, depthWrite: false })
  );
  shell.position.y = 0.95;
  g.add(shell);

  const stars = [];
  const starGeo = new THREE.OctahedronGeometry(0.24, 0);
  const starCols = [0xFACC15, 0x38BDF8, 0xEC4899, 0x4ADE80];
  for (let i = 0; i < 4; i++) {
    const s = new THREE.Mesh(
      starGeo,
      toonMat(starCols[i], { emissive: starCols[i], emissiveIntensity: 0.8 })
    );
    g.add(s);
    stars.push(s);
  }
  g.visible = false;

  return {
    group: g,
    shell,
    stars,
    update(elapsed) {
      if (!g.visible) return;
      const colIdx = Math.floor(elapsed * 8) % starCols.length;
      shell.material.color.setHex(starCols[colIdx]);
      shell.material.opacity = 0.19 + Math.sin(elapsed * 12) * 0.07;
      for (let i = 0; i < stars.length; i++) {
        const ang = elapsed * 5.2 + (i * Math.PI) / 2;
        stars[i].position.set(Math.cos(ang) * 1.48, 0.95 + Math.sin(elapsed * 6 + i) * 0.35, Math.sin(ang) * 1.48);
        stars[i].rotation.y = elapsed * 7;
        stars[i].rotation.x = elapsed * 4;
      }
    }
  };
}

export function buildTurnArrowSignMesh(turnSign = 1) {
  const g = new THREE.Group();
  const post = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.11, 2.2, 6),
    toonMat(0x475569, { rough: 0.7 })
  );
  post.position.y = 1.1;
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 1.05, 0.16),
    toonMat(0x0F172A, { rough: 0.6 })
  );
  board.position.y = 2.05;
  g.add(post, board);

  const arrowMat = toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.82 });
  const dir = turnSign >= 0 ? 1 : -1;
  // 화살표 꺾쇠 2개 (앞면 +Z, 뒷면 -Z 양쪽 모두 잘 보이게 관통)
  [-0.42, 0.42].forEach((ox) => {
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.16, 0.22), arrowMat);
    top.position.set(ox, 2.2, 0);
    top.rotation.z = dir > 0 ? -0.58 : 0.58;
    const bot = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.16, 0.22), arrowMat);
    bot.position.set(ox, 1.9, 0);
    bot.rotation.z = dir > 0 ? 0.58 : -0.58;
    g.add(top, bot);
  });
  return g;
}

export function rollAutoArenaItem(rank = 1, hasTargetAhead = true) {
  const r = Math.random();
  let id = 'turbo';
  if (rank <= 1) {
    if (r < 0.40) id = 'banana';
    else if (r < 0.70) id = 'turbo';
    else if (r < 0.90) id = 'star';
    else id = 'pokeball';
  } else if (rank === 2) {
    if (r < 0.25) id = 'banana';
    else if (r < 0.55) id = 'turbo';
    else if (r < 0.75) id = 'star';
    else id = 'pokeball';
  } else {
    if (r < 0.10) id = 'banana';
    else if (r < 0.45) id = 'turbo';
    else if (r < 0.70) id = 'star';
    else id = 'pokeball';
  }

  if (id === 'pokeball' && !hasTargetAhead) {
    id = rank <= 1 ? 'banana' : 'turbo';
  }

  if (id === 'banana') return { id: 'banana', icon: '🍌', label: '🍌 뒤에 바나나 투척!', kind: 'banana' };
  if (id === 'star') return { id: 'star', icon: '⭐', label: '⭐ 무적 스타! (4초)', kind: 'star' };
  if (id === 'pokeball') return { id: 'pokeball', icon: '🔴', label: '🔴 몬스터볼 발사!', kind: 'pokeball' };
  return { id: 'turbo', icon: '🍄', label: '🍄 슈퍼 터보!', kind: 'turbo' };
}

