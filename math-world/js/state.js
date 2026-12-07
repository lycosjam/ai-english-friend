/* =========================================================
   js/state.js · 올림포스 3D 수학 월드 v2 전용 상태 관리 (기존 올림푸스 게임과 100% 독립)
   - 초기 영웅: 꼬마 아폴론 / 초기 아이템: 나무 검 1개 (투구·의상 미보유)
   - 무기 타격 수: 일반(맨손) 6타 / 희귀 4타 / 영웅 2타 / 전설 1타
   - 문제 1개당 5캐쉬 / 15문제 기준 13+ 승급(+25캐쉬) · 10~12 유지 · 9이하 하강
   - 보상 상자 A안: 캐쉬 65%(+30:40%, +60:18%, +120:7%) · 아이템 35%(일반20/희귀10/영웅4/전설1)
     * 4연속 캐쉬 시 5번째 상자 아이템 확정 천장
     * 중복 아이템 획득 시 정가 100% 캐쉬 즉시 환급
   - 산 던전 진행 중 퇴장/종료 시에도 activeDungeon 자동 저장 및 이어하기 지원
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});

  const LEGACY_GRADE_KEY = 'mathworld_v2_active_grade';
  const LEGACY_STORE_PREFIX = 'mathworld_v2_profile_g';
  const PROFILES_LIST_KEY = 'mathworld_v2_profiles_list';
  const ACTIVE_PROFILE_KEY = 'mathworld_v2_active_profile';
  const PROFILE_PREFIX = 'mathworld_v2_profile_p_';
  const SNAPSHOT_KEY = 'mathworld_v2_saved_snapshot';
  const MYHOME_UNLOCK_KEY = 'mathworld_v2_myhome_unlocked';
  const ARCADE_UNLOCK_KEY = 'mathworld_v2_arcade_unlocked';
  const POKEMON_UNLOCK_KEY = 'mathworld_v2_pokemon_unlocked';
  const EN_TTS_RATE_KEY = 'mathworld_v2_en_tts_rate';
  const PLAY_LIMIT_MIN_KEY = 'mathworld_v2_play_limit_min';
  const PLAY_TIME_USED_PREFIX = 'mathworld_v2_play_used_p_';

  const DUNGEON_QUESTION_COUNT = 15;
  const CASH_PER_QUESTION = 5;
  const LEVEL_UP_BONUS_CASH = 25;

  const RARITY_ECONOMY = {
    common:    { id: 'common',    label: '일반', price: 100,  hits: 6, attack: 1, itemWeight: 20, color: '#22C55E', bg: '#DCFCE7' },
    rare:      { id: 'rare',      label: '희귀', price: 300,  hits: 4, attack: 2, itemWeight: 10, color: '#3B82F6', bg: '#DBEAFE' },
    epic:      { id: 'epic',      label: '영웅', price: 700,  hits: 2, attack: 3, itemWeight: 4,  color: '#9333EA', bg: '#F3E8FF' },
    legendary: { id: 'legendary', label: '전설', price: 1500, hits: 1, attack: 5, itemWeight: 1,  color: '#F59E0B', bg: '#FEF3C7' }
  };

  function getTodayDateStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function makeDefaultStageProgress() {
    return {
      stars: 0,
      failStreak: 0,
      mastered: false,
      bestRecordSec: null
    };
  }

  function sanitizeStageProgress(raw) {
    const base = makeDefaultStageProgress();
    if (!raw || typeof raw !== 'object') return base;
    base.stars = Math.max(0, Math.min(3.0, Math.round((Number(raw.stars) || 0) * 100) / 100));
    base.failStreak = Math.max(0, Math.floor(Number(raw.failStreak) || 0));
    base.mastered = !!raw.mastered || base.stars >= 3.0;
    if (raw.bestRecordSec != null && Number.isFinite(Number(raw.bestRecordSec)) && Number(raw.bestRecordSec) > 0) {
      base.bestRecordSec = Math.round(Number(raw.bestRecordSec) * 100) / 100;
    } else {
      base.bestRecordSec = null;
    }
    return base;
  }

  function makeDefaultProfile(name, grade) {
    const g = Number(grade) === 2 ? 2 : 1;
    return {
      version: 4,
      name: String(name || '아이 1'),
      grade: g,
      cash: 0,
      stageIndex: 0,
      maxStageIndex: 0,
      stageIndexByGrade: { 1: 0, 2: 0 },
      mountainProgress: { 1: {}, 2: {} },
      dailyMountainClears: { date: getTodayDateStr(), count: 0 },
      g2ResetV4Done: true,
      dungeonClears: 0,
      totalSolved: 0,
      pendingBoxes: 0,
      cashMissStreak: 0, // 4연속 캐쉬 시 5회차 아이템 확정
      unlockedHeroes: ['apollo_kid'],
      unlockedItems: ['weapon_wood'],
      equipped: {
        heroId: 'apollo_kid',
        helmetId: null,
        outfitId: null,
        weaponId: 'weapon_wood'
      },
      unequipped: {
        helmet: false,
        outfit: false,
        weapon: false
      },
      activeDungeon: null, // 진행 중 산 던전 저장
      dungeonCycle: { mountain: 0, desert: 0 }, // 던전 3주기 순환(0:바위, 1:몬스터A, 2:몬스터B)
      desertSeenIds: [],   // 사막 던전 출제 이력 (미출제 문제 우선 출제용)
      arcadeBest: { smash: 0, parkour: 0, slime: 0, rain: 0, maze: 0 },
      pokemon: {
        partnerId: 25,
        cards: { '25': { count: 1, words: ['START'], obtainedAt: Date.now() } },
        wordCursorByGrade: { 1: 0, 2: 0 },
        masteredWords: [],
        activeCycle: null
      },
      settings: {
        muted: false,
        autoRead: true,
        camClose: false
      }
    };
  }

  let profilesList = [];
  let activeProfileId = 'p1';
  let profile = null;

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function uniq(arr) {
    const out = [];
    const seen = {};
    (arr || []).forEach(function (v) {
      if (v && !seen[v]) { seen[v] = true; out.push(v); }
    });
    return out;
  }

  function getProfileStoreKey(pid) {
    return PROFILE_PREFIX + String(pid || 'p1');
  }

  function loadProfilesList() {
    try {
      const raw = global.localStorage.getItem(PROFILES_LIST_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr) && arr.length > 0) {
          return arr.map(function (it, idx) {
            return {
              id: String(it.id || ('p' + (idx + 1))),
              name: String(it.name || ('아이 ' + (idx + 1))).trim() || ('아이 ' + (idx + 1))
            };
          });
        }
      }
    } catch (_) {}
    return [
      { id: 'p1', name: '아이 1' },
      { id: 'p2', name: '아이 2' }
    ];
  }

  function saveProfilesList() {
    try {
      global.localStorage.setItem(PROFILES_LIST_KEY, JSON.stringify(profilesList));
    } catch (_) {}
  }

  function loadActiveProfileId() {
    try {
      const saved = global.localStorage.getItem(ACTIVE_PROFILE_KEY);
      if (saved && profilesList.some(function (p) { return p.id === saved; })) return saved;
      // 기존 학년 키 마이그레이션
      const legG = global.localStorage.getItem(LEGACY_GRADE_KEY);
      if (legG === '2' && profilesList.some(function (p) { return p.id === 'p2'; })) return 'p2';
    } catch (_) {}
    return profilesList[0] ? profilesList[0].id : 'p1';
  }

  function loadProfileById(pid) {
    const meta = profilesList.find(function (m) { return m.id === pid; }) || { id: pid, name: pid === 'p2' ? '아이 2' : '아이 1' };
    const defaultGrade = pid === 'p2' ? 2 : 1;
    const base = makeDefaultProfile(meta.name, defaultGrade);
    try {
      let raw = global.localStorage.getItem(getProfileStoreKey(pid));
      // 기존 학년별 프로필(g1/g2) 자동 마이그레이션
      if (!raw && (pid === 'p1' || pid === 'p2')) {
        raw = global.localStorage.getItem(LEGACY_STORE_PREFIX + (pid === 'p2' ? '2' : '1'));
      }
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p === 'object') {
          base.name = meta.name;
          base.grade = Number(p.grade) === 2 ? 2 : (Number(p.grade) === 1 ? 1 : defaultGrade);
          base.cash = Math.max(0, Math.floor(Number(p.cash) || 0));
          base.stageIndex = Math.max(0, Math.floor(Number(p.stageIndex) || 0));
          base.maxStageIndex = Math.max(base.stageIndex, Math.floor(Number(p.maxStageIndex) || 0));
          base.stageIndexByGrade = {
            1: Math.max(0, Math.floor(Number((p.stageIndexByGrade && p.stageIndexByGrade[1]) != null ? p.stageIndexByGrade[1] : (base.grade === 1 ? base.stageIndex : 0)) || 0)),
            2: Math.max(0, Math.floor(Number((p.stageIndexByGrade && p.stageIndexByGrade[2]) != null ? p.stageIndexByGrade[2] : (base.grade === 2 ? base.stageIndex : 0)) || 0))
          };
          base.stageIndex = base.stageIndexByGrade[base.grade];
          base.dungeonClears = Math.max(0, Math.floor(Number(p.dungeonClears) || 0));
          base.totalSolved = Math.max(0, Math.floor(Number(p.totalSolved) || 0));
          base.pendingBoxes = Math.max(0, Math.floor(Number(p.pendingBoxes) || 0));
          base.cashMissStreak = Math.max(0, Math.min(4, Math.floor(Number(p.cashMissStreak) || 0)));
          base.unlockedHeroes = uniq(['apollo_kid'].concat(p.unlockedHeroes || []));
          base.unlockedItems = uniq(['weapon_wood'].concat(p.unlockedItems || []));
          base.equipped = Object.assign(base.equipped, p.equipped || {});
          base.unequipped = Object.assign(base.unequipped, p.unequipped || {});
          base.settings = Object.assign(base.settings, p.settings || {});
          if (p.activeDungeon && Array.isArray(p.activeDungeon.questions) && p.activeDungeon.questions.length > 0) {
            base.activeDungeon = p.activeDungeon;
          }
          if (p.dungeonCycle && typeof p.dungeonCycle === 'object') {
            base.dungeonCycle = {
              mountain: ((Math.floor(Number(p.dungeonCycle.mountain) || 0) % 3) + 3) % 3,
              desert: ((Math.floor(Number(p.dungeonCycle.desert) || 0) % 3) + 3) % 3
            };
          }
          if (Array.isArray(p.desertSeenIds)) {
            base.desertSeenIds = uniq(p.desertSeenIds);
          }
          if (p.arcadeBest && typeof p.arcadeBest === 'object') {
            base.arcadeBest = Object.assign(base.arcadeBest, p.arcadeBest);
          }
          if (p.pokemon && typeof p.pokemon === 'object') {
            const pk = p.pokemon;
            base.pokemon.partnerId = Math.max(1, Math.floor(Number(pk.partnerId) || 25));
            if (pk.cards && typeof pk.cards === 'object') {
              base.pokemon.cards = clone(pk.cards);
            }
            if (!base.pokemon.cards['25']) {
              base.pokemon.cards['25'] = { count: 1, words: ['START'], obtainedAt: Date.now() };
            }
            if (pk.wordCursorByGrade && typeof pk.wordCursorByGrade === 'object') {
              base.pokemon.wordCursorByGrade = {
                1: Math.max(0, Math.floor(Number(pk.wordCursorByGrade[1]) || 0)),
                2: Math.max(0, Math.floor(Number(pk.wordCursorByGrade[2]) || 0))
              };
            }
            if (Array.isArray(pk.masteredWords)) {
              base.pokemon.masteredWords = uniq(pk.masteredWords);
            }
            if (pk.activeCycle && typeof pk.activeCycle === 'object' && pk.activeCycle.word) {
              base.pokemon.activeCycle = clone(pk.activeCycle);
            }
          }
          if (p.mountainProgress && typeof p.mountainProgress === 'object') {
            [1, 2].forEach(function (gr) {
              const srcMap = p.mountainProgress[gr];
              if (srcMap && typeof srcMap === 'object') {
                Object.keys(srcMap).forEach(function (k) {
                  base.mountainProgress[gr][String(k)] = sanitizeStageProgress(srcMap[k]);
                });
              }
            });
          }
          if (p.dailyMountainClears && typeof p.dailyMountainClears === 'object') {
            const today = getTodayDateStr();
            if (p.dailyMountainClears.date === today) {
              base.dailyMountainClears = {
                date: today,
                count: Math.max(0, Math.floor(Number(p.dailyMountainClears.count) || 0))
              };
            } else {
              base.dailyMountainClears = { date: today, count: 0 };
            }
          }
          base.g2ResetV4Done = !!p.g2ResetV4Done;
        }
      }
    } catch (_) {}

    const g1Max = WorldApp.stages ? WorldApp.stages.getStages(1).length : 1;
    const g2Max = WorldApp.stages ? WorldApp.stages.getStages(2).length : 1;
    base.stageIndexByGrade[1] = Math.max(0, Math.min(g1Max - 1, base.stageIndexByGrade[1]));
    base.stageIndexByGrade[2] = Math.max(0, Math.min(g2Max - 1, base.stageIndexByGrade[2]));
    base.stageIndex = base.stageIndexByGrade[base.grade];
    const curMax = base.grade === 2 ? g2Max : g1Max;
    base.maxStageIndex = Math.max(base.stageIndex, Math.min(curMax - 1, base.maxStageIndex));

    // 기존 진행도 마이그레이션: 이미 클리어/승급된 이전 단계들은 stars: 2.0 이상으로 안전 초기화
    [1, 2].forEach(function (gr) {
      const unlockedUntil = Math.max(
        base.stageIndexByGrade[gr] || 0,
        base.grade === gr ? (base.maxStageIndex || 0) : 0
      );
      for (let i = 0; i < unlockedUntil; i++) {
        const key = String(i);
        const cur = base.mountainProgress[gr][key];
        if (!cur) {
          base.mountainProgress[gr][key] = { stars: 2.0, failStreak: 0, mastered: false, bestRecordSec: null };
        } else if (cur.stars < 2.0) {
          cur.stars = 2.0;
        }
      }
    });

    // 2학년 모드 사용자의 2학년 연산드릴 시작을 처음(1단계)으로 1회 리셋
    if (!base.g2ResetV4Done) {
      if (base.grade === 2) {
        base.stageIndexByGrade[2] = 0;
        base.stageIndex = 0;
        base.maxStageIndex = 0;
        base.mountainProgress[2] = {};
        if (base.activeDungeon && base.activeDungeon.grade === 2) {
          base.activeDungeon = null;
        }
      }
      base.g2ResetV4Done = true;
      saveProfileById(pid, base);
    }

    if (!base.unlockedHeroes.includes(base.equipped.heroId)) base.equipped.heroId = 'apollo_kid';
    if (base.equipped.weaponId && !base.unlockedItems.includes(base.equipped.weaponId)) base.equipped.weaponId = 'weapon_wood';
    if (base.equipped.helmetId && !base.unlockedItems.includes(base.equipped.helmetId)) base.equipped.helmetId = null;
    if (base.equipped.outfitId && !base.unlockedItems.includes(base.equipped.outfitId)) base.equipped.outfitId = null;

    return base;
  }

  function saveProfileById(pid, profObj) {
    try {
      global.localStorage.setItem(getProfileStoreKey(pid), JSON.stringify(profObj));
    } catch (_) {}
  }

  /* myth-3d.js 가 참조하는 격리된 런타임 벗기기 상태 동기화 */
  function sync3DUnequipRuntime(overrideEq, overrideUneq) {
    const s = get();
    const eq = overrideEq || s.equipped;
    const un = overrideUneq || s.unequipped;
    const runtimeState = {
      helmet: !!un.helmet || !eq.helmetId,
      outfit: !!un.outfit || !eq.outfitId,
      weapon: !!un.weapon || !eq.weaponId
    };
    if (global.MythRPG && global.MythRPG.viewer3d && global.MythRPG.viewer3d.setUnequipState) {
      global.MythRPG.viewer3d.setUnequipState(runtimeState);
    } else {
      try {
        global.localStorage.setItem('olympus_3d_unequip_v1', JSON.stringify(runtimeState));
      } catch (_) {}
    }
    return runtimeState;
  }

  function init() {
    profilesList = loadProfilesList();
    activeProfileId = loadActiveProfileId();
    profile = loadProfileById(activeProfileId);
    saveProfilesList();
    save();
    sync3DUnequipRuntime();
    return profile;
  }

  function save() {
    if (!profile) return;
    try {
      global.localStorage.setItem(ACTIVE_PROFILE_KEY, String(activeProfileId));
      saveProfileById(activeProfileId, profile);
    } catch (_) {}
  }

  function getProfiles() {
    if (!profilesList.length) init();
    return profilesList.map(function (m) {
      const p = m.id === activeProfileId && profile ? profile : loadProfileById(m.id);
      return { id: m.id, name: m.name, grade: p.grade };
    });
  }

  function getActiveProfileId() {
    if (!profile) init();
    return activeProfileId;
  }

  function getProfileName() {
    const s = get();
    return s.name || '아이 1';
  }

  function switchProfile(pid) {
    if (!profilesList.some(function (m) { return m.id === pid; })) return get();
    if (pid !== activeProfileId) {
      save();
      activeProfileId = pid;
      profile = loadProfileById(activeProfileId);
      save();
      sync3DUnequipRuntime();
    }
    return profile;
  }

  function renameProfile(pid, newName) {
    const cleaned = String(newName || '').trim().slice(0, 12);
    if (!cleaned) return false;
    const meta = profilesList.find(function (m) { return m.id === pid; });
    if (!meta) return false;
    meta.name = cleaned;
    saveProfilesList();
    if (pid === activeProfileId && profile) {
      profile.name = cleaned;
      save();
    } else {
      const other = loadProfileById(pid);
      other.name = cleaned;
      saveProfileById(pid, other);
    }
    return cleaned;
  }

  function getGrade() {
    return get().grade === 2 ? 2 : 1;
  }

  function setGrade(nextGrade) {
    const s = get();
    const g = Number(nextGrade) === 2 ? 2 : 1;
    if (g !== s.grade) {
      s.stageIndexByGrade = s.stageIndexByGrade || { 1: 0, 2: 0 };
      s.stageIndexByGrade[s.grade] = s.stageIndex;
      s.grade = g;
      const maxLen = WorldApp.stages ? WorldApp.stages.getStages(g).length : 1;
      s.stageIndex = Math.max(0, Math.min(maxLen - 1, Number(s.stageIndexByGrade[g]) || 0));
      s.activeDungeon = null;
      save();
    }
    return s;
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

  function getWeaponHitsByRarity(rarity) {
    return getRarityInfo(rarity).hits;
  }

  /* 현재 장착 무기 기준 바위 채굴 타격 수 (일반/맨손 6, 희귀 4, 영웅 2, 전설 1) */
  function getWeaponMiningHits() {
    const s = get();
    if (s.unequipped.weapon || !s.equipped.weaponId) return 6;
    const data = global.MythRPG && global.MythRPG.data;
    const w = data && data.getItem(s.equipped.weaponId);
    return getWeaponHitsByRarity((w && w.rarity) || 'common');
  }

  /* 무기 등급별 몬스터 공격력 (일반/맨손 1, 희귀 2, 영웅 3, 전설 5) */
  function getWeaponAttackByRarity(rarity) {
    return getRarityInfo(rarity).attack || 1;
  }

  function getWeaponAttackPower() {
    const s = get();
    if (s.unequipped.weapon || !s.equipped.weaponId) return 1;
    const data = global.MythRPG && global.MythRPG.data;
    const w = data && data.getItem(s.equipped.weaponId);
    return getWeaponAttackByRarity((w && w.rarity) || 'common');
  }

  /* 던전 3주기 순환 회차 타입 반환 ('static' | 'monsterA' | 'monsterB') */
  function getDungeonWaveType(theme) {
    const s = get();
    const key = theme === 'desert' ? 'desert' : 'mountain';
    s.dungeonCycle = s.dungeonCycle || { mountain: 0, desert: 0 };
    const cycle = ((Math.floor(Number(s.dungeonCycle[key]) || 0) % 3) + 3) % 3;
    if (cycle === 1) return 'monsterA';
    if (cycle === 2) return 'monsterB';
    return 'static';
  }

  /* 문제 1개 정답 시 지급 캐쉬: 고정 5캐쉬 */
  function calcQuestionCash() {
    return { earned: CASH_PER_QUESTION, total: CASH_PER_QUESTION };
  }

  function addCash(amount) {
    const s = get();
    s.cash += Math.max(0, Math.floor(Number(amount) || 0));
    save();
    return s.cash;
  }

  function spendCash(amount) {
    const s = get();
    const cost = Math.max(0, Math.floor(Number(amount) || 0));
    if (cost <= 0) return true;
    if (s.cash < cost) return false;
    s.cash -= cost;
    save();
    return true;
  }

  function isMyHomeUnlocked() {
    try {
      return global.localStorage.getItem(MYHOME_UNLOCK_KEY) === '1';
    } catch (_) {
      return false;
    }
  }

  function setMyHomeUnlocked(flag) {
    const unlocked = !!flag;
    try {
      global.localStorage.setItem(MYHOME_UNLOCK_KEY, unlocked ? '1' : '0');
    } catch (_) {}
    return unlocked;
  }

  function isArcadeUnlocked() {
    return true;
  }

  function setArcadeUnlocked() {
    return true;
  }

  function isPokemonUnlocked() {
    return true;
  }

  function setPokemonUnlocked() {
    return true;
  }

  function getEnglishTtsRate() {
    try {
      const raw = Number(global.localStorage.getItem(EN_TTS_RATE_KEY));
      if (Number.isFinite(raw) && raw >= 0.5 && raw <= 1.0) {
        return Math.round(raw * 10) / 10;
      }
    } catch (_) {}
    return 1.0;
  }

  function setEnglishTtsRate(rate) {
    const num = Number(rate);
    const clamped = Number.isFinite(num)
      ? Math.round(Math.max(0.5, Math.min(1.0, num)) * 10) / 10
      : 1.0;
    try {
      global.localStorage.setItem(EN_TTS_RATE_KEY, String(clamped));
    } catch (_) {}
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
      const raw = global.localStorage.getItem(PLAY_LIMIT_MIN_KEY);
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
    try {
      global.localStorage.setItem(PLAY_LIMIT_MIN_KEY, String(clamped));
    } catch (_) {}
    return clamped;
  }

  function readPlayTimeUsed() {
    const today = getTodayDateKey();
    const key = PLAY_TIME_USED_PREFIX + getActiveProfileId();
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
    const key = PLAY_TIME_USED_PREFIX + getActiveProfileId();
    try {
      global.localStorage.setItem(key, JSON.stringify({
        date: today,
        usedSec: Math.max(0, Math.floor(Number(usedSec) || 0))
      }));
    } catch (_) {}
  }

  function getPlayTimeStatus() {
    const limitMin = getPlayLimitMinutes();
    const usedSec = readPlayTimeUsed();
    if (limitMin <= 0) {
      return {
        limitMin: 0,
        limitSec: 0,
        usedSec: usedSec,
        remainSec: Infinity,
        ratio: 1,
        isUnlimited: true,
        isExpired: false
      };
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
    if (add > 0 && !st.isExpired) {
      writePlayTimeUsed(Math.min(st.limitSec, st.usedSec + add));
    }
    return getPlayTimeStatus();
  }

  function resetPlayTime() {
    writePlayTimeUsed(0);
    return getPlayTimeStatus();
  }

  function recordArcadeResult(gameId, score, cashReward) {
    const s = get();
    s.arcadeBest = s.arcadeBest || { smash: 0, parkour: 0, slime: 0, rain: 0, maze: 0 };
    const prevBest = Number(s.arcadeBest[gameId] || 0);
    const sc = Math.max(0, Math.floor(Number(score) || 0));
    const isNewBest = sc > prevBest;
    if (isNewBest) s.arcadeBest[gameId] = sc;
    const bonus = Math.max(0, Math.floor(Number(cashReward) || 0));
    if (bonus > 0) s.cash += bonus;
    save();
    return { isNewBest: isNewBest, best: s.arcadeBest[gameId], bonus: bonus };
  }

  /* ===================== 포켓몬 배틀 & 도감 상태 (아이 프로필별 완전 분리) ===================== */
  function ensurePokemonState(s) {
    if (!s.pokemon || typeof s.pokemon !== 'object') {
      s.pokemon = {
        partnerId: 25,
        cards: { '25': { count: 1, words: ['START'], obtainedAt: Date.now() } },
        wordCursorByGrade: { 1: 0, 2: 0 },
        masteredWords: [],
        activeCycle: null
      };
    }
    if (!s.pokemon.cards || typeof s.pokemon.cards !== 'object') {
      s.pokemon.cards = { '25': { count: 1, words: ['START'], obtainedAt: Date.now() } };
    }
    if (!s.pokemon.cards['25']) {
      s.pokemon.cards['25'] = { count: 1, words: ['START'], obtainedAt: Date.now() };
    }
    if (!s.pokemon.wordCursorByGrade) s.pokemon.wordCursorByGrade = { 1: 0, 2: 0 };
    if (!Array.isArray(s.pokemon.masteredWords)) s.pokemon.masteredWords = [];
    return s.pokemon;
  }

  function getPokemonState() {
    return ensurePokemonState(get());
  }

  function savePokemonCycle(cycleObj) {
    const pk = getPokemonState();
    pk.activeCycle = cycleObj ? clone(cycleObj) : null;
    save();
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
    save();
    return true;
  }

  function grantPokemonCard(pokeId, wordText) {
    const pk = getPokemonState();
    const key = String(Math.max(1, Math.floor(Number(pokeId) || 25)));
    const isNew = !pk.cards[key];
    const cleanW = String(wordText || '').trim();
    if (!pk.cards[key]) {
      pk.cards[key] = {
        count: 1,
        words: cleanW ? [cleanW] : [],
        obtainedAt: Date.now()
      };
    } else {
      pk.cards[key].count = (Number(pk.cards[key].count) || 1) + 1;
      if (cleanW && !pk.cards[key].words.includes(cleanW)) {
        pk.cards[key].words.push(cleanW);
      }
      pk.cards[key].obtainedAt = Date.now();
    }
    if (cleanW && !pk.masteredWords.includes(cleanW)) {
      pk.masteredWords.push(cleanW);
    }
    save();
    return { isNew: isNew, card: clone(pk.cards[key]), totalOwned: Object.keys(pk.cards).length };
  }

  function advancePokemonWordCursor(grade, nextIdx) {
    const pk = getPokemonState();
    const g = Number(grade) === 2 ? 2 : 1;
    pk.wordCursorByGrade[g] = Math.max(0, Math.floor(Number(nextIdx) || 0));
    save();
    return pk.wordCursorByGrade[g];
  }

  /* ===================== 진행 중 던전 저장 / 이어하기 / 초기화 ===================== */
  function getActiveDungeon() {
    const s = get();
    return s.activeDungeon || null;
  }

  function saveActiveDungeonForProfile(pid, sessionObj) {
    const id = String(pid || activeProfileId);
    const payload = sessionObj ? clone(sessionObj) : null;
    if (id === activeProfileId) {
      const s = get();
      s.activeDungeon = payload;
      save();
    } else {
      const other = loadProfileById(id);
      other.activeDungeon = payload;
      saveProfileById(id, other);
    }
  }

  function saveActiveDungeon(sessionObj) {
    if (sessionObj && sessionObj.profileId) {
      saveActiveDungeonForProfile(sessionObj.profileId, sessionObj);
      return;
    }
    const s = get();
    s.activeDungeon = sessionObj ? clone(sessionObj) : null;
    save();
  }

  function clearActiveDungeon() {
    const s = get();
    s.activeDungeon = null;
    save();
  }

  /* 15문제 올클리어 판정 (13~15 승급 +25캐쉬 / 10~12 유지 / 9이하 하강) */
  function ensureMountainProgressSlot(s, grade, stageIndex) {
    const g = Number(grade) === 2 ? 2 : 1;
    const key = String(Math.max(0, Math.floor(Number(stageIndex) || 0)));
    s.mountainProgress = s.mountainProgress || { 1: {}, 2: {} };
    s.mountainProgress[g] = s.mountainProgress[g] || {};
    if (!s.mountainProgress[g][key]) {
      s.mountainProgress[g][key] = makeDefaultStageProgress();
    } else {
      s.mountainProgress[g][key] = sanitizeStageProgress(s.mountainProgress[g][key]);
    }
    return s.mountainProgress[g][key];
  }

  function getMountainProgress(grade, stageIndex) {
    const s = get();
    const g = Number(grade) === 2 ? 2 : (s.grade === 2 ? 2 : 1);
    const key = String(Math.max(0, Math.floor(Number(stageIndex) || 0)));
    const map = (s.mountainProgress && s.mountainProgress[g]) || {};
    return sanitizeStageProgress(map[key]);
  }

  function getDailyMountainClears() {
    const s = get();
    const today = getTodayDateStr();
    if (!s.dailyMountainClears || s.dailyMountainClears.date !== today) {
      s.dailyMountainClears = { date: today, count: 0 };
    }
    return { date: today, count: Math.max(0, Math.floor(Number(s.dailyMountainClears.count) || 0)) };
  }

  function getUnlockedMountainStageCount(grade) {
    const s = get();
    const g = Number(grade) === 2 ? 2 : (s.grade === 2 ? 2 : 1);
    const total = WorldApp.stages ? WorldApp.stages.getStages(g).length : 1;
    let unlocked = 1;
    for (let i = 0; i < total - 1; i++) {
      const prog = getMountainProgress(g, i);
      if (prog.stars >= 2.0) {
        unlocked = Math.max(unlocked, i + 2);
      } else {
        break;
      }
    }
    const curStageIdx = (s.stageIndexByGrade && s.stageIndexByGrade[g] != null)
      ? Math.max(0, Math.floor(Number(s.stageIndexByGrade[g]) || 0))
      : 0;
    unlocked = Math.max(unlocked, Math.min(total, curStageIdx + 1));
    return Math.min(total, unlocked);
  }

  function isMountainStageUnlocked(grade, stageIndex) {
    const idx = Math.max(0, Math.floor(Number(stageIndex) || 0));
    if (idx === 0) return true;
    return idx < getUnlockedMountainStageCount(grade);
  }

  function applyDungeonClear(firstTryCorrect, totalQuestions, stageIndexOverride) {
    const s = get();
    const g = s.grade === 2 ? 2 : 1;
    const total = Math.max(1, Number(totalQuestions) || DUNGEON_QUESTION_COUNT);
    const stagesList = WorldApp.stages.getStages(g);
    const targetIdx = Math.max(
      0,
      Math.min(stagesList.length - 1, stageIndexOverride != null ? Math.floor(Number(stageIndexOverride) || 0) : s.stageIndex)
    );
    const prog = ensureMountainProgressSlot(s, g, targetIdx);
    const prevStars = prog.stars;
    const ratio = firstTryCorrect / total;

    // 1회 등반 판정표
    let tier = 'retry';
    let baseStars = 0;
    let tierBonusCash = 0;
    let baseBoxes = 0;

    if (firstTryCorrect >= total) {
      tier = 'perfect';
      baseStars = 1.5;
      tierBonusCash = 35;
      baseBoxes = 2;
    } else if (firstTryCorrect >= 13 || (total < 15 && ratio >= 0.86)) {
      tier = 'great';
      baseStars = 1.0;
      tierBonusCash = 25;
      baseBoxes = 1;
    } else if (firstTryCorrect >= 10 || (total < 15 && ratio > 0.6)) {
      tier = 'good';
      baseStars = 0.5;
      tierBonusCash = 10;
      baseBoxes = 1;
    } else {
      tier = 'retry';
      baseStars = 0;
      tierBonusCash = 0;
      baseBoxes = 0;
    }

    // 일일 피크 속도 조절 (하루 3회까지 별 100% + 상자 지급, 4회차부터 별 0.5배 + 상자 0)
    const daily = getDailyMountainClears();
    const isDailyPeak = daily.count < 3;
    const earnedStars = isDailyPeak ? baseStars : Math.round(baseStars * 0.5 * 100) / 100;
    const earnedBoxes = isDailyPeak ? baseBoxes : 0;
    s.dailyMountainClears = { date: daily.date, count: daily.count + 1 };

    const newStars = Math.min(3.0, Math.round((prevStars + earnedStars) * 100) / 100);
    prog.stars = newStars;

    // 연속 실패 추적 & 하강 조건 완화 (stars === 0 상태에서 연속 2회 RETRY 시에만 하강)
    let outcome = 'stay';
    let unlockedNext = false;
    let newlyMastered = false;
    let masterBonusCash = 0;
    let masterBonusBoxes = 0;

    if (tier === 'retry') {
      prog.failStreak = (prog.failStreak || 0) + 1;
      if (prog.stars === 0 && prog.failStreak >= 2 && targetIdx > 0) {
        prog.failStreak = 0;
        s.stageIndex = targetIdx - 1;
        outcome = 'down';
      }
    } else {
      prog.failStreak = 0;
    }

    // 2.0별 이상 달성 시 다음 단계 해금
    if (prevStars < 2.0 && newStars >= 2.0) {
      if (targetIdx < stagesList.length - 1) {
        unlockedNext = true;
        if (s.stageIndex <= targetIdx) {
          s.stageIndex = targetIdx + 1;
        }
        outcome = 'up';
      }
    }

    // 3.0별 최초 달성 시 마스터 졸업 보너스 (+100 캐쉬 + 보물상자 2개)
    if (!prog.mastered && newStars >= 3.0) {
      prog.mastered = true;
      newlyMastered = true;
      masterBonusCash = 100;
      masterBonusBoxes = 2;
      outcome = 'master';
    }

    const totalBonusCash = tierBonusCash + masterBonusCash;
    const totalBoxes = earnedBoxes + masterBonusBoxes;

    s.cash += totalBonusCash;
    s.pendingBoxes += totalBoxes;
    s.stageIndexByGrade = s.stageIndexByGrade || { 1: 0, 2: 0 };
    s.stageIndexByGrade[g] = s.stageIndex;
    s.maxStageIndex = Math.max(s.maxStageIndex, s.stageIndex);
    s.dungeonClears += 1;
    s.totalSolved += total;
    s.dungeonCycle = s.dungeonCycle || { mountain: 0, desert: 0 };
    s.dungeonCycle.mountain = (((Math.floor(Number(s.dungeonCycle.mountain) || 0) + 1) % 3) + 3) % 3;
    s.activeDungeon = null; // 클리어 완료 → 다음 입장 시 새 랜덤 문제 생성
    save();

    return {
      outcome: outcome,
      tier: tier,
      prevStars: prevStars,
      newStars: newStars,
      earnedStars: earnedStars,
      isDailyPeak: isDailyPeak,
      dailyClearCount: s.dailyMountainClears.count,
      unlockedNext: unlockedNext,
      newlyMastered: newlyMastered,
      tierBonusCash: tierBonusCash,
      masterBonusCash: masterBonusCash,
      levelUpBonus: totalBonusCash,
      earnedBoxes: earnedBoxes,
      masterBonusBoxes: masterBonusBoxes,
      totalBoxes: totalBoxes,
      prevStage: WorldApp.stages.getStage(g, targetIdx),
      nextStage: WorldApp.stages.getStage(g, s.stageIndex),
      pendingBoxes: s.pendingBoxes
    };
  }

  /* ===================== 게시판 3문제 신기록(타임 어택) 모드 ===================== */
  function applyTimeAttackResult(grade, stageIndex, elapsedSec, isAllCorrect) {
    const s = get();
    const g = Number(grade) === 2 ? 2 : (s.grade === 2 ? 2 : 1);
    const stagesList = WorldApp.stages.getStages(g);
    const idx = Math.max(0, Math.min(stagesList.length - 1, Math.floor(Number(stageIndex) || 0)));
    const prog = ensureMountainProgressSlot(s, g, idx);
    const prevBest = prog.bestRecordSec;

    if (!isAllCorrect) {
      return {
        resultType: 'fail',
        elapsedSec: Math.max(0, Math.round((Number(elapsedSec) || 0) * 100) / 100),
        prevBest: prevBest,
        bestRecordSec: prevBest,
        diffSec: null,
        cashGain: 0,
        boxGain: 0,
        stage: WorldApp.stages.getStage(g, idx),
        pendingBoxes: s.pendingBoxes
      };
    }

    const sec = Math.max(0.01, Math.round((Number(elapsedSec) || 0.01) * 100) / 100);
    let resultType = 'normal';
    let cashGain = 0;
    let boxGain = 0;
    let diffSec = null;

    if (prevBest === null) {
      resultType = 'first';
      prog.bestRecordSec = sec;
      cashGain = 30;
    } else if (sec < prevBest) {
      resultType = 'record';
      diffSec = Math.round((prevBest - sec) * 100) / 100;
      prog.bestRecordSec = sec;
      cashGain = 100;
      boxGain = 1;
    } else if (sec - prevBest <= 1.0) {
      resultType = 'close';
      diffSec = Math.round((sec - prevBest) * 100) / 100;
      cashGain = 15;
    } else {
      resultType = 'normal';
      diffSec = Math.round((sec - prevBest) * 100) / 100;
    }

    if (cashGain > 0) s.cash += cashGain;
    if (boxGain > 0) s.pendingBoxes += boxGain;
    s.totalSolved += 3;
    save();

    return {
      resultType: resultType,
      elapsedSec: sec,
      prevBest: prevBest,
      bestRecordSec: prog.bestRecordSec,
      diffSec: diffSec,
      cashGain: cashGain,
      boxGain: boxGain,
      stage: WorldApp.stages.getStage(g, idx),
      pendingBoxes: s.pendingBoxes
    };
  }

  /* ===================== 사막 던전 (난이도 변경 없음 · 클리어 보상 상자 없음) ===================== */
  function getDesertSeenIds() {
    const s = get();
    return Array.isArray(s.desertSeenIds) ? s.desertSeenIds.slice() : [];
  }

  function recordDesertSeenIds(ids, resetBeforeAdd) {
    const s = get();
    const base = resetBeforeAdd ? [] : (Array.isArray(s.desertSeenIds) ? s.desertSeenIds : []);
    s.desertSeenIds = uniq(base.concat(ids || []));
    save();
  }

  function applyDesertClear(correctCount, totalQuestions) {
    const s = get();
    const total = Math.max(1, Number(totalQuestions) || DUNGEON_QUESTION_COUNT);
    s.totalSolved += total;
    s.dungeonCycle = s.dungeonCycle || { mountain: 0, desert: 0 };
    s.dungeonCycle.desert = (((Math.floor(Number(s.dungeonCycle.desert) || 0) + 1) % 3) + 3) % 3;
    save();
    return {
      correctCount: Math.max(0, Number(correctCount) || 0),
      totalQuestions: total
    };
  }

  /* ===================== 보유 무기 / 구매 / 장착 / 벗기기 ===================== */
  function getOwnedWeapons() {
    const s = get();
    const data = global.MythRPG && global.MythRPG.data;
    if (!data) return [];
    return s.unlockedItems
      .map(function (id) { return data.getItem(id); })
      .filter(function (it) { return it && it.slot === 'weapon'; });
  }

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
      sync3DUnequipRuntime();
      return { ok: true, entry: hero, price: price };
    } else {
      const item = data.getItem(id);
      if (!item) return { ok: false, reason: '존재하지 않는 아이템' };
      if (s.unlockedItems.includes(id)) return { ok: false, reason: '이미 보유 중' };
      const price = getItemPrice(item.rarity);
      if (s.cash < price) return { ok: false, reason: '캐쉬가 부족해요!' };
      s.cash -= price;
      s.unlockedItems.push(id);
      if (item.slot === 'weapon') { s.equipped.weaponId = id; s.unequipped.weapon = false; }
      else if (item.slot === 'helmet') { s.equipped.helmetId = id; s.unequipped.helmet = false; }
      else if (item.slot === 'outfit') { s.equipped.outfitId = id; s.unequipped.outfit = false; }
      save();
      sync3DUnequipRuntime();
      return { ok: true, entry: item, price: price };
    }
  }

  function equip(slot, id) {
    const s = get();
    if (slot === 'hero') {
      if (!s.unlockedHeroes.includes(id)) return false;
      s.equipped.heroId = id;
    } else if (slot === 'weapon') {
      if (id === null) {
        s.unequipped.weapon = true;
      } else {
        if (!s.unlockedItems.includes(id)) return false;
        s.equipped.weaponId = id;
        s.unequipped.weapon = false;
      }
    } else if (slot === 'helmet') {
      if (id === null) {
        s.unequipped.helmet = true;
      } else {
        if (!s.unlockedItems.includes(id)) return false;
        s.equipped.helmetId = id;
        s.unequipped.helmet = false;
      }
    } else if (slot === 'outfit') {
      if (id === null) {
        s.unequipped.outfit = true;
      } else {
        if (!s.unlockedItems.includes(id)) return false;
        s.equipped.outfitId = id;
        s.unequipped.outfit = false;
      }
    }
    save();
    sync3DUnequipRuntime();
    return true;
  }

  function toggleUnequip(slot) {
    const s = get();
    if (slot !== 'helmet' && slot !== 'outfit' && slot !== 'weapon') return false;
    s.unequipped[slot] = !s.unequipped[slot];
    save();
    sync3DUnequipRuntime();
    return s.unequipped[slot];
  }

  /* ===================== A안 통합 보상 상자 (캐쉬 65% : 아이템 35%, 5회 천장) ===================== */
  function openRewardBox() {
    const s = get();
    const data = global.MythRPG && global.MythRPG.data;
    if (!data || s.pendingBoxes <= 0) return null;

    s.pendingBoxes -= 1;

    // 4연속 캐쉬였다면 5회차 아이템 100% 확정!
    const forceItem = s.cashMissStreak >= 4;
    const masterRoll = Math.random() * 100;
    const isItemDrop = forceItem || masterRoll >= 65;

    // (1) 캐쉬 당첨 (65% 구간: +30[40%], +60[18%], +120[7%])
    if (!isItemDrop) {
      s.cashMissStreak += 1;
      let cashGain = 30;
      let cashTierLabel = '소박한 캐쉬 주머니';
      let cashColor = '#0EA5E9';
      if (masterRoll < 40) {
        cashGain = 30;
        cashTierLabel = '반짝 캐쉬 주머니';
        cashColor = '#0EA5E9';
      } else if (masterRoll < 58) {
        cashGain = 60;
        cashTierLabel = '두둑한 보물 주머니';
        cashColor = '#8B5CF6';
      } else {
        cashGain = 120;
        cashTierLabel = '대박 황금 주머니!';
        cashColor = '#F59E0B';
      }
      s.cash += cashGain;
      save();
      return {
        rewardType: 'cash',
        cashAmount: cashGain,
        title: cashTierLabel,
        color: cashColor,
        cashMissStreak: s.cashMissStreak,
        remainingBoxes: s.pendingBoxes
      };
    }

    // (2) 아이템 당첨 (35% 구간 내부 비중: 일반 20 / 희귀 10 / 영웅 4 / 전설 1)
    s.cashMissStreak = 0;
    const rRoll = Math.random() * 35;
    let rarity = 'common';
    if (rRoll < 1) rarity = 'legendary';
    else if (rRoll < 5) rarity = 'epic';
    else if (rRoll < 15) rarity = 'rare';
    else rarity = 'common';

    const heroes = (data.HEROES || [])
      .filter(function (h) { return h.id !== 'apollo_kid' && h.rarity === rarity; })
      .map(function (h) { return { kind: 'hero', slot: 'hero', slotLabel: '영웅', id: h.id, name: h.name, rarity: h.rarity }; });

    const items = (data.ITEMS || [])
      .filter(function (it) { return it.id !== 'weapon_wood' && it.rarity === rarity; })
      .map(function (it) { return { kind: 'item', slot: it.slot, slotLabel: it.slotLabel, id: it.id, name: it.name, rarity: it.rarity }; });

    let pool = heroes.concat(items);
    if (!pool.length) {
      pool = (data.ITEMS || []).map(function (it) {
        return { kind: 'item', slot: it.slot, slotLabel: it.slotLabel, id: it.id, name: it.name, rarity: it.rarity };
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
      rewardType: 'item',
      pityTriggered: forceItem,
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

  /* ===================== 부모님 관리 기능 (단계수정 / 초기화 / 전체개방 / 스냅샷 저장·복원) ===================== */
  function getGradeStageIndex(grade) {
    const g = Number(grade) === 2 ? 2 : 1;
    const s = get();
    if (s.grade === g) return s.stageIndex;
    return Math.max(0, Number((s.stageIndexByGrade && s.stageIndexByGrade[g]) || 0));
  }

  function setGradeStageIndex(grade, idx) {
    const g = Number(grade) === 2 ? 2 : 1;
    const list = WorldApp.stages.getStages(g);
    const clamped = Math.max(0, Math.min(list.length - 1, Math.floor(Number(idx) || 0)));
    const s = get();
    s.stageIndexByGrade = s.stageIndexByGrade || { 1: 0, 2: 0 };
    s.stageIndexByGrade[g] = clamped;
    if (s.grade === g) {
      if (s.stageIndex !== clamped) {
        s.stageIndex = clamped;
        s.maxStageIndex = Math.max(s.maxStageIndex, clamped);
        s.activeDungeon = null; // 단계가 바뀌면 이전 단계 진행 중 던전 초기화
      }
    }
    save();
    return clamped;
  }

  function unlockAllEquipment() {
    const s = get();
    const data = global.MythRPG && global.MythRPG.data;
    if (!data) return false;
    s.unlockedHeroes = uniq((data.HEROES || []).map(function (h) { return h.id; }));
    s.unlockedItems = uniq((data.ITEMS || []).map(function (it) { return it.id; }));
    save();
    return true;
  }

  function resetEquipmentOnly() {
    const s = get();
    s.cash = 0;
    s.pendingBoxes = 0;
    s.cashMissStreak = 0;
    s.unlockedHeroes = ['apollo_kid'];
    s.unlockedItems = ['weapon_wood'];
    s.equipped = { heroId: 'apollo_kid', helmetId: null, outfitId: null, weaponId: 'weapon_wood' };
    s.unequipped = { helmet: false, outfit: false, weapon: false };
    save();
    sync3DUnequipRuntime();
    return s;
  }

  function saveSnapshot() {
    save();
    const profilesData = {};
    profilesList.forEach(function (m) {
      profilesData[m.id] = m.id === activeProfileId ? clone(get()) : loadProfileById(m.id);
    });
    const snap = {
      version: 3,
      savedAt: Date.now(),
      activeProfileId: activeProfileId,
      profilesList: clone(profilesList),
      profilesData: profilesData
    };
    try {
      global.localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(snap));
    } catch (_) {}
    return snap;
  }

  function getSnapshotMeta() {
    try {
      const raw = global.localStorage.getItem(SNAPSHOT_KEY);
      if (!raw) return null;
      const snap = JSON.parse(raw);
      return snap && snap.savedAt ? snap : null;
    } catch (_) {
      return null;
    }
  }

  function restoreSnapshot() {
    const snap = getSnapshotMeta();
    if (!snap) return false;
    if (snap.version === 3 && Array.isArray(snap.profilesList) && snap.profilesData) {
      profilesList = clone(snap.profilesList);
      saveProfilesList();
      profilesList.forEach(function (m) {
        if (snap.profilesData[m.id]) {
          saveProfileById(m.id, snap.profilesData[m.id]);
        }
      });
      activeProfileId = snap.activeProfileId || (profilesList[0] && profilesList[0].id) || 'p1';
      profile = loadProfileById(activeProfileId);
      save();
      sync3DUnequipRuntime();
      return true;
    }
    // 구버전(v2) 스냅샷 호환 복원
    if (snap.g1 && snap.g2) {
      saveProfileById('p1', snap.g1);
      saveProfileById('p2', snap.g2);
      activeProfileId = snap.activeGrade === 2 ? 'p2' : 'p1';
      profile = loadProfileById(activeProfileId);
      save();
      sync3DUnequipRuntime();
      return true;
    }
    return false;
  }

  function updateSettings(patch) {
    const s = get();
    Object.assign(s.settings, patch || {});
    save();
    return s.settings;
  }

  WorldApp.state = {
    DUNGEON_QUESTION_COUNT: DUNGEON_QUESTION_COUNT,
    CASH_PER_QUESTION: CASH_PER_QUESTION,
    LEVEL_UP_BONUS_CASH: LEVEL_UP_BONUS_CASH,
    RARITY_ECONOMY: RARITY_ECONOMY,
    init: init,
    get: get,
    save: save,
    getProfiles: getProfiles,
    getActiveProfileId: getActiveProfileId,
    getProfileName: getProfileName,
    switchProfile: switchProfile,
    renameProfile: renameProfile,
    getGrade: getGrade,
    setGrade: setGrade,
    getRarityInfo: getRarityInfo,
    getItemPrice: getItemPrice,
    getWeaponHitsByRarity: getWeaponHitsByRarity,
    getWeaponMiningHits: getWeaponMiningHits,
    getWeaponAttackByRarity: getWeaponAttackByRarity,
    getWeaponAttackPower: getWeaponAttackPower,
    getDungeonWaveType: getDungeonWaveType,
    calcQuestionCash: calcQuestionCash,
    addCash: addCash,
    spendCash: spendCash,
    isMyHomeUnlocked: isMyHomeUnlocked,
    setMyHomeUnlocked: setMyHomeUnlocked,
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
    getActiveDungeon: getActiveDungeon,
    saveActiveDungeon: saveActiveDungeon,
    saveActiveDungeonForProfile: saveActiveDungeonForProfile,
    clearActiveDungeon: clearActiveDungeon,
    getMountainProgress: getMountainProgress,
    getDailyMountainClears: getDailyMountainClears,
    getUnlockedMountainStageCount: getUnlockedMountainStageCount,
    isMountainStageUnlocked: isMountainStageUnlocked,
    applyDungeonClear: applyDungeonClear,
    applyTimeAttackResult: applyTimeAttackResult,
    getDesertSeenIds: getDesertSeenIds,
    recordDesertSeenIds: recordDesertSeenIds,
    applyDesertClear: applyDesertClear,
    getOwnedWeapons: getOwnedWeapons,
    buyEntry: buyEntry,
    equip: equip,
    toggleUnequip: toggleUnequip,
    sync3DUnequipRuntime: sync3DUnequipRuntime,
    openRewardBox: openRewardBox,
    getGradeStageIndex: getGradeStageIndex,
    setGradeStageIndex: setGradeStageIndex,
    unlockAllEquipment: unlockAllEquipment,
    resetEquipmentOnly: resetEquipmentOnly,
    saveSnapshot: saveSnapshot,
    getSnapshotMeta: getSnapshotMeta,
    restoreSnapshot: restoreSnapshot,
    updateSettings: updateSettings
  };
})(window);
