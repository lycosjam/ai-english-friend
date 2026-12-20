/* =========================================================
 * js/world/arena/arena-config.js · 포켓몬 놀이터 통합 경기장 수치 상수 단일 관리
 * - 520~560m 1바퀴 대장정(롱 코스) 기준 요금, 기록, 눈썰매/레이싱 트랙·섹터·물리·AI 상수
 * ========================================================= */

export const ARENA_ENTRY_FEE = 30;
export const MAX_RECORD_HISTORY = 5;
export const ARENA_RECORD_VERSION = 2;

export const FALLBACK_NPC_PET_IDS = [25, 4, 656];
export const EXTRA_FALLBACK_PET_IDS = [447, 813, 132];

export const COUNTDOWN_STEPS = [
  { text: '3', duration: 0.78 },
  { text: '2', duration: 0.78 },
  { text: '1', duration: 0.78 },
  { text: 'GO!', duration: 0.55 }
];

export const PODIUM_DURATION_SEC = 2.6;

export const SLED_CONFIG = {
  slopeLength: 540,
  slopeHalfWidth: 6.8,
  laneX: [-2.8, 0, 2.8],
  steerLateralSpeed: 8.6,
  smartSteerThreshold: 4.35,
  smartSteerRestore: 6.2,
  maxLateralOffset: 5.15,
  baseSpeed: 12.2,
  sprintExtraSpeed: 1.4,
  iceBoostSpeed: 16.8,
  iceBoostDuration: 1.5,
  rampBoostSpeed: 17.8,
  rampBoostDuration: 1.35,
  rampJumpHeight: 3.1,
  rampJumpDuration: 0.92,
  manualJumpHeight: 2.0,
  manualJumpDuration: 0.64,
  manualJumpCooldown: 0.95,
  starScore: 10,
  flagGateScore: 15,
  rampBonusScore: 25,
  smashBonusScore: 10,
  rankBonusScores: [50, 30, 15, 5],
  obstacleSlowFactor: 0.45,
  obstacleStunSec: 0.85,
  spinOutSec: 0.92,
  spinSlowFactor: 0.42,
  hitGraceSec: 1.8,
  obstacleGraceSec: 1.0,
  aiRubberBandRange: 11.0,
  aiSlowFactor: 0.86,
  aiFastFactor: 1.14,
  aiLaneLookAhead: 15.0,
  sectors: [
    { start: 0, end: 110, name: '출발 S자 소나무 슬라롬', short: 'S자 숲', tint: 0xF8FAFC },
    { start: 110, end: 220, name: '대협곡 S자 & 갈림길', short: '대협곡', tint: 0xE2E8F0 },
    { start: 220, end: 330, name: '구불구불 얼음 동굴', short: '얼음 동굴', tint: 0xBAE6FD },
    { start: 330, end: 440, name: '무지개 점프 파크', short: '점프 파크', tint: 0xF0F9FF },
    { start: 440, end: 540, name: '라스트 급경사 스프린트', short: '스프린트', tint: 0xEFF6FF }
  ],
  tubeColors: [0xEF4444, 0x3B82F6, 0xFACC15, 0x10B981]
};

export const RACE_CONFIG = {
  totalLaps: 1,
  targetLength: 540,
  trackWidth: 9.0,
  baseSpeed: 11.8,
  boostSpeed: 16.0,
  boostDuration: 1.3,
  boostCooldown: 3.8,
  steerLateralSpeed: 7.0,
  smartSteerThreshold: 3.0,
  smartSteerRestore: 5.8,
  maxLateralOffset: 3.85,
  spinOutSec: 0.92,
  spinSlowFactor: 0.42,
  oilSlowSec: 0.72,
  oilSlowFactor: 0.58,
  hitGraceSec: 1.8,
  shortcutMinT: 0.68,
  shortcutMaxT: 0.80,
  shortcutMaxInnerOffset: -6.3,
  shortcutSpeedFactor: 1.18,
  aiLaneOffsets: [-2.1, 0, 2.1],
  aiRubberBandDist: 12.0,
  aiSlowFactor: 0.86,
  aiFastFactor: 1.12,
  totalSectors: 5,
  sectors: [
    { name: '스타디움 직선 & 고속 커브', short: '스타디움' },
    { name: '연속 3단 S자 시케인', short: 'S자 시케인' },
    { name: '오르막 & 무지개 고가 다리', short: '무지개 다리' },
    { name: '180° 급헤어핀 & 지름길', short: '급헤어핀' },
    { name: '내리막 역S자 & 피니시', short: '역S자 피니시' }
  ],
  kartColors: [0xEF4444, 0x3B82F6, 0xFACC15, 0x10B981]
};

export const ARENA_ITEM_CONFIG = {
  turboDuration: 2.0,
  turboSpeedSled: 18.2,
  turboSpeedRace: 17.4,
  starDuration: 4.0,
  starSpeedMult: 1.24,
  pokeballSpeedHero: 30.0,
  pokeballSpeedAi: 23.5,
  pokeballLifeSec: 3.4,
  pokeballLockRange: 55,
  aiFireMinCd: 9.0,
  aiFireMaxCd: 13.5,
  aiGlobalHeroAttackCd: 6.5,
  heroPokeballGraceSec: 2.2,
  itemBoxRespawnSec: 5.0,
  maxDroppedBananas: 16
};
