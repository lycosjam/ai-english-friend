/* =========================================================
 * js/town/police-data.js · 3D 직업 마을 경찰서 수색 사건 데이터 & 숨는 위치 계산
 * - 기존 monster-catalog.js 몬스터 풀 재활용 · 구역 50% 우리 마을 / 50% 메인 섬
 * - TTS·경험치·직급·레벨업 없음 (미취학 아동 단순화 원칙)
 * ========================================================= */
import { MONSTER_CATALOG, MONSTER_PARTS } from '../world/monster-catalog.js?v=20261230a';
import {
  TOWN_GRID_HALF,
  getTownItem,
  getRotatedFootprint,
  gridToWorldCenter
} from './town-data.js?v=20261231c';

export const POLICE_REWARD_CASH = 10;

export const ZONE_LABELS = {
  town: '우리 마을',
  hub: '메인 섬'
};

export const POLICE_CRIME_LINES = [
  '도넛을 훔쳐 도망갔어요!',
  '아이스크림을 몰래 가져갔어요!',
  '딸기 케이크를 들고 튀었어요!',
  '장난감 자동차를 숨겼어요!',
  '쿠키 상자를 몰래 훔쳤어요!',
  '황금 풍선을 들고 달아났어요!'
];

// 메인 섬(허브 섬) 주요 랜드마크 근처 6개 안전 숨는 좌표 (콜라이더·포털 패드 충돌 회피 검증)
export const HUB_HIDING_SPOTS = [
  { id: 'hub_shop_side', label: '꾸미기 가게 옆', x: -3.2, z: 4.4 },
  { id: 'hub_mtn_west', label: '산 던전 서쪽', x: -3.4, z: -7.8 },
  { id: 'hub_board_east', label: '게시판 옆', x: 5.2, z: -2.2 },
  { id: 'hub_desert_south', label: '사막 포털 남쪽', x: 5.8, z: 4.2 },
  { id: 'hub_south_flower', label: '남쪽 꽃밭', x: 2.8, z: 8.0 },
  { id: 'hub_town_south', label: '마을 포털 남쪽', x: -9.4, z: 4.0 }
];

// 마을 부지 외곽/빈 공간 기본 후보 좌표
const TOWN_OPEN_SPOTS = [
  { x: -7.6, z: -7.6 },
  { x: 7.6, z: -7.6 },
  { x: -7.8, z: -1.2 },
  { x: 7.8, z: -1.2 },
  { x: -7.4, z: 5.8 },
  { x: 7.4, z: 5.8 },
  { x: 0.0, z: -7.8 },
  { x: -4.2, z: 2.4 },
  { x: 4.2, z: 2.4 },
  { x: -3.8, z: -4.2 },
  { x: 3.8, z: -4.2 }
];

function getValidMonsters() {
  return MONSTER_CATALOG.filter((m) => m && m.id && MONSTER_PARTS[m.id]);
}

export function getMonsterMeta(monsterId) {
  return MONSTER_CATALOG.find((m) => m.id === monsterId) || MONSTER_CATALOG[0];
}

export function pickRandomSuspect(excludeId = null) {
  const pool = getValidMonsters();
  const filtered = excludeId && pool.length > 1 ? pool.filter((m) => m.id !== excludeId) : pool;
  const pick = filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
  return {
    monsterId: pick.id,
    monsterName: pick.name,
    color: pick.color || '#3B82F6',
    accent: pick.accent || '#FACC15'
  };
}

export function pickHubHidingSpot(avoidIndex = -1) {
  const indices = HUB_HIDING_SPOTS.map((_, idx) => idx).filter((idx) => idx !== avoidIndex);
  const chosenIdx = indices[Math.floor(Math.random() * indices.length)] ?? 0;
  const sp = HUB_HIDING_SPOTS[chosenIdx];
  return { spotIndex: chosenIdx, spotX: sp.x, spotZ: sp.z, label: sp.label };
}

function buildTownColliders(placedEntries) {
  const list = [];
  const arr = Array.isArray(placedEntries) ? placedEntries : [];
  for (const p of arr) {
    const def = getTownItem(p.itemId);
    if (!def || def.walkable || !(def.colliderHeight > 0)) continue;
    const fp = getRotatedFootprint(def, p.rot || 0);
    const { wx, wz } = gridToWorldCenter(p.gx, p.gz, fp.w, fp.d);
    list.push({
      wx,
      wz,
      halfW: fp.w * 0.5,
      halfD: fp.d * 0.5
    });
  }
  return list;
}

function isTownPointClear(x, z, colliders) {
  const lim = TOWN_GRID_HALF - 1.1;
  if (x < -lim || x > lim || z < -lim || z > lim) return false;
  // 남쪽 귀환 포털 앞 구역 회피
  if (Math.abs(x) < 2.6 && z > 6.6) return false;
  const pad = 0.85;
  for (const c of colliders) {
    if (Math.abs(x - c.wx) < c.halfW + pad && Math.abs(z - c.wz) < c.halfD + pad) {
      return false;
    }
  }
  return true;
}

export function pickTownHidingSpot(placedEntries = [], avoidPos = null) {
  const colliders = buildTownColliders(placedEntries);
  const candidates = [];

  // 1) 배치된 구조물 주변(뒤/옆) 후보 우선 생성
  for (const c of colliders) {
    const offsets = [
      [c.halfW + 1.25, 0],
      [-(c.halfW + 1.25), 0],
      [0, -(c.halfD + 1.25)],
      [c.halfW + 1.1, -(c.halfD + 0.9)],
      [-(c.halfW + 1.1), -(c.halfD + 0.9)]
    ];
    for (const [ox, oz] of offsets) {
      const tx = Number((c.wx + ox).toFixed(2));
      const tz = Number((c.wz + oz).toFixed(2));
      if (isTownPointClear(tx, tz, colliders)) {
        candidates.push({ x: tx, z: tz });
      }
    }
  }

  // 2) 외곽/빈 공간 후보 추가
  for (const sp of TOWN_OPEN_SPOTS) {
    if (isTownPointClear(sp.x, sp.z, colliders)) {
      candidates.push({ x: sp.x, z: sp.z });
    }
  }

  const far = avoidPos
    ? candidates.filter((p) => Math.hypot(p.x - avoidPos.x, p.z - avoidPos.z) >= 4.0)
    : candidates;
  const pool = far.length > 0 ? far : (candidates.length > 0 ? candidates : [{ x: -7.5, z: -7.5 }]);
  const pick = pool[Math.floor(Math.random() * pool.length)];
  return { spotIndex: -1, spotX: pick.x, spotZ: pick.z };
}

export function createNewPoliceCase(excludeMonsterId = null, placedEntries = []) {
  const suspect = pickRandomSuspect(excludeMonsterId);
  const crimeText = POLICE_CRIME_LINES[Math.floor(Math.random() * POLICE_CRIME_LINES.length)];
  const zone = Math.random() < 0.5 ? 'town' : 'hub';
  const spot = zone === 'hub'
    ? pickHubHidingSpot(-1)
    : pickTownHidingSpot(placedEntries, null);

  return {
    caseId: 'pc_' + Date.now().toString(36) + '_' + Math.floor(Math.random() * 1e4).toString(36),
    monsterId: suspect.monsterId,
    monsterName: suspect.monsterName,
    crimeText,
    zone,
    spotIndex: spot.spotIndex,
    spotX: spot.spotX,
    spotZ: spot.spotZ,
    createdAt: Date.now()
  };
}

export function relocateCaseSpot(activeCase, placedEntries = []) {
  if (!activeCase) return null;
  const nextSpot = activeCase.zone === 'hub'
    ? pickHubHidingSpot(activeCase.spotIndex)
    : pickTownHidingSpot(placedEntries, { x: activeCase.spotX, z: activeCase.spotZ });

  return Object.assign({}, activeCase, {
    spotIndex: nextSpot.spotIndex,
    spotX: nextSpot.spotX,
    spotZ: nextSpot.spotZ
  });
}
