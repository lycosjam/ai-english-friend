/* =========================================================
   js/myth3d/unequip-state.js · 3D 영웅 벗기기 상태 관리 싱글턴
   - localStorage('olympus_3d_unequip_v1') 동기화 및 커스텀 이벤트 브로드캐스트
   - 홈 · 옷장 · 3D 월드맵 · 3D 배틀(merge-rpg) 리스너 구독 관리
   ========================================================= */

export const UNEQUIP_KEY = 'olympus_3d_unequip_v1';

const barSyncCallbacks = new Set();
const changeListeners = new Set();

export function loadUnequipState() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(UNEQUIP_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        return { helmet: !!p.helmet, outfit: !!p.outfit, weapon: !!p.weapon };
      }
    }
  } catch (_) {}
  return { helmet: false, outfit: false, weapon: false };
}

let unequipState = loadUnequipState();

export function getUnequipState() {
  return Object.assign({}, unequipState);
}

export function reloadUnequipState() {
  unequipState = loadUnequipState();
  return Object.assign({}, unequipState);
}

export function saveUnequipState() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(UNEQUIP_KEY, JSON.stringify(unequipState));
    }
  } catch (_) {}
}

export function registerUnequipBarSync(fn) {
  if (typeof fn === 'function') barSyncCallbacks.add(fn);
  return () => barSyncCallbacks.delete(fn);
}

export function onUnequipChange(fn) {
  if (typeof fn === 'function') changeListeners.add(fn);
  return () => changeListeners.delete(fn);
}

export function syncUnequipBars() {
  for (const fn of barSyncCallbacks) {
    try { fn(unequipState); } catch (_) {}
  }
}

export function broadcastUnequipChange() {
  saveUnequipState();
  syncUnequipBars();
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
    window.dispatchEvent(new CustomEvent('myth3d:unequip-changed', { detail: Object.assign({}, unequipState) }));
  }
}

export function setUnequipState(patch) {
  unequipState = Object.assign({}, unequipState, patch || {});
  broadcastUnequipChange();
}

export function toggleUnequipSlot(slot) {
  if (!slot) return;
  unequipState[slot] = !unequipState[slot];
  broadcastUnequipChange();
}

export function clearUnequipSlot(slot) {
  if (slot === 'set') {
    unequipState = { helmet: false, outfit: false, weapon: false };
  } else if (slot === 'helmet' || slot === 'outfit' || slot === 'weapon') {
    unequipState[slot] = false;
  } else {
    return;
  }
  saveUnequipState();
  syncUnequipBars();
}

if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  window.addEventListener('myth3d:unequip-changed', () => {
    unequipState = loadUnequipState();
    syncUnequipBars();
    for (const fn of changeListeners) {
      try { fn(unequipState); } catch (_) {}
    }
  });
}
