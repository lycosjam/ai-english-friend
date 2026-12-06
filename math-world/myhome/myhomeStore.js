/**
 * myhome/myhomeStore.js
 * 올림포스 3D 수학 월드 - 마이홈 상태·세이브·배치 검증 스토어
 * - localStorage 독립 세이브/로드 (1·2학년 모드별 키 분리 지원)
 * - math-world 캐쉬 어댑터 연동 (단독 테스트 시 fallback 캐쉬 지원)
 * - 바닥/러그/벽 레이어 충돌 판정, 4방향 회전 자동 보정, 보관, 방 확장
 */

import {
  MYHOME_CONFIG,
  ROOM_LEVELS,
  getItemById,
  getRoomLevelConfig,
  getFootprint,
  createInitialMyHomeState,
} from './myhomeCatalog.js';

const DEFAULT_STORAGE_KEY = 'math_world_myhome_v1';
const FALLBACK_CASH_KEY = 'math_world_myhome_test_cash';

function generateUid() {
  return `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * 단독 테스트용 기본 캐쉬 어댑터 (myhomeMain.js에서 실제 math-world 캐쉬 함수로 교체 주입)
 */
function createFallbackCashAdapter() {
  const read = () => {
    try {
      const raw = localStorage.getItem(FALLBACK_CASH_KEY);
      return raw === null ? 5000 : Math.max(0, Number(raw) || 0);
    } catch {
      return 5000;
    }
  };
  return {
    getCash: () => read(),
    spendCash: (amount) => {
      const cur = read();
      if (amount < 0 || cur < amount) return false;
      try {
        localStorage.setItem(FALLBACK_CASH_KEY, String(cur - amount));
      } catch {
        // 스토리지 제한 환경 무시
      }
      return true;
    },
  };
}

class MyHomeStore {
  constructor() {
    this.storageKey = DEFAULT_STORAGE_KEY;
    this.cashAdapter = createFallbackCashAdapter();
    this.state = createInitialMyHomeState(true);
    this.listeners = new Set();
    this.initialized = false;
  }

  /**
   * 초기화 (myhomeMain.js mount 시 호출)
   * @param {Object} options
   * @param {string} [options.storageKey] - 예: 'math_world_myhome_v2_p1' (아이 프로필별 분리)
   * @param {string|null} [options.legacyStorageKey] - 구버전 학년 키 자동 마이그레이션용
   * @param {{ getCash: () => number, spendCash: (amount: number) => boolean }} [options.cashAdapter]
   * @param {boolean} [options.includeStarterGift=true]
   */
  init({ storageKey = DEFAULT_STORAGE_KEY, legacyStorageKey = null, cashAdapter = null, includeStarterGift = true } = {}) {
    this.storageKey = storageKey || DEFAULT_STORAGE_KEY;
    this.legacyStorageKey = legacyStorageKey || null;
    if (cashAdapter && typeof cashAdapter.getCash === 'function' && typeof cashAdapter.spendCash === 'function') {
      this.cashAdapter = cashAdapter;
    } else {
      this.cashAdapter = createFallbackCashAdapter();
    }
    this.load(includeStarterGift);
    this.initialized = true;
    this.notify('init');
    return this.getState();
  }

  // ======================== 구독 & 세이브/로드 ========================

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify(reason = 'update') {
    const snapshot = this.getState();
    this.listeners.forEach((fn) => {
      try {
        fn(snapshot, reason);
      } catch (err) {
        console.error('[MyHomeStore] listener error:', err);
      }
    });
  }

  getState() {
    return this.state;
  }

  load(includeStarterGift = true) {
    try {
      let raw = localStorage.getItem(this.storageKey);
      let migrated = false;
      if (!raw && this.legacyStorageKey && this.legacyStorageKey !== this.storageKey) {
        raw = localStorage.getItem(this.legacyStorageKey);
        if (raw) migrated = true;
      }
      if (!raw) {
        this.state = createInitialMyHomeState(includeStarterGift);
        this.save();
        return;
      }
      const parsed = JSON.parse(raw);
      this.state = this.normalizeState(parsed, includeStarterGift);
      if (migrated) this.save();
    } catch (err) {
      console.warn('[MyHomeStore] 세이브 로드 실패, 초기 상태로 복구합니다:', err);
      this.state = createInitialMyHomeState(includeStarterGift);
      this.save();
    }
  }

  save() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.state));
    } catch (err) {
      console.error('[MyHomeStore] 세이브 저장 실패:', err);
    }
  }

  normalizeState(raw, includeStarterGift) {
    const base = createInitialMyHomeState(includeStarterGift);
    if (!raw || typeof raw !== 'object') return base;

    const maxLevel = ROOM_LEVELS[ROOM_LEVELS.length - 1].level;
    const roomLevel = Math.min(maxLevel, Math.max(1, Number(raw.roomLevel) || 1));

    const inventory = { ...(raw.inventory || {}) };
    // 기본 무료 아이템 영구 보장
    inventory[MYHOME_CONFIG.DEFAULT_BEDDING_ID] = Math.max(1, inventory[MYHOME_CONFIG.DEFAULT_BEDDING_ID] || 0);
    inventory[MYHOME_CONFIG.DEFAULT_WALLPAPER_ID] = Math.max(1, inventory[MYHOME_CONFIG.DEFAULT_WALLPAPER_ID] || 0);
    inventory[MYHOME_CONFIG.DEFAULT_FLOOR_ID] = Math.max(1, inventory[MYHOME_CONFIG.DEFAULT_FLOOR_ID] || 0);

    const wallpaperId =
      raw.wallpaperId && inventory[raw.wallpaperId] > 0
        ? raw.wallpaperId
        : MYHOME_CONFIG.DEFAULT_WALLPAPER_ID;

    const floorId =
      raw.floorId && inventory[raw.floorId] > 0
        ? raw.floorId
        : MYHOME_CONFIG.DEFAULT_FLOOR_ID;

    const placed = Array.isArray(raw.placed)
      ? raw.placed.filter((p) => p && p.uid && getItemById(p.itemId))
      : [];

    const maxHeroes = MYHOME_CONFIG.MAX_ROOM_HEROES || 3;
    const roomHeroes = Array.isArray(raw.roomHeroes)
      ? Array.from(new Set(raw.roomHeroes.filter((id) => typeof id === 'string' && id.trim()))).slice(0, maxHeroes)
      : [];
    const roomHeroesCustomized = Boolean(raw.roomHeroesCustomized);

    return { roomLevel, wallpaperId, floorId, inventory, roomHeroes, roomHeroesCustomized, placed };
  }

  reset(includeStarterGift = true) {
    this.state = createInitialMyHomeState(includeStarterGift);
    this.save();
    this.notify('reset');
  }

  // ======================== 조회 헬퍼 ========================

  getCash() {
    return Number(this.cashAdapter.getCash()) || 0;
  }

  getGridSize() {
    return getRoomLevelConfig(this.state.roomLevel).gridSize;
  }

  getOwnedCount(itemId) {
    return Math.max(0, Number(this.state.inventory[itemId]) || 0);
  }

  getPlacedCount(itemId) {
    return this.state.placed.filter((p) => p.itemId === itemId).length;
  }

  getRemainingCount(itemId) {
    return Math.max(0, this.getOwnedCount(itemId) - this.getPlacedCount(itemId));
  }

  getPlacedByUid(uid) {
    return this.state.placed.find((p) => p.uid === uid) || null;
  }

  getOwnedBeddingIds() {
    return Object.keys(this.state.inventory).filter((id) => {
      const item = getItemById(id);
      return item && item.layer === 'bedding' && this.state.inventory[id] > 0;
    });
  }

  getNextRoomLevel() {
    return ROOM_LEVELS.find((r) => r.level === this.state.roomLevel + 1) || null;
  }

  getRoomHeroes() {
    return Array.isArray(this.state.roomHeroes) ? [...this.state.roomHeroes] : [];
  }

  /**
   * 획득한 영웅 목록과 동기화된 마이홈 배치 영웅(최대 3명) 반환
   */
  resolveRoomHeroes(unlockedHeroes = [], preferredHeroId = null) {
    const owned = Array.from(new Set((unlockedHeroes || []).filter(Boolean)));
    if (owned.length === 0) return [];
    const maxN = MYHOME_CONFIG.MAX_ROOM_HEROES || 3;
    const saved = this.getRoomHeroes().filter((id) => owned.includes(id));

    if (this.state.roomHeroesCustomized) {
      return saved.slice(0, maxN);
    }

    // 자동 선택: 장착 영웅 우선 + 나머지 보유 영웅 최대 3명
    const picked = [];
    if (preferredHeroId && owned.includes(preferredHeroId)) picked.push(preferredHeroId);
    for (const id of saved) {
      if (picked.length >= maxN) break;
      if (!picked.includes(id)) picked.push(id);
    }
    for (const id of owned) {
      if (picked.length >= maxN) break;
      if (!picked.includes(id)) picked.push(id);
    }
    return picked;
  }

  setRoomHeroes(ids = []) {
    const maxN = MYHOME_CONFIG.MAX_ROOM_HEROES || 3;
    this.state.roomHeroes = Array.from(new Set((ids || []).filter(Boolean))).slice(0, maxN);
    this.state.roomHeroesCustomized = true;
    this.save();
    this.notify('heroes');
    return this.getRoomHeroes();
  }

  toggleRoomHero(heroId, unlockedHeroes = [], preferredHeroId = null) {
    const owned = Array.from(new Set((unlockedHeroes || []).filter(Boolean)));
    if (!heroId || !owned.includes(heroId)) {
      return { ok: false, reason: '보유하지 않은 캐릭터예요.' };
    }
    const maxN = MYHOME_CONFIG.MAX_ROOM_HEROES || 3;
    const cur = this.resolveRoomHeroes(owned, preferredHeroId);
    const idx = cur.indexOf(heroId);
    if (idx >= 0) {
      cur.splice(idx, 1);
      this.state.roomHeroes = cur;
      this.state.roomHeroesCustomized = true;
      this.save();
      this.notify('heroes');
      return { ok: true, selected: false, list: [...cur] };
    }
    if (cur.length >= maxN) {
      return { ok: false, reason: `최대 ${maxN}명까지만 방에 초대할 수 있어요!` };
    }
    cur.push(heroId);
    this.state.roomHeroes = cur;
    this.state.roomHeroesCustomized = true;
    this.save();
    this.notify('heroes');
    return { ok: true, selected: true, list: [...cur] };
  }

  // ======================== 구매 · 방 확장 ========================

  buyItem(itemId) {
    const item = getItemById(itemId);
    if (!item) return { ok: false, reason: '존재하지 않는 아이템입니다.' };

    const owned = this.getOwnedCount(itemId);
    if (item.unique && owned >= 1) {
      return { ok: false, reason: '이미 보유 중인 아이템입니다.' };
    }

    if (item.price > 0) {
      if (this.getCash() < item.price) {
        return { ok: false, reason: '캐쉬가 부족합니다.' };
      }
      const spent = this.cashAdapter.spendCash(item.price);
      if (!spent) {
        return { ok: false, reason: '캐쉬 차감에 실패했습니다.' };
      }
    }

    this.state.inventory[itemId] = owned + 1;
    this.save();
    this.notify('buy');
    return { ok: true, item, owned: this.state.inventory[itemId] };
  }

  expandRoom() {
    const next = this.getNextRoomLevel();
    if (!next) return { ok: false, reason: '이미 최대 크기의 방입니다.' };

    if (this.getCash() < next.price) {
      return { ok: false, reason: '캐쉬가 부족합니다.' };
    }
    const spent = this.cashAdapter.spendCash(next.price);
    if (!spent) {
      return { ok: false, reason: '캐쉬 차감에 실패했습니다.' };
    }

    // 원점(0,0)은 북벽·서벽 모서리 고정이므로 기존 placed 좌표 수정 불필요
    this.state.roomLevel = next.level;
    this.save();
    this.notify('expand');
    return { ok: true, roomConfig: next };
  }

  // ======================== 배치 · 충돌 판정 ========================

  /**
   * 배치 가능 여부 및 사유 검증
   * @param {Object} params
   * @param {string} params.itemId
   * @param {'floor'|'wall_north'|'wall_west'} params.surface
   * @param {number} params.gx - 정수 격자 X
   * @param {number} params.gz - 정수 격자 Z
   * @param {number} [params.gy=0] - 벽걸이 높이(m)
   * @param {number} [params.rot=0] - 0|1|2|3
   * @param {string|null} [params.ignoreUid=null] - 이동/회전 중인 본인 UID 제외
   */
  canPlace({ itemId, surface, gx, gz, gy = 0, rot = 0, ignoreUid = null }) {
    const item = getItemById(itemId);
    if (!item) return { ok: false, reason: '잘못된 아이템입니다.' };

    const gridSize = this.getGridSize();

    // 1) 바닥 / 러그 레이어
    if (item.layer === 'floor' || item.layer === 'rug') {
      if (surface !== 'floor') return { ok: false, reason: '바닥에만 놓을 수 있습니다.' };

      const normalizedRot = ((rot % 4) + 4) % 4;
      const { w, d } = getFootprint(itemId, normalizedRot);

      if (gx < 0 || gz < 0 || gx + w > gridSize || gz + d > gridSize) {
        return { ok: false, reason: '방 영역을 벗어났습니다.' };
      }

      for (const other of this.state.placed) {
        if (other.uid === ignoreUid) continue;
        const otherItem = getItemById(other.itemId);
        if (!otherItem || otherItem.layer !== item.layer) continue; // floor↔rug 공존 허용

        const { w: ow, d: od } = getFootprint(other.itemId, other.rot || 0);
        const overlapX = gx < other.gx + ow && gx + w > other.gx;
        const overlapZ = gz < other.gz + od && gz + d > other.gz;
        if (overlapX && overlapZ) {
          return { ok: false, reason: '다른 가구와 겹칩니다.' };
        }
      }
      return { ok: true };
    }

    // 2) 벽걸이 레이어
    if (item.layer === 'wall') {
      if (surface !== 'wall_north' && surface !== 'wall_west') {
        return { ok: false, reason: '벽면에만 걸 수 있습니다.' };
      }

      const span = item.gridW || 1;
      const pos = surface === 'wall_north' ? gx : gz;
      if (pos < 0 || pos + span > gridSize) {
        return { ok: false, reason: '벽 영역을 벗어났습니다.' };
      }

      const targetY = typeof gy === 'number' && gy > 0 ? gy : item.defaultY || 1.55;
      const halfH = (item.heightM || 0.5) * 0.5;
      if (targetY - halfH < 0.3 || targetY + halfH > MYHOME_CONFIG.WALL_HEIGHT_M - 0.1) {
        return { ok: false, reason: '벽 높이를 벗어났습니다.' };
      }

      for (const other of this.state.placed) {
        if (other.uid === ignoreUid) continue;
        if (other.surface !== surface) continue;
        const otherItem = getItemById(other.itemId);
        if (!otherItem || otherItem.layer !== 'wall') continue;

        const oSpan = otherItem.gridW || 1;
        const oPos = surface === 'wall_north' ? other.gx : other.gz;
        const overlapH = pos < oPos + oSpan && pos + span > oPos;

        const oY = other.gy || otherItem.defaultY || 1.55;
        const minGapY = ((item.heightM || 0.5) + (otherItem.heightM || 0.5)) * 0.45;
        const overlapV = Math.abs(targetY - oY) < minGapY;

        if (overlapH && overlapV) {
          return { ok: false, reason: '다른 벽장식과 겹칩니다.' };
        }
      }
      return { ok: true };
    }

    return { ok: false, reason: '직접 배치할 수 없는 아이템입니다.' };
  }

  placeNewItem({ itemId, surface, gx, gz, gy, rot = 0, skinId = null }) {
    const item = getItemById(itemId);
    if (!item) return { ok: false, reason: '존재하지 않는 아이템입니다.' };

    if (this.getRemainingCount(itemId) <= 0) {
      return { ok: false, reason: '배치할 수 있는 남은 수량이 없습니다.' };
    }

    const finalY = item.layer === 'wall' ? gy || item.defaultY || 1.55 : 0;
    const finalRot = item.layer === 'wall' ? 0 : ((rot % 4) + 4) % 4;
    const finalGx = item.layer === 'wall' && surface === 'wall_west' ? 0 : Math.round(gx);
    const finalGz = item.layer === 'wall' && surface === 'wall_north' ? 0 : Math.round(gz);

    const check = this.canPlace({
      itemId,
      surface,
      gx: finalGx,
      gz: finalGz,
      gy: finalY,
      rot: finalRot,
    });
    if (!check.ok) return check;

    const entry = {
      uid: generateUid(),
      itemId,
      surface,
      gx: finalGx,
      gz: finalGz,
      gy: finalY,
      rot: finalRot,
    };

    if (item.isBed) {
      entry.skinId =
        skinId && this.getOwnedCount(skinId) > 0 ? skinId : MYHOME_CONFIG.DEFAULT_BEDDING_ID;
    }

    this.state.placed.push(entry);
    this.save();
    this.notify('place');
    return { ok: true, placed: entry };
  }

  movePlacedItem(uid, { surface, gx, gz, gy, rot }) {
    const target = this.getPlacedByUid(uid);
    if (!target) return { ok: false, reason: '배치된 가구를 찾을 수 없습니다.' };

    const item = getItemById(target.itemId);
    const nextSurface = surface || target.surface;
    const nextRot =
      item.layer === 'wall'
        ? 0
        : typeof rot === 'number'
        ? ((rot % 4) + 4) % 4
        : target.rot || 0;
    const nextY = item.layer === 'wall' ? (typeof gy === 'number' ? gy : target.gy) : 0;
    const nextGx =
      item.layer === 'wall' && nextSurface === 'wall_west' ? 0 : Math.round(gx ?? target.gx);
    const nextGz =
      item.layer === 'wall' && nextSurface === 'wall_north' ? 0 : Math.round(gz ?? target.gz);

    const check = this.canPlace({
      itemId: target.itemId,
      surface: nextSurface,
      gx: nextGx,
      gz: nextGz,
      gy: nextY,
      rot: nextRot,
      ignoreUid: uid,
    });
    if (!check.ok) return check;

    target.surface = nextSurface;
    target.gx = nextGx;
    target.gz = nextGz;
    target.gy = nextY;
    target.rot = nextRot;

    this.save();
    this.notify('move');
    return { ok: true, placed: target };
  }

  /**
   * 90° 시계 방향 회전 (벽 경계 근처일 경우 1~2칸 안쪽으로 자동 보정 시도)
   */
  rotatePlacedItem(uid) {
    const target = this.getPlacedByUid(uid);
    if (!target) return { ok: false, reason: '가구를 찾을 수 없습니다.' };

    const item = getItemById(target.itemId);
    if (!item || item.layer === 'wall') {
      return { ok: false, reason: '벽장식은 회전할 수 없습니다.' };
    }

    const nextRot = ((target.rot || 0) + 1) % 4;
    const { w, d } = getFootprint(target.itemId, nextRot);
    const gridSize = this.getGridSize();

    // 기본 위치 → 벽 경계 클램프 위치 → 주변 1칸 보정 순으로 탐색
    const clampedGx = Math.min(Math.max(0, target.gx), Math.max(0, gridSize - w));
    const clampedGz = Math.min(Math.max(0, target.gz), Math.max(0, gridSize - d));

    const candidates = [
      { gx: target.gx, gz: target.gz },
      { gx: clampedGx, gz: clampedGz },
      { gx: clampedGx - 1, gz: clampedGz },
      { gx: clampedGx, gz: clampedGz - 1 },
      { gx: clampedGx + 1, gz: clampedGz },
      { gx: clampedGx, gz: clampedGz + 1 },
    ];

    for (const pos of candidates) {
      const check = this.canPlace({
        itemId: target.itemId,
        surface: 'floor',
        gx: pos.gx,
        gz: pos.gz,
        rot: nextRot,
        ignoreUid: uid,
      });
      if (check.ok) {
        target.gx = pos.gx;
        target.gz = pos.gz;
        target.rot = nextRot;
        this.save();
        this.notify('rotate');
        return { ok: true, placed: target };
      }
    }

    return { ok: false, reason: '공간이 좁아 회전할 수 없습니다.' };
  }

  /**
   * 벽걸이 가구 높이 순환 (낮음 → 중간 → 높음)
   */
  cycleWallHeight(uid) {
    const target = this.getPlacedByUid(uid);
    if (!target) return { ok: false, reason: '벽장식을 찾을 수 없습니다.' };

    const item = getItemById(target.itemId);
    if (!item || item.layer !== 'wall') {
      return { ok: false, reason: '벽장식만 높이를 바꿀 수 있습니다.' };
    }

    const presets = MYHOME_CONFIG.WALL_Y_PRESETS;
    const curIdx = presets.findIndex((y) => Math.abs(y - (target.gy || 1.55)) < 0.05);

    for (let step = 1; step <= presets.length; step++) {
      const nextY = presets[(curIdx + step) % presets.length];
      const check = this.canPlace({
        itemId: target.itemId,
        surface: target.surface,
        gx: target.gx,
        gz: target.gz,
        gy: nextY,
        ignoreUid: uid,
      });
      if (check.ok) {
        target.gy = nextY;
        this.save();
        this.notify('height');
        return { ok: true, placed: target };
      }
    }

    return { ok: false, reason: '다른 벽장식과 겹쳐 높이를 바꿀 수 없습니다.' };
  }

  /**
   * 배치된 가구 회수 → 인벤토리로 보관
   */
  storePlacedItem(uid) {
    const idx = this.state.placed.findIndex((p) => p.uid === uid);
    if (idx === -1) return { ok: false, reason: '보관할 가구를 찾을 수 없습니다.' };

    const [removed] = this.state.placed.splice(idx, 1);
    this.save();
    this.notify('store');
    return { ok: true, removed };
  }

  // ======================== 이불 스킨 · 벽지/바닥재 ========================

  setBedSkin(uid, skinId) {
    const target = this.getPlacedByUid(uid);
    if (!target) return { ok: false, reason: '침대를 찾을 수 없습니다.' };

    const bedItem = getItemById(target.itemId);
    const skinItem = getItemById(skinId);
    if (!bedItem?.isBed || !skinItem || skinItem.layer !== 'bedding') {
      return { ok: false, reason: '적용할 수 없는 이불입니다.' };
    }
    if (this.getOwnedCount(skinId) <= 0) {
      return { ok: false, reason: '보유하지 않은 이불입니다.' };
    }

    target.skinId = skinId;
    this.save();
    this.notify('bedding');
    return { ok: true, placed: target };
  }

  applyTheme(itemId) {
    const item = getItemById(itemId);
    if (!item || (item.layer !== 'wallpaper' && item.layer !== 'flooring')) {
      return { ok: false, reason: '벽지 또는 바닥재가 아닙니다.' };
    }
    if (this.getOwnedCount(itemId) <= 0) {
      return { ok: false, reason: '먼저 상점에서 구매해 주세요.' };
    }

    if (item.layer === 'wallpaper') {
      this.state.wallpaperId = itemId;
    } else {
      this.state.floorId = itemId;
    }

    this.save();
    this.notify('theme');
    return { ok: true, item };
  }
}

export const myhomeStore = new MyHomeStore();
