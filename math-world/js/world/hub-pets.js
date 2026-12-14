/* =========================================================
   js/world/hub-pets.js · 허브 섬 3D 파트너 포켓몬 & 신비한 알 둥지 컨트롤러 (Phase 1)
   - 파트너 포켓몬 2.5D 빌보드 스탠디 · 미세 성장(3단계) · 산책/따라오기 AI · 점프 동기화
   - 신비한 알 둥지 (3.9, 0, 3.6) · 온기 실금 3단계 · 부화 빛기둥 연출
   ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { createLabelSprite, toonMat, disposeObject3D } from './three-utils.js?v=20261207l';

const WorldApp = (window.WorldApp = window.WorldApp || {});

export const HUB_EGG_NEST_POS = { x: 3.9, z: 3.6 };

function createBubbleTexture(emoji) {
  const cvs = document.createElement('canvas');
  cvs.width = 128;
  cvs.height = 128;
  const ctx = cvs.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);

  // 둥근 말풍선 배경
  ctx.beginPath();
  ctx.roundRect(14, 10, 100, 88, 30);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#F59E0B';
  ctx.stroke();

  // 말풍선 꼬리
  ctx.beginPath();
  ctx.moveTo(52, 96);
  ctx.lineTo(64, 118);
  ctx.lineTo(76, 96);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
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

function createEggShellTexture(crackStage) {
  const cvs = document.createElement('canvas');
  cvs.width = 256;
  cvs.height = 256;
  const ctx = cvs.getContext('2d');

  // 따뜻한 크림색 그라데이션 껍질
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#FFFBEB');
  grad.addColorStop(0.55, '#FEF3C7');
  grad.addColorStop(1, '#FDE68A');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // 파스텔 민트·피치 무늬 점
  const spots = [
    { x: 46, y: 84, rx: 18, ry: 22, c: 'rgba(110, 231, 183, 0.65)' },
    { x: 132, y: 120, rx: 22, ry: 18, c: 'rgba(251, 191, 36, 0.45)' },
    { x: 205, y: 92, rx: 16, ry: 20, c: 'rgba(147, 197, 253, 0.6)' },
    { x: 84, y: 176, rx: 20, ry: 16, c: 'rgba(249, 168, 212, 0.55)' },
    { x: 186, y: 178, rx: 17, ry: 21, c: 'rgba(110, 231, 183, 0.6)' }
  ];
  for (const s of spots) {
    ctx.beginPath();
    ctx.ellipse(s.x, s.y, s.rx, s.ry, 0.25, 0, Math.PI * 2);
    ctx.fillStyle = s.c;
    ctx.fill();
  }

  if (crackStage >= 1) {
    // 1단계 실금
    ctx.strokeStyle = crackStage >= 2 ? '#78350F' : '#92400E';
    ctx.lineWidth = crackStage >= 2 ? 6 : 3.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.moveTo(96, 84);
    ctx.lineTo(116, 108);
    ctx.lineTo(106, 128);
    ctx.lineTo(132, 146);
    ctx.lineTo(124, 166);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(116, 108);
    ctx.lineTo(142, 100);
    ctx.stroke();
  }

  if (crackStage >= 2) {
    // 2단계 굵은 금 + 황금빛 반짝임
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(96, 84);
    ctx.lineTo(116, 108);
    ctx.lineTo(106, 128);
    ctx.lineTo(132, 146);
    ctx.lineTo(124, 166);
    ctx.stroke();

    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(188, 96);
    ctx.lineTo(170, 122);
    ctx.lineTo(186, 144);
    ctx.lineTo(164, 164);
    ctx.stroke();

    // 반짝이 별
    const stars = [[70, 120], [156, 78], [202, 142], [118, 194]];
    ctx.fillStyle = '#FFFFFF';
    for (const [sx, sy] of stars) {
      ctx.beginPath();
      ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class HubPetsController {
  constructor(opts = {}) {
    this.playerPivot = opts.playerPivot || null;
    this.colliders = Array.isArray(opts.colliders) ? opts.colliders : [];
    this.bounds = Number(opts.bounds) || 11.4;
    this.spawnBurst = typeof opts.spawnBurst === 'function' ? opts.spawnBurst : () => {};

    this.group = new THREE.Group();
    this.group.name = 'HubPetsGroup';

    this._texLoader = new THREE.TextureLoader();
    this._texLoader.setCrossOrigin('anonymous');
    this._texCache = new Map();
    this._bubbleTexCache = new Map();
    this._eggTexCache = new Map();

    // 파트너 상태
    this.partnerId = 25;
    this.loadedPartnerId = 0;
    this.followMode = true;
    this.hunger = 80;
    this.canEvolve = false;
    this.targetScale = 0.82;
    this.currentScale = 0.82;

    // 파트너 이동/점프/리액션 상태
    this.petPos = new THREE.Vector3(-1.8, 0, 5.2);
    this.petVelY = 0;
    this.petGrounded = true;
    this.petWalkPhase = 0;
    this.lastPlayerPos = new THREE.Vector3();
    if (this.playerPivot) this.lastPlayerPos.copy(this.playerPivot.position);
    this.playerIdleTimer = 0;
    this.wanderTarget = new THREE.Vector3(-1.8, 0, 5.2);
    this.wanderWaitTimer = 1.5;

    this._petReactTimer = 0;
    this._petReactDuration = 0.72;
    this._heartTimer = 0;
    this._currentBubbleKey = '';

    // 알 상태
    this.eggActive = true;
    this.crackStage = 0;
    this.canHatch = false;
    this._eggWiggleTimer = 0;
    this._eggHatchState = null;

    // 일일 응가 & 날아가는 열매 상태 (Phase 2)
    this._poopEntries = new Map();
    this._poopsGroup = new THREE.Group();
    this._poopsGroup.name = 'HubPoopsGroup';
    this.group.add(this._poopsGroup);
    this._flyingBerries = [];

    this._buildPartnerStandee();
    this._buildEggNest();
    this.refreshFromState();
  }

  _buildPartnerStandee() {
    this.petRoot = new THREE.Group();
    this.petRoot.name = 'HubPartnerPetRoot';
    this.petRoot.position.copy(this.petPos);

    this.petScaleGroup = new THREE.Group();
    this.petScaleGroup.scale.setScalar(this.currentScale);

    const planeGeo = new THREE.PlaneGeometry(1.55, 1.55);
    this.petMat = new THREE.MeshBasicMaterial({
      color: 0xFFFFFF,
      transparent: true,
      alphaTest: 0.08,
      side: THREE.DoubleSide
    });
    this.petMesh = new THREE.Mesh(planeGeo, this.petMat);
    this.petMesh.position.y = 0.78;
    this.petMesh.userData.hubPetType = 'partner';
    this.petScaleGroup.add(this.petMesh);

    this.petRoot.add(this.petScaleGroup);

    this.petShadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.56, 20),
      new THREE.MeshBasicMaterial({ color: 0x0F172A, transparent: true, opacity: 0.24 })
    );
    this.petShadow.rotation.x = -Math.PI / 2;
    this.petShadow.position.set(this.petPos.x, 0.03, this.petPos.z);

    this.bubbleMat = new THREE.SpriteMaterial({ transparent: true, depthTest: false });
    this.bubbleSprite = new THREE.Sprite(this.bubbleMat);
    this.bubbleSprite.scale.set(0.68, 0.68, 1);
    this.bubbleSprite.position.set(0, 1.85, 0);
    this.bubbleSprite.renderOrder = 12;
    this.bubbleSprite.visible = false;
    this.petRoot.add(this.bubbleSprite);

    this.group.add(this.petRoot, this.petShadow);
  }

  _buildEggNest() {
    this.eggNestGroup = new THREE.Group();
    this.eggNestGroup.name = 'HubEggNest';
    this.eggNestGroup.position.set(HUB_EGG_NEST_POS.x, 0, HUB_EGG_NEST_POS.z);

    // 따뜻한 나무 둥지 링 + 바닥 짚
    const nestRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.74, 0.2, 10, 22),
      toonMat(0xB45309, { rough: 0.85 })
    );
    nestRing.rotation.x = Math.PI / 2;
    nestRing.position.y = 0.16;
    nestRing.castShadow = true;
    nestRing.receiveShadow = true;

    const nestFloor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.78, 0.18, 18),
      toonMat(0xD97706, { rough: 0.9 })
    );
    nestFloor.position.y = 0.09;
    nestFloor.receiveShadow = true;

    const strawRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.56, 0.11, 8, 18),
      toonMat(0xF59E0B, { rough: 0.85 })
    );
    strawRing.rotation.x = Math.PI / 2;
    strawRing.position.y = 0.22;

    this.eggNestGroup.add(nestFloor, nestRing, strawRing);

    // 황금 오라 링 (2단계 금 / 부화 가능 시 반짝임)
    this.eggAuraMat = toonMat(0xFACC15, {
      emissive: 0xF59E0B,
      emissiveIntensity: 0.85,
      transparent: true,
      opacity: 0.82
    });
    this.eggAuraRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.98, 0.075, 8, 28),
      this.eggAuraMat
    );
    this.eggAuraRing.rotation.x = Math.PI / 2;
    this.eggAuraRing.position.y = 0.06;
    this.eggAuraRing.visible = false;
    this.eggNestGroup.add(this.eggAuraRing);

    // 타원형 알 메쉬
    this.eggPivot = new THREE.Group();
    this.eggPivot.position.y = 0.22;

    const eggGeo = new THREE.SphereGeometry(0.5, 22, 18);
    eggGeo.scale(1.0, 1.28, 1.0);
    this.eggMat = new THREE.MeshStandardMaterial({
      map: this._getEggTexture(0),
      roughness: 0.45,
      metalness: 0.05
    });
    this.eggMesh = new THREE.Mesh(eggGeo, this.eggMat);
    this.eggMesh.position.y = 0.56;
    this.eggMesh.castShadow = true;
    this.eggMesh.userData.hubPetType = 'egg';
    this.eggPivot.add(this.eggMesh);
    this.eggNestGroup.add(this.eggPivot);

    // 부화 빛기둥 (평소 숨김)
    this.hatchBeamMat = new THREE.MeshBasicMaterial({
      color: 0xFEF08A,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    this.hatchBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.85, 6.5, 20, 1, true),
      this.hatchBeamMat
    );
    this.hatchBeam.position.y = 3.25;
    this.hatchBeam.visible = false;
    this.eggNestGroup.add(this.hatchBeam);

    // 머리 위 미니 라벨 (평상시 vs 부화 가능)
    this.eggLabelNormal = createLabelSprite('🥚 신비한 알', {
      bg: 'rgba(180, 83, 9, 0.92)',
      border: '#FDE68A',
      fg: '#FFFBEB',
      w: 2.35,
      h: 0.62
    });
    this.eggLabelNormal.position.set(0, 2.05, 0);

    this.eggLabelReady = createLabelSprite('✨ 알 부화!', {
      bg: 'rgba(217, 119, 6, 0.96)',
      border: '#FEF08A',
      fg: '#FFFFFF',
      w: 2.45,
      h: 0.65
    });
    this.eggLabelReady.position.set(0, 2.05, 0);
    this.eggLabelReady.visible = false;

    this.eggNestGroup.add(this.eggLabelNormal, this.eggLabelReady);
    this.group.add(this.eggNestGroup);
  }

  _getEggTexture(stage) {
    const key = stage >= 2 ? 2 : (stage >= 1 ? 1 : 0);
    if (!this._eggTexCache.has(key)) {
      this._eggTexCache.set(key, createEggShellTexture(key));
    }
    return this._eggTexCache.get(key);
  }

  _getBubbleTexture(emoji) {
    if (!this._bubbleTexCache.has(emoji)) {
      this._bubbleTexCache.set(emoji, createBubbleTexture(emoji));
    }
    return this._bubbleTexCache.get(emoji);
  }

  _loadPartnerTexture(pokeId) {
    const id = Math.max(1, Math.floor(Number(pokeId) || 25));
    if (this._texCache.has(id)) {
      const cached = this._texCache.get(id);
      this.petMat.map = cached;
      this.petMat.needsUpdate = true;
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
      const url = urls[idx];
      this._texLoader.load(
        url,
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          this._texCache.set(id, tex);
          if (this.partnerId === id) {
            this.petMat.map = tex;
            this.petMat.needsUpdate = true;
          }
        },
        undefined,
        () => {
          tryIndex(idx + 1);
        }
      );
    };
    tryIndex(0);
  }

  _updateBubbleVisual() {
    let key = '';
    if (this._heartTimer > 0) key = '💕';
    else if (this.canEvolve) key = '✨';
    else if (this.hunger <= 35) key = '🍎';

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

  _applyEggVisuals() {
    this.eggPivot.visible = this.eggActive;
    this.eggLabelNormal.visible = this.eggActive && !this.canHatch;
    this.eggLabelReady.visible = this.eggActive && this.canHatch;
    this.eggAuraRing.visible = this.eggActive && (this.crackStage >= 2 || this.canHatch);

    const tex = this._getEggTexture(this.crackStage);
    if (this.eggMat.map !== tex) {
      this.eggMat.map = tex;
      this.eggMat.needsUpdate = true;
    }
  }

  _createPoopEntry(poopData) {
    const grp = new THREE.Group();
    grp.name = 'HubPoop_' + poopData.id;
    grp.position.set(poopData.x, 0, poopData.z);

    const brownMat = toonMat(0x92400E, { rough: 0.78 });
    const tier1 = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 10), brownMat);
    tier1.scale.set(1.15, 0.58, 1.15);
    tier1.position.y = 0.16;
    tier1.castShadow = true;

    const tier2 = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), brownMat);
    tier2.scale.set(1.08, 0.62, 1.08);
    tier2.position.y = 0.36;
    tier2.castShadow = true;

    const tier3 = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.28, 12), brownMat);
    tier3.position.y = 0.56;
    tier3.castShadow = true;

    const ringMat = toonMat(0xFACC15, {
      emissive: 0xF59E0B,
      emissiveIntensity: 0.75,
      transparent: true,
      opacity: 0.85
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.055, 8, 22), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.05;

    // 터치하기 쉬운 투명 히트박스
    const hitMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.68, 0.9, 12),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    hitMesh.position.y = 0.45;
    hitMesh.userData = { hubPetType: 'poop', poopId: poopData.id };

    grp.add(tier1, tier2, tier3, ring, hitMesh);
    this._poopsGroup.add(grp);
    return { id: poopData.id, group: grp, ring: ring, ringMat: ringMat, hitMesh: hitMesh };
  }

  _syncPoops(poopsList) {
    const list = Array.isArray(poopsList) ? poopsList : [];
    const activeIds = new Set();
    for (const p of list) {
      if (!p || !p.id) continue;
      activeIds.add(p.id);
      if (!this._poopEntries.has(p.id)) {
        this._poopEntries.set(p.id, this._createPoopEntry(p));
      } else {
        const entry = this._poopEntries.get(p.id);
        entry.group.position.set(p.x, 0, p.z);
      }
    }
    for (const [id, entry] of this._poopEntries.entries()) {
      if (!activeIds.has(id)) {
        this._poopsGroup.remove(entry.group);
        disposeObject3D(entry.group);
        this._poopEntries.delete(id);
      }
    }
  }

  refreshFromState() {
    const st = (WorldApp.state && typeof WorldApp.state.getPetCareState === 'function')
      ? WorldApp.state.getPetCareState()
      : null;

    if (st) {
      this.partnerId = st.partnerId || 25;
      this.targetScale = Number(st.stageScale) || 0.82;
      this.followMode = !(st.care && st.care.followMode === false);
      this.hunger = st.pet ? Number(st.pet.hunger) : 80;
      this.canEvolve = !!st.canEvolve;
      this.eggActive = !!(st.egg && st.egg.active);
      this.crackStage = Number(st.crackStage) || 0;
      this.canHatch = !!st.canHatch;
      this._syncPoops(st.care && st.care.poops);
    }

    if (this.loadedPartnerId !== this.partnerId || !this.petMat.map) {
      this.loadedPartnerId = this.partnerId;
      this._loadPartnerTexture(this.partnerId);
    }

    this._applyEggVisuals();
    this._updateBubbleVisual();
  }

  setVisible(flag) {
    this.group.visible = !!flag;
  }

  getRaycastTargets() {
    if (!this.group.visible) return [];
    const list = [];
    for (const entry of this._poopEntries.values()) {
      if (entry && entry.hitMesh && entry.group.visible) list.push(entry.hitMesh);
    }
    if (this.petMesh && this.petRoot.visible) list.push(this.petMesh);
    if (this.eggActive && this.eggMesh && this.eggPivot.visible) list.push(this.eggMesh);
    return list;
  }

  onHeroJump() {
    if (!this.group.visible || !this.playerPivot || !this.petGrounded) return;
    const dx = this.playerPivot.position.x - this.petPos.x;
    const dz = this.playerPivot.position.z - this.petPos.z;
    if (Math.hypot(dx, dz) <= 5.0) {
      this.petVelY = 7.4;
      this.petGrounded = false;
    }
  }

  playPetReaction(growthTierUp) {
    this.refreshFromState();
    this._petReactTimer = this._petReactDuration;
    this._heartTimer = 2.2;
    this._updateBubbleVisual();

    if (this.petGrounded) {
      this.petVelY = 6.6;
      this.petGrounded = false;
    }

    if (WorldApp.pokemonDex && typeof WorldApp.pokemonDex.playPokeCrySafe === 'function') {
      WorldApp.pokemonDex.playPokeCrySafe(this.partnerId);
    }

    this.spawnBurst(this.petPos.x, this.petPos.y + 1.05, this.petPos.z, 0xF472B6, 12);
    if (growthTierUp) {
      this.spawnBurst(this.petPos.x, this.petPos.y + 1.25, this.petPos.z, 0xFACC15, 20);
      this.spawnBurst(this.petPos.x, this.petPos.y + 1.0, this.petPos.z, 0x4ADE80, 12);
    }
  }

  playFeedReaction(kind, growthTierUp) {
    this.refreshFromState();
    const isGolden = kind === 'golden';
    const berryColor = isGolden ? 0xFACC15 : 0xEF4444;
    const berryMat = toonMat(berryColor, {
      emissive: isGolden ? 0xF59E0B : 0xB91C1C,
      emissiveIntensity: isGolden ? 0.55 : 0.25
    });
    const berryMesh = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), berryMat);

    const startPos = new THREE.Vector3();
    if (this.playerPivot) {
      startPos.set(
        this.playerPivot.position.x,
        this.playerPivot.position.y + 1.15,
        this.playerPivot.position.z
      );
    } else {
      startPos.set(this.petPos.x, this.petPos.y + 1.4, this.petPos.z + 1.6);
    }
    berryMesh.position.copy(startPos);
    this.group.add(berryMesh);

    this._flyingBerries.push({
      mesh: berryMesh,
      startPos: startPos,
      elapsed: 0,
      duration: 0.42,
      isGolden: isGolden,
      growthTierUp: !!growthTierUp
    });
  }

  playPoopCleanReaction(x, z) {
    const px = Number.isFinite(Number(x)) ? Number(x) : 0;
    const pz = Number.isFinite(Number(z)) ? Number(z) : 0;
    this.spawnBurst(px, 0.55, pz, 0x38BDF8, 14);
    this.spawnBurst(px, 0.72, pz, 0xFACC15, 12);
    this.refreshFromState();
  }

  playEggWarmReaction(crackStage) {
    if (typeof crackStage === 'number') this.crackStage = crackStage;
    this.refreshFromState();
    this._eggWiggleTimer = 0.65;
    this.spawnBurst(HUB_EGG_NEST_POS.x, 1.0, HUB_EGG_NEST_POS.z, 0xFDE047, 14);
    this.spawnBurst(HUB_EGG_NEST_POS.x, 0.85, HUB_EGG_NEST_POS.z, 0xFB923C, 8);
  }

  playEggHatch(onDone) {
    if (this._eggHatchState) return;
    this._eggHatchState = {
      elapsed: 0,
      duration: 0.9,
      onDone: typeof onDone === 'function' ? onDone : () => {}
    };
    this.hatchBeam.visible = true;
    this.hatchBeamMat.opacity = 0.1;
  }

  _resolvePetCollisions() {
    const r = 0.55;
    let px = this.petPos.x;
    let pz = this.petPos.z;

    for (const c of this.colliders) {
      const minX = c.minX - r;
      const maxX = c.maxX + r;
      const minZ = c.minZ - r;
      const maxZ = c.maxZ + r;
      if (px > minX && px < maxX && pz > minZ && pz < maxZ) {
        const dLeft = px - minX;
        const dRight = maxX - px;
        const dFront = pz - minZ;
        const dBack = maxZ - pz;
        const m = Math.min(dLeft, dRight, dFront, dBack);
        if (m === dLeft) px = minX;
        else if (m === dRight) px = maxX;
        else if (m === dFront) pz = minZ;
        else pz = maxZ;
      }
    }

    // 알 둥지 회피
    const edx = px - HUB_EGG_NEST_POS.x;
    const edz = pz - HUB_EGG_NEST_POS.z;
    const edist = Math.hypot(edx, edz);
    const eggMinSep = 1.25;
    if (edist < eggMinSep) {
      if (edist > 0.001) {
        px = HUB_EGG_NEST_POS.x + (edx / edist) * eggMinSep;
        pz = HUB_EGG_NEST_POS.z + (edz / edist) * eggMinSep;
      } else {
        px = HUB_EGG_NEST_POS.x - eggMinSep;
      }
    }

    const lim = Math.max(2, this.bounds - 0.85);
    this.petPos.x = Math.max(-lim, Math.min(lim, px));
    this.petPos.z = Math.max(-lim, Math.min(lim, pz));
  }

  _pickNewWanderTarget() {
    const lim = Math.max(3, this.bounds - 1.6);
    for (let attempt = 0; attempt < 12; attempt++) {
      const tx = (Math.random() * 2 - 1) * lim;
      const tz = (Math.random() * 2 - 1) * lim;
      let blocked = false;
      for (const c of this.colliders) {
        if (tx > c.minX - 0.8 && tx < c.maxX + 0.8 && tz > c.minZ - 0.8 && tz < c.maxZ + 0.8) {
          blocked = true;
          break;
        }
      }
      if (!blocked && Math.hypot(tx - HUB_EGG_NEST_POS.x, tz - HUB_EGG_NEST_POS.z) < 1.8) {
        blocked = true;
      }
      if (!blocked) {
        this.wanderTarget.set(tx, 0, tz);
        return;
      }
    }
    this.wanderTarget.set(0, 0, 2.2);
  }

  update(dt, t, camera) {
    if (!this.group.visible) return;
    const step = Math.min(0.05, Math.max(0, dt || 0));

    // 1) 플레이어 이동 감지
    let playerMoved = false;
    if (this.playerPivot) {
      const pPos = this.playerPivot.position;
      const movedDist = Math.hypot(pPos.x - this.lastPlayerPos.x, pPos.z - this.lastPlayerPos.z);
      if (movedDist > 0.015) {
        playerMoved = true;
        this.playerIdleTimer = 0;
        this.lastPlayerPos.copy(pPos);
      } else {
        this.playerIdleTimer += step;
      }
    }

    // 2) 파트너 이동 AI (따라오기 vs 자유 산책)
    let isMoving = false;
    if (this.playerPivot && this.followMode && (playerMoved || this.playerIdleTimer < 3.0)) {
      const pPos = this.playerPivot.position;
      const yaw = this.playerPivot.rotation.y;
      const desiredX = pPos.x - Math.sin(yaw) * 1.9;
      const desiredZ = pPos.z - Math.cos(yaw) * 1.9;
      const dx = desiredX - this.petPos.x;
      const dz = desiredZ - this.petPos.z;
      const dist = Math.hypot(dx, dz);

      if (dist > 0.32) {
        isMoving = true;
        const spd = dist > 4.0 ? 6.8 : (dist > 2.0 ? 4.8 : 3.2);
        const move = Math.min(dist, spd * step);
        this.petPos.x += (dx / dist) * move;
        this.petPos.z += (dz / dist) * move;
        this.petWalkPhase += step * 11.5;
      }
    } else {
      const dx = this.wanderTarget.x - this.petPos.x;
      const dz = this.wanderTarget.z - this.petPos.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.35) {
        isMoving = true;
        const move = Math.min(dist, 1.85 * step);
        this.petPos.x += (dx / dist) * move;
        this.petPos.z += (dz / dist) * move;
        this.petWalkPhase += step * 8.0;
      } else {
        this.wanderWaitTimer -= step;
        if (this.wanderWaitTimer <= 0) {
          this._pickNewWanderTarget();
          this.wanderWaitTimer = 2.6 + Math.random() * 2.8;
        }
      }
    }

    this._resolvePetCollisions();

    // 3) 파트너 중력 & 점프
    this.petVelY -= 22.0 * step;
    this.petPos.y += this.petVelY * step;
    if (this.petPos.y <= 0) {
      this.petPos.y = 0;
      this.petVelY = 0;
      this.petGrounded = true;
    }

    // 4) 미세 성장 스케일 보간
    this.currentScale += (this.targetScale - this.currentScale) * Math.min(1, step * 5.0);
    const breathe = Math.sin(t * 3.1) * 0.03;
    this.petScaleGroup.scale.set(
      this.currentScale * (1 - breathe * 0.5),
      this.currentScale * (1 + breathe),
      this.currentScale
    );

    const walkHop = (isMoving && this.petGrounded) ? Math.abs(Math.sin(this.petWalkPhase)) * 0.22 : 0;
    this.petRoot.position.set(this.petPos.x, this.petPos.y + walkHop, this.petPos.z);

    // 5) Y축 빌보드 + 쓰다듬기 360도 회전 연출
    if (camera) {
      const baseYaw = Math.atan2(camera.position.x - this.petPos.x, camera.position.z - this.petPos.z);
      let spin = 0;
      if (this._petReactTimer > 0) {
        this._petReactTimer = Math.max(0, this._petReactTimer - step);
        const prog = 1 - (this._petReactTimer / this._petReactDuration);
        spin = prog * Math.PI * 2;
      }
      this.petScaleGroup.rotation.y = baseYaw + spin;
    }

    // 그림자 동기화
    this.petShadow.position.set(this.petPos.x, 0.03, this.petPos.z);
    const totalLift = this.petPos.y + walkHop;
    this.petShadow.scale.setScalar(Math.max(0.45, this.currentScale * (1 - totalLift * 0.22)));

    // 6) 머리 위 말풍선 타이머 & 위치
    if (this._heartTimer > 0) {
      this._heartTimer = Math.max(0, this._heartTimer - step);
      if (this._heartTimer === 0) this._updateBubbleVisual();
    }
    if (this.bubbleSprite.visible) {
      this.bubbleSprite.position.y = 1.65 * this.currentScale + 0.35 + Math.sin(t * 4.5) * 0.07;
    }

    // 7) 신비한 알 애니메이션 (흔들림 · 2단계 통통 튐 · 부화 빛기둥)
    if (this._eggHatchState) {
      const hs = this._eggHatchState;
      hs.elapsed += step;
      const p = Math.min(1, hs.elapsed / hs.duration);
      this.eggPivot.rotation.z = Math.sin(hs.elapsed * 38) * (0.28 + p * 0.22);
      this.eggPivot.position.y = 0.22 + Math.abs(Math.sin(hs.elapsed * 18)) * 0.22;
      this.hatchBeamMat.opacity = Math.min(0.85, p * 1.15);
      this.hatchBeam.scale.set(0.7 + p * 0.9, 1, 0.7 + p * 0.9);
      this.hatchBeam.rotation.y = hs.elapsed * 3.5;

      if (hs.elapsed >= hs.duration) {
        const doneCb = hs.onDone;
        this._eggHatchState = null;
        this.hatchBeam.visible = false;
        this.hatchBeamMat.opacity = 0;
        this.eggPivot.rotation.z = 0;
        this.eggPivot.position.y = 0.22;

        this.spawnBurst(HUB_EGG_NEST_POS.x, 1.1, HUB_EGG_NEST_POS.z, 0xFACC15, 24);
        this.spawnBurst(HUB_EGG_NEST_POS.x, 1.3, HUB_EGG_NEST_POS.z, 0xFFFFFF, 16);
        this.spawnBurst(HUB_EGG_NEST_POS.x, 1.0, HUB_EGG_NEST_POS.z, 0x38BDF8, 14);
        if (typeof window.confetti === 'function') {
          try {
            window.confetti({ particleCount: 55, spread: 72, origin: { y: 0.58 } });
          } catch (_) {}
        }
        doneCb();
      }
    } else if (this.eggActive) {
      let rotZ = 0;
      let hopY = 0;
      if (this._eggWiggleTimer > 0) {
        this._eggWiggleTimer = Math.max(0, this._eggWiggleTimer - step);
        const decay = this._eggWiggleTimer / 0.65;
        rotZ = Math.sin(this._eggWiggleTimer * 28) * 0.26 * decay;
        hopY = Math.abs(Math.sin(this._eggWiggleTimer * 14)) * 0.12 * decay;
      } else if (this.crackStage >= 2 || this.canHatch) {
        // 주기적 통통 튐 + 살짝 흔들림
        const cycle = t % 2.4;
        if (cycle < 0.55) {
          hopY = Math.sin((cycle / 0.55) * Math.PI) * 0.24;
          rotZ = Math.sin((cycle / 0.55) * Math.PI * 4) * 0.14;
        }
      }
      this.eggPivot.rotation.z = rotZ;
      this.eggPivot.position.y = 0.22 + hopY;

      if (this.eggAuraRing.visible) {
        this.eggAuraRing.scale.setScalar(1 + Math.sin(t * 4.2) * 0.08);
        this.eggAuraMat.emissiveIntensity = 0.6 + Math.sin(t * 5.0) * 0.35;
      }
      const activeLbl = this.canHatch ? this.eggLabelReady : this.eggLabelNormal;
      if (activeLbl) activeLbl.position.y = 2.02 + Math.sin(t * 2.6) * 0.06;
    }

    // 8) 일일 응가 바닥 반짝임 링 맥동
    if (this._poopEntries.size > 0) {
      let idx = 0;
      for (const entry of this._poopEntries.values()) {
        const phase = t * 3.8 + idx * 1.4;
        if (entry.ring) entry.ring.scale.setScalar(1 + Math.sin(phase) * 0.09);
        if (entry.ringMat) entry.ringMat.emissiveIntensity = 0.55 + Math.sin(phase * 1.2) * 0.3;
        idx++;
      }
    }

    // 9) 날아가는 열매 포물선 연출
    if (this._flyingBerries.length > 0) {
      for (let i = this._flyingBerries.length - 1; i >= 0; i--) {
        const fb = this._flyingBerries[i];
        fb.elapsed += step;
        const p = Math.min(1, fb.elapsed / fb.duration);
        const endX = this.petPos.x;
        const endY = this.petPos.y + 0.85 * this.currentScale;
        const endZ = this.petPos.z;
        const arc = Math.sin(p * Math.PI) * 1.15;

        fb.mesh.position.set(
          fb.startPos.x + (endX - fb.startPos.x) * p,
          fb.startPos.y + (endY - fb.startPos.y) * p + arc,
          fb.startPos.z + (endZ - fb.startPos.z) * p
        );
        fb.mesh.rotation.y += step * 8.0;
        fb.mesh.scale.setScalar(1 - p * 0.25);

        if (p >= 1) {
          this.group.remove(fb.mesh);
          disposeObject3D(fb.mesh);
          this._flyingBerries.splice(i, 1);

          this._heartTimer = 2.2;
          this._updateBubbleVisual();
          if (this.petGrounded) {
            this.petVelY = 6.8;
            this.petGrounded = false;
          }
          if (WorldApp.pokemonDex && typeof WorldApp.pokemonDex.playPokeCrySafe === 'function') {
            WorldApp.pokemonDex.playPokeCrySafe(this.partnerId);
          }
          this.spawnBurst(this.petPos.x, this.petPos.y + 1.0, this.petPos.z, fb.isGolden ? 0xFACC15 : 0xF472B6, 16);
          if (fb.isGolden) {
            this.spawnBurst(this.petPos.x, this.petPos.y + 1.15, this.petPos.z, 0xFEF08A, 12);
          }
          if (fb.growthTierUp) {
            this.spawnBurst(this.petPos.x, this.petPos.y + 1.3, this.petPos.z, 0xFACC15, 22);
            this.spawnBurst(this.petPos.x, this.petPos.y + 1.05, this.petPos.z, 0x4ADE80, 14);
          }
        }
      }
    }
  }

  dispose() {
    for (const fb of this._flyingBerries) {
      if (fb && fb.mesh) {
        this.group.remove(fb.mesh);
        disposeObject3D(fb.mesh);
      }
    }
    this._flyingBerries = [];
    this._poopEntries.clear();

    if (this.group.parent) {
      this.group.parent.remove(this.group);
    }
    disposeObject3D(this.group);
    this._texCache.forEach((tex) => { try { tex.dispose(); } catch (_) {} });
    this._texCache.clear();
    this._bubbleTexCache.forEach((tex) => { try { tex.dispose(); } catch (_) {} });
    this._bubbleTexCache.clear();
    this._eggTexCache.forEach((tex) => { try { tex.dispose(); } catch (_) {} });
    this._eggTexCache.clear();
  }
}
