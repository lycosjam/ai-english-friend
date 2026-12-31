/* =========================================================
 * js/town/town-store.js · 3D 직업 마을 프로필별 저장소 & 액션 API
 * - 저장 키: math_world_town_v1_{pid}
 * - 초기 상태: 병원 1개 자동 배치 (gx:8, gz:4), townUnlocked: false (기본 잠금)
 * ========================================================= */
import { getTownItem, normalizeRotSteps } from './town-data.js?v=20261231c';
import {
  TOWN_PORTAL_KEEPOUT,
  POLICE_DAILY_MAX,
  getLocalDateKey,
  cloneData,
  makeUid,
  makeDefaultTownData,
  sanitizeTownData,
  sanitizePoliceDaily,
  sanitizeActiveCase,
  snapWorldToGrid,
  checkTownPlacement,
  findNearestTownGrid
} from './town-store-schema.js?v=20261231c';

const WorldApp = (window.WorldApp = window.WorldApp || {});

export const TOWN_STORAGE_PREFIX = 'math_world_town_v1_';
export { TOWN_PORTAL_KEEPOUT, POLICE_DAILY_MAX, makeDefaultTownData, sanitizeTownData, snapWorldToGrid };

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

export function getTownStorageKey(pid) {
  return TOWN_STORAGE_PREFIX + getActivePid(pid);
}

function emitChange(eventType, detail) {
  _listeners.forEach((fn) => {
    try { fn(eventType, detail); } catch (_) {}
  });
}

export function subscribeTownStore(fn) {
  if (typeof fn !== 'function') return () => {};
  _listeners.add(fn);
  return () => _listeners.delete(fn);
}

export function clearTownCache(pid = null) {
  if (pid) _cache.delete(getTownStorageKey(pid));
  else _cache.clear();
}

export function loadTownData(pid = null) {
  const key = getTownStorageKey(pid);
  let rawStr = null;
  let storageOk = true;
  try {
    rawStr = window.localStorage.getItem(key);
  } catch (_) {
    storageOk = false;
  }
  if (!storageOk) {
    const cached = _cache.get(key);
    if (cached && cached.data) return cloneData(cached.data);
  }
  if (rawStr) {
    const cached = _cache.get(key);
    if (cached && cached.raw === rawStr) return cloneData(cached.data);
    try {
      const clean = sanitizeTownData(JSON.parse(rawStr));
      _cache.set(key, { raw: rawStr, data: cloneData(clean) });
      return clean;
    } catch (_) {}
  }
  const fresh = makeDefaultTownData();
  saveTownData(fresh, pid, false);
  return fresh;
}

export function saveTownData(data, pid = null, shouldEmit = true) {
  const key = getTownStorageKey(pid);
  const clean = sanitizeTownData(data);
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

export function isTownUnlocked(pid = null) {
  return !!loadTownData(pid).townUnlocked;
}

export function setTownUnlocked(flag, pid = null) {
  const data = loadTownData(pid);
  data.townUnlocked = !!flag;
  const saved = saveTownData(data, pid, true);
  emitChange('unlock', { pid: getActivePid(pid), unlocked: saved.townUnlocked });
  return saved.townUnlocked;
}

export function getOwnedCount(itemId, pid = null) {
  const data = loadTownData(pid);
  return Math.max(0, Math.floor(Number(data.inventory[itemId]) || 0));
}

export function getPlacedCount(itemId, pid = null) {
  const data = loadTownData(pid);
  let cnt = 0;
  for (const p of data.placed) {
    if (p.itemId === itemId) cnt += 1;
  }
  return cnt;
}

export function getAvailableCount(itemId, pid = null) {
  return Math.max(0, getOwnedCount(itemId, pid) - getPlacedCount(itemId, pid));
}

export function canPlaceAt(itemId, gx, gz, rot = 0, ignoreUid = null, pid = null) {
  return checkTownPlacement(itemId, gx, gz, rot, ignoreUid, loadTownData(pid).placed);
}

export function findNearestValidGrid(itemId, targetWx = 0, targetWz = 0, preferredRot = 0, ignoreUid = null, pid = null) {
  return findNearestTownGrid(itemId, targetWx, targetWz, preferredRot, ignoreUid, loadTownData(pid).placed);
}

export function buyTownItem(itemId, pid = null) {
  const def = getTownItem(itemId);
  if (!def) return { ok: false, reason: 'invalid_item' };

  const data = loadTownData(pid);
  const curOwned = Math.floor(Number(data.inventory[def.id]) || 0);
  if (def.maxOwned && curOwned >= def.maxOwned) {
    return { ok: false, reason: 'max_owned', maxOwned: def.maxOwned };
  }

  const price = Math.max(0, Math.floor(Number(def.price) || 0));
  if (price > 0) {
    if (!WorldApp.state || typeof WorldApp.state.spendCash !== 'function') {
      return { ok: false, reason: 'state_unavailable' };
    }
    if (!WorldApp.state.spendCash(price)) {
      return { ok: false, reason: 'not_enough_cash', price };
    }
  }

  data.inventory[def.id] = curOwned + 1;
  const saved = saveTownData(data, pid, true);
  emitChange('buy', { itemId: def.id, ownedCount: saved.inventory[def.id], price });
  return {
    ok: true,
    item: def,
    price,
    ownedCount: saved.inventory[def.id],
    availableCount: getAvailableCount(def.id, pid)
  };
}

export function placeTownItem(itemId, gx, gz, rot = 0, pid = null) {
  const def = getTownItem(itemId);
  if (!def) return { ok: false, reason: 'invalid_item' };
  if (getAvailableCount(def.id, pid) <= 0) return { ok: false, reason: 'not_owned' };

  const check = canPlaceAt(def.id, gx, gz, rot, null, pid);
  if (!check.ok) return check;

  const data = loadTownData(pid);
  const entry = {
    uid: makeUid(def.id),
    itemId: def.id,
    gx: check.gx,
    gz: check.gz,
    rot: check.rot,
    placedAt: Date.now()
  };
  data.placed.push(entry);
  saveTownData(data, pid, true);
  emitChange('place', { entry: cloneData(entry) });
  return { ok: true, entry: cloneData(entry), wx: check.wx, wz: check.wz };
}

export function moveTownItem(uid, gx, gz, rot, pid = null) {
  const data = loadTownData(pid);
  const idx = data.placed.findIndex((p) => p.uid === uid);
  if (idx < 0) return { ok: false, reason: 'not_found' };

  const target = data.placed[idx];
  const nextRot = rot == null ? target.rot : normalizeRotSteps(rot);
  const check = canPlaceAt(target.itemId, gx, gz, nextRot, uid, pid);
  if (!check.ok) return check;

  target.gx = check.gx;
  target.gz = check.gz;
  target.rot = check.rot;
  saveTownData(data, pid, true);
  emitChange('move', { entry: cloneData(target) });
  return { ok: true, entry: cloneData(target), wx: check.wx, wz: check.wz };
}

export function removeTownItem(uid, pid = null) {
  const data = loadTownData(pid);
  const idx = data.placed.findIndex((p) => p.uid === uid);
  if (idx < 0) return { ok: false, reason: 'not_found' };

  const [removed] = data.placed.splice(idx, 1);
  saveTownData(data, pid, true);
  emitChange('remove', { entry: cloneData(removed) });
  return { ok: true, removed: cloneData(removed) };
}

export function getPoliceDaily(pid = null) {
  const data = loadTownData(pid);
  const daily = sanitizePoliceDaily(data.policeDaily);
  return {
    date: daily.date,
    cleared: daily.cleared,
    max: POLICE_DAILY_MAX,
    remaining: Math.max(0, POLICE_DAILY_MAX - daily.cleared)
  };
}

export function getActivePoliceCase(pid = null) {
  const data = loadTownData(pid);
  return data.activeCase ? cloneData(data.activeCase) : null;
}

export function setActivePoliceCase(caseObj, pid = null) {
  const data = loadTownData(pid);
  data.activeCase = sanitizeActiveCase(caseObj);
  const saved = saveTownData(data, pid, true);
  emitChange('police_case', { activeCase: saved.activeCase ? cloneData(saved.activeCase) : null });
  return saved.activeCase ? cloneData(saved.activeCase) : null;
}

export function clearActivePoliceCase(pid = null) {
  return setActivePoliceCase(null, pid);
}

export function incrementPoliceDailyCleared(pid = null) {
  const data = loadTownData(pid);
  const daily = sanitizePoliceDaily(data.policeDaily);
  daily.date = getLocalDateKey();
  daily.cleared = Math.min(POLICE_DAILY_MAX, daily.cleared + 1);
  data.policeDaily = daily;
  data.activeCase = null;
  const saved = saveTownData(data, pid, true);
  const out = {
    date: saved.policeDaily.date,
    cleared: saved.policeDaily.cleared,
    max: POLICE_DAILY_MAX,
    remaining: Math.max(0, POLICE_DAILY_MAX - saved.policeDaily.cleared)
  };
  emitChange('police_cleared', out);
  return out;
}

WorldApp.townStore = {
  STORAGE_PREFIX: TOWN_STORAGE_PREFIX,
  PORTAL_KEEPOUT: TOWN_PORTAL_KEEPOUT,
  POLICE_DAILY_MAX,
  getStorageKey: getTownStorageKey,
  load: loadTownData,
  save: saveTownData,
  clearCache: clearTownCache,
  subscribe: subscribeTownStore,
  isUnlocked: isTownUnlocked,
  setUnlocked: setTownUnlocked,
  getOwnedCount,
  getPlacedCount,
  getAvailableCount,
  canPlaceAt,
  findNearestValidGrid,
  snapWorldToGrid,
  buyItem: buyTownItem,
  placeItem: placeTownItem,
  moveItem: moveTownItem,
  removeItem: removeTownItem,
  getPoliceDaily,
  getActivePoliceCase,
  setActivePoliceCase,
  clearActivePoliceCase,
  incrementPoliceDailyCleared
};
