/* =========================================================
   js/shop.js · 꾸미기 가게(벗기기 포함) · A안 통합 가챠 상자 · 부모 확인 게이트 & 부모 설정
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});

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

  /* ===================== 2. A안 통합 보상 상자 (캐쉬 65% · 아이템 35%, 5회 천장) ===================== */
  function openGachaModal(opts) {
    opts = opts || {};
    const onChanged = opts.onChanged || function () {};
    const onClosed = opts.onClosed || function () {};
    const root = getModalRoot();

    function renderClosedChest() {
      const s = WorldApp.state.get();
      if (s.pendingBoxes <= 0) {
        root.innerHTML = '';
        onClosed();
        return;
      }
      const pityRemain = Math.max(1, 5 - s.cashMissStreak);
      const pityMsg = s.cashMissStreak >= 4
        ? '✨ 이번 상자는 <b>아이템 100% 확정!</b>'
        : ('아이템 확정 천장까지 앞으로 <b>' + pityRemain + '회</b>');

      root.innerHTML =
        '<div class="w-backdrop">' +
          '<div class="w-modal" role="dialog" aria-modal="true" aria-label="보상 상자 열기">' +
            '<div class="w-modal-head">' +
              '<h2 class="w-modal-title">🎁 올림포스 보상 상자 (' + s.pendingBoxes + '개)</h2>' +
              '<button type="button" class="w-close-btn" id="gx-close">✕</button>' +
            '</div>' +
            '<div class="w-modal-body">' +
              '<div class="result-box">' +
                '<div class="gacha-chest" id="gx-chest-btn" title="눌러서 열기">🎁</div>' +
                '<h3 class="result-headline">상자를 톡 눌러 열어 보자!</h3>' +
                '<div class="gacha-odds-box">' +
                  '💰 캐쉬 65% (+30 / +60 / +120) · ⚔️ 아이템 35% (일반20 · 희귀10 · 영웅4 · 전설1)<br/>' +
                  pityMsg + ' · 중복 아이템은 정가 100% 캐쉬 환급!' +
                '</div>' +
                '<button type="button" class="w-primary-btn" id="gx-open-btn" style="width:100%;">✨ 상자 열기!</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      const trigger = function () {
        const reward = WorldApp.state.openRewardBox();
        if (!reward) return;
        if (global.MathBank && global.MathBank.sound) {
          global.MathBank.sound.playVictory();
          global.MathBank.sound.burstConfetti(
            reward.rewardType === 'item' && reward.rarity === 'legendary' ? 45 : 22
          );
        }
        onChanged();
        renderReveal(reward);
      };
      document.getElementById('gx-chest-btn').addEventListener('click', trigger);
      document.getElementById('gx-open-btn').addEventListener('click', trigger);
      document.getElementById('gx-close').addEventListener('click', function () {
        root.innerHTML = '';
        onClosed();
      });
    }

    function renderReveal(reward) {
      const nextBtnText = reward.remainingBoxes > 0
        ? ('🎁 남은 상자 열기 (' + reward.remainingBoxes + '개)')
        : '확인';

      if (reward.rewardType === 'cash') {
        root.innerHTML =
          '<div class="w-backdrop">' +
            '<div class="w-modal" role="dialog" aria-modal="true" aria-label="캐쉬 획득">' +
              '<div class="w-modal-head" style="background:' + reward.color + ';">' +
                '<h2 class="w-modal-title">💰 캐쉬 당첨!</h2>' +
              '</div>' +
              '<div class="w-modal-body">' +
                '<div class="result-box">' +
                  '<div class="gacha-reveal-card" style="border-color:' + reward.color + ';">' +
                    '<span class="shop-rarity-tag" style="background:' + reward.color + ';font-size:13px;padding:4px 12px;">' + reward.title + '</span>' +
                    '<div class="gacha-art-big">💰</div>' +
                    '<h3 class="result-headline">+' + reward.cashAmount.toLocaleString() + ' 캐쉬!</h3>' +
                    '<div class="refund-pill">꾸미기 가게에서 원하는 장비를 살 수 있어!</div>' +
                  '</div>' +
                  '<button type="button" class="w-primary-btn is-blue" id="gx-next" style="width:100%;">' + nextBtnText + '</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>';
      } else {
        const rInfo = reward.rarityInfo;
        const dupHtml = reward.isDuplicate
          ? '<div class="refund-pill">♻️ 이미 보유 중! 정가 100% <b>+' + reward.refundCash.toLocaleString() + ' 캐쉬</b> 환급!</div>'
          : '<div class="refund-pill" style="background:#DCFCE7;border-color:#22C55E;color:#15803D;">✨ NEW! 새로운 ' + reward.slotLabel + ' 획득!' + (reward.pityTriggered ? ' (천장 확정!)' : '') + '</div>';

        const equipBtnHtml = !reward.isDuplicate
          ? '<button type="button" class="w-primary-btn is-green" id="gx-equip" style="width:100%;">바로 장착하기!</button>'
          : '';

        root.innerHTML =
          '<div class="w-backdrop">' +
            '<div class="w-modal" role="dialog" aria-modal="true" aria-label="아이템 획득">' +
              '<div class="w-modal-head" style="background:' + rInfo.color + ';">' +
                '<h2 class="w-modal-title">✨ ' + rInfo.label + ' 등급 획득!</h2>' +
              '</div>' +
              '<div class="w-modal-body">' +
                '<div class="result-box">' +
                  '<div class="gacha-reveal-card" style="border-color:' + rInfo.color + ';">' +
                    '<span class="shop-rarity-tag" style="background:' + rInfo.color + ';font-size:13px;padding:4px 12px;">' + rInfo.label + ' · ' + reward.slotLabel + '</span>' +
                    '<div class="gacha-art-big">' + renderThumbSVG(reward.kind, reward.id) + '</div>' +
                    '<h3 class="result-headline">' + reward.name + '</h3>' +
                    dupHtml +
                  '</div>' +
                  equipBtnHtml +
                  '<button type="button" class="w-primary-btn is-blue" id="gx-next" style="width:100%;">' + nextBtnText + '</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>';

        const eqBtn = document.getElementById('gx-equip');
        if (eqBtn) {
          eqBtn.addEventListener('click', function () {
            WorldApp.state.equip(reward.slot, reward.id);
            if (global.MythRPG && global.MythRPG.audio) global.MythRPG.audio.playEquip();
            onChanged(reward.slot);
            eqBtn.disabled = true;
            eqBtn.textContent = '장착 완료!';
          });
        }
      }

      document.getElementById('gx-next').addEventListener('click', function () {
        if (reward.remainingBoxes > 0) renderClosedChest();
        else { root.innerHTML = ''; onClosed(); }
      });
    }

    renderClosedChest();
  }

  /* ===================== 3. 부모 확인 게이트 (설정 입장 전 곱셈 문제) ===================== */
  const PARENT_GATE_POOL = [
    { a: 12, b: 4 }, { a: 13, b: 4 }, { a: 14, b: 3 }, { a: 15, b: 3 },
    { a: 16, b: 3 }, { a: 17, b: 3 }, { a: 18, b: 3 }, { a: 19, b: 3 },
    { a: 14, b: 4 }, { a: 15, b: 4 }, { a: 16, b: 4 }, { a: 12, b: 6 },
    { a: 13, b: 5 }, { a: 14, b: 5 }, { a: 12, b: 7 }, { a: 13, b: 6 },
    { a: 17, b: 4 }, { a: 18, b: 4 }
  ];

  function makeParentQuiz() {
    const p = PARENT_GATE_POOL[Math.floor(Math.random() * PARENT_GATE_POOL.length)];
    const ans = p.a * p.b;
    const set = {};
    set[ans] = true;
    const deltas = [-12, -10, -8, -6, -4, -3, 3, 4, 6, 8, 10, 12];
    const choices = [ans];
    while (choices.length < 4) {
      const d = deltas[Math.floor(Math.random() * deltas.length)];
      const cand = ans + d;
      if (cand > 15 && !set[cand]) { set[cand] = true; choices.push(cand); }
    }
    for (let i = choices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = choices[i]; choices[i] = choices[j]; choices[j] = tmp;
    }
    return { expr: p.a + ' × ' + p.b + ' = ?', ans: ans, choices: choices };
  }

  function openParentGateModal(opts) {
    opts = opts || {};
    const onPassed = opts.onPassed || function () {};
    const onCancel = opts.onCancel || function () {};
    const root = getModalRoot();
    let quiz = makeParentQuiz();
    let errText = '';

    function render() {
      root.innerHTML =
        '<div class="w-backdrop">' +
          '<div class="w-modal" style="max-width:390px;" role="dialog" aria-modal="true" aria-label="부모님 확인">' +
            '<div class="w-modal-head">' +
              '<h2 class="w-modal-title">🔒 부모님 확인</h2>' +
              '<button type="button" class="w-close-btn" id="pg-close">✕</button>' +
            '</div>' +
            '<div class="w-modal-body">' +
              '<div class="result-box">' +
                '<div style="font-size:14px;font-weight:800;color:#475569;">설정 메뉴는 부모님 전용이에요.<br/>아래 곱셈의 정답을 눌러 입장해 주세요.</div>' +
                '<div class="pg-expr">' + quiz.expr + '</div>' +
                (errText ? '<div style="color:#DC2626;font-weight:800;font-size:13px;">' + errText + '</div>' : '') +
                '<div class="pg-choices">' +
                  quiz.choices.map(function (c) {
                    return '<button type="button" class="pg-choice-btn" data-ans="' + c + '">' + c + '</button>';
                  }).join('') +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      document.getElementById('pg-close').addEventListener('click', function () {
        root.innerHTML = '';
        onCancel();
      });

      root.querySelectorAll('.pg-choice-btn').forEach(function (b) {
        b.addEventListener('click', function () {
          const v = Number(b.getAttribute('data-ans'));
          if (v === quiz.ans) {
            if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playPop();
            root.innerHTML = '';
            onPassed();
          } else {
            if (global.MythRPG && global.MythRPG.audio) global.MythRPG.audio.playGentleWrong();
            errText = '앗, 틀렸어요! 새 문제로 다시 확인해 주세요.';
            quiz = makeParentQuiz();
            render();
          }
        });
      });
    }
    render();
  }

  function escAttr(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  let ttsTestSeq = 0;
  const TTS_TEST_PHRASES = [
    '안녕하세요! 올림포스 수학 월드 음성이 정상적으로 연결되었습니다.',
    '반갑습니다! 올림포스 수학 월드 음성이 또렷하게 잘 들리나요?'
  ];

  /* ===================== 4. 부모님 설정 모달 ===================== */
  function openSettingsModal(opts) {
    opts = opts || {};
    const onBeforeProfileSwitch = opts.onBeforeProfileSwitch || opts.onBeforeGradeSwitch || function () {};
    const onProfileSwitch = opts.onProfileSwitch || opts.onGradeSwitch || function () {};
    const onProfileRenamed = opts.onProfileRenamed || function () {};
    const onStageChanged = opts.onStageChanged || function () {};
    const onSnapshotRestored = opts.onSnapshotRestored || function () {};
    const onEquipmentReset = opts.onEquipmentReset || function () {};
    const onSettingsChanged = opts.onSettingsChanged || function () {};
    const onMyHomeLockChanged = opts.onMyHomeLockChanged || function () {};
    const onTestMyHome = opts.onTestMyHome || function () {};
    const onArcadeLockChanged = opts.onArcadeLockChanged || function () {};
    const onTestArcade = opts.onTestArcade || function () {};
    const onPokemonLockChanged = opts.onPokemonLockChanged || function () {};
    const onTestPokemon = opts.onTestPokemon || function () {};
    const onClosed = opts.onClosed || function () {};
    const root = getModalRoot();

    let statusNotice = '';

    function render() {
      const profiles = WorldApp.state.getProfiles();
      const activeId = WorldApp.state.getActiveProfileId();
      const profileName = WorldApp.state.getProfileName();
      const g = WorldApp.state.getGrade();
      const s = WorldApp.state.get();
      const myHomeUnlocked = WorldApp.state.isMyHomeUnlocked ? WorldApp.state.isMyHomeUnlocked() : false;
      const arcadeUnlocked = WorldApp.state.isArcadeUnlocked ? WorldApp.state.isArcadeUnlocked() : false;
      const pokemonUnlocked = WorldApp.state.isPokemonUnlocked ? WorldApp.state.isPokemonUnlocked() : false;
      const curRoomLevel = (WorldApp.myhome && typeof WorldApp.myhome.getRoomLevel === 'function')
        ? WorldApp.myhome.getRoomLevel(activeId, g)
        : 1;
      const curStages = WorldApp.stages.getStages(g);
      const curStageIdx = WorldApp.state.getGradeStageIndex(g);
      const snapMeta = WorldApp.state.getSnapshotMeta();
      const snapStr = snapMeta
        ? ('마지막 백업: ' + new Date(snapMeta.savedAt).toLocaleString('ko-KR'))
        : '저장된 백업 없음';

      // 구글 라이브 TTS 상태 확인
      const sp = global.MathBank && global.MathBank.speech;
      const spSt = sp && sp.getStatus ? sp.getStatus() : { mode: 'device', hasKey: false, sharedKey: false, connected: false, voice: 'Aoede', engine: 'auto' };
      const spCfg = sp && sp.getLiveConfig ? sp.getLiveConfig() : { apiKey: '', voice: 'Aoede', engine: 'auto' };

      let ttsBadgeCls = 'is-device';
      let ttsBadgeTxt = '기기 기본 TTS';
      if (spSt.mode === 'live' && spSt.connected) {
        ttsBadgeCls = 'is-live';
        ttsBadgeTxt = '🟢 구글 라이브 TTS 연결됨';
      } else if (spSt.mode === 'live' && spSt.hasKey) {
        ttsBadgeCls = 'is-ready';
        ttsBadgeTxt = '🔵 구글 라이브 TTS 준비됨 (테스트 시 연결)';
      }

      const keySourceTxt = spSt.hasKey
        ? (spSt.sharedKey ? '다른 앱(word/문제은행) 공유 API 키 자동 연동 중' : '직접 입력된 API 키 사용 중')
        : 'API 키 미등록 (현재 기기 기본 음성으로 동작)';

      root.innerHTML =
        '<div class="w-backdrop">' +
          '<div class="w-modal" role="dialog" aria-modal="true" aria-label="부모님 설정">' +
            '<div class="w-modal-head">' +
              '<h2 class="w-modal-title">⚙️ 부모님 관리 설정</h2>' +
              '<button type="button" class="w-close-btn" id="set-close">✕</button>' +
            '</div>' +
            '<div class="w-modal-body">' +
              (statusNotice ? '<div class="refund-pill" style="display:block;text-align:center;margin-bottom:10px;background:#DCFCE7;border-color:#22C55E;color:#15803D;">' + statusNotice + '</div>' : '') +

              // 1) 아이 프로필 선택 & 이름 변경
              '<div class="setting-section">' +
                '<div class="setting-label"><span>👦 아이 프로필 선택 & 이름 변경</span><small style="color:#64748B;">아이별 완전 분리</small></div>' +
                '<div class="grade-switch-row">' +
                  profiles.map(function (p) {
                    const isAct = p.id === activeId;
                    return (
                      '<button type="button" class="grade-choice-btn' + (isAct ? ' active' : '') + '" data-profile-id="' + escAttr(p.id) + '">' +
                        escAttr(p.name) + '<br/><small style="font-size:11px;opacity:.85;">' + p.grade + '학년 연산</small>' +
                      '</button>'
                    );
                  }).join('') +
                '</div>' +
                '<div class="profile-rename-row">' +
                  '<input type="text" class="setting-input" id="set-profile-name" maxlength="12" placeholder="아이 이름 입력" value="' + escAttr(profileName) + '" />' +
                  '<button type="button" class="w-primary-btn is-blue" id="btn-rename-profile">✏️ 이름 저장</button>' +
                '</div>' +
              '</div>' +

              // 2) 현재 아이의 연산 학년 & 단계 수정 & 스냅샷 백업/복원
              '<div class="setting-section">' +
                '<div class="setting-label"><span>⛰️ ' + escAttr(profileName) + ' · 연산 학년 & 단계</span></div>' +
                '<div class="grade-switch-row" style="margin-bottom:8px;">' +
                  '<button type="button" class="grade-choice-btn' + (g === 1 ? ' active' : '') + '" data-grade="1">1학년 연산<br/><small style="font-size:11px;opacity:.85;">33단계</small></button>' +
                  '<button type="button" class="grade-choice-btn' + (g === 2 ? ' active' : '') + '" data-grade="2">2학년 연산<br/><small style="font-size:11px;opacity:.85;">54단계 (덧뺄→구구단)</small></button>' +
                '</div>' +
                '<div class="stage-row">' +
                  '<span class="stage-row-title">' + g + '학년 연산 단계 (1~' + curStages.length + '단계 · 선택 시 즉시 적용)</span>' +
                  '<select class="stage-select" id="set-cur-stage">' +
                    curStages.map(function (st) {
                      return '<option value="' + st.index + '"' + (st.index === curStageIdx ? ' selected' : '') + '>' + st.fullLabel + '</option>';
                    }).join('') +
                  '</select>' +
                '</div>' +
                '<div class="btn-row-2">' +
                  '<button type="button" class="w-primary-btn is-green" id="btn-save-stage-snap">💾 현 단계 저장</button>' +
                  '<button type="button" class="w-primary-btn is-slate" id="btn-restore-snap"' + (snapMeta ? '' : ' disabled') + '>📂 저장본 불러오기</button>' +
                '</div>' +
                '<div class="mini-hint">' + snapStr + ' · 학년을 바꿔도 ' + escAttr(profileName) + '의 캐쉬와 장비는 그대로 유지됩니다.</div>' +
              '</div>' +

              // 3) 구글 라이브 TTS 연결 확인
              '<div class="setting-section">' +
                '<div class="setting-label"><span>🔊 구글 라이브 TTS 연결 확인</span></div>' +
                '<div class="tts-status-card">' +
                  '<div>상태: <span class="tts-badge ' + ttsBadgeCls + '" id="tts-st-badge">' + ttsBadgeTxt + '</span></div>' +
                  '<div>API 키: <b>' + keySourceTxt + '</b></div>' +
                '</div>' +
                '<div class="tts-select-grid">' +
                  '<select class="stage-select" id="set-tts-engine">' +
                    '<option value="auto"' + (spCfg.engine !== 'device' ? ' selected' : '') + '>엔진: 자동 (Live 우선)</option>' +
                    '<option value="device"' + (spCfg.engine === 'device' ? ' selected' : '') + '>엔진: 기기 기본만</option>' +
                  '</select>' +
                  '<select class="stage-select" id="set-tts-voice">' +
                    '<option value="Aoede"' + (spCfg.voice !== 'Puck' ? ' selected' : '') + '>👩 여자 선생님 (Aoede)</option>' +
                    '<option value="Puck"' + (spCfg.voice === 'Puck' ? ' selected' : '') + '>👨 남자 선생님 (Puck)</option>' +
                  '</select>' +
                '</div>' +
                '<input type="password" class="setting-input" id="set-tts-apikey" placeholder="Gemini API 키 직접 입력 (비워두면 공유 키 사용)" value="' + escAttr(spCfg.apiKey || '') + '" />' +
                '<div class="btn-row-2">' +
                  '<button type="button" class="w-primary-btn is-blue" id="btn-tts-save">🔑 키·음성 저장</button>' +
                  '<button type="button" class="w-primary-btn is-green" id="btn-tts-test">🔊 연결 테스트</button>' +
                '</div>' +
                '<div class="setting-toggle-row" style="margin-top:6px;">' +
                  '<span>문제 열릴 때 자동 읽어주기</span>' +
                  '<input type="checkbox" id="set-autoread" style="width:20px;height:20px;"' + (s.settings.autoRead ? ' checked' : '') + ' />' +
                '</div>' +
                '<div class="setting-toggle-row">' +
                  '<span>효과음 켜기</span>' +
                  '<input type="checkbox" id="set-sound" style="width:20px;height:20px;"' + (!s.settings.muted ? ' checked' : '') + ' />' +
                '</div>' +
              '</div>' +

              // 4) 마이홈 잠금 관리 (부모 확인 후 개방 + 테스트 입장 + 가구 전체 개방 + 집 확장 확인)
              '<div class="setting-section">' +
                '<div class="setting-label"><span>🏠 마이홈 잠금 관리</span><small style="color:' + (myHomeUnlocked ? '#059669' : '#DC2626') + ';font-weight:800;">' + (myHomeUnlocked ? '🔓 개방됨' : '🔒 잠김 (기본)') + '</small></div>' +
                '<div class="setting-toggle-row">' +
                  '<span>마이홈 잠금 해제 (아이에게 공개)</span>' +
                  '<input type="checkbox" id="set-myhome-unlock" style="width:20px;height:20px;"' + (myHomeUnlocked ? ' checked' : '') + ' />' +
                '</div>' +
                '<div class="stage-row" style="margin-top:8px;">' +
                  '<span class="stage-row-title">📐 방 크기 테스트 (집 확장 확인 · 현재 Lv.' + curRoomLevel + ')</span>' +
                  '<div class="grade-switch-row" style="grid-template-columns:repeat(3,1fr);">' +
                    '<button type="button" class="grade-choice-btn' + (curRoomLevel === 1 ? ' active' : '') + '" data-room-lv="1">Lv.1<br/><small style="font-size:10.5px;opacity:.85;">6×6 기본</small></button>' +
                    '<button type="button" class="grade-choice-btn' + (curRoomLevel === 2 ? ' active' : '') + '" data-room-lv="2">Lv.2<br/><small style="font-size:10.5px;opacity:.85;">8×8 확장</small></button>' +
                    '<button type="button" class="grade-choice-btn' + (curRoomLevel === 3 ? ' active' : '') + '" data-room-lv="3">Lv.3<br/><small style="font-size:10.5px;opacity:.85;">10×10 대저택</small></button>' +
                  '</div>' +
                '</div>' +
                '<button type="button" class="w-primary-btn is-green" id="btn-test-myhome" style="width:100%;margin-top:8px;">🏠 부모님 테스트 입장 (' + escAttr(profileName) + ')</button>' +
                '<div class="btn-row-2">' +
                  '<button type="button" class="w-primary-btn" id="btn-unlock-myhome-all">✨ 가구 전체 개방</button>' +
                  '<button type="button" class="w-primary-btn is-danger" id="btn-reset-myhome">🔄 마이홈 초기화</button>' +
                '</div>' +
                '<div class="mini-hint">• 방 크기(Lv.1~3)와 <b>[가구 전체 개방]</b> 후 <b>[부모님 테스트 입장]</b>으로 확장 방·배치를 바로 확인해 보세요.</div>' +
              '</div>' +

              // 5) 신전 게임장 (3D 미니게임 5종) 잠금 관리
              '<div class="setting-section">' +
                '<div class="setting-label"><span>🎮 신전 게임장 (미니게임 5종)</span><small style="color:' + (arcadeUnlocked ? '#059669' : '#DC2626') + ';font-weight:800;">' + (arcadeUnlocked ? '🔓 개방됨' : '🔒 잠김 (기본)') + '</small></div>' +
                '<div class="setting-toggle-row">' +
                  '<span>신전 게임장 잠금 해제 (아이에게 공개)</span>' +
                  '<input type="checkbox" id="set-arcade-unlock" style="width:20px;height:20px;"' + (arcadeUnlocked ? ' checked' : '') + ' />' +
                '</div>' +
                '<button type="button" class="w-primary-btn is-blue" id="btn-test-arcade" style="width:100%;margin-top:8px;">🎮 부모님 테스트 입장 (5종 미니게임)</button>' +
                '<div class="mini-hint">• 티켓 제한 없이 5종 미니게임을 자유롭게 테스트한 뒤, 준비되면 위 잠금 해제를 켜 주세요.</div>' +
              '</div>' +

              // 5-B) 포켓몬 던전 (영단어 배틀) 잠금 관리
              '<div class="setting-section">' +
                '<div class="setting-label"><span>⚽ 포켓몬 던전 (영단어 배틀)</span><small style="color:' + (pokemonUnlocked ? '#059669' : '#DC2626') + ';font-weight:800;">' + (pokemonUnlocked ? '🔓 개방됨' : '🔒 잠김 (기본)') + '</small></div>' +
                '<div class="setting-toggle-row">' +
                  '<span>포켓몬 던전 잠금 해제 (아이에게 공개)</span>' +
                  '<input type="checkbox" id="set-pokemon-unlock" style="width:20px;height:20px;"' + (pokemonUnlocked ? ' checked' : '') + ' />' +
                '</div>' +
                '<button type="button" class="w-primary-btn is-green" id="btn-test-pokemon" style="width:100%;margin-top:8px;">⚽ 부모님 테스트 입장 (포켓몬 축구장)</button>' +
                '<div class="mini-hint">• 잠금 상태에서는 메인월드에서 입장이 제한되며, <b>[부모님 테스트 입장]</b>으로 먼저 확인해 볼 수 있어요.</div>' +
              '</div>' +

              // 6) 장비 관리 (모든 장비 개방 / 장비 초기화)
              '<div class="setting-section">' +
                '<div class="setting-label"><span>🧰 장비 관리 (' + escAttr(profileName) + ')</span></div>' +
                '<div class="btn-row-2" style="margin-top:0;">' +
                  '<button type="button" class="w-primary-btn" id="btn-unlock-all">✨ 모든 장비 개방</button>' +
                  '<button type="button" class="w-primary-btn is-danger" id="btn-reset-equip">🔄 장비 초기화</button>' +
                '</div>' +
                '<div class="mini-hint">• <b>장비 초기화</b>: 캐쉬 0, 기본 영웅(아폴론) + 나무 검 1개로 되돌림 (연산 단계는 유지)<br/>• <b>기존 올림푸스 수학게임</b>의 데이터와는 전혀 공유되지 않습니다.</div>' +
              '</div>' +

              '<button type="button" class="w-primary-btn is-blue" id="set-done" style="width:100%;">설정 닫기</button>' +
            '</div>' +
          '</div>' +
        '</div>';

      // 아이 프로필 전환 (전환 전에 현재 프로필 던전 진행 안전 저장)
      root.querySelectorAll('[data-profile-id]').forEach(function (b) {
        b.addEventListener('click', function () {
          const nextPid = b.getAttribute('data-profile-id');
          if (nextPid && nextPid !== WorldApp.state.getActiveProfileId()) {
            onBeforeProfileSwitch();
            WorldApp.state.switchProfile(nextPid);
            statusNotice = '👦 ' + WorldApp.state.getProfileName() + ' 프로필로 전환했어요!';
            onProfileSwitch(nextPid);
            render();
          }
        });
      });

      // 아이 이름 저장
      document.getElementById('btn-rename-profile').addEventListener('click', function () {
        const inp = document.getElementById('set-profile-name');
        const nextName = inp ? inp.value.trim() : '';
        if (!nextName) {
          statusNotice = '⚠️ 아이 이름을 입력해 주세요.';
          render();
          return;
        }
        const savedName = WorldApp.state.renameProfile(activeId, nextName);
        statusNotice = '✏️ 프로필 이름을 "' + savedName + '"(으)로 저장했어요!';
        onProfileRenamed(activeId, savedName);
        render();
      });

      // 현재 아이의 연산 학년 전환 (캐쉬·장비는 그대로 유지)
      root.querySelectorAll('[data-grade]').forEach(function (b) {
        b.addEventListener('click', function () {
          const nextG = Number(b.getAttribute('data-grade'));
          if (nextG !== WorldApp.state.getGrade()) {
            WorldApp.state.setGrade(nextG);
            statusNotice = '⛰️ ' + WorldApp.state.getProfileName() + '의 연산을 ' + nextG + '학년 과정으로 변경했어요!';
            onStageChanged(nextG, WorldApp.state.getGradeStageIndex(nextG));
            render();
          }
        });
      });

      // 현재 학년 연산 단계 드롭다운 변경 시 즉시 적용
      document.getElementById('set-cur-stage').addEventListener('change', function (e) {
        const idx = Number(e.target.value);
        const curG = WorldApp.state.getGrade();
        WorldApp.state.setGradeStageIndex(curG, idx);
        statusNotice = '✅ ' + WorldApp.state.getProfileName() + ' · ' + curG + '학년 연산 단계를 ' + (idx + 1) + '단계로 변경했어요!';
        onStageChanged(curG, idx);
        render();
      });

      // 현 단계/프로필 전체 스냅샷 백업 저장
      document.getElementById('btn-save-stage-snap').addEventListener('click', function () {
        const curG = WorldApp.state.getGrade();
        const curIdx = Number(document.getElementById('set-cur-stage').value);
        const prevIdx = WorldApp.state.getGradeStageIndex(curG);
        WorldApp.state.setGradeStageIndex(curG, curIdx);
        if (prevIdx !== curIdx) onStageChanged(curG, curIdx);
        WorldApp.state.saveSnapshot();
        statusNotice = '💾 전체 아이 프로필 백업 저장 완료!';
        onSettingsChanged();
        render();
      });

      // 스냅샷 복원 (복원된 activeDungeon을 덮어쓰지 않도록 onSnapshotRestored 사용)
      document.getElementById('btn-restore-snap').addEventListener('click', function () {
        if (!global.confirm('마지막으로 저장한 단계와 프로필 백업으로 복원할까요?')) return;
        if (WorldApp.state.restoreSnapshot()) {
          statusNotice = '📂 저장된 백업으로 복원했어요!';
          onSnapshotRestored();
          render();
        }
      });

      // 구글 라이브 TTS 설정 저장 & 테스트
      document.getElementById('btn-tts-save').addEventListener('click', function () {
        if (sp && sp.setLiveConfig) {
          sp.setLiveConfig({
            engine: document.getElementById('set-tts-engine').value,
            voice: document.getElementById('set-tts-voice').value,
            apiKey: document.getElementById('set-tts-apikey').value.trim()
          });
          statusNotice = '🔑 구글 라이브 TTS 설정을 저장했어요!';
          render();
        }
      });

      document.getElementById('btn-tts-test').addEventListener('click', function () {
        if (!sp) return;
        sp.setLiveConfig({
          engine: document.getElementById('set-tts-engine').value,
          voice: document.getElementById('set-tts-voice').value,
          apiKey: document.getElementById('set-tts-apikey').value.trim()
        });
        statusNotice = '🔊 테스트 음성을 재생하고 연결을 확인 중이에요...';
        render();
        const phrase = TTS_TEST_PHRASES[ttsTestSeq % TTS_TEST_PHRASES.length];
        ttsTestSeq += 1;
        sp.speak(phrase, true, function () {
          const after = sp.getStatus ? sp.getStatus() : {};
          if (after.mode !== 'live') {
            statusNotice = '⚪ 기기 기본 음성으로 정상 재생됨';
          } else if (after.connected) {
            statusNotice = '🟢 구글 라이브 TTS 연결 성공!';
          } else {
            statusNotice = '🟡 Live 연결 응답 지연으로 기기 음성 폴백됨';
          }
          if (document.getElementById('set-close')) render();
        });
      });

      document.getElementById('set-autoread').addEventListener('change', function (e) {
        WorldApp.state.updateSettings({ autoRead: !!e.target.checked });
        onSettingsChanged();
      });

      document.getElementById('set-sound').addEventListener('change', function (e) {
        const muted = !e.target.checked;
        WorldApp.state.updateSettings({ muted: muted });
        if (global.MythRPG && global.MythRPG.audio) global.MythRPG.audio.setMuted(muted);
        onSettingsChanged();
      });

      // 마이홈 잠금 해제 토글
      document.getElementById('set-myhome-unlock').addEventListener('change', function (e) {
        const nextUnlocked = !!e.target.checked;
        if (WorldApp.state.setMyHomeUnlocked) WorldApp.state.setMyHomeUnlocked(nextUnlocked);
        statusNotice = nextUnlocked
          ? '🔓 마이홈 잠금이 해제되었어요! 메인월드에서 입장할 수 있어요.'
          : '🔒 마이홈을 다시 잠갔어요.';
        onMyHomeLockChanged(nextUnlocked);
        render();
      });

      // 부모님 테스트 입장 (잠금 상태여도 바로 동작 확인 가능)
      document.getElementById('btn-test-myhome').addEventListener('click', function () {
        root.innerHTML = '';
        onTestMyHome();
      });

      // 마이홈 가구 전체 개방 (테스트 배치용)
      document.getElementById('btn-unlock-myhome-all').addEventListener('click', function () {
        if (!WorldApp.myhome || typeof WorldApp.myhome.unlockAllFurniture !== 'function') {
          statusNotice = '⚠️ 마이홈 모듈을 불러오는 중이에요. 잠시 후 다시 시도해 주세요.';
          render();
          return;
        }
        if (!global.confirm(profileName + ' 프로필의 마이홈 모든 가구·벽장식·이불·벽지·바닥재를 개방할까요?')) return;
        WorldApp.myhome.unlockAllFurniture(activeId, g);
        if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playVictory();
        statusNotice = '✨ ' + profileName + '의 마이홈 가구를 모두 개방했어요! [부모님 테스트 입장]으로 배치해 보세요.';
        render();
      });

      // 마이홈 초기화
      document.getElementById('btn-reset-myhome').addEventListener('click', function () {
        if (!WorldApp.myhome || typeof WorldApp.myhome.resetMyHome !== 'function') return;
        if (!global.confirm(profileName + ' 프로필의 마이홈 방 크기와 배치 가구를 초기 상태로 되돌릴까요?')) return;
        WorldApp.myhome.resetMyHome(activeId, g);
        statusNotice = '🔄 ' + profileName + '의 마이홈을 초기 상태로 되돌렸어요!';
        render();
      });

      // 마이홈 방 크기(집 확장 Lv.1~3) 즉시 전환
      root.querySelectorAll('[data-room-lv]').forEach(function (b) {
        b.addEventListener('click', function () {
          if (!WorldApp.myhome || typeof WorldApp.myhome.setRoomLevel !== 'function') return;
          const lv = Number(b.getAttribute('data-room-lv'));
          const applied = WorldApp.myhome.setRoomLevel(lv, activeId, g);
          const sizeTxt = applied === 3 ? '10×10 대저택' : (applied === 2 ? '8×8 확장 방' : '6×6 기본 방');
          statusNotice = '📐 ' + profileName + '의 마이홈 방 크기를 Lv.' + applied + ' (' + sizeTxt + ')으로 변경했어요!';
          render();
        });
      });

      // 신전 게임장 잠금 해제 토글
      document.getElementById('set-arcade-unlock').addEventListener('change', function (e) {
        const nextUnlocked = !!e.target.checked;
        if (WorldApp.state.setArcadeUnlocked) WorldApp.state.setArcadeUnlocked(nextUnlocked);
        statusNotice = nextUnlocked
          ? '🔓 신전 게임장 잠금이 해제되었어요! 메인월드에서 입장할 수 있어요.'
          : '🔒 신전 게임장을 다시 잠갔어요.';
        onArcadeLockChanged(nextUnlocked);
        render();
      });

      // 신전 게임장 부모님 테스트 입장 (잠금 상태여도 5종 미니게임 바로 확인)
      document.getElementById('btn-test-arcade').addEventListener('click', function () {
        root.innerHTML = '';
        onTestArcade();
      });

      // 포켓몬 던전 잠금 해제 토글
      document.getElementById('set-pokemon-unlock').addEventListener('change', function (e) {
        const nextUnlocked = !!e.target.checked;
        if (WorldApp.state.setPokemonUnlocked) WorldApp.state.setPokemonUnlocked(nextUnlocked);
        statusNotice = nextUnlocked
          ? '🔓 포켓몬 던전 잠금이 해제되었어요! 메인월드에서 입장할 수 있어요.'
          : '🔒 포켓몬 던전을 다시 잠갔어요.';
        onPokemonLockChanged(nextUnlocked);
        render();
      });

      // 포켓몬 던전 부모님 테스트 입장 (잠금 상태여도 바로 확인)
      document.getElementById('btn-test-pokemon').addEventListener('click', function () {
        root.innerHTML = '';
        onTestPokemon();
      });

      // 모든 장비 개방
      document.getElementById('btn-unlock-all').addEventListener('click', function () {
        if (!global.confirm(profileName + ' 프로필의 모든 영웅·무기·투구·의상을 개방할까요?')) return;
        WorldApp.state.unlockAllEquipment();
        if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playVictory();
        statusNotice = '✨ ' + profileName + '의 모든 영웅과 장비를 개방했어요!';
        onSettingsChanged();
        render();
      });

      // 장비 초기화 (2중 확인)
      document.getElementById('btn-reset-equip').addEventListener('click', function () {
        if (!global.confirm(profileName + ' 프로필의 보유 캐쉬와 장비를 초기 상태(아폴론 + 나무 검 1개)로 되돌릴까요?')) return;
        WorldApp.state.resetEquipmentOnly();
        statusNotice = '🔄 ' + profileName + '의 장비를 초기 상태로 되돌렸어요!';
        onEquipmentReset();
        render();
      });

      const closeFn = function () {
        root.innerHTML = '';
        onClosed();
      };
      document.getElementById('set-close').addEventListener('click', closeFn);
      document.getElementById('set-done').addEventListener('click', closeFn);
    }

    render();
  }

  WorldApp.shop = {
    openShopModal: openShopModal,
    openGachaModal: openGachaModal,
    openParentGateModal: openParentGateModal,
    openSettingsModal: openSettingsModal
  };
})(window);
