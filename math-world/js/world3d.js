/* =========================================================
 * js/world3d.js · 올림포스 3D 월드맵 실시간 탐험 코어 엔진
 * - 허브 · 산/사막 던전 · 포켓몬 축구장 · 아케이드 · 포켓몬 배틀 · 3D 라이브 돌봄
 * - mode='playground' 포켓몬 야외 놀이터 완전 통합 (임시배치/바닥드래그/회전/완료 · 영웅 기구 9종 탑승 · 3마리 포켓몬 AI 연동)
 * - WorldApp.world3d.create(container, callbacks) 인터페이스 100% 유지
 * ========================================================= */
import * as THREE from '../vendor/three.module.js';
import { CuteChibiHeroRig } from './myth-3d.js?v=20261219a';
import { ArcadeManager } from './minigames.js?v=20261207e';
import { toonMat, disposeObject3D } from './world/three-utils.js?v=20261207l';
import { buildHubGroup } from './world/map-hub.js?v=20261218d';
import { buildDungeonGroup } from './world/map-dungeon.js?v=20261213i';
import { buildStadiumGroup } from './world/map-stadium.js?v=20261213j';
import { buildPlaygroundGroup } from './world/map-playground.js?v=20261220e';
import { PokemonBattleArenaStage } from './world/pokemon-arena.js?v=20261207e';
import { HubPetsController } from './world/hub-pets.js?v=20261225l';
import { PlaygroundArenaManager } from './world/arena/arena-manager.js?v=20261225j';

const WorldApp = (window.WorldApp = window.WorldApp || {});

const CARE_CAM_ANGLE_OFFSETS = [0, 0.785, -0.785, 1.57, -1.57, 2.356, -2.356, Math.PI];
const CARE_RUB_THRESHOLD_PX = 165;
const CARE_RUB_FX_STEP_PX = 30;
const _tmpVec3 = new THREE.Vector3();

function findPlaygroundUidInAncestors(obj) {
  let cur = obj;
  while (cur) {
    if (cur.userData && cur.userData.playgroundUid) return cur.userData.playgroundUid;
    cur = cur.parent;
  }
  return null;
}

function findPlaygroundPetIdInAncestors(obj) {
  let cur = obj;
  while (cur) {
    if (cur.userData && typeof cur.userData.playgroundPetId === 'number') {
      return cur.userData.playgroundPetId;
    }
    cur = cur.parent;
  }
  return null;
}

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
    this.heroPlayState = null;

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

  _isHubPointBlocked(x, z, margin = 0.45) {
    const bounds = (this.hubData && Number(this.hubData.bounds)) || 11.4;
    const lim = Math.max(2, bounds - 0.5);
    if (Math.abs(x) > lim || Math.abs(z) > lim) return true;
    const colliders = (this.hubData && Array.isArray(this.hubData.colliders)) ? this.hubData.colliders : [];
    for (const c of colliders) {
      if (x > c.minX - margin && x < c.maxX + margin && z > c.minZ - margin && z < c.maxZ + margin) {
        return true;
      }
    }
    return false;
  }

  _computePetCareCameraTargets() {
    if (!this.hubPets || typeof this.hubPets.getCareAnchor !== 'function') return;
    const anchor = this.hubPets.getCareAnchor();
    const px = anchor.pos.x;
    const pz = anchor.pos.z;
    const baseY = anchor.baseY || 0;
    const visualH = Math.max(0.9, Number(anchor.visualHeight) || 1.2);

    let dirX = -px;
    let dirZ = -pz;
    const centerDist = Math.hypot(dirX, dirZ);
    if (centerDist < 1.2) {
      dirX = 0;
      dirZ = 1;
    } else {
      dirX /= centerDist;
      dirZ /= centerDist;
    }

    const rect = this.renderer.domElement.getBoundingClientRect();
    const aspect = (rect.width && rect.height)
      ? (rect.width / rect.height)
      : (window.innerWidth / Math.max(1, window.innerHeight));

    let dist = Math.max(2.35, visualH * 2.05);
    if (aspect > 0.9) dist *= 1.12;
    else if (aspect < 0.55) dist *= 1.06;
    dist /= 0.7;

    const bounds = (this.hubData && Number(this.hubData.bounds)) || 11.4;
    const lim = Math.max(2, bounds - 0.55);

    let bestX = Math.max(-lim, Math.min(lim, px + dirX * dist));
    let bestZ = Math.max(-lim, Math.min(lim, pz + dirZ * dist));

    for (const ang of CARE_CAM_ANGLE_OFFSETS) {
      const cos = Math.cos(ang);
      const sin = Math.sin(ang);
      const rx = dirX * cos - dirZ * sin;
      const rz = dirX * sin + dirZ * cos;
      const cx = px + rx * dist;
      const cz = pz + rz * dist;
      const midX = px + rx * (dist * 0.52);
      const midZ = pz + rz * (dist * 0.52);
      if (!this._isHubPointBlocked(cx, cz, 0.48) && !this._isHubPointBlocked(midX, midZ, 0.36)) {
        bestX = cx;
        bestZ = cz;
        break;
      }
    }

    const camY = baseY + Math.max(0.75, visualH * 0.62);
    const lookY = baseY + visualH * 0.42;

    this.petCareCamTarget.set(bestX, camY, bestZ);
    this.petCareLookTarget.set(px, lookY, pz);
    this.hubPets.setCareCameraPos(this.petCareCamTarget);
  }

  _hitTestCarePet(clientX, clientY) {
    if (!this.petCareActive || !this.hubPets) return false;
    const targets = this.hubPets.getCareRaycastTargets();
    if (!targets.length) return false;
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return false;
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    this.raycaster.setFromCamera(ndc, this.camera);
    return this.raycaster.intersectObjects(targets, false).length > 0;
  }

  _getCareBerryLaunchWorldPos() {
    const forward = new THREE.Vector3();
    this.camera.getWorldDirection(forward);
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(this.camera.quaternion).normalize();
    return this.camera.position.clone()
      .addScaledVector(forward, 0.72)
      .addScaledVector(up, -0.42);
  }

  enterPetCareMode(callbacks = {}) {
    if (this.mode !== 'hub' || !this.hubPets) return false;
    this.setSuspended(false);
    this.setPaused(false);
    this.input.x = 0;
    this.input.z = 0;
    this.dragInput.x = 0;
    this.dragInput.z = 0;
    this.keys = {};
    this.pointerDownInfo = null;
    this._carePointer = null;

    if (!this.petCareActive) {
      this._petCarePrevPlayerVisible = this.playerPivot.visible;
      this._petCarePrevShadowVisible = this.playerShadow.visible;
      this.petCareCurLook.set(
        this.playerPivot.position.x,
        this.playerPivot.position.y + 0.9,
        this.playerPivot.position.z - 0.8
      );
    }

    this.petCareActive = true;
    this.petCareCallbacks = callbacks || {};
    this.playerPivot.visible = false;
    this.playerShadow.visible = false;

    this.hubPets.setCareMode(true);
    this._computePetCareCameraTargets();
    return true;
  }

  exitPetCareMode() {
    if (!this.petCareActive) return;
    this.petCareActive = false;
    this.petCareCallbacks = null;
    this._carePointer = null;
    this.playerPivot.visible = this._petCarePrevPlayerVisible !== false;
    this.playerShadow.visible = this._petCarePrevShadowVisible !== false;
    if (this.hubPets) {
      this.hubPets.setCareRubState(false, 0);
      this.hubPets.setCareMode(false);
    }
  }

  isInPetCareMode() {
    return !!this.petCareActive;
  }

  refreshPetCareAnchor() {
    if (this.hubPets) {
      this.hubPets.refreshFromState();
      if (this.petCareActive) {
        this._computePetCareCameraTargets();
      }
      if (this.paused && !this.suspended) this.renderOnce();
    }
  }

  renderOnce() {
    this.renderer.render(this.scene, this.camera);
  }

  isPaused() {
    return this.paused;
  }

  _bindEvents() {
    window.addEventListener('resize', () => {
      const w = Math.max(240, this.container.clientWidth || window.innerWidth);
      const h = Math.max(240, this.container.clientHeight || window.innerHeight);
      this.renderer.setSize(w, h);
      if (this.mode === 'pokemon_battle' && this.pokemonBattleStage) {
        this.pokemonBattleStage.updateViewport();
      } else {
        this.camera.clearViewOffset();
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
        if (this.petCareActive) this._computePetCareCameraTargets();
      }
      if (this.paused) this.renderOnce();
    });

    window.addEventListener('keydown', (e) => {
      if (this.paused || this.mode === 'pokemon_battle' || this.petCareActive) return;
      this.keys[e.code] = true;
      if (e.code === 'Space') this.jump();
    });
    window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });

    const el = this.renderer.domElement;
    el.style.touchAction = 'none';
    const clearDrag = (pointerId) => {
      this.dragInput.x = 0;
      this.dragInput.z = 0;
      if (pointerId != null && el.releasePointerCapture) {
        try { el.releasePointerCapture(pointerId); } catch (_) {}
      }
    };

    const endCarePointer = (e, isCancel) => {
      const cp = this._carePointer;
      if (!cp || e.pointerId !== cp.id) return;
      this._carePointer = null;
      if (el.releasePointerCapture) {
        try { el.releasePointerCapture(e.pointerId); } catch (_) {}
      }
      if (this.hubPets) this.hubPets.setCareRubState(false, 0);
      if (!isCancel && !cp.triggeredRub && cp.totalMove < 18) {
        if (cp.onPet || this._hitTestCarePet(e.clientX, e.clientY)) {
          const isBath = this.petCareCallbacks && typeof this.petCareCallbacks.isBathMode === 'function' && this.petCareCallbacks.isBathMode();
          if (!isBath) this.playHubPetQuickTap();
          if (this.petCareCallbacks && typeof this.petCareCallbacks.onQuickTap === 'function') {
            this.petCareCallbacks.onQuickTap(e.clientX, e.clientY);
          }
        }
      }
    };

    const endPgDragPointer = (e) => {
      const dp = this._pgDragPointer;
      if (!dp || e.pointerId !== dp.id) return;
      this._pgDragPointer = null;
      if (el.releasePointerCapture) {
        try { el.releasePointerCapture(e.pointerId); } catch (_) {}
      }
    };

    const clearArenaSwipe = (e) => {
      if (!this._arenaSwipePointer || (e && e.pointerId !== this._arenaSwipePointer.id)) return;
      this._arenaSwipePointer = null;
      if (e && el.releasePointerCapture) {
        try { el.releasePointerCapture(e.pointerId); } catch (_) {}
      }
    };

    el.addEventListener('pointerdown', (e) => {
      if (this.cb.onCanvasPointerDown) this.cb.onCanvasPointerDown();
      if (this.paused || this.mode === 'pokemon_battle') return;

      if (this.mode === 'playground_arena') {
        if (this._arenaSwipePointer !== null) return;
        this._arenaSwipePointer = {
          id: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          fired: false
        };
        if (el.setPointerCapture) {
          try { el.setPointerCapture(e.pointerId); } catch (_) {}
        }
        return;
      }

      if (this.petCareActive) {
        if (this._carePointer !== null) return;
        const hitPet = this._hitTestCarePet(e.clientX, e.clientY);
        this._carePointer = {
          id: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          lastX: e.clientX,
          lastY: e.clientY,
          totalMove: 0,
          rubDist: 0,
          lastFxRub: 0,
          onPet: hitPet,
          triggeredRub: false
        };
        if (el.setPointerCapture) {
          try { el.setPointerCapture(e.pointerId); } catch (_) {}
        }
        if (hitPet && this.hubPets) {
          this.hubPets.setCareRubState(true, 0.08);
        }
        return;
      }

      // 포켓몬 야외 놀이터: 임시 배치 드래프트 활성 중이면 상대 드래그(감속 보정)로 부드럽게 기구 이동
      if (this.mode === 'playground' && this.playgroundData && this.playgroundData.isDraftActive()) {
        if (this._pgDragPointer !== null) return;
        const curDraft = this.playgroundData.getDraftState();
        const startGround = this.playgroundData.raycastGround(e.clientX, e.clientY, el, this.camera);
        this._pgDragPointer = {
          id: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          startGround: startGround,
          startWx: curDraft ? curDraft.wx : 0,
          startWz: curDraft ? curDraft.wz : 0,
          dragging: false,
          lastGx: curDraft ? curDraft.gx : null,
          lastGz: curDraft ? curDraft.gz : null,
          lastValid: curDraft ? curDraft.valid : null
        };
        if (el.setPointerCapture) {
          try { el.setPointerCapture(e.pointerId); } catch (_) {}
        }
        return;
      }

      if (this.pointerDownInfo === null) {
        this.pointerDownInfo = { id: e.pointerId, x: e.clientX, y: e.clientY, dragging: false };
        if (el.setPointerCapture) {
          try { el.setPointerCapture(e.pointerId); } catch (_) {}
        }
      }
    });

    el.addEventListener('pointermove', (e) => {
      if (this._arenaSwipePointer && e.pointerId === this._arenaSwipePointer.id) {
        if (this.paused || this.mode !== 'playground_arena') {
          clearArenaSwipe(e);
          return;
        }
        const sp = this._arenaSwipePointer;
        if (!sp.fired) {
          const dx = e.clientX - sp.startX;
          if (Math.abs(dx) >= 36) {
            sp.fired = true;
            if (this.arenaManager) this.arenaManager.triggerSwipe(dx > 0 ? 1 : -1);
          }
        }
        return;
      }

      if (this.petCareActive) {
        const cp = this._carePointer;
        if (!cp || e.pointerId !== cp.id) return;
        if (this.paused) {
          endCarePointer(e, true);
          return;
        }
        const stepDist = Math.hypot(e.clientX - cp.lastX, e.clientY - cp.lastY);
        cp.lastX = e.clientX;
        cp.lastY = e.clientY;
        cp.totalMove += stepDist;

        const hitNow = this._hitTestCarePet(e.clientX, e.clientY);
        cp.onPet = hitNow;
        if (hitNow && stepDist > 0.5) {
          const isBath = this.petCareCallbacks && typeof this.petCareCallbacks.isBathMode === 'function' && this.petCareCallbacks.isBathMode();
          cp.rubDist += stepDist;
          const progress = Math.min(1, cp.rubDist / CARE_RUB_THRESHOLD_PX);
          if (this.hubPets) this.hubPets.setCareRubState(true, progress);

          if (this.petCareCallbacks && typeof this.petCareCallbacks.onRubStep === 'function') {
            this.petCareCallbacks.onRubStep(e.clientX, e.clientY, stepDist);
          }

          if (cp.rubDist - cp.lastFxRub >= CARE_RUB_FX_STEP_PX) {
            cp.lastFxRub = cp.rubDist;
            if (this.petCareCallbacks && typeof this.petCareCallbacks.onRubMove === 'function') {
              this.petCareCallbacks.onRubMove(e.clientX, e.clientY, progress);
            }
          }

          if (!isBath && cp.rubDist >= CARE_RUB_THRESHOLD_PX) {
            cp.rubDist = 0;
            cp.lastFxRub = 0;
            cp.triggeredRub = true;
            if (this.hubPets) this.hubPets.setCareRubState(false, 0);
            if (this.petCareCallbacks && typeof this.petCareCallbacks.onRubComplete === 'function') {
              this.petCareCallbacks.onRubComplete(e.clientX, e.clientY);
            }
          }
        } else if (!hitNow && this.hubPets) {
          this.hubPets.setCareRubState(false, 0);
        }
        return;
      }

      if (this._pgDragPointer && e.pointerId === this._pgDragPointer.id) {
        if (this.paused || this.mode !== 'playground' || !this.playgroundData || !this.playgroundData.isDraftActive()) {
          endPgDragPointer(e);
          return;
        }
        const dp = this._pgDragPointer;
        const movePx = Math.hypot(e.clientX - dp.startX, e.clientY - dp.startY);
        if (!dp.dragging) {
          if (movePx < 6) return;
          dp.dragging = true;
          const freshGround = this.playgroundData.raycastGround(e.clientX, e.clientY, el, this.camera);
          if (freshGround) dp.startGround = freshGround;
          const curDraft = this.playgroundData.getDraftState();
          if (curDraft) {
            dp.startWx = curDraft.wx;
            dp.startWz = curDraft.wz;
          }
          return;
        }
        const curGround = this.playgroundData.raycastGround(e.clientX, e.clientY, el, this.camera);
        if (!curGround) return;
        if (!dp.startGround) {
          dp.startGround = curGround;
          return;
        }
        const DRAG_SPEED_SCALE = 0.52;
        const targetWx = dp.startWx + (curGround.x - dp.startGround.x) * DRAG_SPEED_SCALE;
        const targetWz = dp.startWz + (curGround.z - dp.startGround.z) * DRAG_SPEED_SCALE;
        const draft = this.playgroundData.updateDraftFromWorldPoint(targetWx, targetWz);
        if (draft && (draft.gx !== dp.lastGx || draft.gz !== dp.lastGz || draft.valid !== dp.lastValid)) {
          dp.lastGx = draft.gx;
          dp.lastGz = draft.gz;
          dp.lastValid = draft.valid;
          if (this.cb.onPlaygroundDraftChange) this.cb.onPlaygroundDraftChange(draft);
        }
        return;
      }

      const down = this.pointerDownInfo;
      if (!down || e.pointerId !== down.id) return;
      if (this.paused || this.mode === 'pokemon_battle') {
        this.pointerDownInfo = null;
        clearDrag(e.pointerId);
        return;
      }
      const dx = e.clientX - down.x;
      const dy = e.clientY - down.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 14) down.dragging = true;
      if (down.dragging) {
        const maxDrag = 52;
        const clamped = Math.min(dist, maxDrag);
        const ang = Math.atan2(dy, dx);
        this.dragInput.x = (Math.cos(ang) * clamped) / maxDrag;
        this.dragInput.z = (Math.sin(ang) * clamped) / maxDrag;
      }
    });

    el.addEventListener('pointerup', (e) => {
      if (this._arenaSwipePointer && e.pointerId === this._arenaSwipePointer.id) {
        clearArenaSwipe(e);
        return;
      }
      if (this.petCareActive) {
        endCarePointer(e, false);
        return;
      }
      if (this._pgDragPointer && e.pointerId === this._pgDragPointer.id) {
        endPgDragPointer(e);
        return;
      }
      if (!this.pointerDownInfo || e.pointerId !== this.pointerDownInfo.id) return;
      const down = this.pointerDownInfo;
      this.pointerDownInfo = null;
      clearDrag(e.pointerId);
      if (this.paused || this.mode === 'pokemon_battle') return;
      const dist = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      if (down.dragging || dist > 18) return;
      this._handleCanvasTap(e.clientX, e.clientY);
    });

    el.addEventListener('pointercancel', (e) => {
      if (this._arenaSwipePointer && e.pointerId === this._arenaSwipePointer.id) {
        clearArenaSwipe(e);
        return;
      }
      if (this.petCareActive) {
        endCarePointer(e, true);
        return;
      }
      if (this._pgDragPointer && e.pointerId === this._pgDragPointer.id) {
        endPgDragPointer(e);
        return;
      }
      if (this.pointerDownInfo && e.pointerId === this.pointerDownInfo.id) {
        this.pointerDownInfo = null;
        clearDrag(e.pointerId);
      }
    });
  }

  _handleCanvasTap(clientX, clientY) {
    if (this.mode === 'pokemon_battle' || this.petCareActive) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    this.raycaster.setFromCamera(ndc, this.camera);

    if (this.mode === 'arcade') {
      if (this.arcade) this.arcade.triggerTap();
      return;
    }

    if (this.mode === 'playground' && this.playgroundData) {
      // 편집 모드: 설치된 기구를 톡 탭하면 이동/회전/회수 드래프트 시작
      if (this.playgroundBuildMode) {
        if (!this.playgroundData.isDraftActive()) {
          const itemTargets = this.playgroundData.getPlacedRaycastTargets();
          if (itemTargets.length > 0) {
            const hits = this.raycaster.intersectObjects(itemTargets, true);
            if (hits.length > 0) {
              const uid = findPlaygroundUidInAncestors(hits[0].object);
              if (uid) {
                this.beginPlaygroundMoveDraft(uid);
                return;
              }
            }
          }
        }
        return;
      }

      // 놀이 모드 0) 북쪽 챌린지 경기장 아치 직접 탭 → 모드 선택 시트 즉시 열기
      if (this.playgroundData && typeof this.playgroundData.getArenaGateRaycastTargets === 'function') {
        const gateTargets = this.playgroundData.getArenaGateRaycastTargets();
        if (gateTargets.length > 0) {
          const gHits = this.raycaster.intersectObjects(gateTargets, true);
          if (gHits.length > 0) {
            if (this.cb.onOpenPlaygroundArena) this.cb.onOpenPlaygroundArena();
            return;
          }
        }
      }

      // 놀이 모드 1) 포켓몬 친구 탭 반응
      if (this.playgroundPets && typeof this.playgroundPets.getRaycastTargets === 'function') {
        const petTargets = this.playgroundPets.getRaycastTargets();
        if (petTargets.length > 0) {
          const pHits = this.raycaster.intersectObjects(petTargets, true);
          if (pHits.length > 0) {
            const petId = findPlaygroundPetIdInAncestors(pHits[0].object);
            if (petId != null) {
              if (typeof this.playgroundPets.onPetTap === 'function') {
                this.playgroundPets.onPetTap(petId);
              }
              if (this.cb.onPlaygroundPetTap) this.cb.onPlaygroundPetTap(petId);
              return;
            }
          }
        }
      }

      // 놀이 모드 2) 설치된 기구 직접 탭 → 탑승/상호작용
      const itemTargets = this.playgroundData.getPlacedRaycastTargets();
      if (itemTargets.length > 0) {
        const hits = this.raycaster.intersectObjects(itemTargets, true);
        if (hits.length > 0) {
          const uid = findPlaygroundUidInAncestors(hits[0].object);
          if (uid) {
            if (this.heroPlayState && this.heroPlayState.uid === uid) {
              this.exitHeroPlaygroundItem();
              return;
            }
            const rt = this.playgroundData.getItemRuntime(uid);
            if (rt) {
              const d = Math.hypot(rt.wx - this.playerPivot.position.x, rt.wz - this.playerPivot.position.z);
              const reach = ((rt.itemDef && rt.itemDef.interaction && rt.itemDef.interaction.radius) || 2.2) + 2.2;
              if (d <= reach) {
                this.startHeroPlaygroundItem(uid);
              } else if (this.cb.onToast) {
                this.cb.onToast('🏃 ' + rt.itemDef.name + ' 가까이 다가가서 타 보자!');
              }
              return;
            }
          }
        }
      }

      const near = this._findNearestPlaygroundTarget();
      if (near) this.interactNearest();
      return;
    }

    if ((this.mode === 'mountain' || this.mode === 'desert') && this.dungeonData) {
      const hits = this.raycaster.intersectObjects(this.dungeonData.group.children, true);
      for (const h of hits) {
        if (h.object.userData && h.object.userData.isSummitChest && this.dungeonData.chestGrp.visible) {
          this.interactNearest();
          return;
        }
        const nIdx = h.object.userData && h.object.userData.mineNodeIndex;
        if (typeof nIdx === 'number') {
          const node = this.dungeonData.nodes[nIdx];
          if (node && node.phase !== 'done') {
            const d = Math.hypot(node.x - this.playerPivot.position.x, node.z - this.playerPivot.position.z);
            const py = this.playerPivot.position.y;
            const maxTapDist = node.isMonster ? 4.0 : 3.7;
            if (node.isElevated && py < node.y - 0.45) {
              if (this.cb.onToast) {
                this.cb.onToast(node.isMonster
                  ? '⬆️ 점프해서 발판 위로 올라가서 몬스터를 쓰러뜨려 봐!'
                  : '⬆️ 점프해서 블록 위로 올라가서 부숴 봐!');
              }
              return;
            }
            if (d <= maxTapDist && Math.abs(node.y - py) <= 0.75) {
              this.hitMineNode(node);
            } else if (this.cb.onToast) {
              this.cb.onToast(node.isMonster
                ? '🏃 몬스터 가까이 다가가서 공격해 봐!'
                : '🏃 바위 가까이 다가가서 톡톡 눌러 봐!');
            }
            return;
          }
        }
      }
      const near = this._findNearestMineNode(3.2);
      if (near) this.hitMineNode(near);
    } else if (this.mode === 'pokemon' && this.stadiumData) {
      const hits = this.raycaster.intersectObjects(this.stadiumData.group.children, true);
      for (const h of hits) {
        const pt = h.object.userData && h.object.userData.pokeTarget;
        if (pt) {
          let tx = 0, tz = 0, vis = true;
          if (pt.kind === 'mainKey') {
            const k = this.stadiumData.mainKeys[pt.idx];
            if (!k || !k.group.visible) vis = false;
            else { tx = k.x; tz = k.z; }
          } else if (pt.kind === 'soccerBall') {
            const b = this.stadiumData.soccerBalls && this.stadiumData.soccerBalls[pt.idx];
            if (!b || !b.group.visible) vis = false;
            else { tx = b.x; tz = b.z; }
          }
          if (vis) {
            const d = Math.hypot(tx - this.playerPivot.position.x, tz - this.playerPivot.position.z);
            if (d <= 3.9) {
              if (this.cb.onPokemonInteract) {
                this.cb.onPokemonInteract(Object.assign({}, pt, { x: tx, z: tz }));
              }
            } else if (this.cb.onToast) {
              this.cb.onToast('🏃 가까이 다가가서 터치해 봐!');
            }
            return;
          }
        }
      }
      const near = this._findNearestPokemonTarget(3.3);
      if (near && this.cb.onPokemonInteract) this.cb.onPokemonInteract(near);
    } else if (this.mode === 'hub') {
      if (this.hubData && typeof this.hubData.getChristmasRaycastTargets === 'function') {
        const xmasTargets = this.hubData.getChristmasRaycastTargets();
        if (xmasTargets.length > 0) {
          const xHits = this.raycaster.intersectObjects(xmasTargets, false);
          if (xHits.length > 0) {
            const hitType = xHits[0].object && xHits[0].object.userData && xHits[0].object.userData.hubChristmasType;
            if (hitType === 'santa_gift_box') {
              if (this.cb.onOpenSantaGiftBox) this.cb.onOpenSantaGiftBox();
              return;
            }
            if (hitType === 'santa') {
              if (this.cb.onSantaTap) this.cb.onSantaTap();
              return;
            }
          }
        }
      }
      if (this.hubPets) {
        const targets = this.hubPets.getRaycastTargets();
        if (targets.length > 0) {
          const hits = this.raycaster.intersectObjects(targets, false);
          if (hits.length > 0) {
            const hitObj = hits[0].object;
            const petType = hitObj && hitObj.userData && hitObj.userData.hubPetType;
            if (petType === 'treasure') {
              const wPos = hitObj.getWorldPosition(new THREE.Vector3());
              if (this.cb.onHubTreasureTap) this.cb.onHubTreasureTap(wPos);
              return;
            }
            if (petType === 'poop') {
              const wPos = hitObj.getWorldPosition(new THREE.Vector3());
              if (this.cb.onHubPoopTap) this.cb.onHubPoopTap(hitObj.userData.poopId, wPos);
              return;
            }
            if (petType === 'roaming') {
              if (this.cb.onHubRoamingTap) this.cb.onHubRoamingTap(hitObj.userData.pokemonId);
              return;
            }
            if (petType === 'egg') {
              if (this.cb.onHubEggTap) this.cb.onHubEggTap();
              return;
            }
            if (petType === 'partner') {
              if (this.cb.onHubPetTap) this.cb.onHubPetTap();
              return;
            }
          }
        }
      }
      const near = this._findNearestHubTarget();
      if (near) this.interactNearest();
    }
  }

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

  refreshPlaygroundLockState() {
    if (this.hubData && typeof this.hubData.setPlaygroundUnlocked === 'function') {
      const unlocked = !!(WorldApp.state && WorldApp.state.isPlaygroundUnlocked && WorldApp.state.isPlaygroundUnlocked());
      this.hubData.setPlaygroundUnlocked(unlocked);
      if (this.paused && !this.suspended) this.renderOnce();
    }
  }

  refreshArcadeLockState() {
    if (this.hubData && typeof this.hubData.setArcadeUnlocked === 'function') {
      const unlocked = !!(WorldApp.state && WorldApp.state.isArcadeUnlocked && WorldApp.state.isArcadeUnlocked());
      this.hubData.setArcadeUnlocked(unlocked);
      if (this.paused && !this.suspended) this.renderOnce();
    }
  }

  refreshPokemonLockState() {
    if (this.hubData && typeof this.hubData.setPokemonUnlocked === 'function') {
      const unlocked = !!(WorldApp.state && WorldApp.state.isPokemonUnlocked && WorldApp.state.isPokemonUnlocked());
      this.hubData.setPokemonUnlocked(unlocked);
      if (this.paused && !this.suspended) this.renderOnce();
    }
  }

  getMode() {
    return this.mode;
  }

  _applyHubSkyAndFog() {
    if (this.mode !== 'hub') return;
    const isXmas = !!(this.hubData && typeof this.hubData.isChristmasActive === 'function' && this.hubData.isChristmasActive());
    if (isXmas) {
      this.scene.background = new THREE.Color(0xBAE6FD);
      this.scene.fog = new THREE.Fog(0xE0F2FE, 30, 74);
    } else {
      this.scene.background = new THREE.Color(0x7DD3FC);
      this.scene.fog = new THREE.Fog(0xBAE6FD, 30, 72);
    }
  }

  refreshChristmasTheme(opts = {}) {
    if (!this.hubData || typeof this.hubData.setChristmasActive !== 'function') return;
    const active = !!(WorldApp.state && WorldApp.state.isChristmasEventActive && WorldApp.state.isChristmasEventActive());
    const claimedToday = !!(WorldApp.state && WorldApp.state.hasClaimedChristmasGiftToday && WorldApp.state.hasClaimedChristmasGiftToday());
    if (opts && opts.clearBox && typeof this.hubData.dismissSantaGiftBox === 'function') {
      this.hubData.dismissSantaGiftBox(false);
    }
    this.hubData.setChristmasActive(active, claimedToday);
    if (this.mode === 'hub') {
      this._applyHubSkyAndFog();
      this._proxAcc = 0.2;
      this._updateProximityUI();
    }
    if (this.paused && !this.suspended) this.renderOnce();
  }

  hasSummonedSantaGiftBox() {
    return !!(this.hubData && typeof this.hubData.hasSummonedGiftBox === 'function' && this.hubData.hasSummonedGiftBox());
  }

  summonSantaGiftBox() {
    if (!this.hubData || typeof this.hubData.summonSantaGiftBox !== 'function') return 'inactive';
    const res = this.hubData.summonSantaGiftBox((x, y, z, col, cnt) => this.spawnBurst(x, y, z, col, cnt));
    if (this.mode === 'hub') {
      this._proxAcc = 0.2;
      this._updateProximityUI();
    }
    return res;
  }

  bounceSantaGiftBox() {
    if (!this.hubData || typeof this.hubData.bounceSummonedGiftBox !== 'function') return false;
    return this.hubData.bounceSummonedGiftBox((x, y, z, col, cnt) => this.spawnBurst(x, y, z, col, cnt));
  }

  playSantaGreetReaction() {
    if (!this.hubData || typeof this.hubData.playSantaGreetReaction !== 'function') return;
    this.hubData.playSantaGreetReaction((x, y, z, col, cnt) => this.spawnBurst(x, y, z, col, cnt));
  }

  dismissSantaGiftBox(withCelebration = false) {
    if (!this.hubData || typeof this.hubData.dismissSantaGiftBox !== 'function') return;
    this.hubData.dismissSantaGiftBox(!!withCelebration, (x, y, z, col, cnt) => this.spawnBurst(x, y, z, col, cnt));
    if (this.mode === 'hub') {
      this._proxAcc = 0.2;
      this._updateProximityUI();
    }
    if (this.paused && !this.suspended) this.renderOnce();
  }

  isInArcade() {
    return this.mode === 'arcade' && !!(this.arcade && this.arcade.isActive());
  }

  isInPlayground() {
    return this.mode === 'playground';
  }

  isInPlaygroundArena() {
    return this.mode === 'playground_arena' && !!(this.arenaManager && this.arenaManager.isActive());
  }

  refreshHero(equipped, changedSlot) {
    WorldApp.state.sync3DUnequipRuntime();
    if (this.heroRig) {
      this.heroRig.applyEquipped(equipped, changedSlot || null);
    }
    if (this.paused) this.renderOnce();
  }

  updateWeaponMiningPower(newMaxHits) {
    if (!this.dungeonData) return;
    const mh = Math.max(1, Number(newMaxHits) || 6);
    for (const node of this.dungeonData.nodes) {
      if (node.isMonster) continue;
      if (node.phase === 'rock') {
        const untouched = node.hitsLeft === node.maxHits;
        node.maxHits = mh;
        node.hitsLeft = untouched ? mh : Math.max(1, Math.min(node.hitsLeft, mh));
      } else {
        node.maxHits = mh;
      }
    }
    if (this.cb.onNodesChanged) this.cb.onNodesChanged(this.exportNodesState());
  }

  exportNodesState() {
    if (!this.dungeonData) return [];
    return this.dungeonData.nodes.map((n) => {
      if (n.isMonster) {
        return {
          isMonster: true,
          phase: n.phase,
          hp: n.hp,
          maxHp: n.maxHp,
          hitsLeft: n.hp,
          maxHits: n.maxHp,
          damaged: n.phase === 'rock' && n.hp < n.maxHp
        };
      }
      return {
        phase: n.phase,
        hitsLeft: n.hitsLeft,
        maxHits: n.maxHits,
        damaged: n.phase === 'rock' && n.hitsLeft < n.maxHits
      };
    });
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

  _disposeDungeonData() {
    if (!this.dungeonData) return;
    this.scene.remove(this.dungeonData.group);
    disposeObject3D(this.dungeonData.group);
    this.dungeonData = null;
  }

  _disposeStadiumData() {
    if (!this.stadiumData) return;
    this.scene.remove(this.stadiumData.group);
    disposeObject3D(this.stadiumData.group);
    this.stadiumData = null;
  }

  _disposePlaygroundData() {
    if (this.arenaManager && this.arenaManager.isActive()) {
      this.arenaManager.stop();
    }
    this._arenaSwipePointer = null;
    this.camera.fov = 48;
    this.camera.far = 130;
    this.camera.updateProjectionMatrix();
    this.exitHeroPlaygroundItem(true);
    this.playgroundBuildMode = false;
    this._pgDragPointer = null;
    if (this.playgroundPets) {
      if (this.playgroundPets.group) this.scene.remove(this.playgroundPets.group);
      if (typeof this.playgroundPets.dispose === 'function') this.playgroundPets.dispose();
      this.playgroundPets = null;
    }
    if (this.playgroundData) {
      if (typeof this.playgroundData.dispose === 'function') this.playgroundData.dispose();
      else disposeObject3D(this.playgroundData.group);
      this.scene.remove(this.playgroundData.group);
      this.playgroundData = null;
    }
  }

  _disposePokemonBattleStage() {
    if (!this.pokemonBattleStage) return;
    this.pokemonBattleStage.dispose();
    this.pokemonBattleStage = null;
    const shell = document.getElementById('game-shell');
    if (shell) shell.classList.remove('is-pokemon-battle');
    this.camera.clearViewOffset();
    this.camera.fov = 48;
    const w = Math.max(240, this.container.clientWidth || window.innerWidth);
    const h = Math.max(240, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    if (this._battleSavedState) {
      const sv = this._battleSavedState;
      this.scene.background = sv.background;
      this.scene.fog = sv.fog;
      if (this.hemiLight) this.hemiLight.intensity = sv.hemiIntensity;
      if (this.sunLight) {
        this.sunLight.intensity = sv.sunIntensity;
        this.sunLight.position.copy(sv.sunPos);
      }
      this.playerPivot.visible = true;
      this.playerShadow.visible = true;
      this.guideArrow.visible = sv.guideVisible;
      this._battleSavedState = null;
    }
  }

  /* ===================== 포켓몬 야외 놀이터 모드 (mode='playground') ===================== */

  _attachPlaygroundPetsController(ControllerCtor) {
    if (!ControllerCtor || this.mode !== 'playground' || !this.playgroundData || this.playgroundPets) return;
    try {
      this.playgroundPets = new ControllerCtor({
        playgroundData: this.playgroundData,
        playerPivot: this.playerPivot,
        bounds: this.playgroundData.bounds,
        spawnBurst: (x, y, z, col, cnt) => this.spawnBurst(x, y, z, col, cnt)
      });
      if (this.playgroundPets && this.playgroundPets.group) {
        this.scene.add(this.playgroundPets.group);
      }
    } catch (err) {
      console.warn('PlaygroundPetsController init skipped:', err);
      this.playgroundPets = null;
    }
  }

  _ensurePlaygroundPetsLoaded() {
    if (this.playgroundPets || this.mode !== 'playground' || !this.playgroundData) return;
    if (WorldApp.PlaygroundPetsController) {
      this._attachPlaygroundPetsController(WorldApp.PlaygroundPetsController);
      return;
    }
    if (this._pgPetsLoading) return;
    this._pgPetsLoading = true;
    import('./world/playground-pets.js?v=20261225j')
      .then((mod) => {
        const Ctor = (mod && mod.PlaygroundPetsController) || WorldApp.PlaygroundPetsController;
        if (Ctor) this._attachPlaygroundPetsController(Ctor);
      })
      .catch(() => null)
      .finally(() => {
        this._pgPetsLoading = false;
      });
  }

  enterPlayground() {
    if (this.petCareActive) this.exitPetCareMode();
    if (this.arcade) this.arcade.stop();
    this._disposePokemonBattleStage();
    this._disposeDungeonData();
    this._disposeStadiumData();
    this._disposePlaygroundData();

    this.dismissSantaGiftBox(false);
    this.mode = 'playground';
    this.playgroundBuildMode = false;
    this.hubData.group.visible = false;
    if (this.hubPets) this.hubPets.setSceneMode('hidden');

    this.playgroundData = buildPlaygroundGroup();
    this.scene.add(this.playgroundData.group);
    this.scene.background = new THREE.Color(0x7DD3FC);
    this.scene.fog = new THREE.Fog(0xBAE6FD, 30, 72);
    this.guideArrow.visible = false;

    const sp = this.playgroundData.spawnPos || { x: 0, y: 0, z: 7.2 };
    this.resetPlayerPos(sp.x, sp.y, sp.z);
    this._ensurePlaygroundPetsLoaded();
    this._snapCamera();
    this._proxAcc = 0.2;
    this._updateProximityUI();
    if (this.paused) this.renderOnce();
  }

  enterPlaygroundArena(arenaMode, opts = {}) {
    if (!this.arenaManager) return false;
    if (this.mode !== 'playground' && this.mode !== 'playground_arena') {
      this.enterPlayground();
    }
    if (this.mode === 'playground_arena') {
      this.arenaManager.stop();
    }
    this.exitHeroPlaygroundItem(true);
    if (this.playgroundBuildMode) {
      this.playgroundBuildMode = false;
      if (this.playgroundData) {
        this.playgroundData.cancelDraft();
        this.playgroundData.setGridVisible(false);
      }
      if (this.cb.onPlaygroundBuildModeChange) this.cb.onPlaygroundBuildModeChange(false);
    }
    this._pgDragPointer = null;
    this._arenaSwipePointer = null;
    this.input.x = 0;
    this.input.z = 0;
    this.dragInput.x = 0;
    this.dragInput.z = 0;
    this.keys = {};

    if (this.playgroundData && this.playgroundData.group) {
      this.playgroundData.group.visible = false;
    }
    if (this.playgroundPets && this.playgroundPets.group) {
      this.playgroundPets.group.visible = false;
    }
    this.playerShadow.visible = false;
    this.guideArrow.visible = false;
    this.mode = 'playground_arena';

    this.arenaManager.start(arenaMode, opts);
    const camTgt = this.arenaManager.getCameraTargets();
    if (camTgt) {
      this.camera.fov = camTgt.fov || 52;
      this.camera.far = 240;
      this.camera.updateProjectionMatrix();
      this.camera.position.copy(camTgt.pos);
      this.camera.lookAt(camTgt.lookAt);
    }
    this.setPaused(false);
    return true;
  }

  exitPlaygroundArena() {
    if (this.arenaManager) this.arenaManager.stop();
    this._arenaSwipePointer = null;
    this.input.x = 0;
    this.input.z = 0;
    this.dragInput.x = 0;
    this.dragInput.z = 0;
    this.keys = {};

    this.camera.fov = 48;
    this.camera.far = 130;
    this.camera.updateProjectionMatrix();

    if (this.playgroundData) {
      this.mode = 'playground';
      if (this.playgroundData.group) this.playgroundData.group.visible = true;
      if (this.playgroundPets && this.playgroundPets.group) this.playgroundPets.group.visible = true;
      this.scene.background = new THREE.Color(0x7DD3FC);
      this.scene.fog = new THREE.Fog(0xBAE6FD, 30, 72);
      this.playerPivot.visible = true;
      this.playerShadow.visible = true;
      this.resetPlayerPos(0, 0, -8.6);
      this.playerPivot.rotation.set(0, 0, 0);
      this._snapCamera();
      this._proxAcc = 0.2;
      this._updateProximityUI();
      this.setPaused(false);
    } else {
      this.returnToHub();
    }
  }

  refreshPlaygroundFromStore() {
    if (this.mode !== 'playground' || !this.playgroundData) return;
    if (this.heroPlayState && !this.heroPlayState.isHouse) {
      const rt = this.playgroundData.getItemRuntime(this.heroPlayState.uid);
      if (!rt) this.exitHeroPlaygroundItem(true);
    }
    this.playgroundData.syncFromStore();
    if (this.playgroundPets && typeof this.playgroundPets.refreshFromState === 'function') {
      this.playgroundPets.refreshFromState();
    }
    this._updateProximityUI();
    if (this.paused && !this.suspended) this.renderOnce();
  }

  setPlaygroundBuildMode(flag) {
    if (this.mode !== 'playground' || !this.playgroundData) return false;
    const next = !!flag;
    if (next) {
      this.exitHeroPlaygroundItem(true);
    } else {
      this.playgroundData.cancelDraft();
      this._pgDragPointer = null;
      if (this.cb.onPlaygroundDraftChange) this.cb.onPlaygroundDraftChange(null);
    }
    this.playgroundBuildMode = next;
    this.playgroundData.setGridVisible(next);
    if (this.cb.onPlaygroundBuildModeChange) this.cb.onPlaygroundBuildModeChange(next);
    this._updateProximityUI();
    return next;
  }

  isPlaygroundBuildMode() {
    return this.mode === 'playground' && this.playgroundBuildMode;
  }

  beginPlaygroundPlaceDraft(itemId) {
    if (this.mode !== 'playground' || !this.playgroundData) return null;
    this.exitHeroPlaygroundItem(true);
    if (!this.playgroundBuildMode) {
      this.playgroundBuildMode = true;
      if (this.cb.onPlaygroundBuildModeChange) this.cb.onPlaygroundBuildModeChange(true);
    }
    const draft = this.playgroundData.beginPlaceDraft(itemId, this.camera, this.playerPivot.position);
    if (this.cb.onPlaygroundDraftChange) this.cb.onPlaygroundDraftChange(draft);
    this._updateProximityUI();
    return draft;
  }

  beginPlaygroundMoveDraft(uid) {
    if (this.mode !== 'playground' || !this.playgroundData) return null;
    this.exitHeroPlaygroundItem(true);
    if (!this.playgroundBuildMode) {
      this.playgroundBuildMode = true;
      if (this.cb.onPlaygroundBuildModeChange) this.cb.onPlaygroundBuildModeChange(true);
    }
    const draft = this.playgroundData.beginMoveDraft(uid);
    if (this.cb.onPlaygroundDraftChange) this.cb.onPlaygroundDraftChange(draft);
    this._updateProximityUI();
    return draft;
  }

  rotatePlaygroundDraft() {
    if (this.mode !== 'playground' || !this.playgroundData) return null;
    const draft = this.playgroundData.rotateDraft();
    if (draft && window.MathBank && window.MathBank.sound) {
      try { window.MathBank.sound.playPop(); } catch (_) {}
    }
    if (this.cb.onPlaygroundDraftChange) this.cb.onPlaygroundDraftChange(draft);
    return draft;
  }

  confirmPlaygroundDraft() {
    if (this.mode !== 'playground' || !this.playgroundData) return { ok: false, reason: 'not_in_playground' };
    const res = this.playgroundData.confirmDraft();
    if (res && res.ok) {
      this._pgDragPointer = null;
      this.spawnBurst(res.wx || 0, 0.55, res.wz || 0, 0x22C55E, 18);
      if (window.MathBank && window.MathBank.sound) {
        try { window.MathBank.sound.playCorrect(); } catch (_) {}
      }
      if (this.playgroundBuildMode) {
        this.playgroundData.setGridVisible(true);
      }
      if (this.playgroundPets && typeof this.playgroundPets.onLayoutChanged === 'function') {
        this.playgroundPets.onLayoutChanged();
      }
      if (this.cb.onPlaygroundDraftChange) this.cb.onPlaygroundDraftChange(null);
      if (this.cb.onPlaygroundChanged) this.cb.onPlaygroundChanged();
    } else if (this.cb.onToast) {
      const r = res && res.reason;
      if (r === 'portal_zone') this.cb.onToast('🚫 귀환 포털 앞에는 기구를 놓을 수 없어요!');
      else if (r === 'house_zone') this.cb.onToast('🚫 포켓몬 집 자리에는 기구를 놓을 수 없어요!');
      else if (r === 'overlap') this.cb.onToast('🚫 다른 기구와 겹쳐 있어요! 빈 잔디로 옮겨 주세요.');
      else this.cb.onToast('🚫 이곳에는 배치할 수 없어요!');
    }
    this._updateProximityUI();
    return res;
  }

  cancelPlaygroundDraft() {
    if (this.mode !== 'playground' || !this.playgroundData) return false;
    const had = this.playgroundData.cancelDraft();
    this._pgDragPointer = null;
    if (this.playgroundBuildMode) {
      this.playgroundData.setGridVisible(true);
    }
    if (this.cb.onPlaygroundDraftChange) this.cb.onPlaygroundDraftChange(null);
    this._updateProximityUI();
    return had;
  }

  storePlaygroundDraftToBag() {
    if (this.mode !== 'playground' || !this.playgroundData) return { ok: false };
    const res = this.playgroundData.storeDraftToBag();
    this._pgDragPointer = null;
    if (this.playgroundBuildMode) {
      this.playgroundData.setGridVisible(true);
    }
    if (res && res.ok) {
      if (this.playgroundPets && typeof this.playgroundPets.onLayoutChanged === 'function') {
        this.playgroundPets.onLayoutChanged();
      }
      if (this.cb.onPlaygroundChanged) this.cb.onPlaygroundChanged();
    }
    if (this.cb.onPlaygroundDraftChange) this.cb.onPlaygroundDraftChange(null);
    this._updateProximityUI();
    return res;
  }

  getPlaygroundDraftState() {
    return (this.playgroundData && this.playgroundData.getDraftState) ? this.playgroundData.getDraftState() : null;
  }

  /* ---------- 영웅 캐릭터 놀이기구 9종 탑승·상호작용 ---------- */

  _resetHeroRigLimbs() {
    if (!this.heroRig) return;
    if (this.heroRig.legL) this.heroRig.legL.rotation.x = 0;
    if (this.heroRig.legR) this.heroRig.legR.rotation.x = 0;
    if (this.heroRig.armL) this.heroRig.armL.rotation.x = 0;
    if (this.heroRig.armR) this.heroRig.armR.rotation.x = 0;
    if (this.heroRig.bodyBounce) {
      this.heroRig.bodyBounce.position.y = 0;
      this.heroRig.bodyBounce.rotation.x = 0;
    }
    this.playerPivot.rotation.x = 0;
    this.playerPivot.rotation.z = 0;
  }

  startHeroPlaygroundItem(uid) {
    if (this.mode !== 'playground' || !this.playgroundData || this.playgroundBuildMode) return false;
    if (this.heroPlayState && this.heroPlayState.uid === uid) return true;
    this.exitHeroPlaygroundItem(true);

    const claimed = this.playgroundData.claimItemSlot(uid, 'hero');
    if (!claimed) {
      if (this.cb.onToast) this.cb.onToast('🎈 친구들이 가득 타고 있어요! 잠시 뒤 타 보자!');
      return false;
    }

    const inter = (claimed.itemDef && claimed.itemDef.interaction) || {};
    const type = inter.type || 'sit';
    this.heroPlayState = {
      uid: claimed.uid,
      itemId: claimed.itemId,
      itemDef: claimed.itemDef,
      slot: claimed,
      meta: claimed.meta,
      animParts: claimed.animParts,
      type,
      t: 0,
      lastBurstT: 0,
      savedExitX: this.playerPivot.position.x,
      savedExitZ: this.playerPivot.position.z
    };

    this.velY = 0;
    this.grounded = true;
    this.spawnBurst(claimed.x, claimed.y + 0.4, claimed.z, claimed.itemDef.accentColor || 0xFACC15, 10);
    if (window.MathBank && window.MathBank.sound) {
      try { window.MathBank.sound.playPop(); } catch (_) {}
    }
    this._updateProximityUI();
    return true;
  }

  startHeroHouseRest() {
    if (this.mode !== 'playground' || !this.playgroundData || this.playgroundBuildMode) return false;
    if (this.heroPlayState && this.heroPlayState.isHouse) return true;
    this.exitHeroPlaygroundItem(true);

    const slot = this.playgroundData.claimHouseRestSlot ? this.playgroundData.claimHouseRestSlot('hero') : null;
    if (!slot) return false;

    this.heroPlayState = {
      isHouse: true,
      uid: '__house__',
      itemId: 'pokemon_house',
      itemDef: { name: '포켓몬 집', accentColor: 0xFACC15, interaction: { type: 'lounge', surfaceY: slot.y } },
      slot,
      meta: { wx: slot.houseWx, wz: slot.houseWz, fw: 3.6, fd: 3.5, exitPos: slot.doorPos },
      animParts: null,
      type: 'lounge',
      t: 0,
      lastBurstT: 0,
      savedExitX: slot.doorPos ? slot.doorPos.x : this.playerPivot.position.x,
      savedExitZ: slot.doorPos ? slot.doorPos.z : this.playerPivot.position.z
    };

    this.velY = 0;
    this.grounded = true;
    this.spawnBurst(slot.x, slot.y + 0.45, slot.z, 0xFACC15, 10);
    if (window.MathBank && window.MathBank.sound) {
      try { window.MathBank.sound.playPop(); } catch (_) {}
    }
    this._updateProximityUI();
    return true;
  }

  exitHeroPlaygroundItem(silent = false) {
    if (!this.heroPlayState) return false;
    const st = this.heroPlayState;
    this.heroPlayState = null;

    if (this.playgroundData) {
      this.playgroundData.releaseItemSlot(st.uid, 'hero');
    }
    this._resetHeroRigLimbs();

    let ex = st.savedExitX;
    let ez = st.savedExitZ;
    if (st.type === 'slide' && st.meta && st.meta.exitPos) {
      ex = st.meta.exitPos.x;
      ez = st.meta.exitPos.z;
    } else if (st.meta) {
      // 기구 바깥쪽 안전 좌표로 살짝 이동 (충돌 박스 끼임 방지)
      const dx = ex - st.meta.wx;
      const dz = ez - st.meta.wz;
      const dist = Math.hypot(dx, dz);
      const safeDist = Math.max(st.meta.fw, st.meta.fd) * 0.5 + 0.65;
      if (dist < safeDist) {
        if (dist > 0.05) {
          ex = st.meta.wx + (dx / dist) * safeDist;
          ez = st.meta.wz + (dz / dist) * safeDist;
        } else {
          ex = st.meta.wx;
          ez = st.meta.wz + safeDist;
        }
      }
    }

    const lim = (this.playgroundData && this.playgroundData.bounds) || 11.4;
    this.playerPivot.position.set(
      Math.max(-lim, Math.min(lim, ex)),
      0,
      Math.max(-lim, Math.min(lim, ez))
    );
    this.velY = 0;
    this.grounded = true;
    if (!silent) this._updateProximityUI();
    return true;
  }

  _updateHeroPlaygroundRide(dt, elapsed) {
    const st = this.heroPlayState;
    if (!st || !this.playgroundData) return;

    if (!st.isHouse) {
      const rt = this.playgroundData.getItemRuntime(st.uid);
      if (!rt || !rt.built || !rt.built.group.visible) {
        this.exitHeroPlaygroundItem();
        return;
      }
    }

    st.t += dt;
    const slot = st.slot;
    const inter = (st.itemDef && st.itemDef.interaction) || {};
    const rig = this.heroRig;

    if (st.type === 'bounce') {
      const surfaceY = inter.surfaceY || 0.44;
      const jumpH = inter.jumpHeight || 1.35;
      const s = Math.sin(st.t * 4.8);
      const yOff = Math.abs(s) * jumpH;
      this.playerPivot.position.set(slot.x, surfaceY + yOff, slot.z);
      this.playerPivot.rotation.y = slot.faceAngle + Math.sin(st.t * 1.4) * 0.35;
      this.playerShadow.visible = true;
      this.playerShadow.position.set(slot.x, surfaceY + 0.03, slot.z);
      this.playerShadow.scale.setScalar(Math.max(0.4, 1 - yOff * 0.32));

      rig.update(dt);
      if (rig.armL) rig.armL.rotation.x = -2.2 + Math.abs(s) * 0.6;
      if (rig.armR) rig.armR.rotation.x = -2.2 + Math.abs(s) * 0.6;
      if (rig.legL) rig.legL.rotation.x = Math.abs(s) * 0.45;
      if (rig.legR) rig.legR.rotation.x = -Math.abs(s) * 0.45;

      if (Math.abs(s) < 0.14 && st.t - st.lastBurstT > 0.55) {
        st.lastBurstT = st.t;
        this.spawnBurst(slot.x, surfaceY + 0.08, slot.z, 0x38BDF8, 6);
        if (window.MythRPG && window.MythRPG.audio) window.MythRPG.audio.playJump();
      }
      return;
    }

    if (st.type === 'slide' && st.meta && st.meta.climbStart && st.meta.topPos && st.meta.slideEnd && st.meta.exitPos) {
      const pClimb = st.meta.climbStart;
      const pTop = st.meta.topPos;
      const pEnd = st.meta.slideEnd;
      const pExit = st.meta.exitPos;
      const faceFwd = st.meta.rotRad;
      rig.update(dt);

      if (st.t < 1.35) {
        const u = st.t / 1.35;
        this.playerPivot.position.set(
          pClimb.x + (pTop.x - pClimb.x) * u,
          pClimb.y + (pTop.y - pClimb.y) * u,
          pClimb.z + (pTop.z - pClimb.z) * u
        );
        this.playerPivot.rotation.y = faceFwd;
        const sw = Math.sin(st.t * 14);
        if (rig.legL) rig.legL.rotation.x = sw * 0.65;
        if (rig.legR) rig.legR.rotation.x = -sw * 0.65;
        if (rig.armL) rig.armL.rotation.x = -sw * 0.55;
        if (rig.armR) rig.armR.rotation.x = sw * 0.55;
      } else if (st.t < 1.68) {
        this.playerPivot.position.set(pTop.x, pTop.y, pTop.z);
        this.playerPivot.rotation.y = faceFwd;
        if (rig.armL) rig.armL.rotation.x = -1.9;
        if (rig.armR) rig.armR.rotation.x = -1.9;
      } else if (st.t < 2.9) {
        const u = (st.t - 1.68) / 1.22;
        const ease = u * u * (3 - 2 * u);
        this.playerPivot.position.set(
          pTop.x + (pEnd.x - pTop.x) * ease,
          pTop.y + (pEnd.y - pTop.y) * ease,
          pTop.z + (pEnd.z - pTop.z) * ease
        );
        this.playerPivot.rotation.y = faceFwd;
        this.playerPivot.rotation.x = -0.35;
        if (rig.legL) rig.legL.rotation.x = -1.1;
        if (rig.legR) rig.legR.rotation.x = -1.1;
        if (rig.armL) rig.armL.rotation.x = -2.1;
        if (rig.armR) rig.armR.rotation.x = -2.1;
      } else if (st.t < 3.35) {
        const u = (st.t - 2.9) / 0.45;
        this.playerPivot.position.set(
          pEnd.x + (pExit.x - pEnd.x) * u,
          pEnd.y * (1 - u) + Math.sin(u * Math.PI) * 0.25,
          pEnd.z + (pExit.z - pEnd.z) * u
        );
        this.playerPivot.rotation.y = faceFwd;
        this.playerPivot.rotation.x = 0;
      } else {
        this.spawnBurst(pExit.x, 0.45, pExit.z, 0xFACC15, 14);
        this.exitHeroPlaygroundItem();
        this.heroRig.playAnim('cheer', 0.65);
        return;
      }
      this.playerShadow.visible = true;
      this.playerShadow.position.set(this.playerPivot.position.x, 0.04, this.playerPivot.position.z);
      this.playerShadow.scale.setScalar(Math.max(0.45, 1 - this.playerPivot.position.y * 0.28));
      return;
    }

    if (st.type === 'swing') {
      const seatIdx = typeof slot.seatIndex === 'number' ? slot.seatIndex : 0;
      const pivots = st.animParts && st.animParts.seatPivots;
      const pivot = pivots && pivots[seatIdx];
      const drop = inter.seatDrop || 1.56;
      if (pivot) {
        pivot.updateMatrixWorld(true);
        _tmpVec3.set(0, -drop + 0.06, 0);
        pivot.localToWorld(_tmpVec3);
        this.playerPivot.position.copy(_tmpVec3);
        const angle = (st.animParts.seatAngles && st.animParts.seatAngles[seatIdx]) || 0;
        this.playerPivot.rotation.y = slot.faceAngle;
        this.playerPivot.rotation.x = angle * 0.55;
      } else {
        this.playerPivot.position.set(slot.x, slot.y, slot.z);
        this.playerPivot.rotation.y = slot.faceAngle;
      }
      this.playerShadow.visible = true;
      this.playerShadow.position.set(this.playerPivot.position.x, 0.04, this.playerPivot.position.z);
      this.playerShadow.scale.setScalar(0.75);

      rig.update(dt);
      if (rig.legL) rig.legL.rotation.x = -1.15;
      if (rig.legR) rig.legR.rotation.x = -1.15;
      if (rig.armL) rig.armL.rotation.x = -0.75;
      if (rig.armR) rig.armR.rotation.x = -0.75;
      return;
    }

    if (st.type === 'seesaw') {
      const seatIdx = typeof slot.seatIndex === 'number' ? slot.seatIndex : 0;
      const anchors = st.animParts && st.animParts.seatAnchors;
      const anchor = anchors && anchors[seatIdx];
      if (anchor) {
        anchor.updateMatrixWorld(true);
        _tmpVec3.set(0, -0.04, 0);
        anchor.localToWorld(_tmpVec3);
        this.playerPivot.position.copy(_tmpVec3);
      } else {
        this.playerPivot.position.set(slot.x, slot.y - 0.04, slot.z);
      }
      this.playerPivot.rotation.y = slot.faceAngle;
      this.playerPivot.rotation.x = 0;
      this.playerShadow.visible = true;
      this.playerShadow.position.set(this.playerPivot.position.x, 0.04, this.playerPivot.position.z);
      this.playerShadow.scale.setScalar(Math.max(0.5, 0.9 - this.playerPivot.position.y * 0.25));

      rig.update(dt);
      if (rig.legL) rig.legL.rotation.x = -1.15;
      if (rig.legR) rig.legR.rotation.x = -1.15;
      if (rig.armL) rig.armL.rotation.x = -0.9;
      if (rig.armR) rig.armR.rotation.x = -0.9;

      if (st.t - st.lastBurstT > 1.5) {
        st.lastBurstT = st.t;
        this.spawnBurst(this.playerPivot.position.x, this.playerPivot.position.y + 0.35, this.playerPivot.position.z, 0xF97316, 6);
      }
      return;
    }

    if (st.type === 'spin') {
      const seatIdx = typeof slot.seatIndex === 'number' ? slot.seatIndex : 0;
      const anchors = st.animParts && st.animParts.seatAnchors;
      const anchor = anchors && anchors[seatIdx];
      const spinAng = (st.animParts && st.animParts.spinAngle) || 0;
      if (anchor) {
        anchor.updateMatrixWorld(true);
        _tmpVec3.set(0, -0.04, 0);
        anchor.localToWorld(_tmpVec3);
        this.playerPivot.position.copy(_tmpVec3);
      } else {
        this.playerPivot.position.set(slot.x, slot.y, slot.z);
      }
      this.playerPivot.rotation.y = slot.faceAngle + spinAng;
      this.playerPivot.rotation.x = -0.08;
      this.playerShadow.visible = true;
      this.playerShadow.position.set(this.playerPivot.position.x, 0.29, this.playerPivot.position.z);
      this.playerShadow.scale.setScalar(0.82);

      rig.update(dt);
      if (rig.legL) rig.legL.rotation.x = -1.1;
      if (rig.legR) rig.legR.rotation.x = -1.1;
      if (rig.armL) rig.armL.rotation.x = -1.25;
      if (rig.armR) rig.armR.rotation.x = -1.25;

      if (st.t - st.lastBurstT > 1.25) {
        st.lastBurstT = st.t;
        const cols = [0x8B5CF6, 0x38BDF8, 0xFACC15, 0xF472B6];
        this.spawnBurst(this.playerPivot.position.x, this.playerPivot.position.y + 0.35, this.playerPivot.position.z, cols[Math.floor(elapsed * 3) % cols.length], 6);
      }
      return;
    }

    if (st.type === 'rock') {
      const anchor = st.animParts && st.animParts.seatAnchor;
      const rockAng = (st.animParts && st.animParts.rockAngle) || 0;
      if (anchor) {
        anchor.updateMatrixWorld(true);
        _tmpVec3.set(0, -0.04, 0);
        anchor.localToWorld(_tmpVec3);
        this.playerPivot.position.copy(_tmpVec3);
      } else {
        this.playerPivot.position.set(slot.x, slot.y, slot.z);
      }
      this.playerPivot.rotation.y = slot.faceAngle;
      this.playerPivot.rotation.x = rockAng * 0.65;
      this.playerShadow.visible = true;
      this.playerShadow.position.set(this.playerPivot.position.x, 0.09, this.playerPivot.position.z);
      this.playerShadow.scale.setScalar(0.75);

      rig.update(dt);
      if (rig.legL) rig.legL.rotation.x = -0.95;
      if (rig.legR) rig.legR.rotation.x = -0.95;
      if (rig.armL) rig.armL.rotation.x = -1.0;
      if (rig.armR) rig.armR.rotation.x = -1.0;

      if (st.t - st.lastBurstT > 1.35) {
        st.lastBurstT = st.t;
        this.spawnBurst(this.playerPivot.position.x, this.playerPivot.position.y + 0.4, this.playerPivot.position.z, 0xFACC15, 6);
      }
      return;
    }

    if (st.type === 'carousel') {
      const seatIdx = typeof slot.seatIndex === 'number' ? slot.seatIndex : 0;
      const anchors = st.animParts && st.animParts.seatAnchors;
      const anchor = anchors && anchors[seatIdx];
      const spinAng = (st.animParts && st.animParts.spinAngle) || 0;
      if (anchor) {
        anchor.updateMatrixWorld(true);
        _tmpVec3.set(0, -0.04, 0);
        anchor.localToWorld(_tmpVec3);
        this.playerPivot.position.copy(_tmpVec3);
      } else {
        this.playerPivot.position.set(slot.x, slot.y, slot.z);
      }
      this.playerPivot.rotation.y = slot.faceAngle + spinAng;
      this.playerPivot.rotation.x = 0;
      this.playerShadow.visible = true;
      this.playerShadow.position.set(this.playerPivot.position.x, 0.31, this.playerPivot.position.z);
      this.playerShadow.scale.setScalar(Math.max(0.45, 0.88 - (this.playerPivot.position.y - 0.31) * 0.25));

      rig.update(dt);
      if (rig.legL) rig.legL.rotation.x = -0.95;
      if (rig.legR) rig.legR.rotation.x = -0.95;
      if (rig.armL) rig.armL.rotation.x = -0.92;
      if (rig.armR) rig.armR.rotation.x = -0.92;

      if (st.t - st.lastBurstT > 1.45) {
        st.lastBurstT = st.t;
        const cols = [0xEC4899, 0xFACC15, 0x38BDF8, 0xFFFFFF];
        this.spawnBurst(this.playerPivot.position.x, this.playerPivot.position.y + 0.45, this.playerPivot.position.z, cols[Math.floor(elapsed * 2) % cols.length], 6);
      }
      return;
    }

    if (st.type === 'swim') {
      const baseY = inter.surfaceY || 0.24;
      const bob = Math.sin(st.t * 4.4) * 0.12;
      this.playerPivot.position.set(slot.x, baseY + bob, slot.z);
      this.playerPivot.rotation.y = slot.faceAngle + Math.sin(st.t * 1.9) * 0.45;
      this.playerShadow.visible = false;

      rig.update(dt);
      if (rig.armL) rig.armL.rotation.x = -1.6 + Math.sin(st.t * 7.2) * 0.45;
      if (rig.armR) rig.armR.rotation.x = -1.6 - Math.sin(st.t * 7.2) * 0.45;
      if (rig.legL) rig.legL.rotation.x = -0.8;
      if (rig.legR) rig.legR.rotation.x = -0.8;

      if (st.t - st.lastBurstT > 1.25) {
        st.lastBurstT = st.t;
        const cols = [0xEC4899, 0xFACC15, 0x38BDF8, 0x4ADE80];
        this.spawnBurst(slot.x, baseY + 0.35, slot.z, cols[Math.floor(elapsed * 3) % cols.length], 5);
      }
      return;
    }

    if (st.type === 'sit') {
      this.playerPivot.position.set(slot.x, slot.y - 0.1, slot.z);
      this.playerPivot.rotation.y = slot.faceAngle;
      this.playerShadow.visible = true;
      this.playerShadow.position.set(slot.x, 0.04, slot.z);
      this.playerShadow.scale.setScalar(0.85);

      rig.update(dt);
      if (rig.legL) rig.legL.rotation.x = -1.2;
      if (rig.legR) rig.legR.rotation.x = -1.2;
      if (rig.armL) rig.armL.rotation.x = -0.25 + Math.sin(st.t * 2.2) * 0.08;
      if (rig.armR) rig.armR.rotation.x = -0.25 - Math.sin(st.t * 2.2) * 0.08;
      return;
    }

    // lounge
    const baseY = inter.surfaceY || 0.06;
    this.playerPivot.position.set(slot.x, baseY, slot.z);
    this.playerPivot.rotation.y = slot.faceAngle + Math.sin(st.t * 1.5) * 0.25;
    this.playerShadow.visible = true;
    this.playerShadow.position.set(slot.x, baseY + 0.02, slot.z);
    this.playerShadow.scale.setScalar(0.95);
    rig.update(dt);
    if (rig.legL) rig.legL.rotation.x = -1.05;
    if (rig.legR) rig.legR.rotation.x = -1.05;
    if (rig.armL) rig.armL.rotation.x = -0.6 + Math.sin(st.t * 3.2) * 0.22;
    if (rig.armR) rig.armR.rotation.x = -0.6 - Math.sin(st.t * 3.2) * 0.22;
  }

  enterPokemonBattleArena(opts = {}) {
    if (this.petCareActive) this.exitPetCareMode();
    if (this.mode === 'pokemon_battle') {
      this._disposePokemonBattleStage();
    }
    this.setSuspended(false);
    this.setPaused(false);

    this._battleSavedState = {
      prevMode: this.mode,
      background: this.scene.background,
      fog: this.scene.fog,
      hemiIntensity: this.hemiLight ? this.hemiLight.intensity : 0.85,
      sunIntensity: this.sunLight ? this.sunLight.intensity : 1.35,
      sunPos: this.sunLight ? this.sunLight.position.clone() : new THREE.Vector3(14, 24, 16),
      guideVisible: this.guideArrow.visible
    };

    if (this.mode === 'hub') this.dismissSantaGiftBox(false);
    if (this.hubData) this.hubData.group.visible = false;
    if (this.hubPets) this.hubPets.setSceneMode('hidden');
    if (this.dungeonData) this.dungeonData.group.visible = false;
    if (this.stadiumData) this.stadiumData.group.visible = false;
    if (this.playgroundData) this.playgroundData.group.visible = false;
    this.playerPivot.visible = false;
    this.playerShadow.visible = false;
    this.guideArrow.visible = false;

    this.scene.background = new THREE.Color(0x0F172A);
    this.scene.fog = new THREE.Fog(0x1E293B, 18, 48);
    if (this.hemiLight) this.hemiLight.intensity = 1.15;
    if (this.sunLight) {
      this.sunLight.intensity = 1.55;
      this.sunLight.position.set(8, 16, 12);
    }

    this.mode = 'pokemon_battle';
    const shell = document.getElementById('game-shell');
    if (shell) shell.classList.add('is-pokemon-battle');

    this.pokemonBattleStage = new PokemonBattleArenaStage(this.scene, this.camera, this.renderer, opts);
    this.clock.getDelta();
  }

  exitPokemonBattleArena() {
    if (this.mode !== 'pokemon_battle' && !this.pokemonBattleStage) return;
    const prevMode = (this._battleSavedState && this._battleSavedState.prevMode) || 'pokemon';
    this._disposePokemonBattleStage();
    this.mode = prevMode;
    if (prevMode === 'hub' && this.hubData) {
      this.hubData.group.visible = true;
      this.refreshChristmasTheme();
    }
    if (this.hubPets) {
      if (prevMode === 'hub') {
        this.hubPets.setSceneMode('hub');
        this.hubPets.refreshFromState();
      } else if (prevMode === 'mountain' || prevMode === 'desert') {
        this.hubPets.setSceneMode('dungeon', this.playerPivot.position, this.dungeonData ? this.dungeonData.bounds : undefined);
      } else if (prevMode === 'pokemon') {
        this.hubPets.setSceneMode('stadium', this.playerPivot.position, this.stadiumData ? this.stadiumData.bounds : undefined);
      } else {
        this.hubPets.setSceneMode('hidden');
      }
    }
    if ((prevMode === 'mountain' || prevMode === 'desert') && this.dungeonData) this.dungeonData.group.visible = true;
    if (prevMode === 'pokemon' && this.stadiumData) this.stadiumData.group.visible = true;
    if (prevMode === 'playground' && this.playgroundData) this.playgroundData.group.visible = true;
    this.setPaused(false);
    this._snapCamera();
  }

  isInPokemonBattle() {
    return this.mode === 'pokemon_battle';
  }

  playPokemonBattleAttack(opts) {
    if (this.pokemonBattleStage) this.pokemonBattleStage.playAttack(opts);
  }

  playPokemonBattleCapture(opts) {
    if (this.pokemonBattleStage) this.pokemonBattleStage.playCapture(opts);
  }

  getPokemonBattleScreenPos(target, yOffset) {
    if (this.pokemonBattleStage) return this.pokemonBattleStage.getProjectedScreenPos(target, yOffset);
    return { x: window.innerWidth * 0.65, y: window.innerHeight * 0.28 };
  }

  enterMountainDungeon(rockCount, hitsPerRock, savedNodesState, waveType = 'static') {
    if (this.petCareActive) this.exitPetCareMode();
    if (this.arcade) this.arcade.stop();
    this._disposePokemonBattleStage();
    this._disposePlaygroundData();
    this.dismissSantaGiftBox(false);
    this.mode = 'mountain';
    this.hubData.group.visible = false;
    this._disposeDungeonData();
    this._disposeStadiumData();
    this.dungeonData = buildDungeonGroup('mountain', rockCount || 15, hitsPerRock || 6, savedNodesState || null, waveType || 'static');
    this.scene.add(this.dungeonData.group);
    this.scene.background = new THREE.Color(0x93C5FD);
    this.scene.fog = new THREE.Fog(0xBAE6FD, 30, 72);
    this.guideArrow.visible = true;
    this.resetPlayerPos(0, 0, 12.6);
    if (this.hubPets) {
      this.hubPets.setSceneMode('dungeon', this.playerPivot.position, this.dungeonData ? this.dungeonData.bounds : undefined);
    }
    this._snapCamera();
    if (this.paused) this.renderOnce();
  }

  enterDesertDungeon(rockCount, hitsPerRock, waveType = 'static') {
    if (this.petCareActive) this.exitPetCareMode();
    if (this.arcade) this.arcade.stop();
    this._disposePokemonBattleStage();
    this._disposePlaygroundData();
    this.dismissSantaGiftBox(false);
    this.mode = 'desert';
    this.hubData.group.visible = false;
    this._disposeDungeonData();
    this._disposeStadiumData();
    this.dungeonData = buildDungeonGroup('desert', rockCount || 15, hitsPerRock || 6, null, waveType || 'static');
    this.scene.add(this.dungeonData.group);
    this.scene.background = new THREE.Color(0xFDE68A);
    this.scene.fog = new THREE.Fog(0xFEF3C7, 30, 74);
    this.guideArrow.visible = true;
    this.resetPlayerPos(0, 0, 12.6);
    if (this.hubPets) {
      this.hubPets.setSceneMode('dungeon', this.playerPivot.position, this.dungeonData ? this.dungeonData.bounds : undefined);
    }
    this._snapCamera();
    if (this.paused) this.renderOnce();
  }

  enterPokemonStadium(cycleState) {
    if (this.petCareActive) this.exitPetCareMode();
    if (this.arcade) this.arcade.stop();
    this._disposePokemonBattleStage();
    this._disposePlaygroundData();
    this.dismissSantaGiftBox(false);
    this.mode = 'pokemon';
    this.hubData.group.visible = false;
    this._disposeDungeonData();
    this._disposeStadiumData();
    this.stadiumData = buildStadiumGroup(cycleState || null);
    this.scene.add(this.stadiumData.group);
    this.scene.background = new THREE.Color(0x60A5FA);
    this.scene.fog = new THREE.Fog(0xBAE6FD, 30, 72);
    this.guideArrow.visible = true;
    this.resetPlayerPos(0, 0, 8.6);
    if (this.hubPets) {
      this.hubPets.setSceneMode('stadium', this.playerPivot.position, this.stadiumData ? this.stadiumData.bounds : undefined);
    }
    this._snapCamera();
    if (this.paused) this.renderOnce();
  }

  syncPokemonStadium(cycleState) {
    if (this.stadiumData && this.stadiumData.syncCycle) {
      this.stadiumData.syncCycle(cycleState || null);
    }
  }

  isInPokemonStadium() {
    return this.mode === 'pokemon' || this.mode === 'pokemon_battle';
  }

  enterArcadeGame(gameId) {
    if (this.petCareActive) this.exitPetCareMode();
    this._disposePokemonBattleStage();
    this._disposePlaygroundData();
    this.dismissSantaGiftBox(false);
    this.hubData.group.visible = false;
    if (this.hubPets) this.hubPets.setSceneMode('hidden');
    this._disposeDungeonData();
    this._disposeStadiumData();
    this.mode = 'arcade';
    this.scene.background = new THREE.Color(0x7DD3FC);
    this.scene.fog = new THREE.Fog(0xBAE6FD, 30, 72);
    if (this.arcade) this.arcade.start(gameId);
    this.setPaused(false);
    this._snapCamera();
  }

  returnToHub() {
    if (this.petCareActive) this.exitPetCareMode();
    if (this.arcade) this.arcade.stop();
    this._disposePokemonBattleStage();
    this._disposePlaygroundData();
    this.mode = 'hub';
    this._disposeDungeonData();
    this._disposeStadiumData();
    this.hubData.group.visible = true;
    if (this.hubPets) {
      this.hubPets.setSceneMode('hub');
      this.hubPets.refreshFromState();
    }
    this.refreshChristmasTheme({ clearBox: true });
    this.guideArrow.visible = false;
    this.resetPlayerPos(0, 0, 6.8);
    this._snapCamera();
    if (this.paused) this.renderOnce();
  }

  refreshHubPets() {
    if (this.hubPets) {
      this.hubPets.refreshFromState();
      if (this.petCareActive) this._computePetCareCameraTargets();
      if (this.paused && !this.suspended) this.renderOnce();
    }
  }

  playHubPetQuickTap() {
    if (this.hubPets) this.hubPets.playQuickTapReaction();
  }

  playHubPetReaction(growthTierUp, opts) {
    if (this.hubPets) return this.hubPets.playPetReaction(!!growthTierUp, opts);
    return 'spinJump';
  }

  setHubPetBathMode(flag) {
    if (this.hubPets && typeof this.hubPets.setBathMode === 'function') this.hubPets.setBathMode(!!flag);
  }

  setHubPetBathPhase(phase) {
    if (this.hubPets && typeof this.hubPets.setBathPhase === 'function') this.hubPets.setBathPhase(phase);
  }

  setHubPetBathFoam(progress) {
    if (this.hubPets && typeof this.hubPets.setBathFoam === 'function') this.hubPets.setBathFoam(progress);
  }

  playHubPetRinse(onDone) {
    if (this.hubPets && typeof this.hubPets.playBathRinse === 'function') this.hubPets.playBathRinse(onDone);
    else if (typeof onDone === 'function') setTimeout(onDone, 860);
  }

  playHubPetBath(growthTierUp) {
    if (this.hubPets && typeof this.hubPets.playBathReaction === 'function') this.hubPets.playBathReaction(!!growthTierUp);
  }

  throwHubFetchBall(onComplete) {
    if (!this.hubPets || this.mode !== 'hub') return false;
    if (this.petCareActive) this.exitPetCareMode();
    if (typeof this.hubPets.throwFetchBall !== 'function') return false;
    return this.hubPets.throwFetchBall(
      this.playerPivot ? this.playerPivot.position : null,
      this.playerPivot ? this.playerPivot.rotation.y : 0,
      onComplete
    );
  }

  playHubPetFeed(kind, growthTierUp, launchWorldPos) {
    if (!this.hubPets) return;
    const launchPos = launchWorldPos || (this.petCareActive ? this._getCareBerryLaunchWorldPos() : null);
    this.hubPets.playFeedReaction(kind, !!growthTierUp, launchPos);
  }

  playHubPoopClean(x, z) {
    if (this.hubPets) this.hubPets.playPoopCleanReaction(x, z);
  }

  playHubEggReaction(crackStage) {
    if (this.hubPets) this.hubPets.playEggWarmReaction(crackStage);
  }

  playHubEggHatch(onDone) {
    if (this.hubPets) this.hubPets.playEggHatch(onDone);
    else if (typeof onDone === 'function') onDone();
  }

  playHubEvolution(prevId, nextId, onDone) {
    if (this.hubPets) this.hubPets.playEvolutionCeremony(prevId, nextId, onDone);
    else if (typeof onDone === 'function') onDone();
  }

  playHubBondLevelUp() {
    if (this.hubPets) this.hubPets.playBondLevelUpReaction();
  }

  playHubRoamingReaction(pokemonId) {
    if (this.hubPets) this.hubPets.playRoamingReaction(pokemonId);
  }

  playHubTreasureDig(x, z) {
    if (this.hubPets) this.hubPets.playTreasureDigReaction(x, z);
  }

  dispose() {
    if (this.petCareActive) this.exitPetCareMode();
    this.setPaused(true);
    if (this.arcade) this.arcade.stop();
    this._disposePokemonBattleStage();
    this._disposePlaygroundData();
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
    if (this.renderer) {
      try { this.renderer.dispose(); } catch (_) {}
    }
  }

  _getParticleMat(colorHex) {
    if (!this.particleMats[colorHex]) {
      this.particleMats[colorHex] = toonMat(colorHex, { emissive: colorHex, emissiveIntensity: 0.3 });
    }
    return this.particleMats[colorHex];
  }

  spawnBurst(x, y, z, colorHex, count = 12) {
    const maxParticles = this.isMobile ? 42 : 96;
    const actualCount = this.isMobile ? Math.max(4, Math.round(count * 0.65)) : count;
    while (this.particles.length + actualCount > maxParticles && this.particles.length > 0) {
      const old = this.particles.shift();
      this.particleGroup.remove(old);
    }
    const m = this._getParticleMat(colorHex);
    for (let i = 0; i < actualCount; i++) {
      const p = new THREE.Mesh(this.particleGeo, m);
      p.position.set(x, y, z);
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.8 + Math.random() * 3.2;
      p.userData = {
        vx: Math.cos(ang) * spd,
        vy: 3.2 + Math.random() * 3.4,
        vz: Math.sin(ang) * spd,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.25
      };
      this.particleGroup.add(p);
      this.particles.push(p);
    }
  }

  hitMineNode(node) {
    if (!node || node.phase === 'done') return;

    const dx = node.x - this.playerPivot.position.x;
    const dz = node.z - this.playerPivot.position.z;
    this.playerPivot.rotation.y = Math.atan2(dx, dz);

    if (node.isMonster) {
      if (node.phase === 'rock') {
        this.heroRig.playAnim('attack', 0.32);
        const dmg = (WorldApp.state && WorldApp.state.getWeaponAttackPower)
          ? WorldApp.state.getWeaponAttackPower()
          : 1;
        const res = node.onHit
          ? node.onHit(this.playerPivot.position.x, this.playerPivot.position.z, dmg)
          : { knockedOut: false };
        this.spawnBurst(node.x, node.y + 0.9, node.z, node.accentColor || 0x38BDF8, 10);
        this.spawnBurst(node.x, node.y + 0.75, node.z, 0xFFFFFF, 7);
        if (window.MythRPG && window.MythRPG.audio) {
          const st = WorldApp.state.get();
          const isBare = !!st.unequipped.weapon || !st.equipped.weaponId;
          const w = !isBare && window.MythRPG.data ? window.MythRPG.data.getItem(st.equipped.weaponId) : null;
          window.MythRPG.audio.playAttack((w && w.effect) || 'slash');
        }
        if ((res && res.knockedOut) || node.phase === 'stele') {
          this.spawnBurst(node.x, node.y + 1.1, node.z, 0xFACC15, 18);
          if (window.MathBank && window.MathBank.sound) window.MathBank.sound.playPop();
        }
        if (this.cb.onNodesChanged) this.cb.onNodesChanged(this.exportNodesState());
      } else if (node.phase === 'stele') {
        if (this.cb.onOpenQuiz) this.cb.onOpenQuiz(node.index);
      }
      return;
    }

    if (node.phase === 'rock') {
      this.heroRig.playAnim('attack', 0.32);
      node.wobbleT = 1.0;
      node.hitsLeft -= 1;
      this.spawnBurst(node.x, node.y + 0.9, node.z, 0x38BDF8, 10);
      this.spawnBurst(node.x, node.y + 0.7, node.z, 0x94A3B8, 8);
      if (window.MythRPG && window.MythRPG.audio) {
        const st = WorldApp.state.get();
        const isBare = !!st.unequipped.weapon || !st.equipped.weaponId;
        const w = !isBare && window.MythRPG.data ? window.MythRPG.data.getItem(st.equipped.weaponId) : null;
        window.MythRPG.audio.playAttack((w && w.effect) || 'slash');
      }
      if (node.hitsLeft <= 0) {
        node.phase = 'dirt';
        node.hitsLeft = 1;
        node.rockGrp.visible = false;
        node.dirtGrp.visible = true;
        this.spawnBurst(node.x, node.y + 0.8, node.z, 0xFACC15, 16);
      }
      if (this.cb.onNodesChanged) this.cb.onNodesChanged(this.exportNodesState());
    } else if (node.phase === 'dirt') {
      this.heroRig.playAnim('attack', 0.30);
      node.wobbleT = 1.0;
      node.phase = 'stele';
      node.dirtGrp.visible = false;
      node.steleGrp.visible = true;
      this.spawnBurst(node.x, node.y + 0.7, node.z, 0xB45309, 14);
      this.spawnBurst(node.x, node.y + 1.1, node.z, 0xFEF08A, 12);
      if (window.MathBank && window.MathBank.sound) window.MathBank.sound.playPop();
      if (this.cb.onNodesChanged) this.cb.onNodesChanged(this.exportNodesState());
    } else if (node.phase === 'stele') {
      if (this.cb.onOpenQuiz) this.cb.onOpenQuiz(node.index);
    }
  }

  completeMineNode(nodeIndex) {
    if (!this.dungeonData) return;
    const node = this.dungeonData.nodes[nodeIndex];
    if (!node) return;
    node.phase = 'done';
    if (node.isMonster) {
      if (node.onComplete) node.onComplete();
      this.spawnBurst(node.x, node.y + 1.0, node.z, 0xFACC15, 22);
      this.spawnBurst(node.x, node.y + 1.25, node.z, 0xFEF08A, 12);
    } else {
      node.rockGrp.visible = false;
      node.dirtGrp.visible = false;
      node.steleGrp.visible = false;
      node.ring.visible = false;
      this.spawnBurst(node.x, node.y + 1.0, node.z, 0xFACC15, 22);
    }
    this.heroRig.playAnim('cheer', 0.75);

    const remain = this.dungeonData.nodes.filter((n) => n.phase !== 'done').length;
    if (remain === 0 && this.dungeonData.hasSummitChest) {
      this.dungeonData.chestGrp.visible = true;
      this.spawnBurst(0, 1.2, -13.2, 0xFACC15, 34);
    }
    if (this.cb.onNodesChanged) this.cb.onNodesChanged(this.exportNodesState());
  }

  _findNearestHubTarget() {
    const px = this.playerPivot.position.x;
    const pz = this.playerPivot.position.z;
    let best = null;
    let bestD = Infinity;
    for (const it of this.hubData.interactables) {
      const d = Math.hypot(it.x - px, it.z - pz);
      if (d <= it.radius && d < bestD) { best = it; bestD = d; }
    }
    return best;
  }

  _findNearestPlaygroundTarget() {
    if (!this.playgroundData) return null;
    const px = this.playerPivot.position.x;
    const pz = this.playerPivot.position.z;
    let best = null;
    let bestD = Infinity;
    for (const it of this.playgroundData.interactables) {
      const d = Math.hypot(it.x - px, it.z - pz);
      if (d <= it.radius && d < bestD) { best = it; bestD = d; }
    }
    return best;
  }

  _findNearestMineNode(maxDist = 2.95) {
    if (!this.dungeonData) return null;
    const px = this.playerPivot.position.x;
    const py = this.playerPivot.position.y;
    const pz = this.playerPivot.position.z;
    let best = null;
    let bestD = Infinity;
    for (const n of this.dungeonData.nodes) {
      if (n.phase === 'done') continue;
      if (Math.abs(n.y - py) > 0.65) continue;
      const reach = n.isMonster ? maxDist + 0.35 : maxDist;
      const d = Math.hypot(n.x - px, n.z - pz);
      if (d <= reach && d < bestD) { best = n; bestD = d; }
    }
    return best;
  }

  _findNearestPokemonTarget(maxDist = 3.15) {
    if (!this.stadiumData) return null;
    const px = this.playerPivot.position.x;
    const pz = this.playerPivot.position.z;
    let best = null;
    let bestD = Infinity;

    for (const k of this.stadiumData.mainKeys) {
      if (!k.group.visible) continue;
      const d = Math.hypot(k.x - px, k.z - pz);
      if (d <= maxDist && d < bestD) { best = { kind: 'mainKey', idx: k.idx, x: k.x, z: k.z }; bestD = d; }
    }
    for (const b of (this.stadiumData.soccerBalls || [])) {
      if (!b.group.visible) continue;
      const d = Math.hypot(b.x - px, b.z - pz);
      if (d <= maxDist && d < bestD) { best = { kind: 'soccerBall', idx: b.idx, x: b.x, z: b.z }; bestD = d; }
    }
    const db = Math.hypot(0 - px, 0 - pz);
    if (db <= 3.3 && db < bestD) {
      best = { kind: 'pokeball', x: 0, z: 0 };
      bestD = db;
    }
    return best;
  }

  interactNearest() {
    if (this.petCareActive) return;
    if (this.mode === 'arcade') {
      if (this.arcade) this.arcade.triggerAction();
      return;
    }
    if (this.mode === 'playground_arena') {
      if (this.arenaManager) this.arenaManager.triggerAction();
      return;
    }
    if (this.mode === 'playground' && this.playgroundData) {
      if (this.playgroundBuildMode) return;
      if (this.heroPlayState) {
        this.exitHeroPlaygroundItem();
        return;
      }
      const target = this._findNearestPlaygroundTarget();
      if (!target) return;
      if (target.type === 'exit_playground') {
        if (this.cb.onExitPlayground) this.cb.onExitPlayground();
        else this.returnToHub();
      } else if (target.type === 'playground_arena_gate') {
        if (this.cb.onOpenPlaygroundArena) this.cb.onOpenPlaygroundArena();
      } else if (target.type === 'playground_house') {
        this.startHeroHouseRest();
      } else if (target.type === 'playground_item' && target.uid) {
        this.startHeroPlaygroundItem(target.uid);
      }
      return;
    }
    if (this.mode === 'pokemon' && this.stadiumData) {
      const near = this._findNearestPokemonTarget(3.4);
      if (near && this.cb.onPokemonInteract) this.cb.onPokemonInteract(near);
      return;
    }
    if (this.mode === 'hub') {
      const target = this._findNearestHubTarget();
      if (!target) return;
      if (target.type === 'shop' && this.cb.onOpenShop) this.cb.onOpenShop();
      else if (target.type === 'santa' && this.cb.onSantaTap) this.cb.onSantaTap();
      else if (target.type === 'santa_gift_box' && this.cb.onOpenSantaGiftBox) this.cb.onOpenSantaGiftBox();
      else if (target.type === 'board' && this.cb.onOpenBoard) this.cb.onOpenBoard();
      else if (target.type === 'mountain' && this.cb.onEnterMountain) this.cb.onEnterMountain();
      else if (target.type === 'desert' && this.cb.onEnterDesert) this.cb.onEnterDesert();
      else if (target.type === 'merge_rpg' && this.cb.onEnterMergeRpg) this.cb.onEnterMergeRpg();
      else if (target.type === 'pokemon') {
        if (WorldApp.state && WorldApp.state.isPokemonUnlocked && WorldApp.state.isPokemonUnlocked()) {
          if (this.cb.onEnterPokemon) this.cb.onEnterPokemon();
        } else if (this.cb.onToast) {
          this.cb.onToast('🔒 아직 잠겨 있어요! (준비 중)');
        }
      } else if (target.type === 'playground') {
        if (WorldApp.state && WorldApp.state.isPlaygroundUnlocked && WorldApp.state.isPlaygroundUnlocked()) {
          if (this.cb.onEnterPlayground) this.cb.onEnterPlayground();
        } else if (this.cb.onToast) {
          this.cb.onToast('🔒 아직 잠겨 있어요! 부모님 설정에서 열어 주세요.');
        }
      } else if (target.type === 'arcade') {
        if (WorldApp.state && WorldApp.state.isArcadeUnlocked && WorldApp.state.isArcadeUnlocked()) {
          if (this.cb.onOpenArcade) this.cb.onOpenArcade();
        } else if (this.cb.onToast) {
          this.cb.onToast('🔒 아직 잠겨 있어요! (준비 중)');
        }
      } else if (target.type === 'locked' && this.cb.onToast) {
        this.cb.onToast('🔒 아직 준비 중이야! 산·사막 던전으로 가자!');
      }
    } else if ((this.mode === 'mountain' || this.mode === 'desert') && this.dungeonData) {
      if (this.dungeonData.hasSummitChest && this.dungeonData.chestGrp.visible) {
        const dc = Math.hypot(0 - this.playerPivot.position.x, -13.2 - this.playerPivot.position.z);
        if (dc <= 3.4 && this.cb.onOpenSummitChest) {
          this.cb.onOpenSummitChest();
          return;
        }
      }
      const near = this._findNearestMineNode(3.2);
      if (near) this.hitMineNode(near);
    }
  }

  _updateProximityUI() {
    if (!this.cb.onContextChange || this.petCareActive) return;

    if (this.mode === 'playground' && this.playgroundData) {
      if (this.playgroundBuildMode) {
        const draft = this.playgroundData.getDraftState();
        if (draft) {
          const msg = draft.valid
            ? '👆 바닥을 드래그해 옮기고 회전 또는 ✅ 완료를 눌러 배치하세요!'
            : '🚫 빨간색 위치는 배치할 수 없어요! 빈 잔디 위로 드래그하세요.';
          this.cb.onContextChange({ visible: false, guide: msg });
        } else {
          this.cb.onContextChange({
            visible: false,
            guide: '🛠️ 아래 기구 서랍에서 기구를 고르거나, 설치된 기구를 눌러 옮겨 보세요!'
          });
        }
        return;
      }

      if (this.heroPlayState) {
        const nm = (this.heroPlayState.itemDef && this.heroPlayState.itemDef.name) || '놀이기구';
        this.cb.onContextChange({
          visible: true,
          ico: '🏃',
          label: nm + '에서 내리기',
          guide: '🎉 ' + nm + ' 타는 중! 조이스틱을 움직이거나 점프하면 내려와요.'
        });
        return;
      }

      const near = this._findNearestPlaygroundTarget();
      if (near) {
        this.cb.onContextChange({
          visible: true,
          ico: near.actionIco,
          label: near.actionLabel,
          guide: near.guide
        });
      } else {
        this.cb.onContextChange({
          visible: false,
          guide: '🎡 놀이기구 가까이 가서 타거나, 꾸미기 버튼으로 놀이터를 꾸며 보자!'
        });
      }
      return;
    }

    if (this.mode === 'hub') {
      const playgroundOpen = !!(WorldApp.state && WorldApp.state.isPlaygroundUnlocked && WorldApp.state.isPlaygroundUnlocked());
      const arcadeOpen = !!(WorldApp.state && WorldApp.state.isArcadeUnlocked && WorldApp.state.isArcadeUnlocked());
      const pokemonOpen = !!(WorldApp.state && WorldApp.state.isPokemonUnlocked && WorldApp.state.isPokemonUnlocked());
      const christmasOpen = !!(this.hubData && this.hubData.isChristmasActive && this.hubData.isChristmasActive());
      const near = this._findNearestHubTarget();
      if (near) {
        let ico = near.actionIco;
        let label = near.actionLabel;
        let guide = near.guide;
        if (near.type === 'mountain') {
          const saved = WorldApp.state.getActiveDungeon();
          if (saved && saved.grade === WorldApp.state.getGrade()) {
            const solvedCnt = Object.keys(saved.solvedMap || {}).length;
            label = '산 던전 이어하기 (' + solvedCnt + '/' + saved.questions.length + ')';
            guide = '⛰️ 하던 산 던전(' + solvedCnt + '/' + saved.questions.length + ')을 이어서 풀 수 있어!';
          }
        } else if (near.type === 'playground' && !playgroundOpen) {
          ico = '🔒'; label = '포켓몬 놀이터 잠겨 있어요'; guide = '🔒 부모님 설정에서 포켓몬 놀이터를 열어 주세요!';
        } else if (near.type === 'arcade' && !arcadeOpen) {
          ico = '🔒'; label = '신전 게임장 잠겨 있어요'; guide = '🔒 아직 잠겨 있어요! (준비 중)';
        } else if (near.type === 'pokemon' && !pokemonOpen) {
          ico = '🔒'; label = '포켓몬 던전 잠겨 있어요'; guide = '🔒 아직 잠겨 있어요! (준비 중)';
        }
        this.cb.onContextChange({ visible: true, ico: ico, label: label, guide: guide });
      } else {
        const spots = [];
        if (christmasOpen) spots.push('🎅 산타 선물');
        spots.push('⛰️ 산 던전', '🏜️ 사막 던전', '⚔️ 영웅 합체');
        if (pokemonOpen) spots.push('⚽ 포켓몬 배틀');
        if (arcadeOpen) spots.push('🎮 게임장');
        if (playgroundOpen) spots.push('🎡 놀이터');
        spots.push('🛍️ 꾸미기 가게');
        this.cb.onContextChange({ visible: false, guide: spots.join(' · ') + '로 가 보자!' });
      }
      return;
    }

    if (this.mode === 'pokemon' && this.stadiumData) {
      const near = this._findNearestPokemonTarget(3.3);
      const ready = this.stadiumData.isBallReady();
      const battleCleared = !!(this.stadiumData.isBattleCleared && this.stadiumData.isBattleCleared());
      if (near) {
        if (near.kind === 'mainKey') {
          this.cb.onContextChange({ visible: true, ico: '🔑', label: '영단어 열쇠 줍기!', guide: '🔑 영단어 열쇠를 눌러 문제를 풀고 열쇠와 캐쉬를 얻자!' });
        } else if (near.kind === 'soccerBall') {
          this.cb.onContextChange({ visible: true, ico: '⚽', label: '축구공 퀴즈 풀기!', guide: '⚽ 축구공을 터치해서 퀴즈를 풀고 캐쉬를 받자!' });
        } else if (near.kind === 'pokeball') {
          this.cb.onContextChange({
            visible: true,
            ico: ready ? '🔴' : '🔒',
            label: ready ? (battleCleared ? '포켓몬볼 다시 배틀!' : '포켓몬볼 3D 배틀 도전!') : '열쇠 3개가 필요해!',
            guide: ready
              ? '🔴 포켓몬볼을 터치해서 야생 포켓몬과 3D 배틀을 시작하자!'
              : '🔒 바닥의 황금 열쇠 3개를 먼저 모두 모아야 포켓몬볼이 열려!'
          });
        }
      } else {
        this.cb.onContextChange({
          visible: false,
          guide: ready && battleCleared
            ? '⚽ 구장 안의 남은 축구공 퀴즈를 모두 풀어 10문제를 완성해 보자!'
            : (ready
              ? '🔴 중앙 포켓몬볼에서 배틀하고 구장 안 ⚽ 축구공 6개도 풀어 보자!'
              : '🔑 황금 열쇠 3개와 ⚽ 축구공 6개를 모두 풀어 10문제를 완성해 보자!')
        });
      }
      return;
    }

    if ((this.mode === 'mountain' || this.mode === 'desert') && this.dungeonData) {
      const isMonsterWave = !!(this.dungeonData.waveType && this.dungeonData.waveType !== 'static');
      if (this.dungeonData.hasSummitChest && this.dungeonData.chestGrp.visible) {
        const dc = Math.hypot(0 - this.playerPivot.position.x, -13.2 - this.playerPivot.position.z);
        this.cb.onContextChange({
          visible: dc <= 3.4,
          ico: '🎁',
          label: '보상 상자 열기!',
          guide: isMonsterWave
            ? '🎉 몬스터를 모두 퇴치했어! 화살표를 따라 정상 보물 상자를 열자!'
            : '🎉 바위를 모두 깼어! 화살표를 따라 정상 보물 상자를 열자!'
        });
        return;
      }

      const near = this._findNearestMineNode(3.0);
      if (near) {
        if (near.isMonster) {
          if (near.phase === 'rock') {
            this.cb.onContextChange({
              visible: true,
              ico: '⚔️',
              label: near.monsterName + ' 공격! (HP ' + near.hp + '/' + near.maxHp + ')',
              guide: '⚔️ ' + near.monsterName + '을(를) 톡톡 눌러 무기로 쓰러뜨려 봐!'
            });
          } else if (near.phase === 'stele') {
            const isDesert = this.mode === 'desert';
            this.cb.onContextChange({
              visible: true,
              ico: isDesert ? '🏜️' : '📜',
              label: '문제 풀기!',
              guide: isDesert
                ? '💫 기절한 ' + near.monsterName + '을(를) 눌러 상식 퀴즈를 풀어 보자!'
                : '💫 기절한 ' + near.monsterName + '을(를) 눌러 연산 문제를 풀어 보자!'
            });
          }
        } else if (near.phase === 'rock') {
          this.cb.onContextChange({ visible: true, ico: '⚔️', label: '무기로 부수기! (' + near.hitsLeft + '타 남음)', guide: '⚔️ 바위를 톡톡 눌러 무기로 부숴 봐!' });
        } else if (near.phase === 'dirt') {
          this.cb.onContextChange({ visible: true, ico: '💥', label: '흙 파내기!', guide: '💥 드러난 흙을 톡 눌러 파내자!' });
        } else if (near.phase === 'stele') {
          const isDesert = this.mode === 'desert';
          this.cb.onContextChange({
            visible: true,
            ico: isDesert ? '🏜️' : '📜',
            label: isDesert ? '상식 퀴즈 풀기!' : '연산 문제 풀기!',
            guide: isDesert ? '🏜️ 비석을 눌러 상식 퀴즈를 풀어 보자!' : '📜 비석을 눌러 연산 문제를 풀어 보자!'
          });
        }
      } else {
        let closest = null, bestD = Infinity;
        for (const n of this.dungeonData.nodes) {
          if (n.phase === 'done') continue;
          const d = Math.hypot(n.x - this.playerPivot.position.x, n.z - this.playerPivot.position.z);
          if (d < bestD) { closest = n; bestD = d; }
        }
        const guideMsg = (closest && closest.isElevated && bestD < 5.5)
          ? (isMonsterWave
            ? '⬆️ 발판 위 대형 몬스터야! 이동하면서 점프 버튼으로 올라가 보자!'
            : '⬆️ 블록 위 바위야! 이동하면서 점프 버튼으로 올라가 보자!')
          : (isMonsterWave
            ? '🧭 발밑 노란 화살표를 따라 몬스터를 찾아가자!'
            : '🧭 발밑 노란 화살표를 따라 바위를 찾아가자!');
        this.cb.onContextChange({ visible: false, guide: guideMsg });
      }
    }
  }

  _resolveHorizontalCollisions(activeEnv) {
    const r = 0.40;
    const py = this.playerPivot.position.y;
    let px = this.playerPivot.position.x;
    let pz = this.playerPivot.position.z;

    const colliders = activeEnv.colliders || [];
    for (const c of colliders) {
      if (py >= c.topY - 0.34) continue;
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

    if ((this.mode === 'mountain' || this.mode === 'desert') && activeEnv.nodes) {
      for (const n of activeEnv.nodes) {
        if (n.phase === 'done') continue;
        if (Math.abs(py - n.y) > 0.85) continue;
        const minSep = n.isMonster ? (n.hitRadius || 0.98) : 0.98;
        const dx = px - n.x;
        const dz = pz - n.z;
        const dist = Math.hypot(dx, dz);
        if (dist < minSep) {
          if (dist > 0.001) {
            px = n.x + (dx / dist) * minSep;
            pz = n.z + (dz / dist) * minSep;
          } else {
            pz = n.z + minSep;
          }
        }
      }
    }

    const lim = activeEnv.bounds;
    this.playerPivot.position.x = Math.max(-lim, Math.min(lim, px));
    this.playerPivot.position.z = Math.max(-lim, Math.min(lim, pz));
  }

  _updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.userData.life += dt;
      if (p.userData.life >= p.userData.maxLife) {
        this.particleGroup.remove(p);
        this.particles.splice(i, 1);
      } else {
        p.position.x += p.userData.vx * dt;
        p.position.y += p.userData.vy * dt;
        p.position.z += p.userData.vz * dt;
        p.userData.vy -= 14 * dt;
        p.rotation.x += 8 * dt;
        p.rotation.y += 6 * dt;
        p.scale.setScalar(Math.max(0.01, 1 - p.userData.life / p.userData.maxLife));
      }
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
      let ax = this.input.x + this.dragInput.x;
      if (this.keys.ArrowLeft || this.keys.KeyA) ax -= 1;
      if (this.keys.ArrowRight || this.keys.KeyD) ax += 1;
      ax = Math.max(-1, Math.min(1, ax));

      this.arenaManager.update(dt, ax, false, elapsed, this.camera);
      this.heroRig.update(dt);
      this._updateParticles(dt);

      const camTgt = this.arenaManager.getCameraTargets();
      if (camTgt) {
        this.camera.position.lerp(camTgt.pos, Math.min(1, dt * (camTgt.lerpSpeed || 7.5)));
        if (!this._arenaLookCur) this._arenaLookCur = camTgt.lookAt.clone();
        this._arenaLookCur.lerp(camTgt.lookAt, Math.min(1, dt * (camTgt.lookLerp || 9.0)));
        this.camera.lookAt(this._arenaLookCur);
        const nextFov = camTgt.fov || 50;
        if (Math.abs(this.camera.fov - nextFov) > 0.1) {
          this.camera.fov += (nextFov - this.camera.fov) * Math.min(1, dt * 6.0);
          this.camera.updateProjectionMatrix();
        }
      }
      this.renderer.render(this.scene, this.camera);
      return;
    }
    this._arenaLookCur = null;

    let mx = 0;
    let mz = 0;
    const isPgDrafting = this.mode === 'playground' && this.playgroundData && this.playgroundData.isDraftActive();
    if (!this.petCareActive && !isPgDrafting) {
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
      : (this.mode === 'playground' && this.playgroundData
        ? this.playgroundData
        : (this.mode === 'pokemon' && this.stadiumData
          ? this.stadiumData
          : ((this.mode === 'mountain' || this.mode === 'desert') && this.dungeonData ? this.dungeonData : this.hubData)));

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

    const px = this.playerPivot.position.x;
    const pz = this.playerPivot.position.z;
    if (isArcade) {
      this.arcade.update(dt, elapsed);
    } else if (this.mode === 'pokemon' && this.stadiumData && this.guideArrow.visible) {
      this.guideArrow.position.set(px, this.playerPivot.position.y + 0.05, pz);
      let tx = 0, tz = 0;
      let hasTarget = false;
      let bestD = Infinity;
      for (const k of this.stadiumData.mainKeys) {
        if (!k.group.visible) continue;
        const d = Math.hypot(k.x - px, k.z - pz);
        if (d < bestD) { bestD = d; tx = k.x; tz = k.z; hasTarget = true; }
      }
      if (!hasTarget && this.stadiumData.isBallReady() && !(this.stadiumData.isBattleCleared && this.stadiumData.isBattleCleared())) {
        tx = 0; tz = 0; hasTarget = true;
      }
      if (!hasTarget) {
        bestD = Infinity;
        for (const b of (this.stadiumData.soccerBalls || [])) {
          if (!b.group.visible) continue;
          const d = Math.hypot(b.x - px, b.z - pz);
          if (d < bestD) { bestD = d; tx = b.x; tz = b.z; hasTarget = true; }
        }
      }
      this.guideArrow.rotation.y = Math.atan2(tx - px, tz - pz);
    } else if ((this.mode === 'mountain' || this.mode === 'desert') && this.dungeonData && this.guideArrow.visible) {
      this.guideArrow.position.set(px, this.playerPivot.position.y + 0.05, pz);
      let tx = 0, tz = -13.2;
      let hasTarget = this.dungeonData.hasSummitChest && this.dungeonData.chestGrp.visible;
      if (!hasTarget) {
        let bestD = Infinity;
        for (const n of this.dungeonData.nodes) {
          if (n.phase === 'done') continue;
          const d = Math.hypot(n.x - px, n.z - pz);
          if (d < bestD) { bestD = d; tx = n.x; tz = n.z; hasTarget = true; }
        }
      }
      if (hasTarget) {
        this.guideArrow.rotation.y = Math.atan2(tx - px, tz - pz);
      }
    }

    this._updateParticles(dt);

    if (!isArcade && !this.petCareActive) {
      this._proxAcc += dt;
      if (this._proxAcc >= 0.12) {
        this._proxAcc = 0;
        this._updateProximityUI();
      }
    }

    if (this.petCareActive && this.hubPets) {
      this._computePetCareCameraTargets();
      const camAlpha = Math.min(1, dt * 8.0);
      const lookAlpha = Math.min(1, dt * 9.0);
      this.camera.position.lerp(this.petCareCamTarget, camAlpha);
      this.petCareCurLook.lerp(this.petCareLookTarget, lookAlpha);
      this.camera.lookAt(this.petCareCurLook);
    } else if (this.mode === 'playground' && this.playgroundBuildMode && this.playgroundData) {
      // 편집/설치 모드: 드래그 중에는 카메라를 고정해 좌표 튐 방지, 비드래그 시 전체 격자 부감 유지
      if (!this._pgDragPointer) {
        const draft = this.playgroundData.getDraftState();
        const rawX = draft ? draft.wx * 0.45 : this.playerPivot.position.x * 0.5;
        const rawZ = draft ? draft.wz * 0.45 : this.playerPivot.position.z * 0.5;
        const focusX = Math.max(-4.5, Math.min(4.5, rawX));
        const focusZ = Math.max(-4.5, Math.min(4.5, rawZ));
        const camDistZ = 11.4;
        const camDistY = 14.2;
        this.camera.position.x += (focusX - this.camera.position.x) * Math.min(1, dt * 5.0);
        this.camera.position.y += (camDistY - this.camera.position.y) * Math.min(1, dt * 5.0);
        this.camera.position.z += (focusZ + camDistZ - this.camera.position.z) * Math.min(1, dt * 5.0);
        this.camera.lookAt(focusX, 0.25, focusZ - 0.4);
      }
    } else {
      const camDistZ = this.camClose ? 6.8 : 10.6;
      const camDistY = this.camClose ? 5.8 : 9.2;
      this.camera.position.x += (this.playerPivot.position.x - this.camera.position.x) * Math.min(1, dt * 7);
      this.camera.position.y += (this.playerPivot.position.y + camDistY - this.camera.position.y) * Math.min(1, dt * 7);
      this.camera.position.z += (this.playerPivot.position.z + camDistZ - this.camera.position.z) * Math.min(1, dt * 7);
      this.camera.lookAt(
        this.playerPivot.position.x,
        this.playerPivot.position.y + 0.9,
        this.playerPivot.position.z - 0.8
      );
    }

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
