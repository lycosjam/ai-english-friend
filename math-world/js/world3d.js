/* =========================================================
   js/world3d.js · 올림포스 3D 월드맵 실시간 탐험 코어 엔진 (3단계 모듈 분리 완료)
   - 맵 빌더 및 배틀 아레나는 js/world/* 로 분리됨
   - 3D 라이브 클로즈업 돌봄 모드 (줌인 카메라 · 가림 방지 · 문지르기/톡 탭 라우팅) 지원
   - WorldApp.world3d.create(container, callbacks) 인터페이스 100% 유지
   - 모바일/태블릿 최적화 패치 (60fps 상한 · 그림자/안티앨리어싱 경량화 · rAF 일시정지 중단 · UI 쓰로틀링)
   ========================================================= */
import * as THREE from '../vendor/three.module.js';
import { CuteChibiHeroRig } from '../js/myth-3d.js';
import { ArcadeManager } from './minigames.js?v=20261207e';
import { toonMat, disposeObject3D } from './world/three-utils.js?v=20261207l';
import { buildHubGroup } from './world/map-hub.js?v=20261209q';
import { buildDungeonGroup } from './world/map-dungeon.js?v=20261213i';
import { buildStadiumGroup } from './world/map-stadium.js?v=20261213j';
import { PokemonBattleArenaStage } from './world/pokemon-arena.js?v=20261207e';
import { HubPetsController } from './world/hub-pets.js?v=20261214h';

const WorldApp = (window.WorldApp = window.WorldApp || {});

const CARE_CAM_ANGLE_OFFSETS = [0, 0.785, -0.785, 1.57, -1.57, 2.356, -2.356, Math.PI];
const CARE_RUB_THRESHOLD_PX = 195;
const CARE_RUB_FX_STEP_PX = 30;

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

    this.hubData = buildHubGroup();
    this.scene.add(this.hubData.group);
    this.hubPets = new HubPetsController({
      playerPivot: this.playerPivot,
      colliders: this.hubData.colliders,
      bounds: this.hubData.bounds,
      spawnBurst: (x, y, z, col, cnt) => this.spawnBurst(x, y, z, col, cnt)
    });
    this.scene.add(this.hubPets.group);
    this.dungeonData = null;
    this.stadiumData = null;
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
          this.playHubPetQuickTap();
          if (this.petCareCallbacks && typeof this.petCareCallbacks.onQuickTap === 'function') {
            this.petCareCallbacks.onQuickTap(e.clientX, e.clientY);
          }
        }
      }
    };

    el.addEventListener('pointerdown', (e) => {
      if (this.cb.onCanvasPointerDown) this.cb.onCanvasPointerDown();
      if (this.paused || this.mode === 'pokemon_battle') return;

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

      if (this.pointerDownInfo === null) {
        this.pointerDownInfo = { id: e.pointerId, x: e.clientX, y: e.clientY, dragging: false };
        if (el.setPointerCapture) {
          try { el.setPointerCapture(e.pointerId); } catch (_) {}
        }
      }
    });

    el.addEventListener('pointermove', (e) => {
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
          cp.rubDist += stepDist;
          const progress = Math.min(1, cp.rubDist / CARE_RUB_THRESHOLD_PX);
          if (this.hubPets) this.hubPets.setCareRubState(true, progress);

          if (cp.rubDist - cp.lastFxRub >= CARE_RUB_FX_STEP_PX) {
            cp.lastFxRub = cp.rubDist;
            if (this.petCareCallbacks && typeof this.petCareCallbacks.onRubMove === 'function') {
              this.petCareCallbacks.onRubMove(e.clientX, e.clientY, progress);
            }
          }

          if (cp.rubDist >= CARE_RUB_THRESHOLD_PX) {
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
      if (this.petCareActive) {
        endCarePointer(e, false);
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
      if (this.petCareActive) {
        endCarePointer(e, true);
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

  refreshMyHomeLockState() {
    if (this.hubData && typeof this.hubData.setMyHomeUnlocked === 'function') {
      const unlocked = !!(WorldApp.state && WorldApp.state.isMyHomeUnlocked && WorldApp.state.isMyHomeUnlocked());
      this.hubData.setMyHomeUnlocked(unlocked);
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

  isInArcade() {
    return this.mode === 'arcade' && !!(this.arcade && this.arcade.isActive());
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
    this.playerPivot.rotation.y = Math.PI;
    this.velY = 0;
    this.grounded = true;
  }

  jump() {
    if (this.paused || this.petCareActive || !this.grounded) return;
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

    if (this.hubData) this.hubData.group.visible = false;
    if (this.hubPets) this.hubPets.setSceneMode('hidden');
    if (this.dungeonData) this.dungeonData.group.visible = false;
    if (this.stadiumData) this.stadiumData.group.visible = false;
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
    if (prevMode === 'hub' && this.hubData) this.hubData.group.visible = true;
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
    this.mode = 'mountain';
    this.hubData.group.visible = false;
    this._disposeDungeonData();
    this._disposeStadiumData();
    this.dungeonData = buildDungeonGroup('mountain', rockCount || 15, hitsPerRock || 6, savedNodesState || null, waveType || 'static');
    this.scene.add(this.dungeonData.group);
    this.scene.background = new THREE.Color(0x93C5FD);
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
    this.mode = 'desert';
    this.hubData.group.visible = false;
    this._disposeDungeonData();
    this._disposeStadiumData();
    this.dungeonData = buildDungeonGroup('desert', rockCount || 15, hitsPerRock || 6, null, waveType || 'static');
    this.scene.add(this.dungeonData.group);
    this.scene.background = new THREE.Color(0xFDE68A);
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
    this.mode = 'pokemon';
    this.hubData.group.visible = false;
    this._disposeDungeonData();
    this._disposeStadiumData();
    this.stadiumData = buildStadiumGroup(cycleState || null);
    this.scene.add(this.stadiumData.group);
    this.scene.background = new THREE.Color(0x60A5FA);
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
    this.hubData.group.visible = false;
    if (this.hubPets) this.hubPets.setSceneMode('hidden');
    this._disposeDungeonData();
    this._disposeStadiumData();
    this.mode = 'arcade';
    if (this.arcade) this.arcade.start(gameId);
    this.setPaused(false);
    this._snapCamera();
  }

  returnToHub() {
    if (this.petCareActive) this.exitPetCareMode();
    if (this.arcade) this.arcade.stop();
    this._disposePokemonBattleStage();
    this.mode = 'hub';
    this._disposeDungeonData();
    this._disposeStadiumData();
    this.hubData.group.visible = true;
    if (this.hubPets) {
      this.hubPets.setSceneMode('hub');
      this.hubPets.refreshFromState();
    }
    this.scene.background = new THREE.Color(0x7DD3FC);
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
    if (this.mode === 'pokemon' && this.stadiumData) {
      const near = this._findNearestPokemonTarget(3.4);
      if (near && this.cb.onPokemonInteract) this.cb.onPokemonInteract(near);
      return;
    }
    if (this.mode === 'hub') {
      const target = this._findNearestHubTarget();
      if (!target) return;
      if (target.type === 'shop' && this.cb.onOpenShop) this.cb.onOpenShop();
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
      } else if (target.type === 'myhome') {
        if (WorldApp.state && WorldApp.state.isMyHomeUnlocked && WorldApp.state.isMyHomeUnlocked()) {
          if (this.cb.onEnterMyHome) this.cb.onEnterMyHome();
        } else if (this.cb.onToast) {
          this.cb.onToast('🔒 아직 잠겨 있어요! (준비 중)');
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

    if (this.mode === 'hub') {
      const myHomeOpen = !!(WorldApp.state && WorldApp.state.isMyHomeUnlocked && WorldApp.state.isMyHomeUnlocked());
      const arcadeOpen = !!(WorldApp.state && WorldApp.state.isArcadeUnlocked && WorldApp.state.isArcadeUnlocked());
      const pokemonOpen = !!(WorldApp.state && WorldApp.state.isPokemonUnlocked && WorldApp.state.isPokemonUnlocked());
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
        } else if (near.type === 'myhome' && !myHomeOpen) {
          ico = '🔒'; label = '마이홈 잠겨 있어요'; guide = '🔒 아직 잠겨 있어요! (준비 중)';
        } else if (near.type === 'arcade' && !arcadeOpen) {
          ico = '🔒'; label = '신전 게임장 잠겨 있어요'; guide = '🔒 아직 잠겨 있어요! (준비 중)';
        } else if (near.type === 'pokemon' && !pokemonOpen) {
          ico = '🔒'; label = '포켓몬 던전 잠겨 있어요'; guide = '🔒 아직 잠겨 있어요! (준비 중)';
        }
        this.cb.onContextChange({ visible: true, ico: ico, label: label, guide: guide });
      } else {
        const spots = ['⛰️ 산 던전', '🏜️ 사막 던전', '⚔️ 영웅 합체'];
        if (pokemonOpen) spots.push('⚽ 포켓몬 배틀');
        if (arcadeOpen) spots.push('🎮 게임장');
        if (myHomeOpen) spots.push('🏠 마이홈');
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

    let mx = 0;
    let mz = 0;
    if (!this.petCareActive) {
      mx = this.input.x + this.dragInput.x;
      mz = this.input.z + this.dragInput.z;
      if (this.keys.ArrowLeft || this.keys.KeyA) mx -= 1;
      if (this.keys.ArrowRight || this.keys.KeyD) mx += 1;
      if (this.keys.ArrowUp || this.keys.KeyW) mz -= 1;
      if (this.keys.ArrowDown || this.keys.KeyS) mz += 1;
    }

    const mag = Math.hypot(mx, mz);
    const speed = this.grounded ? 7.6 : 7.0;
    const isMoving = !this.petCareActive && mag > 0.08;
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

    const isArcade = this.mode === 'arcade' && this.arcade && this.arcade.isActive();
    const activeEnv = isArcade
      ? this.arcade.getActiveEnv()
      : (this.mode === 'pokemon' && this.stadiumData
        ? this.stadiumData
        : ((this.mode === 'mountain' || this.mode === 'desert') && this.dungeonData ? this.dungeonData : this.hubData));

    if (!this.petCareActive) {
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

    if (activeEnv.animated) {
      for (const fn of activeEnv.animated) fn(elapsed, dt);
    }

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

    this.renderer.render(this.scene, this.camera);
  }
}

WorldApp.world3d = {
  create(container, callbacks) {
    return new WorldEngine3D(container, callbacks);
  }
};

window.dispatchEvent(new CustomEvent('world3d:ready'));
