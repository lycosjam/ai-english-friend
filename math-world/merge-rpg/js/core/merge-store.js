/**
 * merge-rpg/js/core/merge-store.js
 * 프로필별 단일 JSON 세이브 · 일일 상한 카운터 · 머지 전용 이용시간 타이머
 */
import { RULES } from '../data/merge-config.js?v=20261209s';
import { HERO_MAP } from '../data/merge-heroes.js?v=20261209s';
import { mergeBridge } from './merge-bridge.js?v=20261209s';

const STORAGE_PREFIX_INTEGRATED = 'math_world_merge_v1_';
const STORAGE_PREFIX_STANDALONE = 'merge_rpg_standalone_v2_';
const ACTIVE_PROFILE_KEY = 'merge_rpg_active_profile_v2';
const THEME_KEY = 'merge_rpg_theme_v1';

let activeProfileId = 'p1';
let state = null;
let listeners = [];

export function uid(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function getTodayDateKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getStorageKey(pid) {
  const prefix = mergeBridge.isIntegrated() ? STORAGE_PREFIX_INTEGRATED : STORAGE_PREFIX_STANDALONE;
  return prefix + String(pid || 'p1');
}

function createEmptyDaily(simDay, dateKey) {
  return {
    simDay,
    dateKey,
    ticketsClaimed: { mountain: false, desert: false, english: false },
    potionsClaimed: { mountain: 0, desert: 0 },
    dungeonClears: { mountain: 0, desert: 0, english: 0 },
    englishWordsToday: 0,
    cashEarnedToday: 0
  };
}

function createStarterHeroInstance(heroMeta, weaponUid = null) {
  return {
    uid: uid('hero'),
    heroId: heroMeta.id,
    grade: heroMeta.grade,
    level: 1,
    exp: 0,
    locked: heroMeta.grade === 'mythic',
    equips: { weapon: weaponUid, armor: null, helm: null },
    createdAt: Date.now()
  };
}

function createInitialState(profileId) {
  const weaponUid = uid('eq');
  const today = getTodayDateKey();
  // 3클래스(근거리·특수형·원거리) 일반 Lv.1 기본 영웅 각 1기 생성 및 진형 배치
  const starterMelee = createStarterHeroInstance(HERO_MAP.apollo_kid, weaponUid);
  const starterSpecial = createStarterHeroInstance(HERO_MAP.midas);
  const starterRanged = createStarterHeroInstance(HERO_MAP.icarus);

  return {
    version: 2,
    profileId,
    simDay: 1,
    cash: 0, // 단독 모드 전용 (통합 모드는 mergeBridge.getCash() 사용)
    tickets: 5,
    potions: 5,
    pityCommonStreak: 0,
    daily: createEmptyDaily(1, today),
    heroes: [starterMelee, starterSpecial, starterRanged],
    party: [starterMelee.uid, starterSpecial.uid, starterRanged.uid],
    equipments: [
      {
        uid: weaponUid,
        catalogKey: 'weapon_common',
        slot: 'weapon',
        grade: 'common',
        level: 1,
        totalSpent: 100,
        equippedBy: starterMelee.uid
      }
    ],
    consumables: { lightning_candy: 0, power_potion: 0 },
    selectedConsumable: null,
    codex: { apollo_kid: true, midas: true, icarus: true },
    tutorialDone: false,
    arena: 1,
    stage: { current: 1, highestCleared: 0, bossRewardedStages: {} },
    playTimer: {
      limitSec: RULES.DEFAULT_PLAY_LIMIT_MIN * 60,
      usedSec: 0,
      locked: false,
      pendingLockAfterBattle: false
    },
    stats: { totalSummons: 0, totalMerges: 0, totalBattlesWon: 0 },
    updatedAt: Date.now()
  };
}

function normalizeState(raw, pid) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.heroes)) {
    return createInitialState(pid);
  }
  const base = createInitialState(pid);
  const merged = Object.assign(base, raw);
  merged.profileId = pid;
  merged.arena = Math.max(1, Math.floor(Number(raw.arena) || 1));
  if (typeof raw.tutorialDone === 'boolean') {
    merged.tutorialDone = raw.tutorialDone;
  } else {
    const hasProgress = Boolean(
      (raw.stats && (raw.stats.totalBattlesWon > 0 || raw.stats.totalSummons > 0 || raw.stats.totalMerges > 0)) ||
      (raw.stage && raw.stage.highestCleared > 0)
    );
    merged.tutorialDone = hasProgress;
  }
  merged.daily = Object.assign(createEmptyDaily(merged.simDay || 1, getTodayDateKey()), raw.daily || {});
  merged.daily.ticketsClaimed = Object.assign({ mountain: false, desert: false, english: false }, merged.daily.ticketsClaimed || {});
  merged.daily.potionsClaimed = Object.assign({ mountain: 0, desert: 0 }, merged.daily.potionsClaimed || {});
  merged.daily.dungeonClears = Object.assign({ mountain: 0, desert: 0, english: 0 }, merged.daily.dungeonClears || {});
  merged.consumables = Object.assign({ lightning_candy: 0, power_potion: 0 }, raw.consumables || {});
  merged.stage = Object.assign({ current: 1, highestCleared: 0, bossRewardedStages: {} }, raw.stage || {});
  merged.playTimer = Object.assign(base.playTimer, raw.playTimer || {});
  merged.stats = Object.assign(base.stats, raw.stats || {});
  return merged;
}

export const mergeStore = {
  loadProfile(profileId) {
    activeProfileId = String(profileId || mergeBridge.getProfileId() || 'p1');
    if (!mergeBridge.isIntegrated()) {
      try { window.localStorage.setItem(ACTIVE_PROFILE_KEY, activeProfileId); } catch (_) {}
    }

    let parsed = null;
    try {
      const raw = window.localStorage.getItem(getStorageKey(activeProfileId));
      if (raw) parsed = JSON.parse(raw);
    } catch (_) {}

    state = normalizeState(parsed, activeProfileId);

    // 통합 모드에서는 실제 날짜 변경 시 일일 상한·타이머 자동 초기화
    if (mergeBridge.isIntegrated() && state.daily.dateKey !== getTodayDateKey()) {
      state.daily = createEmptyDaily(state.simDay, getTodayDateKey());
      state.playTimer.usedSec = 0;
      state.playTimer.locked = false;
      state.playTimer.pendingLockAfterBattle = false;
    }

    this.save();
    this.notify('load');
    return state;
  },

  getState() {
    const targetPid = mergeBridge.isIntegrated() ? mergeBridge.getProfileId() : activeProfileId;
    if (!state || state.profileId !== targetPid) {
      this.loadProfile(targetPid);
    }
    return state;
  },

  getCash() {
    const s = this.getState();
    return mergeBridge.getCash(s.cash);
  },

  addCash(amount) {
    const s = this.getState();
    const res = mergeBridge.addCash(amount, (gain) => {
      s.cash = Math.max(0, (s.cash || 0) + gain);
      return s.cash;
    });
    this.save();
    this.notify('cash');
    return res;
  },

  spendCash(amount) {
    const s = this.getState();
    const ok = mergeBridge.spendCash(amount, (cost) => {
      if ((s.cash || 0) < cost) return false;
      s.cash -= cost;
      return true;
    });
    if (ok) {
      this.save();
      this.notify('cash');
    }
    return ok;
  },

  save() {
    if (!state) return;
    state.updatedAt = Date.now();
    try {
      window.localStorage.setItem(getStorageKey(state.profileId), JSON.stringify(state));
    } catch (err) {
      console.warn('[MergeRPG] save failed:', err);
    }
  },

  resetCurrentProfile() {
    state = createInitialState(activeProfileId);
    this.save();
    this.notify('reset');
    return state;
  },

  resetDailyCounters(advanceSimDay = false) {
    const s = this.getState();
    if (advanceSimDay) s.simDay = (s.simDay || 1) + 1;
    s.daily = createEmptyDaily(s.simDay, getTodayDateKey());
    s.playTimer.usedSec = 0;
    s.playTimer.locked = false;
    s.playTimer.pendingLockAfterBattle = false;
    this.save();
    this.notify('daily');
  },

  /**
   * 학습 던전 보상 훅 (통합 모드에서는 캐쉬 중복 지급 없이 소환권·물약만 정산)
   * @param {'mountain'|'desert'|'english'|'english_word'} dungeonId
   * @param {Object} [opts] { correctCount, promoted, grantCash }
   */
  recordDungeonClear(dungeonId, opts = {}) {
    const s = this.getState();
    // 통합 모드에서 자정이 지났다면 먼저 날짜 리셋
    if (mergeBridge.isIntegrated() && s.daily.dateKey !== getTodayDateKey()) {
      s.daily = createEmptyDaily(s.simDay, getTodayDateKey());
    }

    const shouldGrantCash = typeof opts.grantCash === 'boolean' ? opts.grantCash : !mergeBridge.isIntegrated();
    let cashGain = 0;
    let ticketGain = 0;
    let potionGain = 0;
    const notes = [];

    if (dungeonId === 'mountain') {
      const q = typeof opts.correctCount === 'number' ? opts.correctCount : 15;
      if (shouldGrantCash) cashGain = q * RULES.CASH_PER_ANSWER + (opts.promoted ? 25 : 0);
      if (!s.daily.ticketsClaimed.mountain) {
        s.daily.ticketsClaimed.mountain = true;
        ticketGain = 1;
      } else {
        notes.push('산 소환권 일일 완료');
      }
      if (s.daily.potionsClaimed.mountain < RULES.DAILY_MOUNTAIN_POTION_LIMIT) {
        s.daily.potionsClaimed.mountain += 1;
        potionGain = 1;
      } else {
        notes.push('산 물약 상한(3개) 도달');
      }
      s.daily.dungeonClears.mountain += 1;
    } else if (dungeonId === 'desert') {
      const q = typeof opts.correctCount === 'number' ? opts.correctCount : 15;
      if (shouldGrantCash) cashGain = q * RULES.CASH_PER_ANSWER;
      if (!s.daily.ticketsClaimed.desert) {
        s.daily.ticketsClaimed.desert = true;
        ticketGain = 1;
      } else {
        notes.push('사막 소환권 일일 완료');
      }
      if (s.daily.potionsClaimed.desert < RULES.DAILY_DESERT_POTION_LIMIT) {
        s.daily.potionsClaimed.desert += 1;
        potionGain = 1;
      } else {
        notes.push('사막 물약 상한(2개) 도달');
      }
      s.daily.dungeonClears.desert += 1;
    } else if (dungeonId === 'english_word') {
      s.daily.englishWordsToday = (s.daily.englishWordsToday || 0) + 1;
      if (shouldGrantCash) cashGain = 15;
      if (!s.daily.ticketsClaimed.english && s.daily.englishWordsToday >= RULES.ENGLISH_WORDS_PER_TICKET) {
        s.daily.ticketsClaimed.english = true;
        ticketGain = 1;
        s.daily.dungeonClears.english += 1;
      } else if (!s.daily.ticketsClaimed.english) {
        notes.push(`영단어 ${s.daily.englishWordsToday}/${RULES.ENGLISH_WORDS_PER_TICKET} 완료`);
      }
    } else if (dungeonId === 'english') {
      const q = typeof opts.correctCount === 'number' ? opts.correctCount : 9;
      if (shouldGrantCash) cashGain = q * RULES.CASH_PER_ANSWER;
      s.daily.englishWordsToday = Math.max(s.daily.englishWordsToday || 0, RULES.ENGLISH_WORDS_PER_TICKET);
      if (!s.daily.ticketsClaimed.english) {
        s.daily.ticketsClaimed.english = true;
        ticketGain = 1;
      } else {
        notes.push('영어 소환권 일일 완료');
      }
      s.daily.dungeonClears.english += 1;
    }

    if (cashGain > 0) {
      s.cash = (s.cash || 0) + cashGain;
      s.daily.cashEarnedToday += cashGain;
    }
    s.tickets += ticketGain;
    s.potions += potionGain;

    this.save();
    this.notify('dungeon_reward');
    return {
      cashGain,
      ticketGain,
      potionGain,
      englishWordsToday: s.daily.englishWordsToday || 0,
      notes,
      dailyStatus: this.getDailyRewardStatus()
    };
  },

  getDailyRewardStatus() {
    const s = this.getState();
    if (mergeBridge.isIntegrated() && s.daily.dateKey !== getTodayDateKey()) {
      s.daily = createEmptyDaily(s.simDay, getTodayDateKey());
      this.save();
    }
    const tc = s.daily.ticketsClaimed || {};
    const pc = s.daily.potionsClaimed || {};
    const mPot = Math.min(RULES.DAILY_MOUNTAIN_POTION_LIMIT, pc.mountain || 0);
    const dPot = Math.min(RULES.DAILY_DESERT_POTION_LIMIT, pc.desert || 0);
    const ticketsClaimedCount = (tc.mountain ? 1 : 0) + (tc.desert ? 1 : 0) + (tc.english ? 1 : 0);
    const potionsClaimedCount = mPot + dPot;
    const potionsMax = RULES.DAILY_MOUNTAIN_POTION_LIMIT + RULES.DAILY_DESERT_POTION_LIMIT;
    const engWords = s.daily.englishWordsToday || 0;

    return {
      ticketsClaimed: ticketsClaimedCount,
      ticketsMax: RULES.DAILY_TICKET_LIMIT,
      potionsClaimed: potionsClaimedCount,
      potionsMax,
      dungeons: {
        mountain: {
          ticketRemain: tc.mountain ? 0 : 1,
          potionRemain: Math.max(0, RULES.DAILY_MOUNTAIN_POTION_LIMIT - mPot),
          potionMax: RULES.DAILY_MOUNTAIN_POTION_LIMIT
        },
        desert: {
          ticketRemain: tc.desert ? 0 : 1,
          potionRemain: Math.max(0, RULES.DAILY_DESERT_POTION_LIMIT - dPot),
          potionMax: RULES.DAILY_DESERT_POTION_LIMIT
        },
        english: {
          ticketRemain: tc.english ? 0 : 1,
          wordsDone: engWords,
          wordsNeeded: RULES.ENGLISH_WORDS_PER_TICKET,
          wordsRemain: tc.english ? 0 : Math.max(0, RULES.ENGLISH_WORDS_PER_TICKET - engWords)
        }
      }
    };
  },

  setPlayLimitMinutes(minutes) {
    const s = this.getState();
    const min = Math.max(1, Math.min(180, Math.floor(Number(minutes) || RULES.DEFAULT_PLAY_LIMIT_MIN)));
    s.playTimer.limitSec = min * 60;
    if (s.playTimer.usedSec < s.playTimer.limitSec) {
      s.playTimer.locked = false;
      s.playTimer.pendingLockAfterBattle = false;
    }
    this.save();
    this.notify('timer');
  },

  tickPlayTimer(seconds, isInBattle) {
    const s = this.getState();
    if (s.playTimer.locked) return { locked: true, pending: false, remainingSec: 0 };
    s.playTimer.usedSec = Math.min(s.playTimer.limitSec, s.playTimer.usedSec + seconds);
    if (s.playTimer.usedSec >= s.playTimer.limitSec) {
      if (isInBattle) {
        s.playTimer.pendingLockAfterBattle = true;
      } else {
        s.playTimer.locked = true;
        s.playTimer.pendingLockAfterBattle = false;
      }
      this.save();
      this.notify('timer');
    } else if (s.playTimer.usedSec % 5 === 0) {
      this.save();
    }
    return {
      locked: s.playTimer.locked,
      pending: s.playTimer.pendingLockAfterBattle,
      remainingSec: Math.max(0, s.playTimer.limitSec - s.playTimer.usedSec)
    };
  },

  finalizePendingTimeLock() {
    const s = this.getState();
    if (s.playTimer.pendingLockAfterBattle) {
      s.playTimer.locked = true;
      s.playTimer.pendingLockAfterBattle = false;
      this.save();
      this.notify('timer');
      return true;
    }
    return false;
  },

  getTheme() {
    try {
      return window.localStorage.getItem(THEME_KEY) === 'scroll' ? 'scroll' : 'olympus';
    } catch (_) {
      return 'olympus';
    }
  },

  setTheme(themeId) {
    const next = themeId === 'scroll' ? 'scroll' : 'olympus';
    try { window.localStorage.setItem(THEME_KEY, next); } catch (_) {}
    this.notify('theme');
    return next;
  },

  subscribe(fn) {
    listeners.push(fn);
    return () => { listeners = listeners.filter((f) => f !== fn); };
  },

  notify(reason = 'change') {
    const snap = this.getState();
    listeners.forEach((fn) => {
      try { fn(snap, reason); } catch (e) { console.error(e); }
    });
  }
};
