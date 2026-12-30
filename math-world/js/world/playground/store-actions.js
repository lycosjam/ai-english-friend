/* =========================================================
 * js/world/playground/store-actions.js · 야외 놀이터 도메인 액션 팩토리 (상태 무소유)
 * - 원본 playground-store.js가 주입하는 컨텍스트({ getState, save, emitChange, ... })만 사용
 * - 기구 구매·배치·이동·회수 · 보유 포켓몬 3마리 배치 · 부모 관리 · 챌린지 경기장 API
 * ========================================================= */
import {
  PLAYGROUND_CATALOG,
  getPlaygroundItem,
  normalizeRotSteps
} from '../playground-catalog.js?v=20261230a';
import {
  ARENA_ENTRY_FEE,
  MAX_RECORD_HISTORY
} from '../arena/arena-config.js?v=20261220e';
import {
  MAX_PLAYGROUND_PETS,
  cloneData,
  makeUid,
  getTodayShortDate,
  makeDefaultArenaData,
  sanitizeArenaData,
  makeDefaultPlaygroundData
} from './store-schema.js?v=20261230a';

const WorldApp = (window.WorldApp = window.WorldApp || {});

const PRIORITY_3D_IDS = [25, 26, 658, 657, 656, 6, 5, 4, 448, 447, 815, 814, 813, 132];

export function createPlaygroundStoreActions(ctx) {
  const {
    getState,
    save,
    emitChange,
    clearStorage,
    getActivePid,
    unlockKey,
    canPlaceAt,
    getAvailableCount
  } = ctx;

  /* ---------- 기구 구매 · 배치 · 이동 · 회수 ---------- */

  function buyPlaygroundItem(itemId, pid) {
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

    const data = getState(pid);
    data.inventory[def.id] = (Math.floor(Number(data.inventory[def.id]) || 0)) + 1;
    const saved = save(data, pid, true);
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

  function placePlaygroundItem(itemId, gx, gz, rot = 0, pid = null) {
    const def = getPlaygroundItem(itemId);
    if (!def) return { ok: false, reason: 'invalid_item' };

    if (getAvailableCount(def.id, pid) <= 0) {
      return { ok: false, reason: 'not_owned' };
    }

    const check = canPlaceAt(def.id, gx, gz, rot, null, pid);
    if (!check.ok) return check;

    const data = getState(pid);
    const entry = {
      uid: makeUid(def.id),
      itemId: def.id,
      gx: check.gx,
      gz: check.gz,
      rot: check.rot,
      placedAt: Date.now()
    };
    data.placed.push(entry);
    save(data, pid, true);
    emitChange('place', { entry: cloneData(entry) });

    return { ok: true, entry: cloneData(entry), wx: check.wx, wz: check.wz };
  }

  function movePlacedItem(uid, gx, gz, rot, pid = null) {
    const data = getState(pid);
    const idx = data.placed.findIndex((p) => p.uid === uid);
    if (idx < 0) return { ok: false, reason: 'not_found' };

    const target = data.placed[idx];
    const nextRot = rot == null ? target.rot : normalizeRotSteps(rot);
    const check = canPlaceAt(target.itemId, gx, gz, nextRot, uid, pid);
    if (!check.ok) return check;

    target.gx = check.gx;
    target.gz = check.gz;
    target.rot = check.rot;
    save(data, pid, true);
    emitChange('move', { entry: cloneData(target) });

    return { ok: true, entry: cloneData(target), wx: check.wx, wz: check.wz };
  }

  function removePlacedItem(uid, pid = null) {
    const data = getState(pid);
    const idx = data.placed.findIndex((p) => p.uid === uid);
    if (idx < 0) return { ok: false, reason: 'not_found' };

    const [removed] = data.placed.splice(idx, 1);
    save(data, pid, true);
    emitChange('remove', { entry: cloneData(removed) });

    return { ok: true, removed: cloneData(removed) };
  }

  function clearAllPlacedItems(pid = null) {
    const data = getState(pid);
    data.placed = [];
    save(data, pid, true);
    emitChange('clear_placed', { pid: getActivePid(pid) });
    return { ok: true };
  }

  /* ---------- 보유 포켓몬 최대 3마리 배치 관리 ---------- */

  function getOwnedPokemonIds() {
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

  function getActivePlaygroundPetIds(pid = null) {
    const owned = getOwnedPokemonIds();
    const ownedSet = new Set(owned);
    const data = getState(pid);

    if (data.petsCustomized) {
      const valid = data.activePetIds.filter((id) => ownedSet.has(id)).slice(0, MAX_PLAYGROUND_PETS);
      if (valid.length > 0) return valid;
    }

    // 기본 자동 배치: 보유 포켓몬 중 파트너·3D 우선 최대 3마리
    return owned.slice(0, MAX_PLAYGROUND_PETS);
  }

  function setActivePlaygroundPetIds(ids, pid = null) {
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

    const data = getState(pid);
    data.activePetIds = clean;
    data.petsCustomized = true;
    save(data, pid, true);
    emitChange('pets', { activePetIds: clean.slice() });
    return clean.slice();
  }

  function toggleActivePlaygroundPet(pokemonId, pid = null) {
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

  function isPlaygroundUnlocked() {
    try {
      if (WorldApp.state && typeof WorldApp.state.isPlaygroundUnlocked === 'function') {
        return !!WorldApp.state.isPlaygroundUnlocked();
      }
      return window.localStorage.getItem(unlockKey) === '1';
    } catch (_) {
      return false;
    }
  }

  function setPlaygroundUnlocked(flag) {
    const unlocked = !!flag;
    try {
      if (WorldApp.state && typeof WorldApp.state.setPlaygroundUnlocked === 'function') {
        return !!WorldApp.state.setPlaygroundUnlocked(unlocked);
      }
      window.localStorage.setItem(unlockKey, unlocked ? '1' : '0');
    } catch (_) {}
    emitChange('unlock', { unlocked });
    return unlocked;
  }

  function resetPlaygroundData(pid = null) {
    const targetPid = getActivePid(pid);
    clearStorage(targetPid);
    const fresh = makeDefaultPlaygroundData();
    save(fresh, targetPid, true);
    emitChange('reset', { pid: targetPid, data: cloneData(fresh) });
    return fresh;
  }

  function unlockAllItemsForTest(qtyEach = 2, pid = null) {
    const qty = Math.max(1, Math.min(10, Math.floor(Number(qtyEach) || 2)));
    const data = getState(pid);
    for (const item of PLAYGROUND_CATALOG) {
      const prev = Math.floor(Number(data.inventory[item.id]) || 0);
      data.inventory[item.id] = Math.max(prev, qty);
    }
    const saved = save(data, pid, true);
    emitChange('unlock_all_test', { pid: getActivePid(pid), qty, inventory: cloneData(saved.inventory) });
    return saved;
  }

  /* ---------- 포켓몬 챌린지 경기장 (눈썰매 · 레이싱) API ---------- */

  function getArenaState(pid = null) {
    const data = getState(pid);
    return cloneData(sanitizeArenaData(data.arena));
  }

  function payArenaEntryFee(pid = null) {
    const fee = Math.max(0, Math.floor(Number(ARENA_ENTRY_FEE) || 30));
    if (fee > 0) {
      if (!WorldApp.state || typeof WorldApp.state.spendCash !== 'function') {
        return { ok: false, reason: 'state_unavailable', fee, cashLeft: 0 };
      }
      const curCash = (WorldApp.state.get && WorldApp.state.get()) ? Math.max(0, Math.floor(Number(WorldApp.state.get().cash) || 0)) : 0;
      const spent = WorldApp.state.spendCash(fee);
      if (!spent) {
        return { ok: false, reason: 'not_enough_cash', fee, cashLeft: curCash };
      }
    }
    const cashLeft = (WorldApp.state && WorldApp.state.get && WorldApp.state.get())
      ? Math.max(0, Math.floor(Number(WorldApp.state.get().cash) || 0))
      : 0;
    emitChange('arena_pay', { pid: getActivePid(pid), fee, cashLeft });
    return { ok: true, fee, cashLeft };
  }

  function recordArenaResult(mode, result = {}, pid = null) {
    const targetMode = mode === 'race' ? 'race' : 'sled';
    const data = getState(pid);
    const arena = sanitizeArenaData(data.arena);
    const rank = Math.max(1, Math.min(4, Math.floor(Number(result.rank) || 4)));
    const date = getTodayShortDate();

    arena.playCount += 1;

    let isNewRecord = false;
    let prevBest = null;
    let newBest = null;
    let delta = null;
    let history = [];

    if (targetMode === 'sled') {
      const score = Math.max(0, Math.floor(Number(result.score) || 0));
      prevBest = arena.sledBestScore;
      if (score > prevBest) {
        isNewRecord = true;
        delta = score - prevBest;
        arena.sledBestScore = score;
      } else {
        delta = score - prevBest;
      }
      newBest = arena.sledBestScore;

      arena.sledHistory.push({ score, rank, date });
      arena.sledHistory.sort((a, b) => b.score - a.score);
      arena.sledHistory = arena.sledHistory.slice(0, MAX_RECORD_HISTORY);
      history = arena.sledHistory;
    } else {
      const timeSec = Math.round(Math.max(0.01, Number(result.timeSec) || 0) * 100) / 100;
      prevBest = arena.raceBestSec;
      if (rank === 1) arena.raceWins += 1;

      if (prevBest == null || timeSec < prevBest) {
        isNewRecord = true;
        delta = prevBest != null ? Math.round((timeSec - prevBest) * 100) / 100 : null;
        arena.raceBestSec = timeSec;
      } else {
        delta = Math.round((timeSec - prevBest) * 100) / 100;
      }
      newBest = arena.raceBestSec;

      arena.raceHistory.push({ timeSec, rank, date });
      arena.raceHistory.sort((a, b) => a.timeSec - b.timeSec);
      arena.raceHistory = arena.raceHistory.slice(0, MAX_RECORD_HISTORY);
      history = arena.raceHistory;
    }

    data.arena = arena;
    const saved = save(data, pid, true);
    emitChange('arena_record', {
      pid: getActivePid(pid),
      mode: targetMode,
      isNewRecord,
      prevBest,
      newBest,
      delta,
      raceWins: saved.arena.raceWins,
      history: cloneData(history)
    });

    return {
      isNewRecord,
      prevBest,
      newBest,
      delta,
      raceWins: saved.arena.raceWins,
      history: cloneData(history),
      arena: cloneData(saved.arena)
    };
  }

  function resetArenaRecords(pid = null) {
    const data = getState(pid);
    data.arena = makeDefaultArenaData();
    const saved = save(data, pid, true);
    emitChange('arena_reset', { pid: getActivePid(pid) });
    return cloneData(saved.arena);
  }

  return {
    buyPlaygroundItem,
    placePlaygroundItem,
    movePlacedItem,
    removePlacedItem,
    clearAllPlacedItems,
    getOwnedPokemonIds,
    getActivePlaygroundPetIds,
    setActivePlaygroundPetIds,
    toggleActivePlaygroundPet,
    isPlaygroundUnlocked,
    setPlaygroundUnlocked,
    resetPlaygroundData,
    unlockAllItemsForTest,
    getArenaState,
    payArenaEntryFee,
    recordArenaResult,
    resetArenaRecords
  };
}
