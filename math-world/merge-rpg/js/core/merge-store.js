/**
 * merge-rpg/js/core/merge-store.js (v3.0)
 * 15칸 보드 상태 · 일일 무료 소환권(접속2·산2·사막1·영어1) · 캐쉬·부스터·도감·이용시간 저장소
 */
import {
  BOARD_SIZE, MAX_TIER, RULES, getUnitEquivalentCash, isValidArenaTheme
} from '../data/merge-config.js?v=20261228b';
import { getHeroByBranchTier, HERO_MAP } from '../data/merge-heroes.js?v=20261211f';
import { mergeBridge } from './merge-bridge.js?v=20261211f';

const STORAGE_PREFIX_INTEGRATED = 'math_world_merge_v1_';
const STORAGE_PREFIX_STANDALONE = 'merge_rpg_standalone_v3_';
const ACTIVE_PROFILE_KEY = 'merge_rpg_active_profile_v3';
const THEME_KEY = 'merge_rpg_theme_v1';
const SCHEMA_VERSION = 3;

let _uidSeq = 1;
export function nextUnitUid() {
  _uidSeq += 1;
  return `u_${Date.now().toString(36)}_${_uidSeq.toString(36)}`;
}

export function getTodayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function makeInitialUnit(branch, tier = 1, transcend = 0, investedCash = 0) {
  const meta = getHeroByBranchTier(branch, tier);
  return {
    uid: nextUnitUid(),
    branch: meta.branch,
    tier: meta.tier,
    transcend: Math.max(0, Math.floor(Number(transcend) || 0)),
    heroId: meta.id,
    investedCash: Math.max(0, Math.floor(Number(investedCash) || 0))
  };
}

function sanitizeUnit(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const branch = raw.branch === 'ranged' ? 'ranged' : 'melee';
  const tier = Math.max(1, Math.min(MAX_TIER, Math.floor(Number(raw.tier) || 1)));
  const transcend = tier === MAX_TIER ? Math.max(0, Math.floor(Number(raw.transcend) || 0)) : 0;
  const meta = getHeroByBranchTier(branch, tier);
  const hasRecordedCash = raw.investedCash !== undefined && raw.investedCash !== null && Number.isFinite(Number(raw.investedCash));
  const investedCash = hasRecordedCash
    ? Math.max(0, Math.floor(Number(raw.investedCash)))
    : getUnitEquivalentCash(tier, transcend);
  return {
    uid: typeof raw.uid === 'string' && raw.uid ? raw.uid : nextUnitUid(),
    branch: meta.branch,
    tier: meta.tier,
    transcend,
    heroId: meta.id,
    investedCash
  };
}

export function createDefaultState(profileId = 'p1') {
  const board = Array(BOARD_SIZE).fill(null);
  board[2] = makeInitialUnit('melee', 1, 0);
  board[12] = makeInitialUnit('ranged', 1, 0);

  return {
    version: SCHEMA_VERSION,
    profileId: String(profileId || 'p1'),
    board,
    overflowSlot: null,
    tickets: RULES.DAILY_LOGIN_TICKETS,
    cash: 0,
    daily: {
      simDay: 1,
      dateKey: getTodayKey(),
      loginClaimed: true,
      ticketsClaimed: { mountain: false, desert: false, english: false },
      dungeonClears: { mountain: 0, desert: 0, english: 0 },
      englishWordsToday: 0,
      cashEarnedToday: 0
    },
    consumables: {
      lightning_candy: 0,
      power_potion: 0,
      golden_shield: 0
    },
    selectedConsumable: null,
    codex: {
      apollo_kid: true,
      icarus: true
    },
    tutorialDone: false,
    arena: 1,
    stage: {
      current: 1,
      highestCleared: 0,
      bossRewardedStages: {}
    },
    playTimer: {
      limitSec: RULES.DEFAULT_PLAY_LIMIT_MIN * 60,
      usedSec: 0,
      locked: false,
      pendingLockAfterBattle: false
    },
    stats: {
      totalSummons: 0,
      totalMerges: 0,
      totalBattlesWon: 0,
      highestTierReached: 1
    },
    updatedAt: Date.now()
  };
}

function normalizeState(raw, profileId) {
  if (!raw || typeof raw !== 'object' || Number(raw.version) !== SCHEMA_VERSION) {
    return createDefaultState(profileId);
  }
  const base = createDefaultState(profileId);
  const s = {
    ...base,
    ...raw,
    profileId: String(profileId || raw.profileId || 'p1'),
    arena: Math.max(1, Math.floor(Number(raw.arena) || 1)),
    tickets: Math.max(0, Math.floor(Number(raw.tickets) || 0)),
    cash: Math.max(0, Math.floor(Number(raw.cash) || 0)),
    daily: {
      ...base.daily,
      ...(raw.daily || {}),
      ticketsClaimed: {
        ...base.daily.ticketsClaimed,
        ...((raw.daily && raw.daily.ticketsClaimed) || {})
      },
      dungeonClears: {
        ...base.daily.dungeonClears,
        ...((raw.daily && raw.daily.dungeonClears) || {})
      }
    },
    consumables: {
      lightning_candy: Math.max(0, Math.floor(Number(raw.consumables?.lightning_candy) || 0)),
      power_potion: Math.max(0, Math.floor(Number(raw.consumables?.power_potion) || 0)),
      golden_shield: Math.max(0, Math.floor(Number(raw.consumables?.golden_shield) || 0))
    },
    codex: { ...base.codex },
    stage: {
      ...base.stage,
      ...(raw.stage || {}),
      bossRewardedStages: {
        ...((raw.stage && raw.stage.bossRewardedStages) || {})
      }
    },
    playTimer: {
      ...base.playTimer,
      ...(raw.playTimer || {})
    },
    stats: {
      ...base.stats,
      ...(raw.stats || {})
    }
  };

  if (raw.codex && typeof raw.codex === 'object') {
    for (const k of Object.keys(raw.codex)) {
      if (raw.codex[k] && HERO_MAP[k]) s.codex[k] = true;
    }
  }

  const fixed = Array(BOARD_SIZE).fill(null);
  if (Array.isArray(raw.board)) {
    for (let i = 0; i < Math.min(BOARD_SIZE, raw.board.length); i++) {
      fixed[i] = sanitizeUnit(raw.board[i]);
    }
  }
  s.board = fixed;
  s.overflowSlot = sanitizeUnit(raw.overflowSlot);

  if (!s.board.some(Boolean) && !s.overflowSlot) {
    s.board[2] = makeInitialUnit('melee', 1, 0);
    s.board[12] = makeInitialUnit('ranged', 1, 0);
  }

  if (s.selectedConsumable && !s.consumables[s.selectedConsumable]) {
    s.selectedConsumable = null;
  }

  return s;
}

class MergeStore {
  constructor() {
    this._profileId = 'p1';
    this._state = createDefaultState('p1');
    this._listeners = new Set();
    this._pendingLoginReward = 0;
    this._loaded = false;
  }

  ensureLoaded(explicitProfileId) {
    const pid = String(explicitProfileId || mergeBridge.getProfileId() || this._profileId || 'p1');
    if (!this._loaded || this._profileId !== pid) {
      this.loadProfile(pid);
    }
    return this._state;
  }

  get state() {
    return this._state;
  }

  getState() {
    return this._state;
  }

  subscribe(fn) {
    this._listeners.add(fn);
    return () => this._listeners.delete(fn);
  }

  notify(reason = 'update') {
    for (const fn of this._listeners) {
      try { fn(this._state, reason); } catch (e) { console.error('[mergeStore]', e); }
    }
  }

  _storageKey(profileId = this._profileId) {
    const prefix = mergeBridge.isIntegrated() ? STORAGE_PREFIX_INTEGRATED : STORAGE_PREFIX_STANDALONE;
    return `${prefix}${String(profileId || 'p1')}`;
  }

  getTheme() {
    try {
      const v = window.localStorage.getItem(THEME_KEY);
      return isValidArenaTheme(v) ? v : 'auto';
    } catch (_) {
      return 'auto';
    }
  }

  setTheme(themeId) {
    const next = isValidArenaTheme(themeId) ? themeId : 'auto';
    try { window.localStorage.setItem(THEME_KEY, next); } catch (_) {}
    return next;
  }

  loadProfile(profileId) {
    const pid = String(profileId || mergeBridge.getProfileId() || 'p1');
    this._profileId = pid;
    if (!mergeBridge.isIntegrated()) {
      try { window.localStorage.setItem(ACTIVE_PROFILE_KEY, pid); } catch (_) {}
    }

    let loaded = null;
    try {
      const str = window.localStorage.getItem(this._storageKey(pid));
      if (str) loaded = JSON.parse(str);
    } catch (_) {}

    this._state = normalizeState(loaded, pid);
    this._pendingLoginReward = 0;
    this._loaded = true;

    const today = getTodayKey();
    if (this._state.daily.dateKey !== today) {
      this.resetDailyCounters(false, today);
    } else {
      this.save('load');
    }

    return {
      state: this._state,
      justClaimedLoginTickets: this._pendingLoginReward
    };
  }

  consumePendingLoginReward() {
    const v = this._pendingLoginReward;
    this._pendingLoginReward = 0;
    return v;
  }

  save(reason = 'save') {
    if (!this._loaded) return;
    if (reason !== 'reset' && reason !== 'parent_edit') {
      try {
        const rawPrev = window.localStorage.getItem(this._storageKey(this._profileId));
        if (rawPrev) {
          const prev = JSON.parse(rawPrev);
          if (prev && typeof prev === 'object') {
            const prevArena = Math.max(1, Math.floor(Number(prev.arena) || 1));
            const curArena = Math.max(1, Math.floor(Number(this._state.arena) || 1));
            const prevStage = Math.max(1, Math.floor(Number(prev.stage?.current) || 1));
            const curStage = Math.max(1, Math.floor(Number(this._state.stage?.current) || 1));
            if (
              prevArena > curArena ||
              (prevArena === curArena && prevStage > 1 && curStage === 1 && reason !== 'battle_win')
            ) {
              console.warn('[mergeStore] save blocked: abnormal stage regression detected', {
                reason,
                profileId: this._profileId,
                prevArena,
                prevStage,
                curArena,
                curStage
              });
              return;
            }
          }
        }
      } catch (_) {}
    }
    this._state.updatedAt = Date.now();
    try {
      window.localStorage.setItem(this._storageKey(this._profileId), JSON.stringify(this._state));
    } catch (_) {}
    this.notify(reason);
  }

  resetAll() {
    const limitSec = this._state.playTimer?.limitSec || (RULES.DEFAULT_PLAY_LIMIT_MIN * 60);
    this._state = createDefaultState(this._profileId);
    this._state.playTimer.limitSec = limitSec;
    this._pendingLoginReward = 0;
    this.save('reset');
  }

  resetCurrentProfile() {
    this.resetAll();
  }

  resetDailyCounters(advanceSimDay = false, explicitDateKey = null) {
    const s = this._state;
    const nextSimDay = advanceSimDay
      ? (Number(s.daily.simDay) || 1) + 1
      : (Number(s.daily.simDay) || 1);
    s.daily = {
      simDay: nextSimDay,
      dateKey: explicitDateKey || getTodayKey(),
      loginClaimed: true,
      ticketsClaimed: { mountain: false, desert: false, english: false },
      dungeonClears: { mountain: 0, desert: 0, english: 0 },
      englishWordsToday: 0,
      cashEarnedToday: 0
    };
    s.playTimer.usedSec = 0;
    s.playTimer.locked = false;
    s.playTimer.pendingLockAfterBattle = false;
    s.tickets = (Number(s.tickets) || 0) + RULES.DAILY_LOGIN_TICKETS;
    this._pendingLoginReward = RULES.DAILY_LOGIN_TICKETS;
    this.save('daily_reset');
    return { simDay: nextSimDay, loginTickets: RULES.DAILY_LOGIN_TICKETS };
  }

  getCash() {
    this.ensureLoaded();
    if (mergeBridge.isIntegrated()) {
      return Math.max(0, Math.floor(Number(mergeBridge.getCash(this._state.cash)) || 0));
    }
    return Math.max(0, Math.floor(Number(this._state.cash) || 0));
  }

  addCash(amount, reason = 'cash') {
    this.ensureLoaded();
    const amt = Math.max(0, Math.floor(Number(amount) || 0));
    if (amt <= 0) return this.getCash();
    if (mergeBridge.isIntegrated()) {
      mergeBridge.addCash(amt);
    } else {
      this._state.cash = Math.max(0, (Number(this._state.cash) || 0) + amt);
    }
    if (reason !== 'trash_refund') {
      this._state.daily.cashEarnedToday = (Number(this._state.daily.cashEarnedToday) || 0) + amt;
    }
    this.save(reason);
    return this.getCash();
  }

  spendCash(amount, reason = 'spend_cash') {
    this.ensureLoaded();
    const amt = Math.max(0, Math.floor(Number(amount) || 0));
    if (amt <= 0) return true;
    if (this.getCash() < amt) return false;
    if (mergeBridge.isIntegrated()) {
      const ok = mergeBridge.spendCash(amt);
      if (!ok) return false;
    } else {
      this._state.cash = Math.max(0, (Number(this._state.cash) || 0) - amt);
    }
    this.save(reason);
    return true;
  }

  addTickets(count, reason = 'tickets') {
    this.ensureLoaded();
    const n = Math.floor(Number(count) || 0);
    if (n <= 0) return this._state.tickets;
    this._state.tickets = (Number(this._state.tickets) || 0) + n;
    this.save(reason);
    return this._state.tickets;
  }

  getDailyRewardStatus() {
    this.ensureLoaded();
    const s = this._state;
    const tc = s.daily.ticketsClaimed || {};
    const loginGot = s.daily.loginClaimed ? RULES.DAILY_LOGIN_TICKETS : 0;
    const mtnGot = tc.mountain ? RULES.DAILY_MOUNTAIN_TICKETS : 0;
    const desGot = tc.desert ? RULES.DAILY_DESERT_TICKETS : 0;
    const engGot = tc.english ? RULES.DAILY_ENGLISH_TICKETS : 0;
    const wordsDone = Math.min(RULES.ENGLISH_WORDS_PER_TICKET, Number(s.daily.englishWordsToday) || 0);
    return {
      ticketsClaimed: loginGot + mtnGot + desGot + engGot,
      ticketsMax: RULES.DAILY_TICKET_LIMIT,
      potionsClaimed: 0,
      potionsMax: 0,
      dungeons: {
        mountain: {
          ticketRemain: tc.mountain ? 0 : RULES.DAILY_MOUNTAIN_TICKETS,
          potionRemain: 0
        },
        desert: {
          ticketRemain: tc.desert ? 0 : RULES.DAILY_DESERT_TICKETS,
          potionRemain: 0
        },
        english: {
          ticketRemain: tc.english ? 0 : RULES.DAILY_ENGLISH_TICKETS,
          potionRemain: 0,
          wordsDone,
          wordsNeeded: RULES.ENGLISH_WORDS_PER_TICKET,
          wordsRemain: Math.max(0, RULES.ENGLISH_WORDS_PER_TICKET - wordsDone)
        }
      }
    };
  }

  recordDungeonClear(dungeonId, opts = {}) {
    this.ensureLoaded();
    const s = this._state;
    const today = getTodayKey();
    if (s.daily.dateKey !== today) {
      this.resetDailyCounters(false, today);
    }

    let ticketGain = 0;
    let cashGain = Math.max(0, Math.floor(Number(opts.cashGain) || 0));
    const notes = [];

    if (dungeonId === 'mountain') {
      s.daily.dungeonClears.mountain += 1;
      if (!s.daily.ticketsClaimed.mountain) {
        s.daily.ticketsClaimed.mountain = true;
        ticketGain = RULES.DAILY_MOUNTAIN_TICKETS;
      } else {
        notes.push('산 던전 오늘 무료 소환권 완료');
      }
      if (opts.grantCash && cashGain === 0) cashGain = opts.promoted ? 90 : 75;
    } else if (dungeonId === 'desert') {
      s.daily.dungeonClears.desert += 1;
      if (!s.daily.ticketsClaimed.desert) {
        s.daily.ticketsClaimed.desert = true;
        ticketGain = RULES.DAILY_DESERT_TICKETS;
      } else {
        notes.push('사막 던전 오늘 무료 소환권 완료');
      }
      if (opts.grantCash && cashGain === 0) cashGain = 75;
    } else if (dungeonId === 'english_word' || dungeonId === 'english') {
      const words = Math.max(
        1,
        Math.floor(Number(opts.wordsCount) || (dungeonId === 'english' ? RULES.ENGLISH_WORDS_PER_TICKET : 1))
      );
      s.daily.englishWordsToday += words;
      if (s.daily.englishWordsToday >= RULES.ENGLISH_WORDS_PER_TICKET) {
        s.daily.dungeonClears.english = Math.max(1, s.daily.dungeonClears.english);
        if (!s.daily.ticketsClaimed.english) {
          s.daily.ticketsClaimed.english = true;
          ticketGain = RULES.DAILY_ENGLISH_TICKETS;
        } else {
          notes.push('영어 던전 오늘 무료 소환권 완료');
        }
      }
      if (opts.grantCash && cashGain === 0) cashGain = 45;
    }

    if (ticketGain > 0) {
      s.tickets = (Number(s.tickets) || 0) + ticketGain;
    }
    if (cashGain > 0 && !mergeBridge.isIntegrated()) {
      s.cash = (Number(s.cash) || 0) + cashGain;
      s.daily.cashEarnedToday += cashGain;
    }

    this.save('dungeon_clear');
    return {
      dungeonId,
      ticketGain,
      potionGain: 0,
      cashGain,
      totalTickets: s.tickets,
      englishWordsToday: s.daily.englishWordsToday,
      dailyStatus: this.getDailyRewardStatus(),
      notes
    };
  }

  setPlayLimitMinutes(minutes) {
    this.ensureLoaded();
    const mins = Math.max(1, Math.min(120, Math.floor(Number(minutes) || RULES.DEFAULT_PLAY_LIMIT_MIN)));
    this._state.playTimer.limitSec = mins * 60;
    if (this._state.playTimer.usedSec < this._state.playTimer.limitSec) {
      this._state.playTimer.locked = false;
      this._state.playTimer.pendingLockAfterBattle = false;
    }
    this.save('timer');
    return this.getPlayTimeStatus();
  }

  resetPlayTimer() {
    this.ensureLoaded();
    this._state.playTimer.usedSec = 0;
    this._state.playTimer.locked = false;
    this._state.playTimer.pendingLockAfterBattle = false;
    this.save('timer');
    return this.getPlayTimeStatus();
  }

  tickPlayTimer(sec = 1, inBattle = false) {
    const pt = this._state.playTimer;
    if (pt.locked) return { locked: true, pending: false };
    pt.usedSec = Math.min(pt.limitSec, (Number(pt.usedSec) || 0) + sec);
    if (pt.usedSec >= pt.limitSec) {
      if (inBattle) {
        pt.pendingLockAfterBattle = true;
      } else {
        pt.locked = true;
        pt.pendingLockAfterBattle = false;
      }
    }
    if (pt.usedSec % 10 === 0 || pt.locked) {
      try { window.localStorage.setItem(this._storageKey(this._profileId), JSON.stringify(this._state)); } catch (_) {}
    }
    return { locked: pt.locked, pending: pt.pendingLockAfterBattle };
  }

  finalizePendingTimeLock() {
    const pt = this._state.playTimer;
    if (pt.pendingLockAfterBattle) {
      pt.pendingLockAfterBattle = false;
      pt.locked = true;
      this.save('timer');
    }
  }

  getPlayTimeStatus() {
    this.ensureLoaded();
    const pt = this._state.playTimer;
    const limitSec = Number(pt.limitSec) || (RULES.DEFAULT_PLAY_LIMIT_MIN * 60);
    const usedSec = Number(pt.usedSec) || 0;
    return {
      limitMin: Math.round(limitSec / 60),
      remainSec: Math.max(0, limitSec - usedSec),
      locked: Boolean(pt.locked)
    };
  }

  getSummary() {
    this.ensureLoaded();
    const s = this._state;
    return {
      version: SCHEMA_VERSION,
      tickets: Number(s.tickets) || 0,
      potions: 0,
      cash: this.getCash(),
      arena: s.arena,
      stage: s.stage.current,
      highestCleared: s.stage.highestCleared,
      highestTierReached: s.stats.highestTierReached,
      codexCount: Object.keys(s.codex || {}).length
    };
  }

  applyParentSettings({ arena, stage, cash, tickets } = {}) {
    this.ensureLoaded();
    const s = this._state;
    const maxStage = RULES.MAX_STAGE_PER_ARENA || 100;

    if (arena !== undefined && arena !== null && Number.isFinite(Number(arena))) {
      s.arena = Math.max(1, Math.floor(Number(arena)));
    }
    if (stage !== undefined && stage !== null && Number.isFinite(Number(stage))) {
      const nextStage = Math.max(1, Math.min(maxStage, Math.floor(Number(stage))));
      s.stage.current = nextStage;
      s.stage.highestCleared = Math.max(0, nextStage - 1);
    }
    if (tickets !== undefined && tickets !== null && Number.isFinite(Number(tickets))) {
      s.tickets = Math.max(0, Math.floor(Number(tickets)));
    }
    if (cash !== undefined && cash !== null && Number.isFinite(Number(cash))) {
      const targetCash = Math.max(0, Math.floor(Number(cash)));
      if (mergeBridge.isIntegrated()) {
        const curCash = this.getCash();
        const diff = targetCash - curCash;
        if (diff > 0) mergeBridge.addCash(diff);
        else if (diff < 0) mergeBridge.spendCash(-diff);
      }
      s.cash = targetCash;
    }

    this.save('parent_edit');
    return this.getSummary();
  }
}

export const mergeStore = new MergeStore();
