/* =========================================================
 * js/town/town-store-schema.js · 직업 마을 데이터 스키마 · 정규화 · 격자 충돌 판정
 * ========================================================= */
import {
  TOWN_CATALOG,
  TOWN_GRID_SIZE,
  getTownItem,
  normalizeRotSteps,
  getRotatedFootprint,
  gridToWorldCenter,
  worldToGridOrigin
} from './town-data.js?v=20261231c';

export const TOWN_PORTAL_KEEPOUT = {
  minGx: 8,
  maxGx: 11,
  minGz: 18,
  maxGz: 19
};

export const POLICE_DAILY_MAX = 5;

export function getLocalDateKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + day;
}

export function cloneData(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export function makeUid(itemId) {
  return 'tn_' + itemId + '_' + Date.now().toString(36) + '_' + Math.floor(Math.random() * 1e5).toString(36);
}

export function rectsOverlap(ax0, az0, aw, ad, bx0, bz0, bw, bd) {
  return ax0 < bx0 + bw && ax0 + aw > bx0 && az0 < bz0 + bd && az0 + ad > bz0;
}

export function overlapsTownPortalKeepout(gx, gz, fw, fd) {
  const kw = TOWN_PORTAL_KEEPOUT.maxGx - TOWN_PORTAL_KEEPOUT.minGx + 1;
  const kd = TOWN_PORTAL_KEEPOUT.maxGz - TOWN_PORTAL_KEEPOUT.minGz + 1;
  return rectsOverlap(gx, gz, fw, fd, TOWN_PORTAL_KEEPOUT.minGx, TOWN_PORTAL_KEEPOUT.minGz, kw, kd);
}

export function sanitizePoliceDaily(rawDaily) {
  const today = getLocalDateKey();
  if (!rawDaily || typeof rawDaily !== 'object' || rawDaily.date !== today) {
    return { date: today, cleared: 0 };
  }
  const cleared = Math.max(0, Math.min(POLICE_DAILY_MAX, Math.floor(Number(rawDaily.cleared) || 0)));
  return { date: today, cleared };
}

export function sanitizeActiveCase(rawCase) {
  if (!rawCase || typeof rawCase !== 'object') return null;
  const zone = rawCase.zone === 'hub' ? 'hub' : (rawCase.zone === 'town' ? 'town' : null);
  const monsterId = String(rawCase.monsterId || '').trim();
  const monsterName = String(rawCase.monsterName || '').trim();
  const crimeText = String(rawCase.crimeText || '').trim();
  const spotX = Number(rawCase.spotX);
  const spotZ = Number(rawCase.spotZ);
  if (!zone || !monsterId || !monsterName || !Number.isFinite(spotX) || !Number.isFinite(spotZ)) {
    return null;
  }
  return {
    caseId: String(rawCase.caseId || makeUid('case')),
    monsterId,
    monsterName,
    crimeText: crimeText || '도넛을 훔쳐 도망갔어요!',
    zone,
    spotIndex: Number.isFinite(Number(rawCase.spotIndex)) ? Math.floor(Number(rawCase.spotIndex)) : -1,
    spotX: Math.max(-11, Math.min(11, spotX)),
    spotZ: Math.max(-11, Math.min(11, spotZ)),
    createdAt: Math.max(0, Math.floor(Number(rawCase.createdAt) || Date.now()))
  };
}

export function makeDefaultTownData() {
  const now = Date.now();
  return {
    version: 1,
    townUnlocked: false,
    inventory: { hospital: 1 },
    placed: [
      {
        uid: 'town_starter_hospital',
        itemId: 'hospital',
        gx: 8,
        gz: 4,
        rot: 0,
        placedAt: now
      }
    ],
    policeDaily: { date: getLocalDateKey(), cleared: 0 },
    activeCase: null,
    updatedAt: now
  };
}

export function sanitizeTownData(raw) {
  if (!raw || typeof raw !== 'object') return makeDefaultTownData();

  const inventory = {};
  const rawInv = raw.inventory && typeof raw.inventory === 'object' ? raw.inventory : {};
  for (const item of TOWN_CATALOG) {
    const rawQty = Math.floor(Number(rawInv[item.id]) || 0);
    const minQty = item.starterFree ? Math.max(1, item.starterQty || 1) : 0;
    let qty = Math.max(minQty, rawQty);
    if (item.maxOwned && qty > item.maxOwned) qty = item.maxOwned;
    if (qty > 0) inventory[item.id] = qty;
  }

  const placed = [];
  const usedUids = new Set();
  const placedCounts = {};
  const rawPlaced = Array.isArray(raw.placed) ? raw.placed : [];

  for (let i = 0; i < rawPlaced.length; i++) {
    const p = rawPlaced[i];
    if (!p || typeof p !== 'object') continue;
    const def = getTownItem(p.itemId);
    if (!def) continue;

    const owned = inventory[def.id] || 0;
    const already = placedCounts[def.id] || 0;
    if (already >= owned) continue;

    const rot = normalizeRotSteps(p.rot);
    const fp = getRotatedFootprint(def, rot);
    const gx = Math.floor(Number(p.gx));
    const gz = Math.floor(Number(p.gz));
    if (!Number.isFinite(gx) || !Number.isFinite(gz)) continue;
    if (gx < 0 || gz < 0 || gx + fp.w > TOWN_GRID_SIZE || gz + fp.d > TOWN_GRID_SIZE) continue;
    if (overlapsTownPortalKeepout(gx, gz, fp.w, fp.d)) continue;

    let blocked = false;
    for (const ex of placed) {
      const exDef = getTownItem(ex.itemId);
      if (!exDef) continue;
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
    placedCounts[def.id] = already + 1;
  }

  return {
    version: 1,
    townUnlocked: !!raw.townUnlocked,
    inventory,
    placed,
    policeDaily: sanitizePoliceDaily(raw.policeDaily),
    activeCase: sanitizeActiveCase(raw.activeCase),
    updatedAt: Math.max(0, Math.floor(Number(raw.updatedAt) || Date.now()))
  };
}

export function snapWorldToGrid(itemId, wx, wz, rot = 0) {
  const fp = getRotatedFootprint(itemId, rot);
  const { gx, gz } = worldToGridOrigin(wx, wz, fp.w, fp.d);
  const center = gridToWorldCenter(gx, gz, fp.w, fp.d);
  return { gx, gz, fw: fp.w, fd: fp.d, wx: center.wx, wz: center.wz };
}

export function checkTownPlacement(itemId, gx, gz, rot, ignoreUid, placedList) {
  const def = getTownItem(itemId);
  if (!def) return { ok: false, reason: 'invalid_item' };

  const r = normalizeRotSteps(rot);
  const fp = getRotatedFootprint(def, r);
  const ix = Math.floor(Number(gx));
  const iz = Math.floor(Number(gz));
  if (!Number.isFinite(ix) || !Number.isFinite(iz)) return { ok: false, reason: 'invalid_coord' };

  const { wx, wz } = gridToWorldCenter(ix, iz, fp.w, fp.d);
  if (ix < 0 || iz < 0 || ix + fp.w > TOWN_GRID_SIZE || iz + fp.d > TOWN_GRID_SIZE) {
    return { ok: false, reason: 'out_of_bounds', gx: ix, gz: iz, rot: r, fw: fp.w, fd: fp.d, wx, wz };
  }
  if (overlapsTownPortalKeepout(ix, iz, fp.w, fp.d)) {
    return { ok: false, reason: 'portal_zone', gx: ix, gz: iz, rot: r, fw: fp.w, fd: fp.d, wx, wz };
  }

  const placed = Array.isArray(placedList) ? placedList : [];
  for (const p of placed) {
    if (ignoreUid && p.uid === ignoreUid) continue;
    const otherDef = getTownItem(p.itemId);
    if (!otherDef) continue;
    const otherFp = getRotatedFootprint(otherDef, p.rot);
    if (rectsOverlap(ix, iz, fp.w, fp.d, p.gx, p.gz, otherFp.w, otherFp.d)) {
      return { ok: false, reason: 'overlap', conflictUid: p.uid, gx: ix, gz: iz, rot: r, fw: fp.w, fd: fp.d, wx, wz };
    }
  }
  return { ok: true, reason: 'ok', gx: ix, gz: iz, rot: r, fw: fp.w, fd: fp.d, wx, wz };
}

export function findNearestTownGrid(itemId, targetWx, targetWz, preferredRot, ignoreUid, placedList) {
  const def = getTownItem(itemId);
  if (!def) return null;

  const baseRot = normalizeRotSteps(preferredRot);
  const rotOrder = [baseRot, (baseRot + 1) % 4, (baseRot + 2) % 4, (baseRot + 3) % 4];
  const placed = Array.isArray(placedList) ? placedList : [];

  let best = null;
  let bestScore = Infinity;

  for (let rIdx = 0; rIdx < rotOrder.length; rIdx++) {
    const rot = rotOrder[rIdx];
    const fp = getRotatedFootprint(def, rot);
    const maxGx = TOWN_GRID_SIZE - fp.w;
    const maxGz = TOWN_GRID_SIZE - fp.d;

    for (let gx = 0; gx <= maxGx; gx++) {
      for (let gz = 0; gz <= maxGz; gz++) {
        if (overlapsTownPortalKeepout(gx, gz, fp.w, fp.d)) continue;
        let blocked = false;
        for (const p of placed) {
          if (ignoreUid && p.uid === ignoreUid) continue;
          const otherDef = getTownItem(p.itemId);
          if (!otherDef) continue;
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
        const score = dx * dx + dz * dz + (rIdx === 0 ? 0 : 0.25);
        if (score < bestScore) {
          bestScore = score;
          best = { ok: true, gx, gz, rot, fw: fp.w, fd: fp.d, wx, wz };
        }
      }
    }
    if (best && rIdx === 0) break;
  }
  return best;
}
