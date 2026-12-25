/* =========================================================
   js/pet-care/pet-config.js · 파트너 포켓몬 돌봄 밸런스 & 허브 응가 좌표
   - state.js 직전 로드 (Classic Script IIFE)
   - WorldApp.petConfig = { PET_CARE_BALANCE, HUB_POOP_SPOTS }
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});

  const PET_CARE_BALANCE = {
    EGG_GOAL_POINTS: 60,
    EGG_MIN_DAYS: 2,
    EGG_DAILY_WARM_CAP: 36,
    EVO_GOAL_STAGE_0: 160,
    EVO_MIN_DAYS_STAGE_0: 3,
    EVO_GOAL_STAGE_1: 320,
    EVO_MIN_DAYS_STAGE_1: 5,
    BOND_LEVEL_GOAL: 250,
    BERRY_HUNGER: 15,
    BERRY_AFFECTION: 6,
    GOLD_BERRY_HUNGER: 30,
    GOLD_BERRY_AFFECTION: 15,
    DAILY_FEED_AFFECTION_CAP: 45,
    PET_AFFECTION: 2,
    DAILY_PET_LIMIT: 10,
    POOP_AFFECTION: 5,
    FEED_POOP_AFFECTION: 1,
    POOP_CASH_REWARD: 5,
    DAILY_POOP_COUNT: 2,
    MAX_HUB_POOPS: 8,
    POOP_HUNGER_DROP: 20,
    HUNGER_DECAY_PER_HOUR: 3.5,
    HUNGER_MIN: 20,
    HUNGER_MAX: 100,
    DAILY_BATH_LIMIT: 2,
    BATH_AFFECTION: 5,
    CLEAN_DECAY_PER_HOUR: 2.5,
    CLEAN_MIN: 20,
    CLEAN_MAX: 100,
    CLEAN_DIRTY_THRESHOLD: 45,
    CAKE_PRICE: 40,
    CAKE_HUNGER: 40,
    CAKE_AFFECTION: 20,
    DAILY_FETCH_LIMIT: 3,
    FETCH_AFFECTION: 2,
    STARTER_BERRIES: 3,
    QUESTIONS_PER_BERRY: 5,
    EVO_FINAL_CASH_BONUS: 30,
    MAX_ROAMING_PETS: 3,
    TREASURE_DAILY_LIMIT: 2,
    TREASURE_MIN_AFFECTION_RATIO: 0.7,
    TREASURE_CASH_REWARD: 10,
    TREASURE_AFFECTION: 3,
    CURATED_EGG_POOL: [656, 4, 447, 813, 132, 1, 7, 92, 133, 446],
    CURATED_EGG_CHAINS: {
      656: { baseId: 656, chainIds: [656, 657, 658], finalId: 658, isStandalone: false, eggTheme: 'water' },
      4: { baseId: 4, chainIds: [4, 5, 6], finalId: 6, isStandalone: false, eggTheme: 'fire' },
      447: { baseId: 447, chainIds: [447, 448], finalId: 448, isStandalone: false, eggTheme: 'fighting' },
      813: { baseId: 813, chainIds: [813, 814, 815], finalId: 815, isStandalone: false, eggTheme: 'fire' },
      132: { baseId: 132, chainIds: [132], finalId: 132, isStandalone: true, eggTheme: 'normal' },
      1: { baseId: 1, chainIds: [1, 2, 3], finalId: 3, isStandalone: false, eggTheme: 'grass' },
      7: { baseId: 7, chainIds: [7, 8, 9], finalId: 9, isStandalone: false, eggTheme: 'water' },
      92: { baseId: 92, chainIds: [92, 93, 94], finalId: 94, isStandalone: false, eggTheme: 'ghost' },
      133: { baseId: 133, chainIds: [133, 134], finalId: 134, isStandalone: false, eggTheme: 'normal' },
      446: { baseId: 446, chainIds: [446, 143], finalId: 143, isStandalone: false, eggTheme: 'normal' }
    }
  };

  const PET_ACCESSORY_CATALOG = [
    { id: 'ribbon', name: '빨간 리본', icon: '🎀', price: 80, unlockHint: '80💰 구매', freeOn: null },
    { id: 'sunglasses', name: '쿨 선글라스', icon: '🕶️', price: 120, unlockHint: '120💰 구매', freeOn: null },
    { id: 'explorer', name: '탐험가 모자', icon: '🤠', price: 160, unlockHint: '160💰 구매', freeOn: null },
    { id: 'starband', name: '별 머리띠', icon: '⭐', price: 150, unlockHint: '첫 진화 무료 / 150💰', freeOn: 'first_evo' },
    { id: 'crown', name: '황금 왕관', icon: '👑', price: 0, unlockHint: '최종 진화·단짝 Lv.2 무료', freeOn: 'final_or_bond2' }
  ];

  const HUB_POOP_SPOTS = [
    { x: -3.2, z: 5.4 },
    { x: -9.4, z: 4.6 },
    { x: -3.4, z: -6.8 },
    { x: -9.4, z: -4.2 },
    { x: 2.8, z: -7.8 },
    { x: 6.2, z: -3.2 },
    { x: 8.8, z: 4.6 },
    { x: 2.8, z: 7.4 }
  ];

  WorldApp.petConfig = {
    PET_CARE_BALANCE: PET_CARE_BALANCE,
    PET_ACCESSORY_CATALOG: PET_ACCESSORY_CATALOG,
    HUB_POOP_SPOTS: HUB_POOP_SPOTS
  };
})(window);
