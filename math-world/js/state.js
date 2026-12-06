/* =========================================================
   js/state.js · 학년 모드(1학년/2학년) 독립 저장 + 캐쉬 경제 + 통합 보상 상자
   - 초기 영웅: 꼬마 아폴론 (그리스 로마 신화 기본 영웅)
   - 초기 아이템: 나무 검 1개만 보유 (투구/의상 미보유, 곡괭이 없음)
   - 중복 가챠 획득 시 해당 아이템 정가(100%) 캐쉬 즉시 환급
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});

  const GRADE_KEY = 'olympus_world_active_grade_v1';
  const STORE_PREFIX = 'olympus_world_profile_g';
  const STORE_VER = '_v1';

  const RARITY_ECONOMY = {
    common:    { id: 'common',    label: '일반', price: 100,  rate: 55, color: '#22C55E', bg: '#DCFCE7' },
    rare:      { id: 'rare',      label: '희귀', price: 300,  rate: 28, color: '#3B82F6', bg: '#DBEAFE' },
    epic:      { id: 'epic',      label: '영웅', price: 700,  rate: 13, color: '#9333EA', bg: '#F3E8FF' },
    legendary: { id: 'legendary', label: '전설', price: 1500, rate: 4,  color: '#F59E0B', bg: '#FEF3C7' }
  };

  const DEFAULT_PROFILE = {
    version: 1,
    cash: 0,
    stageIndex: 0,      // 0부터 시작 (1단계)
    maxStageIndex: 0,
    dungeonClears: 0,
    totalSolved: 0,
    pendingBoxes: 0,
    boxPity: 0,         // 5회차 희귀 이상 보장
    unlockedHeroes: ['apollo_kid'],
    unlockedItems: ['weapon_wood'], // 초기 아이템은 기본 무기 1개뿐
    equipped: {
      heroId: 'apollo_kid',
      helmetId: null,
      outfitId: null,
      weaponId: 'weapon_wood'
    },
    settings: {
      muted: false,
      autoRead: true,
      camClose: false
    }
  };

  let activeGrade = 1;
  let profile = null;

  function clone(o) {
    return JSON.parse(JSON.stringify(o));
  }

  function uniq(arr) {
    const out = [];
    const seen = {};
    (arr || []).forEach(function (v) {
      if (v && !seen[v]) { seen[v] = true; out.push(v); }
    });
    return out;
  }

  function getStoreKey(grade) {
    return STORE_PREFIX + (Number(grade) === 2 ? '2' : '1') + STORE_VER;
  }

  function loadActiveGrade() {
    try {
      const saved = global.localStorage.getItem(GRADE_KEY);
      if (saved === '2') return 2;
    } catch (_) {}
    return 1;
  }

  function loadProfile(grade) {
    const g = Number(grade) === 2 ? 2 : 1;
    const base = clone(DEFAULT_PROFILE);
    try {
      const raw = global.localStorage.getItem(getStoreKey(g));
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p === 'object') {
          base.cash = Math.max(0, Math.floor(Number(p.cash) || 0));
          base.stageIndex = Math.max(0, Math.floor(Number(p.stageIndex) || 0));
          base.maxStageIndex = Math.max(base.stageIndex, Math.floor(Number(p.maxStageIndex) || 0));
          base.dungeonClears = Math.max(0, Math.floor(Number(p.dungeonClears) || 0));
          base.totalSolved = Math.max(0, Math.floor(Number(p.totalSolved) || 0));
          base.pendingBoxes = Math.max(0, Math.floor(Number(p.pendingBoxes) || 0));
          base.boxPity = Math.max(0, Math.floor(Number(p.boxPity) || 0));
          base.unlockedHeroes = uniq(['apollo_kid'].concat(p.unlockedHeroes || []));
          base.unlockedItems = uniq(['weapon_wood'].concat(p.unlockedItems || []));
          base.equipped = Object.assign(clone(DEFAULT_PROFILE.equipped), p.equipped || {});
          base.settings = Object.assign(clone(DEFAULT_PROFILE.settings), p.settings || {});
        }
      }
    } catch (_) {}

    // 단계 범위 안전 보정
    const maxLen = WorldApp.stages ? WorldApp.stages.getStages(g).length : 1;
    base.stageIndex = Math.max(0, Math.min(maxLen - 1, base.stageIndex));
    base.maxStageIndex = Math.max(base.stageIndex, Math.min(maxLen - 1, base.maxStageIndex));

    // 보유하지 않은 장비가 장착되어 있지 않도록 보정
    if (!base.unlockedHeroes.includes(base.equipped.heroId)) base.equipped.heroId = 'apollo_kid';
    if (!base.unlockedItems.includes(base.equipped.weaponId)) base.equipped.weaponId = 'weapon_wood';
    if (base.equipped.helmetId && !base.unlockedItems.includes(base.equipped.helmetId)) base.equipped.helmetId = null;
    if (base.equipped.outfitId && !base.unlockedItems.includes(base.equipped.outfitId)) base.equipped.outfitId = null;

    return base;
  }

  function init() {
    activeGrade = loadActiveGrade();
    profile = loadProfile(activeGrade);
    return profile;
  }

  function save() {
    if (!profile) return;
    try {
      global.localStorage.setItem(GRADE_KEY, String(activeGrade));
      global.localStorage.setItem(getStoreKey(activeGrade), JSON.stringify(profile));
    } catch (_) {}
  }

  function getGrade() {
    return activeGrade;
  }

  function setGrade(nextGrade) {
    const g = Number(nextGrade) === 2 ? 2 : 1;
    if (g !== activeGrade) {
      save();
      activeGrade = g;
      profile = loadProfile(activeGrade);
      save();
    }
    return profile;
  }

  function get() {
    if (!profile) init();
    return profile;
  }

  function getRarityInfo(rarity) {
    return RARITY_ECONOMY[rarity] || RARITY_ECONOMY.common;
  }

  function getItemPrice(rarity) {
    return getRarityInfo(rarity).price;
  }

  /* 문제 1개 정답 시 지급할 캐쉬 (단계가 높을수록 소폭 증가) */
  function calcQuestionCash(stageIndex, firstTry, streak) {
    const base = 15 + Math.floor((Number(stageIndex) || 0) / 3) * 3;
    const earned = firstTry ? base : Math.max(8, Math.round(base * 0.6));
    const comboBonus = (firstTry && streak > 0 && streak % 3 === 0) ? 15 : 0;
    return { earned: earned, comboBonus: comboBonus, total: earned + comboBonus };
  }

  /* 단계 승급 보너스 캐쉬 */
  function calcLevelUpCash(nextStageNo) {
    return 60 + Math.max(0, Number(nextStageNo) - 1) * 8;
  }

  function addCash(amount) {
    const s = get();
    const n = Math.max(0, Math.floor(Number(amount) || 0));
    s.cash += n;
    save();
    return s.cash;
  }

  /* 라운드(10문제) 완료 시 승급 / 유지 / 하강 판정 */
  function applyDungeonClear(firstTryCorrect, totalQuestions) {
    const s = get();
    const total = Math.max(1, Number(totalQuestions) || 10);
    const ratio = firstTryCorrect / total;
    const stagesList = WorldApp.stages.getStages(activeGrade);
    const prevIdx = s.stageIndex;
    let outcome = 'stay'; // 'up' | 'stay' | 'down'
    let levelUpBonus = 0;

    if (ratio >= 0.9) {
      if (prevIdx < stagesList.length - 1) {
        s.stageIndex = prevIdx + 1;
        s.maxStageIndex = Math.max(s.maxStageIndex, s.stageIndex);
        outcome = 'up';
        levelUpBonus = calcLevelUpCash(s.stageIndex + 1);
        s.cash += levelUpBonus;
      } else {
        // 최고 단계 마스터 시에도 보너스 지급
        outcome = 'master';
        levelUpBonus = calcLevelUpCash(stagesList.length);
        s.cash += levelUpBonus;
      }
    } else if (ratio <= 0.6) {
      if (prevIdx > 0) {
        s.stageIndex = prevIdx - 1;
        outcome = 'down';
      } else {
        outcome = 'stay';
      }
    } else {
      outcome = 'stay';
    }

    s.dungeonClears += 1;
    s.pendingBoxes += 1;
    save();

    return {
      outcome: outcome,
      prevStage: WorldApp.stages.getStage(activeGrade, prevIdx),
      nextStage: WorldApp.stages.getStage(activeGrade, s.stageIndex),
      levelUpBonus: levelUpBonus,
      pendingBoxes: s.pendingBoxes
    };
  }

  /* 보유 무기 목록 */
  function getOwnedWeapons() {
    const s = get();
    const data = global.MythRPG && global.MythRPG.data;
    if (!data) return [];
    return s.unlockedItems
      .map(function (id) { return data.getItem(id); })
      .filter(function (it) { return it && it.slot === 'weapon'; });
  }

  /* 무기/투구/의상/영웅 캐쉬 구매 */
  function buyEntry(kind, id) {
    const s = get();
    const data = global.MythRPG && global.MythRPG.data;
    if (!data) return { ok: false, reason: '데이터 없음' };

    if (kind === 'hero') {
      const hero = data.getHero(id);
      if (!hero) return { ok: false, reason: '존재하지 않는 영웅' };
      if (s.unlockedHeroes.includes(id)) return { ok: false, reason: '이미 보유 중' };
      const price = getItemPrice(hero.rarity);
      if (s.cash < price) return { ok: false, reason: '캐쉬가 부족해요!' };
      s.cash -= price;
      s.unlockedHeroes.push(id);
      s.equipped.heroId = id;
      save();
      return { ok: true, entry: hero, price: price };
    } else {
      const item = data.getItem(id);
      if (!item) return { ok: false, reason: '존재하지 않는 아이템' };
      if (s.unlockedItems.includes(id)) return { ok: false, reason: '이미 보유 중' };
      const price = getItemPrice(item.rarity);
      if (s.cash < price) return { ok: false, reason: '캐쉬가 부족해요!' };
      s.cash -= price;
      s.unlockedItems.push(id);
      if (item.slot === 'weapon') s.equipped.weaponId = id;
      else if (item.slot === 'helmet') s.equipped.helmetId = id;
      else if (item.slot === 'outfit') s.equipped.outfitId = id;
      save();
      return { ok: true, entry: item, price: price };
    }
  }

  function equip(slot, id) {
    const s = get();
    if (slot === 'hero') {
      if (!s.unlockedHeroes.includes(id)) return false;
      s.equipped.heroId = id;
    } else if (slot === 'weapon') {
      if (!s.unlockedItems.includes(id)) return false;
      s.equipped.weaponId = id;
    } else if (slot === 'helmet') {
      if (id !== null && !s.unlockedItems.includes(id)) return false;
      s.equipped.helmetId = id;
    } else if (slot === 'outfit') {
      if (id !== null && !s.unlockedItems.includes(id)) return false;
      s.equipped.outfitId = id;
    }
    save();
    return true;
  }

  /* 통합 보상 상자 개봉: 모든 영웅 + 무기 + 투구 + 의상 풀에서 희귀도 확률 추첨
     중복 시 해당 아이템 정가(100%) 캐쉬 지급! */
  function openRewardBox() {
    const s = get();
    const data = global.MythRPG && global.MythRPG.data;
    if (!data || s.pendingBoxes <= 0) return null;

    s.pendingBoxes -= 1;
    s.boxPity += 1;

    // 1) 희귀도 추첨 (5회 천장: 희귀 이상 보장)
    let rarity = 'common';
    if (s.boxPity >= 5) {
      s.boxPity = 0;
      const rRoll = Math.random() * (28 + 13 + 4);
      if (rRoll < 4) rarity = 'legendary';
      else if (rRoll < 17) rarity = 'epic';
      else rarity = 'rare';
    } else {
      const roll = Math.random() * 100;
      if (roll < 4) rarity = 'legendary';
      else if (roll < 17) rarity = 'epic';
      else if (roll < 45) rarity = 'rare';
      else rarity = 'common';
    }

    // 2) 해당 희귀도의 전체 풀 구성 (기본 apollo_kid, weapon_wood 제외)
    const heroes = (data.HEROES || [])
      .filter(function (h) { return h.id !== 'apollo_kid' && h.rarity === rarity; })
      .map(function (h) { return { kind: 'hero', slot: 'hero', slotLabel: '영웅', id: h.id, name: h.name, rarity: h.rarity, raw: h }; });

    const items = (data.ITEMS || [])
      .filter(function (it) { return it.id !== 'weapon_wood' && it.rarity === rarity; })
      .map(function (it) { return { kind: 'item', slot: it.slot, slotLabel: it.slotLabel, id: it.id, name: it.name, rarity: it.rarity, raw: it }; });

    let pool = heroes.concat(items);
    if (!pool.length) {
      pool = (data.ITEMS || []).map(function (it) {
        return { kind: 'item', slot: it.slot, slotLabel: it.slotLabel, id: it.id, name: it.name, rarity: it.rarity, raw: it };
      });
    }

    const picked = pool[Math.floor(Math.random() * pool.length)];
    const price = getItemPrice(picked.rarity);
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

    save();
    return {
      kind: picked.kind,
      slot: picked.slot,
      slotLabel: picked.slotLabel,
      id: picked.id,
      name: picked.name,
      rarity: picked.rarity,
      rarityInfo: getRarityInfo(picked.rarity),
      isDuplicate: isDuplicate,
      refundCash: isDuplicate ? price : 0,
      remainingBoxes: s.pendingBoxes
    };
  }

  function updateSettings(patch) {
    const s = get();
    Object.assign(s.settings, patch || {});
    save();
    return s.settings;
  }

  function setStageIndex(idx) {
    const s = get();
    const list = WorldApp.stages.getStages(activeGrade);
    s.stageIndex = Math.max(0, Math.min(list.length - 1, Math.floor(Number(idx) || 0)));
    save();
    return s.stageIndex;
  }

  /* 무기 등급에 따른 바위 채굴 필요 타격 수 (보유한 무기로 채굴!) */
  function getWeaponMiningHits() {
    const s = get();
    const data = global.MythRPG && global.MythRPG.data;
    const w = data && data.getItem(s.equipped.weaponId);
    const r = (w && w.rarity) || 'common';
    if (r === 'legendary') return 1;
    if (r === 'epic') return 2;
    if (r === 'rare') return 2;
    return 3;
  }

  WorldApp.state = {
    RARITY_ECONOMY: RARITY_ECONOMY,
    init: init,
    get: get,
    save: save,
    getGrade: getGrade,
    setGrade: setGrade,
    getRarityInfo: getRarityInfo,
    getItemPrice: getItemPrice,
    calcQuestionCash: calcQuestionCash,
    calcLevelUpCash: calcLevelUpCash,
    addCash: addCash,
    applyDungeonClear: applyDungeonClear,
    getOwnedWeapons: getOwnedWeapons,
    buyEntry: buyEntry,
    equip: equip,
    openRewardBox: openRewardBox,
    updateSettings: updateSettings,
    setStageIndex: setStageIndex,
    getWeaponMiningHits: getWeaponMiningHits
  };
})(window);
