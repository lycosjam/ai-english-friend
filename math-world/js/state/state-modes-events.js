/* =========================================================
 * js/state/state-modes-events.js · 이용시간·TTS·아케이드·포켓몬·크리스마스 이벤트 모듈
 * - state.js 직후 로드 (Classic Script IIFE)
 * - WorldApp._stateInternal 인터널 액세서로 단일 소유 클로저와 연동, WorldApp._stateModes 공개
 * ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const internal = WorldApp._stateInternal;
  const schemas = WorldApp._stateSchemas;
  const KEYS = internal.KEYS;
  const CONSTANTS = internal.CONSTANTS;

  const clone = schemas.clone;
  const getTodayDateStr = schemas.getTodayDateStr;
  const makeDefaultPetCare = schemas.makeDefaultPetCare;
  const sanitizePetCare = schemas.sanitizePetCare;
  const sanitizeChristmasGift = schemas.sanitizeChristmasGift;

  const CHRISTMAS_END_DATE = CONSTANTS.CHRISTMAS_END_DATE;

  function isPlaygroundUnlocked() { return true; }
  function setPlaygroundUnlocked() { return true; }
  function isArcadeUnlocked() { return true; }
  function setArcadeUnlocked() { return true; }
  function isPokemonUnlocked() { return true; }
  function setPokemonUnlocked() { return true; }

  function getEnglishTtsRate() {
    try {
      const raw = Number(global.localStorage.getItem(KEYS.EN_TTS_RATE_KEY));
      if (Number.isFinite(raw) && raw >= 0.5 && raw <= 1.0) return Math.round(raw * 10) / 10;
    } catch (_) {}
    return 1.0;
  }

  function setEnglishTtsRate(rate) {
    const num = Number(rate);
    const clamped = Number.isFinite(num) ? Math.round(Math.max(0.5, Math.min(1.0, num)) * 10) / 10 : 1.0;
    try { global.localStorage.setItem(KEYS.EN_TTS_RATE_KEY, String(clamped)); } catch (_) {}
    return clamped;
  }

  function getTodayDateKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function getPlayLimitMinutes() {
    try {
      const raw = global.localStorage.getItem(KEYS.PLAY_LIMIT_MIN_KEY);
      if (raw !== null && raw !== '') {
        const n = Math.floor(Number(raw));
        if (Number.isFinite(n) && n >= 0 && n <= 180) return n;
      }
    } catch (_) {}
    return 30;
  }

  function setPlayLimitMinutes(mins) {
    const n = Math.floor(Number(mins));
    const clamped = Number.isFinite(n) ? Math.max(0, Math.min(180, n)) : 30;
    try { global.localStorage.setItem(KEYS.PLAY_LIMIT_MIN_KEY, String(clamped)); } catch (_) {}
    return clamped;
  }

  function readPlayTimeUsed() {
    const today = getTodayDateKey();
    const key = KEYS.PLAY_TIME_USED_PREFIX + WorldApp.state.getActiveProfileId();
    try {
      const raw = global.localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.date === today && Number.isFinite(Number(parsed.usedSec))) {
          return Math.max(0, Math.floor(Number(parsed.usedSec)));
        }
      }
    } catch (_) {}
    return 0;
  }

  function writePlayTimeUsed(usedSec) {
    const today = getTodayDateKey();
    const key = KEYS.PLAY_TIME_USED_PREFIX + WorldApp.state.getActiveProfileId();
    try {
      global.localStorage.setItem(key, JSON.stringify({ date: today, usedSec: Math.max(0, Math.floor(Number(usedSec) || 0)) }));
    } catch (_) {}
  }

  function getPlayTimeStatus() {
    const limitMin = getPlayLimitMinutes();
    const usedSec = readPlayTimeUsed();
    if (limitMin <= 0) {
      return { limitMin: 0, limitSec: 0, usedSec: usedSec, remainSec: Infinity, ratio: 1, isUnlimited: true, isExpired: false };
    }
    const limitSec = limitMin * 60;
    const remainSec = Math.max(0, limitSec - usedSec);
    return {
      limitMin: limitMin,
      limitSec: limitSec,
      usedSec: usedSec,
      remainSec: remainSec,
      ratio: limitSec > 0 ? Math.max(0, Math.min(1, remainSec / limitSec)) : 0,
      isUnlimited: false,
      isExpired: remainSec <= 0
    };
  }

  function tickPlayTime(deltaSec) {
    const st = getPlayTimeStatus();
    if (st.isUnlimited) return st;
    const add = Math.max(0, Math.floor(Number(deltaSec) || 0));
    if (add > 0 && !st.isExpired) writePlayTimeUsed(Math.min(st.limitSec, st.usedSec + add));
    return getPlayTimeStatus();
  }

  function resetPlayTime() {
    writePlayTimeUsed(0);
    return getPlayTimeStatus();
  }

  function recordArcadeResult(gameId, score) {
    const s = internal.get();
    s.arcadeBest = s.arcadeBest || { smash: 0, parkour: 0, slime: 0, rain: 0, maze: 0 };
    const prevBest = Number(s.arcadeBest[gameId] || 0);
    const sc = Math.max(0, Math.floor(Number(score) || 0));
    const isNewBest = sc > prevBest;
    if (isNewBest) s.arcadeBest[gameId] = sc;
    internal.save();
    return { isNewBest: isNewBest, best: s.arcadeBest[gameId], bonus: 0 };
  }

  function ensurePokemonState(s) {
    if (!s.pokemon || typeof s.pokemon !== 'object') {
      s.pokemon = {
        partnerId: 25,
        cards: { '25': { count: 1, words: ['START'], obtainedAt: Date.now() } },
        wordCursorByGrade: { 1: 0, 2: 0 },
        masteredWords: [],
        activeCycle: null,
        care: makeDefaultPetCare()
      };
    }
    if (!s.pokemon.cards || typeof s.pokemon.cards !== 'object') s.pokemon.cards = { '25': { count: 1, words: ['START'], obtainedAt: Date.now() } };
    if (!s.pokemon.cards['25']) s.pokemon.cards['25'] = { count: 1, words: ['START'], obtainedAt: Date.now() };
    if (!s.pokemon.wordCursorByGrade) s.pokemon.wordCursorByGrade = { 1: 0, 2: 0 };
    if (!Array.isArray(s.pokemon.masteredWords)) s.pokemon.masteredWords = [];
    if (!s.pokemon.care || typeof s.pokemon.care !== 'object') {
      s.pokemon.care = makeDefaultPetCare();
    } else {
      s.pokemon.care = sanitizePetCare(s.pokemon.care);
    }
    return s.pokemon;
  }

  function getPokemonState() {
    return ensurePokemonState(internal.get());
  }

  function savePokemonCycle(cycleObj) {
    const pk = getPokemonState();
    pk.activeCycle = cycleObj ? clone(cycleObj) : null;
    internal.save();
    return pk.activeCycle;
  }

  function clearPokemonCycle() {
    return savePokemonCycle(null);
  }

  function setPokemonPartner(pokeId) {
    const pk = getPokemonState();
    const id = Math.max(1, Math.floor(Number(pokeId) || 25));
    if (!pk.cards[String(id)]) return false;
    pk.partnerId = id;
    internal.save();
    return true;
  }

  function grantPokemonCard(pokeId, wordText) {
    const pk = getPokemonState();
    const key = String(Math.max(1, Math.floor(Number(pokeId) || 25)));
    const isNew = !pk.cards[key];
    const cleanW = String(wordText || '').trim();
    if (!pk.cards[key]) pk.cards[key] = { count: 1, words: cleanW ? [cleanW] : [], obtainedAt: Date.now() };
    else {
      pk.cards[key].count = (Number(pk.cards[key].count) || 1) + 1;
      if (cleanW && !pk.cards[key].words.includes(cleanW)) pk.cards[key].words.push(cleanW);
      pk.cards[key].obtainedAt = Date.now();
    }
    if (cleanW && !pk.masteredWords.includes(cleanW)) pk.masteredWords.push(cleanW);
    internal.save();
    return { isNew: isNew, card: clone(pk.cards[key]), totalOwned: Object.keys(pk.cards).length };
  }

  function advancePokemonWordCursor(grade, nextIdx) {
    const pk = getPokemonState();
    const g = Number(grade) === 2 ? 2 : 1;
    pk.wordCursorByGrade[g] = Math.max(0, Math.floor(Number(nextIdx) || 0));
    internal.save();
    return pk.wordCursorByGrade[g];
  }

  /* ===================== 크리스마스 이벤트 & 산타 확정 3종 선물 ===================== */
  function getChristmasMode() {
    try {
      const raw = String(global.localStorage.getItem(KEYS.CHRISTMAS_MODE_KEY) || '').trim().toLowerCase();
      if (raw === 'on' || raw === 'off' || raw === 'auto') return raw;
    } catch (_) {}
    return 'auto';
  }

  function setChristmasMode(mode) {
    const clean = String(mode || '').trim().toLowerCase();
    const next = (clean === 'on' || clean === 'off') ? clean : 'auto';
    try { global.localStorage.setItem(KEYS.CHRISTMAS_MODE_KEY, next); } catch (_) {}
    return next;
  }

  function isChristmasEventActive(dateOverrideStr) {
    const mode = getChristmasMode();
    if (mode === 'on') return true;
    if (mode === 'off') return false;
    const today = (typeof dateOverrideStr === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateOverrideStr))
      ? dateOverrideStr
      : getTodayDateStr();
    return today <= CHRISTMAS_END_DATE;
  }

  function getChristmasGiftStatus(pid, dateOverrideStr) {
    const target = internal.getProfileTarget(pid);
    const gift = sanitizeChristmasGift(target.prof.christmasGift);
    target.prof.christmasGift = gift;
    const today = (typeof dateOverrideStr === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateOverrideStr))
      ? dateOverrideStr
      : getTodayDateStr();
    const claimedToday = gift.lastClaimDate === today;
    return {
      profileId: target.id,
      mode: getChristmasMode(),
      eventActive: isChristmasEventActive(today),
      today: today,
      endDate: CHRISTMAS_END_DATE,
      isFinalDay: today === CHRISTMAS_END_DATE,
      claimedToday: claimedToday,
      lastClaimDate: gift.lastClaimDate,
      totalClaims: gift.totalClaims
    };
  }

  function hasClaimedChristmasGiftToday(pid, dateOverrideStr) {
    return getChristmasGiftStatus(pid, dateOverrideStr).claimedToday;
  }

  function resetChristmasGiftToday(pid) {
    const target = internal.getProfileTarget(pid);
    const gift = sanitizeChristmasGift(target.prof.christmasGift);
    gift.lastClaimDate = '';
    target.prof.christmasGift = gift;
    internal.commitProfileTarget(target);
    return getChristmasGiftStatus(target.id);
  }

  function claimChristmasGiftPack(dateOverrideStr) {
    const s = internal.get();
    const data = global.MythRPG && global.MythRPG.data;
    if (!data) return { ok: false, reason: 'no_data' };

    const today = (typeof dateOverrideStr === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateOverrideStr))
      ? dateOverrideStr
      : getTodayDateStr();
    s.christmasGift = sanitizeChristmasGift(s.christmasGift);
    if (s.christmasGift.lastClaimDate === today) {
      return { ok: false, reason: 'already_claimed', today: today };
    }

    const heroes = (data.HEROES || [])
      .filter(function (h) { return h && h.id && h.id !== 'apollo_kid'; })
      .map(function (h) {
        return { kind: 'hero', slot: 'hero', slotLabel: '영웅', id: h.id, name: h.name, rarity: h.rarity || 'common' };
      });
    const items = (data.ITEMS || [])
      .filter(function (it) { return it && it.id && it.id !== 'weapon_wood'; })
      .map(function (it) {
        return { kind: 'item', slot: it.slot, slotLabel: it.slotLabel || '장비', id: it.id, name: it.name, rarity: it.rarity || 'common' };
      });
    const allPool = heroes.concat(items);
    if (!allPool.length) return { ok: false, reason: 'empty_pool' };

    const isOwned = function (entry) {
      return entry.kind === 'hero'
        ? s.unlockedHeroes.includes(entry.id)
        : s.unlockedItems.includes(entry.id);
    };
    const entryKey = function (entry) { return entry.kind + ':' + entry.id; };
    const pickRandom = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };

    const pickedKeys = {};
    const pickedEntries = [];

    // 슬롯 1: 전설 또는 영웅 등급 최소 1개 보장 (미보유 우선)
    const highTierPool = allPool.filter(function (e) {
      return e.rarity === 'legendary' || e.rarity === 'epic';
    });
    const highTierUnowned = highTierPool.filter(function (e) { return !isOwned(e); });
    const slot1Pool = highTierUnowned.length
      ? highTierUnowned
      : (highTierPool.length ? highTierPool : allPool);
    const firstPick = pickRandom(slot1Pool);
    if (firstPick) {
      pickedKeys[entryKey(firstPick)] = true;
      pickedEntries.push(firstPick);
    }

    // 슬롯 2, 3: 이미 뽑은 항목 제외 · 미보유 우선, 부족하면 전체 풀에서 추첨
    while (pickedEntries.length < 3) {
      const remaining = allPool.filter(function (e) { return !pickedKeys[entryKey(e)]; });
      if (!remaining.length) break;
      const remUnowned = remaining.filter(function (e) { return !isOwned(e); });
      const pool = remUnowned.length ? remUnowned : remaining;
      const picked = pickRandom(pool);
      if (!picked) break;
      pickedKeys[entryKey(picked)] = true;
      pickedEntries.push(picked);
    }

    // 원자적 지급 & 저장 (개봉 중 닫기/새로고침에도 중복 수령/유실 방지)
    let totalRefundCash = 0;
    const rewards = pickedEntries.map(function (picked, idx) {
      const price = WorldApp.state.getItemPrice(picked.rarity);
      let isDuplicate = false;
      if (picked.kind === 'hero') {
        if (s.unlockedHeroes.includes(picked.id)) {
          isDuplicate = true;
          s.cash += price;
        } else {
          s.unlockedHeroes.push(picked.id);
        }
      } else {
        if (s.unlockedItems.includes(picked.id)) {
          isDuplicate = true;
          s.cash += price;
        } else {
          s.unlockedItems.push(picked.id);
        }
      }
      const refundCash = isDuplicate ? price : 0;
      totalRefundCash += refundCash;
      return {
        rewardType: 'item',
        kind: picked.kind,
        slot: picked.slot,
        slotLabel: picked.slotLabel,
        id: picked.id,
        name: picked.name,
        rarity: picked.rarity,
        rarityInfo: WorldApp.state.getRarityInfo(picked.rarity),
        isDuplicate: isDuplicate,
        refundCash: refundCash,
        guaranteedHighTier: idx === 0
      };
    });

    s.christmasGift.lastClaimDate = today;
    s.christmasGift.totalClaims = Math.max(0, Math.floor(Number(s.christmasGift.totalClaims) || 0)) + 1;
    internal.save();

    return {
      ok: true,
      claimedDate: today,
      totalClaims: s.christmasGift.totalClaims,
      totalRefundCash: totalRefundCash,
      rewards: rewards
    };
  }

  WorldApp._stateModes = {
    isPlaygroundUnlocked: isPlaygroundUnlocked,
    setPlaygroundUnlocked: setPlaygroundUnlocked,
    isArcadeUnlocked: isArcadeUnlocked,
    setArcadeUnlocked: setArcadeUnlocked,
    isPokemonUnlocked: isPokemonUnlocked,
    setPokemonUnlocked: setPokemonUnlocked,
    getEnglishTtsRate: getEnglishTtsRate,
    setEnglishTtsRate: setEnglishTtsRate,
    getPlayLimitMinutes: getPlayLimitMinutes,
    setPlayLimitMinutes: setPlayLimitMinutes,
    getPlayTimeStatus: getPlayTimeStatus,
    tickPlayTime: tickPlayTime,
    resetPlayTime: resetPlayTime,
    recordArcadeResult: recordArcadeResult,
    getPokemonState: getPokemonState,
    savePokemonCycle: savePokemonCycle,
    clearPokemonCycle: clearPokemonCycle,
    setPokemonPartner: setPokemonPartner,
    grantPokemonCard: grantPokemonCard,
    advancePokemonWordCursor: advancePokemonWordCursor,
    getChristmasMode: getChristmasMode,
    setChristmasMode: setChristmasMode,
    isChristmasEventActive: isChristmasEventActive,
    getChristmasGiftStatus: getChristmasGiftStatus,
    hasClaimedChristmasGiftToday: hasClaimedChristmasGiftToday,
    resetChristmasGiftToday: resetChristmasGiftToday,
    claimChristmasGiftPack: claimChristmasGiftPack
  };
})(window);
