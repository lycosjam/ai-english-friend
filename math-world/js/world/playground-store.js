/* =========================================================
 * js/world/playground-store.js · 포켓몬 야외 놀이터 프로필별 세이브 & 배치 엔진
 * - 완전 독립 모듈 (myhome/* 의존성 없음)
 * - 2인 프로필 분리 키: math_world_playground_v1_{pid}
 * - 잠금 키: mathworld_v2_playground_unlocked (기본 잠금)
 * - 무료 스타터: 트램펄린 1개만 지급
 * ========================================================= */
import {
  PLAYGROUND_CATALOG,
  PLAYGROUND_GRID_SIZE,
  getPlaygroundItem,
  normalizeRotSteps,
  getRotatedFootprint,
  gridToWorldCenter,
  worldToGridOrigin
} from './playground-catalog.js?v=20261218c';

const WorldApp = (window.WorldApp = window.WorldApp || {});

export const PLAYGROUND_STORAGE_PREFIX = 'math_world_playground_v1_';
export const PLAYGROUND_UNLOCK_KEY = 'mathworld_v2_playground_unlocked';
export const MAX_PLAYGROUND_PETS = 3;

// 남쪽 메인월드 귀환 포털 보호 구역 (격자 x: 8~11, z: 18~19 → 월드 x: -2~+2, z: +8~+10)
export const PORTAL_KEEPOUT_RECT = {
  minGx: 8,
  maxGx: 11,
  minGz: 18,
  maxGz: 19
};

// 북서쪽 포켓몬 집 보호 구역 (격자 x: 0~3, z: 0~3 → 월드 x: -10~-6, z: -10~-6)
export const HOUSE_KEEPOUT_RECT = {
  minGx: 0,
  maxGx: 3,
  minGz: 0,
  maxGz: 3
};

const listeners = new Set();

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

function cloneData(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function makeUid(itemId) {
  return 'pg_' + itemId + '_' + Date.now().toString(36) + '_' + Math.floor(Math.random() * 1e5).toString(36);
}

function rectsOverlap(ax0, az0, aw, ad, bx0, bz0, bw, bd) {
  return ax0 < bx0 + bw && ax0 + aw > bx0 && az0 < bz0 + bd && az0 + ad > bz0;
}

function overlapsPortalKeepout(gx, gz, fw, fd) {
  const kw = PORTAL_KEEPOUT_RECT.maxGx - PORTAL_KEEPOUT_RECT.minGx + 1;
  const kd = PORTAL_KEEPOUT_RECT.maxGz - PORTAL_KEEPOUT_RECT.minGz + 1;
  return rectsOverlap(gx, gz, fw, fd, PORTAL_KEEPOUT_RECT.minGx, PORTAL_KEEPOUT_RECT.minGz, kw, kd);
}

function overlapsHouseKeepout(gx, gz, fw, fd) {
  const kw = HOUSE_KEEPOUT_RECT.maxGx - HOUSE_KEEPOUT_RECT.minGx + 1;
  const kd = HOUSE_KEEPOUT_RECT.maxGz - HOUSE_KEEPOUT_RECT.minGz + 1;
  return rectsOverlap(gx, gz, fw, fd, HOUSE_KEEPOUT_RECT.minGx, HOUSE_KEEPOUT_RECT.minGz, kw, kd);
}

export function makeDefaultPlaygroundData() {
  const now = Date.now();
  return {
    version: 1,
    inventory: {
      trampoline: 1
    },
    placed: [
      {
        uid: 'pg_starter_trampoline',
        itemId: 'trampoline',
        gx: 9,
        gz: 7,
        rot: 0,
        placedAt: now
      }
    ],
    activePetIds: [],
    petsCustomized: false,
    updatedAt: now
  };
}

function sanitizePlaygroundData(raw) {
  if (!raw || typeof raw !== 'object') {
    return makeDefaultPlaygroundData();
  }

  const inventory = {};
  const rawInv = raw.inventory && typeof raw.inventory === 'object' ? raw.inventory : {};
  for (const item of PLAYGROUND_CATALOG) {
    const rawQty = Math.floor(Number(rawInv[item.id]) || 0);
    const minQty = item.starterFree ? Math.max(1, item.starterQty || 1) : 0;
    const qty = Math.max(minQty, rawQty);
    if (qty > 0) inventory[item.id] = qty;
  }

  const placed = [];
  const usedUids = new Set();
  const placedCounts = {};
  const rawPlaced = Array.isArray(raw.placed) ? raw.placed : [];

  for (let i = 0; i < rawPlaced.length; i++) {
    const p = rawPlaced[i];
    if (!p || typeof p !== 'object') continue;
    const def = getPlaygroundItem(p.itemId);
    if (!def) continue;

    const owned = inventory[def.id] || 0;
    const alreadyPlaced = placedCounts[def.id] || 0;
    if (alreadyPlaced >= owned) continue;

    const rot = normalizeRotSteps(p.rot);
    const fp = getRotatedFootprint(def, rot);
    const gx = Math.floor(Number(p.gx));
    const gz = Math.floor(Number(p.gz));
    if (!Number.isFinite(gx) || !Number.isFinite(gz)) continue;
    if (gx < 0 || gz < 0 || gx + fp.w > PLAYGROUND_GRID_SIZE || gz + fp.d > PLAYGROUND_GRID_SIZE) continue;
    if (overlapsPortalKeepout(gx, gz, fp.w, fp.d) || overlapsHouseKeepout(gx, gz, fp.w, fp.d)) continue;

    let blocked = false;
    for (const ex of placed) {
      const exDef = getPlaygroundItem(ex.itemId);
      if (!exDef || exDef.layer !== def.layer) continue;
      const exFp = getRotatedFootprint(exDef, ex.rot);
      if (rectsOverlap(gx, gz, fp.w, fp.d, ex.gx, ex.gz, exFp.w, exFp.d)) {
        blocked = true;
        break;
      }
    }
    if (blocked) continue;

    let uid = String(p.uid || '').trim();
    if (!uid || usedUids.has(uid)) uid = makeUid(def.id);
    usedUids.add(uid);

    placed.push({
      uid,
      itemId: def.id,
      gx,
      gz,
      rot,
      placedAt: Math.max(0, Math.floor(Number(p.placedAt) || Date.now()))
    });
    placedCounts[def.id] = alreadyPlaced + 1;
  }

  const activePetIds = [];
  const seenPets = new Set();
  if (Array.isArray(raw.activePetIds)) {
    for (let i = 0; i < raw.activePetIds.length; i++) {
      const idNum = Math.floor(Number(raw.activePetIds[i]));
      if (!Number.isFinite(idNum) || idNum < 1 || seenPets.has(idNum)) continue;
      seenPets.add(idNum);
      activePetIds.push(idNum);
      if (activePetIds.length >= MAX_PLAYGROUND_PETS) break;
    }
  }

  return {
    version: 1,
    inventory,
    placed,
    activePetIds,
    petsCustomized: !!raw.petsCustomized,
    updatedAt: Math.max(0, Math.floor(Number(raw.updatedAt) || Date.now()))
  };
}

function emitChange(eventType, detail) {
  listeners.forEach((fn) => {
    try { fn(eventType, detail); } catch (_) {}
  });
}

export function subscribePlaygroundStore(fn) {
  if (typeof fn !== 'function') return () => {};
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function loadPlaygroundData(pid) {
  const key = getPlaygroundStorageKey(pid);
  try {
    const rawStr = window.localStorage.getItem(key);
    if (rawStr) {
      const parsed = JSON.parse(rawStr);
      return sanitizePlaygroundData(parsed);
    }
  } catch (_) {}
  const fresh = makeDefaultPlaygroundData();
  savePlaygroundData(fresh, pid, false);
  return fresh;
}

export function savePlaygroundData(data, pid, shouldEmit = true) {
  const key = getPlaygroundStorageKey(pid);
  const clean = sanitizePlaygroundData(data);
  clean.updatedAt = Date.now();
  try {
    window.localStorage.setItem(key, JSON.stringify(clean));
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
  const def = getPlaygroundItem(itemId);
  if (!def) return { ok: false, reason: 'invalid_item' };

  const r = normalizeRotSteps(rot);
  const fp = getRotatedFootprint(def, r);
  const ix = Math.floor(Number(gx));
  const iz = Math.floor(Number(gz));

  if (!Number.isFinite(ix) || !Number.isFinite(iz)) {
    return { ok: false, reason: 'invalid_coord' };
  }
  const { wx, wz } = gridToWorldCenter(ix, iz, fp.w, fp.d);

  if (ix < 0 || iz < 0 || ix + fp.w > PLAYGROUND_GRID_SIZE || iz + fp.d > PLAYGROUND_GRID_SIZE) {
    return { ok: false, reason: 'out_of_bounds', gx: ix, gz: iz, rot: r, fw: fp.w, fd: fp.d, wx, wz };
  }

  if (overlapsPortalKeepout(ix, iz, fp.w, fp.d)) {
    return { ok: false, reason: 'portal_zone', gx: ix, gz: iz, rot: r, fw: fp.w, fd: fp.d, wx, wz };
  }

  if (overlapsHouseKeepout(ix, iz, fp.w, fp.d)) {
    return { ok: false, reason: 'house_zone', gx: ix, gz: iz, rot: r, fw: fp.w, fd: fp.d, wx, wz };
  }

  const data = loadPlaygroundData(pid);
  for (const p of data.placed) {
    if (ignoreUid && p.uid === ignoreUid) continue;
    const otherDef = getPlaygroundItem(p.itemId);
    if (!otherDef || otherDef.layer !== def.layer) continue;
    const otherFp = getRotatedFootprint(otherDef, p.rot);
    if (rectsOverlap(ix, iz, fp.w, fp.d, p.gx, p.gz, otherFp.w, otherFp.d)) {
      return {
        ok: false,
        reason: 'overlap',
        conflictUid: p.uid,
        gx: ix,
        gz: iz,
        rot: r,
        fw: fp.w,
        fd: fp.d,
        wx,
        wz
      };
    }
  }

  return { ok: true, reason: 'ok', gx: ix, gz: iz, rot: r, fw: fp.w, fd: fp.d, wx, wz };
}

export function findNearestValidGrid(itemId, targetWx = 0, targetWz = 0, preferredRot = 0, ignoreUid = null, pid = null) {
  const def = getPlaygroundItem(itemId);
  if (!def) return null;

  const baseRot = normalizeRotSteps(preferredRot);
  const rotOrder = [baseRot, (baseRot + 1) % 4, (baseRot + 2) % 4, (baseRot + 3) % 4];
  const data = loadPlaygroundData(pid);

  let best = null;
  let bestDistSq = Infinity;

  for (let rIdx = 0; rIdx < rotOrder.length; rIdx++) {
    const rot = rotOrder[rIdx];
    const fp = getRotatedFootprint(def, rot);
    const maxGx = PLAYGROUND_GRID_SIZE - fp.w;
    const maxGz = PLAYGROUND_GRID_SIZE - fp.d;

    for (let gx = 0; gx <= maxGx; gx++) {
      for (let gz = 0; gz <= maxGz; gz++) {
        if (overlapsPortalKeepout(gx, gz, fp.w, fp.d) || overlapsHouseKeepout(gx, gz, fp.w, fp.d)) continue;

        let blocked = false;
        for (const p of data.placed) {
          if (ignoreUid && p.uid === ignoreUid) continue;
          const otherDef = getPlaygroundItem(p.itemId);
          if (!otherDef || otherDef.layer !== def.layer) continue;
          const otherFp = getRotatedFootprint(otherDef, p.rot);
          if (rectsOverlap(gx, gz, fp.w, fp.d, p.gx, p.gz, otherFp.w, otherFp.d)) {
            blocked = true;
            break;
          }
        }
        if (blocked) continue;

        const { wx, wz } = gridToWorldCenter(gx, gz, fp.w, fp.d);
        const dx = wx - targetWx;
        const dz = wz - targetWz;
        // 선호 회전과 동일하면 우선순위 부여
        const rotPenalty = rIdx === 0 ? 0 : 0.25;
        const score = dx * dx + dz * dz + rotPenalty;
        if (score < bestDistSq) {
          bestDistSq = score;
          best = { ok: true, gx, gz, rot, fw: fp.w, fd: fp.d, wx, wz };
        }
      }
    }
    if (best && rIdx === 0) break;
  }

  return best;
}

export function snapWorldToGrid(itemId, wx, wz, rot = 0) {
  const fp = getRotatedFootprint(itemId, rot);
  const { gx, gz } = worldToGridOrigin(wx, wz, fp.w, fp.d);
  const center = gridToWorldCenter(gx, gz, fp.w, fp.d);
  return { gx, gz, fw: fp.w, fd: fp.d, wx: center.wx, wz: center.wz };
}

export function buyPlaygroundItem(itemId, pid) {
  const def = getPlaygroundItem(itemId);
  if (!def) return { ok: false, reason: 'invalid_item' };

  const price = Math.max(0, Math.floor(Number(def.price) || 0));
  if (price > 0) {
    if (!WorldApp.state || typeof WorldApp.state.spendCash !== 'function') {
      return { ok: false, reason: 'state_unavailable' };
    }
    const spent = WorldApp.state.spendCash(price);
    if (!spent) {
      return { ok: false, reason: 'not_enough_cash', price };
    }
  }

  const data = loadPlaygroundData(pid);
  data.inventory[def.id] = (Math.floor(Number(data.inventory[def.id]) || 0)) + 1;
  const saved = savePlaygroundData(data, pid, true);
  emitChange('buy', { itemId: def.id, ownedCount: saved.inventory[def.id], price });

  const cashLeft = (WorldApp.state && WorldApp.state.get) ? WorldApp.state.get().cash : 0;
  return {
    ok: true,
    item: def,
    price,
    ownedCount: saved.inventory[def.id],
    availableCount: getAvailableCount(def.id, pid),
    cashLeft
  };
}

export function placePlaygroundItem(itemId, gx, gz, rot = 0, pid = null) {
  const def = getPlaygroundItem(itemId);
  if (!def) return { ok: false, reason: 'invalid_item' };

  if (getAvailableCount(def.id, pid) <= 0) {
    return { ok: false, reason: 'not_owned' };
  }

  const check = canPlaceAt(def.id, gx, gz, rot, null, pid);
  if (!check.ok) return check;

  const data = loadPlaygroundData(pid);
  const entry = {
    uid: makeUid(def.id),
    itemId: def.id,
    gx: check.gx,
    gz: check.gz,
    rot: check.rot,
    placedAt: Date.now()
  };
  data.placed.push(entry);
  savePlaygroundData(data, pid, true);
  emitChange('place', { entry: cloneData(entry) });

  return { ok: true, entry: cloneData(entry), wx: check.wx, wz: check.wz };
}

export function movePlacedItem(uid, gx, gz, rot, pid = null) {
  const data = loadPlaygroundData(pid);
  const idx = data.placed.findIndex((p) => p.uid === uid);
  if (idx < 0) return { ok: false, reason: 'not_found' };

  const target = data.placed[idx];
  const nextRot = rot == null ? target.rot : normalizeRotSteps(rot);
  const check = canPlaceAt(target.itemId, gx, gz, nextRot, uid, pid);
  if (!check.ok) return check;

  target.gx = check.gx;
  target.gz = check.gz;
  target.rot = check.rot;
  savePlaygroundData(data, pid, true);
  emitChange('move', { entry: cloneData(target) });

  return { ok: true, entry: cloneData(target), wx: check.wx, wz: check.wz };
}

export function removePlacedItem(uid, pid = null) {
  const data = loadPlaygroundData(pid);
  const idx = data.placed.findIndex((p) => p.uid === uid);
  if (idx < 0) return { ok: false, reason: 'not_found' };

  const [removed] = data.placed.splice(idx, 1);
  savePlaygroundData(data, pid, true);
  emitChange('remove', { entry: cloneData(removed) });

  return { ok: true, removed: cloneData(removed) };
}

export function clearAllPlacedItems(pid = null) {
  const data = loadPlaygroundData(pid);
  data.placed = [];
  savePlaygroundData(data, pid, true);
  emitChange('clear_placed', { pid: getActivePid(pid) });
  return { ok: true };
}

/* ---------- 보유 포켓몬 최대 3마리 배치 관리 ---------- */

const PRIORITY_3D_IDS = [25, 26, 658, 657, 656, 6, 5, 4, 448, 447, 815, 814, 813, 132];

export function getOwnedPokemonIds() {
  try {
    const idSet = new Set([25]); // 초기 지급 포켓몬(피카츄)
    let partnerId = 25;

    if (WorldApp.state) {
      if (typeof WorldApp.state.getPokemonState === 'function') {
        const pk = WorldApp.state.getPokemonState();
        partnerId = Math.floor(Number(pk && pk.partnerId) || 25);
      }
      if (typeof WorldApp.state.getPetCareState === 'function') {
        const care = WorldApp.state.getPetCareState();
        const egg = care && care.egg;
        if (egg) {
          if (Array.isArray(egg.hatchedBaseIds)) {
            for (const rawId of egg.hatchedBaseIds) {
              const n = Math.floor(Number(rawId));
              if (Number.isFinite(n) && n >= 1) idSet.add(n);
            }
          }
          const lastHatched = Math.floor(Number(egg.hatchedPokemonId) || 0);
          if (Number.isFinite(lastHatched) && lastHatched >= 1) {
            idSet.add(lastHatched);
          }
        }
      }
    }

    const ids = Array.from(idSet);
    ids.sort((a, b) => {
      if (a === partnerId) return -1;
      if (b === partnerId) return 1;
      const ia = PRIORITY_3D_IDS.indexOf(a);
      const ib = PRIORITY_3D_IDS.indexOf(b);
      if (ia >= 0 && ib >= 0) return ia - ib;
      if (ia >= 0) return -1;
      if (ib >= 0) return 1;
      return a - b;
    });
    return ids;
  } catch (_) {}
  return [25];
}

export function getActivePlaygroundPetIds(pid = null) {
  const owned = getOwnedPokemonIds();
  const ownedSet = new Set(owned);
  const data = loadPlaygroundData(pid);

  if (data.petsCustomized) {
    const valid = data.activePetIds.filter((id) => ownedSet.has(id)).slice(0, MAX_PLAYGROUND_PETS);
    if (valid.length > 0) return valid;
  }

  // 기본 자동 배치: 보유 포켓몬 중 파트너·3D 우선 최대 3마리
  return owned.slice(0, MAX_PLAYGROUND_PETS);
}

export function setActivePlaygroundPetIds(ids, pid = null) {
  const ownedSet = new Set(getOwnedPokemonIds());
  const clean = [];
  const seen = new Set();
  for (const rawId of (Array.isArray(ids) ? ids : [])) {
    const n = Math.floor(Number(rawId));
    if (!Number.isFinite(n) || !ownedSet.has(n) || seen.has(n)) continue;
    seen.add(n);
    clean.push(n);
    if (clean.length >= MAX_PLAYGROUND_PETS) break;
  }

  const data = loadPlaygroundData(pid);
  data.activePetIds = clean;
  data.petsCustomized = true;
  savePlaygroundData(data, pid, true);
  emitChange('pets', { activePetIds: clean.slice() });
  return clean.slice();
}

export function toggleActivePlaygroundPet(pokemonId, pid = null) {
  const id = Math.floor(Number(pokemonId));
  if (!Number.isFinite(id) || id < 1) return { ok: false, reason: 'invalid_id' };
  const ownedSet = new Set(getOwnedPokemonIds());
  if (!ownedSet.has(id)) return { ok: false, reason: 'not_owned' };

  const cur = getActivePlaygroundPetIds(pid);
  const idx = cur.indexOf(id);
  if (idx >= 0) {
    if (cur.length <= 1) {
      return { ok: false, reason: 'min_one_required', activePetIds: cur };
    }
    cur.splice(idx, 1);
    const saved = setActivePlaygroundPetIds(cur, pid);
    return { ok: true, active: false, activePetIds: saved };
  }

  if (cur.length >= MAX_PLAYGROUND_PETS) {
    return { ok: false, reason: 'max_reached', max: MAX_PLAYGROUND_PETS, activePetIds: cur };
  }
  cur.push(id);
  const saved = setActivePlaygroundPetIds(cur, pid);
  return { ok: true, active: true, activePetIds: saved };
}

/* ---------- 부모 설정 🧰 관리 탭 전용 API ---------- */

export function isPlaygroundUnlocked() {
  try {
    if (WorldApp.state && typeof WorldApp.state.isPlaygroundUnlocked === 'function') {
      return !!WorldApp.state.isPlaygroundUnlocked();
    }
    return window.localStorage.getItem(PLAYGROUND_UNLOCK_KEY) === '1';
  } catch (_) {
    return false;
  }
}

export function setPlaygroundUnlocked(flag) {
  const unlocked = !!flag;
  try {
    if (WorldApp.state && typeof WorldApp.state.setPlaygroundUnlocked === 'function') {
      return !!WorldApp.state.setPlaygroundUnlocked(unlocked);
    }
    window.localStorage.setItem(PLAYGROUND_UNLOCK_KEY, unlocked ? '1' : '0');
  } catch (_) {}
  emitChange('unlock', { unlocked });
  return unlocked;
}

export function resetPlaygroundData(pid = null) {
  const targetPid = getActivePid(pid);
  const key = getPlaygroundStorageKey(targetPid);
  try {
    window.localStorage.removeItem(key);
  } catch (_) {}
  const fresh = makeDefaultPlaygroundData();
  savePlaygroundData(fresh, targetPid, true);
  emitChange('reset', { pid: targetPid, data: cloneData(fresh) });
  return fresh;
}

export function unlockAllItemsForTest(qtyEach = 2, pid = null) {
  const qty = Math.max(1, Math.min(10, Math.floor(Number(qtyEach) || 2)));
  const data = loadPlaygroundData(pid);
  for (const item of PLAYGROUND_CATALOG) {
    const prev = Math.floor(Number(data.inventory[item.id]) || 0);
    data.inventory[item.id] = Math.max(prev, qty);
  }
  const saved = savePlaygroundData(data, pid, true);
  emitChange('unlock_all_test', { pid: getActivePid(pid), qty, inventory: cloneData(saved.inventory) });
  return saved;
}

WorldApp.playgroundStore = {
  STORAGE_PREFIX: PLAYGROUND_STORAGE_PREFIX,
  UNLOCK_KEY: PLAYGROUND_UNLOCK_KEY,
  MAX_PETS: MAX_PLAYGROUND_PETS,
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
  isUnlocked: isPlaygroundUnlocked,
  setUnlocked: setPlaygroundUnlocked,
  resetData: resetPlaygroundData,
  unlockAllItemsForTest
};
