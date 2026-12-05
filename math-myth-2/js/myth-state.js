/* =========================================================
   js/myth-state.js · localStorage(math_bank_2_myth_rpg_v1) + 가챠(4중 안전장치) + 제작소 + 진도
   + 오답노트 유형당 1개 · 최대 8개 제한 및 기존 오답 자동 정리
   ========================================================= */
(function (global) {
  'use strict';
  const MythRPG = (global.MythRPG = global.MythRPG || {});

  const STORE_KEY = 'math_bank_2_myth_rpg_v1';
  const SESSION_KEY = 'math_bank_2_myth_session_v1';
  const PAUSED_BATTLE_KEY = 'math_bank_2_myth_paused_battle_v1';
  const SESSION_MAX_AGE_MS = 24 * 60 * 60 * 1000;
  const MAX_WRONG_NOTES = 8;

  const DEFAULT_STATE = {
    version: 1,
    updatedAt: 0,
    progress: {
      semester: '2-1',
      unit: '2-1-u1',
      lesson: '2-1-u1-l1',
      dailyStars: 0,
      questionsPerDay: 8,
      lessonStars: {}, // lessonId -> 0..3
      clearedLessons: [], // [lessonId...]
      clearedUnits: [], // [unitId...]
      totalMissions: 0,
      totalSolved: 0,
      wrongNotes: [] // 유형당 1개 · 최대 8개
    },
    collection: {
      unlockedHeroes: ['apollo_kid'],
      unlockedItems: ['helm_trainee', 'armor_trainee', 'weapon_wood'],
      claimedSets: [],
      starShards: 0,
      boxPityCount: 0, // 0..4 (4에서 열면 5회차 확정 천장!)
      pendingBoxes: [] // ['wood' | 'gold', ...]
    },
    equipped: {
      heroId: 'apollo_kid',
      helmetId: 'helm_trainee',
      outfitId: 'armor_trainee',
      weaponId: 'weapon_wood'
    },
    settings: {
      playerName: '올림포스 탐험가',
      muted: false,
      autoRead: true,
      orientationPref: 'auto' // 'auto' | 'portrait' | 'landscape'
    }
  };

  let state = null;

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function uniq(arr) {
    const out = [];
    const seen = {};
    (arr || []).forEach(function (v) {
      if (v && !seen[v]) { seen[v] = true; out.push(v); }
    });
    return out;
  }

  function getWrongTypeKey(entry) {
    if (!entry) return '';
    if (entry.templateId) return 'tpl:' + entry.templateId;
    if (entry.question && entry.question.templateId) return 'tpl:' + entry.question.templateId;
    return entry.key || entry.fp || entry.prompt || '';
  }

  function normalizeWrongNotes(list) {
    if (!Array.isArray(list)) return [];
    const out = [];
    const seen = {};
    for (let i = 0; i < list.length; i++) {
      const w = list[i];
      if (!w) continue;
      const tk = getWrongTypeKey(w);
      if (tk && seen[tk]) continue;
      if (tk) seen[tk] = true;
      out.push(w);
      if (out.length >= MAX_WRONG_NOTES) break;
    }
    return out;
  }

  function load() {
    try {
      const raw = global.localStorage.getItem(STORE_KEY);
      if (!raw) {
        state = clone(DEFAULT_STATE);
        return state;
      }
      const parsed = JSON.parse(raw);
      state = clone(DEFAULT_STATE);
      if (parsed && typeof parsed === 'object') {
        state.updatedAt = Number(parsed.updatedAt) || 0;
        Object.assign(state.progress, parsed.progress || {});
        Object.assign(state.collection, parsed.collection || {});
        Object.assign(state.equipped, parsed.equipped || {});
        Object.assign(state.settings, parsed.settings || {});
      }
      state.progress.questionsPerDay = Math.max(4, Math.min(12, Math.floor(Number(state.progress.questionsPerDay) || 8)));
      if (!state.progress.lessonStars || typeof state.progress.lessonStars !== 'object') state.progress.lessonStars = {};
      state.progress.clearedLessons = uniq(state.progress.clearedLessons);
      state.progress.clearedUnits = uniq(state.progress.clearedUnits);
      state.progress.wrongNotes = normalizeWrongNotes(state.progress.wrongNotes);
      state.collection.unlockedHeroes = uniq(['apollo_kid'].concat(state.collection.unlockedHeroes || []));
      state.collection.unlockedItems = uniq(['helm_trainee', 'armor_trainee', 'weapon_wood'].concat(state.collection.unlockedItems || []));
      state.collection.claimedSets = uniq(state.collection.claimedSets);
      state.collection.starShards = Math.max(0, Math.floor(Number(state.collection.starShards) || 0));
      state.collection.boxPityCount = Math.max(0, Math.min(9, Math.floor(Number(state.collection.boxPityCount) || 0)));
      if (!Array.isArray(state.collection.pendingBoxes)) state.collection.pendingBoxes = [];
      state.progress.dailyStars = Number(state.progress.lessonStars[state.progress.lesson] || 0);
      return state;
    } catch (_) {
      state = clone(DEFAULT_STATE);
      return state;
    }
  }

  function save(opts) {
    opts = opts || {};
    if (state && !opts.preserveTimestamp) {
      state.updatedAt = Date.now();
    }
    try {
      global.localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (_) {}
    if (!opts.skipSync && MythRPG.sync && typeof MythRPG.sync.notifyLocalChange === 'function') {
      MythRPG.sync.notifyLocalChange();
    }
  }

  function get() {
    if (!state) load();
    return state;
  }

  function getLessonStars(lessonId) {
    const s = get();
    return Math.max(0, Math.min(3, Number(s.progress.lessonStars[lessonId] || 0)));
  }

  function isLessonCleared(lessonId) {
    const s = get();
    return s.progress.clearedLessons.indexOf(lessonId) >= 0 || getLessonStars(lessonId) >= 3;
  }

  function isUnitCleared(unitId) {
    const s = get();
    return s.progress.clearedUnits.indexOf(unitId) >= 0;
  }

  function getUnitLessons(unitId) {
    const u = global.MathBank && global.MathBank.curriculum ? global.MathBank.curriculum.getUnit(unitId) : null;
    return (u && u.lessons) ? u.lessons : [];
  }

  function isBossLesson(unitId, lessonId) {
    const lessons = getUnitLessons(unitId);
    if (!lessons.length) return false;
    return lessons[lessons.length - 1].id === lessonId;
  }

  function getUnitWrongCount(unitId) {
    const s = get();
    return (s.progress.wrongNotes || []).filter(function (w) { return w && w.unitId === unitId; }).length;
  }

  function isUnitUnlocked(unitId) {
    const order = (MythRPG.data && MythRPG.data.UNIT_ORDER) || [];
    const idx = order.indexOf(unitId);
    if (idx <= 0) return true;
    return isUnitCleared(order[idx - 1]);
  }

  function isLessonUnlocked(unitId, lessonId) {
    if (!isUnitUnlocked(unitId)) {
      return { unlocked: false, reason: 'unit_locked', wrongCount: 0 };
    }
    const lessons = getUnitLessons(unitId);
    const idx = lessons.findIndex(function (l) { return l.id === lessonId; });
    if (idx > 0 && !isLessonCleared(lessons[idx - 1].id)) {
      return { unlocked: false, reason: 'prev_lesson', wrongCount: 0 };
    }
    if (isBossLesson(unitId, lessonId)) {
      const wc = getUnitWrongCount(unitId);
      if (wc > 0) {
        return { unlocked: false, reason: 'wrong_notes', wrongCount: wc };
      }
    }
    return { unlocked: true, reason: null, wrongCount: 0 };
  }

  function getNextLessonTarget(unitId, lessonId) {
    const lessons = getUnitLessons(unitId);
    const idx = lessons.findIndex(function (l) { return l.id === lessonId; });
    if (idx >= 0 && idx < lessons.length - 1) {
      return {
        semester: unitId.slice(0, 3),
        unitId: unitId,
        lessonId: lessons[idx + 1].id,
        movedUnit: false
      };
    }
    const order = MythRPG.data.UNIT_ORDER;
    const uIdx = order.indexOf(unitId);
    if (uIdx >= 0 && uIdx < order.length - 1) {
      const nextUnitId = order[uIdx + 1];
      const nextLessons = getUnitLessons(nextUnitId);
      if (nextLessons.length) {
        return {
          semester: nextUnitId.slice(0, 3),
          unitId: nextUnitId,
          lessonId: nextLessons[0].id,
          movedUnit: true
        };
      }
    }
    return null;
  }

  function setSelection(unitId, lessonId) {
    const s = get();
    const lessons = getUnitLessons(unitId);
    let targetLessonId = lessonId;
    if (!targetLessonId || !lessons.some(function (l) { return l.id === targetLessonId; })) {
      const firstTodo = lessons.find(function (l) { return !isLessonCleared(l.id); });
      targetLessonId = firstTodo ? firstTodo.id : (lessons[0] ? lessons[0].id : '');
    }
    s.progress.semester = unitId.slice(0, 3);
    s.progress.unit = unitId;
    s.progress.lesson = targetLessonId;
    s.progress.dailyStars = getLessonStars(targetLessonId);
    save();
  }

  function setQuestionsPerDay(n) {
    const s = get();
    s.progress.questionsPerDay = Math.max(4, Math.min(12, Math.floor(Number(n) || 8)));
    save();
    return s.progress.questionsPerDay;
  }

  function updateSettings(patch) {
    const s = get();
    Object.assign(s.settings, patch || {});
    save();
  }

  function recordQuestionAttempt(isCorrect, q) {
    const s = get();
    s.progress.totalSolved = (s.progress.totalSolved || 0) + 1;
    if (!isCorrect && q) {
      const key = q.fp || (q.templateId + ':' + q.prompt);
      const entry = {
        id: 'mw_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        key: key,
        fp: q.fp || key,
        unitId: q.unitId || '',
        lessonId: q.lessonId || '',
        level: q.level || 1,
        templateId: q.templateId || '',
        prompt: q.prompt || '',
        answer: q.answer,
        answerUnit: q.answerUnit || '',
        explanation: q.explanation || '',
        question: q,
        addedAt: new Date().toISOString()
      };
      const newTypeKey = getWrongTypeKey(entry);
      const filtered = (s.progress.wrongNotes || []).filter(function (w) {
        if (!w) return false;
        if (w.key === key) return false;
        if (newTypeKey && getWrongTypeKey(w) === newTypeKey) return false;
        return true;
      });
      filtered.unshift(entry);
      s.progress.wrongNotes = normalizeWrongNotes(filtered);
    }
    save();
  }

  function removeWrongNote(idOrKey) {
    const s = get();
    s.progress.wrongNotes = (s.progress.wrongNotes || []).filter(function (w) {
      return w.id !== idOrKey && w.key !== idOrKey && w.fp !== idOrKey;
    });
    save();
  }

  /* 일일 미션(8문제) 완료 처리 → 75%(6/8) 이상 합격 시 별 점등(1~3) / 보스 황금상자 ×2, 미만 시 소량 별 조각만 지급 */
  function completeDailyMission(unitId, lessonId, missionInfo) {
    const s = get();
    const score = (missionInfo && typeof missionInfo.score === 'number') ? missionInfo.score : 100;
    const passed = score >= 75;
    const prevStars = getLessonStars(lessonId);
    const boss = isBossLesson(unitId, lessonId);

    if (!passed) {
      const effortShards = score >= 40 ? 2 : 1;
      s.collection.starShards += effortShards;
      save();
      return {
        unitId: unitId,
        lessonId: lessonId,
        passed: false,
        score: score,
        prevStars: prevStars,
        newStars: prevStars,
        wasAlreadyCleared: isLessonCleared(lessonId),
        brokeThrough: false,
        isBoss: boss,
        isFinalBoss: false,
        boxType: null,
        boxCount: 0,
        extraBoxes: 0,
        bonusShards: effortShards,
        unlockedHero: null,
        nextTarget: null
      };
    }

    const wasAlreadyCleared = isLessonCleared(lessonId);
    const nextStars = Math.min(3, prevStars + 1);
    s.progress.lessonStars[lessonId] = nextStars;
    s.progress.dailyStars = nextStars;
    s.progress.totalMissions = (s.progress.totalMissions || 0) + 1;

    const brokeThrough = !wasAlreadyCleared && nextStars >= 3;
    const isFinalBoss = boss && unitId === '2-2-u6';
    let boxType = wasAlreadyCleared ? null : 'wood';
    let boxCount = wasAlreadyCleared ? 0 : 1;
    let extraBoxes = 0;
    let bonusShards = wasAlreadyCleared ? 2 : 0;
    if (wasAlreadyCleared) {
      s.collection.starShards += bonusShards;
    }
    let nextTarget = null;

    if (brokeThrough) {
      if (s.progress.clearedLessons.indexOf(lessonId) < 0) {
        s.progress.clearedLessons.push(lessonId);
      }

      if (boss) {
        boxType = 'gold';
        boxCount = 2;
        extraBoxes = 1;
        bonusShards = 10;
        s.collection.starShards += bonusShards;
        s.collection.pendingBoxes.push('gold');
        if (s.progress.clearedUnits.indexOf(unitId) < 0) {
          s.progress.clearedUnits.push(unitId);
        }
      } else {
        bonusShards = 3;
        s.collection.starShards += bonusShards;
      }

      nextTarget = getNextLessonTarget(unitId, lessonId);
      if (nextTarget) {
        s.progress.semester = nextTarget.semester;
        s.progress.unit = nextTarget.unitId;
        s.progress.lesson = nextTarget.lessonId;
        s.progress.dailyStars = getLessonStars(nextTarget.lessonId);
      }
    }

    save();
    return {
      unitId: unitId,
      lessonId: lessonId,
      passed: true,
      score: score,
      prevStars: prevStars,
      newStars: nextStars,
      wasAlreadyCleared: wasAlreadyCleared,
      brokeThrough: brokeThrough,
      isBoss: boss,
      isFinalBoss: isFinalBoss,
      boxType: boxType,
      boxCount: boxCount,
      extraBoxes: extraBoxes,
      bonusShards: bonusShards,
      unlockedHero: null,
      nextTarget: nextTarget
    };
  }

  /* ===================== 4중 안전장치 통합 가챠 상자 (그리스 신 + 장비 함께 등장!) ===================== */
  function rollRarityByRates(rates) {
    const r = Math.random() * 100;
    let acc = 0;
    const order = ['common', 'rare', 'epic', 'legendary'];
    for (let i = 0; i < order.length; i++) {
      acc += Number(rates[order[i]] || 0);
      if (r < acc) return order[i];
    }
    return 'rare';
  }

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function openBox(boxType) {
    const s = get();
    const boxDef = MythRPG.data.BOX_TYPES[boxType] || MythRPG.data.BOX_TYPES.wood;
    const ownedItemSet = {};
    s.collection.unlockedItems.forEach(function (id) { ownedItemSet[id] = true; });
    const ownedHeroSet = {};
    s.collection.unlockedHeroes.forEach(function (id) { ownedHeroSet[id] = true; });

    const collectibleHeroes = MythRPG.data.getCollectibleHeroes();
    const nextPity = s.collection.boxPityCount + 1;
    const isPityHit = nextPity >= 10;

    let rewardType = 'item';
    let hero = null;
    let item = null;
    let rolledRarity = 'common';
    let pityTriggered = false;

    if (isPityHit) {
      pityTriggered = true;
      s.collection.boxPityCount = 0;

      const unownedHighHeroes = collectibleHeroes.filter(function (h) {
        return (h.rarity === 'epic' || h.rarity === 'legendary') && !ownedHeroSet[h.id];
      });
      const unownedHighItems = MythRPG.data.ITEMS.filter(function (it) {
        return (it.rarity === 'epic' || it.rarity === 'legendary') && !ownedItemSet[it.id];
      });

      const pickHeroOnPity =
        (unownedHighHeroes.length > 0 && unownedHighItems.length === 0) ||
        (unownedHighHeroes.length > 0 && unownedHighItems.length > 0 && Math.random() < Math.max(0.5, boxDef.heroChance || 0.35));

      if (pickHeroOnPity) {
        rewardType = 'hero';
        const legH = unownedHighHeroes.filter(function (h) { return h.rarity === 'legendary'; });
        const epicH = unownedHighHeroes.filter(function (h) { return h.rarity === 'epic'; });
        const pool = (legH.length && epicH.length) ? (Math.random() < 0.30 ? legH : epicH) : unownedHighHeroes;
        hero = pickRandom(pool);
        rolledRarity = hero.rarity;
      } else if (unownedHighItems.length > 0) {
        rewardType = 'item';
        const legI = unownedHighItems.filter(function (it) { return it.rarity === 'legendary'; });
        const epicI = unownedHighItems.filter(function (it) { return it.rarity === 'epic'; });
        const pool = (legI.length && epicI.length) ? (Math.random() < 0.28 ? legI : epicI) : unownedHighItems;
        item = pickRandom(pool);
        rolledRarity = item.rarity;
      } else {
        const anyUnownedHeroes = collectibleHeroes.filter(function (h) { return !ownedHeroSet[h.id]; });
        const anyUnownedItems = MythRPG.data.ITEMS.filter(function (it) { return !ownedItemSet[it.id]; });
        if (anyUnownedHeroes.length > 0 && (anyUnownedItems.length === 0 || Math.random() < 0.5)) {
          rewardType = 'hero';
          anyUnownedHeroes.sort(function (a, b) {
            return MythRPG.data.RARITIES[b.rarity].order - MythRPG.data.RARITIES[a.rarity].order;
          });
          const topOrder = MythRPG.data.RARITIES[anyUnownedHeroes[0].rarity].order;
          hero = pickRandom(anyUnownedHeroes.filter(function (h) { return MythRPG.data.RARITIES[h.rarity].order === topOrder; }));
          rolledRarity = hero.rarity;
        } else if (anyUnownedItems.length > 0) {
          rewardType = 'item';
          anyUnownedItems.sort(function (a, b) {
            return MythRPG.data.RARITIES[b.rarity].order - MythRPG.data.RARITIES[a.rarity].order;
          });
          const topOrder = MythRPG.data.RARITIES[anyUnownedItems[0].rarity].order;
          item = pickRandom(anyUnownedItems.filter(function (it) { return MythRPG.data.RARITIES[it.rarity].order === topOrder; }));
          rolledRarity = item.rarity;
        } else if (Math.random() < (boxDef.heroChance || 0.35)) {
          rewardType = 'hero';
          const highH = collectibleHeroes.filter(function (h) { return h.rarity === 'epic' || h.rarity === 'legendary'; });
          hero = pickRandom(highH.length ? highH : collectibleHeroes);
          rolledRarity = hero.rarity;
        } else {
          rewardType = 'item';
          const highI = MythRPG.data.ITEMS.filter(function (it) { return it.rarity === 'epic' || it.rarity === 'legendary'; });
          item = pickRandom(highI);
          rolledRarity = item.rarity;
        }
      }
    } else {
      s.collection.boxPityCount = nextPity;
      const heroRoll = Math.random() < (boxDef.heroChance || 0.30);

      if (heroRoll && collectibleHeroes.length > 0) {
        rewardType = 'hero';
        rolledRarity = rollRarityByRates(boxDef.heroRates || { common: 0, rare: 65, epic: 27, legendary: 8 });
        let poolAll = MythRPG.data.getHeroesByRarity(rolledRarity);
        if (!poolAll.length) poolAll = collectibleHeroes;
        const poolUnowned = poolAll.filter(function (h) { return !ownedHeroSet[h.id]; });

        if (poolUnowned.length > 0 && Math.random() < 0.82) {
          hero = pickRandom(poolUnowned);
        } else {
          hero = pickRandom(poolAll);
        }
        rolledRarity = hero.rarity;
      } else {
        rewardType = 'item';
        rolledRarity = rollRarityByRates(boxDef.rates);
        const poolAll = MythRPG.data.getItemsByRarity(rolledRarity);
        const poolUnowned = poolAll.filter(function (it) { return !ownedItemSet[it.id]; });

        if (poolUnowned.length > 0 && Math.random() < 0.80) {
          item = pickRandom(poolUnowned);
        } else {
          item = pickRandom(poolAll);
        }
        rolledRarity = item.rarity;
      }
    }

    let isDuplicate = false;
    let refundShards = 0;

    if (rewardType === 'hero' && hero) {
      isDuplicate = !!ownedHeroSet[hero.id];
      if (isDuplicate) {
        refundShards = MythRPG.data.RARITIES[hero.rarity].refund;
        s.collection.starShards += refundShards;
      } else {
        s.collection.unlockedHeroes.push(hero.id);
      }
    } else if (item) {
      isDuplicate = !!ownedItemSet[item.id];
      if (isDuplicate) {
        refundShards = MythRPG.data.RARITIES[item.rarity].refund;
        s.collection.starShards += refundShards;
      } else {
        s.collection.unlockedItems.push(item.id);
      }
    }

    save();
    return {
      boxType: boxDef.id,
      boxName: boxDef.name,
      rewardType: rewardType,
      hero: hero,
      item: item,
      rarity: MythRPG.data.RARITIES[rolledRarity] || MythRPG.data.RARITIES.rare,
      isNew: !isDuplicate,
      isDuplicate: isDuplicate,
      refundShards: refundShards,
      pityTriggered: pityTriggered,
      pityAfter: s.collection.boxPityCount
    };
  }

  function addPendingBox(boxType) {
    const s = get();
    s.collection.pendingBoxes.push(boxType === 'gold' ? 'gold' : 'wood');
    save();
  }

  function consumePendingBox(index) {
    const s = get();
    const idx = (index != null && index >= 0 && index < s.collection.pendingBoxes.length) ? index : 0;
    if (!s.collection.pendingBoxes.length) return null;
    const type = s.collection.pendingBoxes.splice(idx, 1)[0];
    save();
    return type;
  }

  function addStarShards(amount) {
    const s = get();
    s.collection.starShards += Math.max(0, Math.floor(Number(amount) || 0));
    save();
    return s.collection.starShards;
  }

  function craftItem(itemId) {
    const s = get();
    const item = MythRPG.data.getItem(itemId);
    if (!item) return { ok: false, reason: '존재하지 않는 장비예요.' };
    if (s.collection.unlockedItems.indexOf(itemId) >= 0) {
      return { ok: false, reason: '이미 보유한 장비예요.' };
    }
    const cost = MythRPG.data.RARITIES[item.rarity].craftCost;
    if (s.collection.starShards < cost) {
      return { ok: false, reason: '별 조각이 ' + (cost - s.collection.starShards) + '개 더 필요해요!' };
    }
    s.collection.starShards -= cost;
    s.collection.unlockedItems.push(itemId);
    save();
    return { ok: true, item: item, cost: cost, remainingShards: s.collection.starShards };
  }

  function craftHero(heroId) {
    const s = get();
    const hero = MythRPG.data.HERO_MAP[heroId];
    if (!hero) return { ok: false, reason: '존재하지 않는 그리스 신이에요.' };
    if (s.collection.unlockedHeroes.indexOf(heroId) >= 0) {
      return { ok: false, reason: '이미 함께하고 있는 신이에요.' };
    }
    const rar = MythRPG.data.RARITIES[hero.rarity] || MythRPG.data.RARITIES.rare;
    const cost = rar.heroCraftCost || rar.craftCost || 10;
    if (s.collection.starShards < cost) {
      return { ok: false, reason: '별 조각이 ' + (cost - s.collection.starShards) + '개 더 필요해요!' };
    }
    s.collection.starShards -= cost;
    s.collection.unlockedHeroes.push(heroId);
    save();
    return { ok: true, hero: hero, cost: cost, remainingShards: s.collection.starShards };
  }

  function getSetStatus(setId) {
    const s = get();
    const set = MythRPG.data.getSet(setId);
    if (!set) return { ownedCount: 0, complete: false, claimed: false, canClaim: false };
    const ids = [set.helmet.id, set.outfit.id, set.weapon.id];
    const ownedCount = ids.filter(function (id) {
      return s.collection.unlockedItems.indexOf(id) >= 0;
    }).length;
    const complete = ownedCount === 3;
    const claimed = s.collection.claimedSets.indexOf(setId) >= 0;
    return {
      ownedCount: ownedCount,
      complete: complete,
      claimed: claimed,
      canClaim: complete && !claimed
    };
  }

  function getClaimableSetCount() {
    return MythRPG.data.SETS.filter(function (set) {
      return getSetStatus(set.id).canClaim;
    }).length;
  }

  function claimSetReward(setId) {
    const s = get();
    const st = getSetStatus(setId);
    if (!st.canClaim) return { ok: false };
    const set = MythRPG.data.getSet(setId);
    s.collection.claimedSets.push(setId);
    if (set.reward.type === 'shards') {
      s.collection.starShards += set.reward.amount;
    } else if (set.reward.type === 'box') {
      for (let i = 0; i < (set.reward.amount || 1); i++) {
        s.collection.pendingBoxes.push(set.reward.boxType || 'wood');
      }
    }
    save();
    return { ok: true, set: set, reward: set.reward };
  }

  function equipItem(itemId) {
    const s = get();
    const item = MythRPG.data.getItem(itemId);
    if (!item) return false;
    if (s.collection.unlockedItems.indexOf(itemId) < 0) return false;
    if (item.slot === 'helmet') s.equipped.helmetId = item.id;
    else if (item.slot === 'outfit') s.equipped.outfitId = item.id;
    else if (item.slot === 'weapon') s.equipped.weaponId = item.id;
    save();
    return true;
  }

  function equipSet(setId) {
    const s = get();
    const set = MythRPG.data.getSet(setId);
    if (!set) return false;
    let changed = false;
    if (s.collection.unlockedItems.indexOf(set.helmet.id) >= 0) { s.equipped.helmetId = set.helmet.id; changed = true; }
    if (s.collection.unlockedItems.indexOf(set.outfit.id) >= 0) { s.equipped.outfitId = set.outfit.id; changed = true; }
    if (s.collection.unlockedItems.indexOf(set.weapon.id) >= 0) { s.equipped.weaponId = set.weapon.id; changed = true; }
    if (changed) save();
    return changed;
  }

  function equipHero(heroId) {
    const s = get();
    if (s.collection.unlockedHeroes.indexOf(heroId) < 0) return false;
    s.equipped.heroId = heroId;
    save();
    return true;
  }

  function exportJSON() {
    return JSON.stringify(get(), null, 2);
  }

  function importJSON(str) {
    const parsed = JSON.parse(str);
    if (!parsed || typeof parsed !== 'object' || !parsed.progress || !parsed.collection) {
      throw new Error('올바른 올림포스 모험 백업 파일이 아니에요.');
    }
    global.localStorage.setItem(STORE_KEY, JSON.stringify(parsed));
    return load();
  }

  function saveSession(snap) {
    try {
      const payload = Object.assign({}, snap || {}, { savedAt: Date.now() });
      global.localStorage.setItem(SESSION_KEY, JSON.stringify(payload));
    } catch (_) {}
  }

  function loadSession() {
    try {
      const raw = global.localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return null;
      if (parsed.savedAt && (Date.now() - parsed.savedAt) > SESSION_MAX_AGE_MS) {
        clearSession();
        return null;
      }
      return parsed;
    } catch (_) {
      return null;
    }
  }

  function clearSession() {
    try { global.localStorage.removeItem(SESSION_KEY); } catch (_) {}
  }

  function savePausedBattle(snap, opts) {
    try {
      if (!snap || !snap.roundSet || !Array.isArray(snap.roundSet.questions) || !snap.roundSet.questions.length) {
        clearPausedBattle(opts);
        return;
      }
      const payload = Object.assign({}, snap, { savedAt: (opts && opts.preserveTimestamp && snap.savedAt) ? snap.savedAt : Date.now() });
      global.localStorage.setItem(PAUSED_BATTLE_KEY, JSON.stringify(payload));
      if (!(opts && opts.skipSync) && MythRPG.sync && typeof MythRPG.sync.notifyLocalChange === 'function') {
        MythRPG.sync.notifyLocalChange();
      }
    } catch (_) {}
  }

  function loadPausedBattle() {
    try {
      const raw = global.localStorage.getItem(PAUSED_BATTLE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.roundSet || !Array.isArray(parsed.roundSet.questions)) return null;
      if (!parsed.roundSet.questions.length || Number(parsed.idx) >= parsed.roundSet.questions.length) {
        clearPausedBattle({ skipSync: true });
        return null;
      }
      if (parsed.savedAt && (Date.now() - parsed.savedAt) > SESSION_MAX_AGE_MS) {
        clearPausedBattle({ skipSync: true });
        return null;
      }
      return parsed;
    } catch (_) {
      return null;
    }
  }

  function clearPausedBattle(opts) {
    try { global.localStorage.removeItem(PAUSED_BATTLE_KEY); } catch (_) {}
    if (!(opts && opts.skipSync) && MythRPG.sync && typeof MythRPG.sync.notifyLocalChange === 'function') {
      MythRPG.sync.notifyLocalChange();
    }
  }

  function isFreshState(targetState) {
    const s = targetState || get();
    if (!s || !s.progress || !s.collection) return true;
    const starKeys = Object.keys(s.progress.lessonStars || {}).filter(function (k) {
      return Number(s.progress.lessonStars[k]) > 0;
    });
    return (
      starKeys.length === 0 &&
      (s.progress.totalMissions || 0) === 0 &&
      (s.progress.totalSolved || 0) === 0 &&
      (s.progress.wrongNotes || []).length === 0 &&
      (s.collection.starShards || 0) === 0 &&
      (s.collection.unlockedHeroes || []).length <= 1 &&
      (s.collection.unlockedItems || []).length <= 3 &&
      (s.collection.pendingBoxes || []).length === 0
    );
  }

  function getCloudSnapshot() {
    const s = clone(get());
    const paused = loadPausedBattle();
    const ts = Math.max(Number(s.updatedAt) || 0, Number(paused && paused.savedAt) || 0);
    return {
      schema: 'olympus-math-sync-v1',
      storeKey: (MythRPG.state && MythRPG.state.STORE_KEY) || STORE_KEY,
      updatedAt: ts,
      device: (global.innerWidth || 0) + 'x' + (global.innerHeight || 0),
      state: s,
      pausedBattle: paused || null
    };
  }

  function applyCloudSnapshot(payload) {
    if (!payload || typeof payload !== 'object' || !payload.state) {
      throw new Error('클라우드 저장 데이터 형식이 올바르지 않아요.');
    }
    const cloudState = clone(payload.state);
    const ts = Number(payload.updatedAt) || Number(cloudState.updatedAt) || Date.now();
    cloudState.updatedAt = ts;
    if (MythRPG.state && typeof MythRPG.state.importJSON === 'function') {
      MythRPG.state.importJSON(JSON.stringify(cloudState));
    } else {
      importJSON(JSON.stringify(cloudState));
    }
    const cur = get();
    cur.updatedAt = ts;
    save({ preserveTimestamp: true, skipSync: true });
    if (payload.pausedBattle && payload.pausedBattle.roundSet && Array.isArray(payload.pausedBattle.roundSet.questions)) {
      savePausedBattle(payload.pausedBattle, { preserveTimestamp: true, skipSync: true });
    } else {
      clearPausedBattle({ skipSync: true });
    }
    return cur;
  }

  function resetAll() {
    state = clone(DEFAULT_STATE);
    clearSession();
    clearPausedBattle();
    save();
    return state;
  }

  function unlockAllForTest() {
    const s = get();
    s.collection.unlockedHeroes = MythRPG.data.HEROES.map(function (h) { return h.id; });
    s.collection.unlockedItems = MythRPG.data.ITEMS.map(function (it) { return it.id; });
    s.collection.starShards = Math.max(s.collection.starShards, 100);
    save();
    return s;
  }

  function addSampleWrongNote() {
    const s = get();
    const unitId = s.progress.unit || '2-1-u1';
    const lessonId = s.progress.lesson || '2-1-u1-l1';
    let q = null;
    try {
      if (global.MathBank && global.MathBank.engine) {
        const rs = global.MathBank.engine.buildMixedLessonSet({
          unitId: unitId,
          lessonId: lessonId,
          counts: { 1: 1, 2: 0, 3: 0, 4: 0 }
        });
        q = rs && rs.questions && rs.questions[0];
      }
    } catch (_) {}
    if (!q) {
      q = {
        fp: 'sample_wrong_' + Date.now(),
        unitId: unitId,
        lessonId: lessonId,
        level: 1,
        templateId: 'sample',
        prompt: '80보다 얼마만큼 더 큰 수가 100일까요?',
        answer: '20',
        inputType: 'keypad',
        hints: ['80에서 10씩 세어 보세요.']
      };
    } else {
      q = Object.assign({}, q, { fp: (q.fp || 'sw') + '_' + Date.now() });
    }
    recordQuestionAttempt(false, q);
    return s.progress.wrongNotes.length;
  }

  load();

  MythRPG.state = {
    STORE_KEY: STORE_KEY,
    get: get,
    save: save,
    saveSession: saveSession,
    loadSession: loadSession,
    clearSession: clearSession,
    savePausedBattle: savePausedBattle,
    loadPausedBattle: loadPausedBattle,
    clearPausedBattle: clearPausedBattle,
    getLessonStars: getLessonStars,
    isLessonCleared: isLessonCleared,
    isUnitCleared: isUnitCleared,
    getUnitLessons: getUnitLessons,
    isBossLesson: isBossLesson,
    getUnitWrongCount: getUnitWrongCount,
    isUnitUnlocked: isUnitUnlocked,
    isLessonUnlocked: isLessonUnlocked,
    getNextLessonTarget: getNextLessonTarget,
    setSelection: setSelection,
    setQuestionsPerDay: setQuestionsPerDay,
    updateSettings: updateSettings,
    recordQuestionAttempt: recordQuestionAttempt,
    removeWrongNote: removeWrongNote,
    completeDailyMission: completeDailyMission,
    openBox: openBox,
    addPendingBox: addPendingBox,
    consumePendingBox: consumePendingBox,
    addStarShards: addStarShards,
    craftItem: craftItem,
    craftHero: craftHero,
    getSetStatus: getSetStatus,
    getClaimableSetCount: getClaimableSetCount,
    claimSetReward: claimSetReward,
    equipItem: equipItem,
    equipSet: equipSet,
    equipHero: equipHero,
    exportJSON: exportJSON,
    importJSON: importJSON,
    isFreshState: isFreshState,
    getCloudSnapshot: getCloudSnapshot,
    applyCloudSnapshot: applyCloudSnapshot,
    resetAll: resetAll,
    unlockAllForTest: unlockAllForTest,
    addSampleWrongNote: addSampleWrongNote
  };
})(window);
