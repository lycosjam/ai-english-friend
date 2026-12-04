// =====================================================================
// STORAGE BRIDGE (word.html READ-ONLY + Game State WRITE)
// =====================================================================

export const WORD_CFG_KEY = 'word_day_app_cfg_v6';
export const WORD_REC_KEY = 'word_day_app_rec_v6';
export const GAME_STORE_KEY = 'poke_word_game_v1';
export const RESUME_KEY = 'poke_word_resume_v1';

export let wordCfg = {
  childKey: 'first',
  firstName: '첫째 민준',
  secondName: '둘째 서아',
  dayCode: 'DAY 001',
  rate: 0.8,
  csvUrl: '',
  stickerBase: 'stickers/'
};

// READ-ONLY! Never modified by poket_eng
export let wordRecs = { first: {}, second: {} };

export function defaultProfile(isSecond) {
  return {
    starterChosen: false,
    cards: {}, // { [pokeId]: count }
    points: 0,
    partnerId: 25,
    goldenGauge: 0,
    clearedDays: {},
    settings: {
      koHelper: !!isSecond,
      stage3BossOnly: false,
      soundOn: true,
      qaSkip: true
    }
  };
}

export const gameState = {
  activeChild: 'first',
  profiles: {
    first: defaultProfile(false),
    second: defaultProfile(true)
  }
};

export function getProfile() {
  const ck = gameState.activeChild === 'second' ? 'second' : 'first';
  if (!gameState.profiles[ck]) gameState.profiles[ck] = defaultProfile(ck === 'second');
  return gameState.profiles[ck];
}

export function getChildName() {
  return gameState.activeChild === 'second'
    ? (wordCfg.secondName || '둘째 서아')
    : (wordCfg.firstName || '첫째 민준');
}

export function loadAllStorage() {
  try {
    const wc = JSON.parse(localStorage.getItem(WORD_CFG_KEY) || 'null');
    if (wc && typeof wc === 'object') wordCfg = { ...wordCfg, ...wc };
  } catch (e) {}
  try {
    const wr = JSON.parse(localStorage.getItem(WORD_REC_KEY) || 'null');
    if (wr && typeof wr === 'object') wordRecs = { first: wr.first || {}, second: wr.second || {} };
  } catch (e) {}
  try {
    const gs = JSON.parse(localStorage.getItem(GAME_STORE_KEY) || 'null');
    if (gs && typeof gs === 'object') {
      gameState.activeChild = gs.activeChild || wordCfg.childKey || 'first';
      if (gs.profiles) {
        gameState.profiles.first = { ...defaultProfile(false), ...gs.profiles.first, settings: { ...defaultProfile(false).settings, ...(gs.profiles.first?.settings || {}) } };
        gameState.profiles.second = { ...defaultProfile(true), ...gs.profiles.second, settings: { ...defaultProfile(true).settings, ...(gs.profiles.second?.settings || {}) } };
      }
    } else {
      gameState.activeChild = wordCfg.childKey || 'first';
    }
  } catch (e) {}
}

export function saveGameState() {
  try { localStorage.setItem(GAME_STORE_KEY, JSON.stringify(gameState)); } catch (e) {}
}

export function saveResumeSnapshot(snapshot) {
  try { localStorage.setItem(RESUME_KEY, JSON.stringify(snapshot)); } catch (e) {}
}

export function loadResumeBattle() {
  try { return JSON.parse(localStorage.getItem(RESUME_KEY) || 'null'); } catch (e) { return null; }
}

export function clearResumeBattle() {
  try { localStorage.removeItem(RESUME_KEY); } catch (e) {}
}
