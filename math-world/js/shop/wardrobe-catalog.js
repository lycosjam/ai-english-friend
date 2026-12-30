/* =========================================================
   js/shop/wardrobe-catalog.js · 꾸미기 가게 테마 분류 · 세트-영웅 매칭 · 카드 HTML 렌더러
   - shop-wardrobe.js 직전 로드 (Classic Script IIFE)
   - WorldApp._shopParts.catalog 공개
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const parts = (WorldApp._shopParts = WorldApp._shopParts || {});

  /* ===================== 1. 테마 분류 & 세트-영웅 매칭 헬퍼 ===================== */
  const THEME_TABS = [
    { id: 'marvel', label: '마블', ico: '🦸' },
    { id: 'greek',  label: '그리스로마', ico: '🏛️' },
    { id: 'tk',     label: '삼국지', ico: '🐉' },
    { id: 'event',  label: '이벤트', ico: '🎉' }
  ];

  const MARVEL_SET_RE = /^set_(mv|marvel)_|^set_(ironman|spiderman|captain_america|thor|hulk|dr_strange|black_panther|thanos|wolverine|scarlet_witch|hawkeye|venom)$/;
  const TK_SET_IDS = {
    set_lubu: 1, set_guanyu: 1, set_liubei: 1, set_zhangfei: 1,
    set_zhaoyun: 1, set_huangzhong: 1, set_zhugeliang: 1, set_caocao: 1,
    set_xiahoudun: 1, set_machao: 1, set_xuzhu: 1, set_zhouyu: 1
  };
  const EVENT_SET_IDS = {
    set_champ_soccer: 1, set_fire_soccer: 1, set_youth_soccer: 1
  };
  const SET_HERO_OVERRIDE = {
    set_trainee: 'apollo_kid'
  };

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function resolveSetTheme(set) {
    if (!set) return 'event';
    if (set.theme === 'marvel' || set.theme === 'greek' || set.theme === 'tk' || set.theme === 'event') {
      return set.theme;
    }
    const id = String(set.id || '');
    if (MARVEL_SET_RE.test(id)) return 'marvel';
    if (TK_SET_IDS[id] || /^set_tk_/.test(id)) return 'tk';
    if (EVENT_SET_IDS[id] || /^set_event_|soccer/.test(id)) return 'event';
    return 'greek';
  }

  function resolveHeroForSet(set, data) {
    if (!set || !data || !data.HERO_MAP) return null;
    if (set.heroId && data.HERO_MAP[set.heroId]) return data.HERO_MAP[set.heroId];
    if (SET_HERO_OVERRIDE[set.id] && data.HERO_MAP[SET_HERO_OVERRIDE[set.id]]) {
      return data.HERO_MAP[SET_HERO_OVERRIDE[set.id]];
    }
    const rawSlug = String(set.id || '').replace(/^set_/, '');
    if (data.HERO_MAP[rawSlug]) return data.HERO_MAP[rawSlug];
    const stripped = rawSlug.replace(/^(mv|marvel|tk|gr|greek)_/, '');
    if (data.HERO_MAP[stripped]) return data.HERO_MAP[stripped];
    return null;
  }

  function getSetShortOwnerLabel(item, data) {
    if (!item) return { text: '', solo: true };
    if (!item.setId) {
      if (item.slot === 'weapon') return { text: '푸드 단품', solo: true };
      if (item.slot === 'helmet') return { text: '후드 단품', solo: true };
      return { text: '단독 아이템', solo: true };
    }
    const set = data && data.getSet ? data.getSet(item.setId) : null;
    if (set) {
      const hero = resolveHeroForSet(set, data);
      if (hero) return { text: hero.name + ' 세트', solo: false };
      return { text: set.name.replace(/\s*세트$/, ''), solo: false };
    }
    return { text: item.setName || '세트', solo: false };
  }

  function buildSetEntries(set, data) {
    const hero = resolveHeroForSet(set, data);
    const entries = [];
    if (hero) {
      entries.push({
        kind: 'hero',
        slot: 'hero',
        slotLabel: '영웅',
        id: hero.id,
        name: hero.name,
        rarity: hero.rarity
      });
    }
    // 세트 내부 순서: 영웅 · 의상 · 투구 · 무기
    ['outfit', 'helmet', 'weapon'].forEach(function (sl) {
      const part = set[sl];
      if (!part) return;
      const itemObj = (data && data.getItem && data.getItem(part.id)) || null;
      entries.push({
        kind: 'item',
        slot: sl,
        slotLabel: sl === 'outfit' ? '의상' : sl === 'helmet' ? '투구' : '무기',
        id: part.id,
        name: (itemObj && itemObj.name) || part.name,
        rarity: (itemObj && itemObj.rarity) || set.rarity
      });
    });
    return entries;
  }

  function getSetsForTheme(themeId, data) {
    const rankDesc = { legendary: 4, epic: 3, rare: 2, common: 1 };
    return (data.SETS || [])
      .map(function (set, idx) { return { set: set, idx: idx }; })
      .filter(function (w) { return resolveSetTheme(w.set) === themeId; })
      .sort(function (a, b) {
        const ra = rankDesc[a.set.rarity] || 1;
        const rb = rankDesc[b.set.rarity] || 1;
        if (ra !== rb) return rb - ra; // 높은 등급(전설) → 일반 순
        return a.idx - b.idx;
      })
      .map(function (w) { return w.set; });
  }

  function getStandaloneCollections(data) {
    const rankDesc = { legendary: 4, epic: 3, rare: 2, common: 1 };
    const map = {};
    const order = [];
    (data.ITEMS || []).forEach(function (it) {
      if (it.setId) return;
      const title = it.setName || (it.slot === 'weapon' ? '스페셜 단품 무기' : '스페셜 단품 투구');
      if (!map[title]) {
        map[title] = {
          title: title,
          ico: it.slot === 'weapon' ? '🍗' : '🦖',
          items: []
        };
        order.push(map[title]);
      }
      map[title].items.push({
        kind: 'item',
        slot: it.slot,
        slotLabel: it.slotLabel || (it.slot === 'weapon' ? '무기' : it.slot === 'helmet' ? '투구' : '의상'),
        id: it.id,
        name: it.name,
        rarity: it.rarity
      });
    });
    order.forEach(function (col) {
      col.items.sort(function (a, b) {
        return (rankDesc[b.rarity] || 1) - (rankDesc[a.rarity] || 1);
      });
    });
    return order;
  }

  function isEntryOwned(s, entry) {
    return entry.kind === 'hero'
      ? s.unlockedHeroes.includes(entry.id)
      : s.unlockedItems.includes(entry.id);
  }

  function isEntryEquipped(s, entry) {
    const eqKey = entry.slot === 'hero' ? 'heroId' : entry.slot + 'Id';
    const isOff = entry.slot !== 'hero' && !!s.unequipped[entry.slot];
    return s.equipped[eqKey] === entry.id && !isOff;
  }

  function getListForTab(tab, data, s) {
    const rankOrder = { common: 1, rare: 2, epic: 3, legendary: 4 };
    if (tab === 'hero') {
      return data.HEROES.slice().sort(function (a, b) {
        const oa = s.unlockedHeroes.includes(a.id) ? 0 : 1;
        const ob = s.unlockedHeroes.includes(b.id) ? 0 : 1;
        if (oa !== ob) return oa - ob;
        return (rankOrder[a.rarity] || 1) - (rankOrder[b.rarity] || 1);
      }).map(function (h) {
        return { kind: 'hero', slot: 'hero', id: h.id, name: h.name, rarity: h.rarity };
      });
    }
    return data.ITEMS.filter(function (it) { return it.slot === tab; })
      .sort(function (a, b) {
        const oa = s.unlockedItems.includes(a.id) ? 0 : 1;
        const ob = s.unlockedItems.includes(b.id) ? 0 : 1;
        if (oa !== ob) return oa - ob;
        return (rankOrder[a.rarity] || 1) - (rankOrder[b.rarity] || 1);
      })
      .map(function (it) {
        return { kind: 'item', slot: it.slot, id: it.id, name: it.name, rarity: it.rarity, setId: it.setId, setName: it.setName };
      });
  }

  function renderSetCardHTML(set, s, ctx) {
    const data = ctx.data;
    const selected = ctx.selected;
    const renderThumbSVG = ctx.renderThumbSVG;
    const entries = buildSetEntries(set, data);
    const rInfo = WorldApp.state.getRarityInfo(set.rarity);
    let ownedCnt = 0;
    let equippedOwnedCnt = 0;

    entries.forEach(function (entry) {
      if (isEntryOwned(s, entry)) {
        ownedCnt++;
        if (isEntryEquipped(s, entry)) equippedOwnedCnt++;
      }
    });

    const totalCnt = entries.length;
    const isFullOwned = totalCnt > 0 && ownedCnt === totalCnt;
    const isAllOwnedEquipped = ownedCnt > 0 && ownedCnt === equippedOwnedCnt;
    const progCls = isFullOwned ? 'is-full' : ownedCnt > 0 ? 'is-partial' : '';
    const progTxt = isFullOwned ? ('✨ ' + ownedCnt + '/' + totalCnt + ' 보유') : (ownedCnt + '/' + totalCnt + ' 보유');

    const equipBtnHtml = ownedCnt > 0
      ? '<button type="button" class="shop-set-btn is-equip" data-set-equip="' + escHtml(set.id) + '"' + (isAllOwnedEquipped ? ' disabled' : '') + '>' +
          (isAllOwnedEquipped ? '장착 중' : '⚡ 보유장착') +
        '</button>'
      : '';

    const rowCls = entries.length <= 3 ? 'shop-set-row is-3col' : 'shop-set-row';
    const slotsHtml = entries.map(function (entry) {
      const owned = isEntryOwned(s, entry);
      const isEq = isEntryEquipped(s, entry);
      const isSel = selected && selected.kind === entry.kind && selected.id === entry.id;
      const erInfo = WorldApp.state.getRarityInfo(entry.rarity);
      const pillCls = isEq ? 'is-equipped' : owned ? 'is-owned' : '';
      const pillText = isEq ? '장착 중' : owned ? '보유' : ('💰 ' + erInfo.price);
      const slotTxt = entry.slot === 'weapon' ? (entry.slotLabel + ' ' + erInfo.hits + '타') : entry.slotLabel;

      return (
        '<button type="button" class="shop-card shop-set-slot' +
          (owned && !isEq ? ' is-owned-card' : '') +
          (isEq ? ' is-equipped' : '') +
          (isSel ? ' is-selected' : '') +
        '" data-kind="' + entry.kind + '" data-slot="' + entry.slot + '" data-id="' + escHtml(entry.id) + '">' +
          '<span class="shop-slot-lbl' + (entry.kind === 'hero' ? ' is-hero' : '') + '">' + slotTxt + '</span>' +
          '<div class="shop-art">' + renderThumbSVG(entry.kind, entry.id) + '</div>' +
          '<div class="shop-item-name">' + escHtml(entry.name) + '</div>' +
          '<span class="shop-price-pill ' + pillCls + '">' + pillText + '</span>' +
        '</button>'
      );
    }).join('');

    return (
      '<div class="shop-set-card' + (isFullOwned ? ' is-complete' : '') + '" data-set-id="' + escHtml(set.id) + '">' +
        '<div class="shop-set-head">' +
          '<div class="shop-set-title-wrap">' +
            '<span class="shop-rarity-tag" style="background:' + rInfo.color + ';">' + rInfo.label + '</span>' +
            '<span class="shop-set-name">' + escHtml(set.name) + '</span>' +
            '<span class="shop-set-prog ' + progCls + '">' + progTxt + '</span>' +
          '</div>' +
          '<div class="shop-set-actions">' +
            '<button type="button" class="shop-set-btn" data-set-preview="' + escHtml(set.id) + '">👀 전체보기</button>' +
            equipBtnHtml +
          '</div>' +
        '</div>' +
        '<div class="' + rowCls + '">' + slotsHtml + '</div>' +
      '</div>'
    );
  }

  function renderEventCollectionHTML(col, s, ctx) {
    const selected = ctx.selected;
    const renderThumbSVG = ctx.renderThumbSVG;
    let ownedCnt = 0;
    col.items.forEach(function (entry) {
      if (isEntryOwned(s, entry)) ownedCnt++;
    });
    const cardsHtml = col.items.map(function (entry) {
      const owned = isEntryOwned(s, entry);
      const isEq = isEntryEquipped(s, entry);
      const isSel = selected && selected.kind === entry.kind && selected.id === entry.id;
      const rInfo = WorldApp.state.getRarityInfo(entry.rarity);
      const pillCls = isEq ? 'is-equipped' : owned ? 'is-owned' : '';
      const pillText = isEq ? '장착 중' : owned ? '보유' : ('💰 ' + rInfo.price);

      return (
        '<button type="button" class="shop-card' +
          (owned && !isEq ? ' is-owned-card' : '') +
          (isEq ? ' is-equipped' : '') +
          (isSel ? ' is-selected' : '') +
        '" data-kind="' + entry.kind + '" data-slot="' + entry.slot + '" data-id="' + escHtml(entry.id) + '">' +
          '<span class="shop-rarity-tag" style="background:' + rInfo.color + ';">' + rInfo.label + (entry.slot === 'weapon' ? ' ' + rInfo.hits + '타' : '') + '</span>' +
          '<div class="shop-art">' + renderThumbSVG(entry.kind, entry.id) + '</div>' +
          '<div class="shop-item-name">' + escHtml(entry.name) + '</div>' +
          '<span class="shop-price-pill ' + pillCls + '">' + pillText + '</span>' +
        '</button>'
      );
    }).join('');

    return (
      '<div class="shop-set-card">' +
        '<div class="shop-col-head">' +
          '<span class="shop-col-title">' + col.ico + ' ' + escHtml(col.title) + '</span>' +
          '<span class="shop-set-prog' + (ownedCnt > 0 ? ' is-partial' : '') + '">' + ownedCnt + '/' + col.items.length + ' 보유</span>' +
        '</div>' +
        '<div class="shop-grid">' + cardsHtml + '</div>' +
      '</div>'
    );
  }

  function renderPartGridHTML(list, s, ctx) {
    const data = ctx.data;
    const selected = ctx.selected;
    const renderThumbSVG = ctx.renderThumbSVG;
    return '<div class="shop-grid">' + list.map(function (entry) {
      const owned = isEntryOwned(s, entry);
      const isEq = isEntryEquipped(s, entry);
      const isSel = selected && selected.kind === entry.kind && selected.id === entry.id;
      const rInfo = WorldApp.state.getRarityInfo(entry.rarity);
      const pillCls = isEq ? 'is-equipped' : owned ? 'is-owned' : '';
      const pillText = isEq ? '장착 중' : owned ? '보유' : ('💰 ' + rInfo.price);
      const ownerInfo = entry.kind === 'item' ? getSetShortOwnerLabel(entry, data) : null;
      const ownerHtml = ownerInfo && ownerInfo.text
        ? '<span class="shop-owner-tag' + (ownerInfo.solo ? ' is-solo' : '') + '">' + escHtml(ownerInfo.text) + '</span>'
        : '';

      return (
        '<button type="button" class="shop-card' +
          (owned && !isEq ? ' is-owned-card' : '') +
          (isEq ? ' is-equipped' : '') +
          (isSel ? ' is-selected' : '') +
        '" data-kind="' + entry.kind + '" data-slot="' + entry.slot + '" data-id="' + escHtml(entry.id) + '">' +
          '<span class="shop-rarity-tag" style="background:' + rInfo.color + ';">' + rInfo.label + (entry.slot === 'weapon' ? ' ' + rInfo.hits + '타' : '') + '</span>' +
          '<div class="shop-art">' + renderThumbSVG(entry.kind, entry.id) + '</div>' +
          ownerHtml +
          '<div class="shop-item-name">' + escHtml(entry.name) + '</div>' +
          '<span class="shop-price-pill ' + pillCls + '">' + pillText + '</span>' +
        '</button>'
      );
    }).join('') + '</div>';
  }

  parts.catalog = {
    THEME_TABS: THEME_TABS,
    escHtml: escHtml,
    resolveSetTheme: resolveSetTheme,
    resolveHeroForSet: resolveHeroForSet,
    getSetShortOwnerLabel: getSetShortOwnerLabel,
    buildSetEntries: buildSetEntries,
    getSetsForTheme: getSetsForTheme,
    getStandaloneCollections: getStandaloneCollections,
    isEntryOwned: isEntryOwned,
    isEntryEquipped: isEntryEquipped,
    getListForTab: getListForTab,
    renderSetCardHTML: renderSetCardHTML,
    renderEventCollectionHTML: renderEventCollectionHTML,
    renderPartGridHTML: renderPartGridHTML
  };
})(window);
