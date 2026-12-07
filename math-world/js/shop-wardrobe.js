/* =========================================================
   js/shop-wardrobe.js · 올림포스 꾸미기 가게 (3D 미리보기 · 구매 · 장착 · 벗기기)
   - 기존 js/shop.js에서 분리됨 (WorldApp.shop.openShopModal 인터페이스 100% 유지)
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const shop = (WorldApp.shop = WorldApp.shop || {});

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

  // 공용 헬퍼 노출 (shop-gacha.js 등에서 재사용)
  shop._getModalRoot = getModalRoot;
  shop._renderThumbSVG = renderThumbSVG;

  /* ===================== 1. 꾸미기 가게 모달 (투구·의상·무기 벗기기 내장) ===================== */
  function openShopModal(opts) {
    opts = opts || {};
    const onChanged = opts.onChanged || function () {};
    const onClosed = opts.onClosed || function () {};
    const data = global.MythRPG && global.MythRPG.data;
    if (!data) return;

    disposeShopViewer();
    let activeTab = 'weapon';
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
            '<button type="button" class="shop-tab active" data-tab="weapon">⚔️ 무기</button>' +
            '<button type="button" class="shop-tab" data-tab="helmet">🪖 투구</button>' +
            '<button type="button" class="shop-tab" data-tab="outfit">🛡️ 의상</button>' +
            '<button type="button" class="shop-tab" data-tab="hero">⚡ 영웅</button>' +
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

    function getListForTab(tab) {
      const rankOrder = { common: 1, rare: 2, epic: 3, legendary: 4 };
      const s = WorldApp.state.get();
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
          return { kind: 'item', slot: it.slot, id: it.id, name: it.name, rarity: it.rarity };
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

      if (!selected) return;
      const isHero = selected.kind === 'hero';
      const entry = isHero ? data.getHero(selected.id) : data.getItem(selected.id);
      if (!entry) return;
      const rInfo = WorldApp.state.getRarityInfo(entry.rarity);
      const owned = isHero ? s.unlockedHeroes.includes(selected.id) : s.unlockedItems.includes(selected.id);
      const eqKey = selected.slot === 'hero' ? 'heroId' : selected.slot + 'Id';
      const isOff = selected.slot !== 'hero' && !!s.unequipped[selected.slot];
      const equipped = s.equipped[eqKey] === selected.id && !isOff;
      const weaponHint = selected.slot === 'weapon' ? (' · 바위 ' + rInfo.hits + '타 채굴') : '';

      nameEl.textContent = '[' + rInfo.label + '] ' + entry.name;
      if (owned) {
        if (equipped) {
          subEl.textContent = '현재 장착 중' + weaponHint;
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
          subEl.textContent = '보유 중 · 바로 장착 가능' + weaponHint;
          btn.className = 'w-primary-btn is-green';
          btn.disabled = false;
          btn.textContent = '장착하기';
        }
      } else {
        subEl.textContent = '가격: 💰 ' + rInfo.price.toLocaleString() + ' 캐쉬' + weaponHint;
        btn.className = 'w-primary-btn';
        btn.disabled = s.cash < rInfo.price;
        btn.textContent = s.cash >= rInfo.price ? ('💰 ' + rInfo.price + ' 구매') : ('캐쉬 부족 (' + rInfo.price + ')');
      }
    }

    function renderGrid() {
      const s = WorldApp.state.get();
      const list = getListForTab(activeTab);
      const wrap = document.getElementById('shop-grid-wrap');
      const eqKey = activeTab === 'hero' ? 'heroId' : activeTab + 'Id';
      const isOff = activeTab !== 'hero' && !!s.unequipped[activeTab];

      wrap.innerHTML = '<div class="shop-grid">' + list.map(function (entry) {
        const owned = entry.kind === 'hero'
          ? s.unlockedHeroes.includes(entry.id)
          : s.unlockedItems.includes(entry.id);
        const isEq = s.equipped[eqKey] === entry.id && !isOff;
        const isSel = selected && selected.id === entry.id;
        const rInfo = WorldApp.state.getRarityInfo(entry.rarity);
        const pillCls = isEq ? 'is-equipped' : owned ? 'is-owned' : '';
        const pillText = isEq ? '장착 중' : owned ? '보유' : ('💰 ' + rInfo.price);

        return (
          '<button type="button" class="shop-card' + (isEq ? ' is-equipped' : '') + (isSel ? ' is-selected' : '') + '" data-kind="' + entry.kind + '" data-slot="' + entry.slot + '" data-id="' + entry.id + '">' +
            '<span class="shop-rarity-tag" style="background:' + rInfo.color + ';">' + rInfo.label + (entry.slot === 'weapon' ? ' ' + rInfo.hits + '타' : '') + '</span>' +
            '<div class="shop-art">' + renderThumbSVG(entry.kind, entry.id) + '</div>' +
            '<div class="shop-item-name">' + entry.name + '</div>' +
            '<span class="shop-price-pill ' + pillCls + '">' + pillText + '</span>' +
          '</button>'
        );
      }).join('') + '</div>';

      syncPreviewAndFooter();
    }

    document.getElementById('shop-unequip-bar').addEventListener('click', function (e) {
      const b = e.target.closest('[data-unslot]');
      if (!b || b.disabled) return;
      const sl = b.getAttribute('data-unslot');
      const s = WorldApp.state.get();
      if (!s.equipped[sl + 'Id']) {
        // 미보유 부위 미리보기만 해제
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
      renderGrid();
    });

    document.getElementById('shop-tabs').addEventListener('click', function (e) {
      const tBtn = e.target.closest('[data-tab]');
      if (!tBtn) return;
      activeTab = tBtn.getAttribute('data-tab');
      document.querySelectorAll('#shop-tabs .shop-tab').forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-tab') === activeTab);
      });
      const list = getListForTab(activeTab);
      if (list.length) selected = { kind: list[0].kind, slot: list[0].slot, id: list[0].id };
      previewEq = Object.assign({}, WorldApp.state.get().equipped);
      previewUneq = Object.assign({}, WorldApp.state.get().unequipped);
      WorldApp.state.sync3DUnequipRuntime();
      if (shopViewer) shopViewer.equip(previewEq, null);
      renderGrid();
    });

    document.getElementById('shop-grid-wrap').addEventListener('click', function (e) {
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

      // 전체 DOM(71개 SVG)을 파괴하지 않고 선택 클래스만 갱신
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
        renderGrid();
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
          renderGrid();
        }
      }
    });

    document.getElementById('shop-close').addEventListener('click', function () {
      disposeShopViewer();
      WorldApp.state.sync3DUnequipRuntime();
      root.innerHTML = '';
      onClosed();
    });

    renderGrid();
  }

  shop.openShopModal = openShopModal;
})(window);
