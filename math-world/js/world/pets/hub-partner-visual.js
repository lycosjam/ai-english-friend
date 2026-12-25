/* =========================================================
   js/world/pets/hub-partner-visual.js · 허브 파트너 3D/2.5D 비주얼·말풍선 모듈
   - 파트너 3D 모델 & 2.5D 스탠디 하이브리드 전환 · 텍스처 캐시
   - 라이브 돌봄 구형 히트박스 · 말풍선 캔버스 텍스처 · 자세/회전/그림자 갱신
   ========================================================= */
import * as THREE from '../../../vendor/three.module.js';
import { disposeObject3D } from '../three-utils.js?v=20261207l';
import { hasPokemon3D, buildPokemon3D, animatePokemon3D, disposePokemon3D } from '../pokemon-3d-catalog.js?v=20261225l';
import { buildPetAccessory3D, disposePetAccessory3D, getAccessoryHeadOffset } from './pet-accessories-3d.js?v=20261225j';

const WorldApp = (window.WorldApp = window.WorldApp || {});

export function createBubbleTexture(emoji) {
  const cvs = document.createElement('canvas');
  cvs.width = 128;
  cvs.height = 128;
  const ctx = cvs.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);

  ctx.beginPath();
  ctx.roundRect(14, 10, 100, 88, 30);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#F59E0B';
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(52, 96);
  ctx.lineTo(64, 118);
  ctx.lineTo(76, 96);
  ctx.closePath();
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

export function lerpAngle(cur, target, alpha) {
  let diff = target - cur;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return cur + diff * Math.min(1, alpha);
}

export class HubPartnerVisual {
  constructor(initialPos, initialScale = 0.82) {
    this._texLoader = new THREE.TextureLoader();
    this._texLoader.setCrossOrigin('anonymous');
    this._texCache = new Map();
    this._bubbleTexCache = new Map();

    this.partnerId = 25;
    this.loadedPartnerId = 0;
    this.partnerIs3D = false;
    this.partnerModel3D = null;
    this.partnerRaycastMeshes = [];
    this.partnerYaw = 0;
    this._currentBubbleKey = '';
    this._evoState = null;
    this._equippedAccId = null;
    this._accessoryMesh = null;

    this._buildStandee(initialPos, initialScale);
  }

  _buildStandee(initialPos, initialScale) {
    this.petRoot = new THREE.Group();
    this.petRoot.name = 'HubPartnerPetRoot';
    this.petRoot.position.copy(initialPos);

    this.petScaleGroup = new THREE.Group();
    this.petScaleGroup.scale.setScalar(initialScale);

    this.accessoryAnchor = new THREE.Group();
    this.accessoryAnchor.name = 'PetAccessoryAnchor';
    this.petScaleGroup.add(this.accessoryAnchor);

    this.petMat = new THREE.MeshBasicMaterial({
      color: 0xFFFFFF,
      transparent: true,
      alphaTest: 0.08,
      side: THREE.DoubleSide
    });
    this.petMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 1.55), this.petMat);
    this.petMesh.position.y = 0.78;
    this.petMesh.userData.hubPetType = 'partner';
    this.petScaleGroup.add(this.petMesh);
    this.petRoot.add(this.petScaleGroup);

    // 3D 라이브 클로즈업 돌봄 전용 넉넉한 투명 구형 터치 히트박스
    this.careHitMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1.0, 14, 12),
      new THREE.MeshBasicMaterial({
        color: 0xFFFFFF,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        depthTest: false
      })
    );
    this.careHitMesh.name = 'HubPartnerCareHitbox';
    this.careHitMesh.position.set(0, 0.7, 0);
    this.careHitMesh.scale.setScalar(0.85);
    this.careHitMesh.userData = { hubPetType: 'carePartner' };
    this.careHitMesh.visible = false;
    this.petRoot.add(this.careHitMesh);

    this.petShadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.56, 20),
      new THREE.MeshBasicMaterial({ color: 0x0F172A, transparent: true, opacity: 0.24 })
    );
    this.petShadow.rotation.x = -Math.PI / 2;
    this.petShadow.position.set(initialPos.x, 0.03, initialPos.z);

    this.bubbleMat = new THREE.SpriteMaterial({ transparent: true, depthTest: false });
    this.bubbleSprite = new THREE.Sprite(this.bubbleMat);
    this.bubbleSprite.scale.set(0.68, 0.68, 1);
    this.bubbleSprite.position.set(0, 1.85, 0);
    this.bubbleSprite.renderOrder = 12;
    this.bubbleSprite.visible = false;
    this.petRoot.add(this.bubbleSprite);

    this._bathFoamProgress = 0;
    this._bathFoamDisplay = 0;
    this._showerActive = false;
    this._buildBathFxGroups();
  }

  _buildBathFxGroups() {
    this.foamGroup = new THREE.Group();
    this.foamGroup.name = 'HubPartnerFoamGroup';
    this.foamGroup.visible = false;
    this._foamGeo = new THREE.SphereGeometry(1, 12, 10);
    this._foamMats = [
      new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.90, depthWrite: false }),
      new THREE.MeshBasicMaterial({ color: 0xE0F2FE, transparent: true, opacity: 0.84, depthWrite: false }),
      new THREE.MeshBasicMaterial({ color: 0xBAE6FD, transparent: true, opacity: 0.78, depthWrite: false })
    ];
    this._foamItems = [];
    const totalBubbles = 18;
    for (let i = 0; i < totalBubbles; i++) {
      const mesh = new THREE.Mesh(this._foamGeo, this._foamMats[i % this._foamMats.length]);
      const angle = (i / totalBubbles) * Math.PI * 2 + (i % 3) * 0.42;
      const heightFrac = 0.16 + ((i * 37) % 100) / 100 * 0.74;
      const radiusFrac = 0.30 + ((i * 23) % 100) / 100 * 0.19;
      const baseSize = 0.085 + ((i * 19) % 100) / 100 * 0.105;
      const threshold = (i / totalBubbles) * 0.88;
      mesh.renderOrder = 10;
      this.foamGroup.add(mesh);
      this._foamItems.push({
        mesh,
        angle,
        heightFrac,
        radiusFrac,
        baseSize,
        threshold,
        phase: i * 1.13
      });
    }
    this.petRoot.add(this.foamGroup);

    this.showerGroup = new THREE.Group();
    this.showerGroup.name = 'HubPartnerShowerGroup';
    this.showerGroup.visible = false;
    this._showerGeo = new THREE.CylinderGeometry(0.016, 0.008, 0.24, 6);
    this._showerMat = new THREE.MeshBasicMaterial({
      color: 0x38BDF8,
      transparent: true,
      opacity: 0.76,
      depthWrite: false
    });
    this._showerItems = [];
    const totalDrops = 16;
    for (let i = 0; i < totalDrops; i++) {
      const mesh = new THREE.Mesh(this._showerGeo, this._showerMat);
      const ang = (i / totalDrops) * Math.PI * 2 + (i % 2) * 0.3;
      const rad = 0.08 + ((i * 29) % 100) / 100 * 0.38;
      mesh.renderOrder = 11;
      this.showerGroup.add(mesh);
      this._showerItems.push({
        mesh,
        ang,
        rad,
        offset: (i / totalDrops),
        speed: 1.85 + ((i * 17) % 100) / 100 * 0.85
      });
    }
    this.petRoot.add(this.showerGroup);
  }

  setBathFoam(progress) {
    this._bathFoamProgress = Math.max(0, Math.min(1, Number(progress) || 0));
    if (this._bathFoamProgress > 0.01 && this.foamGroup) this.foamGroup.visible = true;
  }

  setShowerActive(flag) {
    this._showerActive = !!flag;
    if (this.showerGroup) this.showerGroup.visible = this._showerActive;
  }

  attachTo(parentGroup) {
    parentGroup.add(this.petRoot, this.petShadow);
  }

  _getBubbleTexture(emoji) {
    if (!this._bubbleTexCache.has(emoji)) {
      this._bubbleTexCache.set(emoji, createBubbleTexture(emoji));
    }
    return this._bubbleTexCache.get(emoji);
  }

  loadTextureFor(pokeId, onLoaded) {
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

    const tryIndex = (idx) => {
      if (idx >= urls.length) return;
      this._texLoader.load(
        urls[idx],
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          this._texCache.set(id, tex);
          if (typeof onLoaded === 'function') onLoaded(tex, id);
        },
        undefined,
        () => { tryIndex(idx + 1); }
      );
    };
    tryIndex(0);
  }

  disposePartner3D() {
    if (this.partnerModel3D) {
      if (this.partnerModel3D.group && this.partnerModel3D.group.parent) {
        this.partnerModel3D.group.parent.remove(this.partnerModel3D.group);
      }
      disposePokemon3D(this.partnerModel3D.group);
      this.partnerModel3D = null;
    }
    this.partnerRaycastMeshes = [];
    this.partnerIs3D = false;
  }

  getVisualHeight(scale) {
    const baseH = (this.partnerIs3D && this.partnerModel3D && Number(this.partnerModel3D.baseHeight))
      ? Number(this.partnerModel3D.baseHeight)
      : 1.35;
    return Math.max(0.85, baseH * (scale || 0.85));
  }

  syncCareHitbox(scale, partnerId) {
    if (!this.careHitMesh) return;
    const visualH = this.getVisualHeight(scale);
    this.careHitMesh.scale.setScalar(Math.max(0.76, visualH * 0.58));
    this.careHitMesh.position.set(0, visualH * 0.48, 0);
    this.careHitMesh.userData.pokemonId = partnerId || this.partnerId;
  }

  _repositionAccessory() {
    if (!this.accessoryAnchor) return;
    const baseH = (this.partnerIs3D && this.partnerModel3D && Number(this.partnerModel3D.baseHeight))
      ? Number(this.partnerModel3D.baseHeight)
      : 1.35;
    const off = getAccessoryHeadOffset(this.partnerId, baseH, this._equippedAccId);
    this.accessoryAnchor.position.set(off.x, off.y, off.z);
    this.accessoryAnchor.scale.setScalar(off.scale);
  }

  setAccessory(accId) {
    const nextId = accId ? String(accId).trim() : null;
    if (this._equippedAccId !== nextId) {
      if (this._accessoryMesh) {
        disposePetAccessory3D(this._accessoryMesh);
        this._accessoryMesh = null;
      }
      this._equippedAccId = nextId;
      if (nextId) {
        const built = buildPetAccessory3D(nextId);
        if (built) {
          this._accessoryMesh = built;
          this.accessoryAnchor.add(built);
        }
      }
    }
    this._repositionAccessory();
  }

  applyPartnerVisual(pokeId, scale) {
    const targetId = Math.max(1, Math.floor(Number(pokeId) || 25));
    this.partnerId = targetId;
    this.loadedPartnerId = targetId;
    this.disposePartner3D();

    if (hasPokemon3D(targetId)) {
      const built = buildPokemon3D(targetId);
      if (built && built.group) {
        this.petMesh.visible = false;
        const hitMeshes = [];
        built.group.traverse((obj) => {
          if (obj.isMesh) {
            obj.userData.hubPetType = 'partner';
            obj.userData.pokemonId = targetId;
            if (!obj.userData._isOutline) hitMeshes.push(obj);
          }
        });
        this.petScaleGroup.add(built.group);
        this.partnerModel3D = built;
        this.partnerRaycastMeshes = hitMeshes;
        this.partnerIs3D = true;
        this.syncCareHitbox(scale, targetId);
        this._repositionAccessory();
        return;
      }
    }

    this.petMesh.visible = true;
    this.petMesh.userData.hubPetType = 'partner';
    this.petMesh.userData.pokemonId = targetId;
    this.loadTextureFor(targetId, (tex, id) => {
      if (this.partnerId === id) {
        this.petMat.map = tex;
        this.petMat.needsUpdate = true;
      }
    });
    this.syncCareHitbox(scale, targetId);
    this._repositionAccessory();
  }

  ensurePartnerLoaded(partnerId, scale) {
    this.partnerId = partnerId;
    const needsLoad = this.loadedPartnerId !== partnerId || (!this.partnerIs3D && !this.petMat.map);
    if (needsLoad) {
      this.applyPartnerVisual(partnerId, scale);
    }
  }

  setBubble(key) {
    if (key === this._currentBubbleKey) return;
    this._currentBubbleKey = key;
    if (!key) {
      this.bubbleSprite.visible = false;
      return;
    }
    this.bubbleMat.map = this._getBubbleTexture(key);
    this.bubbleMat.needsUpdate = true;
    this.bubbleSprite.visible = true;
  }

  setVisible(flag) {
    const show = !!flag;
    this.petRoot.visible = show;
    this.petShadow.visible = show;
  }

  getPartnerRaycastTargets() {
    if (!this.petRoot.visible) return [];
    if (this.partnerIs3D && this.partnerRaycastMeshes.length) {
      return this.partnerRaycastMeshes.slice();
    }
    return this.petMesh ? [this.petMesh] : [];
  }

  getCareRaycastTargets() {
    if (!this.petRoot.visible) return [];
    const list = this.careHitMesh ? [this.careHitMesh] : [];
    return list.concat(this.getPartnerRaycastTargets());
  }

  isEvoActive() { return !!this._evoState; }
  isEvoPreSwap() { return !!(this._evoState && !this._evoState.swapped); }

  startEvolution(prevId, nextId, petPos, parentGroup, onDone) {
    if (this._evoState) return;
    const targetNextId = Math.max(1, Math.floor(Number(nextId) || this.partnerId));
    this.loadTextureFor(targetNextId, null);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xFEF08A, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.98, 6.8, 22, 1, true), beamMat);
    beam.position.set(petPos.x, 3.4, petPos.z);
    parentGroup.add(beam);

    this._evoState = {
      prevId, nextId: targetNextId, elapsed: 0, swapAt: 0.7, duration: 1.35, swapped: false,
      beam, beamMat, parentGroup, onDone: typeof onDone === 'function' ? onDone : () => {}
    };
  }

  updateEvolution(step, petPos, targetScale, spawnBurst, onSwap, onFinish) {
    const es = this._evoState;
    if (!es) return;
    es.elapsed += step;
    es.beam.position.set(petPos.x, 3.4, petPos.z);
    es.beam.rotation.y = es.elapsed * 4.5;

    if (!es.swapped) {
      const pre = Math.min(1, es.elapsed / es.swapAt);
      es.beamMat.opacity = 0.15 + pre * 0.72;
      es.beam.scale.set(0.8 + pre * 0.65, 1, 0.8 + pre * 0.65);
      this.petScaleGroup.rotation.y += step * (6 + pre * 26);
      this.petRoot.position.y = Math.abs(Math.sin(es.elapsed * (12 + pre * 14))) * (0.28 + pre * 0.35);

      if (es.elapsed >= es.swapAt) {
        es.swapped = true;
        this.applyPartnerVisual(es.nextId, targetScale * 1.35);
        if (typeof onSwap === 'function') onSwap(es.nextId);
        spawnBurst(petPos.x, petPos.y + 1.2, petPos.z, 0xFACC15, 28);
        spawnBurst(petPos.x, petPos.y + 1.35, petPos.z, 0xFFFFFF, 18);
        spawnBurst(petPos.x, petPos.y + 1.0, petPos.z, 0x38BDF8, 16);
        if (typeof window.confetti === 'function') {
          try { window.confetti({ particleCount: 70, spread: 80, origin: { y: 0.55 } }); } catch (_) {}
        }
      }
    } else {
      const post = Math.min(1, (es.elapsed - es.swapAt) / Math.max(0.1, es.duration - es.swapAt));
      es.beamMat.opacity = Math.max(0, (1 - post) * 0.85);
      es.beam.scale.set(1.45 - post * 0.3, 1, 1.45 - post * 0.3);
      if (es.elapsed >= es.duration) {
        const doneCb = es.onDone;
        if (es.beam.parent) es.beam.parent.remove(es.beam);
        disposeObject3D(es.beam);
        this._evoState = null;
        if (typeof onFinish === 'function') onFinish();
        doneCb();
      }
    }
  }

  updateFrame(opts) {
    const {
      step, t, camera, petPos, petBaseY, currentScale, petGrounded, petWalkPhase,
      isMoving, moveDx, moveDz, careMode, careCameraPos, careMood,
      careWiggleTimer, careRubActive, spin, shakeTimer, playerPivot
    } = opts;
    const evoActive = this.isEvoActive();
    const evoPreSwap = this.isEvoPreSwap();

    let walkHop = 0;
    if (this.partnerIs3D && this.partnerModel3D) {
      this.petScaleGroup.scale.setScalar(currentScale);
      this.petRoot.position.set(petPos.x, petPos.y, petPos.z);
      animatePokemon3D(this.partnerModel3D, step, t, isMoving, careMood);
    } else {
      let sx = currentScale, sy = currentScale;
      if (careMood && careMood.mode === 'shakeOff') {
        const env = Math.max(0.2, Number(careMood.progress) || 0.5);
        const w = Math.cos(t * 38.0) * 0.08 * env;
        sx = currentScale * (1 - w * 0.5); sy = currentScale * (1 + w);
        walkHop = Math.abs(Math.sin(t * 28.0)) * 0.08 * env;
      } else if (careMood && careMood.mode === 'rinsing') {
        const sh = Math.sin(t * 38.0) * 0.04;
        sx = currentScale * (1.07 - sh); sy = currentScale * (0.90 + sh);
      } else if (careMood && careMood.mode === 'bathing') {
        const sh = Math.sin(t * 24.0) * 0.065;
        sx = currentScale * (1.03 - sh * 0.5); sy = currentScale * (0.98 + sh);
        walkHop = Math.abs(Math.sin(t * 14.0)) * 0.05;
      } else if (careMood && careMood.mode === 'soapy') {
        const bob = Math.sin(t * 4.5) * 0.04;
        sx = currentScale * (1.02 - bob * 0.4); sy = currentScale * (1 + bob);
      } else if (careMood && careMood.mode === 'eating') {
        const ch = Math.sin(t * 18.0) * 0.08;
        sx = currentScale * (1 - ch * 0.5); sy = currentScale * (1 + ch);
        walkHop = Math.abs(Math.sin(t * 9.0)) * 0.12;
      } else if (careMood && careMood.mode === 'petting') {
        const sq = Math.sin(t * 5.2) * 0.045;
        sx = currentScale * (1.04 - sq * 0.45); sy = currentScale * (0.95 + sq);
      } else if (careMood && careMood.mode === 'happy') {
        const jy = Math.abs(Math.sin(t * 13.0)) * 0.07;
        sx = currentScale * (1 - jy * 0.45); sy = currentScale * (1 + jy);
        walkHop = jy * 1.4;
      } else {
        const br = Math.sin(t * 3.1) * 0.03;
        sx = currentScale * (1 - br * 0.5); sy = currentScale * (1 + br);
        walkHop = (isMoving && petGrounded) ? Math.abs(Math.sin(petWalkPhase)) * 0.22 : 0;
      }
      this.petScaleGroup.scale.set(sx, sy, currentScale);
      this.petRoot.position.set(petPos.x, petPos.y + walkHop, petPos.z);
    }

    let shakeYaw = 0;
    if (shakeTimer > 0 && !evoActive) {
      const env = Math.min(1, shakeTimer / 0.35);
      this.petScaleGroup.rotation.z = Math.sin(t * 52.0) * 0.24 * env;
      shakeYaw = Math.cos(t * 44.0) * 0.26 * env;
    } else if (careWiggleTimer > 0 && !evoActive) {
      this.petScaleGroup.rotation.z = Math.sin(t * 18.0) * 0.18 * Math.min(1, careWiggleTimer / 0.25);
    } else if (careMode && careRubActive && !this.partnerIs3D) {
      const isBath = careMood && careMood.mode === 'bathing';
      this.petScaleGroup.rotation.z = isBath ? Math.sin(t * 24.0) * 0.14 : Math.sin(t * 4.8) * 0.09;
    } else {
      this.petScaleGroup.rotation.z += (0 - this.petScaleGroup.rotation.z) * Math.min(1, step * 12.0);
    }

    if (!evoPreSwap) {
      if (this.partnerIs3D) {
        if (careMode) {
          const cdx = (camera ? camera.position.x : careCameraPos.x) - petPos.x;
          const cdz = (camera ? camera.position.z : careCameraPos.z) - petPos.z;
          if (Math.hypot(cdx, cdz) > 0.05) this.partnerYaw = lerpAngle(this.partnerYaw, Math.atan2(cdx, cdz), step * 11.0);
        } else if (isMoving && Math.hypot(moveDx, moveDz) > 0.001) {
          this.partnerYaw = lerpAngle(this.partnerYaw, Math.atan2(moveDx, moveDz), step * 10.0);
        } else if (!isMoving && playerPivot) {
          const pdx = playerPivot.position.x - petPos.x, pdz = playerPivot.position.z - petPos.z;
          if (Math.hypot(pdx, pdz) <= 4.5) this.partnerYaw = lerpAngle(this.partnerYaw, Math.atan2(pdx, pdz), step * 6.0);
        }
        this.petScaleGroup.rotation.y = this.partnerYaw + spin + shakeYaw;
      } else if (camera) {
        this.petScaleGroup.rotation.y = Math.atan2(camera.position.x - petPos.x, camera.position.z - petPos.z) + spin;
      }
    }

    // 3D 비누거품 구슬 업데이트
    this._bathFoamDisplay += (this._bathFoamProgress - this._bathFoamDisplay) * Math.min(1, step * 8.5);
    if (this.foamGroup) {
      if (this._bathFoamDisplay > 0.015 || this._bathFoamProgress > 0.015) {
        this.foamGroup.visible = true;
        const vH = this.getVisualHeight(currentScale);
        const radScale = Math.max(0.75, vH * 0.92);
        const bobScale = (careMood && careMood.mode === 'bathing') ? 1.0 : 0.55;
        for (let i = 0; i < this._foamItems.length; i++) {
          const item = this._foamItems[i];
          const localP = Math.max(0, Math.min(1, (this._bathFoamDisplay - item.threshold) / 0.16));
          if (localP <= 0.01) {
            item.mesh.visible = false;
            continue;
          }
          item.mesh.visible = true;
          const pulse = 1 + Math.sin(t * 4.5 + item.phase) * 0.10;
          const s = item.baseSize * Math.max(0.75, currentScale * 1.1) * localP * pulse;
          item.mesh.scale.setScalar(s);
          const r = item.radiusFrac * radScale;
          const wobX = Math.sin(t * 2.2 + item.phase) * 0.04 * bobScale;
          const wobY = Math.cos(t * 2.8 + item.phase) * 0.05 * bobScale;
          item.mesh.position.set(
            Math.cos(item.angle) * r + wobX,
            vH * item.heightFrac + wobY,
            Math.sin(item.angle) * r
          );
        }
      } else {
        this.foamGroup.visible = false;
      }
    }

    // 3D 샤워 물줄기 업데이트
    if (this.showerGroup && this._showerActive) {
      const vH = this.getVisualHeight(currentScale);
      const topY = vH * 1.55;
      const spread = Math.max(0.85, vH * 0.95);
      for (let i = 0; i < this._showerItems.length; i++) {
        const drop = this._showerItems[i];
        const fall = (t * drop.speed + drop.offset) % 1;
        drop.mesh.position.set(
          Math.cos(drop.ang) * drop.rad * spread,
          topY * (1 - fall),
          Math.sin(drop.ang) * drop.rad * spread
        );
      }
    }

    this.petShadow.position.set(petPos.x, petBaseY + 0.03, petPos.z);
    const totalLift = Math.max(0, (petPos.y - petBaseY) + walkHop);
    this.petShadow.scale.setScalar(Math.max(0.45, currentScale * (1 - totalLift * 0.22)));

    if (this.bubbleSprite.visible) {
      const baseBy = (this.partnerIs3D && this.partnerModel3D)
        ? ((this.partnerModel3D.baseHeight || 1.2) + 0.44) * currentScale
        : 1.65 * currentScale + 0.35;
      this.bubbleSprite.position.y = baseBy + Math.sin(t * 4.5) * 0.06;
    }
  }

  dispose() {
    if (this._evoState && this._evoState.beam) {
      if (this._evoState.beam.parent) this._evoState.beam.parent.remove(this._evoState.beam);
      disposeObject3D(this._evoState.beam);
      this._evoState = null;
    }
    if (this._accessoryMesh) {
      disposePetAccessory3D(this._accessoryMesh);
      this._accessoryMesh = null;
      this._equippedAccId = null;
    }
    if (this._foamGeo) { this._foamGeo.dispose(); this._foamGeo = null; }
    if (Array.isArray(this._foamMats)) { this._foamMats.forEach((m) => m.dispose()); this._foamMats = []; }
    if (this._showerGeo) { this._showerGeo.dispose(); this._showerGeo = null; }
    if (this._showerMat) { this._showerMat.dispose(); this._showerMat = null; }
    this.disposePartner3D();
    this._texCache.forEach((tex) => { try { tex.dispose(); } catch (_) {} });
    this._texCache.clear();
    this._bubbleTexCache.forEach((tex) => { try { tex.dispose(); } catch (_) {} });
    this._bubbleTexCache.clear();
  }
}
