/* =========================================================
 * js/world/playground-pets.js · 포켓몬 야외 놀이터 자율 놀이 AI 컨트롤러 (최대 3마리)
 * - 완전 독립 모듈 (3D 14종 + 미지원 2.5D 빌보드 폴백, 1:1 실측 비율 유지)
 * - 자율 AI 상태 머신: IDLE → MOVE_TO_ITEM → PLAYING(6종 기구 모션) → WANDER
 * - map-playground.js 슬롯 예약 API 연동 (영웅과 동일 기구 공용 사용 가능)
 * ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { disposeObject3D } from './three-utils.js?v=20261207l';
import { hasPokemon3D, buildPokemon3D, animatePokemon3D, disposePokemon3D } from './pokemon-3d-catalog.js?v=20261214h';
import { getActivePlaygroundPetIds, MAX_PLAYGROUND_PETS } from './playground-store.js?v=20261215a';

const WorldApp = (window.WorldApp = window.WorldApp || {});

const _tmpVec3 = new THREE.Vector3();

const SPAWN_SPOTS = [
  { x: -3.4, z: 3.8 },
  { x: 3.4, z: 3.6 },
  { x: 0.2, z: -2.4 }
];

function lerpAngle(cur, target, alpha) {
  let diff = target - cur;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return cur + diff * Math.min(1, alpha);
}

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
  ctx.strokeStyle = '#10B981';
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
    const sp = SPAWN_SPOTS[slotIdx % SPAWN_SPOTS.length];
    const startX = sp.x + (Math.random() - 0.5) * 1.1;
    const startZ = sp.z + (Math.random() - 0.5) * 1.1;

    const root = new THREE.Group();
    root.name = 'PlaygroundPet_' + id;
    root.position.set(startX, 0, startZ);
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
    shadow.position.set(startX, 0.03, startZ);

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
      actorId: 'pet_' + id,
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
      pos: new THREE.Vector3(startX, 0, startZ),
      velY: 0,
      grounded: true,
      yaw: Math.random() * Math.PI * 2,
      walkPhase: Math.random() * Math.PI * 2,
      // AI 상태 머신: 'IDLE' | 'MOVE_TO_ITEM' | 'PLAYING' | 'WANDER'
      aiState: 'IDLE',
      stateTimer: 0.9 + slotIdx * 0.75 + Math.random() * 1.1,
      moveTarget: new THREE.Vector3(startX, 0, startZ),
      claimed: null,
      playElapsed: 0,
      playDuration: 6.0,
      lastItemUid: null,
      lastBurstAt: 0,
      reactTimer: 0,
      reactDuration: 0.65
    };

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
    entry.scaleGroup.rotation.z = 0;
  }

  _disposeEntry(entry) {
    if (!entry) return;
    this._releaseEntrySlot(entry);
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
    if (entry.aiState !== 'PLAYING' && entry.grounded) {
      entry.velY = 6.2;
      entry.grounded = false;
    }
    this._showBubble(entry, '💕', 2.2);
    const vh = this._getEntryVisualHeight(entry);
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
    const lim = Math.max(3, this.bounds - 1.5);
    if (Math.abs(x) > lim || Math.abs(z) > lim) return true;
    const cols = (this.playgroundData && this.playgroundData.colliders) || [];
    for (const c of cols) {
      if (x > c.minX - margin && x < c.maxX + margin && z > c.minZ - margin && z < c.maxZ + margin) {
        return true;
      }
    }
    return false;
  }

  _pickWanderPoint(entry) {
    const lim = Math.max(3, this.bounds - 1.8);
    for (let attempt = 0; attempt < 14; attempt++) {
      const tx = (Math.random() * 2 - 1) * lim;
      const tz = (Math.random() * 2 - 1) * (lim - 0.6);
      if (tz > 7.8 && Math.abs(tx) < 2.6) continue; // 귀환 포털 앞 제외
      if (!this._isPointBlocked(tx, tz, 0.75)) {
        entry.moveTarget.set(tx, 0, tz);
        return;
      }
    }
    entry.moveTarget.set((Math.random() - 0.5) * 4, 0, 5.2);
  }

  _chooseNextActivity(entry) {
    this._releaseEntrySlot(entry);

    // 72% 확률로 배치된 기구로 놀러 가기 시도
    const wantPlay = Math.random() < 0.74;
    if (wantPlay && this.playgroundData && typeof this.playgroundData.getAvailablePlayTargets === 'function') {
      let candidates = this.playgroundData.getAvailablePlayTargets(entry.lastItemUid);
      if (!candidates.length) {
        candidates = this.playgroundData.getAvailablePlayTargets(null);
      }
      if (candidates.length > 0) {
        const pickedRt = candidates[Math.floor(Math.random() * candidates.length)];
        const claimed = this.playgroundData.claimItemSlot(pickedRt.uid, entry.actorId);
        if (claimed) {
          entry.claimed = claimed;
          const inter = (claimed.itemDef && claimed.itemDef.interaction) || {};
          const approachPt = (inter.type === 'slide' && claimed.meta && claimed.meta.climbStart)
            ? claimed.meta.climbStart
            : { x: claimed.x, z: claimed.z };
          entry.moveTarget.set(approachPt.x, 0, approachPt.z);
          entry.aiState = 'MOVE_TO_ITEM';
          entry.stateTimer = 9.0; // 최대 이동 타임아웃
          this._showBubble(entry, (claimed.itemDef && claimed.itemDef.icon) || '🎵', 1.8);
          return;
        }
      }
    }

    // 기구가 없거나 산책 선택 시 자유 산책
    this._pickWanderPoint(entry);
    entry.aiState = 'WANDER';
    entry.stateTimer = 7.0;
  }

  _resolveWalkCollisions(entry, ignoreUid = null) {
    const r = 0.48;
    let px = entry.pos.x;
    let pz = entry.pos.z;

    const cols = (this.playgroundData && this.playgroundData.colliders) || [];
    for (const c of cols) {
      if (ignoreUid && c.uid === ignoreUid) continue;
      const minX = c.minX - r;
      const maxX = c.maxX + r;
      const minZ = c.minZ - r;
      const maxZ = c.maxZ + r;
      if (px > minX && px < maxX && pz > minZ && pz < maxZ) {
        const dL = px - minX;
        const dR = maxX - px;
        const dF = pz - minZ;
        const dB = maxZ - pz;
        const m = Math.min(dL, dR, dF, dB);
        if (m === dL) px = minX;
        else if (m === dR) px = maxX;
        else if (m === dF) pz = minZ;
        else pz = maxZ;
      }
    }

    // 다른 포켓몬끼리 겹치지 않도록 부드러운 분리
    this.entries.forEach((other) => {
      if (other === entry || other.aiState === 'PLAYING') return;
      const dx = px - other.pos.x;
      const dz = pz - other.pos.z;
      const dist = Math.hypot(dx, dz);
      const minSep = 1.15;
      if (dist < minSep && dist > 0.001) {
        const push = (minSep - dist) * 0.5;
        px += (dx / dist) * push;
        pz += (dz / dist) * push;
      }
    });

    const lim = Math.max(2.5, this.bounds - 0.85);
    entry.pos.x = Math.max(-lim, Math.min(lim, px));
    entry.pos.z = Math.max(-lim, Math.min(lim, pz));
  }

  _finishPlayingToWander(entry, exitX, exitZ) {
    const claimed = entry.claimed;
    let sx = exitX != null ? exitX : entry.pos.x;
    let sz = exitZ != null ? exitZ : entry.pos.z;

    if (exitX == null && claimed && claimed.meta) {
      const safeR = Math.max(claimed.meta.fw, claimed.meta.fd) * 0.5 + 0.72;
      const ang = Math.random() * Math.PI * 2;
      sx = claimed.meta.wx + Math.cos(ang) * safeR;
      sz = claimed.meta.wz + Math.sin(ang) * safeR;
    }

    this._releaseEntrySlot(entry);
    const lim = Math.max(2.5, this.bounds - 0.9);
    entry.pos.set(
      Math.max(-lim, Math.min(lim, sx)),
      0,
      Math.max(-lim, Math.min(lim, sz))
    );
    entry.velY = 0;
    entry.grounded = true;
    entry.root.rotation.x = 0;
    entry.scaleGroup.rotation.z = 0;

    this._pickWanderPoint(entry);
    entry.aiState = 'WANDER';
    entry.stateTimer = 6.5;
  }

  _updatePlayingMotion(entry, step, t, camera) {
    const cl = entry.claimed;
    if (!cl || !this.playgroundData) {
      this._finishPlayingToWander(entry);
      return;
    }
    const rt = this.playgroundData.getItemRuntime(cl.uid);
    if (!rt || !rt.built || !rt.built.group.visible) {
      this._finishPlayingToWander(entry);
      return;
    }

    entry.playElapsed += step;
    const inter = (cl.itemDef && cl.itemDef.interaction) || {};
    const type = inter.type || 'sit';
    const pt = entry.playElapsed;

    let careMood = { mode: 'happy', progress: 0.7 };
    let shadowY = 0.03;
    let showShadow = true;

    if (type === 'bounce') {
      const surfaceY = inter.surfaceY || 0.44;
      const jumpH = (inter.jumpHeight || 1.35) * 0.92;
      const phase = pt * 4.9 + (entry.pokemonId % 5) * 0.5;
      const s = Math.sin(phase);
      const yOff = Math.abs(s) * jumpH;
      entry.pos.set(cl.x, surfaceY + yOff, cl.z);
      entry.yaw = cl.faceAngle + Math.sin(pt * 1.6) * 0.4;
      shadowY = surfaceY + 0.03;
      if (Math.abs(s) < 0.14 && pt - entry.lastBurstAt > 0.75) {
        entry.lastBurstAt = pt;
        this.spawnBurst(cl.x, surfaceY + 0.1, cl.z, 0x38BDF8, 5);
      }
      if (pt >= entry.playDuration) {
        this._finishPlayingToWander(entry);
        return;
      }
    } else if (type === 'slide' && cl.meta && cl.meta.climbStart && cl.meta.topPos && cl.meta.slideEnd && cl.meta.exitPos) {
      const pClimb = cl.meta.climbStart;
      const pTop = cl.meta.topPos;
      const pEnd = cl.meta.slideEnd;
      const pExit = cl.meta.exitPos;
      const faceFwd = cl.meta.rotRad;
      entry.yaw = faceFwd;

      if (pt < 1.35) {
        const u = pt / 1.35;
        entry.pos.set(
          pClimb.x + (pTop.x - pClimb.x) * u,
          pClimb.y + (pTop.y - pClimb.y) * u,
          pClimb.z + (pTop.z - pClimb.z) * u
        );
        entry.root.rotation.x = 0;
        careMood = null;
      } else if (pt < 1.72) {
        entry.pos.set(pTop.x, pTop.y, pTop.z);
        entry.root.rotation.x = 0;
        if (pt - entry.lastBurstAt > 1.5) {
          entry.lastBurstAt = pt;
          this._showBubble(entry, '😆', 1.5);
        }
      } else if (pt < 2.95) {
        const u = (pt - 1.72) / 1.23;
        const ease = u * u * (3 - 2 * u);
        entry.pos.set(
          pTop.x + (pEnd.x - pTop.x) * ease,
          pTop.y + (pEnd.y - pTop.y) * ease,
          pTop.z + (pEnd.z - pTop.z) * ease
        );
        entry.root.rotation.x = -0.32;
      } else if (pt < 3.45) {
        const u = (pt - 2.95) / 0.5;
        entry.pos.set(
          pEnd.x + (pExit.x - pEnd.x) * u,
          pEnd.y * (1 - u) + Math.sin(u * Math.PI) * 0.28,
          pEnd.z + (pExit.z - pEnd.z) * u
        );
        entry.root.rotation.x = 0;
      } else {
        this.spawnBurst(pExit.x, 0.45, pExit.z, 0xFACC15, 10);
        this._showBubble(entry, '🎵', 1.6);
        this._finishPlayingToWander(entry, pExit.x, pExit.z);
        return;
      }
    } else if (type === 'swing') {
      const seatIdx = typeof cl.seatIndex === 'number' ? cl.seatIndex : 0;
      const pivots = cl.animParts && cl.animParts.seatPivots;
      const pivot = pivots && pivots[seatIdx];
      const drop = inter.seatDrop || 1.56;
      if (pivot) {
        pivot.updateMatrixWorld(true);
        _tmpVec3.set(0, -drop + 0.05, 0);
        pivot.localToWorld(_tmpVec3);
        entry.pos.copy(_tmpVec3);
        const angle = (cl.animParts.seatAngles && cl.animParts.seatAngles[seatIdx]) || 0;
        entry.yaw = cl.faceAngle;
        entry.root.rotation.x = angle * 0.48;
      } else {
        entry.pos.set(cl.x, cl.y, cl.z);
        entry.yaw = cl.faceAngle;
      }
      if (pt >= entry.playDuration) {
        this._finishPlayingToWander(entry);
        return;
      }
    } else if (type === 'swim') {
      const baseY = inter.surfaceY || 0.24;
      const bob = Math.sin(pt * 4.5 + entry.pokemonId) * 0.13;
      entry.pos.set(cl.x, baseY + bob, cl.z);
      entry.yaw = cl.faceAngle + Math.sin(pt * 2.1) * 0.55;
      showShadow = false;
      if (pt - entry.lastBurstAt > 1.55) {
        entry.lastBurstAt = pt;
        const cols = [0xEC4899, 0xFACC15, 0x38BDF8, 0x4ADE80];
        this.spawnBurst(cl.x, baseY + 0.32, cl.z, cols[Math.floor(t * 3 + entry.pokemonId) % cols.length], 5);
      }
      if (pt >= entry.playDuration) {
        this._finishPlayingToWander(entry);
        return;
      }
    } else if (type === 'sit') {
      entry.pos.set(cl.x, cl.y - 0.04, cl.z);
      entry.yaw = cl.faceAngle;
      careMood = { mode: 'petting', progress: 0.45 };
      if (pt >= entry.playDuration) {
        this._finishPlayingToWander(entry);
        return;
      }
    } else {
      // lounge (폼매트)
      const baseY = inter.surfaceY || 0.06;
      entry.pos.set(cl.x, baseY, cl.z);
      entry.yaw = cl.faceAngle + Math.sin(pt * 1.4) * 0.3;
      entry.scaleGroup.rotation.z = Math.sin(pt * 3.0) * 0.08;
      careMood = { mode: 'petting', progress: 0.55 };
      if (pt >= entry.playDuration) {
        this._finishPlayingToWander(entry);
        return;
      }
    }

    entry.root.position.copy(entry.pos);
    this._applyVisualPose(entry, step, t, false, careMood, camera);

    entry.shadow.visible = showShadow;
    if (showShadow) {
      entry.shadow.position.set(entry.pos.x, shadowY, entry.pos.z);
      const lift = Math.max(0, entry.pos.y - shadowY);
      entry.shadow.scale.setScalar(Math.max(0.4, entry.baseScale * (1 - lift * 0.24)));
    }
  }

  _applyVisualPose(entry, step, t, isMoving, careMood, camera) {
    let spin = 0;
    if (entry.reactTimer > 0) {
      entry.reactTimer = Math.max(0, entry.reactTimer - step);
      spin = (1 - entry.reactTimer / entry.reactDuration) * Math.PI * 2;
    }

    if (entry.is3D && entry.model3D) {
      entry.scaleGroup.scale.setScalar(entry.baseScale);
      animatePokemon3D(entry.model3D, step, t + entry.pokemonId * 0.3, isMoving, careMood);
      entry.scaleGroup.rotation.y = entry.yaw + spin;
    } else {
      const breathe = Math.sin(t * 3.1 + entry.pokemonId) * 0.03;
      const sx = entry.baseScale * (1 - breathe * 0.5);
      const sy = entry.baseScale * (1 + breathe);
      entry.scaleGroup.scale.set(sx, sy, entry.baseScale);
      if (camera) {
        const camYaw = Math.atan2(camera.position.x - entry.pos.x, camera.position.z - entry.pos.z);
        entry.scaleGroup.rotation.y = camYaw + spin;
      }
    }

    if (entry.bubbleTimer > 0) {
      entry.bubbleTimer = Math.max(0, entry.bubbleTimer - step);
      if (entry.bubbleTimer === 0) this._clearBubble(entry);
    }
    if (entry.bubbleSprite.visible) {
      const vh = this._getEntryVisualHeight(entry);
      entry.bubbleSprite.position.y = vh + 0.42 + Math.sin(t * 4.5 + entry.pokemonId) * 0.06;
    }
  }

  update(dt, t, camera) {
    const step = Math.min(0.05, Math.max(0, dt || 0));

    this.entries.forEach((entry) => {
      if (entry.aiState === 'PLAYING') {
        this._updatePlayingMotion(entry, step, t, camera);
        return;
      }

      let isMoving = false;
      let moveDx = 0;
      let moveDz = 0;

      if (entry.aiState === 'IDLE') {
        entry.stateTimer -= step;
        if (entry.stateTimer <= 0) {
          this._chooseNextActivity(entry);
        }
      } else if (entry.aiState === 'MOVE_TO_ITEM') {
        entry.stateTimer -= step;
        const cl = entry.claimed;
        if (!cl || !this.playgroundData || !this.playgroundData.getItemRuntime(cl.uid) || entry.stateTimer <= 0) {
          this._releaseEntrySlot(entry);
          entry.aiState = 'IDLE';
          entry.stateTimer = 1.0 + Math.random();
        } else {
          const dx = entry.moveTarget.x - entry.pos.x;
          const dz = entry.moveTarget.z - entry.pos.z;
          const dist = Math.hypot(dx, dz);
          if (dist <= 0.65) {
            // 기구 도착 → 탑승/놀이 시작!
            const inter = (cl.itemDef && cl.itemDef.interaction) || {};
            entry.aiState = 'PLAYING';
            entry.playElapsed = 0;
            entry.lastBurstAt = 0;
            entry.playDuration = (inter.duration || 6.0) + Math.random() * 2.2;
            this._showBubble(entry, '✨', 1.6);
            this._updatePlayingMotion(entry, step, t, camera);
            return;
          }
          isMoving = true;
          const spd = 2.65;
          const mv = Math.min(dist, spd * step);
          moveDx = (dx / dist) * mv;
          moveDz = (dz / dist) * mv;
          entry.pos.x += moveDx;
          entry.pos.z += moveDz;
          entry.walkPhase += step * 9.5;
          this._resolveWalkCollisions(entry, cl.uid);
        }
      } else if (entry.aiState === 'WANDER') {
        entry.stateTimer -= step;
        const dx = entry.moveTarget.x - entry.pos.x;
        const dz = entry.moveTarget.z - entry.pos.z;
        const dist = Math.hypot(dx, dz);
        if (dist <= 0.4 || entry.stateTimer <= 0) {
          entry.aiState = 'IDLE';
          entry.stateTimer = 1.4 + Math.random() * 2.1;
        } else {
          isMoving = true;
          const spd = 2.05;
          const mv = Math.min(dist, spd * step);
          moveDx = (dx / dist) * mv;
          moveDz = (dz / dist) * mv;
          entry.pos.x += moveDx;
          entry.pos.z += moveDz;
          entry.walkPhase += step * 8.2;
          this._resolveWalkCollisions(entry, null);
        }
      }

      // 중력 & 착지
      entry.velY -= 22.0 * step;
      entry.pos.y += entry.velY * step;
      if (entry.pos.y <= 0) {
        entry.pos.y = 0;
        entry.velY = 0;
        entry.grounded = true;
      }

      if (isMoving && Math.hypot(moveDx, moveDz) > 0.001) {
        entry.yaw = lerpAngle(entry.yaw, Math.atan2(moveDx, moveDz), step * 9.5);
      } else if (!isMoving && this.playerPivot) {
        const pdx = this.playerPivot.position.x - entry.pos.x;
        const pdz = this.playerPivot.position.z - entry.pos.z;
        if (Math.hypot(pdx, pdz) < 4.2) {
          entry.yaw = lerpAngle(entry.yaw, Math.atan2(pdx, pdz), step * 4.5);
        }
      }

      const walkHop = (!entry.is3D && isMoving && entry.grounded)
        ? Math.abs(Math.sin(entry.walkPhase)) * 0.2
        : 0;
      entry.root.position.set(entry.pos.x, entry.pos.y + walkHop, entry.pos.z);

      this._applyVisualPose(entry, step, t, isMoving, null, camera);

      entry.shadow.visible = true;
      entry.shadow.position.set(entry.pos.x, 0.03, entry.pos.z);
      entry.shadow.scale.setScalar(Math.max(0.42, entry.baseScale * (1 - (entry.pos.y + walkHop) * 0.22)));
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
