/**
 * myhome/myhomeScene.js
 * 올림포스 3D 수학 월드 - 마이홈 3D 디오라마 · Raycaster 배치 · 카메라 엔진
 *
 * [연동 모듈]
 * - myhomeCatalog.js, myhomeStore.js, myhomeMeshes.js
 * - myhomeUI.js에서 startNewItemDrag / updateExternalDrag / endExternalDrag / cycleCameraView 호출
 */

import * as THREE from '../../math-myth-2/vendor/three.module.js';
import {
  MYHOME_CONFIG,
  getItemById,
  getRoomLevelConfig,
  getFootprint,
} from './myhomeCatalog.js';
import { myhomeStore } from './myhomeStore.js';
import {
  createFurnitureMesh,
  createWallpaperMaterial,
  createFloorMaterial,
  applyBeddingSkin,
  applyGhostMaterial,
  disposeObject3D,
} from './myhomeMeshes.js';

const UNIT = MYHOME_CONFIG.GRID_UNIT; // 0.5m
const WALL_H = MYHOME_CONFIG.WALL_HEIGHT_M; // 2.6m
const FINGER_OFFSET_Y = 48; // 모바일 터치 시 손가락 가림 방지 상단 보정(px)
const DRAG_THRESHOLD_PX = 8;
const HERO_SCALE = 0.34; // 0.5m 격자·2.6m 벽 기준 아기자기한 꼬마 영웅 비율
const HERO_RADIUS = 0.18;
const GRAVITY = -13.5;
const JUMP_VEL = 4.6;

// 좌 · 중앙 · 우 3단 시점 프리셋 (북벽·서벽이 가리지 않는 안전 각도)
const CAMERA_PRESETS = [
  { azimuth: Math.PI * 0.25, polar: 0.92 }, // 중앙 쿼터뷰 (45°)
  { azimuth: Math.PI * 0.14, polar: 0.96 }, // 좌측 강조 (서벽 잘 보임)
  { azimuth: Math.PI * 0.36, polar: 0.96 }, // 우측 강조 (북벽 잘 보임)
];

export class MyHomeScene {
  /**
   * @param {HTMLElement} container - 3D 캔버스가 마운트될 DOM 요소
   * @param {Object} [callbacks]
   * @param {(info: Object|null) => void} [callbacks.onSelectChange] - 선택 가구 변경 & 화면 좌표 전달
   * @param {(screenPos: {x:number, y:number}|null) => void} [callbacks.onSelectScreenMove] - 카메라 이동 시 플로팅 바 위치 갱신
   * @param {(msg: string) => void} [callbacks.onToast] - 배치 불가 등 사용자 안내 토스트
   * @param {(uid: string, interactType: string) => void} [callbacks.onInteract] - 구경 모드 가구 상호작용 콜백
   * @param {(heroInfo: { heroId: string, name: string, quote?: string }) => void} [callbacks.onHeroTap] - 방 친구 탭 콜백
   */
  constructor(container, callbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;

    this.mode = 'edit'; // 'edit' | 'view'
    this.selectedUid = null;
    this.placedMeshes = new Map(); // uid -> THREE.Group
    this.activeAnims = []; // 시계 바늘 회전·침대 반동 등 짧은 1회성 연출

    // 카메라 상태 (구면 좌표 부드러운 보간)
    this.camPresetIdx = 0;
    this.camCur = { azimuth: CAMERA_PRESETS[0].azimuth, polar: CAMERA_PRESETS[0].polar, dist: 6.2 };
    this.camTarget = { ...this.camCur };
    this.camLookAt = new THREE.Vector3(1.5, 0.75, 1.5);

    // 포인터·드래그 상태
    this.raycaster = new THREE.Raycaster();
    this.pointerNdc = new THREE.Vector2();
    this.pointerDownInfo = null;
    this.isCameraDragging = false;
    this.lastPointer = { x: 0, y: 0 };
    this.dragState = null; // { isNew, uid, itemId, ghost, surface, gx, gz, gy, rot, valid, lastValid }

    // 구경 모드 플레이어 아바타 & 조작 입력
    this.playerAvatar = null; // { heroId, rig, pivot, shadow, velY, grounded, walkPhase, onFurnitureUid }
    this.moveInput = { x: 0, z: 0 };
    this.keys = {};
    this.mirrorCooldown = 0;

    // 마이홈에서 자유롭게 노는 획득 캐릭터(최대 3명)
    this.companions = [];

    // 3D 미니 파티클 풀
    this.particles = [];

    this.rafId = null;
    this.clock = new THREE.Clock();
    this.disposed = false;

    this.initRendererAndScene();
    this.buildRoom();
    this.syncPlacedMeshes();
    this.bindEvents();

    // 스토어 변경 자동 반영
    this.unsubscribeStore = myhomeStore.subscribe((_state, reason) => {
      this.handleStoreUpdate(reason);
    });

    this.animate();
  }

  // ======================== 1. 씬 · 렌더러 · 조명 초기화 ========================

  initRendererAndScene() {
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#dceeff');

    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    if ('outputColorSpace' in this.renderer && THREE.SRGBColorSpace) {
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    }

    this.canvas = this.renderer.domElement;
    this.canvas.style.display = 'block';
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
    this.canvas.style.touchAction = 'none';
    this.container.appendChild(this.canvas);

    // 따뜻한 실내 조명 세팅
    const hemi = new THREE.HemisphereLight('#fffdf5', '#b9c8d8', 0.85);
    this.scene.add(hemi);

    const dirLight = new THREE.DirectionalLight('#fff6e5', 0.95);
    dirLight.position.set(6, 10, 7);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(1024, 1024);
    dirLight.shadow.camera.near = 1;
    dirLight.shadow.camera.far = 25;
    dirLight.shadow.camera.left = -6;
    dirLight.shadow.camera.right = 6;
    dirLight.shadow.camera.top = 6;
    dirLight.shadow.camera.bottom = -6;
    dirLight.shadow.bias = -0.0005;
    this.scene.add(dirLight);

    // 그룹 컨테이너 분리
    this.roomGroup = new THREE.Group();
    this.furnitureGroup = new THREE.Group();
    this.actorGroup = new THREE.Group();
    this.particleGroup = new THREE.Group();
    this.helperGroup = new THREE.Group();
    this.scene.add(this.roomGroup, this.furnitureGroup, this.actorGroup, this.particleGroup, this.helperGroup);

    // 캐릭터 공용 발밑 그림자 & 미니 파티클 리소스
    this.shadowGeo = new THREE.CircleGeometry(0.17, 16);
    this.shadowMat = new THREE.MeshBasicMaterial({
      color: 0x1e293b,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    });
    this.particleGeo = new THREE.OctahedronGeometry(0.055, 0);
    this.particleMats = {
      bounce: new THREE.MeshBasicMaterial({ color: 0xffd43b }),
      sparkle: new THREE.MeshBasicMaterial({ color: 0xa5f3fc }),
      cheer: new THREE.MeshBasicMaterial({ color: 0xff8787 }),
    };

    // 배치 미리보기 바닥/벽 하이라이트 패드
    this.highlightMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({
        color: 0x2ecc71,
        transparent: true,
        opacity: 0.4,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    this.highlightMesh.visible = false;
    this.helperGroup.add(this.highlightMesh);

    // 선택 가구 강조 테두리 링
    this.selectionRing = new THREE.Mesh(
      new THREE.RingGeometry(0.45, 0.52, 32),
      new THREE.MeshBasicMaterial({
        color: 0xffc107,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    this.selectionRing.rotation.x = -Math.PI / 2;
    this.selectionRing.position.y = 0.025;
    this.selectionRing.visible = false;
    this.helperGroup.add(this.selectionRing);
  }

  // ======================== 2. 방 디오라마 (원점 0,0 고정) ========================

  buildRoom() {
    // 기존 방 지오메트리·재질 정리
    disposeObject3D(this.roomGroup);
    this.roomGroup.clear();

    const state = myhomeStore.getState();
    const roomCfg = getRoomLevelConfig(state.roomLevel);
    const gridSize = roomCfg.gridSize;
    const sizeM = gridSize * UNIT;
    const thickness = 0.14;

    // 1) 바닥
    const floorMat = createFloorMaterial(state.floorId, sizeM);
    this.floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(sizeM, sizeM), floorMat);
    this.floorMesh.rotation.x = -Math.PI / 2;
    this.floorMesh.position.set(sizeM / 2, 0, sizeM / 2);
    this.floorMesh.receiveShadow = true;
    this.roomGroup.add(this.floorMesh);

    // 디오라마 바닥 받침대 (입체감)
    const baseMat = new THREE.MeshStandardMaterial({ color: '#e9ecef', roughness: 0.85 });
    const baseSlab = new THREE.Mesh(
      new THREE.BoxGeometry(sizeM + thickness, 0.18, sizeM + thickness),
      baseMat
    );
    baseSlab.position.set(sizeM / 2 - thickness / 2, -0.092, sizeM / 2 - thickness / 2);
    baseSlab.receiveShadow = true;
    this.roomGroup.add(baseSlab);

    // 2) 북벽 (z = 0, 앞면 +Z) & 서벽 (x = 0, 앞면 +X)
    const wallMat = createWallpaperMaterial(state.wallpaperId, sizeM, WALL_H);

    this.northWallMesh = new THREE.Mesh(new THREE.PlaneGeometry(sizeM, WALL_H), wallMat);
    this.northWallMesh.position.set(sizeM / 2, WALL_H / 2, 0);
    this.northWallMesh.receiveShadow = true;
    this.roomGroup.add(this.northWallMesh);

    this.westWallMesh = new THREE.Mesh(new THREE.PlaneGeometry(sizeM, WALL_H), wallMat);
    this.westWallMesh.rotation.y = Math.PI / 2;
    this.westWallMesh.position.set(0, WALL_H / 2, sizeM / 2);
    this.westWallMesh.receiveShadow = true;
    this.roomGroup.add(this.westWallMesh);

    // 벽 외곽 두께 (뒷면·상단 마감)
    const outerMat = new THREE.MeshStandardMaterial({ color: '#dee2e6', roughness: 0.9 });
    const northBack = new THREE.Mesh(new THREE.BoxGeometry(sizeM + thickness, WALL_H, thickness), outerMat);
    northBack.position.set(sizeM / 2 - thickness / 2, WALL_H / 2, -thickness / 2 - 0.002);
    this.roomGroup.add(northBack);

    const westBack = new THREE.Mesh(new THREE.BoxGeometry(thickness, WALL_H, sizeM), outerMat);
    westBack.position.set(-thickness / 2 - 0.002, WALL_H / 2, sizeM / 2);
    this.roomGroup.add(westBack);

    // 3) 격자선 (꾸미기 모드에서만 표시)
    this.gridHelper = new THREE.GridHelper(sizeM, gridSize, 0x868e96, 0xadb5bd);
    this.gridHelper.position.set(sizeM / 2, 0.006, sizeM / 2);
    this.gridHelper.material.transparent = true;
    this.gridHelper.material.opacity = 0.32;
    this.gridHelper.visible = this.mode === 'edit';
    this.roomGroup.add(this.gridHelper);

    // 4) Raycaster 전용 투명 판정 평면
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    this.hitFloor = new THREE.Mesh(new THREE.PlaneGeometry(sizeM, sizeM), hitMat);
    this.hitFloor.rotation.x = -Math.PI / 2;
    this.hitFloor.position.set(sizeM / 2, 0, sizeM / 2);
    this.hitFloor.userData.surface = 'floor';

    this.hitNorthWall = new THREE.Mesh(new THREE.PlaneGeometry(sizeM, WALL_H), hitMat);
    this.hitNorthWall.position.set(sizeM / 2, WALL_H / 2, 0);
    this.hitNorthWall.userData.surface = 'wall_north';

    this.hitWestWall = new THREE.Mesh(new THREE.PlaneGeometry(sizeM, WALL_H), hitMat);
    this.hitWestWall.rotation.y = Math.PI / 2;
    this.hitWestWall.position.set(0, WALL_H / 2, sizeM / 2);
    this.hitWestWall.userData.surface = 'wall_west';

    this.roomGroup.add(this.hitFloor, this.hitNorthWall, this.hitWestWall);

    // 방 크기에 맞춰 카메라 중심·거리 목표 갱신
    this.camLookAt.set(sizeM / 2, 0.8, sizeM / 2);
    this.camTarget.dist = roomCfg.cameraDist;
  }

  updateRoomMaterials() {
    const state = myhomeStore.getState();
    const sizeM = myhomeStore.getGridSize() * UNIT;

    if (this.floorMesh) {
      const oldMat = this.floorMesh.material;
      this.floorMesh.material = createFloorMaterial(state.floorId, sizeM);
      if (oldMat) {
        if (oldMat.map) oldMat.map.dispose();
        oldMat.dispose();
      }
    }
    if (this.northWallMesh && this.westWallMesh) {
      const oldMat = this.northWallMesh.material;
      const nextWallMat = createWallpaperMaterial(state.wallpaperId, sizeM, WALL_H);
      this.northWallMesh.material = nextWallMat;
      this.westWallMesh.material = nextWallMat;
      if (oldMat) {
        if (oldMat.map) oldMat.map.dispose();
        oldMat.dispose();
      }
    }
  }

  // ======================== 3. 배치 가구 동기화 ========================

  handleStoreUpdate(reason) {
    if (this.disposed) return;

    if (reason === 'expand') {
      this.buildRoom();
      this.syncPlacedMeshes();
      this.rescueTrappedActors();
    } else if (reason === 'theme') {
      this.updateRoomMaterials();
    } else if (reason === 'bedding') {
      myhomeStore.getState().placed.forEach((entry) => {
        const mesh = this.placedMeshes.get(entry.uid);
        if (mesh && entry.skinId) applyBeddingSkin(mesh, entry.skinId);
      });
    } else if (reason === 'heroes') {
      // 영웅 목록 변경은 myhomeMain에서 setRoamingHeroes로 동기화
      return;
    } else {
      this.syncPlacedMeshes();
      this.rescueTrappedActors();
    }

    // 선택된 가구가 보관/삭제됐으면 선택 해제
    if (this.selectedUid && !myhomeStore.getPlacedByUid(this.selectedUid)) {
      this.selectFurniture(null);
    } else if (this.selectedUid) {
      this.updateSelectionRing();
      this.emitSelection(this.selectedUid);
    }
  }

  syncPlacedMeshes() {
    const placedList = myhomeStore.getState().placed;
    const activeUids = new Set(placedList.map((p) => p.uid));

    // 제거된 가구 메쉬 해제
    for (const [uid, group] of this.placedMeshes.entries()) {
      if (!activeUids.has(uid)) {
        this.furnitureGroup.remove(group);
        disposeObject3D(group);
        this.placedMeshes.delete(uid);
      }
    }

    // 추가 또는 좌표/회전 갱신
    placedList.forEach((entry) => {
      let group = this.placedMeshes.get(entry.uid);
      if (!group) {
        group = createFurnitureMesh(entry.itemId, { skinId: entry.skinId });
        group.userData.uid = entry.uid;
        group.traverse((c) => {
          c.userData.uid = entry.uid;
        });
        this.furnitureGroup.add(group);
        this.placedMeshes.set(entry.uid, group);
      }
      this.applyEntryTransform(group, entry);
      if (entry.skinId) applyBeddingSkin(group, entry.skinId);
    });
  }

  applyEntryTransform(obj, { itemId, surface, gx, gz, gy = 0, rot = 0 }) {
    const item = getItemById(itemId);
    if (!item) return;

    if (item.layer === 'wall') {
      const span = item.gridW || 1;
      if (surface === 'wall_north') {
        obj.position.set((gx + span / 2) * UNIT, gy || item.defaultY || 1.55, 0.01);
        obj.rotation.set(0, 0, 0);
      } else {
        obj.position.set(0.01, gy || item.defaultY || 1.55, (gz + span / 2) * UNIT);
        obj.rotation.set(0, Math.PI / 2, 0);
      }
    } else {
      const { w, d } = getFootprint(itemId, rot);
      obj.position.set((gx + w / 2) * UNIT, 0, (gz + d / 2) * UNIT);
      obj.rotation.set(0, rot * (Math.PI / 2), 0);
    }
  }

  // ======================== 4. Raycaster 스냅 & 고스트 배치 ========================

  setRayFromClient(clientX, clientY, useFingerOffset = false) {
    const rect = this.canvas.getBoundingClientRect();
    const targetY = useFingerOffset ? clientY - FINGER_OFFSET_Y : clientY;
    this.pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((targetY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
  }

  /**
   * 하단 인벤토리 서랍에서 새 가구를 위로 끌어올릴 때 UI가 호출
   */
  startNewItemDrag(itemId, clientX, clientY) {
    if (this.mode !== 'edit') return false;
    const item = getItemById(itemId);
    if (!item || (item.layer !== 'floor' && item.layer !== 'rug' && item.layer !== 'wall')) {
      return false;
    }
    if (myhomeStore.getRemainingCount(itemId) <= 0) {
      this.callbacks.onToast?.('배치할 수 있는 남은 수량이 없어요.');
      return false;
    }

    this.cancelDrag();
    this.selectFurniture(null);

    const ghost = createFurnitureMesh(itemId, { isGhost: true });
    this.helperGroup.add(ghost);

    this.dragState = {
      isNew: true,
      uid: null,
      itemId,
      ghost,
      surface: item.layer === 'wall' ? 'wall_north' : 'floor',
      gx: 0,
      gz: 0,
      gy: item.defaultY || 1.55,
      rot: 0,
      valid: false,
      lastValid: null,
    };

    this.updateDragAt(clientX, clientY);
    return true;
  }

  updateExternalDrag(clientX, clientY) {
    if (this.dragState) this.updateDragAt(clientX, clientY);
  }

  endExternalDrag(clientX, clientY) {
    if (this.dragState) {
      this.updateDragAt(clientX, clientY);
      this.commitDrag();
    }
  }

  startExistingItemDrag(uid, clientX, clientY) {
    const entry = myhomeStore.getPlacedByUid(uid);
    if (!entry) return;

    this.cancelDrag();
    this.selectFurniture(null);

    const origMesh = this.placedMeshes.get(uid);
    if (origMesh) origMesh.visible = false;

    const ghost = createFurnitureMesh(entry.itemId, { isGhost: true });
    this.helperGroup.add(ghost);

    this.dragState = {
      isNew: false,
      uid,
      itemId: entry.itemId,
      ghost,
      surface: entry.surface,
      gx: entry.gx,
      gz: entry.gz,
      gy: entry.gy || 0,
      rot: entry.rot || 0,
      valid: true,
      lastValid: null,
    };

    this.updateDragAt(clientX, clientY);
  }

  updateDragAt(clientX, clientY) {
    const ds = this.dragState;
    if (!ds) return;

    const item = getItemById(ds.itemId);
    const gridSize = myhomeStore.getGridSize();
    this.setRayFromClient(clientX, clientY, true);

    if (item.layer === 'wall') {
      const hits = this.raycaster.intersectObjects([this.hitNorthWall, this.hitWestWall], false);
      if (hits.length === 0) {
        ds.ghost.visible = false;
        this.highlightMesh.visible = false;
        ds.valid = false;
        return;
      }

      const hit = hits[0];
      const surface = hit.object.userData.surface;
      const span = item.gridW || 1;
      const rawPos = surface === 'wall_north' ? hit.point.x : hit.point.z;
      const snappedPos = Math.min(
        Math.max(0, Math.round(rawPos / UNIT - span / 2)),
        Math.max(0, gridSize - span)
      );

      // 벽 높이는 프리셋 중 가장 가까운 값 또는 허용 범위 내 스냅
      const clampedY = Math.min(Math.max(0.7, hit.point.y), WALL_H - 0.5);
      const nearestY = MYHOME_CONFIG.WALL_Y_PRESETS.reduce((prev, cur) =>
        Math.abs(cur - clampedY) < Math.abs(prev - clampedY) ? cur : prev
      );

      ds.surface = surface;
      ds.gx = surface === 'wall_north' ? snappedPos : 0;
      ds.gz = surface === 'wall_west' ? snappedPos : 0;
      ds.gy = nearestY;
    } else {
      const hits = this.raycaster.intersectObject(this.hitFloor, false);
      if (hits.length === 0) {
        ds.ghost.visible = false;
        this.highlightMesh.visible = false;
        ds.valid = false;
        return;
      }

      const pt = hits[0].point;
      const { w, d } = getFootprint(ds.itemId, ds.rot);
      ds.surface = 'floor';
      ds.gx = Math.min(Math.max(0, Math.round(pt.x / UNIT - w / 2)), Math.max(0, gridSize - w));
      ds.gz = Math.min(Math.max(0, Math.round(pt.z / UNIT - d / 2)), Math.max(0, gridSize - d));
      ds.gy = 0;
    }

    const check = myhomeStore.canPlace({
      itemId: ds.itemId,
      surface: ds.surface,
      gx: ds.gx,
      gz: ds.gz,
      gy: ds.gy,
      rot: ds.rot,
      ignoreUid: ds.uid,
    });
    ds.valid = check.ok;

    ds.ghost.visible = true;
    this.applyEntryTransform(ds.ghost, ds);

    // 유효 상태가 바뀔 때만 고스트·하이라이트 색상 갱신 (모바일 GC 절감)
    if (ds.lastValid !== ds.valid) {
      applyGhostMaterial(ds.ghost, ds.valid);
      this.highlightMesh.material.color.setHex(ds.valid ? 0x2ecc71 : 0xff4d4f);
      ds.lastValid = ds.valid;
    }
    this.updateHighlightPad(ds);
  }

  updateHighlightPad(ds) {
    const item = getItemById(ds.itemId);
    if (!item) return;

    this.highlightMesh.visible = true;
    if (item.layer === 'wall') {
      const wM = (item.gridW || 1) * UNIT;
      const hM = item.heightM || 0.5;
      this.highlightMesh.scale.set(wM, hM, 1);
      if (ds.surface === 'wall_north') {
        this.highlightMesh.rotation.set(0, 0, 0);
        this.highlightMesh.position.set((ds.gx + (item.gridW || 1) / 2) * UNIT, ds.gy, 0.015);
      } else {
        this.highlightMesh.rotation.set(0, Math.PI / 2, 0);
        this.highlightMesh.position.set(0.015, ds.gy, (ds.gz + (item.gridW || 1) / 2) * UNIT);
      }
    } else {
      const { w, d } = getFootprint(ds.itemId, ds.rot);
      this.highlightMesh.rotation.set(-Math.PI / 2, 0, 0);
      this.highlightMesh.scale.set(w * UNIT, d * UNIT, 1);
      this.highlightMesh.position.set((ds.gx + w / 2) * UNIT, 0.02, (ds.gz + d / 2) * UNIT);
    }
  }

  commitDrag() {
    const ds = this.dragState;
    if (!ds) return;

    let result;
    if (ds.valid) {
      if (ds.isNew) {
        result = myhomeStore.placeNewItem({
          itemId: ds.itemId,
          surface: ds.surface,
          gx: ds.gx,
          gz: ds.gz,
          gy: ds.gy,
          rot: ds.rot,
        });
      } else {
        result = myhomeStore.movePlacedItem(ds.uid, {
          surface: ds.surface,
          gx: ds.gx,
          gz: ds.gz,
          gy: ds.gy,
          rot: ds.rot,
        });
      }
    }

    const prevUid = ds.uid;
    this.cleanupDragVisuals();

    if (result?.ok) {
      const targetUid = result.placed.uid;
      const mesh = this.placedMeshes.get(targetUid);
      if (mesh) mesh.visible = true;
      this.selectFurniture(targetUid);
    } else {
      if (prevUid) {
        const origMesh = this.placedMeshes.get(prevUid);
        if (origMesh) origMesh.visible = true;
      }
      this.callbacks.onToast?.('여기에는 놓을 수 없어요!');
    }
  }

  cancelDrag() {
    if (!this.dragState) return;
    if (this.dragState.uid) {
      const origMesh = this.placedMeshes.get(this.dragState.uid);
      if (origMesh) origMesh.visible = true;
    }
    this.cleanupDragVisuals();
  }

  cleanupDragVisuals() {
    if (this.dragState?.ghost) {
      this.helperGroup.remove(this.dragState.ghost);
      disposeObject3D(this.dragState.ghost);
    }
    this.highlightMesh.visible = false;
    this.dragState = null;
  }

  // ======================== 5. 선택 · 2D 좌표 투영 · 시점 전환 ========================

  selectFurniture(uid) {
    this.selectedUid = uid || null;
    this.updateSelectionRing();
    this.emitSelection(this.selectedUid);
  }

  updateSelectionRing() {
    if (!this.selectedUid || this.mode !== 'edit') {
      this.selectionRing.visible = false;
      return;
    }
    const entry = myhomeStore.getPlacedByUid(this.selectedUid);
    const item = entry ? getItemById(entry.itemId) : null;
    if (!entry || !item || item.layer === 'wall') {
      this.selectionRing.visible = false;
      return;
    }

    const { w, d } = getFootprint(entry.itemId, entry.rot || 0);
    const radius = Math.max(w, d) * UNIT * 0.62;
    this.selectionRing.scale.set(radius / 0.5, radius / 0.5, 1);
    this.selectionRing.position.set((entry.gx + w / 2) * UNIT, 0.025, (entry.gz + d / 2) * UNIT);
    this.selectionRing.visible = true;
  }

  getScreenPositionForUid(uid) {
    const mesh = this.placedMeshes.get(uid);
    const entry = myhomeStore.getPlacedByUid(uid);
    const item = entry ? getItemById(entry.itemId) : null;
    if (!mesh || !item) return null;

    const worldPos = mesh.position.clone();
    worldPos.y += item.layer === 'wall' ? (item.heightM || 0.5) * 0.6 + 0.12 : (item.heightM || 0.8) + 0.25;
    worldPos.project(this.camera);

    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((worldPos.x + 1) / 2) * rect.width,
      y: ((-worldPos.y + 1) / 2) * rect.height,
    };
  }

  emitSelection(uid) {
    if (!uid) {
      this.callbacks.onSelectChange?.(null);
      return;
    }
    const placed = myhomeStore.getPlacedByUid(uid);
    if (!placed) {
      this.callbacks.onSelectChange?.(null);
      return;
    }
    this.callbacks.onSelectChange?.({
      uid,
      placed,
      item: getItemById(placed.itemId),
      screenPos: this.getScreenPositionForUid(uid),
    });
  }

  cycleCameraView() {
    this.camPresetIdx = (this.camPresetIdx + 1) % CAMERA_PRESETS.length;
    const preset = CAMERA_PRESETS[this.camPresetIdx];
    this.camTarget.azimuth = preset.azimuth;
    this.camTarget.polar = preset.polar;
    return this.camPresetIdx;
  }

  setMode(mode) {
    const prevMode = this.mode;
    this.mode = mode === 'view' ? 'view' : 'edit';
    this.cancelDrag();
    this.selectFurniture(null);
    this.moveInput.x = 0;
    this.moveInput.z = 0;
    this.keys = {};
    if (this.gridHelper) this.gridHelper.visible = this.mode === 'edit';

    if (prevMode !== this.mode) {
      if (this.mode === 'view' && this.playerAvatar) {
        // 같은 영웅이 방 친구로 걷고 있었다면 그 위치에서 자연스럽게 이어받기
        const sameComp = this.companions.find((c) => c.heroId === this.playerAvatar.heroId);
        if (sameComp) {
          this.playerAvatar.pivot.position.set(sameComp.pivot.position.x, 0, sameComp.pivot.position.z);
          this.playerAvatar.pivot.rotation.y = sameComp.pivot.rotation.y;
        } else {
          const spot = this.findOpenSpot(this.companions.map((c) => c.pivot.position));
          this.playerAvatar.pivot.position.set(spot.x, 0, spot.z);
        }
        this.playerAvatar.velY = 0;
        this.playerAvatar.grounded = true;
      } else if (this.mode === 'edit' && this.playerAvatar) {
        const sameComp = this.companions.find((c) => c.heroId === this.playerAvatar.heroId);
        if (sameComp) {
          sameComp.pivot.position.set(this.playerAvatar.pivot.position.x, 0, this.playerAvatar.pivot.position.z);
          sameComp.pivot.rotation.y = this.playerAvatar.pivot.rotation.y;
          sameComp.velY = 0;
          sameComp.grounded = true;
        }
      }
    }
    this.syncActorVisibility();
  }

  syncActorVisibility() {
    const isView = this.mode === 'view';
    const playerHeroId = this.playerAvatar ? this.playerAvatar.heroId : null;
    if (this.playerAvatar) {
      this.playerAvatar.pivot.visible = isView;
      this.playerAvatar.shadow.visible = isView;
    }
    for (const c of this.companions) {
      const hideDup = isView && playerHeroId && c.heroId === playerHeroId;
      c.pivot.visible = !hideDup;
      c.shadow.visible = !hideDup;
    }
  }

  // ======================== 6. 포인터 · 키보드 이벤트 (터치 충돌 방지) ========================

  bindEvents() {
    this.onPointerDown = this.handlePointerDown.bind(this);
    this.onPointerMove = this.handlePointerMove.bind(this);
    this.onPointerUp = this.handlePointerUp.bind(this);
    this.onResize = this.handleResize.bind(this);
    this.onKeyDown = (e) => {
      if (this.mode !== 'view') return;
      this.keys[e.code] = true;
      if (e.code === 'Space') {
        e.preventDefault();
        this.jumpAvatar();
      }
    };
    this.onKeyUp = (e) => {
      this.keys[e.code] = false;
    };

    this.canvas.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);
    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
  }

  pickFurnitureAt(clientX, clientY) {
    this.setRayFromClient(clientX, clientY, false);
    const hits = this.raycaster.intersectObjects(this.furnitureGroup.children, true);
    for (const h of hits) {
      if (h.object.userData?.uid) return h.object.userData.uid;
    }
    return null;
  }

  pickCompanionAt(clientX, clientY) {
    const visiblePivots = this.companions.filter((c) => c.pivot.visible).map((c) => c.pivot);
    if (visiblePivots.length === 0) return null;
    this.setRayFromClient(clientX, clientY, false);
    const hits = this.raycaster.intersectObjects(visiblePivots, true);
    for (const h of hits) {
      let cur = h.object;
      while (cur) {
        if (cur.userData?.companionHeroId) {
          return this.companions.find((c) => c.heroId === cur.userData.companionHeroId) || null;
        }
        cur = cur.parent;
      }
    }
    return null;
  }

  handlePointerDown(e) {
    if (this.dragState) return;
    this.canvas.setPointerCapture?.(e.pointerId);

    const hitUid = this.pickFurnitureAt(e.clientX, e.clientY);
    const hitCompanion = this.pickCompanionAt(e.clientX, e.clientY);
    this.pointerDownInfo = {
      x: e.clientX,
      y: e.clientY,
      hitUid,
      hitCompanion,
      moved: false,
    };
    this.lastPointer = { x: e.clientX, y: e.clientY };

    // 빈 공간(또는 구경 모드)이면 부드러운 카메라 시점 회전 준비
    this.isCameraDragging = !hitUid || this.mode === 'view';
  }

  handlePointerMove(e) {
    // 1) 가구 드래그 진행 중 → 카메라 잠금 유지
    if (this.dragState) {
      this.updateDragAt(e.clientX, e.clientY);
      return;
    }

    if (!this.pointerDownInfo) return;

    const dx = e.clientX - this.pointerDownInfo.x;
    const dy = e.clientY - this.pointerDownInfo.y;
    const dist = Math.hypot(dx, dy);

    // 2) 꾸미기 모드에서 설치된 가구를 일정 거리 이상 끌면 즉시 드래그 이동 시작
    if (this.mode === 'edit' && this.pointerDownInfo.hitUid && dist > DRAG_THRESHOLD_PX) {
      this.isCameraDragging = false;
      this.pointerDownInfo.moved = true;
      this.startExistingItemDrag(this.pointerDownInfo.hitUid, e.clientX, e.clientY);
      return;
    }

    // 3) 빈 공간 드래그 시 카메라 시점 회전 (안전 각도 클램프)
    if (this.isCameraDragging && dist > 4) {
      this.pointerDownInfo.moved = true;
      const moveX = e.clientX - this.lastPointer.x;
      const moveY = e.clientY - this.lastPointer.y;
      this.camTarget.azimuth = Math.min(
        Math.PI * 0.44,
        Math.max(Math.PI * 0.06, this.camTarget.azimuth - moveX * 0.005)
      );
      this.camTarget.polar = Math.min(
        1.18,
        Math.max(0.55, this.camTarget.polar - moveY * 0.004)
      );
    }

    this.lastPointer = { x: e.clientX, y: e.clientY };
  }

  handlePointerUp(_e) {
    if (this.dragState) {
      this.commitDrag();
      this.pointerDownInfo = null;
      this.isCameraDragging = false;
      return;
    }

    if (this.pointerDownInfo && !this.pointerDownInfo.moved) {
      const uid = this.pointerDownInfo.hitUid;
      const comp = this.pointerDownInfo.hitCompanion;
      if (this.mode === 'edit') {
        if (uid) {
          this.selectFurniture(uid);
        } else if (comp) {
          this.selectFurniture(null);
          this.reactCompanionTap(comp);
        } else {
          this.selectFurniture(null);
        }
      } else {
        if (comp) {
          this.reactCompanionTap(comp);
        } else if (uid) {
          this.triggerInteraction(uid);
        }
      }
    }

    this.pointerDownInfo = null;
    this.isCameraDragging = false;
  }

  handleResize() {
    if (this.disposed) return;
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  // ======================== 7. Phase 5 구경 모드 · 3명 자유 이동 영웅 · 파티클 ========================

  setMoveInput(nx, nz) {
    this.moveInput.x = Number(nx) || 0;
    this.moveInput.z = Number(nz) || 0;
  }

  jumpAvatar() {
    if (this.mode !== 'view' || !this.playerAvatar) return;
    if (this.playerAvatar.grounded) {
      this.playerAvatar.velY = JUMP_VEL;
      this.playerAvatar.grounded = false;
      this.playerAvatar.rig.playAnim?.('jump', 0.65);
    }
  }

  getFloorColliders() {
    const placed = myhomeStore.getState().placed;
    const boxes = [];
    for (const p of placed) {
      const item = getItemById(p.itemId);
      if (!item || item.layer !== 'floor') continue; // rug·wall 제외
      const { w, d } = getFootprint(p.itemId, p.rot || 0);
      boxes.push({
        uid: p.uid,
        itemId: p.itemId,
        item,
        minX: p.gx * UNIT,
        maxX: (p.gx + w) * UNIT,
        minZ: p.gz * UNIT,
        maxZ: (p.gz + d) * UNIT,
        heightM: item.heightM || 0.7,
      });
    }
    return boxes;
  }

  isPointBlocked(x, z, colliders, pad = HERO_RADIUS) {
    const sizeM = myhomeStore.getGridSize() * UNIT;
    if (x < 0.28 || x > sizeM - 0.28 || z < 0.28 || z > sizeM - 0.28) return true;
    for (const b of colliders) {
      if (x > b.minX - pad && x < b.maxX + pad && z > b.minZ - pad && z < b.maxZ + pad) {
        return true;
      }
    }
    return false;
  }

  findOpenSpot(avoidPositions = []) {
    const gridSize = myhomeStore.getGridSize();
    const sizeM = gridSize * UNIT;
    const colliders = this.getFloorColliders();
    const candidates = [];

    for (let gx = 0; gx < gridSize; gx++) {
      for (let gz = 0; gz < gridSize; gz++) {
        const cx = (gx + 0.5) * UNIT;
        const cz = (gz + 0.5) * UNIT;
        if (!this.isPointBlocked(cx, cz, colliders, 0.16)) {
          const distCenter = Math.hypot(cx - sizeM * 0.52, cz - sizeM * 0.56);
          let minOther = Infinity;
          for (const ap of avoidPositions) {
            minOther = Math.min(minOther, Math.hypot(cx - ap.x, cz - ap.z));
          }
          const spreadBonus = avoidPositions.length > 0 ? Math.min(minOther, 1.8) * 2.4 : 0;
          candidates.push({ x: cx, z: cz, score: distCenter * 0.5 - spreadBonus });
        }
      }
    }

    if (candidates.length > 0) {
      candidates.sort((a, b) => a.score - b.score);
      const topN = Math.min(3, candidates.length);
      return candidates[Math.floor(Math.random() * topN)];
    }
    return { x: sizeM * 0.5, z: sizeM * 0.5 };
  }

  rescueTrappedActors() {
    const colliders = this.getFloorColliders();
    const placedPts = [];
    for (const c of this.companions) {
      if (this.isPointBlocked(c.pivot.position.x, c.pivot.position.z, colliders, 0.14)) {
        const spot = this.findOpenSpot(placedPts);
        c.pivot.position.set(spot.x, 0, spot.z);
        c.targetX = spot.x;
        c.targetZ = spot.z;
        c.state = 'idle';
        c.stateTimer = 0.6;
      }
      placedPts.push(c.pivot.position);
    }
    if (this.playerAvatar && this.playerAvatar.pivot.position.y < 0.05) {
      if (this.isPointBlocked(this.playerAvatar.pivot.position.x, this.playerAvatar.pivot.position.z, colliders, 0.14)) {
        const spot = this.findOpenSpot(placedPts);
        this.playerAvatar.pivot.position.set(spot.x, 0, spot.z);
      }
    }
  }

  makeActorShadow() {
    const shadow = new THREE.Mesh(this.shadowGeo, this.shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.015;
    shadow.userData._sharedGeo = true;
    shadow.userData._sharedMat = true;
    this.actorGroup.add(shadow);
    return shadow;
  }

  disposeRigSafely(rig, pivot, shadow) {
    if (rig && typeof rig.dispose === 'function') {
      try { rig.dispose(); } catch (_) {}
    }
    if (pivot) {
      this.actorGroup.remove(pivot);
      disposeObject3D(pivot);
    }
    if (shadow) {
      this.actorGroup.remove(shadow);
    }
  }

  setAvatar(rigOrMesh, heroId = 'apollo_kid') {
    if (this.playerAvatar) {
      this.disposeRigSafely(this.playerAvatar.rig, this.playerAvatar.pivot, this.playerAvatar.shadow);
      this.playerAvatar = null;
    }
    if (!rigOrMesh) return;

    const rig = rigOrMesh.root ? rigOrMesh : { root: rigOrMesh, update() {}, playAnim() {}, dispose() {} };
    const pivot = new THREE.Group();
    rig.root.scale.setScalar(HERO_SCALE);
    pivot.add(rig.root);

    const spot = this.findOpenSpot(this.companions.map((c) => c.pivot.position));
    pivot.position.set(spot.x, 0, spot.z);
    this.actorGroup.add(pivot);

    const shadow = this.makeActorShadow();
    shadow.position.set(spot.x, 0.015, spot.z);

    this.playerAvatar = {
      heroId,
      rig,
      pivot,
      shadow,
      velY: 0,
      grounded: true,
      walkPhase: 0,
      onFurnitureUid: null,
    };
    this.syncActorVisibility();
  }

  /**
   * 획득한 캐릭터 중 최대 3명을 마이홈에서 자유롭게 돌아다니도록 설정
   * @param {Array<{ heroId: string, name: string, quote?: string, rig: Object }>} heroList
   */
  setRoamingHeroes(heroList = []) {
    // 기존 방 친구 안전 정리
    for (const c of this.companions) {
      this.disposeRigSafely(c.rig, c.pivot, c.shadow);
    }
    this.companions = [];

    const maxN = MYHOME_CONFIG.MAX_ROOM_HEROES || 3;
    const usedPositions = [];
    const list = (heroList || []).slice(0, maxN);

    list.forEach((desc, idx) => {
      if (!desc || !desc.rig) return;
      const rig = desc.rig.root ? desc.rig : { root: desc.rig, update() {}, playAnim() {}, dispose() {} };
      const pivot = new THREE.Group();
      pivot.userData.companionHeroId = desc.heroId;
      rig.root.scale.setScalar(HERO_SCALE);
      rig.root.traverse((ch) => {
        ch.userData.companionHeroId = desc.heroId;
      });
      pivot.add(rig.root);

      const spot = this.findOpenSpot(usedPositions);
      pivot.position.set(spot.x, 0, spot.z);
      pivot.rotation.y = (idx * 2.1) % (Math.PI * 2);
      usedPositions.push({ x: spot.x, z: spot.z });
      this.actorGroup.add(pivot);

      const shadow = this.makeActorShadow();
      shadow.position.set(spot.x, 0.015, spot.z);

      this.companions.push({
        heroId: desc.heroId,
        name: desc.name || desc.heroId,
        quote: desc.quote || '',
        rig,
        pivot,
        shadow,
        speed: 0.72 + idx * 0.11,
        state: idx % 2 === 0 ? 'walk' : 'idle',
        stateTimer: 0.8 + idx * 0.9,
        targetX: spot.x,
        targetZ: spot.z,
        targetInteractUid: null,
        stuckTimer: 0,
        walkPhase: idx * 1.7,
        velY: 0,
        grounded: true,
        lastPosX: spot.x,
        lastPosZ: spot.z,
      });
    });

    // 첫 목표 지점 즉시 할당
    for (const c of this.companions) {
      if (c.state === 'walk') this.pickNextCompanionGoal(c);
    }
    this.syncActorVisibility();
  }

  pickNextCompanionGoal(comp) {
    const gridSize = myhomeStore.getGridSize();
    const sizeM = gridSize * UNIT;
    const colliders = this.getFloorColliders();
    comp.targetInteractUid = null;

    // 30% 확률로 방 안의 가구(침대·소파·거울·장농) 구경하러 이동
    const placed = myhomeStore.getState().placed;
    const interesting = placed.filter((p) => {
      const it = getItemById(p.itemId);
      return it && (it.interact || it.isBed);
    });
    if (interesting.length > 0 && Math.random() < 0.32) {
      const pick = interesting[Math.floor(Math.random() * interesting.length)];
      const it = getItemById(pick.itemId);
      let gx = pick.gx;
      let gz = pick.gz;
      if (it.layer === 'wall') {
        if (pick.surface === 'wall_north') {
          gx = Math.min(gridSize - 1, Math.max(0, pick.gx));
          gz = 1;
        } else {
          gx = 1;
          gz = Math.min(gridSize - 1, Math.max(0, pick.gz));
        }
      } else {
        const { w, d } = getFootprint(pick.itemId, pick.rot || 0);
        const sideOpts = [
          { x: (pick.gx + w * 0.5) * UNIT, z: (pick.gz + d + 0.55) * UNIT },
          { x: (pick.gx + w + 0.55) * UNIT, z: (pick.gz + d * 0.5) * UNIT },
          { x: (pick.gx - 0.55) * UNIT, z: (pick.gz + d * 0.5) * UNIT },
          { x: (pick.gx + w * 0.5) * UNIT, z: (pick.gz - 0.55) * UNIT },
        ];
        for (const pt of sideOpts) {
          if (!this.isPointBlocked(pt.x, pt.z, colliders, HERO_RADIUS)) {
            comp.targetX = pt.x;
            comp.targetZ = pt.z;
            comp.targetInteractUid = pick.uid;
            comp.state = 'walk';
            comp.stateTimer = 4.5;
            comp.stuckTimer = 0;
            return;
          }
        }
      }
      const wx = (gx + 0.5) * UNIT;
      const wz = (gz + 0.5) * UNIT;
      if (!this.isPointBlocked(wx, wz, colliders, HERO_RADIUS)) {
        comp.targetX = wx;
        comp.targetZ = wz;
        comp.targetInteractUid = pick.uid;
        comp.state = 'walk';
        comp.stateTimer = 4.5;
        comp.stuckTimer = 0;
        return;
      }
    }

    // 일반 자유 산책 지점 탐색 (최대 10회 시도)
    for (let attempt = 0; attempt < 10; attempt++) {
      const tx = 0.35 + Math.random() * Math.max(0.4, sizeM - 0.7);
      const tz = 0.35 + Math.random() * Math.max(0.4, sizeM - 0.7);
      if (Math.hypot(tx - comp.pivot.position.x, tz - comp.pivot.position.z) < 0.65) continue;
      if (!this.isPointBlocked(tx, tz, colliders, HERO_RADIUS)) {
        comp.targetX = tx;
        comp.targetZ = tz;
        comp.state = 'walk';
        comp.stateTimer = 4.0 + Math.random() * 2.5;
        comp.stuckTimer = 0;
        return;
      }
    }

    comp.state = 'idle';
    comp.stateTimer = 1.5 + Math.random() * 1.5;
  }

  reactCompanionTap(comp) {
    if (!comp || !comp.pivot.visible) return;
    // 카메라 쪽으로 몸 돌리고 점프 + 환호!
    const dx = this.camera.position.x - comp.pivot.position.x;
    const dz = this.camera.position.z - comp.pivot.position.z;
    comp.pivot.rotation.y = Math.atan2(dx, dz);
    if (comp.grounded) {
      comp.velY = 3.4;
      comp.grounded = false;
    }
    comp.state = 'idle';
    comp.stateTimer = 1.8;
    comp.rig.playAnim?.('cheer', 0.9);
    this.spawnParticles(comp.pivot.position.x, comp.pivot.position.y + 0.65, comp.pivot.position.z, 'cheer');
    this.callbacks.onHeroTap?.({
      heroId: comp.heroId,
      name: comp.name,
      quote: comp.quote,
    });
  }

  applyWalkLimbs(rig, walkPhase, isMoving, grounded) {
    if (!rig || !rig.legL || !rig.legR || !rig.armL || !rig.armR) return;
    if (isMoving && grounded && rig.animMode === 'idle') {
      const sw = Math.sin(walkPhase);
      rig.legL.rotation.x = sw * 0.68;
      rig.legR.rotation.x = -sw * 0.68;
      rig.armL.rotation.x = -sw * 0.52;
      rig.armR.rotation.x = sw * 0.45;
      if (rig.bodyBounce) rig.bodyBounce.position.y = Math.abs(Math.cos(walkPhase)) * 0.06;
    } else if (rig.animMode === 'idle') {
      rig.legL.rotation.x *= 0.82;
      rig.legR.rotation.x *= 0.82;
      rig.armL.rotation.x *= 0.82;
      rig.armR.rotation.x *= 0.82;
    }
  }

  resolveHorizontalMove(curX, curZ, nextX, nextZ, curY, colliders, allowClimbLow) {
    const sizeM = myhomeStore.getGridSize() * UNIT;
    const minB = 0.25;
    const maxB = sizeM - 0.25;
    let fx = Math.min(maxB, Math.max(minB, nextX));
    let fz = Math.min(maxB, Math.max(minB, nextZ));

    const hitsAt = (tx, tz) => {
      for (const b of colliders) {
        if (allowClimbLow && b.heightM <= 0.75 && curY >= b.heightM - 0.22) continue;
        if (tx > b.minX - HERO_RADIUS && tx < b.maxX + HERO_RADIUS && tz > b.minZ - HERO_RADIUS && tz < b.maxZ + HERO_RADIUS) {
          return true;
        }
      }
      return false;
    };

    if (!hitsAt(fx, fz)) return { x: fx, z: fz };
    // X축만 슬라이딩 시도
    if (!hitsAt(fx, curZ)) return { x: fx, z: curZ };
    // Z축만 슬라이딩 시도
    if (!hitsAt(curX, fz)) return { x: curX, z: fz };
    return { x: curX, z: curZ };
  }

  updatePlayerAvatar(dt) {
    const av = this.playerAvatar;
    if (!av || this.mode !== 'view' || !av.pivot.visible) return;

    const colliders = this.getFloorColliders();
    let jx = this.moveInput.x;
    let jz = this.moveInput.z;
    if (this.keys.ArrowLeft || this.keys.KeyA) jx -= 1;
    if (this.keys.ArrowRight || this.keys.KeyD) jx += 1;
    if (this.keys.ArrowUp || this.keys.KeyW) jz -= 1;
    if (this.keys.ArrowDown || this.keys.KeyS) jz += 1;

    const mag = Math.hypot(jx, jz);
    const isMoving = mag > 0.08;
    const pos = av.pivot.position;

    if (isMoving) {
      const nx = jx / Math.max(1, mag);
      const nz = jz / Math.max(1, mag);
      // 카메라 방위각(azimuth) 기준 화면 방향 보정
      const az = this.camCur.azimuth;
      const wx = nx * Math.cos(az) + nz * Math.sin(az);
      const wz = -nx * Math.sin(az) + nz * Math.cos(az);

      const speed = av.grounded ? 1.85 : 1.65;
      const moved = this.resolveHorizontalMove(
        pos.x,
        pos.z,
        pos.x + wx * speed * dt,
        pos.z + wz * speed * dt,
        pos.y,
        colliders,
        true
      );
      pos.x = moved.x;
      pos.z = moved.z;

      const targetRot = Math.atan2(wx, wz);
      let diff = targetRot - av.pivot.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      av.pivot.rotation.y += diff * Math.min(1, dt * 14);
      if (av.grounded) av.walkPhase += dt * 12;
    }

    // 바닥 / 낮은 가구(침대·소파) 착지 높이 계산
    let groundY = 0;
    let standFurniture = null;
    for (const b of colliders) {
      if (b.heightM <= 0.75) {
        if (pos.x >= b.minX - 0.08 && pos.x <= b.maxX + 0.08 && pos.z >= b.minZ - 0.08 && pos.z <= b.maxZ + 0.08) {
          if (pos.y >= b.heightM - 0.22) {
            if (b.heightM > groundY) {
              groundY = b.heightM;
              standFurniture = b;
            }
          }
        }
      }
    }

    const wasGrounded = av.grounded;
    av.velY += GRAVITY * dt;
    pos.y += av.velY * dt;
    if (pos.y <= groundY) {
      pos.y = groundY;
      av.velY = 0;
      av.grounded = true;
      // 침대·소파 위로 착지 시 자동 반동 + 별 파티클 발동!
      if (!wasGrounded && standFurniture && standFurniture.item.interact === 'bounce') {
        this.triggerInteraction(standFurniture.uid);
      }
      av.onFurnitureUid = standFurniture ? standFurniture.uid : null;
    } else {
      av.grounded = false;
    }

    // 그림자 갱신
    av.shadow.position.set(pos.x, groundY + 0.015, pos.z);
    const shScale = Math.max(0.45, 1 - (pos.y - groundY) * 0.45);
    av.shadow.scale.setScalar(shScale);

    av.rig.update?.(dt);
    this.applyWalkLimbs(av.rig, av.walkPhase, isMoving, av.grounded);

    // 거울 앞 0.85m 접근 시 3초 쿨다운으로 자동 sparkle 발동
    if (this.mirrorCooldown > 0) {
      this.mirrorCooldown -= dt;
    } else {
      for (const p of myhomeStore.getState().placed) {
        if (p.itemId === 'mirror_oval' || p.itemId === 'mirror_gold') {
          const m = this.placedMeshes.get(p.uid);
          if (m && Math.hypot(m.position.x - pos.x, m.position.z - pos.z) <= 0.85) {
            this.mirrorCooldown = 3.0;
            this.triggerInteraction(p.uid);
            break;
          }
        }
      }
    }
  }

  updateCompanions(dt) {
    if (this.companions.length === 0) return;
    const colliders = this.getFloorColliders();

    for (let i = 0; i < this.companions.length; i++) {
      const c = this.companions[i];
      if (!c.pivot.visible) continue;

      const pos = c.pivot.position;
      let isMoving = false;
      c.stateTimer -= dt;

      if (c.state === 'walk') {
        const dx = c.targetX - pos.x;
        const dz = c.targetZ - pos.z;
        const dist = Math.hypot(dx, dz);

        if (dist < 0.16 || c.stateTimer <= 0) {
          c.state = 'idle';
          c.stateTimer = 1.6 + Math.random() * 2.4;
          // 가구 구경하러 도착했으면 바라보고 귀엽게 환호/점프!
          if (c.targetInteractUid) {
            const fm = this.placedMeshes.get(c.targetInteractUid);
            if (fm) {
              c.pivot.rotation.y = Math.atan2(fm.position.x - pos.x, fm.position.z - pos.z);
              c.rig.playAnim?.(Math.random() < 0.5 ? 'cheer' : 'jump', 0.8);
              if (c.grounded) {
                c.velY = 2.8;
                c.grounded = false;
              }
              this.spawnParticles(pos.x, pos.y + 0.62, pos.z, 'sparkle');
            }
            c.targetInteractUid = null;
          } else if (Math.random() < 0.25 && c.grounded) {
            c.velY = 2.6;
            c.grounded = false;
            c.rig.playAnim?.('jump', 0.6);
          }
        } else {
          let dirX = dx / dist;
          let dirZ = dz / dist;

          // 다른 방 친구 및 플레이어와 겹치지 않도록 부드러운 거리 유지
          for (let j = 0; j < this.companions.length; j++) {
            if (i === j || !this.companions[j].pivot.visible) continue;
            const op = this.companions[j].pivot.position;
            const sepX = pos.x - op.x;
            const sepZ = pos.z - op.z;
            const sd = Math.hypot(sepX, sepZ);
            if (sd > 0.001 && sd < 0.72) {
              dirX += (sepX / sd) * 1.25;
              dirZ += (sepZ / sd) * 1.25;
            }
          }
          if (this.playerAvatar && this.playerAvatar.pivot.visible) {
            const pp = this.playerAvatar.pivot.position;
            const sepX = pos.x - pp.x;
            const sepZ = pos.z - pp.z;
            const sd = Math.hypot(sepX, sepZ);
            if (sd > 0.001 && sd < 0.72) {
              dirX += (sepX / sd) * 1.25;
              dirZ += (sepZ / sd) * 1.25;
            }
          }

          const nLen = Math.hypot(dirX, dirZ) || 1;
          dirX /= nLen;
          dirZ /= nLen;

          const moved = this.resolveHorizontalMove(
            pos.x,
            pos.z,
            pos.x + dirX * c.speed * dt,
            pos.z + dirZ * c.speed * dt,
            pos.y,
            colliders,
            false
          );
          const stepMoved = Math.hypot(moved.x - pos.x, moved.z - pos.z);
          pos.x = moved.x;
          pos.z = moved.z;

          if (stepMoved < 0.002) {
            c.stuckTimer += dt;
            if (c.stuckTimer > 0.45) {
              this.pickNextCompanionGoal(c);
            }
          } else {
            c.stuckTimer = 0;
            isMoving = true;
            const targetRot = Math.atan2(dirX, dirZ);
            let diff = targetRot - c.pivot.rotation.y;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            c.pivot.rotation.y += diff * Math.min(1, dt * 10);
            if (c.grounded) c.walkPhase += dt * 10;
          }
        }
      } else {
        // idle 대기 후 다음 산책 지점 선택
        if (c.stateTimer <= 0) {
          this.pickNextCompanionGoal(c);
        }
      }

      // 가벼운 점프 중력 처리
      if (!c.grounded || c.velY !== 0) {
        c.velY += GRAVITY * dt;
        pos.y += c.velY * dt;
        if (pos.y <= 0) {
          pos.y = 0;
          c.velY = 0;
          c.grounded = true;
        }
      }

      c.shadow.position.set(pos.x, 0.015, pos.z);
      const shS = Math.max(0.45, 1 - pos.y * 0.45);
      c.shadow.scale.setScalar(shS);

      c.rig.update?.(dt);
      this.applyWalkLimbs(c.rig, c.walkPhase, isMoving, c.grounded);
    }
  }

  spawnParticles(x, y, z, kind = 'bounce') {
    const mat = this.particleMats[kind] || this.particleMats.bounce;
    const count = kind === 'sparkle' ? 10 : 8;
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(this.particleGeo, mat);
      m.position.set(x, y, z);
      m.userData._sharedGeo = true;
      m.userData._sharedMat = true;
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = kind === 'sparkle' ? (0.45 + Math.random() * 0.55) : (0.7 + Math.random() * 0.7);
      m.userData.vx = Math.cos(ang) * spd;
      m.userData.vy = 1.4 + Math.random() * 1.4;
      m.userData.vz = Math.sin(ang) * spd;
      m.userData.life = 0;
      m.userData.maxLife = 0.58 + Math.random() * 0.16;
      this.particleGroup.add(m);
      this.particles.push(m);
    }
  }

  updateParticles(dt) {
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
        p.userData.vy -= 4.2 * dt;
        p.rotation.x += 6 * dt;
        p.rotation.y += 5 * dt;
        const remain = 1 - p.userData.life / p.userData.maxLife;
        p.scale.setScalar(Math.max(0.01, remain));
      }
    }
  }

  triggerInteraction(uid) {
    const mesh = this.placedMeshes.get(uid);
    const entry = myhomeStore.getPlacedByUid(uid);
    const item = entry ? getItemById(entry.itemId) : null;
    if (!mesh || !item || !item.interact) return;

    if (item.interact === 'chime' && mesh.userData.clockHands) {
      const hands = mesh.userData.clockHands;
      const startZ = hands.rotation.z;
      this.activeAnims.push({
        t: 0,
        dur: 0.7,
        update: (p) => {
          hands.rotation.z = startZ - Math.PI * 2 * p;
        },
      });
      this.spawnParticles(mesh.position.x, mesh.position.y, mesh.position.z + 0.12, 'sparkle');
    } else if (item.interact === 'bounce') {
      this.activeAnims.push({
        t: 0,
        dur: 0.45,
        update: (p) => {
          const s = 1 + Math.sin(p * Math.PI) * 0.12;
          mesh.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s));
        },
        done: () => mesh.scale.set(1, 1, 1),
      });
      this.spawnParticles(mesh.position.x, (item.heightM || 0.6) + 0.15, mesh.position.z, 'bounce');
    } else if (item.interact === 'sparkle') {
      const py = item.layer === 'wall' ? mesh.position.y : (item.heightM || 1.2) * 0.7;
      this.spawnParticles(mesh.position.x, py, mesh.position.z, 'sparkle');
    }

    this.callbacks.onInteract?.(uid, item.interact);
  }

  // ======================== 8. 렌더 루프 & 메모리 완전 해제 ========================

  animate() {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(() => this.animate());

    const dt = Math.min(this.clock.getDelta(), 0.05);
    const lerpK = 1 - Math.exp(-10 * dt);

    // 카메라 부드러운 보간
    this.camCur.azimuth += (this.camTarget.azimuth - this.camCur.azimuth) * lerpK;
    this.camCur.polar += (this.camTarget.polar - this.camCur.polar) * lerpK;
    this.camCur.dist += (this.camTarget.dist - this.camCur.dist) * lerpK;

    const sinP = Math.sin(this.camCur.polar);
    this.camera.position.set(
      this.camLookAt.x + this.camCur.dist * sinP * Math.sin(this.camCur.azimuth),
      this.camLookAt.y + this.camCur.dist * Math.cos(this.camCur.polar),
      this.camLookAt.z + this.camCur.dist * sinP * Math.cos(this.camCur.azimuth)
    );
    this.camera.lookAt(this.camLookAt);

    // 플레이어 아바타 & 최대 3명 자유 이동 영웅 & 미니 파티클 갱신
    this.updatePlayerAvatar(dt);
    this.updateCompanions(dt);
    this.updateParticles(dt);

    // 1회성 가구 상호작용 애니메이션 갱신
    for (let i = this.activeAnims.length - 1; i >= 0; i--) {
      const anim = this.activeAnims[i];
      anim.t += dt;
      const p = Math.min(1, anim.t / anim.dur);
      anim.update(p);
      if (p >= 1) {
        anim.done?.();
        this.activeAnims.splice(i, 1);
      }
    }

    // 선택된 가구의 플로팅 액션 바 2D 좌표 추적
    if (this.selectedUid && this.mode === 'edit') {
      this.callbacks.onSelectScreenMove?.(this.getScreenPositionForUid(this.selectedUid));
    }

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;

    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.unsubscribeStore?.();

    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);

    this.cleanupDragVisuals();

    // 캐릭터 리그 우선 안전 해제 (myth-3d.js activeRigs & 공용 아웃라인 보호)
    if (this.playerAvatar) {
      this.disposeRigSafely(this.playerAvatar.rig, this.playerAvatar.pivot, this.playerAvatar.shadow);
      this.playerAvatar = null;
    }
    for (const c of this.companions) {
      this.disposeRigSafely(c.rig, c.pivot, c.shadow);
    }
    this.companions = [];

    for (const p of this.particles) {
      this.particleGroup.remove(p);
    }
    this.particles = [];
    this.shadowGeo?.dispose();
    this.shadowMat?.dispose();
    this.particleGeo?.dispose();
    Object.values(this.particleMats || {}).forEach((m) => m.dispose());

    disposeObject3D(this.scene);
    this.placedMeshes.clear();

    this.renderer.dispose();
    if (this.canvas.parentNode) {
      this.canvas.parentNode.removeChild(this.canvas);
    }
  }
}
