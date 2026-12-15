/* =========================================================
 * js/world/map-playground.js · 포켓몬 야외 놀이터 3D 맵 빌더 & 설치/상호작용 컨트롤러
 * - 완전 독립 모듈 (myhome/* 의존성 없음)
 * - map-hub.js와 동일한 3층 쌍둥이 섬 (바다 150×150 · 모래 27.5×27.5 · 잔디 25×25 · bounds 11.4)
 * - 중앙 20×20 1m 격자 배치 · 기구 6종 실시간 렌더링 · 임시 배치/바닥 드래그/회전/완료 UX
 * - 영웅 & 포켓몬 공용 기구 슬롯 예약 및 실시간 기구 애니메이션 연동
 * ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { createLabelSprite, toonMat, buildVoxelTree, disposeObject3D } from './three-utils.js?v=20261207l';
import {
  PLAYGROUND_GRID_SIZE,
  PLAYGROUND_GRID_HALF,
  getPlaygroundItem,
  normalizeRotSteps,
  getRotatedFootprint,
  gridToWorldCenter,
  getItemWorldMeta,
  buildPlaygroundItemMesh
} from './playground-catalog.js?v=20261215a';
import {
  PORTAL_KEEPOUT_RECT,
  loadPlaygroundData,
  canPlaceAt,
  findNearestValidGrid,
  snapWorldToGrid,
  placePlaygroundItem,
  movePlacedItem,
  removePlacedItem
} from './playground-store.js?v=20261215a';

const GROUND_PLANE = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const _tmpRaycaster = new THREE.Raycaster();
const _tmpNdc = new THREE.Vector2();
const _tmpHit = new THREE.Vector3();

function buildGridOverlay() {
  const overlay = new THREE.Group();
  overlay.name = 'PlaygroundGridOverlay';
  overlay.visible = false;

  const half = PLAYGROUND_GRID_HALF;
  const positions = [];
  for (let i = 0; i <= PLAYGROUND_GRID_SIZE; i++) {
    const coord = -half + i;
    // Z 방향 선 (x 고정)
    positions.push(coord, 0.03, -half, coord, 0.03, half);
    // X 방향 선 (z 고정)
    positions.push(-half, 0.03, coord, half, 0.03, coord);
  }
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  const lineMat = new THREE.LineBasicMaterial({
    color: 0xFFFFFF,
    transparent: true,
    opacity: 0.42
  });
  const lines = new THREE.LineSegments(lineGeo, lineMat);
  overlay.add(lines);

  // 외곽 테두리 강조
  const borderPositions = [
    -half, 0.04, -half,  half, 0.04, -half,
     half, 0.04, -half,  half, 0.04,  half,
     half, 0.04,  half, -half, 0.04,  half,
    -half, 0.04,  half, -half, 0.04, -half
  ];
  const borderGeo = new THREE.BufferGeometry();
  borderGeo.setAttribute('position', new THREE.Float32BufferAttribute(borderPositions, 3));
  const borderMat = new THREE.LineBasicMaterial({
    color: 0xFEF08A,
    transparent: true,
    opacity: 0.85
  });
  overlay.add(new THREE.LineSegments(borderGeo, borderMat));

  // 남쪽 귀환 포털 배치 금지 구역 표시
  const kw = PORTAL_KEEPOUT_RECT.maxGx - PORTAL_KEEPOUT_RECT.minGx + 1;
  const kd = PORTAL_KEEPOUT_RECT.maxGz - PORTAL_KEEPOUT_RECT.minGz + 1;
  const kc = gridToWorldCenter(PORTAL_KEEPOUT_RECT.minGx, PORTAL_KEEPOUT_RECT.minGz, kw, kd);
  const keepoutPad = new THREE.Mesh(
    new THREE.PlaneGeometry(kw - 0.08, kd - 0.08),
    new THREE.MeshBasicMaterial({
      color: 0xEF4444,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide
    })
  );
  keepoutPad.rotation.x = -Math.PI / 2;
  keepoutPad.position.set(kc.wx, 0.035, kc.wz);
  overlay.add(keepoutPad);

  return overlay;
}

function buildExitPortal() {
  const portalGrp = new THREE.Group();
  portalGrp.name = 'PlaygroundExitPortal';
  portalGrp.position.set(0, 0, 10.65);

  const postMat = toonMat(0x92400E);
  const archMat = toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.35 });
  const padMat = toonMat(0x38BDF8, { emissive: 0x0EA5E9, emissiveIntensity: 0.72 });

  const postL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.0, 0.24), postMat);
  postL.position.set(-1.15, 1.0, 0);
  postL.castShadow = true;
  const postR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.0, 0.24), postMat);
  postR.position.set(1.15, 1.0, 0);
  postR.castShadow = true;

  const arch = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.16, 8, 22, Math.PI), archMat);
  arch.position.set(0, 1.85, 0);

  const pad = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.095, 8, 28), padMat);
  pad.rotation.x = Math.PI / 2;
  pad.position.set(0, 0.07, -1.25);

  const label = createLabelSprite('🏝️ 메인 월드로 돌아가기', {
    bg: 'rgba(14, 116, 144, 0.94)',
    border: '#FEF08A',
    w: 4.1
  });
  label.position.set(0, 3.65, 0);

  portalGrp.add(postL, postR, arch, pad, label);
  return { group: portalGrp, pad };
}

function buildPerimeterDecor(parent) {
  // 중앙 20×20 격자(-10 ~ +10) 바깥쪽 외곽(±10.7 ~ ±11.6)에만 나무·꽃·울타리 배치
  const treeCoords = [
    [-11.1, -11.0, 1.05, true],
    [11.1, -11.0, 1.08, true],
    [-11.2, -3.5, 0.92, false],
    [11.2, -3.5, 0.95, false],
    [-11.2, 4.5, 0.95, false],
    [11.2, 4.5, 0.92, false],
    [-11.0, 11.0, 1.0, false],
    [11.0, 11.0, 1.02, false],
    [-4.8, -11.2, 0.92, true],
    [4.8, -11.2, 0.94, true]
  ];
  for (const [tx, tz, sc, pine] of treeCoords) {
    parent.add(buildVoxelTree(tx, tz, sc, pine));
  }

  // 북쪽 잔디 위 환영 표지판 (격자 바깥 z = -10.85)
  const signGrp = new THREE.Group();
  signGrp.position.set(0, 0, -10.85);
  const sPost = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.6, 0.22), toonMat(0x78350F));
  sPost.position.y = 0.8;
  const sBoard = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.95, 0.16), toonMat(0xFEF3C7));
  sBoard.position.y = 1.65;
  const sLabel = createLabelSprite('🎡 포켓몬 야외 놀이터', {
    bg: 'rgba(16, 185, 129, 0.94)',
    border: '#FEF08A',
    w: 4.1
  });
  sLabel.position.set(0, 2.85, 0);
  signGrp.add(sPost, sBoard, sLabel);
  parent.add(signGrp);

  // 외곽 꽃 장식 (격자 바깥 띠 영역)
  const flowerCols = [0xF472B6, 0xFACC15, 0xFFFFFF, 0xC084FC, 0x38BDF8];
  const flowerGeo = new THREE.BoxGeometry(0.22, 0.22, 0.22);
  const flowerMats = flowerCols.map((c) => toonMat(c));
  const spots = [
    [-10.6, -7.2], [10.6, -7.2], [-10.6, 0.6], [10.6, 0.6],
    [-10.6, 8.2], [10.6, 8.2], [-7.5, -10.7], [7.5, -10.7],
    [-2.4, -10.7], [2.4, -10.7], [-6.8, 10.7], [6.8, 10.7]
  ];
  spots.forEach(([fx, fz], idx) => {
    const fl = new THREE.Mesh(flowerGeo, flowerMats[idx % flowerMats.length]);
    fl.position.set(fx, 0.11, fz);
    parent.add(fl);
  });
}

export function buildPlaygroundGroup() {
  const grp = new THREE.Group();
  grp.name = 'PlaygroundWorld';

  const interactables = [];
  const animated = [];
  const platforms = [];
  const colliders = [];

  // 1) map-hub.js와 동일한 3층 쌍둥이 섬 (바다 150×150 · 모래 27.5×27.5 · 잔디 25×25)
  const ocean = new THREE.Mesh(
    new THREE.PlaneGeometry(150, 150),
    toonMat(0x38BDF8, { rough: 0.35, metal: 0.1 })
  );
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.y = -0.55;
  grp.add(ocean);

  const sandBase = new THREE.Mesh(new THREE.BoxGeometry(27.5, 1.1, 27.5), toonMat(0xFDE68A));
  sandBase.position.y = -0.62;
  sandBase.receiveShadow = true;
  grp.add(sandBase);

  const grassTop = new THREE.Mesh(new THREE.BoxGeometry(25, 0.5, 25), toonMat(0x4ADE80));
  grassTop.position.y = -0.25;
  grassTop.receiveShadow = true;
  grp.add(grassTop);

  // 중앙 20×20 잔디 톤 살짝 밝은 밭/잔디광장 마감 (경계 인지 보조)
  const playLawn = new THREE.Mesh(
    new THREE.BoxGeometry(20.1, 0.04, 20.1),
    toonMat(0x5EE892, { rough: 0.78 })
  );
  playLawn.position.y = 0.002;
  playLawn.receiveShadow = true;
  grp.add(playLawn);

  // 2) 외곽 공원 소품 + 남쪽 귀환 포털
  buildPerimeterDecor(grp);
  const exitPortal = buildExitPortal();
  grp.add(exitPortal.group);

  animated.push((t) => {
    exitPortal.pad.scale.setScalar(1 + Math.sin(t * 3.4) * 0.06);
  });

  const EXIT_INTERACTABLE = {
    id: 'playground-exit',
    type: 'exit_playground',
    x: 0,
    z: 9.4,
    radius: 2.1,
    actionIco: '🏝️',
    actionLabel: '메인 월드로 돌아가기',
    guide: '🏝️ 메인 월드(올림포스 허브 섬)로 돌아갈 수 있어!',
    mesh: exitPortal.group
  };

  // 3) 20×20 격자 오버레이
  const gridOverlay = buildGridOverlay();
  grp.add(gridOverlay);

  // 4) 설치 기구 컨테이너 & 드래프트 고스트 컨테이너
  const placedContainer = new THREE.Group();
  placedContainer.name = 'PlaygroundPlacedItems';
  grp.add(placedContainer);

  const draftContainer = new THREE.Group();
  draftContainer.name = 'PlaygroundDraftPreview';
  grp.add(draftContainer);

  // 런타임 맵: uid -> runtime
  const placedMap = new Map();
  // 현재 임시 배치(신규/이동) 드래프트 상태
  let draftState = null;

  function rebuildDerivedPhysics() {
    colliders.length = 0;
    platforms.length = 0;
    interactables.length = 0;

    interactables.push(EXIT_INTERACTABLE);

    placedMap.forEach((rt) => {
      if (draftState && draftState.mode === 'move' && draftState.uid === rt.uid) {
        return;
      }
      const def = rt.itemDef;
      const halfW = rt.fw * 0.5;
      const halfD = rt.fd * 0.5;

      // 비-보행 기구 충돌 박스 (가장자리 0.16m 여유로 이동 걸림 완화)
      if (!def.walkable && def.colliderHeight > 0) {
        const inset = 0.16;
        colliders.push({
          uid: rt.uid,
          minX: rt.wx - Math.max(0.25, halfW - inset),
          maxX: rt.wx + Math.max(0.25, halfW - inset),
          minZ: rt.wz - Math.max(0.25, halfD - inset),
          maxZ: rt.wz + Math.max(0.25, halfD - inset),
          topY: def.colliderHeight
        });
      }

      // 트램펄린은 점프로 직접 올라설 수도 있게 플랫폼 등록
      if (def.id === 'trampoline') {
        platforms.push({
          uid: rt.uid,
          minX: rt.wx - 0.72,
          maxX: rt.wx + 0.72,
          minZ: rt.wz - 0.72,
          maxZ: rt.wz + 0.72,
          topY: def.interaction ? def.interaction.surfaceY : 0.44
        });
      }

      const inter = def.interaction || {};
      interactables.push({
        id: 'pg-item-' + rt.uid,
        type: 'playground_item',
        uid: rt.uid,
        itemId: def.id,
        interactionType: inter.type || 'play',
        x: rt.wx,
        z: rt.wz,
        radius: inter.radius || 2.1,
        actionIco: inter.ico || def.icon,
        actionLabel: inter.label || (def.name + ' 놀기!'),
        guide: inter.guide || (def.icon + ' ' + def.name + '에서 놀아 보자!'),
        mesh: rt.built.group
      });
    });
  }

  function createRuntimeForEntry(entry) {
    const def = getPlaygroundItem(entry.itemId);
    if (!def) return null;
    const built = buildPlaygroundItemMesh(def.id, { uid: entry.uid });
    if (!built) return null;

    const rot = normalizeRotSteps(entry.rot);
    const fp = getRotatedFootprint(def, rot);
    const { wx, wz } = gridToWorldCenter(entry.gx, entry.gz, fp.w, fp.d);
    built.group.position.set(wx, 0, wz);
    built.group.rotation.y = rot * (Math.PI / 2);

    const meta = getItemWorldMeta(def, entry);
    return {
      uid: entry.uid,
      itemId: def.id,
      itemDef: def,
      entry: Object.assign({}, entry),
      built,
      meta,
      wx,
      wz,
      fw: fp.w,
      fd: fp.d,
      rot,
      activeActors: new Map()
    };
  }

  function syncFromStore(pid = null) {
    const data = loadPlaygroundData(pid);
    const nextIds = new Set();

    for (const entry of data.placed) {
      nextIds.add(entry.uid);
      const existing = placedMap.get(entry.uid);
      if (existing && existing.itemId === entry.itemId) {
        const changed =
          existing.entry.gx !== entry.gx ||
          existing.entry.gz !== entry.gz ||
          existing.entry.rot !== entry.rot;
        if (changed) {
          const rot = normalizeRotSteps(entry.rot);
          const fp = getRotatedFootprint(existing.itemDef, rot);
          const { wx, wz } = gridToWorldCenter(entry.gx, entry.gz, fp.w, fp.d);
          existing.entry = Object.assign({}, entry);
          existing.wx = wx;
          existing.wz = wz;
          existing.fw = fp.w;
          existing.fd = fp.d;
          existing.rot = rot;
          existing.meta = getItemWorldMeta(existing.itemDef, entry);
          existing.built.group.position.set(wx, 0, wz);
          existing.built.group.rotation.y = rot * (Math.PI / 2);
        }
        existing.built.group.visible = !(draftState && draftState.mode === 'move' && draftState.uid === entry.uid);
      } else {
        if (existing) {
          placedContainer.remove(existing.built.group);
          existing.built.dispose();
          placedMap.delete(entry.uid);
        }
        const rt = createRuntimeForEntry(entry);
        if (rt) {
          placedContainer.add(rt.built.group);
          placedMap.set(entry.uid, rt);
        }
      }
    }

    // 삭제된 기구 정리
    Array.from(placedMap.keys()).forEach((uid) => {
      if (!nextIds.has(uid)) {
        const old = placedMap.get(uid);
        if (old) {
          placedContainer.remove(old.built.group);
          old.built.dispose();
        }
        placedMap.delete(uid);
      }
    });

    rebuildDerivedPhysics();
    return Array.from(placedMap.values());
  }

  // 기구 애니메이션 프레임 업데이트
  animated.push((t, dt) => {
    placedMap.forEach((rt) => {
      if (!rt.built || !rt.built.group.visible || typeof rt.built.update !== 'function') return;
      const count = rt.activeActors.size;
      let seatStates = null;
      if (rt.itemId === 'swing') {
        seatStates = [false, false];
        rt.activeActors.forEach((info) => {
          if (info && typeof info.seatIndex === 'number' && info.seatIndex >= 0 && info.seatIndex < 2) {
            seatStates[info.seatIndex] = true;
          }
        });
      }
      rt.built.update(t, dt || 0.016, count, seatStates);
    });
    if (draftState && draftState.padMesh) {
      draftState.padMesh.material.opacity = 0.34 + Math.sin(t * 6.0) * 0.1;
    }
  });

  /* ---------- 영웅 & 포켓몬 공용 슬롯 예약 API ---------- */

  function claimItemSlot(uid, actorId) {
    const rt = placedMap.get(uid);
    if (!rt || !rt.meta || !rt.built.group.visible) return null;

    const slots = rt.meta.slots || [];
    if (!slots.length) return null;

    // 이미 예약 중인 actor면 기존 슬롯 반환
    if (rt.activeActors.has(actorId)) {
      const prev = rt.activeActors.get(actorId);
      const slot = slots[prev.slotIndex] || slots[0];
      return Object.assign({}, slot, {
        uid: rt.uid,
        itemId: rt.itemId,
        itemDef: rt.itemDef,
        meta: rt.meta,
        animParts: rt.built.animParts
      });
    }

    const usedSlotIndices = new Set();
    rt.activeActors.forEach((info) => usedSlotIndices.add(info.slotIndex));

    let chosenIdx = -1;
    for (let i = 0; i < slots.length; i++) {
      if (!usedSlotIndices.has(i)) {
        chosenIdx = i;
        break;
      }
    }
    if (chosenIdx < 0) return null;

    const chosen = slots[chosenIdx];
    rt.activeActors.set(actorId, {
      slotIndex: chosenIdx,
      seatIndex: typeof chosen.seatIndex === 'number' ? chosen.seatIndex : chosenIdx,
      startedAt: performance.now()
    });

    return Object.assign({}, chosen, {
      uid: rt.uid,
      itemId: rt.itemId,
      itemDef: rt.itemDef,
      meta: rt.meta,
      animParts: rt.built.animParts
    });
  }

  function releaseItemSlot(uid, actorId) {
    const rt = placedMap.get(uid);
    if (!rt) return false;
    return rt.activeActors.delete(actorId);
  }

  function releaseActorFromAll(actorId) {
    placedMap.forEach((rt) => {
      rt.activeActors.delete(actorId);
    });
  }

  function getAvailablePlayTargets(excludeUid = null) {
    const list = [];
    placedMap.forEach((rt) => {
      if (excludeUid && rt.uid === excludeUid) return;
      if (!rt.built.group.visible) return;
      const totalSlots = (rt.meta && rt.meta.slots && rt.meta.slots.length) || 0;
      if (totalSlots > 0 && rt.activeActors.size < totalSlots) {
        list.push(rt);
      }
    });
    return list;
  }

  /* ---------- 바닥 레이캐스트 & 임시 배치/드래그/회전 UX ---------- */

  function raycastGround(clientX, clientY, domElement, camera) {
    if (!domElement || !camera) return null;
    const rect = domElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    _tmpNdc.set(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    _tmpRaycaster.setFromCamera(_tmpNdc, camera);
    const hit = _tmpRaycaster.ray.intersectPlane(GROUND_PLANE, _tmpHit);
    return hit ? { x: hit.x, z: hit.z } : null;
  }

  function raycastScreenCenterGround(camera) {
    if (!camera) return null;
    _tmpNdc.set(0, 0);
    _tmpRaycaster.setFromCamera(_tmpNdc, camera);
    const hit = _tmpRaycaster.ray.intersectPlane(GROUND_PLANE, _tmpHit);
    if (!hit) return null;
    const lim = PLAYGROUND_GRID_HALF;
    return {
      x: Math.max(-lim, Math.min(lim, hit.x)),
      z: Math.max(-lim, Math.min(lim, hit.z))
    };
  }

  function disposeDraftVisuals() {
    if (!draftState) return;
    if (draftState.built) {
      draftContainer.remove(draftState.built.group);
      draftState.built.dispose();
    }
    if (draftState.padMesh) {
      draftContainer.remove(draftState.padMesh);
      disposeObject3D(draftState.padMesh);
    }
  }

  function updateDraftVisuals() {
    if (!draftState) return;
    const check = canPlaceAt(
      draftState.itemId,
      draftState.gx,
      draftState.gz,
      draftState.rot,
      draftState.mode === 'move' ? draftState.uid : null
    );
    draftState.valid = !!check.ok;
    draftState.reason = check.reason || '';
    draftState.wx = check.wx;
    draftState.wz = check.wz;
    draftState.fw = check.fw;
    draftState.fd = check.fd;

    if (draftState.built) {
      draftState.built.group.position.set(check.wx, 0.02, check.wz);
      draftState.built.group.rotation.y = draftState.rot * (Math.PI / 2);
      draftState.built.setPreviewMode(draftState.valid ? 'valid' : 'invalid');
    }

    if (draftState.padMesh) {
      draftContainer.remove(draftState.padMesh);
      disposeObject3D(draftState.padMesh);
      draftState.padMesh = null;
    }
    const padColor = draftState.valid ? 0x22C55E : 0xEF4444;
    const padMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(check.fw - 0.06, check.fd - 0.06),
      new THREE.MeshBasicMaterial({
        color: padColor,
        transparent: true,
        opacity: 0.38,
        side: THREE.DoubleSide
      })
    );
    padMesh.rotation.x = -Math.PI / 2;
    padMesh.position.set(check.wx, 0.045, check.wz);
    draftContainer.add(padMesh);
    draftState.padMesh = padMesh;
  }

  function getDraftSummary() {
    if (!draftState) return null;
    return {
      mode: draftState.mode,
      uid: draftState.uid || null,
      itemId: draftState.itemId,
      gx: draftState.gx,
      gz: draftState.gz,
      rot: draftState.rot,
      fw: draftState.fw,
      fd: draftState.fd,
      wx: draftState.wx,
      wz: draftState.wz,
      valid: draftState.valid,
      reason: draftState.reason
    };
  }

  function setGridVisible(flag) {
    gridOverlay.visible = !!flag;
  }

  function cancelDraft() {
    if (!draftState) {
      setGridVisible(false);
      return false;
    }
    const prevMoveUid = draftState.mode === 'move' ? draftState.uid : null;
    disposeDraftVisuals();
    draftState = null;
    if (prevMoveUid) {
      const rt = placedMap.get(prevMoveUid);
      if (rt) rt.built.group.visible = true;
    }
    setGridVisible(false);
    rebuildDerivedPhysics();
    return true;
  }

  function beginPlaceDraft(itemId, camera = null, fallbackWorldPos = null) {
    const def = getPlaygroundItem(itemId);
    if (!def) return null;
    cancelDraft();

    const focus = raycastScreenCenterGround(camera)
      || (fallbackWorldPos ? { x: fallbackWorldPos.x || 0, z: fallbackWorldPos.z || 0 } : { x: 0, z: 0 });

    const nearest = findNearestValidGrid(def.id, focus.x, focus.z, 0, null);
    const snapped = nearest || snapWorldToGrid(def.id, focus.x, focus.z, 0);
    const built = buildPlaygroundItemMesh(def.id);
    if (!built) return null;

    draftContainer.add(built.group);
    draftState = {
      mode: 'new',
      uid: null,
      itemId: def.id,
      gx: snapped.gx,
      gz: snapped.gz,
      rot: nearest ? nearest.rot : 0,
      fw: snapped.fw,
      fd: snapped.fd,
      wx: snapped.wx,
      wz: snapped.wz,
      valid: false,
      reason: '',
      built,
      padMesh: null
    };

    setGridVisible(true);
    updateDraftVisuals();
    return getDraftSummary();
  }

  function beginMoveDraft(uid) {
    const rt = placedMap.get(uid);
    if (!rt) return null;
    cancelDraft();

    rt.built.group.visible = false;
    rt.activeActors.clear();

    const built = buildPlaygroundItemMesh(rt.itemId, { uid });
    if (!built) {
      rt.built.group.visible = true;
      return null;
    }

    draftContainer.add(built.group);
    draftState = {
      mode: 'move',
      uid,
      itemId: rt.itemId,
      gx: rt.entry.gx,
      gz: rt.entry.gz,
      rot: rt.rot,
      fw: rt.fw,
      fd: rt.fd,
      wx: rt.wx,
      wz: rt.wz,
      valid: true,
      reason: 'ok',
      built,
      padMesh: null
    };

    setGridVisible(true);
    rebuildDerivedPhysics();
    updateDraftVisuals();
    return getDraftSummary();
  }

  function updateDraftFromWorldPoint(wx, wz) {
    if (!draftState) return null;
    const snapped = snapWorldToGrid(draftState.itemId, wx, wz, draftState.rot);
    if (snapped.gx !== draftState.gx || snapped.gz !== draftState.gz) {
      draftState.gx = snapped.gx;
      draftState.gz = snapped.gz;
      updateDraftVisuals();
    }
    return getDraftSummary();
  }

  function updateDraftFromScreenPoint(clientX, clientY, domElement, camera) {
    if (!draftState) return null;
    const pt = raycastGround(clientX, clientY, domElement, camera);
    if (!pt) return getDraftSummary();
    return updateDraftFromWorldPoint(pt.x, pt.z);
  }

  function rotateDraft() {
    if (!draftState) return null;
    const nextRot = (draftState.rot + 1) % 4;
    // 현재 중심 좌표 기준으로 회전 후 격자 경계 자동 스냅
    const snapped = snapWorldToGrid(draftState.itemId, draftState.wx, draftState.wz, nextRot);
    draftState.rot = nextRot;
    draftState.gx = snapped.gx;
    draftState.gz = snapped.gz;
    updateDraftVisuals();
    return getDraftSummary();
  }

  function confirmDraft() {
    if (!draftState) return { ok: false, reason: 'no_draft' };
    if (!draftState.valid) {
      return { ok: false, reason: draftState.reason || 'invalid_placement', draft: getDraftSummary() };
    }

    let res;
    if (draftState.mode === 'new') {
      res = placePlaygroundItem(draftState.itemId, draftState.gx, draftState.gz, draftState.rot);
    } else {
      res = movePlacedItem(draftState.uid, draftState.gx, draftState.gz, draftState.rot);
    }

    if (!res || !res.ok) {
      updateDraftVisuals();
      return Object.assign({ ok: false }, res);
    }

    disposeDraftVisuals();
    draftState = null;
    setGridVisible(false);
    syncFromStore();
    return res;
  }

  function storeDraftToBag() {
    if (!draftState || draftState.mode !== 'move' || !draftState.uid) {
      cancelDraft();
      return { ok: false, reason: 'not_placed_item' };
    }
    const uid = draftState.uid;
    disposeDraftVisuals();
    draftState = null;
    setGridVisible(false);
    const res = removePlacedItem(uid);
    syncFromStore();
    return res;
  }

  function getPlacedRaycastTargets() {
    const list = [];
    placedMap.forEach((rt) => {
      if (rt.built && rt.built.group.visible) {
        list.push(rt.built.group);
      }
    });
    return list;
  }

  function getItemRuntime(uid) {
    return placedMap.get(uid) || null;
  }

  function getAllItemRuntimes() {
    return Array.from(placedMap.values());
  }

  function isDraftActive() {
    return !!draftState;
  }

  function dispose() {
    cancelDraft();
    placedMap.forEach((rt) => {
      placedContainer.remove(rt.built.group);
      rt.built.dispose();
    });
    placedMap.clear();
    disposeObject3D(grp);
  }

  // 초기 스토어 동기화
  syncFromStore();

  return {
    group: grp,
    interactables,
    animated,
    platforms,
    colliders,
    bounds: 11.4,
    spawnPos: { x: 0, y: 0, z: 7.2 },
    syncFromStore,
    setGridVisible,
    isDraftActive,
    getDraftState: getDraftSummary,
    beginPlaceDraft,
    beginMoveDraft,
    updateDraftFromWorldPoint,
    updateDraftFromScreenPoint,
    rotateDraft,
    confirmDraft,
    cancelDraft,
    storeDraftToBag,
    raycastGround,
    getPlacedRaycastTargets,
    getItemRuntime,
    getAllItemRuntimes,
    claimItemSlot,
    releaseItemSlot,
    releaseActorFromAll,
    getAvailablePlayTargets,
    dispose
  };
}
