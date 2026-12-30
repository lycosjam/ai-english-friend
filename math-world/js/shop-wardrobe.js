/* =========================================================
   js/shop-wardrobe.js · 올림포스 꾸미기 가게 퍼사드 (3D 미리보기 · 구매 · 장착 · 벗기기 · 영웅 세트)
   - 하위 모듈: js/shop/wardrobe-styles.js, js/shop/wardrobe-catalog.js (직전 로드)
   - WorldApp.shop (shop-wardrobe.js · shop-gacha.js · parent-settings.js Object.assign 병합) 100% 유지
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const shop = (WorldApp.shop = WorldApp.shop || {});
  const parts = (WorldApp._shopParts = WorldApp._shopParts || {});
  const cat = parts.catalog || {};

  let shopViewer = null;

  function disposeShopViewer() {
    if (shopViewer) {
      shopViewer.dispose();
      shopViewer = null;
    }
  }

  function getModalRoot() {
    return document.getElementById('world-modal-root');
  }

  const thumbCache = {};

  function renderThumbSVG(kind, id) {
    const cacheKey = kind + ':' + id;
    if (thumbCache[cacheKey]) return thumbCache[cacheKey];
    const art = global.MythRPG && global.MythRPG.art;
    const data = global.MythRPG && global.MythRPG.data;
    let out = kind === 'hero' ? '⚡' : '⚔️';
    if (art) {
      if (kind === 'hero' && art.renderHeroPortrait) out = art.renderHeroPortrait(id, false);
      else if (kind !== 'hero' && art.renderItemThumb && data) {
        const it = data.getItem(id);
        if (it) out = art.renderItemThumb(it, false);
      }
    }
    thumbCache[cacheKey] = out;
    return out;
  }

  function injectShopSetStyles() {
    if (typeof parts.injectShopSetStyles === 'function') {
      parts.injectShopSetStyles();
    }
  }

  /* ===================== 꾸미기 가게 모달 (투구·의상·무기 벗기기 + 영웅 세트 내장) ===================== */
  function openShopModal(opts) {
    opts = opts || {};
    const onChanged = opts.onChanged || function () {};
    const onClosed = opts.onClosed || function () {};
    const data = global.MythRPG && global.MythRPG.data;
    if (!data) return;

    injectShopSetStyles();
    disposeShopViewer();

    const THEME_TABS = cat.THEME_TABS || [];
    const resolveHeroForSet = cat.resolveHeroForSet;
    const getSetShortOwnerLabel = cat.getSetShortOwnerLabel;
    const buildSetEntries = cat.buildSetEntries;
    const getSetsForTheme = cat.getSetsForTheme;
    const getStandaloneCollections = cat.getStandaloneCollections;
    const isEntryOwned = cat.isEntryOwned;
    const isEntryEquipped = cat.isEntryEquipped;
    const getListForTab = cat.getListForTab;

    let activeTab = 'weapon'; // 'weapon' | 'helmet' | 'outfit' | 'hero' | 'sets'
    const hasMarvelSets = getSetsForTheme('marvel', data).length > 0;
    let activeTheme = hasMarvelSets ? 'marvel' : 'greek'; // 'marvel' | 'greek' | 'tk' | 'event'

    let previewEq = Object.assign({}, WorldApp.state.get().equipped);
    let previewUneq = Object.assign({}, WorldApp.state.get().unequipped);
    let selected = { kind: 'item', slot: 'weapon', id: previewEq.weaponId || 'weapon_wood' };

    const root = getModalRoot();
    root.innerHTML =
      '<div class="w-backdrop">' +
        '<div class="w-modal shop-modal" role="dialog" aria-modal="true" aria-label="꾸미기 가게">' +
          '<div class="w-modal-head">' +
            '<h2 class="w-modal-title">🛍️ 올림포스 꾸미기 가게</h2>' +
            '<button type="button" class="w-close-btn" id="shop-close" aria-label="닫기">✕</button>' +
          '</div>' +
          '<div class="shop-preview-wrap">' +
            '<div class="shop-3d-host" id="shop-3d-host"></div>' +
            '<div class="shop-preview-badge" id="shop-hero-badge">꼬마 아폴론</div>' +
            '<div class="shop-cash-badge">💰 <span id="shop-cash-val">0</span></div>' +
            '<div class="shop-unequip-bar" id="shop-unequip-bar">' +
              '<button type="button" class="shop-unequip-btn" data-unslot="helmet">투구 벗기</button>' +
              '<button type="button" class="shop-unequip-btn" data-unslot="outfit">의상 벗기</button>' +
              '<button type="button" class="shop-unequip-btn" data-unslot="weapon">무기 벗기</button>' +
            '</div>' +
          '</div>' +
          '<div class="shop-tabs" id="shop-tabs">' +
            '<button type="button" class="shop-tab active" data-tab="weapon"><span class="tab-ico">⚔️</span><span>무기</span></button>' +
            '<button type="button" class="shop-tab" data-tab="helmet"><span class="tab-ico">🪖</span><span>투구</span></button>' +
            '<button type="button" class="shop-tab" data-tab="outfit"><span class="tab-ico">🛡️</span><span>의상</span></button>' +
            '<button type="button" class="shop-tab" data-tab="hero"><span class="tab-ico">⚡</span><span>영웅</span></button>' +
            '<button type="button" class="shop-tab is-sets-tab" data-tab="sets"><span class="tab-ico">👑</span><span>영웅세트</span></button>' +
          '</div>' +
          '<div class="shop-theme-tabs is-hidden" id="shop-theme-tabs">' +
            THEME_TABS.map(function (t) {
              return (
                '<button type="button" class="shop-theme-btn' + (t.id === activeTheme ? ' active' : '') + '" data-theme="' + t.id + '">' +
                  '<span>' + t.ico + '</span><span>' + t.label + '</span>' +
                '</button>'
              );
            }).join('') +
          '</div>' +
          '<div class="w-modal-body" id="shop-grid-wrap"></div>' +
          '<div class="shop-footer">' +
            '<div class="shop-sel-info">' +
              '<div class="shop-sel-name" id="shop-sel-name">-</div>' +
              '<div class="shop-sel-sub" id="shop-sel-sub">눌러서 미리 입어보고 구매할 수 있어요</div>' +
            '</div>' +
            '<button type="button" class="w-primary-btn" id="shop-action-btn">장착 중</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    WorldApp.state.sync3DUnequipRuntime();
    const host = document.getElementById('shop-3d-host');
    if (global.MythRPG && global.MythRPG.viewer3d) {
      shopViewer = global.MythRPG.viewer3d.mount(host, {
        mode: 'wardrobe',
        equipped: previewEq
      });
    }

    function syncUnequipBar() {
      const s = WorldApp.state.get();
      document.querySelectorAll('#shop-unequip-bar .shop-unequip-btn').forEach(function (btn) {
        const sl = btn.getAttribute('data-unslot');
        const hasRealItem = !!s.equipped[sl + 'Id'];
        const isPreviewShowing = !previewUneq[sl] && !!previewEq[sl + 'Id'];
        const isOff = !isPreviewShowing;
        btn.classList.toggle('is-off', isOff);
        btn.disabled = !hasRealItem && !isPreviewShowing;
        const lbl = sl === 'helmet' ? '투구' : sl === 'outfit' ? '의상' : '무기';
        btn.textContent = isOff ? (lbl + ' 벗음') : (lbl + ' 벗기');
      });
    }

    function syncPreviewAndFooter() {
      const s = WorldApp.state.get();
      document.getElementById('shop-cash-val').textContent = s.cash.toLocaleString();
      const hObj = data.getHero(previewEq.heroId);
      document.getElementById('shop-hero-badge').textContent = hObj ? hObj.name : '영웅';
      syncUnequipBar();

      const nameEl = document.getElementById('shop-sel-name');
      const subEl = document.getElementById('shop-sel-sub');
      const btn = document.getElementById('shop-action-btn');

      if (!selected) {
        nameEl.textContent = '원하는 세트나 장비를 눌러보세요';
        subEl.textContent = '3D 미리보기 후 바로 구매·장착할 수 있어요';
        btn.className = 'w-primary-btn';
        btn.disabled = true;
        btn.textContent = '선택';
        return;
      }

      const isHero = selected.kind === 'hero';
      const entry = isHero ? data.getHero(selected.id) : data.getItem(selected.id);
      if (!entry) return;
      const rInfo = WorldApp.state.getRarityInfo(entry.rarity);
      const owned = isHero ? s.unlockedHeroes.includes(selected.id) : s.unlockedItems.includes(selected.id);
      const eqKey = selected.slot === 'hero' ? 'heroId' : selected.slot + 'Id';
      const isOff = selected.slot !== 'hero' && !!s.unequipped[selected.slot];
      const equipped = s.equipped[eqKey] === selected.id && !isOff;
      const weaponHint = selected.slot === 'weapon' ? (' · 바위 ' + rInfo.hits + '타') : '';
      const ownerTag = !isHero ? getSetShortOwnerLabel(entry, data) : null;
      const setHint = (ownerTag && !ownerTag.solo) ? (ownerTag.text + ' · ') : '';

      nameEl.textContent = '[' + rInfo.label + '] ' + entry.name;
      if (owned) {
        if (equipped) {
          subEl.textContent = setHint + '현재 장착 중' + weaponHint;
          if (selected.slot !== 'hero') {
            btn.className = 'w-primary-btn is-blue';
            btn.disabled = false;
            btn.textContent = '벗기';
          } else {
            btn.className = 'w-primary-btn';
            btn.disabled = true;
            btn.textContent = '장착 중';
          }
        } else {
          subEl.textContent = setHint + '보유 중 · 바로 장착 가능' + weaponHint;
          btn.className = 'w-primary-btn is-green';
          btn.disabled = false;
          btn.textContent = '장착하기';
        }
      } else {
        subEl.textContent = setHint + '가격: 💰 ' + rInfo.price.toLocaleString() + ' 캐쉬' + weaponHint;
        btn.className = 'w-primary-btn';
        btn.disabled = s.cash < rInfo.price;
        btn.textContent = s.cash >= rInfo.price ? ('💰 ' + rInfo.price + ' 구매') : ('캐쉬 부족 (' + rInfo.price + ')');
      }
    }

    function renderGrid(preserveScroll) {
      const s = WorldApp.state.get();
      const wrap = document.getElementById('shop-grid-wrap');
      const prevScrollTop = preserveScroll ? wrap.scrollTop : 0;
      const themeBar = document.getElementById('shop-theme-tabs');
      const renderCtx = { data: data, selected: selected, renderThumbSVG: renderThumbSVG };

      if (activeTab === 'sets') {
        themeBar.classList.remove('is-hidden');
        document.querySelectorAll('#shop-theme-tabs .shop-theme-btn').forEach(function (b) {
          b.classList.toggle('active', b.getAttribute('data-theme') === activeTheme);
        });

        const sets = getSetsForTheme(activeTheme, data);
        const blocks = sets.map(function (set) { return cat.renderSetCardHTML(set, s, renderCtx); });

        if (activeTheme === 'event') {
          const cols = getStandaloneCollections(data);
          cols.forEach(function (col) { blocks.push(cat.renderEventCollectionHTML(col, s, renderCtx)); });
        }

        if (blocks.length === 0) {
          wrap.innerHTML =
            '<div class="shop-empty-theme">' +
              '<div class="shop-empty-theme-ico">' + (activeTheme === 'marvel' ? '🦸' : '✨') + '</div>' +
              '<div class="shop-empty-theme-title">' + (activeTheme === 'marvel' ? '마블 영웅 12인 세트 준비 중!' : '등록된 세트가 아직 없어요') + '</div>' +
              '<div class="shop-empty-theme-sub">' +
                (activeTheme === 'marvel'
                  ? '아이언맨 · 스파이더맨 · 캡틴 아메리카 · 토르 · 헐크 등<br/>12인 마블 세트가 추가되면 여기에 자동으로 묶여 나와요!'
                  : '다른 테마 탭을 눌러 영웅 세트를 구경해 보세요.') +
              '</div>' +
            '</div>';
        } else {
          wrap.innerHTML = '<div class="shop-set-list">' + blocks.join('') + '</div>';
        }

        if (preserveScroll) wrap.scrollTop = prevScrollTop;
        syncPreviewAndFooter();
        return;
      }

      themeBar.classList.add('is-hidden');
      const list = getListForTab(activeTab, data, s);
      wrap.innerHTML = cat.renderPartGridHTML(list, s, renderCtx);

      if (preserveScroll) wrap.scrollTop = prevScrollTop;
      syncPreviewAndFooter();
    }

    function selectFirstInActiveTheme() {
      const sets = getSetsForTheme(activeTheme, data);
      if (sets.length > 0) {
        const entries = buildSetEntries(sets[0], data);
        if (entries.length > 0) {
          selected = { kind: entries[0].kind, slot: entries[0].slot, id: entries[0].id };
          return;
        }
      }
      if (activeTheme === 'event') {
        const cols = getStandaloneCollections(data);
        if (cols.length > 0 && cols[0].items.length > 0) {
          const it = cols[0].items[0];
          selected = { kind: it.kind, slot: it.slot, id: it.id };
          return;
        }
      }
      selected = null;
    }

    document.getElementById('shop-unequip-bar').addEventListener('click', function (e) {
      const b = e.target.closest('[data-unslot]');
      if (!b || b.disabled) return;
      const sl = b.getAttribute('data-unslot');
      const s = WorldApp.state.get();
      if (!s.equipped[sl + 'Id'] || previewEq[sl + 'Id'] !== s.equipped[sl + 'Id']) {
        // 미보유 부위 또는 전체보기 미리보기만 해제
        previewEq[sl + 'Id'] = null;
        previewUneq[sl] = true;
        WorldApp.state.sync3DUnequipRuntime(previewEq, previewUneq);
        if (shopViewer) shopViewer.equip(previewEq, null);
        if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playTap();
        syncPreviewAndFooter();
        return;
      }
      WorldApp.state.toggleUnequip(sl);
      previewEq = Object.assign({}, WorldApp.state.get().equipped);
      previewUneq = Object.assign({}, WorldApp.state.get().unequipped);
      if (shopViewer) shopViewer.equip(previewEq, null);
      if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playTap();
      onChanged(sl);
      renderGrid(true);
    });

    document.getElementById('shop-tabs').addEventListener('click', function (e) {
      const tBtn = e.target.closest('[data-tab]');
      if (!tBtn) return;
      activeTab = tBtn.getAttribute('data-tab');
      document.querySelectorAll('#shop-tabs .shop-tab').forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-tab') === activeTab);
      });
      if (activeTab === 'sets') {
        selectFirstInActiveTheme();
      } else {
        const list = getListForTab(activeTab, data, WorldApp.state.get());
        if (list.length) selected = { kind: list[0].kind, slot: list[0].slot, id: list[0].id };
      }
      previewEq = Object.assign({}, WorldApp.state.get().equipped);
      previewUneq = Object.assign({}, WorldApp.state.get().unequipped);
      WorldApp.state.sync3DUnequipRuntime();
      if (shopViewer) shopViewer.equip(previewEq, null);
      if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playTap();
      renderGrid(false);
    });

    document.getElementById('shop-theme-tabs').addEventListener('click', function (e) {
      const btn = e.target.closest('[data-theme]');
      if (!btn) return;
      activeTheme = btn.getAttribute('data-theme');
      selectFirstInActiveTheme();
      previewEq = Object.assign({}, WorldApp.state.get().equipped);
      previewUneq = Object.assign({}, WorldApp.state.get().unequipped);
      WorldApp.state.sync3DUnequipRuntime();
      if (shopViewer) shopViewer.equip(previewEq, null);
      if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playTap();
      renderGrid(false);
    });

    document.getElementById('shop-grid-wrap').addEventListener('click', function (e) {
      // 1) 세트 '👀 전체보기' (영웅 + 의상 + 투구 + 무기 동시 3D 미리 입어보기)
      const prevBtn = e.target.closest('[data-set-preview]');
      if (prevBtn) {
        const setId = prevBtn.getAttribute('data-set-preview');
        const set = data.getSet && data.getSet(setId);
        if (!set) return;
        const hero = resolveHeroForSet(set, data);
        previewEq = Object.assign({}, WorldApp.state.get().equipped);
        previewUneq = { helmet: false, outfit: false, weapon: false };
        if (hero) previewEq.heroId = hero.id;
        if (set.helmet) previewEq.helmetId = set.helmet.id;
        if (set.outfit) previewEq.outfitId = set.outfit.id;
        if (set.weapon) previewEq.weaponId = set.weapon.id;

        WorldApp.state.sync3DUnequipRuntime(previewEq, previewUneq);
        if (shopViewer) shopViewer.equip(previewEq, 'set');
        if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playTap();

        // 이 세트의 첫 미보유 파츠(모두 보유 중이면 첫 파츠)를 푸터에 자동 선택
        const s = WorldApp.state.get();
        const entries = buildSetEntries(set, data);
        const pick = entries.find(function (en) { return !isEntryOwned(s, en); }) || entries[0];
        if (pick) {
          selected = { kind: pick.kind, slot: pick.slot, id: pick.id };
          const prevSel = document.querySelector('#shop-grid-wrap .shop-card.is-selected');
          if (prevSel) prevSel.classList.remove('is-selected');
          const setCardEl = prevBtn.closest('.shop-set-card');
          const targetEl = setCardEl && setCardEl.querySelector('.shop-card[data-kind="' + pick.kind + '"][data-id="' + pick.id + '"]');
          if (targetEl) targetEl.classList.add('is-selected');
        }
        syncPreviewAndFooter();
        return;
      }

      // 2) 세트 '⚡ 보유장착' (보유 중인 세트 구성품 일괄 장착)
      const eqBtn = e.target.closest('[data-set-equip]');
      if (eqBtn && !eqBtn.disabled) {
        const setId = eqBtn.getAttribute('data-set-equip');
        const set = data.getSet && data.getSet(setId);
        if (!set) return;
        const s = WorldApp.state.get();
        const entries = buildSetEntries(set, data);
        let applied = false;
        entries.forEach(function (entry) {
          if (isEntryOwned(s, entry)) {
            WorldApp.state.equip(entry.slot, entry.id);
            applied = true;
          }
        });
        if (applied) {
          if (global.MythRPG && global.MythRPG.audio) global.MythRPG.audio.playEquip();
          else if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playVictory();
          previewEq = Object.assign({}, WorldApp.state.get().equipped);
          previewUneq = Object.assign({}, WorldApp.state.get().unequipped);
          if (shopViewer) shopViewer.equip(previewEq, 'set');
          onChanged('set');
          renderGrid(true);
        }
        return;
      }

      // 3) 개별 카드 클릭 (기존 부위 탭 + 영웅 세트 내부 슬롯 공용)
      const card = e.target.closest('.shop-card');
      if (!card) return;
      const kind = card.getAttribute('data-kind');
      const slot = card.getAttribute('data-slot');
      const id = card.getAttribute('data-id');
      selected = { kind: kind, slot: slot, id: id };

      // 3D 미리 입어보기 (미리보기 시 해당 슬롯 벗기기 일시 해제해 정확히 보여줌)
      previewEq = Object.assign({}, WorldApp.state.get().equipped);
      previewUneq = Object.assign({}, WorldApp.state.get().unequipped);
      if (slot === 'hero') previewEq.heroId = id;
      else {
        previewEq[slot + 'Id'] = id;
        previewUneq[slot] = false;
      }
      WorldApp.state.sync3DUnequipRuntime(previewEq, previewUneq);
      if (shopViewer) shopViewer.equip(previewEq, slot);
      if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playTap();

      // 전체 DOM을 파괴하지 않고 선택 클래스만 갱신
      const prevSel = document.querySelector('#shop-grid-wrap .shop-card.is-selected');
      if (prevSel && prevSel !== card) prevSel.classList.remove('is-selected');
      card.classList.add('is-selected');
      syncPreviewAndFooter();
    });

    document.getElementById('shop-action-btn').addEventListener('click', function () {
      if (!selected) return;
      const s = WorldApp.state.get();
      const isHero = selected.kind === 'hero';
      const owned = isHero ? s.unlockedHeroes.includes(selected.id) : s.unlockedItems.includes(selected.id);
      const eqKey = selected.slot === 'hero' ? 'heroId' : selected.slot + 'Id';
      const isOff = selected.slot !== 'hero' && !!s.unequipped[selected.slot];

      if (owned) {
        const isUnequip = s.equipped[eqKey] === selected.id && !isOff && selected.slot !== 'hero';
        if (isUnequip) {
          WorldApp.state.equip(selected.slot, null);
          if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playTap();
        } else {
          WorldApp.state.equip(selected.slot, selected.id);
          if (global.MythRPG && global.MythRPG.audio) global.MythRPG.audio.playEquip();
        }
        previewEq = Object.assign({}, WorldApp.state.get().equipped);
        previewUneq = Object.assign({}, WorldApp.state.get().unequipped);
        // 벗기 시 changedSlot=null로 호출해 myth-3d.js의 자동 재장착·장착 파티클 방지
        if (shopViewer) shopViewer.equip(previewEq, isUnequip ? null : selected.slot);
        onChanged(selected.slot);
        renderGrid(true);
      } else {
        const res = WorldApp.state.buyEntry(selected.kind, selected.id);
        if (res.ok) {
          if (global.MathBank && global.MathBank.sound) {
            global.MathBank.sound.playVictory();
            global.MathBank.sound.burstConfetti(28);
          }
          previewEq = Object.assign({}, WorldApp.state.get().equipped);
          previewUneq = Object.assign({}, WorldApp.state.get().unequipped);
          if (shopViewer) shopViewer.equip(previewEq, selected.slot);
          onChanged(selected.slot);
          renderGrid(true);
        }
      }
    });

    document.getElementById('shop-close').addEventListener('click', function () {
      disposeShopViewer();
      WorldApp.state.sync3DUnequipRuntime();
      root.innerHTML = '';
      onClosed();
    });

    renderGrid(false);
  }

  // WorldApp.shop 병합 유지 (shop-wardrobe.js · shop-gacha.js · parent-settings.js)
  Object.assign(shop, {
    _getModalRoot: getModalRoot,
    _renderThumbSVG: renderThumbSVG,
    openShopModal: openShopModal,
    disposeShopViewer: disposeShopViewer
  });
})(window);
