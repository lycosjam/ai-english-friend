/* =========================================================
 * js/world/playground-store.js · 포켓몬 야외 놀이터 프로필별 세이브 & 배치 엔진 퍼사드
 * - 하위 모듈: js/world/playground/(store-schema.js, store-actions.js)
 * - 완전 독립 모듈 (myhome/* 의존성 없음)
 * - 2인 프로필 분리 키: math_world_playground_v1_{pid}
 * - 잠금 키: mathworld_v2_playground_unlocked (기본 잠금)
 * - 클로저 _cache / _listeners 단일 소유권 유지 및 store-actions 컨텍스트 주입
 * ========================================================= */
import {
  ARENA_ENTRY_FEE,
  ARENA_RECORD_VERSION
} from './arena/arena-config.js?v=20261220e';
import {
  MAX_PLAYGROUND_PETS,
  PORTAL_KEEPOUT_RECT,
  HOUSE_KEEPOUT_RECT,
  cloneData,
  makeDefaultArenaData,
  makeDefaultPlaygroundData,
  sanitizePlaygroundData,
  canPlaceAt as schemaCanPlaceAt,
  findNearestValidGrid as schemaFindNearestValidGrid,
  snapWorldToGrid
} from './playground/store-schema.js?v=20261230a';
import { createPlaygroundStoreActions } from './playground/store-actions.js?v=20261230a';

const WorldApp = (window.WorldApp = window.WorldApp || {});

export const PLAYGROUND_STORAGE_PREFIX = 'math_world_playground_v1_';
export const PLAYGROUND_UNLOCK_KEY = 'mathworld_v2_playground_unlocked';
export {
  MAX_PLAYGROUND_PETS,
  PORTAL_KEEPOUT_RECT,
  HOUSE_KEEPOUT_RECT,
  makeDefaultArenaData,
  makeDefaultPlaygroundData,
  snapWorldToGrid
};

// 클로저 상태 단일 소유권 (_cache / _listeners)
const _cache = new Map();
const _listeners = new Set();

function getActivePid(overridePid) {
  if (overridePid) return String(overridePid);
  try {
    if (WorldApp.state && typeof WorldApp.state.getActiveProfileId === 'function') {
      return String(WorldApp.state.getActiveProfileId() || 'p1');
    }
  } catch (_) {}
  return 'p1';
}

export function getPlaygroundStorageKey(pid) {
  return PLAYGROUND_STORAGE_PREFIX + getActivePid(pid);
}

function clearStorage(pid) {
  const key = getPlaygroundStorageKey(pid);
  _cache.delete(key);
  try {
    window.localStorage.removeItem(key);
  } catch (_) {}
}

function emitChange(eventType, detail) {
  _listeners.forEach((fn) => {
    try { fn(eventType, detail); } catch (_) {}
  });
}

export function subscribePlaygroundStore(fn) {
  if (typeof fn !== 'function') return () => {};
  _listeners.add(fn);
  return () => _listeners.delete(fn);
}

export function loadPlaygroundData(pid) {
  const key = getPlaygroundStorageKey(pid);
  let rawStr = null;
  let storageAvailable = true;
  try {
    rawStr = window.localStorage.getItem(key);
  } catch (_) {
    storageAvailable = false;
  }
  if (!storageAvailable) {
    const cached = _cache.get(key);
    if (cached && cached.data) return cloneData(cached.data);
  }
  if (rawStr) {
    const cached = _cache.get(key);
    if (cached && cached.raw === rawStr) {
      return cloneData(cached.data);
    }
    try {
      const parsed = JSON.parse(rawStr);
      const clean = sanitizePlaygroundData(parsed);
      if (!parsed || !parsed.arena || Number(parsed.arena.recordVersion) !== ARENA_RECORD_VERSION) {
        savePlaygroundData(clean, pid, false);
      } else {
        _cache.set(key, { raw: rawStr, data: cloneData(clean) });
      }
      return clean;
    } catch (_) {}
  }
  const fresh = makeDefaultPlaygroundData();
  savePlaygroundData(fresh, pid, false);
  return fresh;
}

export function savePlaygroundData(data, pid, shouldEmit = true) {
  const key = getPlaygroundStorageKey(pid);
  const clean = sanitizePlaygroundData(data);
  clean.updatedAt = Date.now();
  const serialized = JSON.stringify(clean);
  _cache.set(key, { raw: serialized, data: cloneData(clean) });
  try {
    window.localStorage.setItem(key, serialized);
  } catch (_) {}
  if (shouldEmit) {
    emitChange('save', { pid: getActivePid(pid), data: cloneData(clean) });
  }
  return clean;
}

export function getPlaygroundState(pid) {
  return loadPlaygroundData(pid);
}

export function getOwnedCount(itemId, pid) {
  const data = loadPlaygroundData(pid);
  return Math.max(0, Math.floor(Number(data.inventory[itemId]) || 0));
}

export function getPlacedCount(itemId, pid) {
  const data = loadPlaygroundData(pid);
  let cnt = 0;
  for (const p of data.placed) {
    if (p.itemId === itemId) cnt += 1;
  }
  return cnt;
}

export function getAvailableCount(itemId, pid) {
  return Math.max(0, getOwnedCount(itemId, pid) - getPlacedCount(itemId, pid));
}

export function canPlaceAt(itemId, gx, gz, rot = 0, ignoreUid = null, pid = null) {
  return schemaCanPlaceAt(itemId, gx, gz, rot, ignoreUid, () => loadPlaygroundData(pid));
}

export function findNearestValidGrid(itemId, targetWx = 0, targetWz = 0, preferredRot = 0, ignoreUid = null, pid = null) {
  return schemaFindNearestValidGrid(itemId, targetWx, targetWz, preferredRot, ignoreUid, () => loadPlaygroundData(pid));
}

const actions = createPlaygroundStoreActions({
  getState: getPlaygroundState,
  save: savePlaygroundData,
  emitChange,
  clearStorage,
  getActivePid,
  unlockKey: PLAYGROUND_UNLOCK_KEY,
  canPlaceAt,
  getAvailableCount
});

export function buyPlaygroundItem(itemId, pid) {
  return actions.buyPlaygroundItem(itemId, pid);
}

export function placePlaygroundItem(itemId, gx, gz, rot = 0, pid = null) {
  return actions.placePlaygroundItem(itemId, gx, gz, rot, pid);
}

export function movePlacedItem(uid, gx, gz, rot, pid = null) {
  return actions.movePlacedItem(uid, gx, gz, rot, pid);
}

export function removePlacedItem(uid, pid = null) {
  return actions.removePlacedItem(uid, pid);
}

export function clearAllPlacedItems(pid = null) {
  return actions.clearAllPlacedItems(pid);
}

export function getOwnedPokemonIds() {
  return actions.getOwnedPokemonIds();
}

export function getActivePlaygroundPetIds(pid = null) {
  return actions.getActivePlaygroundPetIds(pid);
}

export function setActivePlaygroundPetIds(ids, pid = null) {
  return actions.setActivePlaygroundPetIds(ids, pid);
}

export function toggleActivePlaygroundPet(pokemonId, pid = null) {
  return actions.toggleActivePlaygroundPet(pokemonId, pid);
}

export function isPlaygroundUnlocked() {
  return actions.isPlaygroundUnlocked();
}

export function setPlaygroundUnlocked(flag) {
  return actions.setPlaygroundUnlocked(flag);
}

export function resetPlaygroundData(pid = null) {
  return actions.resetPlaygroundData(pid);
}

export function unlockAllItemsForTest(qtyEach = 2, pid = null) {
  return actions.unlockAllItemsForTest(qtyEach, pid);
}

export function getArenaState(pid = null) {
  return actions.getArenaState(pid);
}

export function payArenaEntryFee(pid = null) {
  return actions.payArenaEntryFee(pid);
}

export function recordArenaResult(mode, result = {}, pid = null) {
  return actions.recordArenaResult(mode, result, pid);
}

export function resetArenaRecords(pid = null) {
  return actions.resetArenaRecords(pid);
}

WorldApp.playgroundStore = {
  STORAGE_PREFIX: PLAYGROUND_STORAGE_PREFIX,
  UNLOCK_KEY: PLAYGROUND_UNLOCK_KEY,
  MAX_PETS: MAX_PLAYGROUND_PETS,
  ARENA_ENTRY_FEE,
  PORTAL_KEEPOUT_RECT,
  HOUSE_KEEPOUT_RECT,
  getStorageKey: getPlaygroundStorageKey,
  load: loadPlaygroundData,
  save: savePlaygroundData,
  getState: getPlaygroundState,
  subscribe: subscribePlaygroundStore,
  getOwnedCount,
  getPlacedCount,
  getAvailableCount,
  canPlaceAt,
  findNearestValidGrid,
  snapWorldToGrid,
  buyItem: buyPlaygroundItem,
  placeItem: placePlaygroundItem,
  movePlacedItem,
  removePlacedItem,
  clearAllPlaced: clearAllPlacedItems,
  getOwnedPokemonIds,
  getActivePetIds: getActivePlaygroundPetIds,
  setActivePetIds: setActivePlaygroundPetIds,
  toggleActivePet: toggleActivePlaygroundPet,
  getArenaState,
  payArenaEntryFee,
  recordArenaResult,
  resetArenaRecords,
  isUnlocked: isPlaygroundUnlocked,
  setUnlocked: setPlaygroundUnlocked,
  resetData: resetPlaygroundData,
  unlockAllItemsForTest
};
