/* =========================================================
 * js/town/build-cam-pan.js · 놀이터 & 직업 마을 공용 꾸미기 모드 3D 바닥 팬(드래그) 컨트롤러
 * - 꾸미기 모드에서 3D 바닥 상하/좌우 드래그(팬)를 허용해 하단 설치물을 위쪽 빈 공간으로 끌어올림
 * - Z 팬 범위 [-9.5, +14.0]: 그리드 최하단(+10)도 화면 위쪽 빈 공간까지 100% 끌어올림
 * ========================================================= */

const PAN_MIN_X = -9.5;
const PAN_MAX_X = 9.5;
const PAN_MIN_Z = -9.5;
const PAN_MAX_Z = 14.0;
const CAM_DIST_Y = 14.2;
const CAM_DIST_Z = 11.4;

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

export function ensureBuildCamState(engine) {
  if (!engine._buildCamPan) {
    engine._buildCamPan = { x: 0, z: 0, pointer: null };
  }
  return engine._buildCamPan;
}

export function initBuildCamPan(engine) {
  const st = ensureBuildCamState(engine);
  const px = engine.playerPivot ? engine.playerPivot.position.x : 0;
  const pz = engine.playerPivot ? engine.playerPivot.position.z : 0;
  st.x = clamp(px * 0.55, PAN_MIN_X, PAN_MAX_X);
  st.z = clamp(pz * 0.55, PAN_MIN_Z, PAN_MAX_Z);
  st.pointer = null;
}

export function clearBuildCamPointer(engine, el) {
  const st = engine._buildCamPan;
  if (!st || !st.pointer) return;
  const pid = st.pointer.id;
  st.pointer = null;
  if (el && el.releasePointerCapture) {
    try { el.releasePointerCapture(pid); } catch (_) {}
  }
}

export function isBuildPanActive(engine) {
  return !!(engine._buildCamPan && engine._buildCamPan.pointer);
}

export function shouldPanInBuildMode(engine) {
  if (engine.mode === 'playground' && engine.playgroundBuildMode && engine.playgroundData) {
    if (!engine.playgroundData.isDraftActive()) return true;
    return engine._pgDraftMoveActive === false;
  }
  if (engine.mode === 'town' && engine.townBuildMode && engine.townData) {
    if (!engine.townData.isDraftActive()) return true;
    return engine._townDraftMoveActive === false;
  }
  return false;
}

export function handleBuildPanPointerDown(engine, e, el) {
  if (!shouldPanInBuildMode(engine)) return false;
  const st = ensureBuildCamState(engine);
  if (st.pointer !== null) return true;
  st.pointer = {
    id: e.pointerId,
    startX: e.clientX,
    startY: e.clientY,
    startPanX: st.x,
    startPanZ: st.z,
    moved: false
  };
  if (el && el.setPointerCapture) {
    try { el.setPointerCapture(e.pointerId); } catch (_) {}
  }
  return true;
}

export function handleBuildPanPointerMove(engine, e, el) {
  const st = engine._buildCamPan;
  if (!st || !st.pointer || e.pointerId !== st.pointer.id) return false;
  if (engine.paused || !shouldPanInBuildMode(engine)) {
    clearBuildCamPointer(engine, el);
    return true;
  }
  const p = st.pointer;
  const dx = e.clientX - p.startX;
  const dy = e.clientY - p.startY;
  if (!p.moved && Math.hypot(dx, dy) > 8) {
    p.moved = true;
  }
  if (p.moved) {
    const rect = el ? el.getBoundingClientRect() : null;
    const h = Math.max(360, (rect && rect.height) || window.innerHeight || 640);
    // 화면 높이 기준 자연스러운 1:1 지상 팬 스케일 (위로 드래그 dy<0 → focusZ 증가 → 아래쪽 설치물이 위로 올라옴)
    const worldPerPx = 22.0 / h;
    st.x = clamp(p.startPanX - dx * worldPerPx, PAN_MIN_X, PAN_MAX_X);
    st.z = clamp(p.startPanZ - dy * worldPerPx, PAN_MIN_Z, PAN_MAX_Z);
  }
  return true;
}

export function handleBuildPanPointerUp(engine, e, el, isCancel) {
  const st = engine._buildCamPan;
  if (!st || !st.pointer || e.pointerId !== st.pointer.id) return false;
  const p = st.pointer;
  const dist = Math.hypot(e.clientX - p.startX, e.clientY - p.startY);
  clearBuildCamPointer(engine, el);
  if (!isCancel && !p.moved && dist <= 16 && !engine.paused) {
    engine._handleCanvasTap(e.clientX, e.clientY);
  }
  return true;
}

export function updateBuildModeCamera(engine, dt) {
  const st = ensureBuildCamState(engine);
  const draggingItem = !!(engine._pgDragPointer || engine._townDragPointer);
  if (draggingItem) return;

  const focusX = clamp(st.x, PAN_MIN_X, PAN_MAX_X);
  const focusZ = clamp(st.z, PAN_MIN_Z, PAN_MAX_Z);
  const speed = st.pointer ? 18.0 : 7.5;
  const alpha = Math.min(1, dt * speed);

  engine.camera.position.x += (focusX - engine.camera.position.x) * alpha;
  engine.camera.position.y += (CAM_DIST_Y - engine.camera.position.y) * alpha;
  engine.camera.position.z += (focusZ + CAM_DIST_Z - engine.camera.position.z) * alpha;
  engine.camera.lookAt(focusX, 0.25, focusZ - 0.4);
}
