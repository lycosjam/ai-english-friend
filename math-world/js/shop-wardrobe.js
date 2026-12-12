/* =========================================================
   js/shop-wardrobe.js · 올림포스 꾸미기 가게 (3D 미리보기 · 구매 · 장착 · 벗기기 · 영웅 세트)
   - 기존 WorldApp.shop.openShopModal / _getModalRoot / _renderThumbSVG 인터페이스 100% 유지
   - 상단 탭 줄 확장: [무기] [투구] [의상] [영웅] [영웅세트]
   - 영웅세트 선택 시 하단 테마 탭 [마블] [그리스로마] [삼국지] [이벤트] + 세트 단위 묶음(영웅·의상·투구·무기)
   - 기존 부위 탭에서도 세트 소속(예: 제우스 세트) 배지 표시 및 스크롤 위치 유지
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

  /* ===================== 0. 영웅 세트 전용 스타일 자동 주입 (world.css 무수정 호환) ===================== */
  function injectShopSetStyles() {
    if (document.getElementById('shop-wardrobe-sets-style')) return;
    const st = document.createElement('style');
    st.id = 'shop-wardrobe-sets-style';
    st.textContent =
      /* 5탭 상단 줄 (모바일 세로 ~ 태블릿 대응, 줄바꿈 없음) */
      '#shop-tabs.shop-tabs {' +
        'grid-template-columns: 1fr 1fr 1fr 1fr 1.32fr;' +
        'gap: 4px;' +
        'padding: 7px 8px;' +
      '}' +
      '#shop-tabs .shop-tab {' +
        'display: inline-flex;' +
        'align-items: center;' +
        'justify-content: center;' +
        'gap: 2px;' +
        'padding: 0 3px;' +
        'font-size: 12.5px;' +
        'white-space: nowrap;' +
        'min-width: 0;' +
        'overflow: hidden;' +
      '}' +
      '#shop-tabs .shop-tab.is-sets-tab {' +
        'background: #FFFBEB;' +
        'color: #B45309;' +
        'border-color: #FDE68A;' +
      '}' +
      '#shop-tabs .shop-tab.is-sets-tab.active {' +
        'background: linear-gradient(135deg, #F59E0B, #EA580C);' +
        'color: #FFFFFF;' +
        'border-color: #D97706;' +
      '}' +
      '@media (max-width: 380px) {' +
        '#shop-tabs .shop-tab { font-size: 11px; gap: 1px; height: 34px; }' +
        '#shop-tabs .shop-tab .tab-ico { font-size: 11px; }' +
      '}' +
      '@media (min-width: 500px) {' +
        '#shop-tabs.shop-tabs { gap: 6px; padding: 8px 10px; }' +
        '#shop-tabs .shop-tab { font-size: 14px; height: 38px; gap: 4px; }' +
      '}' +

      /* 기존 부위 카드 소속 태그 (누구 세트인지 즉시 표시) */
      '.shop-owner-tag {' +
        'font-size: 10px;' +
        'font-weight: 800;' +
        'color: #1D4ED8;' +
        'background: #EFF6FF;' +
        'border: 1px solid #BFDBFE;' +
        'padding: 1px 6px;' +
        'border-radius: 999px;' +
        'max-width: 100%;' +
        'white-space: nowrap;' +
        'overflow: hidden;' +
        'text-overflow: ellipsis;' +
      '}' +
      '.shop-owner-tag.is-solo {' +
        'color: #64748B;' +
        'background: #F1F5F9;' +
        'border-color: #E2E8F0;' +
      '}' +
      '.shop-card.is-owned-card { background: #F8FAFC; border-color: #86EFAC; }' +
      '.shop-card.is-equipped { background: #EFF6FF; border-color: #F59E0B; }' +

      /* 영웅 세트 하단 테마 탭 바 */
      '.shop-theme-tabs {' +
        'display: grid;' +
        'grid-template-columns: repeat(4, minmax(0, 1fr));' +
        'gap: 5px;' +
        'padding: 7px 10px;' +
        'background: #FFFBEB;' +
        'border-bottom: 1.5px solid #FDE68A;' +
        'flex-shrink: 0;' +
      '}' +
      '.shop-theme-tabs.is-hidden { display: none !important; }' +
      '.shop-theme-btn {' +
        'display: inline-flex;' +
        'align-items: center;' +
        'justify-content: center;' +
        'gap: 3px;' +
        'height: 33px;' +
        'padding: 0 4px;' +
        'border-radius: 999px;' +
        'border: 1.5px solid #E2E8F0;' +
        'background: #FFFFFF;' +
        'color: #475569;' +
        'font-family: var(--font-display, "Jua", sans-serif);' +
        'font-size: 12.5px;' +
        'white-space: nowrap;' +
        'cursor: pointer;' +
        'min-width: 0;' +
      '}' +
      '.shop-theme-btn.active {' +
        'background: #1E293B;' +
        'border-color: #0F172A;' +
        'color: #FEF08A;' +
        'box-shadow: 0 2px 6px rgba(15, 23, 42, 0.22);' +
      '}' +
      '@media (max-width: 380px) {' +
        '.shop-theme-btn { font-size: 11px; gap: 2px; height: 31px; }' +
      '}' +

      /* 세트 단위 묶음 리스트 & 카드 */
      '.shop-set-list {' +
        'display: flex;' +
        'flex-direction: column;' +
        'gap: 10px;' +
      '}' +
      '.shop-set-card {' +
        'background: #FFFFFF;' +
        'border: 2px solid #E2E8F0;' +
        'border-radius: 18px;' +
        'padding: 9px;' +
        'display: flex;' +
        'flex-direction: column;' +
        'gap: 8px;' +
        'box-shadow: 0 2px 8px rgba(15, 23, 42, 0.05);' +
      '}' +
      '.shop-set-card.is-complete {' +
        'border-color: #F59E0B;' +
        'background: linear-gradient(180deg, #FFFDF5 0%, #FFFFFF 100%);' +
      '}' +
      '.shop-set-head {' +
        'display: flex;' +
        'align-items: center;' +
        'justify-content: space-between;' +
        'gap: 6px;' +
        'flex-wrap: wrap;' +
      '}' +
      '.shop-set-title-wrap {' +
        'display: flex;' +
        'align-items: center;' +
        'gap: 5px;' +
        'min-width: 0;' +
        'flex: 1 1 auto;' +
      '}' +
      '.shop-set-name {' +
        'font-family: var(--font-display, "Jua", sans-serif);' +
        'font-size: 15px;' +
        'color: #0F172A;' +
        'white-space: nowrap;' +
        'overflow: hidden;' +
        'text-overflow: ellipsis;' +
      '}' +
      '.shop-set-prog {' +
        'font-size: 10.5px;' +
        'font-weight: 900;' +
        'padding: 2px 7px;' +
        'border-radius: 999px;' +
        'background: #F1F5F9;' +
        'color: #475569;' +
        'white-space: nowrap;' +
        'flex-shrink: 0;' +
      '}' +
      '.shop-set-prog.is-partial { background: #DCFCE7; color: #15803D; }' +
      '.shop-set-prog.is-full { background: #FEF3C7; color: #B45309; border: 1px solid #F59E0B; }' +
      '.shop-set-actions {' +
        'display: inline-flex;' +
        'align-items: center;' +
        'gap: 4px;' +
        'flex-shrink: 0;' +
      '}' +
      '.shop-set-btn {' +
        'height: 26px;' +
        'padding: 0 8px;' +
        'border-radius: 999px;' +
        'border: 1.5px solid #CBD5E1;' +
        'background: #F8FAFC;' +
        'color: #334155;' +
        'font-size: 11px;' +
        'font-weight: 900;' +
        'cursor: pointer;' +
        'white-space: nowrap;' +
      '}' +
      '.shop-set-btn:active { transform: scale(0.95); }' +
      '.shop-set-btn.is-equip {' +
        'background: #10B981;' +
        'border-color: #059669;' +
        'color: #FFFFFF;' +
      '}' +
      '.shop-set-btn.is-equip:disabled {' +
        'background: #2563EB;' +
        'border-color: #1D4ED8;' +
        'color: #FFFFFF;' +
        'opacity: 0.92;' +
        'cursor: default;' +
      '}' +

      /* 세트 내부 4요소 묶음 (영웅 · 의상 · 투구 · 무기) */
      '.shop-set-row {' +
        'display: grid;' +
        'grid-template-columns: repeat(4, minmax(0, 1fr));' +
        'gap: 5px;' +
      '}' +
      '.shop-set-row.is-3col {' +
        'grid-template-columns: repeat(3, minmax(0, 1fr));' +
      '}' +
      '.shop-set-slot.shop-card {' +
        'padding: 6px 3px;' +
        'border-radius: 13px;' +
        'gap: 3px;' +
        'min-width: 0;' +
      '}' +
      '.shop-set-slot .shop-slot-lbl {' +
        'font-size: 9.5px;' +
        'font-weight: 900;' +
        'padding: 1px 6px;' +
        'border-radius: 999px;' +
        'background: #F1F5F9;' +
        'color: #334155;' +
        'white-space: nowrap;' +
      '}' +
      '.shop-set-slot .shop-slot-lbl.is-hero { background: #FEF3C7; color: #92400E; }' +
      '.shop-set-slot .shop-art { width: 44px; height: 44px; }' +
      '.shop-set-slot .shop-art svg { width: 44px; height: 44px; }' +
      '.shop-set-slot .shop-item-name {' +
        'font-size: 10.5px;' +
        'min-height: 24px;' +
        'line-height: 1.15;' +
        'word-break: keep-all;' +
      '}' +
      '.shop-set-slot .shop-price-pill {' +
        'font-size: 10px;' +
        'padding: 2px 6px;' +
      '}' +
      '@media (min-width: 500px) {' +
        '.shop-set-slot .shop-art { width: 52px; height: 52px; }' +
        '.shop-set-slot .shop-art svg { width: 52px; height: 52px; }' +
        '.shop-set-slot .shop-item-name { font-size: 11.5px; }' +
      '}' +

      /* 이벤트 탭 단독 컬렉션 섹션 & 빈 테마 안내 */
      '.shop-col-head {' +
        'display: flex;' +
        'align-items: center;' +
        'justify-content: space-between;' +
        'gap: 6px;' +
        'padding: 2px 2px 4px;' +
        'border-bottom: 1.5px dashed #E2E8F0;' +
      '}' +
      '.shop-col-title {' +
        'font-family: var(--font-display, "Jua", sans-serif);' +
        'font-size: 14.5px;' +
        'color: #1E293B;' +
      '}' +
      '.shop-empty-theme {' +
        'text-align: center;' +
        'padding: 28px 14px;' +
        'border-radius: 18px;' +
        'background: #F8FAFC;' +
        'border: 2px dashed #CBD5E1;' +
        'color: #475569;' +
      '}' +
      '.shop-empty-theme-ico { font-size: 38px; margin-bottom: 6px; }' +
      '.shop-empty-theme-title {' +
        'font-family: var(--font-display, "Jua", sans-serif);' +
        'font-size: 16px;' +
        'color: #0F172A;' +
        'margin-bottom: 4px;' +
      '}' +
      '.shop-empty-theme-sub { font-size: 12px; font-weight: 700; line-height: 1.45; }';
    document.head.appendChild(st);
  }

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

  /* ===================== 2. 꾸미기 가게 모달 (투구·의상·무기 벗기기 + 영웅 세트 내장) ===================== */
  function openShopModal(opts) {
    opts = opts || {};
    const onChanged = opts.onChanged || function () {};
    const onClosed = opts.onClosed || function () {};
    const data = global.MythRPG && global.MythRPG.data;
    if (!data) return;

    injectShopSetStyles();
    disposeShopViewer();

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
          return { kind: 'item', slot: it.slot, id: it.id, name: it.name, rarity: it.rarity, setId: it.setId, setName: it.setName };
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

    function renderSetCardHTML(set, s) {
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

    function renderEventCollectionHTML(col, s) {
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

    function renderGrid(preserveScroll) {
      const s = WorldApp.state.get();
      const wrap = document.getElementById('shop-grid-wrap');
      const prevScrollTop = preserveScroll ? wrap.scrollTop : 0;
      const themeBar = document.getElementById('shop-theme-tabs');

      if (activeTab === 'sets') {
        themeBar.classList.remove('is-hidden');
        document.querySelectorAll('#shop-theme-tabs .shop-theme-btn').forEach(function (b) {
          b.classList.toggle('active', b.getAttribute('data-theme') === activeTheme);
        });

        const sets = getSetsForTheme(activeTheme, data);
        const blocks = sets.map(function (set) { return renderSetCardHTML(set, s); });

        if (activeTheme === 'event') {
          const cols = getStandaloneCollections(data);
          cols.forEach(function (col) { blocks.push(renderEventCollectionHTML(col, s)); });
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
      const list = getListForTab(activeTab);

      wrap.innerHTML = '<div class="shop-grid">' + list.map(function (entry) {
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
        const list = getListForTab(activeTab);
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

  shop.openShopModal = openShopModal;
  shop.disposeShopViewer = disposeShopViewer;
})(window);
