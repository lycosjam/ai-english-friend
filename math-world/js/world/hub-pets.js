/* =========================================================
   js/world/hub-pets.js · 허브 섬 3D 파트너 포켓몬 & 신비한 알 둥지 컨트롤러
   - 파트너 포켓몬 3D/2.5D 하이브리드 · 미세 성장(3단계) · 산책/따라오기 AI · 점프 동기화
   - 3D 라이브 클로즈업 돌봄 모드 (정면 응시 · 전용 구형 터치 히트박스 · 문지르기/먹이/랜덤 기쁨 모션 3종)
   - 신비한 알 둥지 (3.9, 0, 3.6) · 온기 실금 3단계 · 부화 빛기둥 연출
   - 진화 의식 3D 빛기둥 연출 · 단짝 레벨업 · 보물 냄새 미니 이벤트 · 일일 응가
   ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { createLabelSprite, toonMat, disposeObject3D } from './three-utils.js?v=20261207l';
import { hasPokemon3D, buildPokemon3D, animatePokemon3D, disposePokemon3D } from './pokemon-3d-catalog.js?v=20261214h';

const WorldApp = (window.WorldApp = window.WorldApp || {});

export const HUB_EGG_NEST_POS = { x: 3.9, z: 3.6 };

const HUB_TREASURE_SPOTS = [
  { x: -6.8, z: 3.4 },
  { x: -5.4, z: -2.2 },
  { x: 6.2, z: -2.6 },
  { x: 7.0, z: 2.2 },
  { x: -2.2, z: 8.2 },
  { x: 2.6, z: 8.0 }
];

const PET_REACTION_STYLES = ['spinJump', 'doubleHop', 'joyWiggle'];

function createBubbleTexture(emoji) {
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

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#FFFBEB');
  grad.addColorStop(0.55, '#FEF3C7');
  grad.addColorStop(1, '#FDE68A');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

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

function lerpAngle(cur, target, alpha) {
  let diff = target - cur;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return cur + diff * Math.min(1, alpha);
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

    this.partnerId = 25;
    this.loadedPartnerId = 0;
    this.partnerIs3D = false;
    this.partnerModel3D = null;
    this.partnerRaycastMeshes = [];
    this.partnerYaw = 0;
    this.followMode = true;
    this.hunger = 80;
    this.canEvolve = false;
    this.targetScale = 0.82;
    this.currentScale = 0.82;

    this.sceneMode = 'hub';
    this.activeBounds = this.bounds;

    // 3D 라이브 클로즈업 돌봄 모드 상태
    this.careMode = false;
    this.careCameraPos = new THREE.Vector3(0, 1.2, 3.0);
    this._careRubActive = false;
    this._careRubProgress = 0;
    this._careRubSparkleAcc = 0;
    this._careEatingTimer = 0;
    this._careHappyTimer = 0;
    this._careWiggleTimer = 0;
    this._careHopQueue = 0;
    this._careBubbleEmoji = '';
    this._careBubbleTimer = 0;
    this._lastReactionIdx = -1;

    this.petBaseY = 0;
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

    this.eggActive = true;
    this.crackStage = 0;
    this.canHatch = false;
    this.pendingFinalChain = null;
    this.allCuratedEggsHatched = false;
    this._emptyNestLabelText = '';
    this._eggWiggleTimer = 0;
    this._eggHatchState = null;

    this._poopEntries = new Map();
    this._poopsGroup = new THREE.Group();
    this._poopsGroup.name = 'HubPoopsGroup';
    this.group.add(this._poopsGroup);
    this._flyingBerries = [];

    this._roamingEntries = new Map();
    this._roamingGroup = new THREE.Group();
    this._roamingGroup.name = 'HubRoamingPetsGroup';
    this._roamingGroup.visible = false;
    this.group.add(this._roamingGroup);

    this._evoState = null;
    this._bondJumpCount = 0;

    this.canFindTreasure = false;
    this._treasureTimer = 12.0;
    this._activeTreasure = null;
    this._treasureGroup = new THREE.Group();
    this._treasureGroup.name = 'HubTreasureGroup';
    this.group.add(this._treasureGroup);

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

    // 3D 라이브 클로즈업 돌봄 전용 넉넉한 투명 구형 터치 히트박스
    const careHitGeo = new THREE.SphereGeometry(1.0, 14, 12);
    const careHitMat = new THREE.MeshBasicMaterial({
      color: 0xFFFFFF,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      depthTest: false
    });
    this.careHitMesh = new THREE.Mesh(careHitGeo, careHitMat);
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

    this.eggTrophyGroup = new THREE.Group();
    this.eggTrophyGroup.position.set(0, 0.25, 0);
    const trophyBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.24, 0.14, 14),
      toonMat(0xD97706, { rough: 0.45 })
    );
    trophyBase.position.y = 0.07;
    const trophyStar = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.28, 0),
      toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.75 })
    );
    trophyStar.position.y = 0.42;
    this.eggTrophyGroup.add(trophyBase, trophyStar);
    this.eggTrophyGroup.visible = false;
    this.eggTrophyStar = trophyStar;

    this.eggLabelEmpty = null;

    this.eggNestGroup.add(this.eggLabelNormal, this.eggLabelReady, this.eggTrophyGroup);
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

    const tryIndex = (idx) => {
      if (idx >= urls.length) return;
      const url = urls[idx];
      this._texLoader.load(
        url,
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

  _disposePartner3D() {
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

  _getPartnerVisualHeight() {
    const baseH = (this.partnerIs3D && this.partnerModel3D && Number(this.partnerModel3D.baseHeight))
      ? Number(this.partnerModel3D.baseHeight)
      : 1.35;
    return Math.max(0.85, baseH * (this.currentScale || this.targetScale || 0.85));
  }

  _syncCareHitbox() {
    if (!this.careHitMesh) return;
    const visualH = this._getPartnerVisualHeight();
    const radius = Math.max(0.76, visualH * 0.58);
    this.careHitMesh.scale.setScalar(radius);
    this.careHitMesh.position.set(0, visualH * 0.48, 0);
    this.careHitMesh.userData.pokemonId = this.partnerId;
  }

  _applyPartnerVisual(pokeId) {
    const targetId = Math.max(1, Math.floor(Number(pokeId) || 25));
    this._disposePartner3D();

    if (hasPokemon3D(targetId)) {
      const built = buildPokemon3D(targetId);
      if (built && built.group) {
        this.petMesh.visible = false;
        const hitMeshes = [];
        built.group.traverse((obj) => {
          if (obj.isMesh) {
            obj.userData.hubPetType = 'partner';
            obj.userData.pokemonId = targetId;
            if (!obj.userData._isOutline) {
              hitMeshes.push(obj);
            }
          }
        });
        this.petScaleGroup.add(built.group);
        this.partnerModel3D = built;
        this.partnerRaycastMeshes = hitMeshes;
        this.partnerIs3D = true;
        this._syncCareHitbox();
        return;
      }
    }

    this.petMesh.visible = true;
    this.petMesh.userData.hubPetType = 'partner';
    this.petMesh.userData.pokemonId = targetId;
    this._loadPartnerTexture(targetId);
    this._syncCareHitbox();
  }

  _loadPartnerTexture(pokeId) {
    const targetId = Math.max(1, Math.floor(Number(pokeId) || 25));
    this._loadTextureFor(targetId, (tex, id) => {
      if (this.partnerId === id) {
        this.petMat.map = tex;
        this.petMat.needsUpdate = true;
      }
    });
  }

  _showCareBubble(emoji, durationSec = 2.0) {
    this._careBubbleEmoji = emoji || '';
    this._careBubbleTimer = emoji ? Math.max(0.2, Number(durationSec) || 2.0) : 0;
    this._updateBubbleVisual();
  }

  _updateBubbleVisual() {
    let key = '';
    if (this._careBubbleTimer > 0 && this._careBubbleEmoji) key = this._careBubbleEmoji;
    else if (this._activeTreasure && this._activeTreasure.finderType === 'partner' && !this.careMode) key = '❗';
    else if (this._heartTimer > 0) key = '💕';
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

  _createRoamingEntry(pokemonId, slotIndex) {
    const id = Math.max(1, Math.floor(Number(pokemonId) || 1));
    const startAngle = (slotIndex === 0 ? 0.8 : -0.9) + Math.random() * 0.4;
    const startX = Math.max(-8.5, Math.min(8.5, Math.sin(startAngle) * 4.2));
    const startZ = Math.max(-5.0, Math.min(8.0, Math.cos(startAngle) * 4.2 + 1.5));

    const root = new THREE.Group();
    root.name = 'HubRoamingPet_' + id;
    root.position.set(startX, 0, startZ);

    const scaleGroup = new THREE.Group();
    scaleGroup.scale.setScalar(0.90);

    let is3D = false;
    let model3D = null;
    let mesh = null;
    let mat = null;
    let raycastMeshes = [];

    if (hasPokemon3D(id)) {
      const built = buildPokemon3D(id);
      if (built && built.group) {
        is3D = true;
        model3D = built;
        built.group.traverse((obj) => {
          if (obj.isMesh) {
            obj.userData.hubPetType = 'roaming';
            obj.userData.pokemonId = id;
            if (!obj.userData._isOutline) {
              raycastMeshes.push(obj);
            }
          }
        });
        scaleGroup.add(built.group);
      }
    }

    if (!is3D) {
      const planeGeo = new THREE.PlaneGeometry(1.55, 1.55);
      mat = new THREE.MeshBasicMaterial({
        color: 0xFFFFFF,
        transparent: true,
        alphaTest: 0.08,
        side: THREE.DoubleSide
      });
      mesh = new THREE.Mesh(planeGeo, mat);
      mesh.position.y = 0.78;
      mesh.userData = { hubPetType: 'roaming', pokemonId: id };
      scaleGroup.add(mesh);
      raycastMeshes.push(mesh);
    }

    root.add(scaleGroup);

    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.50, 18),
      new THREE.MeshBasicMaterial({ color: 0x0F172A, transparent: true, opacity: 0.22 })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(startX, 0.03, startZ);

    const bubbleMat = new THREE.SpriteMaterial({ transparent: true, depthTest: false });
    const bubbleSprite = new THREE.Sprite(bubbleMat);
    bubbleSprite.scale.set(0.64, 0.64, 1);
    bubbleSprite.position.set(0, 1.82, 0);
    bubbleSprite.renderOrder = 12;
    bubbleSprite.visible = false;
    root.add(bubbleSprite);

    this._roamingGroup.add(root, shadow);

    const entry = {
      pokemonId: id,
      is3D: is3D,
      model3D: model3D,
      raycastMeshes: raycastMeshes,
      yaw: 0,
      root: root,
      scaleGroup: scaleGroup,
      mesh: mesh,
      mat: mat,
      shadow: shadow,
      bubbleMat: bubbleMat,
      bubbleSprite: bubbleSprite,
      currentBubbleKey: '',
      pos: new THREE.Vector3(startX, 0, startZ),
      velY: 0,
      grounded: true,
      walkPhase: Math.random() * Math.PI * 2,
      wanderTarget: new THREE.Vector3(startX, 0, startZ),
      wanderWaitTimer: 0.8 + Math.random() * 1.8,
      reactTimer: 0,
      reactDuration: 0.72
    };

    if (!is3D) {
      this._loadTextureFor(id, (tex) => {
        if (this._roamingEntries.get(id) === entry && entry.mat) {
          entry.mat.map = tex;
          entry.mat.needsUpdate = true;
        }
      });
    }

    return entry;
  }

  _disposeRoamingEntry(entry) {
    if (!entry) return;
    this._roamingGroup.remove(entry.root, entry.shadow);
    if (entry.is3D && entry.model3D) {
      disposePokemon3D(entry.model3D.group);
      entry.model3D = null;
    }
    if (entry.mesh) { try { entry.mesh.geometry.dispose(); } catch (_) {} }
    if (entry.mat) { try { entry.mat.dispose(); } catch (_) {} }
    try { entry.shadow.geometry.dispose(); } catch (_) {}
    try { entry.shadow.material.dispose(); } catch (_) {}
    try { entry.bubbleMat.dispose(); } catch (_) {}
  }

  _syncRoamingPets(roamingIds) {
    const list = Array.isArray(roamingIds) ? roamingIds : [];
    const activeIds = new Set();
    let idx = 0;
    for (const rawId of list) {
      const id = Math.floor(Number(rawId));
      if (!Number.isFinite(id) || id < 1 || id === this.partnerId) continue;
      activeIds.add(id);
      if (!this._roamingEntries.has(id)) {
        this._roamingEntries.set(id, this._createRoamingEntry(id, idx));
      }
      idx++;
    }
    for (const [id, entry] of this._roamingEntries.entries()) {
      if (!activeIds.has(id)) {
        if (this._activeTreasure && this._activeTreasure.finderType === 'roaming' && this._activeTreasure.finderId === id) {
          this._activeTreasure.finderType = 'partner';
          this._activeTreasure.finderId = this.partnerId;
          this._updateBubbleVisual();
        }
        this._disposeRoamingEntry(entry);
        this._roamingEntries.delete(id);
      }
    }
  }

  _spawnTreasureSpot() {
    if (this._activeTreasure) return;
    const candidates = HUB_TREASURE_SPOTS.filter((spot) => {
      for (const p of this._poopEntries.values()) {
        if (p && p.group && Math.hypot(p.group.position.x - spot.x, p.group.position.z - spot.z) < 1.5) {
          return false;
        }
      }
      return true;
    });
    const pool = candidates.length ? candidates : HUB_TREASURE_SPOTS;
    const spot = pool[Math.floor(Math.random() * pool.length)];

    const grp = new THREE.Group();
    grp.name = 'HubTreasureSpot';
    grp.position.set(spot.x, 0, spot.z);

    const mound = new THREE.Mesh(
      new THREE.ConeGeometry(0.46, 0.34, 14),
      toonMat(0xD97706, { rough: 0.72, emissive: 0x92400E, emissiveIntensity: 0.25 })
    );
    mound.position.y = 0.17;
    mound.castShadow = true;

    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.18, 0),
      toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.9 })
    );
    gem.position.y = 0.42;

    const ringMat = toonMat(0xFEF08A, {
      emissive: 0xFACC15,
      emissiveIntensity: 0.95,
      transparent: true,
      opacity: 0.88
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.06, 8, 24), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.06;

    const hitMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.7, 0.75, 1.0, 12),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    hitMesh.position.y = 0.5;
    hitMesh.userData = { hubPetType: 'treasure' };

    grp.add(mound, gem, ring, hitMesh);
    this._treasureGroup.add(grp);

    let finderType = 'partner';
    let finderId = this.partnerId;
    if (this._roamingEntries.size > 0) {
      const firstEntry = this._roamingEntries.values().next().value;
      if (firstEntry) {
        finderType = 'roaming';
        finderId = firstEntry.pokemonId;
      }
    }

    this._activeTreasure = {
      x: spot.x,
      z: spot.z,
      group: grp,
      gem: gem,
      ring: ring,
      ringMat: ringMat,
      hitMesh: hitMesh,
      finderType: finderType,
      finderId: finderId
    };
    this._updateBubbleVisual();
  }

  _clearActiveTreasure() {
    if (!this._activeTreasure) return;
    const tr = this._activeTreasure;
    this._activeTreasure = null;
    this._treasureGroup.remove(tr.group);
    disposeObject3D(tr.group);
    for (const entry of this._roamingEntries.values()) {
      if (entry.currentBubbleKey === '❗') {
        entry.currentBubbleKey = '';
        entry.bubbleSprite.visible = false;
      }
    }
    this._updateBubbleVisual();
  }

  _applyEggVisuals() {
    this.eggPivot.visible = this.eggActive;
    this.eggLabelNormal.visible = this.eggActive && !this.canHatch;
    this.eggLabelReady.visible = this.eggActive && this.canHatch;
    this.eggAuraRing.visible = this.eggActive && (this.crackStage >= 2 || this.canHatch);
    this.eggTrophyGroup.visible = !this.eggActive && this.allCuratedEggsHatched;

    if (this.eggActive) {
      if (this.eggLabelEmpty) this.eggLabelEmpty.visible = false;
      const tex = this._getEggTexture(this.crackStage);
      if (this.eggMat.map !== tex) {
        this.eggMat.map = tex;
        this.eggMat.needsUpdate = true;
      }
    } else {
      let emptyText = '';
      if (this.allCuratedEggsHatched) {
        emptyText = '🏆 특별 3D 알 5/5 완료!';
      } else if (this.pendingFinalChain) {
        if (this.pendingFinalChain.isStandalone) {
          emptyText = '🥚 메타몽 단짝 Lv.2 시 새 알!';
        } else {
          const dex = WorldApp.pokemonDex;
          const info = (dex && typeof dex.getPokemonById === 'function')
            ? dex.getPokemonById(this.pendingFinalChain.finalId)
            : null;
          const finalName = (info && (info.ko || info.name)) || ('#' + this.pendingFinalChain.finalId);
          emptyText = '🥚 ' + finalName + ' 진화 시 새 알!';
        }
      }

      if (emptyText) {
        if (!this.eggLabelEmpty || this._emptyNestLabelText !== emptyText) {
          if (this.eggLabelEmpty) {
            this.eggNestGroup.remove(this.eggLabelEmpty);
            disposeObject3D(this.eggLabelEmpty);
          }
          this.eggLabelEmpty = createLabelSprite(emptyText, {
            bg: this.allCuratedEggsHatched ? 'rgba(217, 119, 6, 0.95)' : 'rgba(180, 83, 9, 0.90)',
            border: '#FDE68A',
            fg: '#FFFBEB',
            w: 3.15,
            h: 0.64
          });
          this.eggLabelEmpty.position.set(0, 1.52, 0);
          this.eggNestGroup.add(this.eggLabelEmpty);
          this._emptyNestLabelText = emptyText;
        }
        this.eggLabelEmpty.visible = true;
      } else if (this.eggLabelEmpty) {
        this.eggLabelEmpty.visible = false;
      }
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
      if (!this._evoState) {
        this.partnerId = st.partnerId || 25;
      }
      this.targetScale = Number(st.stageScale) || 0.82;
      this.followMode = !(st.care && st.care.followMode === false);
      this.hunger = st.pet ? Number(st.pet.hunger) : 80;
      this.canEvolve = !!st.canEvolve;
      this.canFindTreasure = !!st.canFindTreasure;
      this.eggActive = !!(st.egg && st.egg.active);
      this.crackStage = Number(st.crackStage) || 0;
      this.canHatch = !!st.canHatch;
      this.pendingFinalChain = st.pendingFinalChain || null;
      this.allCuratedEggsHatched = !!st.allCuratedEggsHatched;
      this._syncPoops(st.care && st.care.poops);
      if (this._roamingEntries.size > 0) {
        this._syncRoamingPets([]);
      }
      if (!this.canFindTreasure && this._activeTreasure) {
        this._clearActiveTreasure();
      }
    }

    const needsLoad = !this._evoState && (
      this.loadedPartnerId !== this.partnerId ||
      (!this.partnerIs3D && !this.petMat.map)
    );
    if (needsLoad) {
      this.loadedPartnerId = this.partnerId;
      this._applyPartnerVisual(this.partnerId);
    }

    this._syncCareHitbox();
    this._applyEggVisuals();
    this._updateBubbleVisual();
  }

  setCareMode(flag, cameraWorldPos) {
    const next = !!flag;
    this.careMode = next;
    if (cameraWorldPos) {
      this.setCareCameraPos(cameraWorldPos);
    }
    if (this.careHitMesh) {
      this.careHitMesh.visible = next;
      this._syncCareHitbox();
    }
    if (!next) {
      this._careRubActive = false;
      this._careRubProgress = 0;
      this._careRubSparkleAcc = 0;
      this._careEatingTimer = 0;
      this._careHappyTimer = 0;
      this._careWiggleTimer = 0;
      this._careHopQueue = 0;
      this.petScaleGroup.rotation.z = 0;
    } else {
      this.refreshFromState();
      this.petPos.y = this.petBaseY;
      this.petVelY = 0;
      this.petGrounded = true;
    }
    this._updateBubbleVisual();
  }

  setCareCameraPos(pos) {
    if (!pos) return;
    this.careCameraPos.set(
      Number(pos.x) || 0,
      Number(pos.y) || 1.2,
      Number(pos.z) || 0
    );
  }

  getCareAnchor() {
    return {
      pos: this.petPos.clone(),
      baseY: this.petBaseY,
      visualHeight: this._getPartnerVisualHeight(),
      scale: this.currentScale || this.targetScale || 0.85,
      partnerId: this.partnerId,
      is3D: this.partnerIs3D
    };
  }

  getCareRaycastTargets() {
    if (!this.group.visible || !this.careMode || this._evoState || !this.petRoot.visible) return [];
    const list = [];
    if (this.careHitMesh) list.push(this.careHitMesh);
    if (this.partnerIs3D && this.partnerRaycastMeshes.length) {
      for (const m of this.partnerRaycastMeshes) list.push(m);
    } else if (this.petMesh) {
      list.push(this.petMesh);
    }
    return list;
  }

  setCareRubState(active, progress) {
    this._careRubActive = !!active;
    this._careRubProgress = active ? Math.max(0, Math.min(1, Number(progress) || 0)) : 0;
    if (active) {
      this._showCareBubble('🥰', 0.6);
    }
  }

  playQuickTapReaction() {
    this._careHappyTimer = Math.max(this._careHappyTimer, 0.55);
    this._showCareBubble('💕', 1.4);
    if (this.petGrounded && !this._evoState) {
      this.petVelY = 4.9;
      this.petGrounded = false;
    }
    if (WorldApp.pokemonDex && typeof WorldApp.pokemonDex.playPokeCrySafe === 'function') {
      WorldApp.pokemonDex.playPokeCrySafe(this.partnerId);
    }
    const visualH = this._getPartnerVisualHeight();
    this.spawnBurst(this.petPos.x, this.petPos.y + visualH * 0.78, this.petPos.z, 0xF472B6, 7);
  }

  setSceneMode(mode, spawnPos, bounds) {
    const nextMode = (mode === 'hub' || mode === 'dungeon' || mode === 'stadium') ? mode : 'hidden';
    this.sceneMode = nextMode;
    this.activeBounds = (typeof bounds === 'number' && Number.isFinite(bounds) && bounds > 2) ? bounds : this.bounds;
    if (nextMode !== 'hub' && this.careMode) {
      this.setCareMode(false);
    }

    const showPartner = nextMode !== 'hidden';
    const showHubObjects = nextMode === 'hub';

    this.group.visible = showPartner;
    this.petRoot.visible = showPartner;
    this.petShadow.visible = showPartner;
    this.eggNestGroup.visible = showHubObjects;
    this._poopsGroup.visible = showHubObjects;
    this._treasureGroup.visible = showHubObjects;
    this._roamingGroup.visible = false;

    if (nextMode === 'dungeon' || nextMode === 'stadium') {
      const refPos = spawnPos || (this.playerPivot ? this.playerPivot.position : null);
      const bx = refPos ? Number(refPos.x) || 0 : 0;
      const by = refPos ? Math.max(0, Number(refPos.y) || 0) : 0;
      const bz = refPos ? Number(refPos.z) || 0 : 0;
      const lim = Math.max(2, this.activeBounds - 0.85);
      const sx = Math.max(-lim, Math.min(lim, bx - 1.3));
      const sz = Math.max(-lim, Math.min(lim, bz + 1.0));
      this.petBaseY = by;
      this.petPos.set(sx, by, sz);
      this.petVelY = 0;
      this.petGrounded = true;
      this.petRoot.position.copy(this.petPos);
      this.petShadow.position.set(sx, by + 0.03, sz);
      this.lastPlayerPos.set(bx, by, bz);
    } else if (nextMode === 'hub') {
      this.petBaseY = 0;
      if (this.petPos.y < 0) this.petPos.y = 0;
    }
  }

  setVisible(flag) {
    this.setSceneMode(flag ? 'hub' : 'hidden');
  }

  getRaycastTargets() {
    if (!this.group.visible || this.sceneMode !== 'hub') return [];
    if (this.careMode) return this.getCareRaycastTargets();
    const list = [];
    if (this._activeTreasure && this._activeTreasure.hitMesh && this._activeTreasure.group.visible) {
      list.push(this._activeTreasure.hitMesh);
    }
    for (const entry of this._poopEntries.values()) {
      if (entry && entry.hitMesh && entry.group.visible) list.push(entry.hitMesh);
    }
    if (!this._evoState && this.petRoot.visible) {
      if (this.partnerIs3D && this.partnerRaycastMeshes.length) {
        for (const m of this.partnerRaycastMeshes) list.push(m);
      } else if (this.petMesh) {
        list.push(this.petMesh);
      }
    }
    if (this.eggActive && this.eggMesh && this.eggPivot.visible) list.push(this.eggMesh);
    return list;
  }

  onHeroJump() {
    if (!this.group.visible || this.sceneMode === 'hidden' || this.careMode || !this.playerPivot || !this.petGrounded) return;
    const dx = this.playerPivot.position.x - this.petPos.x;
    const dz = this.playerPivot.position.z - this.petPos.z;
    if (Math.hypot(dx, dz) <= 5.0) {
      this.petVelY = 7.4;
      this.petGrounded = false;
    }
  }

  playPetReaction(growthTierUp, opts = {}) {
    this.refreshFromState();
    this._careRubActive = false;
    this._careRubProgress = 0;

    let style = opts && typeof opts.style === 'string' ? opts.style : '';
    if (PET_REACTION_STYLES.indexOf(style) < 0) {
      let idx = Math.floor(Math.random() * PET_REACTION_STYLES.length);
      if (idx === this._lastReactionIdx) {
        idx = (idx + 1 + Math.floor(Math.random() * (PET_REACTION_STYLES.length - 1))) % PET_REACTION_STYLES.length;
      }
      this._lastReactionIdx = idx;
      style = PET_REACTION_STYLES[idx];
    }

    const visualH = this._getPartnerVisualHeight();
    const burstY = this.petPos.y + visualH * 0.76;

    if (style === 'doubleHop') {
      this._careHopQueue = 1;
      this._careHappyTimer = 1.05;
      this._heartTimer = 2.2;
      this._showCareBubble('💕', 2.2);
      if (this.petGrounded && !this._evoState) {
        this.petVelY = 6.0;
        this.petGrounded = false;
      }
      this.spawnBurst(this.petPos.x, burstY, this.petPos.z, 0xF472B6, 12);
      this.spawnBurst(this.petPos.x, burstY + 0.15, this.petPos.z, 0xFACC15, 8);
    } else if (style === 'joyWiggle') {
      this._careWiggleTimer = 0.78;
      this._careHappyTimer = 0.95;
      this._heartTimer = 2.2;
      this._showCareBubble('🎵', 2.2);
      this.spawnBurst(this.petPos.x, burstY, this.petPos.z, 0xFACC15, 11);
      this.spawnBurst(this.petPos.x, burstY + 0.12, this.petPos.z, 0xF472B6, 10);
      this.spawnBurst(this.petPos.x, burstY + 0.22, this.petPos.z, 0xFFFFFF, 6);
    } else {
      this._petReactTimer = this._petReactDuration;
      this._careHappyTimer = 0.95;
      this._heartTimer = 2.2;
      this._showCareBubble('💕', 2.2);
      if (this.petGrounded && !this._evoState) {
        this.petVelY = 6.6;
        this.petGrounded = false;
      }
      this.spawnBurst(this.petPos.x, burstY, this.petPos.z, 0xF472B6, 14);
    }

    if (WorldApp.pokemonDex && typeof WorldApp.pokemonDex.playPokeCrySafe === 'function') {
      WorldApp.pokemonDex.playPokeCrySafe(this.partnerId);
    }

    if (growthTierUp) {
      this.spawnBurst(this.petPos.x, burstY + 0.2, this.petPos.z, 0xFACC15, 20);
      this.spawnBurst(this.petPos.x, burstY, this.petPos.z, 0x4ADE80, 12);
    }
    return style;
  }

  playFeedReaction(kind, growthTierUp, launchWorldPos = null) {
    this.refreshFromState();
    const isGolden = kind === 'golden';
    const berryColor = isGolden ? 0xFACC15 : 0xEF4444;
    const berryMat = toonMat(berryColor, {
      emissive: isGolden ? 0xF59E0B : 0xB91C1C,
      emissiveIntensity: isGolden ? 0.65 : 0.28
    });
    const berryMesh = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), berryMat);

    const leaf = new THREE.Mesh(
      new THREE.ConeGeometry(0.06, 0.14, 6),
      toonMat(0x22C55E, { emissive: 0x16A34A, emissiveIntensity: 0.25 })
    );
    leaf.position.set(0.04, 0.17, 0);
    leaf.rotation.z = -0.4;
    berryMesh.add(leaf);

    const startPos = new THREE.Vector3();
    if (launchWorldPos && Number.isFinite(Number(launchWorldPos.x))) {
      startPos.set(Number(launchWorldPos.x), Number(launchWorldPos.y), Number(launchWorldPos.z));
    } else if (this.careMode) {
      const dirX = this.careCameraPos.x - this.petPos.x;
      const dirZ = this.careCameraPos.z - this.petPos.z;
      const len = Math.hypot(dirX, dirZ) || 1;
      startPos.set(
        this.petPos.x + (dirX / len) * 1.9,
        this.petPos.y + 0.65,
        this.petPos.z + (dirZ / len) * 1.9
      );
    } else if (this.playerPivot) {
      startPos.set(this.playerPivot.position.x, this.playerPivot.position.y + 1.15, this.playerPivot.position.z);
    } else {
      startPos.set(this.petPos.x, this.petPos.y + 1.4, this.petPos.z + 1.6);
    }
    berryMesh.position.copy(startPos);
    this.group.add(berryMesh);

    this._flyingBerries.push({
      mesh: berryMesh,
      startPos: startPos,
      elapsed: 0,
      duration: this.careMode ? 0.40 : 0.42,
      arcHeight: this.careMode ? 0.78 : 1.15,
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

  playEvolutionCeremony(prevId, nextId, onDone) {
    if (this._evoState) return;
    const targetNextId = Math.max(1, Math.floor(Number(nextId) || this.partnerId));
    this._loadTextureFor(targetNextId, null);

    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xFEF08A,
      transparent: true,
      opacity: 0.12,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.98, 6.8, 22, 1, true),
      beamMat
    );
    beam.position.set(this.petPos.x, 3.4, this.petPos.z);
    this.group.add(beam);

    this._evoState = {
      prevId: prevId,
      nextId: targetNextId,
      elapsed: 0,
      swapAt: 0.7,
      duration: 1.35,
      swapped: false,
      beam: beam,
      beamMat: beamMat,
      onDone: typeof onDone === 'function' ? onDone : () => {}
    };
  }

  playBondLevelUpReaction() {
    this._bondJumpCount = 1;
    this.petVelY = 7.2;
    this.petGrounded = false;
    this._careHappyTimer = 1.4;
    this._heartTimer = 2.6;
    this._showCareBubble('👑', 2.4);
    this.spawnBurst(this.petPos.x, this.petPos.y + 1.15, this.petPos.z, 0xFACC15, 22);
    this.spawnBurst(this.petPos.x, this.petPos.y + 1.0, this.petPos.z, 0xF472B6, 18);
    if (typeof window.confetti === 'function') {
      try { window.confetti({ particleCount: 55, spread: 70, origin: { y: 0.56 } }); } catch (_) {}
    }
  }

  playRoamingReaction(pokemonId) {
    const id = Math.floor(Number(pokemonId));
    const entry = this._roamingEntries.get(id);
    if (!entry) return;
    entry.reactTimer = entry.reactDuration;
    if (entry.grounded) {
      entry.velY = 6.4;
      entry.grounded = false;
    }
    this.spawnBurst(entry.pos.x, entry.pos.y + 0.95, entry.pos.z, 0xF472B6, 12);
  }

  playTreasureDigReaction(x, z) {
    const tx = Number.isFinite(Number(x)) ? Number(x) : (this._activeTreasure ? this._activeTreasure.x : 0);
    const tz = Number.isFinite(Number(z)) ? Number(z) : (this._activeTreasure ? this._activeTreasure.z : 0);
    this.spawnBurst(tx, 0.6, tz, 0xFACC15, 20);
    this.spawnBurst(tx, 0.8, tz, 0x38BDF8, 14);
    this.spawnBurst(tx, 0.7, tz, 0xFFFFFF, 10);
    this._clearActiveTreasure();
    this._treasureTimer = 24.0;
    this.refreshFromState();
  }

  _resolvePetCollisions() {
    let px = this.petPos.x;
    let pz = this.petPos.z;

    if (this.sceneMode === 'hub') {
      const r = 0.55;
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
    }

    const lim = Math.max(2, (this.activeBounds || this.bounds) - 0.85);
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
    if (!this.group.visible || this.sceneMode === 'hidden') return;
    const step = Math.min(0.05, Math.max(0, dt || 0));
    const isHub = this.sceneMode === 'hub';
    const isCompanion = this.sceneMode === 'dungeon' || this.sceneMode === 'stadium';

    if (this._careEatingTimer > 0) this._careEatingTimer = Math.max(0, this._careEatingTimer - step);
    if (this._careHappyTimer > 0) this._careHappyTimer = Math.max(0, this._careHappyTimer - step);
    if (this._careWiggleTimer > 0) this._careWiggleTimer = Math.max(0, this._careWiggleTimer - step);
    if (this._careBubbleTimer > 0) {
      this._careBubbleTimer = Math.max(0, this._careBubbleTimer - step);
      if (this._careBubbleTimer === 0) {
        this._careBubbleEmoji = '';
        this._updateBubbleVisual();
      }
    }

    let playerMoved = false;
    if (this.playerPivot && !this.careMode) {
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

    let isMoving = false;
    let moveDx = 0;
    let moveDz = 0;
    if (!this.careMode) {
      const shouldFollow = this.playerPivot && (isCompanion || (this.followMode && (playerMoved || this.playerIdleTimer < 3.0)));
      if (shouldFollow) {
        const pPos = this.playerPivot.position;
        const yaw = this.playerPivot.rotation.y;
        const followDist = isCompanion ? 1.8 : 1.9;
        const desiredX = pPos.x - Math.sin(yaw) * followDist;
        const desiredZ = pPos.z - Math.cos(yaw) * followDist;
        const dx = desiredX - this.petPos.x;
        const dz = desiredZ - this.petPos.z;
        const dist = Math.hypot(dx, dz);

        if (dist > 0.32) {
          isMoving = true;
          const spd = dist > 4.0 ? 6.8 : (dist > 2.0 ? 4.8 : 3.2);
          const move = Math.min(dist, spd * step);
          moveDx = (dx / dist) * move;
          moveDz = (dz / dist) * move;
          this.petPos.x += moveDx;
          this.petPos.z += moveDz;
          this.petWalkPhase += step * 11.5;
        }
      } else {
        const dx = this.wanderTarget.x - this.petPos.x;
        const dz = this.wanderTarget.z - this.petPos.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.35) {
          isMoving = true;
          const move = Math.min(dist, 1.85 * step);
          moveDx = (dx / dist) * move;
          moveDz = (dz / dist) * move;
          this.petPos.x += moveDx;
          this.petPos.z += moveDz;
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
    }

    const targetBaseY = (isCompanion && this.playerPivot)
      ? Math.max(0, this.playerPivot.position.y)
      : 0;
    this.petBaseY += (targetBaseY - this.petBaseY) * Math.min(1, step * 8.0);

    this.petVelY -= 22.0 * step;
    this.petPos.y += this.petVelY * step;
    if (this.petPos.y <= this.petBaseY) {
      this.petPos.y = this.petBaseY;
      this.petVelY = 0;
      this.petGrounded = true;
    }

    if (this._careHopQueue > 0 && this.petGrounded && !this._evoState) {
      this._careHopQueue -= 1;
      this.petVelY = 6.2;
      this.petGrounded = false;
    }

    if (this.careMode && this._careRubActive && !this._evoState) {
      this._careRubSparkleAcc += step;
      if (this._careRubSparkleAcc >= 0.22) {
        this._careRubSparkleAcc = 0;
        const vh = this._getPartnerVisualHeight();
        this.spawnBurst(this.petPos.x, this.petPos.y + vh * 0.72, this.petPos.z, 0xF9A8D4, 4);
      }
    }

    let careMood = null;
    if (this._careEatingTimer > 0) {
      careMood = { mode: 'eating', progress: this._careEatingTimer / 0.68 };
    } else if (this._careRubActive) {
      careMood = { mode: 'petting', progress: this._careRubProgress };
    } else if (this._careHappyTimer > 0) {
      careMood = { mode: 'happy', progress: Math.min(1, this._careHappyTimer) };
    }

    this.currentScale += (this.targetScale - this.currentScale) * Math.min(1, step * 5.0);
    if (this.careMode) this._syncCareHitbox();

    let walkHop = 0;
    if (this.partnerIs3D && this.partnerModel3D) {
      this.petScaleGroup.scale.setScalar(this.currentScale);
      this.petRoot.position.set(this.petPos.x, this.petPos.y, this.petPos.z);
      animatePokemon3D(this.partnerModel3D, step, t, isMoving, careMood);
    } else {
      let sx = this.currentScale;
      let sy = this.currentScale;
      if (careMood && careMood.mode === 'eating') {
        const ch = Math.sin(t * 18.0) * 0.08;
        sx = this.currentScale * (1 - ch * 0.5);
        sy = this.currentScale * (1 + ch);
        walkHop = Math.abs(Math.sin(t * 9.0)) * 0.12;
      } else if (careMood && careMood.mode === 'petting') {
        const sq = Math.sin(t * 11.0) * 0.065;
        sx = this.currentScale * (1.03 - sq * 0.5);
        sy = this.currentScale * (0.96 + sq);
      } else if (careMood && careMood.mode === 'happy') {
        const jy = Math.abs(Math.sin(t * 13.0)) * 0.07;
        sx = this.currentScale * (1 - jy * 0.45);
        sy = this.currentScale * (1 + jy);
        walkHop = jy * 1.4;
      } else {
        const breathe = Math.sin(t * 3.1) * 0.03;
        sx = this.currentScale * (1 - breathe * 0.5);
        sy = this.currentScale * (1 + breathe);
        walkHop = (isMoving && this.petGrounded) ? Math.abs(Math.sin(this.petWalkPhase)) * 0.22 : 0;
      }
      this.petScaleGroup.scale.set(sx, sy, this.currentScale);
      this.petRoot.position.set(this.petPos.x, this.petPos.y + walkHop, this.petPos.z);
    }

    if (this._careWiggleTimer > 0 && !this._evoState) {
      const decay = Math.min(1, this._careWiggleTimer / 0.25);
      this.petScaleGroup.rotation.z = Math.sin(t * 18.0) * 0.18 * decay;
    } else if (this.careMode && this._careRubActive && !this.partnerIs3D) {
      this.petScaleGroup.rotation.z = Math.sin(t * 9.5) * 0.12;
    } else {
      this.petScaleGroup.rotation.z += (0 - this.petScaleGroup.rotation.z) * Math.min(1, step * 12.0);
    }

    let spin = 0;
    if (this._petReactTimer > 0) {
      this._petReactTimer = Math.max(0, this._petReactTimer - step);
      const prog = 1 - (this._petReactTimer / this._petReactDuration);
      spin = prog * Math.PI * 2;
    }
    if (!(this._evoState && !this._evoState.swapped)) {
      if (this.partnerIs3D) {
        if (this.careMode) {
          const camX = camera ? camera.position.x : this.careCameraPos.x;
          const camZ = camera ? camera.position.z : this.careCameraPos.z;
          const cdx = camX - this.petPos.x;
          const cdz = camZ - this.petPos.z;
          if (Math.hypot(cdx, cdz) > 0.05) {
            this.partnerYaw = lerpAngle(this.partnerYaw, Math.atan2(cdx, cdz), step * 11.0);
          }
        } else if (isMoving && Math.hypot(moveDx, moveDz) > 0.001) {
          const targetYaw = Math.atan2(moveDx, moveDz);
          this.partnerYaw = lerpAngle(this.partnerYaw, targetYaw, step * 10.0);
        } else if (!isMoving && this.playerPivot) {
          const pdx = this.playerPivot.position.x - this.petPos.x;
          const pdz = this.playerPivot.position.z - this.petPos.z;
          if (Math.hypot(pdx, pdz) <= 4.5) {
            this.partnerYaw = lerpAngle(this.partnerYaw, Math.atan2(pdx, pdz), step * 6.0);
          }
        }
        this.petScaleGroup.rotation.y = this.partnerYaw + spin;
      } else if (camera) {
        const baseYaw = Math.atan2(camera.position.x - this.petPos.x, camera.position.z - this.petPos.z);
        this.petScaleGroup.rotation.y = baseYaw + spin;
      }
    }

    this.petShadow.position.set(this.petPos.x, this.petBaseY + 0.03, this.petPos.z);
    const totalLift = Math.max(0, (this.petPos.y - this.petBaseY) + walkHop);
    this.petShadow.scale.setScalar(Math.max(0.45, this.currentScale * (1 - totalLift * 0.22)));

    if (this._heartTimer > 0) {
      this._heartTimer = Math.max(0, this._heartTimer - step);
      if (this._heartTimer === 0) this._updateBubbleVisual();
    }
    if (this.bubbleSprite.visible) {
      if (this.partnerIs3D && this.partnerModel3D) {
        const bh = this.partnerModel3D.baseHeight || 1.2;
        this.bubbleSprite.position.y = (bh + 0.44) * this.currentScale + Math.sin(t * 4.5) * 0.06;
      } else {
        this.bubbleSprite.position.y = 1.65 * this.currentScale + 0.35 + Math.sin(t * 4.5) * 0.06;
      }
    }

    if (!isHub) return;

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
          try { window.confetti({ particleCount: 55, spread: 72, origin: { y: 0.58 } }); } catch (_) {}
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
    } else {
      if (this.eggTrophyGroup && this.eggTrophyGroup.visible && this.eggTrophyStar) {
        this.eggTrophyStar.rotation.y = t * 1.8;
        this.eggTrophyStar.position.y = 0.42 + Math.sin(t * 3.0) * 0.05;
      }
      if (this.eggLabelEmpty && this.eggLabelEmpty.visible) {
        this.eggLabelEmpty.position.y = 1.52 + Math.sin(t * 2.4) * 0.05;
      }
    }

    if (this._poopEntries.size > 0) {
      let idx = 0;
      for (const entry of this._poopEntries.values()) {
        const phase = t * 3.8 + idx * 1.4;
        if (entry.ring) entry.ring.scale.setScalar(1 + Math.sin(phase) * 0.09);
        if (entry.ringMat) entry.ringMat.emissiveIntensity = 0.55 + Math.sin(phase * 1.2) * 0.3;
        idx++;
      }
    }

    if (this._flyingBerries.length > 0) {
      const visualH = this._getPartnerVisualHeight();
      for (let i = this._flyingBerries.length - 1; i >= 0; i--) {
        const fb = this._flyingBerries[i];
        fb.elapsed += step;
        const p = Math.min(1, fb.elapsed / fb.duration);
        const endX = this.petPos.x;
        const endY = this.petPos.y + visualH * 0.58;
        const endZ = this.petPos.z;
        const arc = Math.sin(p * Math.PI) * (fb.arcHeight || 1.15);

        fb.mesh.position.set(
          fb.startPos.x + (endX - fb.startPos.x) * p,
          fb.startPos.y + (endY - fb.startPos.y) * p + arc,
          fb.startPos.z + (endZ - fb.startPos.z) * p
        );
        fb.mesh.rotation.y += step * 8.5;
        fb.mesh.scale.setScalar(1 - p * 0.25);

        if (p >= 1) {
          this.group.remove(fb.mesh);
          disposeObject3D(fb.mesh);
          this._flyingBerries.splice(i, 1);

          this._careEatingTimer = 0.68;
          this._heartTimer = 2.2;
          this._showCareBubble('😋', 2.0);
          if (this.petGrounded && !this._evoState) {
            this.petVelY = 6.2;
            this.petGrounded = false;
          }
          if (WorldApp.pokemonDex && typeof WorldApp.pokemonDex.playPokeCrySafe === 'function') {
            WorldApp.pokemonDex.playPokeCrySafe(this.partnerId);
          }
          this.spawnBurst(this.petPos.x, this.petPos.y + visualH * 0.72, this.petPos.z, fb.isGolden ? 0xFACC15 : 0xF472B6, 16);
          if (fb.isGolden) {
            this.spawnBurst(this.petPos.x, this.petPos.y + visualH * 0.85, this.petPos.z, 0xFEF08A, 14);
          }
          if (fb.growthTierUp) {
            this.spawnBurst(this.petPos.x, this.petPos.y + visualH * 0.92, this.petPos.z, 0xFACC15, 22);
            this.spawnBurst(this.petPos.x, this.petPos.y + visualH * 0.75, this.petPos.z, 0x4ADE80, 14);
          }
        }
      }
    }

    if (this._evoState) {
      const es = this._evoState;
      es.elapsed += step;
      es.beam.position.set(this.petPos.x, 3.4, this.petPos.z);
      es.beam.rotation.y = es.elapsed * 4.5;

      if (!es.swapped) {
        const pre = Math.min(1, es.elapsed / es.swapAt);
        es.beamMat.opacity = 0.15 + pre * 0.72;
        es.beam.scale.set(0.8 + pre * 0.65, 1, 0.8 + pre * 0.65);
        this.petScaleGroup.rotation.y += step * (6 + pre * 26);
        this.petRoot.position.y = Math.abs(Math.sin(es.elapsed * (12 + pre * 14))) * (0.28 + pre * 0.35);

        if (es.elapsed >= es.swapAt) {
          es.swapped = true;
          this.partnerId = es.nextId;
          this.loadedPartnerId = es.nextId;
          this._applyPartnerVisual(es.nextId);
          this.currentScale = this.targetScale * 1.35;
          this.petVelY = 7.4;
          this.petGrounded = false;
          this.spawnBurst(this.petPos.x, this.petPos.y + 1.2, this.petPos.z, 0xFACC15, 28);
          this.spawnBurst(this.petPos.x, this.petPos.y + 1.35, this.petPos.z, 0xFFFFFF, 18);
          this.spawnBurst(this.petPos.x, this.petPos.y + 1.0, this.petPos.z, 0x38BDF8, 16);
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
          this.group.remove(es.beam);
          disposeObject3D(es.beam);
          this._evoState = null;
          this._syncCareHitbox();
          doneCb();
        }
      }
    }

    if (this._bondJumpCount > 0 && this.petGrounded && !this._evoState) {
      this._bondJumpCount -= 1;
      this.petVelY = 6.8;
      this.petGrounded = false;
    }

    if (!this.careMode && this.canFindTreasure && !this._activeTreasure && !this._evoState) {
      this._treasureTimer -= step;
      if (this._treasureTimer <= 0) {
        this._spawnTreasureSpot();
        this._treasureTimer = 24.0;
      }
    }
    if (this._activeTreasure) {
      const tr = this._activeTreasure;
      if (tr.gem) {
        tr.gem.rotation.y = t * 2.6;
        tr.gem.position.y = 0.42 + Math.sin(t * 4.0) * 0.06;
      }
      if (tr.ring) {
        tr.ring.rotation.z = t * 1.8;
        tr.ring.scale.setScalar(1 + Math.sin(t * 4.5) * 0.1);
      }
      if (tr.ringMat) {
        tr.ringMat.emissiveIntensity = 0.7 + Math.sin(t * 5.2) * 0.3;
      }
      if (!this.careMode && tr.finderType === 'partner' && !this._evoState) {
        const dx = (tr.x - 1.1) - this.petPos.x;
        const dz = tr.z - this.petPos.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.35) {
          const move = Math.min(dist, 2.4 * step);
          this.petPos.x += (dx / dist) * move;
          this.petPos.z += (dz / dist) * move;
          this._resolvePetCollisions();
          this.petRoot.position.x = this.petPos.x;
          this.petRoot.position.z = this.petPos.z;
          this.petShadow.position.set(this.petPos.x, 0.03, this.petPos.z);
        } else if (this.petGrounded) {
          this.petRoot.position.y = this.petPos.y + Math.abs(Math.sin(t * 7.5)) * 0.22;
        }
      }
    }

    if (this._roamingEntries.size > 0) {
      const allEntries = Array.from(this._roamingEntries.values());
      const lim = Math.max(2, this.bounds - 0.85);
      for (const entry of allEntries) {
        const isFinder = !!(this._activeTreasure && this._activeTreasure.finderType === 'roaming' && this._activeTreasure.finderId === entry.pokemonId);
        let moving = false;
        let rMoveDx = 0;
        let rMoveDz = 0;

        if (isFinder) {
          const tx = this._activeTreasure.x - 1.1;
          const tz = this._activeTreasure.z;
          const dx = tx - entry.pos.x;
          const dz = tz - entry.pos.z;
          const dist = Math.hypot(dx, dz);
          if (dist > 0.32) {
            moving = true;
            const move = Math.min(dist, 2.3 * step);
            rMoveDx = (dx / dist) * move;
            rMoveDz = (dz / dist) * move;
            entry.pos.x += rMoveDx;
            entry.pos.z += rMoveDz;
            entry.walkPhase += step * 8.5;
          }
          if (entry.currentBubbleKey !== '❗') {
            entry.currentBubbleKey = '❗';
            entry.bubbleMat.map = this._getBubbleTexture('❗');
            entry.bubbleMat.needsUpdate = true;
            entry.bubbleSprite.visible = true;
          }
        } else {
          if (entry.currentBubbleKey === '❗') {
            entry.currentBubbleKey = '';
            entry.bubbleSprite.visible = false;
          }
          const dx = entry.wanderTarget.x - entry.pos.x;
          const dz = entry.wanderTarget.z - entry.pos.z;
          const dist = Math.hypot(dx, dz);
          if (dist > 0.35) {
            moving = true;
            const move = Math.min(dist, 1.65 * step);
            rMoveDx = (dx / dist) * move;
            rMoveDz = (dz / dist) * move;
            entry.pos.x += rMoveDx;
            entry.pos.z += rMoveDz;
            entry.walkPhase += step * 7.5;
          } else {
            entry.wanderWaitTimer -= step;
            if (entry.wanderWaitTimer <= 0) {
              this._pickNewWanderTarget();
              entry.wanderTarget.copy(this.wanderTarget);
              entry.wanderWaitTimer = 2.4 + Math.random() * 3.0;
            }
          }
        }

        const r = 0.55;
        let px = entry.pos.x;
        let pz = entry.pos.z;
        for (const c of this.colliders) {
          const minX = c.minX - r, maxX = c.maxX + r, minZ = c.minZ - r, maxZ = c.maxZ + r;
          if (px > minX && px < maxX && pz > minZ && pz < maxZ) {
            const dL = px - minX, dR = maxX - px, dF = pz - minZ, dB = maxZ - pz;
            const m = Math.min(dL, dR, dF, dB);
            if (m === dL) px = minX;
            else if (m === dR) px = maxX;
            else if (m === dF) pz = minZ;
            else pz = maxZ;
          }
        }
        const edx = px - HUB_EGG_NEST_POS.x;
        const edz = pz - HUB_EGG_NEST_POS.z;
        const edist = Math.hypot(edx, edz);
        if (edist < 1.25 && edist > 0.001) {
          px = HUB_EGG_NEST_POS.x + (edx / edist) * 1.25;
          pz = HUB_EGG_NEST_POS.z + (edz / edist) * 1.25;
        }
        const pdx = px - this.petPos.x;
        const pdz = pz - this.petPos.z;
        const pdist = Math.hypot(pdx, pdz);
        if (pdist < 1.4 && pdist > 0.001) {
          px = this.petPos.x + (pdx / pdist) * 1.4;
          pz = this.petPos.z + (pdz / pdist) * 1.4;
        }
        for (const other of allEntries) {
          if (other === entry) continue;
          const odx = px - other.pos.x;
          const odz = pz - other.pos.z;
          const odist = Math.hypot(odx, odz);
          if (odist < 1.4 && odist > 0.001) {
            px = other.pos.x + (odx / odist) * 1.4;
            pz = other.pos.z + (odz / odist) * 1.4;
          }
        }
        entry.pos.x = Math.max(-lim, Math.min(lim, px));
        entry.pos.z = Math.max(-lim, Math.min(lim, pz));

        entry.velY -= 22.0 * step;
        entry.pos.y += entry.velY * step;
        if (entry.pos.y <= 0) {
          entry.pos.y = 0;
          entry.velY = 0;
          entry.grounded = true;
        }

        let spin = 0;
        if (entry.reactTimer > 0) {
          entry.reactTimer = Math.max(0, entry.reactTimer - step);
          spin = (1 - (entry.reactTimer / entry.reactDuration)) * Math.PI * 2;
        }

        let hop = 0;
        if (entry.is3D && entry.model3D) {
          entry.root.position.set(entry.pos.x, entry.pos.y, entry.pos.z);
          entry.scaleGroup.scale.setScalar(0.90);
          animatePokemon3D(entry.model3D, step, t, moving);
          if (moving && Math.hypot(rMoveDx, rMoveDz) > 0.001) {
            entry.yaw = lerpAngle(entry.yaw, Math.atan2(rMoveDx, rMoveDz), step * 9.0);
          }
          entry.scaleGroup.rotation.y = entry.yaw + spin;
        } else {
          hop = (moving && entry.grounded)
            ? Math.abs(Math.sin(entry.walkPhase)) * 0.2
            : ((isFinder && entry.grounded) ? Math.abs(Math.sin(t * 7.5)) * 0.22 : 0);
          entry.root.position.set(entry.pos.x, entry.pos.y + hop, entry.pos.z);

          const breatheR = Math.sin(t * 2.9 + entry.pokemonId) * 0.028;
          entry.scaleGroup.scale.set(0.90 * (1 - breatheR * 0.5), 0.90 * (1 + breatheR), 0.90);

          if (camera) {
            const baseYaw = Math.atan2(camera.position.x - entry.pos.x, camera.position.z - entry.pos.z);
            entry.scaleGroup.rotation.y = baseYaw + spin;
          }
        }

        entry.shadow.position.set(entry.pos.x, 0.03, entry.pos.z);
        entry.shadow.scale.setScalar(Math.max(0.42, 0.90 * (1 - (entry.pos.y + hop) * 0.22)));
        if (entry.bubbleSprite.visible) {
          if (entry.is3D && entry.model3D) {
            const bh = entry.model3D.baseHeight || 1.2;
            entry.bubbleSprite.position.y = (bh + 0.48) * 0.90 + Math.sin(t * 4.5) * 0.07;
          } else {
            entry.bubbleSprite.position.y = 1.78 + Math.sin(t * 4.5) * 0.07;
          }
        }
      }
    }
  }

  dispose() {
    if (this._evoState && this._evoState.beam) {
      this.group.remove(this._evoState.beam);
      disposeObject3D(this._evoState.beam);
      this._evoState = null;
    }
    this._disposePartner3D();
    this._clearActiveTreasure();
    for (const entry of this._roamingEntries.values()) {
      this._disposeRoamingEntry(entry);
    }
    this._roamingEntries.clear();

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
