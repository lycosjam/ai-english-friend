/* =========================================================
 * js/world3d.js · 올림포스 3D 월드맵 실시간 탐험 코어 엔진 (ESM 퍼사드)
 * - 허브 · 산/사막 던전 · 포켓몬 축구장 · 아케이드 · 포켓몬 배틀 · 3D 라이브 돌봄
 * - mode='playground' 포켓몬 야외 놀이터 완전 통합 (임시배치/바닥드래그/회전/완료 · 영웅 기구 9종 탑승 · 3마리 포켓몬 AI 연동)
 * - 세부 로직은 js/world/engine/* 7개 모듈로 위임하며 WorldApp.world3d.create(container, callbacks) 인터페이스 100% 유지
 * ========================================================= */
import * as THREE from '../vendor/three.module.js';
import { CuteChibiHeroRig } from './myth-3d.js?v=20261230a';
import { ArcadeManager } from './minigames.js?v=20261207e';
import { toonMat, disposeObject3D } from './world/three-utils.js?v=20261207l';
import { buildHubGroup } from './world/map-hub.js?v=20261231a';
import { HubPetsController } from './world/hub-pets.js?v=20261225l';
import { PlaygroundArenaManager } from './world/arena/arena-manager.js?v=20261225j';
import { bindWorldEvents, handleCanvasTap } from './world/engine/world-input.js?v=20261231a';
import * as petCareCam from './world/engine/world-petcare-cam.js?v=20261231a';
import * as worldModes from './world/engine/world-modes.js?v=20261231a';
import * as pgMode from './world/engine/world-playground-mode.js?v=20261231a';
import * as pgRide from './world/engine/world-playground-ride.js?v=20261230a';
import * as miningFx from './world/engine/world-mining-fx.js?v=20261230a';
import * as proximity from './world/engine/world-proximity.js?v=20261231a';
import * as townMode from './town/town-engine-mode.js?v=20261231a';

const WorldApp = (window.WorldApp = window.WorldApp || {});

class WorldEngine3D {
  constructor(container, callbacks) {
    this.container = container;
    this.cb = callbacks || {};
    this.mode = 'hub';
    this.camClose = false;
    this.paused = false;

    const w = Math.max(300, container.clientWidth || window.innerWidth);
    const h = Math.max(300, container.clientHeight || window.innerHeight);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x7DD3FC);
    this.scene.fog = new THREE.Fog(0xBAE6FD, 30, 72);

    this.camera = new THREE.PerspectiveCamera(48, w / h, 0.1, 130);

    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '') || (navigator.maxTouchPoints > 1);
    this.isMobile = isMobile;
    this._minFrameMs = isMobile ? 15.5 : 0;
    this._lastRenderTs = 0;
    this._proxAcc = 0.2;

    this.renderer = new THREE.WebGLRenderer({
      antialias: !isMobile,
      powerPreference: isMobile ? 'default' : 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75));
    this.renderer.setSize(w, h);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = !isMobile;
    if (!isMobile) {
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    container.innerHTML = '';
    container.appendChild(this.renderer.domElement);

    const hemi = new THREE.HemisphereLight(0xFFFFFF, 0xA7F3D0, isMobile ? 0.95 : 0.85);
    const sun = new THREE.DirectionalLight(0xFFFBEB, 1.35);
    sun.position.set(14, 24, 16);
    sun.castShadow = !isMobile;
    if (!isMobile) {
      sun.shadow.mapSize.set(1024, 1024);
      sun.shadow.camera.near = 2;
      sun.shadow.camera.far = 64;
      const d = 22;
      sun.shadow.camera.left = -d;
      sun.shadow.camera.right = d;
      sun.shadow.camera.top = d;
      sun.shadow.camera.bottom = -d;
    }
    this.hemiLight = hemi;
    this.sunLight = sun;
    this.scene.add(hemi, sun);

    this.playerPivot = new THREE.Group();
    this.scene.add(this.playerPivot);

    WorldApp.state.sync3DUnequipRuntime();
    this.heroRig = new CuteChibiHeroRig(WorldApp.state.get().equipped);
    this.heroRig.root.scale.setScalar(0.88);
    this.playerPivot.add(this.heroRig.root);

    const pShadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.55, 20),
      new THREE.MeshBasicMaterial({ color: 0x0F172A, transparent: true, opacity: 0.25 })
    );
    pShadow.rotation.x = -Math.PI / 2;
    pShadow.position.y = 0.03;
    this.playerShadow = pShadow;
    this.scene.add(pShadow);

    this.guideArrow = new THREE.Group();
    const arrowCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.28, 0.65, 4),
      toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.85 })
    );
    arrowCone.rotation.x = Math.PI / 2;
    arrowCone.position.set(0, 0.28, 1.35);
    this.guideArrow.add(arrowCone);
    this.guideArrow.visible = false;
    this.scene.add(this.guideArrow);

    this.particles = [];
    this.particleGeo = new THREE.BoxGeometry(0.18, 0.18, 0.18);
    this.particleMats = {};
    this.particleGroup = new THREE.Group();
    this.scene.add(this.particleGroup);

    this.hubData = buildHubGroup({ isMobile: this.isMobile });
    this.scene.add(this.hubData.group);
    this._applyHubSkyAndFog();
    this.hubPets = new HubPetsController({
      playerPivot: this.playerPivot,
      colliders: this.hubData.colliders,
      bounds: this.hubData.bounds,
      spawnBurst: (x, y, z, col, cnt) => this.spawnBurst(x, y, z, col, cnt)
    });
    this.scene.add(this.hubPets.group);

    this.dungeonData = null;
    this.stadiumData = null;
    this.playgroundData = null;
    this.playgroundPets = null;
    this._pgPetsLoading = false;
    this.playgroundBuildMode = false;
    this._pgDragPointer = null;
    this._pgDraftMoveActive = true;
    this.heroPlayState = null;

    this.townData = null;
    this.townBuildMode = false;
    this._townDragPointer = null;
    this._townDraftMoveActive = true;
    this._buildCamPan = null;

    this.pokemonBattleStage = null;
    this._battleSavedState = null;

    this.petCareActive = false;
    this.petCareCallbacks = null;
    this.petCareCamTarget = new THREE.Vector3();
    this.petCareLookTarget = new THREE.Vector3();
    this.petCareCurLook = new THREE.Vector3();
    this._petCarePrevPlayerVisible = true;
    this._petCarePrevShadowVisible = true;
    this._carePointer = null;

    this.input = { x: 0, z: 0 };
    this.dragInput = { x: 0, z: 0 };
    this.keys = {};
    this.velY = 0;
    this.grounded = true;
    this.walkPhase = 0;

    this.raycaster = new THREE.Raycaster();
    this.pointerDownInfo = null;
    this._unbindEvents = null;

    this.arcade = new ArcadeManager({
      scene: this.scene,
      playerPivot: this.playerPivot,
      heroRig: this.heroRig,
      spawnBurst: (x, y, z, col, cnt) => this.spawnBurst(x, y, z, col, cnt),
      resetPlayerPos: (x, y, z) => {
        this.resetPlayerPos(x, y, z);
        this._snapCamera();
      },
      showGuideArrow: (flag) => { this.guideArrow.visible = !!flag; },
      pointArrowTo: (tx, tz) => {
        const px = this.playerPivot.position.x;
        const pz = this.playerPivot.position.z;
        this.guideArrow.position.set(px, this.playerPivot.position.y + 0.05, pz);
        this.guideArrow.rotation.y = Math.atan2(tx - px, tz - pz);
      },
      jump: () => this.jump(),
      isGrounded: () => this.grounded,
      getVelY: () => this.velY,
      setVelY: (v) => {
        this.velY = v;
        if (v > 0.5) this.grounded = false;
      },
      onHudUpdate: (info) => { if (this.cb.onArcadeHud) this.cb.onArcadeHud(info); },
      onGuideUpdate: (info) => { if (this.cb.onContextChange) this.cb.onContextChange(info); },
      onToast: (msg) => { if (this.cb.onToast) this.cb.onToast(msg); },
      onFinish: (result) => { if (this.cb.onArcadeFinish) this.cb.onArcadeFinish(result); }
    });

    this.arenaManager = new PlaygroundArenaManager({
      scene: this.scene,
      playerPivot: this.playerPivot,
      heroRig: this.heroRig,
      isMobile: this.isMobile,
      spawnBurst: (x, y, z, col, cnt) => this.spawnBurst(x, y, z, col, cnt),
      onHudUpdate: (info) => { if (this.cb.onPlaygroundArenaHud) this.cb.onPlaygroundArenaHud(info); },
      onCountdown: (text) => { if (this.cb.onPlaygroundArenaCountdown) this.cb.onPlaygroundArenaCountdown(text); },
      onFinish: (result) => { if (this.cb.onPlaygroundArenaFinish) this.cb.onPlaygroundArenaFinish(result); },
      onToast: (msg) => { if (this.cb.onToast) this.cb.onToast(msg); }
    });
    this._arenaSwipePointer = null;

    this.resetPlayerPos(0, 0, 7.2);
    this._snapCamera();
    this._bindEvents();
    this.clock = new THREE.Clock();
    this._rafId = null;
    this.suspended = false;
    this._tick();
  }

  _snapCamera() {
    const camDistZ = this.camClose ? 6.8 : 10.6;
    const camDistY = this.camClose ? 5.8 : 9.2;
    this.camera.position.set(
      this.playerPivot.position.x,
      this.playerPivot.position.y + camDistY,
      this.playerPivot.position.z + camDistZ
    );
    this.camera.lookAt(
      this.playerPivot.position.x,
      this.playerPivot.position.y + 0.9,
      this.playerPivot.position.z - 0.8
    );
  }

  renderOnce() { this.renderer.render(this.scene, this.camera); }
  isPaused() { return this.paused; }
  getMode() { return this.mode; }
  isInPetCareMode() { return !!this.petCareActive; }
  isInArcade() { return this.mode === 'arcade' && !!(this.arcade && this.arcade.isActive()); }
  isInPlayground() { return this.mode === 'playground'; }
  isInPlaygroundArena() { return this.mode === 'playground_arena' && !!(this.arenaManager && this.arenaManager.isActive()); }
  isPlaygroundBuildMode() { return this.mode === 'playground' && this.playgroundBuildMode; }
  isInTown() { return this.mode === 'town'; }
  isTownBuildMode() { return this.mode === 'town' && this.townBuildMode; }
  isInPokemonBattle() { return this.mode === 'pokemon_battle'; }
  isInPokemonStadium() { return this.mode === 'pokemon' || this.mode === 'pokemon_battle'; }

  setMoveVector(nx, nz) {
    if (this.paused || this.petCareActive) {
      this.input.x = 0;
      this.input.z = 0;
      return;
    }
    this.input.x = nx;
    this.input.z = nz;
  }

  setCamClose(flag) {
    this.camClose = !!flag;
    if (this.paused && !this.petCareActive) {
      this._snapCamera();
      this.renderOnce();
    }
  }

  setPaused(flag) {
    const next = !!flag;
    this.paused = next;
    if (next) {
      this.input.x = 0;
      this.input.z = 0;
      this.dragInput.x = 0;
      this.dragInput.z = 0;
      this.keys = {};
      this.pointerDownInfo = null;
      this._carePointer = null;
      this._pgDragPointer = null;
      this._townDragPointer = null;
      if (this._buildCamPan) this._buildCamPan.pointer = null;
      this._arenaSwipePointer = null;
      if (this.hubPets) this.hubPets.setCareRubState(false, 0);
      if (this._rafId != null) {
        cancelAnimationFrame(this._rafId);
        this._rafId = null;
      }
    } else if (!this.suspended && this._rafId == null) {
      this.clock.getDelta();
      this._lastRenderTs = 0;
      this._proxAcc = 0.2;
      this._tick();
    }
  }

  setSuspended(flag) {
    const next = !!flag;
    if (next === this.suspended) return;
    this.suspended = next;
    if (next) {
      this.setPaused(true);
    } else {
      this.clock.getDelta();
      this._lastRenderTs = 0;
      if (!this.paused && this._rafId == null) {
        this._tick();
      }
    }
  }

  refreshHero(equipped, changedSlot) {
    WorldApp.state.sync3DUnequipRuntime();
    if (this.heroRig) {
      this.heroRig.applyEquipped(equipped, changedSlot || null);
    }
    if (this.paused) this.renderOnce();
  }

  resetPlayerPos(x, y, z) {
    this.playerPivot.position.set(x, y, z);
    this.playerPivot.rotation.set(0, Math.PI, 0);
    this.velY = 0;
    this.grounded = true;
  }

  jump() {
    if (this.paused || this.petCareActive) return;
    if (this.mode === 'playground_arena') {
      if (this.arenaManager) this.arenaManager.triggerAction();
      return;
    }
    if (this.mode === 'playground' && this.heroPlayState) {
      this.exitHeroPlaygroundItem();
      this.velY = 8.4;
      this.grounded = false;
      this.heroRig.playAnim('jump', 0.45);
      if (window.MythRPG && window.MythRPG.audio) window.MythRPG.audio.playJump();
      return;
    }
    if (!this.grounded) return;
    this.velY = 10.2;
    this.grounded = false;
    this.heroRig.playAnim('jump', 0.52);
    if ((this.mode === 'hub' || this.mode === 'mountain' || this.mode === 'desert' || this.mode === 'pokemon') && this.hubPets) {
      this.hubPets.onHeroJump();
    }
    if (window.MythRPG && window.MythRPG.audio) window.MythRPG.audio.playJump();
  }

  /* ---------- 입력 이벤트 위임 (world-input.js) ---------- */
  _bindEvents() {
    if (this._unbindEvents) this._unbindEvents();
    this._unbindEvents = bindWorldEvents(this);
  }
  _handleCanvasTap(clientX, clientY) { handleCanvasTap(this, clientX, clientY); }

  /* ---------- 돌봄 카메라 & 허브 펫 위임 (world-petcare-cam.js) ---------- */
  _isHubPointBlocked(x, z, margin = 0.45) { return petCareCam.isHubPointBlocked(this, x, z, margin); }
  _computePetCareCameraTargets() { petCareCam.computePetCareCameraTargets(this); }
  _hitTestCarePet(clientX, clientY) { return petCareCam.hitTestCarePet(this, clientX, clientY); }
  _getCareBerryLaunchWorldPos() { return petCareCam.getCareBerryLaunchWorldPos(this); }
  enterPetCareMode(callbacks = {}) { return petCareCam.enterPetCareMode(this, callbacks); }
  exitPetCareMode() { petCareCam.exitPetCareMode(this); }
  refreshPetCareAnchor() { petCareCam.refreshPetCareAnchor(this); }
  refreshHubPets() { petCareCam.refreshHubPets(this); }
  playHubPetQuickTap() { petCareCam.playHubPetQuickTap(this); }
  playHubPetReaction(growthTierUp, opts) { return petCareCam.playHubPetReaction(this, growthTierUp, opts); }
  setHubPetBathMode(flag) { petCareCam.setHubPetBathMode(this, flag); }
  setHubPetBathPhase(phase) { petCareCam.setHubPetBathPhase(this, phase); }
  setHubPetBathFoam(progress) { petCareCam.setHubPetBathFoam(this, progress); }
  playHubPetRinse(onDone) { petCareCam.playHubPetRinse(this, onDone); }
  playHubPetBath(growthTierUp) { petCareCam.playHubPetBath(this, growthTierUp); }
  throwHubFetchBall(onComplete) { return petCareCam.throwHubFetchBall(this, onComplete); }
  playHubPetFeed(kind, growthTierUp, launchWorldPos) { petCareCam.playHubPetFeed(this, kind, growthTierUp, launchWorldPos); }
  playHubPoopClean(x, z) { petCareCam.playHubPoopClean(this, x, z); }
  playHubEggReaction(crackStage) { petCareCam.playHubEggReaction(this, crackStage); }
  playHubEggHatch(onDone) { petCareCam.playHubEggHatch(this, onDone); }
  playHubEvolution(prevId, nextId, onDone) { petCareCam.playHubEvolution(this, prevId, nextId, onDone); }
  playHubBondLevelUp() { petCareCam.playHubBondLevelUp(this); }
  playHubRoamingReaction(pokemonId) { petCareCam.playHubRoamingReaction(this, pokemonId); }
  playHubTreasureDig(x, z) { petCareCam.playHubTreasureDig(this, x, z); }

  /* ---------- 모드 전환 · 허브 테마/잠금 · 씬 정리 위임 (world-modes.js) ---------- */
  refreshPlaygroundLockState() { worldModes.refreshPlaygroundLockState(this); }
  refreshArcadeLockState() { worldModes.refreshArcadeLockState(this); }
  refreshPokemonLockState() { worldModes.refreshPokemonLockState(this); }
  _applyHubSkyAndFog() { worldModes.applyHubSkyAndFog(this); }
  refreshChristmasTheme(opts = {}) { worldModes.refreshChristmasTheme(this, opts); }
  hasSummonedSantaGiftBox() { return worldModes.hasSummonedSantaGiftBox(this); }
  summonSantaGiftBox() { return worldModes.summonSantaGiftBox(this); }
  bounceSantaGiftBox() { return worldModes.bounceSantaGiftBox(this); }
  playSantaGreetReaction() { worldModes.playSantaGreetReaction(this); }
  dismissSantaGiftBox(withCelebration = false) { worldModes.dismissSantaGiftBox(this, withCelebration); }
  _disposeDungeonData() { worldModes.disposeDungeonData(this); }
  _disposeStadiumData() { worldModes.disposeStadiumData(this); }
  _disposePlaygroundData() { worldModes.disposePlaygroundData(this); }
  _disposePokemonBattleStage() { worldModes.disposePokemonBattleStage(this); }
  enterPokemonBattleArena(opts = {}) { worldModes.enterPokemonBattleArena(this, opts); }
  exitPokemonBattleArena() { worldModes.exitPokemonBattleArena(this); }
  playPokemonBattleAttack(opts) { if (this.pokemonBattleStage) this.pokemonBattleStage.playAttack(opts); }
  playPokemonBattleCapture(opts) { if (this.pokemonBattleStage) this.pokemonBattleStage.playCapture(opts); }
  getPokemonBattleScreenPos(target, yOffset) {
    if (this.pokemonBattleStage) return this.pokemonBattleStage.getProjectedScreenPos(target, yOffset);
    return { x: window.innerWidth * 0.65, y: window.innerHeight * 0.28 };
  }
  enterMountainDungeon(rockCount, hitsPerRock, savedNodesState, waveType = 'static') {
    worldModes.enterMountainDungeon(this, rockCount, hitsPerRock, savedNodesState, waveType);
  }
  enterDesertDungeon(rockCount, hitsPerRock, waveType = 'static') {
    worldModes.enterDesertDungeon(this, rockCount, hitsPerRock, waveType);
  }
  enterPokemonStadium(cycleState) { worldModes.enterPokemonStadium(this, cycleState); }
  syncPokemonStadium(cycleState) { worldModes.syncPokemonStadium(this, cycleState); }
  enterArcadeGame(gameId) { worldModes.enterArcadeGame(this, gameId); }
  returnToHub() { worldModes.returnToHub(this); }

  /* ---------- 포켓몬 야외 놀이터 모드 & 드래프트 위임 (world-playground-mode.js) ---------- */
  _attachPlaygroundPetsController(ControllerCtor) { pgMode.attachPlaygroundPetsController(this, ControllerCtor); }
  _ensurePlaygroundPetsLoaded() { pgMode.ensurePlaygroundPetsLoaded(this); }
  enterPlayground() { pgMode.enterPlayground(this); }
  enterPlaygroundArena(arenaMode, opts = {}) { return pgMode.enterPlaygroundArena(this, arenaMode, opts); }
  exitPlaygroundArena() { pgMode.exitPlaygroundArena(this); }
  refreshPlaygroundFromStore() { pgMode.refreshPlaygroundFromStore(this); }
  setPlaygroundBuildMode(flag) { return pgMode.setPlaygroundBuildMode(this, flag); }
  setPlaygroundDraftMoveActive(flag) { return pgMode.setPlaygroundDraftMoveActive(this, flag); }
  isPlaygroundDraftMoveActive() { return this._pgDraftMoveActive !== false; }
  beginPlaygroundPlaceDraft(itemId) { return pgMode.beginPlaygroundPlaceDraft(this, itemId); }
  beginPlaygroundMoveDraft(uid) { return pgMode.beginPlaygroundMoveDraft(this, uid); }
  rotatePlaygroundDraft() { return pgMode.rotatePlaygroundDraft(this); }
  confirmPlaygroundDraft() { return pgMode.confirmPlaygroundDraft(this); }
  cancelPlaygroundDraft() { return pgMode.cancelPlaygroundDraft(this); }
  storePlaygroundDraftToBag() { return pgMode.storePlaygroundDraftToBag(this); }
  getPlaygroundDraftState() { return pgMode.getPlaygroundDraftState(this); }

  /* ---------- 3D 직업 마을 모드 & 드래프트 위임 (town-engine-mode.js) ---------- */
  refreshTownLockState() { townMode.refreshTownLockState(this); }
  _disposeTownData() { townMode.disposeTownData(this); }
  enterTown() { townMode.enterTown(this); }
  refreshTownFromStore() { townMode.refreshTownFromStore(this); }
  setTownBuildMode(flag) { return townMode.setTownBuildMode(this, flag); }
  setTownDraftMoveActive(flag) { return townMode.setTownDraftMoveActive(this, flag); }
  isTownDraftMoveActive() { return this._townDraftMoveActive !== false; }
  beginTownPlaceDraft(itemId) { return townMode.beginTownPlaceDraft(this, itemId); }
  beginTownMoveDraft(uid) { return townMode.beginTownMoveDraft(this, uid); }
  rotateTownDraft() { return townMode.rotateTownDraft(this); }
  confirmTownDraft() { return townMode.confirmTownDraft(this); }
  cancelTownDraft() { return townMode.cancelTownDraft(this); }
  storeTownDraftToBag() { return townMode.storeTownDraftToBag(this); }
  getTownDraftState() { return (this.townData && this.townData.getDraftState) ? this.townData.getDraftState() : null; }

  /* ---------- 영웅 놀이터 기구 9종 탑승 위임 (world-playground-ride.js) ---------- */
  _resetHeroRigLimbs() { pgRide.resetHeroRigLimbs(this); }
  startHeroPlaygroundItem(uid) { return pgRide.startHeroPlaygroundItem(this, uid); }
  startHeroHouseRest() { return pgRide.startHeroHouseRest(this); }
  exitHeroPlaygroundItem(silent = false) { return pgRide.exitHeroPlaygroundItem(this, silent); }
  _updateHeroPlaygroundRide(dt, elapsed) { pgRide.updateHeroPlaygroundRide(this, dt, elapsed); }

  /* ---------- 파티클 & 채굴/몬스터 타격 위임 (world-mining-fx.js) ---------- */
  _getParticleMat(colorHex) { return miningFx.getParticleMat(this, colorHex); }
  spawnBurst(x, y, z, colorHex, count = 12) { miningFx.spawnBurst(this, x, y, z, colorHex, count); }
  _updateParticles(dt) { miningFx.updateParticles(this, dt); }
  updateWeaponMiningPower(newMaxHits) { miningFx.updateWeaponMiningPower(this, newMaxHits); }
  exportNodesState() { return miningFx.exportNodesState(this); }
  hitMineNode(node) { miningFx.hitMineNode(this, node); }
  completeMineNode(nodeIndex) { miningFx.completeMineNode(this, nodeIndex); }

  /* ---------- 근접 상호작용 & 충돌 보정 위임 (world-proximity.js) ---------- */
  _findNearestHubTarget() { return proximity.findNearestHubTarget(this); }
  _findNearestPlaygroundTarget() { return proximity.findNearestPlaygroundTarget(this); }
  _findNearestMineNode(maxDist = 2.95) { return proximity.findNearestMineNode(this, maxDist); }
  _findNearestPokemonTarget(maxDist = 3.15) { return proximity.findNearestPokemonTarget(this, maxDist); }
  interactNearest() { proximity.interactNearest(this); }
  _updateProximityUI() { proximity.updateProximityUI(this); }
  _resolveHorizontalCollisions(activeEnv) { proximity.resolveHorizontalCollisions(this, activeEnv); }

  dispose() {
    if (this._unbindEvents) {
      this._unbindEvents();
      this._unbindEvents = null;
    }
    if (this.petCareActive) this.exitPetCareMode();
    this.setPaused(true);
    if (this.arcade) this.arcade.stop();
    this._disposePokemonBattleStage();
    this._disposePlaygroundData();
    this._disposeTownData();
    this._disposeDungeonData();
    this._disposeStadiumData();
    if (this.hubPets) {
      this.hubPets.dispose();
      this.hubPets = null;
    }
    if (this.hubData) {
      this.scene.remove(this.hubData.group);
      disposeObject3D(this.hubData.group);
      this.hubData = null;
    }
    if (this.playerShadow) {
      this.scene.remove(this.playerShadow);
      disposeObject3D(this.playerShadow);
      this.playerShadow = null;
    }
    if (this.guideArrow) {
      this.scene.remove(this.guideArrow);
      disposeObject3D(this.guideArrow);
      this.guideArrow = null;
    }
    if (this.particleGroup) {
      this.scene.remove(this.particleGroup);
      this.particles.length = 0;
    }
    if (this.particleGeo) {
      this.particleGeo.dispose();
      this.particleGeo = null;
    }
    for (const k of Object.keys(this.particleMats || {})) {
      if (this.particleMats[k] && typeof this.particleMats[k].dispose === 'function') {
        this.particleMats[k].dispose();
      }
    }
    this.particleMats = {};
    if (this.renderer) {
      try { this.renderer.dispose(); } catch (_) {}
    }
  }

  _tick(now) {
    if (this.suspended || this.paused) {
      this._rafId = null;
      return;
    }
    this._rafId = requestAnimationFrame((ts) => this._tick(ts));

    const ts = typeof now === 'number' ? now : performance.now();
    if (this._minFrameMs > 0 && this._lastRenderTs > 0 && (ts - this._lastRenderTs) < this._minFrameMs) {
      return;
    }
    this._lastRenderTs = ts;

    const dt = Math.min(0.05, this.clock.getDelta());
    const elapsed = this.clock.elapsedTime;
    if (this.mode === 'pokemon_battle' && this.pokemonBattleStage) {
      this.pokemonBattleStage.update(dt, elapsed);
      this.renderer.render(this.scene, this.camera);
      return;
    }

    if (this.mode === 'playground_arena' && this.arenaManager && this.arenaManager.isActive()) {
      pgMode.tickPlaygroundArena(this, dt, elapsed);
      return;
    }
    this._arenaLookCur = null;

    let mx = 0;
    let mz = 0;
    const isBuildMode = (this.mode === 'playground' && this.playgroundBuildMode)
      || (this.mode === 'town' && this.townBuildMode);
    if (!this.petCareActive && !isBuildMode) {
      mx = this.input.x + this.dragInput.x;
      mz = this.input.z + this.dragInput.z;
      if (this.keys.ArrowLeft || this.keys.KeyA) mx -= 1;
      if (this.keys.ArrowRight || this.keys.KeyD) mx += 1;
      if (this.keys.ArrowUp || this.keys.KeyW) mz -= 1;
      if (this.keys.ArrowDown || this.keys.KeyS) mz += 1;
    }

    const mag = Math.hypot(mx, mz);

    // 영웅이 놀이기구 탑승 중일 때 조이스틱/방향키를 움직이면 자동 하차
    if (this.mode === 'playground' && this.heroPlayState) {
      if (mag > 0.22 && this.heroPlayState.t > 0.28) {
        this.exitHeroPlaygroundItem();
      }
    }

    const isRidingPlayground = this.mode === 'playground' && !!this.heroPlayState;

    const isArcade = this.mode === 'arcade' && this.arcade && this.arcade.isActive();
    const activeEnv = isArcade
      ? this.arcade.getActiveEnv()
      : (this.mode === 'town' && this.townData
        ? this.townData
        : (this.mode === 'playground' && this.playgroundData
          ? this.playgroundData
          : (this.mode === 'pokemon' && this.stadiumData
            ? this.stadiumData
            : ((this.mode === 'mountain' || this.mode === 'desert') && this.dungeonData ? this.dungeonData : this.hubData))));

    // 놀이터 기구 애니메이션 먼저 갱신 (그네·시소·회전목마 좌석 위치를 영웅/포켓몬 탑승 위치에 즉시 반영)
    if (activeEnv.animated) {
      for (const fn of activeEnv.animated) fn(elapsed, dt);
    }

    if (isRidingPlayground) {
      this._updateHeroPlaygroundRide(dt, elapsed);
    } else if (!this.petCareActive) {
      const speed = this.grounded ? 7.6 : 7.0;
      const isMoving = mag > 0.08;
      if (isMoving) {
        const nx = mx / Math.max(1, mag);
        const nz = mz / Math.max(1, mag);
        this.playerPivot.position.x += nx * speed * dt;
        this.playerPivot.position.z += nz * speed * dt;
        const targetRot = Math.atan2(nx, nz);
        let diff = targetRot - this.playerPivot.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.playerPivot.rotation.y += diff * Math.min(1, dt * 14);
        if (this.grounded) this.walkPhase += dt * 13;
      }

      if (isArcade) {
        this.arcade.clampPlayerPosition(this.playerPivot.position, 0.45);
      } else {
        this._resolveHorizontalCollisions(activeEnv);
      }

      let groundY = activeEnv.noFloorClamp ? -99 : 0;
      const px = this.playerPivot.position.x;
      const pz = this.playerPivot.position.z;
      for (const pl of activeEnv.platforms) {
        if (px >= pl.minX - 0.16 && px <= pl.maxX + 0.16 && pz >= pl.minZ - 0.16 && pz <= pl.maxZ + 0.16) {
          if (this.playerPivot.position.y >= pl.topY - 0.38) {
            groundY = Math.max(groundY, pl.topY);
          }
        }
      }

      this.velY -= 24.5 * dt;
      this.playerPivot.position.y += this.velY * dt;
      if (this.playerPivot.position.y <= groundY) {
        this.playerPivot.position.y = groundY;
        this.velY = 0;
        this.grounded = true;
      } else {
        this.grounded = false;
      }

      this.playerShadow.visible = groundY > -50;
      this.playerShadow.position.set(px, groundY + 0.03, pz);
      const shadowS = Math.max(0.42, 1 - (this.playerPivot.position.y - groundY) * 0.24);
      this.playerShadow.scale.setScalar(shadowS);

      this.heroRig.update(dt);
      if (isMoving && this.grounded && this.heroRig.animMode === 'idle') {
        const sw = Math.sin(this.walkPhase);
        this.heroRig.legL.rotation.x = sw * 0.72;
        this.heroRig.legR.rotation.x = -sw * 0.72;
        this.heroRig.armL.rotation.x = -sw * 0.55;
        this.heroRig.armR.rotation.x = sw * 0.45 - 0.18;
        this.heroRig.bodyBounce.position.y = Math.abs(Math.cos(this.walkPhase)) * 0.09;
      }
    }

    if (isArcade) {
      this.arcade.update(dt, elapsed);
    } else {
      proximity.updateGuideArrow(this);
    }

    this._updateParticles(dt);

    if (!isArcade && !this.petCareActive) {
      this._proxAcc += dt;
      if (this._proxAcc >= 0.12) {
        this._proxAcc = 0;
        this._updateProximityUI();
      }
    }

    petCareCam.updateWorldCamera(this, dt);

    if ((this.mode === 'hub' || this.mode === 'mountain' || this.mode === 'desert' || this.mode === 'pokemon') && !this.paused && this.hubPets) {
      this.hubPets.update(dt, elapsed, this.camera);
    }
    if (this.mode === 'playground' && !this.paused && this.playgroundPets && typeof this.playgroundPets.update === 'function') {
      this.playgroundPets.update(dt, elapsed, this.camera);
    }

    this.renderer.render(this.scene, this.camera);
  }
}

WorldApp.world3d = {
  create(container, callbacks) {
    return new WorldEngine3D(container, callbacks);
  }
};
