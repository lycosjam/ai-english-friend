/* =========================================================
 * js/world/playground-pets.js · 포켓몬 야외 놀이터 자율 놀이 & 집 휴식 AI 컨트롤러 (ESM 퍼사드)
 * - 완전 독립 모듈 (3D 14종 + 미지원 2.5D 빌보드 폴백, 1:1 실측 비율 유지)
 * - 자율 AI 상태 머신: RESTING(포켓몬 집 💤) → EXIT_HOME → MOVE_TO_ITEM → PLAYING → WANDER → GO_HOME
 * - 기구 9종(트램펄린·미끄럼틀·그네·볼풀장·벤치·시소·회전 뺑뺑이·스프링 목마·미니 회전목마) 모션 연동
 * ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { disposeObject3D } from './three-utils.js?v=20261207l';
import { hasPokemon3D, buildPokemon3D, disposePokemon3D } from './pokemon-3d-catalog.js?v=20261230a';
import { getActivePlaygroundPetIds, MAX_PLAYGROUND_PETS } from './playground-store.js?v=20261230a';
import {
  isPointBlocked,
  pickWanderPoint,
  sendEntryHome,
  wakeUpAndExitHome,
  chooseNextActivity,
  resolveWalkCollisions,
  finishPlayingToWander,
  stepNavigationState
} from './playground/pets-nav.js?v=20261230a';
import {
  updatePlayingMotion,
  updateRestingMotion,
  applyVisualPose
} from './playground/pets-motions.js?v=20261230a';

const WorldApp = (window.WorldApp = window.WorldApp || {});

const SPAWN_SPOTS = [
  { x: -3.4, z: 3.8 },
  { x: 3.4, z: 3.6 },
  { x: 0.2, z: -2.4 }
];

function createEmojiBubbleTexture(emoji) {
  const cvs = document.createElement('canvas');
  cvs.width = 128;
  cvs.height = 128;
  const ctx = cvs.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);

  ctx.beginPath();
  ctx.roundRect(14, 10, 100, 88, 30);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = emoji === '💤' ? '#F59E0B' : '#10B981';
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(52, 96);
  ctx.lineTo(64, 118);
  ctx.lineTo(76, 96);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
  ctx.fill();
  ctx.stroke();

  ctx.font = '52px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(emoji, 64, 56);

  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class PlaygroundPetsController {
  constructor(opts = {}) {
    this.playgroundData = opts.playgroundData || null;
    this.playerPivot = opts.playerPivot || null;
    this.bounds = Number(opts.bounds) || 11.4;
    this.spawnBurst = typeof opts.spawnBurst === 'function' ? opts.spawnBurst : () => {};

    this.group = new THREE.Group();
    this.group.name = 'PlaygroundPetsGroup';

    this._texLoader = new THREE.TextureLoader();
    this._texLoader.setCrossOrigin('anonymous');
    this._texCache = new Map();
    this._bubbleTexCache = new Map();

    this.entries = new Map(); // pokemonId -> entry
    this.refreshFromState();
  }

  _getBubbleTexture(emoji) {
    if (!this._bubbleTexCache.has(emoji)) {
      this._bubbleTexCache.set(emoji, createEmojiBubbleTexture(emoji));
    }
    return this._bubbleTexCache.get(emoji);
  }

  _loadTextureFor(pokeId, onLoaded) {
    const id = Math.max(1, Math.floor(Number(pokeId) || 25));
    if (this._texCache.has(id)) {
      if (typeof onLoaded === 'function') onLoaded(this._texCache.get(id), id);
      return;
    }
    const dex = WorldApp.pokemonDex;
    const urls = [];
    if (dex && typeof dex.pokeHomeArtUrl === 'function') urls.push(dex.pokeHomeArtUrl(id));
    if (dex && typeof dex.pokeArtUrl === 'function') urls.push(dex.pokeArtUrl(id));
    if (dex && dex.POKEBALL_SVG) urls.push(dex.POKEBALL_SVG);
    if (!urls.length) return;

    const tryIdx = (idx) => {
      if (idx >= urls.length) return;
      this._texLoader.load(
        urls[idx],
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          this._texCache.set(id, tex);
          if (typeof onLoaded === 'function') onLoaded(tex, id);
        },
        undefined,
        () => tryIdx(idx + 1)
      );
    };
    tryIdx(0);
  }

  _showBubble(entry, emoji, dur = 2.2) {
    if (!entry || !entry.bubbleSprite) return;
    entry.bubbleTimer = Math.max(0.2, Number(dur) || 2.0);
    if (entry.bubbleKey !== emoji) {
      entry.bubbleKey = emoji;
      entry.bubbleMat.map = this._getBubbleTexture(emoji);
      entry.bubbleMat.needsUpdate = true;
    }
    entry.bubbleSprite.visible = true;
  }

  _clearBubble(entry) {
    if (!entry || !entry.bubbleSprite) return;
    entry.bubbleTimer = 0;
    entry.bubbleKey = '';
    entry.bubbleSprite.visible = false;
  }

  _createPetEntry(pokemonId, slotIdx) {
    const id = Math.max(1, Math.floor(Number(pokemonId) || 25));
    const actorId = 'pet_' + id;
    const sp = SPAWN_SPOTS[slotIdx % SPAWN_SPOTS.length];
    let startX = sp.x + (Math.random() - 0.5) * 1.1;
    let startZ = sp.z + (Math.random() - 0.5) * 1.1;
    let startY = 0;
    let initAiState = 'IDLE';
    let initTimer = 0.9 + slotIdx * 0.65;
    let initHouseSlot = null;

    // 입장 직후 1~2마리는 포켓몬 집에서 쉬고 있다가 깨어나 놀러 나오는 장면 연출
    const startAtHouse = slotIdx < 2 &&
      this.playgroundData &&
      typeof this.playgroundData.claimHouseRestSlot === 'function';
    if (startAtHouse) {
      const hSlot = this.playgroundData.claimHouseRestSlot(actorId);
      if (hSlot) {
        initHouseSlot = hSlot;
        startX = hSlot.x;
        startY = hSlot.y;
        startZ = hSlot.z;
        initAiState = 'RESTING';
        initTimer = slotIdx === 0 ? 3.2 : 6.2;
      }
    }

    const root = new THREE.Group();
    root.name = 'PlaygroundPet_' + id;
    root.position.set(startX, startY, startZ);
    root.userData.playgroundPetId = id;

    const scaleGroup = new THREE.Group();
    const baseScale = 0.94;
    scaleGroup.scale.setScalar(baseScale);
    scaleGroup.userData.playgroundPetId = id;

    let is3D = false;
    let model3D = null;
    let billboardMesh = null;
    let billboardMat = null;
    const raycastMeshes = [];

    if (hasPokemon3D(id)) {
      const built = buildPokemon3D(id);
      if (built && built.group) {
        is3D = true;
        model3D = built;
        built.group.traverse((obj) => {
          if (obj.isMesh) {
            obj.userData.playgroundPetId = id;
            if (!obj.userData._isOutline) {
              raycastMeshes.push(obj);
            }
          }
        });
        scaleGroup.add(built.group);
      }
    }

    if (!is3D) {
      const geo = new THREE.PlaneGeometry(1.5, 1.5);
      billboardMat = new THREE.MeshBasicMaterial({
        color: 0xFFFFFF,
        transparent: true,
        alphaTest: 0.08,
        side: THREE.DoubleSide
      });
      billboardMesh = new THREE.Mesh(geo, billboardMat);
      billboardMesh.position.y = 0.76;
      billboardMesh.userData.playgroundPetId = id;
      scaleGroup.add(billboardMesh);
      raycastMeshes.push(billboardMesh);
    }

    root.add(scaleGroup);

    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.52, 18),
      new THREE.MeshBasicMaterial({ color: 0x0F172A, transparent: true, opacity: 0.23 })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(startX, Math.max(0.03, startY + 0.02), startZ);

    const bubbleMat = new THREE.SpriteMaterial({ transparent: true, depthTest: false });
    const bubbleSprite = new THREE.Sprite(bubbleMat);
    bubbleSprite.scale.set(0.66, 0.66, 1);
    bubbleSprite.position.set(0, 1.85, 0);
    bubbleSprite.renderOrder = 12;
    bubbleSprite.visible = false;
    root.add(bubbleSprite);

    this.group.add(root, shadow);

    const entry = {
      pokemonId: id,
      actorId,
      is3D,
      model3D,
      billboardMesh,
      billboardMat,
      raycastMeshes,
      baseScale,
      root,
      scaleGroup,
      shadow,
      bubbleMat,
      bubbleSprite,
      bubbleKey: '',
      bubbleTimer: 0,
      pos: new THREE.Vector3(startX, startY, startZ),
      velY: 0,
      grounded: true,
      yaw: initHouseSlot ? initHouseSlot.faceAngle : Math.random() * Math.PI * 2,
      walkPhase: Math.random() * Math.PI * 2,
      // AI 상태: 'IDLE' | 'MOVE_TO_ITEM' | 'PLAYING' | 'WANDER' | 'GO_HOME' | 'RESTING' | 'EXIT_HOME'
      aiState: initAiState,
      stateTimer: initTimer,
      moveTarget: new THREE.Vector3(startX, 0, startZ),
      claimed: null,
      houseSlot: initHouseSlot,
      goHomePhase: 'door', // 'door' -> 'bed'
      playCount: 0,
      restAfterPlays: 1 + (slotIdx % 2), // 1~2회 놀이 후 집에서 휴식
      playElapsed: 0,
      playDuration: 6.0,
      lastItemUid: null,
      lastBurstAt: 0,
      reactTimer: 0,
      reactDuration: 0.65
    };

    if (initAiState === 'RESTING') {
      this._showBubble(entry, '💤', initTimer);
    }

    if (!is3D) {
      this._loadTextureFor(id, (tex) => {
        if (this.entries.get(id) === entry && entry.billboardMat) {
          entry.billboardMat.map = tex;
          entry.billboardMat.needsUpdate = true;
        }
      });
    }

    return entry;
  }

  _releaseEntrySlot(entry) {
    if (!entry || !entry.claimed) return;
    if (this.playgroundData && typeof this.playgroundData.releaseItemSlot === 'function') {
      this.playgroundData.releaseItemSlot(entry.claimed.uid, entry.actorId);
    }
    entry.lastItemUid = entry.claimed.uid;
    entry.claimed = null;
    entry.root.rotation.x = 0;
    entry.root.rotation.z = 0;
    entry.scaleGroup.rotation.z = 0;
  }

  _releaseHouseSlot(entry) {
    if (!entry || !entry.houseSlot) return;
    if (this.playgroundData && typeof this.playgroundData.releaseHouseRestSlot === 'function') {
      this.playgroundData.releaseHouseRestSlot(entry.actorId);
    }
    entry.houseSlot = null;
  }

  _disposeEntry(entry) {
    if (!entry) return;
    this._releaseEntrySlot(entry);
    this._releaseHouseSlot(entry);
    this.group.remove(entry.root, entry.shadow);
    if (entry.is3D && entry.model3D) {
      disposePokemon3D(entry.model3D.group);
      entry.model3D = null;
    }
    if (entry.billboardMesh) { try { entry.billboardMesh.geometry.dispose(); } catch (_) {} }
    if (entry.billboardMat) { try { entry.billboardMat.dispose(); } catch (_) {} }
    try { entry.shadow.geometry.dispose(); } catch (_) {}
    try { entry.shadow.material.dispose(); } catch (_) {}
    try { entry.bubbleMat.dispose(); } catch (_) {}
  }

  refreshFromState() {
    const activeIds = getActivePlaygroundPetIds().slice(0, MAX_PLAYGROUND_PETS);
    const keepSet = new Set(activeIds);

    for (const [id, entry] of this.entries.entries()) {
      if (!keepSet.has(id)) {
        this._disposeEntry(entry);
        this.entries.delete(id);
      }
    }

    activeIds.forEach((id, idx) => {
      if (!this.entries.has(id)) {
        this.entries.set(id, this._createPetEntry(id, idx));
      }
    });
  }

  onLayoutChanged() {
    if (!this.playgroundData) return;
    this.entries.forEach((entry) => {
      if (entry.claimed) {
        const rt = this.playgroundData.getItemRuntime(entry.claimed.uid);
        if (!rt || !rt.built || !rt.built.group.visible) {
          this._releaseEntrySlot(entry);
          entry.pos.y = 0;
          entry.aiState = 'IDLE';
          entry.stateTimer = 0.8 + Math.random() * 1.2;
        }
      }
    });
  }

  getRaycastTargets() {
    const out = [];
    this.entries.forEach((entry) => {
      if (entry.raycastMeshes && entry.raycastMeshes.length) {
        for (const m of entry.raycastMeshes) out.push(m);
      }
    });
    return out;
  }

  onPetTap(pokemonId) {
    const id = Math.floor(Number(pokemonId));
    const entry = this.entries.get(id);
    if (!entry) return;
    entry.reactTimer = entry.reactDuration;
    const vh = this._getEntryVisualHeight(entry);

    // 집에서 쉬고 있는 포켓몬을 톡 누르면 반갑게 일어나서 놀이터로 나옴!
    if (entry.aiState === 'RESTING') {
      this._wakeUpAndExitHome(entry, true);
      this._showBubble(entry, '💕', 2.2);
      this.spawnBurst(entry.pos.x, entry.pos.y + vh * 0.78, entry.pos.z, 0xF472B6, 12);
      this.spawnBurst(entry.pos.x, entry.pos.y + vh * 0.88, entry.pos.z, 0xFACC15, 8);
      return;
    }

    if (entry.aiState !== 'PLAYING' && entry.grounded) {
      entry.velY = 6.2;
      entry.grounded = false;
    }
    this._showBubble(entry, '💕', 2.2);
    this.spawnBurst(entry.pos.x, entry.pos.y + vh * 0.78, entry.pos.z, 0xF472B6, 12);
    this.spawnBurst(entry.pos.x, entry.pos.y + vh * 0.88, entry.pos.z, 0xFACC15, 6);
  }

  _getEntryVisualHeight(entry) {
    const baseH = (entry.is3D && entry.model3D && Number(entry.model3D.baseHeight))
      ? Number(entry.model3D.baseHeight)
      : 1.32;
    return Math.max(0.85, baseH * (entry.baseScale || 0.94));
  }

  _isPointBlocked(x, z, margin = 0.65) {
    return isPointBlocked(this, x, z, margin);
  }

  _pickWanderPoint(entry) {
    pickWanderPoint(this, entry);
  }

  _sendEntryHome(entry) {
    return sendEntryHome(this, entry);
  }

  _wakeUpAndExitHome(entry, fromTap = false) {
    wakeUpAndExitHome(this, entry, fromTap);
  }

  _chooseNextActivity(entry, preferPlay = false) {
    chooseNextActivity(this, entry, preferPlay);
  }

  _resolveWalkCollisions(entry, ignoreUid = null, ignoreHouse = false) {
    resolveWalkCollisions(this, entry, ignoreUid, ignoreHouse);
  }

  _finishPlayingToWander(entry, exitX, exitZ) {
    finishPlayingToWander(this, entry, exitX, exitZ);
  }

  _updatePlayingMotion(entry, step, t, camera) {
    updatePlayingMotion(this, entry, step, t, camera);
  }

  _updateRestingMotion(entry, step, t, camera) {
    updateRestingMotion(this, entry, step, t, camera);
  }

  _applyVisualPose(entry, step, t, isMoving, careMood, camera) {
    applyVisualPose(this, entry, step, t, isMoving, careMood, camera);
  }

  update(dt, t, camera) {
    const step = Math.min(0.05, Math.max(0, dt || 0));

    this.entries.forEach((entry) => {
      if (entry.aiState === 'PLAYING') {
        this._updatePlayingMotion(entry, step, t, camera);
        return;
      }
      if (entry.aiState === 'RESTING') {
        this._updateRestingMotion(entry, step, t, camera);
        return;
      }
      stepNavigationState(this, entry, step, t, camera);
    });
  }

  dispose() {
    for (const entry of this.entries.values()) {
      this._disposeEntry(entry);
    }
    this.entries.clear();
    if (this.group.parent) {
      this.group.parent.remove(this.group);
    }
    disposeObject3D(this.group);
    this._texCache.forEach((tex) => { try { tex.dispose(); } catch (_) {} });
    this._texCache.clear();
    this._bubbleTexCache.forEach((tex) => { try { tex.dispose(); } catch (_) {} });
    this._bubbleTexCache.clear();
  }
}

WorldApp.PlaygroundPetsController = PlaygroundPetsController;
