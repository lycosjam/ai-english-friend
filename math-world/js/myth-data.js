/* =========================================================
   js/myth-data.js · 그리스 로마 신화 월드맵 데이터 퍼사드
   - 하위 분할: js/myth/data-config.js, data-heroes.js, data-sets.js
   - marvel-data.js가 HEROES/SETS/ITEMS 참조 객체에 직접 등록하므로 원본 참조 유지
   ========================================================= */
(function (global) {
  'use strict';
  const MythRPG = (global.MythRPG = global.MythRPG || {});
  const parts = MythRPG._dataParts || {};
  const config = parts.config || {};
  const heroesPart = parts.heroes || {};
  const setsPart = parts.sets || {};

  const RARITIES = config.RARITIES || {};
  const BOX_TYPES = config.BOX_TYPES || {};
  const REGIONS = config.REGIONS || {};
  const UNIT_ORDER = config.UNIT_ORDER || [];
  const HERO_RARITY_UPGRADE = config.HERO_RARITY_UPGRADE || {};
  const HEROES = heroesPart.HEROES || [];
  const SETS = setsPart.SETS || [];
  const STANDALONE_WEAPONS = setsPart.STANDALONE_WEAPONS || [];
  const STANDALONE_HELMETS = setsPart.STANDALONE_HELMETS || [];

  // 빠른 조회용 플랫 아이템 맵 생성 (45종)
  const ITEMS = [];
  const ITEM_MAP = {};
  const SET_MAP = {};
  const HERO_MAP = {};

  HEROES.forEach(function (h) {
    if (HERO_RARITY_UPGRADE[h.id]) h.rarity = HERO_RARITY_UPGRADE[h.id];
  });

  HEROES.forEach(function (h) { HERO_MAP[h.id] = h; });

  SETS.forEach(function (set) {
    SET_MAP[set.id] = set;
    ['helmet', 'outfit', 'weapon'].forEach(function (slot) {
      const src = set[slot];
      const item = {
        id: src.id,
        name: src.name,
        slot: slot,
        slotLabel: slot === 'helmet' ? '투구' : slot === 'outfit' ? '의상' : '무기',
        setId: set.id,
        setName: set.name,
        rarity: set.rarity,
        effect: src.effect || null,
        effectLabel: src.effectLabel || null
      };
      ITEMS.push(item);
      ITEM_MAP[item.id] = item;
    });
  });

  STANDALONE_WEAPONS.forEach(function (src) {
    const item = {
      id: src.id,
      name: src.name,
      slot: 'weapon',
      slotLabel: '무기',
      setId: null,
      setName: '스페셜 푸드 무기',
      rarity: src.rarity,
      effect: src.effect,
      effectLabel: src.effectLabel
    };
    ITEMS.push(item);
    ITEM_MAP[item.id] = item;
  });

  STANDALONE_HELMETS.forEach(function (src) {
    const item = {
      id: src.id,
      name: src.name,
      slot: 'helmet',
      slotLabel: '투구',
      setId: null,
      setName: '공룡·동물 후드 컬렉션',
      rarity: src.rarity,
      effect: null,
      effectLabel: null
    };
    ITEMS.push(item);
    ITEM_MAP[item.id] = item;
  });

  function getHero(id) {
    return HERO_MAP[id] || HEROES[0];
  }

  function getItem(id) {
    return ITEM_MAP[id] || null;
  }

  function getSet(id) {
    return SET_MAP[id] || null;
  }

  function getRegion(unitId) {
    return REGIONS[unitId] || REGIONS['2-1-u1'];
  }

  function getItemsByRarity(rarity) {
    return ITEMS.filter(function (it) { return it.rarity === rarity; });
  }

  function getHeroesByRarity(rarity) {
    return HEROES.filter(function (h) { return h.id !== 'apollo_kid' && h.rarity === rarity; });
  }

  function getCollectibleHeroes() {
    return HEROES.filter(function (h) { return h.id !== 'apollo_kid'; });
  }

  function getEquippedSetMatch(equipped) {
    if (!equipped) return null;
    const h = ITEM_MAP[equipped.helmetId];
    const o = ITEM_MAP[equipped.outfitId];
    const w = ITEM_MAP[equipped.weaponId];
    if (h && o && w && h.setId === o.setId && o.setId === w.setId) {
      return SET_MAP[h.setId];
    }
    return null;
  }

  MythRPG.data = {
    RARITIES: RARITIES,
    BOX_TYPES: BOX_TYPES,
    HEROES: HEROES,
    HERO_MAP: HERO_MAP,
    REGIONS: REGIONS,
    SETS: SETS,
    SET_MAP: SET_MAP,
    ITEMS: ITEMS,
    ITEM_MAP: ITEM_MAP,
    UNIT_ORDER: UNIT_ORDER,
    getHero: getHero,
    getItem: getItem,
    getSet: getSet,
    getRegion: getRegion,
    getItemsByRarity: getItemsByRarity,
    getHeroesByRarity: getHeroesByRarity,
    getCollectibleHeroes: getCollectibleHeroes,
    getEquippedSetMatch: getEquippedSetMatch
  };

})(window);
