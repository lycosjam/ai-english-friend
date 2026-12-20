/* =========================================================
 * js/world/arena/arena-config.js · 포켓몬 놀이터 통합 경기장 수치 상수 단일 관리
 * - 요금, 기록 보관 수, 눈썰매/레이싱 트랙·물리·AI·점수 상수
 * ========================================================= */

export const ARENA_ENTRY_FEE = 30;
export const MAX_RECORD_HISTORY = 5;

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
  slopeLength: 160,
  slopeDropY: 22,
  laneX: [-2.6, 0, 2.6],
  laneLerpSec: 0.18,
  baseSpeed: 15.5,
  rampBoostSpeed: 23.0,
  rampBoostDuration: 1.35,
  rampJumpHeight: 2.9,
  rampJumpDuration: 0.85,
  manualJumpHeight: 1.85,
  manualJumpDuration: 0.62,
  manualJumpCooldown: 1.0,
  starScore: 10,
  rampBonusScore: 25,
  rankBonusScores: [50, 30, 15, 5],
  obstacleSlowFactor: 0.45,
  obstacleStunSec: 0.8,
  obstacleGraceSec: 1.0,
  aiRubberBandRange: 8.0,
  aiSlowFactor: 0.86,
  aiFastFactor: 1.14,
  aiLaneLookAhead: 12.0,
  tubeColors: [0xEF4444, 0x3B82F6, 0xFACC15, 0x10B981]
};

export const RACE_CONFIG = {
  totalLaps: 2,
  straightLen: 22,
  curveRadius: 11,
  trackWidth: 7.5,
  baseSpeed: 11.5,
  boostSpeed: 15.5,
  boostDuration: 1.2,
  boostCooldown: 4.0,
  steerLateralSpeed: 6.2,
  smartSteerThreshold: 2.6,
  smartSteerRestore: 5.5,
  maxLateralOffset: 3.15,
  aiLaneOffsets: [-1.8, 0, 1.8],
  aiRubberBandDist: 10.0,
  aiSlowFactor: 0.86,
  aiFastFactor: 1.12,
  boostPadCount: 3,
  kartColors: [0xEF4444, 0x3B82F6, 0xFACC15, 0x10B981]
};
