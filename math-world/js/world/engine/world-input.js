/* =========================================================
 * js/world/engine/world-input.js
 * - WorldEngine3D 이벤트 바인딩(window resize/key + canvas Pointer Events) 및 해제 쌍
 * - 캔버스 탭 레이캐스트 분기(아케이드·놀이터·던전·포켓몬·허브 산타/펫)
 * - WorldEngine3D 인스턴스(engine)를 첫 인자로 받는 순수 위임 모듈 (순환 import 없음)
 * ========================================================= */
import * as THREE from '../../../vendor/three.module.js';
import {
  clearBuildCamPointer,
  handleBuildPanPointerDown,
  handleBuildPanPointerMove,
  handleBuildPanPointerUp
} from '../../town/build-cam-pan.js?v=20261231a';
import {
  handleTownDraftPointerDown,
  handleTownDraftPointerMove,
  handleTownDraftPointerEnd,
  handleTownCanvasTap
} from '../../town/town-engine-mode.js?v=20261231a';

const CARE_RUB_THRESHOLD_PX = 165;
const CARE_RUB_FX_STEP_PX = 30;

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

export function bindWorldEvents(engine) {
  const onResize = () => {
    const w = Math.max(240, engine.container.clientWidth || window.innerWidth);
    const h = Math.max(240, engine.container.clientHeight || window.innerHeight);
    engine.renderer.setSize(w, h);
    if (engine.mode === 'pokemon_battle' && engine.pokemonBattleStage) {
      engine.pokemonBattleStage.updateViewport();
    } else {
      engine.camera.clearViewOffset();
      engine.camera.aspect = w / h;
      engine.camera.updateProjectionMatrix();
      if (engine.petCareActive) engine._computePetCareCameraTargets();
    }
    if (engine.paused) engine.renderOnce();
  };

  const onKeyDown = (e) => {
    if (engine.paused || engine.mode === 'pokemon_battle' || engine.petCareActive) return;
    engine.keys[e.code] = true;
    if (e.code === 'Space') engine.jump();
  };

  const onKeyUp = (e) => {
    engine.keys[e.code] = false;
  };

  window.addEventListener('resize', onResize);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  const el = engine.renderer.domElement;
  el.style.touchAction = 'none';

  const clearDrag = (pointerId) => {
    engine.dragInput.x = 0;
    engine.dragInput.z = 0;
    if (pointerId != null && el.releasePointerCapture) {
      try { el.releasePointerCapture(pointerId); } catch (_) {}
    }
  };

  const endCarePointer = (e, isCancel) => {
    const cp = engine._carePointer;
    if (!cp || e.pointerId !== cp.id) return;
    engine._carePointer = null;
    if (el.releasePointerCapture) {
      try { el.releasePointerCapture(e.pointerId); } catch (_) {}
    }
    if (engine.hubPets) engine.hubPets.setCareRubState(false, 0);
    if (!isCancel && !cp.triggeredRub && cp.totalMove < 18) {
      if (cp.onPet || engine._hitTestCarePet(e.clientX, e.clientY)) {
        const isBath = engine.petCareCallbacks && typeof engine.petCareCallbacks.isBathMode === 'function' && engine.petCareCallbacks.isBathMode();
        if (!isBath) engine.playHubPetQuickTap();
        if (engine.petCareCallbacks && typeof engine.petCareCallbacks.onQuickTap === 'function') {
          engine.petCareCallbacks.onQuickTap(e.clientX, e.clientY);
        }
      }
    }
  };

  const endPgDragPointer = (e) => {
    const dp = engine._pgDragPointer;
    if (!dp || e.pointerId !== dp.id) return;
    engine._pgDragPointer = null;
    if (el.releasePointerCapture) {
      try { el.releasePointerCapture(e.pointerId); } catch (_) {}
    }
  };

  const clearArenaSwipe = (e) => {
    if (!engine._arenaSwipePointer || (e && e.pointerId !== engine._arenaSwipePointer.id)) return;
    engine._arenaSwipePointer = null;
    if (e && el.releasePointerCapture) {
      try { el.releasePointerCapture(e.pointerId); } catch (_) {}
    }
  };

  const onPointerDown = (e) => {
    if (engine.cb.onCanvasPointerDown) engine.cb.onCanvasPointerDown();
    if (engine.paused || engine.mode === 'pokemon_battle') return;

    if (engine.mode === 'playground_arena') {
      if (engine._arenaSwipePointer !== null) return;
      engine._arenaSwipePointer = {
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

    if (engine.petCareActive) {
      if (engine._carePointer !== null) return;
      const hitPet = engine._hitTestCarePet(e.clientX, e.clientY);
      engine._carePointer = {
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
      if (hitPet && engine.hubPets) {
        engine.hubPets.setCareRubState(true, 0.08);
      }
      return;
    }

    // 꾸미기 모드 공용 3D 바닥 상하/좌우 팬(드래그)
    if (handleBuildPanPointerDown(engine, e, el)) return;

    // 직업 마을: 임시 배치 드래프트 활성 중이면 기구 드래그 이동
    if (handleTownDraftPointerDown(engine, e, el)) return;

    // 포켓몬 야외 놀이터: 임시 배치 드래프트 활성 중이면 상대 드래그(감속 보정)로 부드럽게 기구 이동
    if (engine.mode === 'playground' && engine.playgroundData && engine.playgroundData.isDraftActive()) {
      if (engine._pgDragPointer !== null) return;
      const curDraft = engine.playgroundData.getDraftState();
      const startGround = engine.playgroundData.raycastGround(e.clientX, e.clientY, el, engine.camera);
      engine._pgDragPointer = {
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

    if (engine.pointerDownInfo === null) {
      engine.pointerDownInfo = { id: e.pointerId, x: e.clientX, y: e.clientY, dragging: false };
      if (el.setPointerCapture) {
        try { el.setPointerCapture(e.pointerId); } catch (_) {}
      }
    }
  };

  const onPointerMove = (e) => {
    if (engine._arenaSwipePointer && e.pointerId === engine._arenaSwipePointer.id) {
      if (engine.paused || engine.mode !== 'playground_arena') {
        clearArenaSwipe(e);
        return;
      }
      const sp = engine._arenaSwipePointer;
      if (!sp.fired) {
        const dx = e.clientX - sp.startX;
        if (Math.abs(dx) >= 36) {
          sp.fired = true;
          if (engine.arenaManager) engine.arenaManager.triggerSwipe(dx > 0 ? 1 : -1);
        }
      }
      return;
    }

    if (engine.petCareActive) {
      const cp = engine._carePointer;
      if (!cp || e.pointerId !== cp.id) return;
      if (engine.paused) {
        endCarePointer(e, true);
        return;
      }
      const stepDist = Math.hypot(e.clientX - cp.lastX, e.clientY - cp.lastY);
      cp.lastX = e.clientX;
      cp.lastY = e.clientY;
      cp.totalMove += stepDist;

      const hitNow = engine._hitTestCarePet(e.clientX, e.clientY);
      cp.onPet = hitNow;
      if (hitNow && stepDist > 0.5) {
        const isBath = engine.petCareCallbacks && typeof engine.petCareCallbacks.isBathMode === 'function' && engine.petCareCallbacks.isBathMode();
        cp.rubDist += stepDist;
        const progress = Math.min(1, cp.rubDist / CARE_RUB_THRESHOLD_PX);
        if (engine.hubPets) engine.hubPets.setCareRubState(true, progress);

        if (engine.petCareCallbacks && typeof engine.petCareCallbacks.onRubStep === 'function') {
          engine.petCareCallbacks.onRubStep(e.clientX, e.clientY, stepDist);
        }

        if (cp.rubDist - cp.lastFxRub >= CARE_RUB_FX_STEP_PX) {
          cp.lastFxRub = cp.rubDist;
          if (engine.petCareCallbacks && typeof engine.petCareCallbacks.onRubMove === 'function') {
            engine.petCareCallbacks.onRubMove(e.clientX, e.clientY, progress);
          }
        }

        if (!isBath && cp.rubDist >= CARE_RUB_THRESHOLD_PX) {
          cp.rubDist = 0;
          cp.lastFxRub = 0;
          cp.triggeredRub = true;
          if (engine.hubPets) engine.hubPets.setCareRubState(false, 0);
          if (engine.petCareCallbacks && typeof engine.petCareCallbacks.onRubComplete === 'function') {
            engine.petCareCallbacks.onRubComplete(e.clientX, e.clientY);
          }
        }
      } else if (!hitNow && engine.hubPets) {
        engine.hubPets.setCareRubState(false, 0);
      }
      return;
    }

    if (handleBuildPanPointerMove(engine, e, el)) return;
    if (handleTownDraftPointerMove(engine, e, el)) return;

    if (engine._pgDragPointer && e.pointerId === engine._pgDragPointer.id) {
      if (engine.paused || engine.mode !== 'playground' || !engine.playgroundData || !engine.playgroundData.isDraftActive()) {
        endPgDragPointer(e);
        return;
      }
      const dp = engine._pgDragPointer;
      const movePx = Math.hypot(e.clientX - dp.startX, e.clientY - dp.startY);
      if (!dp.dragging) {
        if (movePx < 6) return;
        dp.dragging = true;
        const freshGround = engine.playgroundData.raycastGround(e.clientX, e.clientY, el, engine.camera);
        if (freshGround) dp.startGround = freshGround;
        const curDraft = engine.playgroundData.getDraftState();
        if (curDraft) {
          dp.startWx = curDraft.wx;
          dp.startWz = curDraft.wz;
        }
        return;
      }
      const curGround = engine.playgroundData.raycastGround(e.clientX, e.clientY, el, engine.camera);
      if (!curGround) return;
      if (!dp.startGround) {
        dp.startGround = curGround;
        return;
      }
      const DRAG_SPEED_SCALE = 0.52;
      const targetWx = dp.startWx + (curGround.x - dp.startGround.x) * DRAG_SPEED_SCALE;
      const targetWz = dp.startWz + (curGround.z - dp.startGround.z) * DRAG_SPEED_SCALE;
      const draft = engine.playgroundData.updateDraftFromWorldPoint(targetWx, targetWz);
      if (draft && (draft.gx !== dp.lastGx || draft.gz !== dp.lastGz || draft.valid !== dp.lastValid)) {
        dp.lastGx = draft.gx;
        dp.lastGz = draft.gz;
        dp.lastValid = draft.valid;
        if (engine.cb.onPlaygroundDraftChange) engine.cb.onPlaygroundDraftChange(draft);
      }
      return;
    }

    const down = engine.pointerDownInfo;
    if (!down || e.pointerId !== down.id) return;
    if (engine.paused || engine.mode === 'pokemon_battle') {
      engine.pointerDownInfo = null;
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
      engine.dragInput.x = (Math.cos(ang) * clamped) / maxDrag;
      engine.dragInput.z = (Math.sin(ang) * clamped) / maxDrag;
    }
  };

  const onPointerUp = (e) => {
    if (engine._arenaSwipePointer && e.pointerId === engine._arenaSwipePointer.id) {
      clearArenaSwipe(e);
      return;
    }
    if (engine.petCareActive) {
      endCarePointer(e, false);
      return;
    }
    if (handleBuildPanPointerUp(engine, e, el, false)) return;
    if (handleTownDraftPointerEnd(engine, e, el)) return;
    if (engine._pgDragPointer && e.pointerId === engine._pgDragPointer.id) {
      endPgDragPointer(e);
      return;
    }
    if (!engine.pointerDownInfo || e.pointerId !== engine.pointerDownInfo.id) return;
    const down = engine.pointerDownInfo;
    engine.pointerDownInfo = null;
    clearDrag(e.pointerId);
    if (engine.paused || engine.mode === 'pokemon_battle') return;
    const dist = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    if (down.dragging || dist > 18) return;
    engine._handleCanvasTap(e.clientX, e.clientY);
  };

  const onPointerCancel = (e) => {
    if (engine._arenaSwipePointer && e.pointerId === engine._arenaSwipePointer.id) {
      clearArenaSwipe(e);
      return;
    }
    if (engine.petCareActive) {
      endCarePointer(e, true);
      return;
    }
    if (handleBuildPanPointerUp(engine, e, el, true)) return;
    if (handleTownDraftPointerEnd(engine, e, el)) return;
    if (engine._pgDragPointer && e.pointerId === engine._pgDragPointer.id) {
      endPgDragPointer(e);
      return;
    }
    if (engine.pointerDownInfo && e.pointerId === engine.pointerDownInfo.id) {
      engine.pointerDownInfo = null;
      clearDrag(e.pointerId);
    }
  };

  el.addEventListener('pointerdown', onPointerDown);
  el.addEventListener('pointermove', onPointerMove);
  el.addEventListener('pointerup', onPointerUp);
  el.addEventListener('pointercancel', onPointerCancel);

  return function unbindWorldEvents() {
    window.removeEventListener('resize', onResize);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    el.removeEventListener('pointerdown', onPointerDown);
    el.removeEventListener('pointermove', onPointerMove);
    el.removeEventListener('pointerup', onPointerUp);
    el.removeEventListener('pointercancel', onPointerCancel);
    if (engine.pointerDownInfo) clearDrag(engine.pointerDownInfo.id);
    clearBuildCamPointer(engine, el);
    if (engine._carePointer && el.releasePointerCapture) {
      try { el.releasePointerCapture(engine._carePointer.id); } catch (_) {}
    }
    if (engine._pgDragPointer && el.releasePointerCapture) {
      try { el.releasePointerCapture(engine._pgDragPointer.id); } catch (_) {}
    }
    if (engine._townDragPointer && el.releasePointerCapture) {
      try { el.releasePointerCapture(engine._townDragPointer.id); } catch (_) {}
    }
    if (engine._arenaSwipePointer && el.releasePointerCapture) {
      try { el.releasePointerCapture(engine._arenaSwipePointer.id); } catch (_) {}
    }
    engine.pointerDownInfo = null;
    engine._carePointer = null;
    engine._pgDragPointer = null;
    engine._townDragPointer = null;
    engine._arenaSwipePointer = null;
    engine.dragInput.x = 0;
    engine.dragInput.z = 0;
  };
}

export function handleCanvasTap(engine, clientX, clientY) {
  if (engine.mode === 'pokemon_battle' || engine.petCareActive) return;
  const rect = engine.renderer.domElement.getBoundingClientRect();
  const ndc = new THREE.Vector2(
    ((clientX - rect.left) / rect.width) * 2 - 1,
    -((clientY - rect.top) / rect.height) * 2 + 1
  );
  engine.raycaster.setFromCamera(ndc, engine.camera);

  if (engine.mode === 'arcade') {
    if (engine.arcade) engine.arcade.triggerTap();
    return;
  }

  if (engine.mode === 'town' && engine.townData) {
    handleTownCanvasTap(engine);
    return;
  }

  if (engine.mode === 'playground' && engine.playgroundData) {
    // 편집 모드: 설치된 기구를 톡 탭하면 이동/회전/회수 드래프트 시작
    if (engine.playgroundBuildMode) {
      if (!engine.playgroundData.isDraftActive()) {
        const itemTargets = engine.playgroundData.getPlacedRaycastTargets();
        if (itemTargets.length > 0) {
          const hits = engine.raycaster.intersectObjects(itemTargets, true);
          if (hits.length > 0) {
            const uid = findPlaygroundUidInAncestors(hits[0].object);
            if (uid) {
              engine.beginPlaygroundMoveDraft(uid);
              return;
            }
          }
        }
      }
      return;
    }

    // 놀이 모드 0) 북쪽 챌린지 경기장 아치 직접 탭 → 모드 선택 시트 즉시 열기
    if (engine.playgroundData && typeof engine.playgroundData.getArenaGateRaycastTargets === 'function') {
      const gateTargets = engine.playgroundData.getArenaGateRaycastTargets();
      if (gateTargets.length > 0) {
        const gHits = engine.raycaster.intersectObjects(gateTargets, true);
        if (gHits.length > 0) {
          if (engine.cb.onOpenPlaygroundArena) engine.cb.onOpenPlaygroundArena();
          return;
        }
      }
    }

    // 놀이 모드 1) 포켓몬 친구 탭 반응
    if (engine.playgroundPets && typeof engine.playgroundPets.getRaycastTargets === 'function') {
      const petTargets = engine.playgroundPets.getRaycastTargets();
      if (petTargets.length > 0) {
        const pHits = engine.raycaster.intersectObjects(petTargets, true);
        if (pHits.length > 0) {
          const petId = findPlaygroundPetIdInAncestors(pHits[0].object);
          if (petId != null) {
            if (typeof engine.playgroundPets.onPetTap === 'function') {
              engine.playgroundPets.onPetTap(petId);
            }
            if (engine.cb.onPlaygroundPetTap) engine.cb.onPlaygroundPetTap(petId);
            return;
          }
        }
      }
    }

    // 놀이 모드 2) 설치된 기구 직접 탭 → 탑승/상호작용
    const itemTargets = engine.playgroundData.getPlacedRaycastTargets();
    if (itemTargets.length > 0) {
      const hits = engine.raycaster.intersectObjects(itemTargets, true);
      if (hits.length > 0) {
        const uid = findPlaygroundUidInAncestors(hits[0].object);
        if (uid) {
          if (engine.heroPlayState && engine.heroPlayState.uid === uid) {
            engine.exitHeroPlaygroundItem();
            return;
          }
          const rt = engine.playgroundData.getItemRuntime(uid);
          if (rt) {
            const d = Math.hypot(rt.wx - engine.playerPivot.position.x, rt.wz - engine.playerPivot.position.z);
            const reach = ((rt.itemDef && rt.itemDef.interaction && rt.itemDef.interaction.radius) || 2.2) + 2.2;
            if (d <= reach) {
              engine.startHeroPlaygroundItem(uid);
            } else if (engine.cb.onToast) {
              engine.cb.onToast('🏃 ' + rt.itemDef.name + ' 가까이 다가가서 타 보자!');
            }
            return;
          }
        }
      }
    }

    const near = engine._findNearestPlaygroundTarget();
    if (near) engine.interactNearest();
    return;
  }

  if ((engine.mode === 'mountain' || engine.mode === 'desert') && engine.dungeonData) {
    const hits = engine.raycaster.intersectObjects(engine.dungeonData.group.children, true);
    for (const h of hits) {
      if (h.object.userData && h.object.userData.isSummitChest && engine.dungeonData.chestGrp.visible) {
        engine.interactNearest();
        return;
      }
      const nIdx = h.object.userData && h.object.userData.mineNodeIndex;
      if (typeof nIdx === 'number') {
        const node = engine.dungeonData.nodes[nIdx];
        if (node && node.phase !== 'done') {
          const d = Math.hypot(node.x - engine.playerPivot.position.x, node.z - engine.playerPivot.position.z);
          const py = engine.playerPivot.position.y;
          const maxTapDist = node.isMonster ? 4.0 : 3.7;
          if (node.isElevated && py < node.y - 0.45) {
            if (engine.cb.onToast) {
              engine.cb.onToast(node.isMonster
                ? '⬆️ 점프해서 발판 위로 올라가서 몬스터를 쓰러뜨려 봐!'
                : '⬆️ 점프해서 블록 위로 올라가서 부숴 봐!');
            }
            return;
          }
          if (d <= maxTapDist && Math.abs(node.y - py) <= 0.75) {
            engine.hitMineNode(node);
          } else if (engine.cb.onToast) {
            engine.cb.onToast(node.isMonster
              ? '🏃 몬스터 가까이 다가가서 공격해 봐!'
              : '🏃 바위 가까이 다가가서 톡톡 눌러 봐!');
          }
          return;
        }
      }
    }
    const near = engine._findNearestMineNode(3.2);
    if (near) engine.hitMineNode(near);
  } else if (engine.mode === 'pokemon' && engine.stadiumData) {
    const hits = engine.raycaster.intersectObjects(engine.stadiumData.group.children, true);
    for (const h of hits) {
      const pt = h.object.userData && h.object.userData.pokeTarget;
      if (pt) {
        let tx = 0, tz = 0, vis = true;
        if (pt.kind === 'mainKey') {
          const k = engine.stadiumData.mainKeys[pt.idx];
          if (!k || !k.group.visible) vis = false;
          else { tx = k.x; tz = k.z; }
        } else if (pt.kind === 'soccerBall') {
          const b = engine.stadiumData.soccerBalls && engine.stadiumData.soccerBalls[pt.idx];
          if (!b || !b.group.visible) vis = false;
          else { tx = b.x; tz = b.z; }
        }
        if (vis) {
          const d = Math.hypot(tx - engine.playerPivot.position.x, tz - engine.playerPivot.position.z);
          if (d <= 3.9) {
            if (engine.cb.onPokemonInteract) {
              engine.cb.onPokemonInteract(Object.assign({}, pt, { x: tx, z: tz }));
            }
          } else if (engine.cb.onToast) {
            engine.cb.onToast('🏃 가까이 다가가서 터치해 봐!');
          }
          return;
        }
      }
    }
    const near = engine._findNearestPokemonTarget(3.3);
    if (near && engine.cb.onPokemonInteract) engine.cb.onPokemonInteract(near);
  } else if (engine.mode === 'hub') {
    if (engine.hubData && typeof engine.hubData.getChristmasRaycastTargets === 'function') {
      const xmasTargets = engine.hubData.getChristmasRaycastTargets();
      if (xmasTargets.length > 0) {
        const xHits = engine.raycaster.intersectObjects(xmasTargets, false);
        if (xHits.length > 0) {
          const hitType = xHits[0].object && xHits[0].object.userData && xHits[0].object.userData.hubChristmasType;
          if (hitType === 'santa_gift_box') {
            if (engine.cb.onOpenSantaGiftBox) engine.cb.onOpenSantaGiftBox();
            return;
          }
          if (hitType === 'santa') {
            if (engine.cb.onSantaTap) engine.cb.onSantaTap();
            return;
          }
        }
      }
    }
    if (engine.hubPets) {
      const targets = engine.hubPets.getRaycastTargets();
      if (targets.length > 0) {
        const hits = engine.raycaster.intersectObjects(targets, false);
        if (hits.length > 0) {
          const hitObj = hits[0].object;
          const petType = hitObj && hitObj.userData && hitObj.userData.hubPetType;
          if (petType === 'treasure') {
            const wPos = hitObj.getWorldPosition(new THREE.Vector3());
            if (engine.cb.onHubTreasureTap) engine.cb.onHubTreasureTap(wPos);
            return;
          }
          if (petType === 'poop') {
            const wPos = hitObj.getWorldPosition(new THREE.Vector3());
            if (engine.cb.onHubPoopTap) engine.cb.onHubPoopTap(hitObj.userData.poopId, wPos);
            return;
          }
          if (petType === 'roaming') {
            if (engine.cb.onHubRoamingTap) engine.cb.onHubRoamingTap(hitObj.userData.pokemonId);
            return;
          }
          if (petType === 'egg') {
            if (engine.cb.onHubEggTap) engine.cb.onHubEggTap();
            return;
          }
          if (petType === 'partner') {
            if (engine.cb.onHubPetTap) engine.cb.onHubPetTap();
            return;
          }
        }
      }
    }
    const near = engine._findNearestHubTarget();
    if (near) engine.interactNearest();
  }
}
