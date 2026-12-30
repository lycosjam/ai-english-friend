/* =========================================================
 * js/world/arena/arena-shared.js · 경기장 공용 3D 빌더 & 포켓몬 액터/카운트다운 퍼사드
 * - 포켓몬 ID 해석·표시명, 이모지 말풍선, 출전 포켓몬 액터, 카운트다운, 시상대 카메라, 자동 아이템 추첨
 * - 탈것/아치/관중석/시상대(arena-vehicles.js) 및 3D 아이템/표지판(arena-items-3d.js) 전수 재수출
 * ========================================================= */
import * as THREE from '../../../vendor/three.module.js';
import { hasPokemon3D, buildPokemon3D, animatePokemon3D, disposePokemon3D } from '../pokemon-3d-catalog.js?v=20261230a';
import { FALLBACK_NPC_PET_IDS, EXTRA_FALLBACK_PET_IDS, COUNTDOWN_STEPS } from './arena-config.js?v=20261220e';

export {
  buildSledTubeMesh,
  buildMiniKartMesh,
  buildStartFinishArch,
  buildCheerFlag,
  buildSpectatorStand,
  buildPodiumStage
} from './arena-vehicles.js?v=20261230a';

export {
  buildBananaPeelMesh,
  buildOilSlickMesh,
  buildItemBoxMesh,
  buildPokeballProjectileMesh,
  buildStarShieldMesh,
  buildTurnArrowSignMesh
} from './arena-items-3d.js?v=20261230a';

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
