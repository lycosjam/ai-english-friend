/* =========================================================
 * js/world/playground/store-schema.js · 야외 놀이터 저장소 스키마 · 정규화 · 격자 충돌 판정
 * - Keepout 영역 상수(PORTAL_KEEPOUT_RECT, HOUSE_KEEPOUT_RECT)
 * - 기본 스키마·정규화(makeDefaultArenaData, sanitizeArenaData, makeDefaultPlaygroundData, sanitizePlaygroundData)
 * - 격자 충돌 판정 및 월드 스냅(canPlaceAt, findNearestValidGrid, snapWorldToGrid)
 * ========================================================= */
import {
  PLAYGROUND_CATALOG,
  PLAYGROUND_GRID_SIZE,
  getPlaygroundItem,
  normalizeRotSteps,
  getRotatedFootprint,
  gridToWorldCenter,
  worldToGridOrigin
} from '../playground-catalog.js?v=20261230a';
import {
  MAX_RECORD_HISTORY,
  ARENA_RECORD_VERSION
} from '../arena/arena-config.js?v=20261220e';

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

export function cloneData(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export function makeUid(itemId) {
  return 'pg_' + itemId + '_' + Date.now().toString(36) + '_' + Math.floor(Math.random() * 1e5).toString(36);
}

export function rectsOverlap(ax0, az0, aw, ad, bx0, bz0, bw, bd) {
  return ax0 < bx0 + bw && ax0 + aw > bx0 && az0 < bz0 + bd && az0 + ad > bz0;
}

export function overlapsPortalKeepout(gx, gz, fw, fd) {
  const kw = PORTAL_KEEPOUT_RECT.maxGx - PORTAL_KEEPOUT_RECT.minGx + 1;
  const kd = PORTAL_KEEPOUT_RECT.maxGz - PORTAL_KEEPOUT_RECT.minGz + 1;
  return rectsOverlap(gx, gz, fw, fd, PORTAL_KEEPOUT_RECT.minGx, PORTAL_KEEPOUT_RECT.minGz, kw, kd);
}

export function overlapsHouseKeepout(gx, gz, fw, fd) {
  const kw = HOUSE_KEEPOUT_RECT.maxGx - HOUSE_KEEPOUT_RECT.minGx + 1;
  const kd = HOUSE_KEEPOUT_RECT.maxGz - HOUSE_KEEPOUT_RECT.minGz + 1;
  return rectsOverlap(gx, gz, fw, fd, HOUSE_KEEPOUT_RECT.minGx, HOUSE_KEEPOUT_RECT.minGz, kw, kd);
}

export function getTodayShortDate() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function makeDefaultArenaData() {
  return {
    recordVersion: ARENA_RECORD_VERSION,
    sledBestScore: 0,
    sledHistory: [],   // [{ score, rank, date }] 최대 5개 (점수 내림차순)
    raceBestSec: null,
    raceWins: 0,
    raceHistory: [],   // [{ timeSec, rank, date }] 최대 5개 (시간 오름차순)
    playCount: 0
  };
}

export function sanitizeArenaData(raw) {
  const base = makeDefaultArenaData();
  if (!raw || typeof raw !== 'object' || Number(raw.recordVersion) !== ARENA_RECORD_VERSION) {
    return base;
  }

  const sledBestScore = Math.max(0, Math.floor(Number(raw.sledBestScore) || 0));
  const sledHistory = Array.isArray(raw.sledHistory)
    ? raw.sledHistory
      .filter((it) => it && typeof it === 'object' && Number.isFinite(Number(it.score)))
      .map((it) => ({
        score: Math.max(0, Math.floor(Number(it.score) || 0)),
        rank: Math.max(1, Math.min(4, Math.floor(Number(it.rank) || 4))),
        date: String(it.date || getTodayShortDate()).slice(0, 10)
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, MAX_RECORD_HISTORY)
    : [];

  const rawRaceBest = raw.raceBestSec;
  const raceBestSec = (rawRaceBest != null && Number.isFinite(Number(rawRaceBest)) && Number(rawRaceBest) > 0)
    ? Math.round(Number(rawRaceBest) * 100) / 100
    : null;
  const raceWins = Math.max(0, Math.floor(Number(raw.raceWins) || 0));
  const raceHistory = Array.isArray(raw.raceHistory)
    ? raw.raceHistory
      .filter((it) => it && typeof it === 'object' && Number.isFinite(Number(it.timeSec)) && Number(it.timeSec) > 0)
      .map((it) => ({
        timeSec: Math.round(Number(it.timeSec) * 100) / 100,
        rank: Math.max(1, Math.min(4, Math.floor(Number(it.rank) || 4))),
        date: String(it.date || getTodayShortDate()).slice(0, 10)
      }))
      .sort((a, b) => a.timeSec - b.timeSec)
      .slice(0, MAX_RECORD_HISTORY)
    : [];

  const playCount = Math.max(0, Math.floor(Number(raw.playCount) || 0));

  return {
    recordVersion: ARENA_RECORD_VERSION,
    sledBestScore: sledHistory.length > 0 ? Math.max(sledBestScore, sledHistory[0].score) : sledBestScore,
    sledHistory,
    raceBestSec: raceHistory.length > 0
      ? (raceBestSec != null ? Math.min(raceBestSec, raceHistory[0].timeSec) : raceHistory[0].timeSec)
      : raceBestSec,
    raceWins,
    raceHistory,
    playCount
  };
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
    arena: makeDefaultArenaData(),
    updatedAt: now
  };
}

export function sanitizePlaygroundData(raw) {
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
    arena: sanitizeArenaData(raw.arena),
    updatedAt: Math.max(0, Math.floor(Number(raw.updatedAt) || Date.now()))
  };
}

function resolvePlacedList(stateOrGetter) {
  const resolved = typeof stateOrGetter === 'function' ? stateOrGetter() : stateOrGetter;
  if (Array.isArray(resolved)) return resolved;
  return (resolved && Array.isArray(resolved.placed)) ? resolved.placed : [];
}

export function canPlaceAt(itemId, gx, gz, rot = 0, ignoreUid = null, stateOrGetter = null) {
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

  const placed = resolvePlacedList(stateOrGetter);
  for (const p of placed) {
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

export function findNearestValidGrid(itemId, targetWx = 0, targetWz = 0, preferredRot = 0, ignoreUid = null, stateOrGetter = null) {
  const def = getPlaygroundItem(itemId);
  if (!def) return null;

  const baseRot = normalizeRotSteps(preferredRot);
  const rotOrder = [baseRot, (baseRot + 1) % 4, (baseRot + 2) % 4, (baseRot + 3) % 4];
  const placed = resolvePlacedList(stateOrGetter);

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
        for (const p of placed) {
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
