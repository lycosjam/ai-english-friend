/* =========================================================
   js/myth-modals.js · 도감/옷장/제작소 · 상자 가챠 · 클리어 연출 · 자유 복습 · 대륙 지도 · 설정/백업
   ========================================================= */
(function (global) {
  'use strict';
  const MythRPG = (global.MythRPG = global.MythRPG || {});

  function getModalRoot() {
    let el = document.getElementById('myth-modal-root');
    if (!el) {
      el = document.createElement('div');
      el.id = 'myth-modal-root';
      document.body.appendChild(el);
    }
    return el;
  }

  let activeWardrobeViewer = null;
  let activeBoxViewer = null;
  let pendingWardrobe3dMount = null;
  let activeBackCloseFn = null;
  let activeModalCleanup = null;

  function disposeWardrobeViewer() {
    pendingWardrobe3dMount = null;
    if (activeWardrobeViewer) {
      activeWardrobeViewer.dispose();
      activeWardrobeViewer = null;
    }
  }

  function disposeBoxViewer() {
    if (activeBoxViewer) {
      activeBoxViewer.dispose();
      activeBoxViewer = null;
    }
  }

  global.addEventListener('myth3d:ready', function () {
    if (pendingWardrobe3dMount && !activeWardrobeViewer && MythRPG.viewer3d) {
      const fn = pendingWardrobe3dMount;
      pendingWardrobe3dMount = null;
      fn();
    }
  });

  function isModalOpen() {
    const root = document.getElementById('myth-modal-root');
    return !!(root && root.querySelector('.myth-modal-backdrop'));
  }

  function closeModal(fromPopState) {
    disposeWardrobeViewer();
    disposeBoxViewer();
    if (activeModalCleanup) {
      try { activeModalCleanup(); } catch (_) {}
      activeModalCleanup = null;
    }
    activeBackCloseFn = null;
    const root = getModalRoot();
    const wasOpen = !!root.querySelector('.myth-modal-backdrop');
    root.innerHTML = '';
    if (MythRPG.state && MythRPG.state.saveSession && (!MythRPG.app || !MythRPG.app.isInBattle || !MythRPG.app.isInBattle())) {
      MythRPG.state.saveSession({ view: 'home', modal: null });
    }
    if (wasOpen && !fromPopState && MythRPG.app && MythRPG.app.notifyModalClosed) {
      MythRPG.app.notifyModalClosed();
    }
  }

  function closeFromBack() {
    if (!isModalOpen()) return false;
    const fn = activeBackCloseFn;
    activeBackCloseFn = null;
    if (fn) {
      fn(true);
    } else {
      closeModal(true);
    }
    return true;
  }

  function notifyModalOpened(modalName) {
    if (MythRPG.app && MythRPG.app.notifyModalOpened) {
      MythRPG.app.notifyModalOpened(modalName);
    }
  }

  /* ===================== 1. 도감 & 옷장 & 확정 제작/소환소 모달 (무-리로드 3D 직접 입히기 + 드래그 앤 드롭) ===================== */
  function openWardrobeModal(opts) {
    opts = opts || {};
    let activeTab = opts.initialTab || 'items'; // 'items' | 'heroes'
    let selectedCraftItemId = null;
    let selectedCraftHeroId = null;
    let dirty = false;
    let cheerTimer = null;
    const onChanged = opts.onChanged || function () {};
    const onClosed = opts.onClosed || function () {};
    const onOpenBox = opts.onOpenBox || function () {};

    disposeWardrobeViewer();
    disposeBoxViewer();

    const root = getModalRoot();
    const initState = MythRPG.state.get();
    const initHero = MythRPG.data.getHero(initState.equipped.heroId);

    root.innerHTML =
      '<div class="myth-modal-backdrop" id="wm-backdrop">' +
        '<div class="myth-modal wardrobe-modal" role="dialog" aria-modal="true" aria-label="영웅 옷장과 도감">' +
          '<div class="wm-header">' +
            '<div class="wm-tabs">' +
              '<button type="button" class="wm-tab' + (activeTab === 'items' ? ' active' : '') + '" data-wm-tab="items">📖 장비 스티커북 (<span id="wm-tab-items-cnt"></span>)</button>' +
              '<button type="button" class="wm-tab' + (activeTab === 'heroes' ? ' active' : '') + '" data-wm-tab="heroes">⚡ 그리스 신 도감 (<span id="wm-tab-heroes-cnt"></span>)</button>' +
            '</div>' +
            '<div class="wm-head-right">' +
              '<span class="shard-pill">✨ 별 조각 <b id="wm-shard-count"></b></span>' +
              '<button type="button" class="modal-x-btn" id="wm-close" aria-label="닫기">✕</button>' +
            '</div>' +
          '</div>' +

          '<div class="wm-body">' +
            '<aside class="wm-preview-pane" id="wm-drop-zone">' +
              '<div class="wm-drop-hint" aria-hidden="true">✨ 여기에 놓아서 바로 착용!</div>' +
              '<div class="wm-preview-stage">' +
                '<div class="wm-cheer-bubble" id="wm-cheer-bubble" aria-live="polite"></div>' +
                '<div class="hero-3d-host is-wardrobe-3d" id="wm-3d-host" aria-label="360도 돌려보는 옷장 3D 영웅"></div>' +
                '<div class="rotate-360-hint is-wardrobe-hint" aria-hidden="true">↻ 드래그해 360° 회전 · 장비를 끌어다 입혀 봐!</div>' +
              '</div>' +
              '<div class="wm-preview-info">' +
                '<div class="wm-hero-badge">' +
                  '<strong id="wm-hero-name">' + initHero.name + '</strong>' +
                  '<span id="wm-hero-title">' + initHero.title + '</span>' +
                '</div>' +
                '<div class="wm-set-pill" id="wm-set-pill"></div>' +
                '<div class="wm-eq-list">' +
                  '<div class="wm-eq-row"><span>투구</span><b id="wm-eq-helmet">-</b></div>' +
                  '<div class="wm-eq-row"><span>의상</span><b id="wm-eq-outfit">-</b></div>' +
                  '<div class="wm-eq-row"><span>무기</span><b id="wm-eq-weapon">-</b></div>' +
                '</div>' +
                '<div class="wm-fx-pill" id="wm-fx-pill"></div>' +
              '</div>' +
            '</aside>' +
            '<section class="wm-right-pane" id="wm-right-pane"></section>' +
          '</div>' +
        '</div>' +
      '</div>';

    const dropZone = root.querySelector('#wm-drop-zone');
    const stageHost = root.querySelector('#wm-3d-host');
    const rightPane = root.querySelector('#wm-right-pane');

    function showCheerBubble(text) {
      const el = root.querySelector('#wm-cheer-bubble');
      if (!el) return;
      el.textContent = text;
      el.classList.remove('is-show');
      void el.offsetWidth;
      el.classList.add('is-show');
      if (cheerTimer) global.clearTimeout(cheerTimer);
      cheerTimer = global.setTimeout(function () {
        el.classList.remove('is-show');
      }, 1700);
    }

    function mountWardrobe3D() {
      if (!stageHost || !document.body.contains(stageHost)) return;
      const cur = MythRPG.state.get();
      if (MythRPG.viewer3d) {
        disposeWardrobeViewer();
        activeWardrobeViewer = MythRPG.viewer3d.mount(stageHost, {
          mode: 'wardrobe',
          equipped: cur.equipped,
          onTap: function () {
            MythRPG.audio.playJump();
            showCheerBubble('이 조합 진짜 멋지지 않아?! ✨');
          }
        });
      } else {
        stageHost.innerHTML = MythRPG.art.renderPaperDoll(cur.equipped, { className: 'is-wardrobe', mood: 'happy' });
        pendingWardrobe3dMount = mountWardrobe3D;
      }
    }

    function syncPreviewMeta() {
      const s = MythRPG.state.get();
      const hero = MythRPG.data.getHero(s.equipped.heroId);
      const eqHelmet = MythRPG.data.getItem(s.equipped.helmetId);
      const eqOutfit = MythRPG.data.getItem(s.equipped.outfitId);
      const eqWeapon = MythRPG.data.getItem(s.equipped.weaponId);
      const setMatch = MythRPG.data.getEquippedSetMatch(s.equipped);

      const itemsCntEl = root.querySelector('#wm-tab-items-cnt');
      const heroesCntEl = root.querySelector('#wm-tab-heroes-cnt');
      const shardEl = root.querySelector('#wm-shard-count');
      if (itemsCntEl) itemsCntEl.textContent = s.collection.unlockedItems.length + '/' + MythRPG.data.ITEMS.length;
      if (heroesCntEl) heroesCntEl.textContent = s.collection.unlockedHeroes.length + '/' + MythRPG.data.HEROES.length;
      if (shardEl) shardEl.textContent = String(s.collection.starShards);

      const hName = root.querySelector('#wm-hero-name');
      const hTitle = root.querySelector('#wm-hero-title');
      if (hName) hName.textContent = hero.name;
      if (hTitle) hTitle.textContent = hero.title;

      const setPill = root.querySelector('#wm-set-pill');
      if (setPill) {
        setPill.classList.toggle('is-full', !!setMatch);
        setPill.textContent = setMatch ? ('🌟 풀세트 착용: ' + setMatch.name) : '🎨 나만의 멋진 영웅 조합!';
      }

      const eqH = root.querySelector('#wm-eq-helmet');
      const eqO = root.querySelector('#wm-eq-outfit');
      const eqW = root.querySelector('#wm-eq-weapon');
      if (eqH) eqH.textContent = eqHelmet ? eqHelmet.name : '-';
      if (eqO) eqO.textContent = eqOutfit ? eqOutfit.name : '-';
      if (eqW) eqW.textContent = eqWeapon ? eqWeapon.name : '-';

      const fxPill = root.querySelector('#wm-fx-pill');
      if (fxPill) {
        if (eqWeapon && eqWeapon.effectLabel) {
          fxPill.style.display = '';
          fxPill.innerHTML = '⚡ 배틀 공격: <b>' + eqWeapon.effectLabel + '</b>';
        } else {
          fxPill.style.display = 'none';
        }
      }
    }

    function syncEquippedDOMInPlace() {
      const s = MythRPG.state.get();
      if (activeTab === 'items') {
        rightPane.querySelectorAll('.sticker-cell').forEach(function (cell) {
          const id = cell.getAttribute('data-item-id');
          const it = MythRPG.data.getItem(id);
          if (!it) return;
          const isEq =
            s.equipped.helmetId === id ||
            s.equipped.outfitId === id ||
            s.equipped.weaponId === id;
          cell.classList.toggle('is-equipped', isEq);
          const lbl = cell.querySelector('.st-slot-lbl');
          if (lbl) lbl.textContent = it.slotLabel + (isEq ? ' ✓' : '');
          const sub = cell.querySelector('.st-sub.is-ready');
          if (sub) sub.textContent = isEq ? '착용 중!' : '클릭해 착용';
        });
      } else {
        rightPane.querySelectorAll('.hero-dex-card').forEach(function (card) {
          const hid = card.getAttribute('data-hero-card');
          const active = s.equipped.heroId === hid;
          card.classList.toggle('is-active', active);
          const btn = card.querySelector('[data-select-hero]');
          if (btn) {
            btn.classList.toggle('is-green', active);
            btn.classList.toggle('is-sky', !active);
            btn.textContent = active ? '✓ 출전 중' : '영웅 선택';
          }
        });
      }
    }

    function equipOwnedItemLive(id) {
      const cur = MythRPG.state.get();
      if (cur.collection.unlockedItems.indexOf(id) < 0) return false;
      const item = MythRPG.data.getItem(id);
      if (!item) return false;

      MythRPG.state.equipItem(id);
      MythRPG.audio.playEquip();
      dirty = true;

      const updated = MythRPG.state.get();
      if (activeWardrobeViewer) {
        activeWardrobeViewer.equip(updated.equipped, item.slot);
      } else if (stageHost) {
        stageHost.innerHTML = MythRPG.art.renderPaperDoll(updated.equipped, { className: 'is-wardrobe', mood: 'happy' });
      }

      const cheers = {
        helmet: '우와! "' + item.name + '" 딱 맞는다! 👑',
        outfit: '짜잔! "' + item.name + '" 변신 완료! ✨',
        weapon: '휘익! "' + item.name + '" 장착 완료! ⚔️'
      };
      showCheerBubble(cheers[item.slot] || '멋지게 갈아입었어! ✨');
      syncPreviewMeta();

      if (selectedCraftItemId) {
        selectedCraftItemId = null;
        renderRightPane(true);
      } else {
        syncEquippedDOMInPlace();
      }
      return true;
    }

    function finishAndClose(fromPopState) {
      closeModal(!!fromPopState);
      if (dirty) {
        onChanged();
      }
      onClosed(dirty);
    }
    activeBackCloseFn = finishAndClose;
    notifyModalOpened('wardrobe');
    MythRPG.state.saveSession({ view: 'home', modal: 'wardrobe', wardrobeTab: activeTab });

    function renderRightPane(preserveScroll) {
      const prevScrollEl = rightPane.querySelector('.sticker-sets-scroll, .hero-dex-grid');
      const prevScrollTop = preserveScroll && prevScrollEl ? prevScrollEl.scrollTop : 0;

      const s = MythRPG.state.get();
      root.querySelectorAll('[data-wm-tab]').forEach(function (tabBtn) {
        tabBtn.classList.toggle('active', tabBtn.getAttribute('data-wm-tab') === activeTab);
      });
      syncPreviewMeta();

      if (activeTab === 'items') {
        const sortedSets = MythRPG.data.SETS.slice().sort(function (a, b) {
          const oa = (MythRPG.data.RARITIES[a.rarity] && MythRPG.data.RARITIES[a.rarity].order) || 0;
          const ob = (MythRPG.data.RARITIES[b.rarity] && MythRPG.data.RARITIES[b.rarity].order) || 0;
          return ob - oa;
        });
        const setsHTML = sortedSets.map(function (set) {
          const rar = MythRPG.data.RARITIES[set.rarity];
          const st = MythRPG.state.getSetStatus(set.id);
          const slots = [
            MythRPG.data.getItem(set.helmet.id),
            MythRPG.data.getItem(set.outfit.id),
            MythRPG.data.getItem(set.weapon.id)
          ];
          const stickersHTML = slots.map(function (it) {
            const owned = s.collection.unlockedItems.indexOf(it.id) >= 0;
            const equipped =
              s.equipped.helmetId === it.id ||
              s.equipped.outfitId === it.id ||
              s.equipped.weaponId === it.id;
            const selectedCraft = !owned && selectedCraftItemId === it.id;
            const cost = rar.craftCost;
            const canCraft = !owned && s.collection.starShards >= cost;
            return (
              '<button type="button" class="sticker-cell' +
                (owned ? ' is-owned' : ' is-locked') +
                (equipped ? ' is-equipped' : '') +
                (selectedCraft ? ' is-crafting' : '') +
                (canCraft ? ' can-craft' : '') + '" ' +
                (owned ? 'draggable="true" ' : '') +
                'data-item-id="' + it.id + '" style="--rar-color:' + rar.color + ';--rar-soft:' + rar.soft + ';">' +
                '<div class="st-slot-lbl">' + it.slotLabel + (equipped ? ' ✓' : '') + '</div>' +
                '<div class="st-thumb">' + MythRPG.art.renderItemThumb(it, !owned) + '</div>' +
                '<div class="st-name">' + it.name + '</div>' +
                (owned
                  ? (it.effectLabel ? '<div class="st-sub">⚡ ' + it.effectLabel + '</div>' : '<div class="st-sub is-ready">' + (equipped ? '착용 중!' : '클릭해 착용') + '</div>')
                  : '<div class="st-cost">✨ ' + cost + '개 제작</div>') +
              '</button>'
            );
          }).join('');

          let rewardActionHTML = '';
          if (st.canClaim) {
            rewardActionHTML =
              '<button type="button" class="btn-claim-set" data-claim-set="' + set.id + '">' +
                '🎁 보상 받기!<br><small>' + set.reward.label + '</small>' +
              '</button>';
          } else if (st.complete && st.claimed) {
            rewardActionHTML =
              '<button type="button" class="btn-equip-set" data-equip-set="' + set.id + '">' +
                '✓ 완성!<br><small>👕 세트 입기</small>' +
              '</button>';
          } else {
            rewardActionHTML =
              '<div class="set-reward-box">' +
                '<div class="srb-prog">' + st.ownedCount + ' / 3</div>' +
                '<div class="srb-lbl">완성 보상</div>' +
                '<div class="srb-val">' + set.reward.label + '</div>' +
              '</div>';
          }

          return (
            '<div class="set-row" style="--rar-color:' + rar.color + ';--rar-soft:' + rar.soft + ';--rar-dark:' + rar.dark + ';">' +
              '<div class="set-row-head">' +
                '<span class="rar-pill">' + rar.label + '</span>' +
                '<strong class="set-row-title">' + set.name + '</strong>' +
                '<span class="set-row-cnt">' + st.ownedCount + '/3 수집</span>' +
              '</div>' +
              '<div class="set-row-grid">' +
                stickersHTML +
                '<div class="set-reward-col">' + rewardActionHTML + '</div>' +
              '</div>' +
            '</div>'
          );
        }).join('');

        const slotOrder = { helmet: 1, outfit: 2, weapon: 3 };
        const standaloneItems = MythRPG.data.ITEMS.filter(function (it) { return !it.setId; }).sort(function (a, b) {
          const oa = (MythRPG.data.RARITIES[a.rarity] && MythRPG.data.RARITIES[a.rarity].order) || 0;
          const ob = (MythRPG.data.RARITIES[b.rarity] && MythRPG.data.RARITIES[b.rarity].order) || 0;
          if (ob !== oa) return ob - oa;
          return (slotOrder[a.slot] || 9) - (slotOrder[b.slot] || 9);
        });
        let standaloneHTML = '';
        if (standaloneItems.length > 0) {
          const standaloneOwned = standaloneItems.filter(function (it) {
            return s.collection.unlockedItems.indexOf(it.id) >= 0;
          }).length;
          const standaloneCellsHTML = standaloneItems.map(function (it) {
            const rar = MythRPG.data.RARITIES[it.rarity] || MythRPG.data.RARITIES.common;
            const owned = s.collection.unlockedItems.indexOf(it.id) >= 0;
            const equipped =
              s.equipped.helmetId === it.id ||
              s.equipped.outfitId === it.id ||
              s.equipped.weaponId === it.id;
            const selectedCraft = !owned && selectedCraftItemId === it.id;
            const cost = rar.craftCost;
            const canCraft = !owned && s.collection.starShards >= cost;
            return (
              '<button type="button" class="sticker-cell' +
                (owned ? ' is-owned' : ' is-locked') +
                (equipped ? ' is-equipped' : '') +
                (selectedCraft ? ' is-crafting' : '') +
                (canCraft ? ' can-craft' : '') + '" ' +
                (owned ? 'draggable="true" ' : '') +
                'data-item-id="' + it.id + '" style="--rar-color:' + rar.color + ';--rar-soft:' + rar.soft + ';">' +
                '<div class="st-slot-lbl">' + rar.label + ' · ' + it.slotLabel + (equipped ? ' ✓' : '') + '</div>' +
                '<div class="st-thumb">' + MythRPG.art.renderItemThumb(it, !owned) + '</div>' +
                '<div class="st-name">' + it.name + '</div>' +
                (owned
                  ? (it.effectLabel ? '<div class="st-sub">⚡ ' + it.effectLabel + '</div>' : '<div class="st-sub is-ready">' + (equipped ? '착용 중!' : '클릭해 착용') + '</div>')
                  : '<div class="st-cost">✨ ' + cost + '개 제작</div>') +
              '</button>'
            );
          }).join('');
          standaloneHTML =
            '<div class="set-row" style="--rar-color:#F59E0B;--rar-soft:#FEF3C7;--rar-dark:#B45309;">' +
              '<div class="set-row-head">' +
                '<span class="rar-pill">스페셜</span>' +
                '<strong class="set-row-title">단독 스페셜 장비</strong>' +
                '<span class="set-row-cnt">' + standaloneOwned + '/' + standaloneItems.length + ' 수집</span>' +
              '</div>' +
              '<div class="set-row-grid">' + standaloneCellsHTML + '</div>' +
            '</div>';
        }

        let craftBarHTML = '';
        if (selectedCraftItemId) {
          const ci = MythRPG.data.getItem(selectedCraftItemId);
          if (ci && s.collection.unlockedItems.indexOf(ci.id) < 0) {
            const cRar = MythRPG.data.RARITIES[ci.rarity];
            const enough = s.collection.starShards >= cRar.craftCost;
            craftBarHTML =
              '<div class="craft-bar" style="--rar-color:' + cRar.color + ';--rar-soft:' + cRar.soft + ';">' +
                '<div class="craft-bar-info">' +
                  '<div class="cb-thumb">' + MythRPG.art.renderItemThumb(ci, false) + '</div>' +
                  '<div>' +
                    '<div class="cb-title">🛠️ 도감 확정 제작소 · <b>' + ci.name + '</b> (' + cRar.label + ')</div>' +
                    '<div class="cb-sub">' +
                      (ci.effectLabel ? '배틀 이펙트: ⚡ ' + ci.effectLabel + ' · ' : '') +
                      '필요 별 조각: <b>✨ ' + cRar.craftCost + '개</b> (보유: ' + s.collection.starShards + '개)' +
                    '</div>' +
                  '</div>' +
                '</div>' +
                '<div class="craft-bar-actions">' +
                  '<button type="button" class="myth-btn is-gold is-sm" id="btn-do-craft" ' + (!enough ? 'disabled' : '') + '>' +
                    (enough ? '✨ 별 조각으로 바로 만들기!' : '별 조각 ' + (cRar.craftCost - s.collection.starShards) + '개 더 필요') +
                  '</button>' +
                  '<button type="button" class="myth-btn is-soft is-sm" id="btn-cancel-craft">닫기</button>' +
                '</div>' +
              '</div>';
          }
        }

        rightPane.innerHTML = craftBarHTML + '<div class="sticker-sets-scroll">' + setsHTML + standaloneHTML + '</div>';
      } else {
        // 그리스 신 도감: 등급 배지 + 보상 상자 등장 안내 + 별 조각 확정 소환 바!
        let heroCraftBarHTML = '';
        if (selectedCraftHeroId) {
          const ch = MythRPG.data.HERO_MAP[selectedCraftHeroId];
          if (ch && s.collection.unlockedHeroes.indexOf(ch.id) < 0) {
            const hRar = MythRPG.data.RARITIES[ch.rarity] || MythRPG.data.RARITIES.rare;
            const cost = hRar.heroCraftCost || 10;
            const enough = s.collection.starShards >= cost;
            heroCraftBarHTML =
              '<div class="craft-bar" style="--rar-color:' + hRar.color + ';--rar-soft:' + hRar.soft + ';">' +
                '<div class="craft-bar-info">' +
                  '<div class="cb-thumb">' + MythRPG.art.renderHeroPortrait(ch.id, false) + '</div>' +
                  '<div>' +
                    '<div class="cb-title">⚡ 그리스 신 확정 소환 · <b>' + ch.name + '</b> (' + hRar.label + ' · ' + ch.title + ')</div>' +
                    '<div class="cb-sub">' +
                      '필요 별 조각: <b>✨ ' + cost + '개</b> (보유: ' + s.collection.starShards + '개) · 🎁 보상 상자에서도 등장!' +
                    '</div>' +
                  '</div>' +
                '</div>' +
                '<div class="craft-bar-actions">' +
                  '<button type="button" class="myth-btn is-gold is-sm" id="btn-do-craft-hero" ' + (!enough ? 'disabled' : '') + '>' +
                    (enough ? '⚡ 별 조각으로 바로 소환!' : '별 조각 ' + (cost - s.collection.starShards) + '개 더 필요') +
                  '</button>' +
                  '<button type="button" class="myth-btn is-soft is-sm" id="btn-cancel-craft-hero">닫기</button>' +
                '</div>' +
              '</div>';
          }
        }

        const sortedHeroes = MythRPG.data.HEROES.slice().sort(function (a, b) {
          const oa = (MythRPG.data.RARITIES[a.rarity] && MythRPG.data.RARITIES[a.rarity].order) || 0;
          const ob = (MythRPG.data.RARITIES[b.rarity] && MythRPG.data.RARITIES[b.rarity].order) || 0;
          return ob - oa;
        });
        const heroesHTML = sortedHeroes.map(function (h) {
          const unlocked = s.collection.unlockedHeroes.indexOf(h.id) >= 0;
          const active = s.equipped.heroId === h.id;
          const rar = MythRPG.data.RARITIES[h.rarity] || MythRPG.data.RARITIES.common;
          const cost = rar.heroCraftCost || 10;
          const canSummon = !unlocked && s.collection.starShards >= cost;
          const isSelected = !unlocked && selectedCraftHeroId === h.id;
          return (
            '<div class="hero-dex-card' +
              (unlocked ? ' is-owned' : ' is-locked') +
              (active ? ' is-active' : '') +
              (canSummon ? ' can-craft' : '') +
              (isSelected ? ' is-crafting' : '') +
              '" data-hero-card="' + h.id + '" style="--rar-color:' + rar.color + ';--rar-soft:' + rar.soft + ';">' +
              '<span class="hdc-rar-pill">' + (h.id === 'apollo_kid' ? '기본' : rar.label) + '</span>' +
              '<div class="hdc-portrait">' + MythRPG.art.renderHeroPortrait(h.id, !unlocked) + '</div>' +
              '<div class="hdc-name">' + h.name + '</div>' +
              '<div class="hdc-title">' + h.title + '</div>' +
              (unlocked
                ? '<button type="button" class="myth-btn ' + (active ? 'is-green' : 'is-sky') + ' is-xs" data-select-hero="' + h.id + '">' +
                    (active ? '✓ 출전 중' : '영웅 선택') +
                  '</button>'
                : '<div class="hdc-lock">' +
                    '<span class="hdc-chest-hint">🎁 보상 상자 등장</span>' +
                    '<button type="button" class="hdc-summon-btn' + (canSummon ? ' is-ready' : '') + '" data-craft-hero="' + h.id + '">✨ ' + cost + '개 소환</button>' +
                  '</div>') +
            '</div>'
          );
        }).join('');
        rightPane.innerHTML = heroCraftBarHTML + '<div class="hero-dex-grid">' + heroesHTML + '</div>';
      }

      if (preserveScroll && prevScrollTop > 0) {
        const nextScrollEl = rightPane.querySelector('.sticker-sets-scroll, .hero-dex-grid');
        if (nextScrollEl) nextScrollEl.scrollTop = prevScrollTop;
      }

      // 아이템 클릭 + 드래그 앤 드롭 바인딩
      rightPane.querySelectorAll('[data-item-id]').forEach(function (btn) {
        const id = btn.getAttribute('data-item-id');
        btn.addEventListener('click', function () {
          const cur = MythRPG.state.get();
          if (cur.collection.unlockedItems.indexOf(id) >= 0) {
            equipOwnedItemLive(id);
          } else {
            MythRPG.audio.playTap();
            selectedCraftItemId = (selectedCraftItemId === id) ? null : id;
            renderRightPane(true);
          }
        });
        if (btn.getAttribute('draggable') === 'true') {
          btn.addEventListener('dragstart', function (e) {
            if (e.dataTransfer) {
              e.dataTransfer.setData('text/plain', id);
              e.dataTransfer.effectAllowed = 'copy';
            }
            if (dropZone) dropZone.classList.add('is-dragging-item');
          });
          btn.addEventListener('dragend', function () {
            if (dropZone) {
              dropZone.classList.remove('is-dragging-item');
              dropZone.classList.remove('is-dragover');
            }
          });
        }
      });

      const doCraftBtn = rightPane.querySelector('#btn-do-craft');
      if (doCraftBtn && selectedCraftItemId) {
        doCraftBtn.addEventListener('click', function () {
          const res = MythRPG.state.craftItem(selectedCraftItemId);
          if (res.ok) {
            MythRPG.state.equipItem(res.item.id);
            MythRPG.audio.playBoxOpen(res.item.rarity);
            MythRPG.audio.burstSparkles(26);
            dirty = true;
            selectedCraftItemId = null;
            const updated = MythRPG.state.get();
            if (activeWardrobeViewer) activeWardrobeViewer.equip(updated.equipped, res.item.slot);
            showCheerBubble('✨ "' + res.item.name + '" 제작 & 바로 착용 완료!');
            renderRightPane(true);
          }
        });
      }

      const cancelCraftBtn = rightPane.querySelector('#btn-cancel-craft');
      if (cancelCraftBtn) {
        cancelCraftBtn.addEventListener('click', function () {
          selectedCraftItemId = null;
          renderRightPane(true);
        });
      }

      const doCraftHeroBtn = rightPane.querySelector('#btn-do-craft-hero');
      if (doCraftHeroBtn && selectedCraftHeroId) {
        doCraftHeroBtn.addEventListener('click', function () {
          const res = MythRPG.state.craftHero(selectedCraftHeroId);
          if (res.ok) {
            MythRPG.state.equipHero(res.hero.id);
            MythRPG.audio.playHeroUnlock();
            MythRPG.audio.burstSparkles(36);
            dirty = true;
            selectedCraftHeroId = null;
            const updated = MythRPG.state.get();
            if (activeWardrobeViewer) activeWardrobeViewer.equip(updated.equipped, 'hero');
            showCheerBubble('⚡ ' + res.hero.name + ' 확정 소환 & 출전!!');
            renderRightPane(true);
          }
        });
      }

      const cancelCraftHeroBtn = rightPane.querySelector('#btn-cancel-craft-hero');
      if (cancelCraftHeroBtn) {
        cancelCraftHeroBtn.addEventListener('click', function () {
          selectedCraftHeroId = null;
          renderRightPane(true);
        });
      }

      rightPane.querySelectorAll('[data-claim-set]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const sid = btn.getAttribute('data-claim-set');
          const res = MythRPG.state.claimSetReward(sid);
          if (res.ok) {
            MythRPG.audio.playFlagPlant();
            MythRPG.audio.burstSparkles(30);
            dirty = true;
            if (res.reward.type === 'box') {
              const boxType = MythRPG.state.consumePendingBox(MythRPG.state.get().collection.pendingBoxes.length - 1);
              closeModal();
              onChanged();
              onOpenBox(boxType || res.reward.boxType || 'wood');
              return;
            }
            showCheerBubble('🎁 세트 완성 보상 획득!!');
            renderRightPane(true);
          }
        });
      });

      rightPane.querySelectorAll('[data-equip-set]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const sid = btn.getAttribute('data-equip-set');
          MythRPG.state.equipSet(sid);
          MythRPG.audio.playEquip();
          dirty = true;
          const updated = MythRPG.state.get();
          const setObj = MythRPG.data.SETS.find(function (x) { return x.id === sid; });
          if (activeWardrobeViewer) activeWardrobeViewer.equip(updated.equipped, 'set');
          showCheerBubble('🌟 ' + (setObj ? setObj.name : '풀세트') + ' 완벽 변신!');
          syncPreviewMeta();
          syncEquippedDOMInPlace();
        });
      });

      function selectOwnedHeroLive(hid) {
        if (!hid) return;
        MythRPG.state.equipHero(hid);
        MythRPG.audio.playEquip();
        dirty = true;
        const updated = MythRPG.state.get();
        const hObj = MythRPG.data.getHero(hid);
        if (activeWardrobeViewer) activeWardrobeViewer.equip(updated.equipped, 'hero');
        showCheerBubble('⚡ ' + hObj.name + ' 출전 준비 완료!');
        syncPreviewMeta();
        if (selectedCraftHeroId) {
          selectedCraftHeroId = null;
          renderRightPane(true);
        } else {
          syncEquippedDOMInPlace();
        }
      }

      rightPane.querySelectorAll('.hero-dex-card.is-owned').forEach(function (card) {
        card.addEventListener('click', function () {
          selectOwnedHeroLive(card.getAttribute('data-hero-card'));
        });
      });

      rightPane.querySelectorAll('.hero-dex-card.is-locked').forEach(function (card) {
        card.addEventListener('click', function () {
          const hid = card.getAttribute('data-hero-card');
          MythRPG.audio.playTap();
          selectedCraftHeroId = (selectedCraftHeroId === hid) ? null : hid;
          renderRightPane(true);
        });
      });
    }

    // 드롭 존 (3D 영웅 위로 장비를 끌어다 놓으면 즉시 착용!)
    if (dropZone) {
      dropZone.addEventListener('dragover', function (e) {
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
        dropZone.classList.add('is-dragover');
      });
      dropZone.addEventListener('dragleave', function (e) {
        if (!dropZone.contains(e.relatedTarget)) {
          dropZone.classList.remove('is-dragover');
        }
      });
      dropZone.addEventListener('drop', function (e) {
        e.preventDefault();
        dropZone.classList.remove('is-dragover');
        dropZone.classList.remove('is-dragging-item');
        const itemId = e.dataTransfer ? e.dataTransfer.getData('text/plain') : '';
        if (itemId) equipOwnedItemLive(itemId);
      });
    }

    // 상단 탭 & 닫기 이벤트 (1회만 바인딩)
    root.querySelector('#wm-close').addEventListener('click', function () {
      MythRPG.audio.playTap();
      finishAndClose();
    });
    root.querySelector('#wm-backdrop').addEventListener('click', function (e) {
      if (e.target.id === 'wm-backdrop') finishAndClose();
    });
    root.querySelectorAll('[data-wm-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextTab = btn.getAttribute('data-wm-tab');
        if (nextTab === activeTab) return;
        MythRPG.audio.playTap();
        activeTab = nextTab;
        MythRPG.state.saveSession({ view: 'home', modal: 'wardrobe', wardrobeTab: activeTab });
        selectedCraftItemId = null;
        selectedCraftHeroId = null;
        renderRightPane(false);
      });
    });

    mountWardrobe3D();
    renderRightPane(false);
  }

  /* ===================== 2. 통합 상자 개봉 가챠 모달 (그리스 신 3D 등장 + 장비 등장 + 5회 천장!) ===================== */
  function openBoxModal(boxType, opts) {
    opts = opts || {};
    const onDone = opts.onDone || function () {};
    let currentBoxType = boxType === 'gold' ? 'gold' : 'wood';
    let phase = 'closed'; // 'closed' | 'shaking' | 'opened'
    let result = null;
    let equippedJustNow = false;
    notifyModalOpened('box');
    activeBackCloseFn = null;

    function renderPityDots(count) {
      let html = '';
      for (let i = 1; i <= 10; i++) {
        const isLast = i === 10;
        const lit = i <= count;
        html += '<span class="pity-dot' + (lit ? ' lit' : '') + (isLast ? ' is-fifth' : '') + '">' +
          (isLast ? '🎁' : (lit ? '★' : '☆')) +
        '</span>';
      }
      return html;
    }

    function render() {
      disposeBoxViewer();
      const s = MythRPG.state.get();
      const boxDef = MythRPG.data.BOX_TYPES[currentBoxType];
      const pityBefore = s.collection.boxPityCount;
      const isGuaranteedPull = pityBefore >= 9;
      const root = getModalRoot();

      if (phase === 'closed' || phase === 'shaking') {
        const heroPct = Math.round((boxDef.heroChance || 0.30) * 100);
        const itemPct = 100 - heroPct;
        root.innerHTML =
          '<div class="myth-modal-backdrop">' +
            '<div class="myth-modal box-modal is-' + currentBoxType + '" role="dialog" aria-modal="true">' +
              '<div class="bm-badge">' + (currentBoxType === 'gold' ? '👑 특별 황금 보상!' : '🎉 미션 완료 보상!') + '</div>' +
              '<h2 class="bm-title">' + boxDef.name + '</h2>' +
              (isGuaranteedPull
                ? '<div class="bm-pity-banner is-max">✨ 10회 천장 발동! 영웅 이상 미보유 신·장비 100% 확정! ✨</div>'
                : '<div class="bm-pity-banner">천장 게이지: ' + renderPityDots(pityBefore) + ' <span>(' + pityBefore + '/10)</span></div>') +
              '<button type="button" class="bm-chest-btn' + (phase === 'shaking' ? ' is-shaking' : '') + '" id="bm-open-btn" aria-label="상자 열기">' +
                MythRPG.art.renderBoxSVG(currentBoxType, false) +
                '<span class="bm-tap-hint">' + (phase === 'shaking' ? '두근두근...' : '👆 상자를 터치해서 열어 보세요!') + '</span>' +
              '</button>' +
              '<div class="bm-rates">' +
                '<b>⚡ 그리스 신 ' + heroPct + '% · 🛡️ 장비 ' + itemPct + '%</b><br>' +
                '일반 ' + boxDef.rates.common + '% · 희귀 ' + boxDef.rates.rare + '% · 영웅 ' + boxDef.rates.epic + '% · 전설 ' + boxDef.rates.legendary + '%' +
              '</div>' +
            '</div>' +
          '</div>';

        const openBtn = root.querySelector('#bm-open-btn');
        if (openBtn && phase === 'closed') {
          openBtn.addEventListener('click', function () {
            phase = 'shaking';
            MythRPG.audio.playBoxShake();
            render();
            global.setTimeout(function () {
              result = MythRPG.state.openBox(currentBoxType);
              phase = 'opened';
              activeBackCloseFn = function (fromPop) { closeModal(!!fromPop); onDone(); };
              equippedJustNow = false;
              const rarId = result.rarity ? result.rarity.id : 'rare';
              if (result.rewardType === 'hero' && result.isNew) {
                MythRPG.audio.playHeroUnlock();
              } else {
                MythRPG.audio.playBoxOpen(rarId);
              }
              MythRPG.audio.burstSparkles(rarId === 'legendary' || result.rewardType === 'hero' ? 46 : 30, [
                result.rarity.color, '#FACC15', '#FFFFFF', '#38BDF8'
              ]);
              render();
            }, 520);
          });
        }
        return;
      }

      // phase === 'opened' (그리스 신 등장 OR 장비 등장!)
      const r = result;
      const rar = r.rarity;
      const isHero = r.rewardType === 'hero' && r.hero;
      const morePending = s.collection.pendingBoxes.length;

      root.innerHTML =
        '<div class="myth-modal-backdrop">' +
          '<div class="myth-modal box-modal is-opened rar-' + rar.id + (isHero ? ' is-hero-reveal' : '') + '" style="--rar-color:' + rar.color + ';--rar-soft:' + rar.soft + ';--rar-glow:' + rar.glow + ';" role="dialog" aria-modal="true">' +
            '<div class="bm-beam" aria-hidden="true"></div>' +
            '<div class="bm-reveal-top">' +
              (isHero ? '<span class="bm-kind-badge">⚡ 그리스 신 등장!</span>' : '') +
              '<span class="bm-rar-badge">' + rar.label + ' 등급</span>' +
              (r.pityTriggered ? '<span class="bm-pity-hit">🌟 10회 천장 확정!</span>' : '') +
              (r.isNew ? '<span class="bm-new-badge">NEW!</span>' : '<span class="bm-dup-badge">중복 → 별 조각 환급!</span>') +
            '</div>' +
            (isHero
              ? '<div class="bm-hero-3d-stage" id="bm-hero-3d-host" aria-label="등장한 3D 그리스 신"></div>'
              : '<div class="bm-item-stage"><div class="bm-item-halo"></div>' + MythRPG.art.renderItemThumb(r.item, false) + '</div>') +
            '<h2 class="bm-item-name">' + (isHero ? r.hero.name : r.item.name) + '</h2>' +
            '<div class="bm-item-meta">' +
              (isHero
                ? (r.hero.title + ' · “' + r.hero.quote + '”')
                : (r.item.setName + ' · ' + r.item.slotLabel + (r.item.effectLabel ? ' · ⚡ ' + r.item.effectLabel : ''))) +
            '</div>' +
            (r.isDuplicate
              ? '<div class="bm-refund-box">✨ 이미 ' + (isHero ? '함께하는 신이어서 ' : '가진 장비여서 ') + '<b>올림포스 별 조각 +' + r.refundShards + '개</b>로 바꿨어요!<br><small>별 조각으로 도감에서 원하는 신·장비를 직접 소환할 수 있어요!</small></div>'
              : '<div class="bm-new-box">' + (isHero ? '⚡ 그리스 신 도감에 새 신이 합류했어요! 손가락으로 360° 돌려 봐요!' : '📖 스티커북 도감에 새 장비가 등록되었어요!') + '</div>') +
            '<div class="bm-pity-mini">천장 게이지: ' + renderPityDots(r.pityAfter) + ' (' + r.pityAfter + '/10)</div>' +
            '<div class="bm-actions">' +
              (!equippedJustNow
                ? '<button type="button" class="myth-btn is-gold" id="bm-equip-now">' + (isHero ? '⚡ 바로 출전시키기!' : '✨ 바로 착용하기!') + '</button>'
                : '<span class="bm-equipped-ok">' + (isHero ? '✓ 바로 출전 준비 완료!' : '✓ 멋지게 착용했어요!') + '</span>') +
              (morePending > 0
                ? '<button type="button" class="myth-btn is-sky" id="bm-open-next">🎁 다음 상자 열기 (' + morePending + '개)</button>'
                : '') +
              '<button type="button" class="myth-btn is-green" id="bm-finish">월드맵으로 돌아가기 ➜</button>' +
            '</div>' +
          '</div>' +
        '</div>';

      if (isHero) {
        const heroHost = root.querySelector('#bm-hero-3d-host');
        if (heroHost) {
          const previewEq = {
            heroId: r.hero.id,
            helmetId: null,
            outfitId: s.equipped.outfitId || 'armor_trainee',
            weaponId: s.equipped.weaponId || 'weapon_wood'
          };
          if (MythRPG.viewer3d) {
            activeBoxViewer = MythRPG.viewer3d.mount(heroHost, {
              mode: 'box',
              equipped: previewEq
            });
            if (activeBoxViewer) activeBoxViewer.playCheer();
          } else {
            heroHost.innerHTML = MythRPG.art.renderHeroPortrait(r.hero.id, false);
          }
        }
      }

      const eqBtn = root.querySelector('#bm-equip-now');
      if (eqBtn) {
        eqBtn.addEventListener('click', function () {
          if (isHero) {
            MythRPG.state.equipHero(r.hero.id);
          } else {
            MythRPG.state.equipItem(r.item.id);
          }
          MythRPG.audio.playEquip();
          equippedJustNow = true;
          // 3D 뷰어를 파괴하지 않고 버튼 영역만 깔끔하게 갱신!
          eqBtn.outerHTML = '<span class="bm-equipped-ok">' + (isHero ? '✓ 바로 출전 준비 완료!' : '✓ 멋지게 착용했어요!') + '</span>';
          if (activeBoxViewer) {
            activeBoxViewer.playCheer();
            activeBoxViewer.burstParticles(0xFACC15, 22, 1.35);
          }
        });
      }

      const nextBoxBtn = root.querySelector('#bm-open-next');
      if (nextBoxBtn) {
        nextBoxBtn.addEventListener('click', function () {
          const nextType = MythRPG.state.consumePendingBox(0);
          if (nextType) {
            currentBoxType = nextType;
            phase = 'closed';
            result = null;
            MythRPG.audio.playTap();
            render();
          }
        });
      }

      root.querySelector('#bm-finish').addEventListener('click', function () {
        MythRPG.audio.playTap();
        closeModal();
        onDone();
      });
    }

    render();
  }

  /* ===================== 3. 미션 클리어 & 차시 돌파 & 보스/오답도전 보상 연출 모달 ===================== */
  function openClearModal(summary, clearRes, opts) {
    opts = opts || {};
    const onOpenRewardBox = opts.onOpenRewardBox || function () {};
    const onBackToMap = opts.onBackToMap || function () {};
    const root = getModalRoot();
    notifyModalOpened('clear');
    activeBackCloseFn = function (fromPop) { closeModal(!!fromPop); onBackToMap(); };

    if (summary.wrongMode) {
      MythRPG.audio.playFlagPlant();
      MythRPG.audio.burstSparkles(34);
      const bonus = (clearRes && clearRes.bonusShards) || 3;
      root.innerHTML =
        '<div class="myth-modal-backdrop">' +
          '<div class="myth-modal clear-modal is-breakthrough" role="dialog" aria-modal="true">' +
            '<div class="cm-trophy">🔄</div>' +
            '<h2>오답도전 완전 정복!!</h2>' +
            '<p class="cm-sub">틀렸던 <b>' + summary.total + '문제</b>를 끝까지 멋지게 물리쳤어요! 실력이 한 단계 쑥 올라갔어요!</p>' +
            '<div class="cm-reward-pills">' +
              '<span class="cm-pill is-sky">🎁 모험 나무상자 1개</span>' +
              '<span class="cm-pill is-gold">✨ 오답 정복 보너스 별 조각 +' + bonus + '개!</span>' +
            '</div>' +
            '<div class="cm-actions">' +
              '<button type="button" class="myth-btn is-green is-lg" id="cm-open-wrong-box">🎁 모험 나무상자 열기!</button>' +
            '</div>' +
          '</div>' +
        '</div>';
      root.querySelector('#cm-open-wrong-box').addEventListener('click', function () {
        MythRPG.audio.playTap();
        closeModal();
        onOpenRewardBox('wood');
      });
      return;
    }

    if (summary.freeReview) {
      const bonus = (clearRes && clearRes.bonusShards) || (summary.score >= 80 ? 2 : 1);
      MythRPG.audio.playFlagPlant();
      MythRPG.audio.burstSparkles(28);
      root.innerHTML =
        '<div class="myth-modal-backdrop">' +
          '<div class="myth-modal clear-modal" role="dialog" aria-modal="true">' +
            '<div class="cm-trophy">🏅</div>' +
            '<h2>자유 복습 배틀 승리!</h2>' +
            '<p class="cm-sub">총 <b>' + summary.total + '문제</b>를 물리쳤어요! (한 번에 맞힌 문제: ' + summary.firstTryCorrect + '개)</p>' +
            '<div class="cm-reward-pills">' +
              '<span class="cm-pill is-gold">✨ 복습 보너스 별 조각 +' + bonus + '개!</span>' +
            '</div>' +
            '<div class="cm-actions">' +
              '<button type="button" class="myth-btn is-green" id="cm-done">월드맵으로 돌아가기 ➜</button>' +
            '</div>' +
          '</div>' +
        '</div>';
      root.querySelector('#cm-done').addEventListener('click', function () {
        MythRPG.audio.playTap();
        closeModal();
        onBackToMap();
      });
      return;
    }

    if (clearRes && clearRes.passed === false) {
      MythRPG.audio.playTap();
      const shards = clearRes.bonusShards || 1;
      root.innerHTML =
        '<div class="myth-modal-backdrop">' +
          '<div class="myth-modal clear-modal is-retry" role="dialog" aria-modal="true">' +
            '<div class="cm-trophy">💪</div>' +
            '<h2>조금만 더 힘내자! (' + summary.firstTryCorrect + '/' + summary.total + ' 정답)</h2>' +
            '<p class="cm-sub">한 번에 <b>75%(8문제 중 6문제) 이상</b> 맞히면 별과 보상 상자를 받을 수 있어요!<br>틀린 문제는 오답도전에서 다시 연습해 봐요.</p>' +
            '<div class="cm-reward-pills">' +
              '<span class="cm-pill is-gold">✨ 노력 응원 별 조각 +' + shards + '개</span>' +
            '</div>' +
            '<div class="cm-actions">' +
              '<button type="button" class="myth-btn is-green is-lg" id="cm-retry-back">월드맵으로 돌아가기 ➜</button>' +
            '</div>' +
          '</div>' +
        '</div>';
      root.querySelector('#cm-retry-back').addEventListener('click', function () {
        MythRPG.audio.playTap();
        closeModal();
        onBackToMap();
      });
      return;
    }

    const stars = clearRes.newStars;
    const isBreakthrough = clearRes.brokeThrough;
    const isGoldBox = clearRes.boxType === 'gold';
    const isBossClear = isBreakthrough && clearRes.isBoss;
    const isFinalTyphon = isBossClear && clearRes.isFinalBoss;
    const boxCount = clearRes.boxCount || 1;

    if (isBossClear) {
      MythRPG.audio.playHeroUnlock();
      MythRPG.audio.burstSparkles(48);
    } else if (isBreakthrough) {
      MythRPG.audio.playFlagPlant();
      MythRPG.audio.burstSparkles(34);
    } else {
      MythRPG.audio.playFlagPlant();
      MythRPG.audio.burstSparkles(24);
    }

    const starsHTML = [1, 2, 3].map(function (n) {
      const lit = stars >= n;
      const fresh = n === stars && !clearRes.wasAlreadyCleared;
      return '<span class="cm-star' + (lit ? ' lit' : '') + (fresh ? ' is-pop' : '') + '">★</span>';
    }).join('');

    root.innerHTML =
      '<div class="myth-modal-backdrop">' +
        '<div class="myth-modal clear-modal' + (isBreakthrough ? ' is-breakthrough' : '') + '" role="dialog" aria-modal="true">' +
          '<div class="cm-trophy">' + (isFinalTyphon ? '🏆' : isBossClear ? '👑' : isBreakthrough ? '🚩' : '🎉') + '</div>' +
          '<h2>' +
            (isFinalTyphon
              ? '🌪️ 최종 보스 티폰 완전 정복!!'
              : isBossClear
                ? '단원 보스 완전 정복!!'
                : isBreakthrough
                  ? '차시 돌파! 황금 깃발 획득!'
                  : (stars + '일 차 오늘의 미션 완료!')) +
          '</h2>' +
          '<div class="cm-stars-row" aria-label="진행 별 ' + stars + '/3">' + starsHTML + '</div>' +
          '<p class="cm-sub">' +
            (isFinalTyphon
              ? '괴물의 왕 <b>티폰</b>을 물리치고 올림포스 최고의 수학 챔피언이 되었어요!'
              : isBossClear
                ? '단원 보스를 격파했어요! 황금상자에서 <b>새로운 그리스 신</b>을 만나 보세요!'
                : isBreakthrough
                  ? '별 3개를 모두 밝혀 황금 깃발을 꽂고 <b>다음 발판으로 점프</b>해요!'
                  : ('현재 발판 별 <b>' + stars + ' / 3</b> 점등! ' + (3 - stars) + '번 더 완료하면 다음 칸으로 점프해요!')) +
          '</p>' +
          '<div class="cm-reward-pills">' +
            (clearRes.boxType
              ? ('<span class="cm-pill ' + (isGoldBox ? 'is-legend' : 'is-sky') + '">' +
                  (isGoldBox ? ('👑 올림포스 황금상자 ' + boxCount + '개!') : '🎁 모험 나무상자 1개') +
                '</span>')
              : '') +
            (clearRes.bonusShards > 0
              ? '<span class="cm-pill is-gold">✨ ' + (isBossClear ? '보스 격파' : (clearRes.boxType ? '차시 돌파' : '복습 완료')) + ' 보너스 별 조각 +' + clearRes.bonusShards + '개!</span>'
              : '') +
          '</div>' +
          '<div class="cm-actions">' +
            (clearRes.boxType
              ? ('<button type="button" class="myth-btn ' + (isGoldBox ? 'is-gold' : 'is-green') + ' is-lg" id="cm-open-box">' +
                  (isGoldBox ? ('👑 올림포스 황금상자 열기!' + (boxCount > 1 ? ' (1/' + boxCount + ')' : '')) : '🎁 모험 나무상자 열기!') +
                '</button>')
              : '<button type="button" class="myth-btn is-sky is-lg" id="cm-done-replay">🗺️ 월드맵으로 돌아가기</button>') +
          '</div>' +
        '</div>' +
      '</div>';

    const openBoxBtn = root.querySelector('#cm-open-box');
    if (openBoxBtn) {
      openBoxBtn.addEventListener('click', function () {
        MythRPG.audio.playTap();
        closeModal();
        onOpenRewardBox(clearRes.boxType);
      });
    }
    const doneReplayBtn = root.querySelector('#cm-done-replay');
    if (doneReplayBtn) {
      doneReplayBtn.addEventListener('click', function () {
        MythRPG.audio.playTap();
        closeModal();
      });
    }
  }

  /* ===================== 4. 자유 복습 모드 모달 ===================== */
  function openFreeReviewModal(opts) {
    opts = opts || {};
    const onStartQuiz = opts.onStartQuiz || function () {};
    const s = MythRPG.state.get();
    let selUnitId = s.progress.unit;
    let selLessonId = s.progress.lesson;
    let selLevel = 'mix'; // 'mix' | 1 | 2 | 3 | 4
    notifyModalOpened('freeReview');
    activeBackCloseFn = closeModal;
    let selCount = 8;

    function render() {
      const units = MythRPG.data.UNIT_ORDER.map(function (id) { return global.MathBank.curriculum.getUnit(id); }).filter(Boolean);
      const curUnit = global.MathBank.curriculum.getUnit(selUnitId) || units[0];
      const lessons = (curUnit && curUnit.lessons) || [];
      if (!lessons.some(function (l) { return l.id === selLessonId; }) && lessons[0]) {
        selLessonId = lessons[0].id;
      }
      const wrongCount = (MythRPG.state.get().progress.wrongNotes || []).length;

      const root = getModalRoot();
      root.innerHTML =
        '<div class="myth-modal-backdrop" id="fr-backdrop">' +
          '<div class="myth-modal simple-modal" role="dialog" aria-modal="true">' +
            '<div class="sm-head">' +
              '<h2>📚 자유 복습 배틀 모드</h2>' +
              '<button type="button" class="modal-x-btn" id="fr-close">✕</button>' +
            '</div>' +
            '<div class="sm-body">' +
              '<p class="sm-desc">원하는 단원·차시·난이도를 골라 신화 배틀로 자유롭게 복습해요! 완료하면 <b>별 조각 보너스</b>도 받을 수 있어요.</p>' +
              '<div class="sm-field">' +
                '<label>단원 선택</label>' +
                '<select id="fr-unit">' +
                  units.map(function (u) {
                    const reg = MythRPG.data.getRegion(u.id);
                    return '<option value="' + u.id + '"' + (u.id === selUnitId ? ' selected' : '') + '>' +
                      '[' + reg.code + '] ' + u.title + ' — ' + reg.regionName +
                    '</option>';
                  }).join('') +
                '</select>' +
              '</div>' +
              '<div class="sm-field">' +
                '<label>차시 선택</label>' +
                '<select id="fr-lesson">' +
                  lessons.map(function (l, i) {
                    return '<option value="' + l.id + '"' + (l.id === selLessonId ? ' selected' : '') + '>' +
                      (i + 1) + '차시 · ' + l.title +
                    '</option>';
                  }).join('') +
                '</select>' +
              '</div>' +
              '<div class="sm-field">' +
                '<label>난이도</label>' +
                '<div class="sm-chip-row">' +
                  [
                    { v: 'mix', l: '🎯 교과서+익힘' },
                    { v: '1', l: '🌱 Lv.1 개념' },
                    { v: '2', l: '📘 Lv.2 유형' },
                    { v: '3', l: '🔥 Lv.3 응용' },
                    { v: '4', l: '★ Lv.4 심화' }
                  ].map(function (item) {
                    return '<button type="button" class="sm-chip' + (String(selLevel) === item.v ? ' active' : '') + '" data-fr-lvl="' + item.v + '">' + item.l + '</button>';
                  }).join('') +
                '</div>' +
              '</div>' +
              '<div class="sm-field">' +
                '<label>문항 수</label>' +
                '<div class="sm-chip-row">' +
                  [5, 8, 10].map(function (n) {
                    return '<button type="button" class="sm-chip' + (selCount === n ? ' active' : '') + '" data-fr-cnt="' + n + '">' + n + '문제</button>';
                  }).join('') +
                '</div>' +
              '</div>' +
              (wrongCount > 0
                ? '<div class="sm-wrong-box">' +
                    '<span>📝 저장된 오답 <b>' + wrongCount + '문제</b>가 있어요! (완료 시 🎁 나무상자!)</span>' +
                    '<button type="button" class="myth-btn is-gold is-sm" id="fr-start-wrong">🔄 다른 숫자 오답 복습</button>' +
                  '</div>'
                : '') +
              '<div class="sm-classic-link">' +
                '🖨️ A4 컬러 일일학습지 PDF 인쇄가 필요하다면 ' +
                '<a href="../math-bank-2/" target="_blank" rel="noopener">기존 문제은행(math-bank-2) 열기 ↗</a>' +
              '</div>' +
            '</div>' +
            '<div class="sm-foot">' +
              '<button type="button" class="myth-btn is-green is-lg is-block" id="fr-start">⚔️ 자유 복습 배틀 시작!</button>' +
            '</div>' +
          '</div>' +
        '</div>';

      root.querySelector('#fr-close').addEventListener('click', closeModal);
      root.querySelector('#fr-backdrop').addEventListener('click', function (e) {
        if (e.target.id === 'fr-backdrop') closeModal();
      });
      root.querySelector('#fr-unit').addEventListener('change', function (e) {
        selUnitId = e.target.value;
        selLessonId = '';
        render();
      });
      root.querySelector('#fr-lesson').addEventListener('change', function (e) {
        selLessonId = e.target.value;
      });
      root.querySelectorAll('[data-fr-lvl]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          MythRPG.audio.playTap();
          selLevel = btn.getAttribute('data-fr-lvl');
          render();
        });
      });
      root.querySelectorAll('[data-fr-cnt]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          MythRPG.audio.playTap();
          selCount = Number(btn.getAttribute('data-fr-cnt'));
          render();
        });
      });

      const wrongBtn = root.querySelector('#fr-start-wrong');
      if (wrongBtn) {
        wrongBtn.addEventListener('click', function () {
          const notes = MythRPG.state.get().progress.wrongNotes.slice(0, 8);
          const roundSet = global.MathBank.engine.buildWrongNoteVariantQuiz(notes);
          MythRPG.audio.playPop();
          closeModal();
          onStartQuiz({
            unit: selUnitId,
            lesson: selLessonId,
            roundSet: roundSet,
            freeReview: true,
            wrongMode: true
          });
        });
      }

      root.querySelector('#fr-start').addEventListener('click', function () {
        let roundSet = null;
        if (selLevel === 'mix') {
          const lv1 = Math.ceil(selCount * 0.5);
          roundSet = global.MathBank.engine.buildMixedLessonSet({
            unitId: selUnitId,
            lessonId: selLessonId,
            counts: { 1: lv1, 2: selCount - lv1, 3: 0, 4: 0 }
          });
        } else {
          roundSet = global.MathBank.engine.buildLevelPracticeSet({
            unitId: selUnitId,
            lessonId: selLessonId,
            level: Number(selLevel),
            count: selCount
          });
        }
        MythRPG.audio.playPop();
        closeModal();
        onStartQuiz({
          unit: selUnitId,
          lesson: selLessonId,
          roundSet: roundSet,
          freeReview: true
        });
      });
    }

    render();
  }

  /* ===================== 5. 12단원 올림포스 대륙 전체 지도 모달 ===================== */
  function openAtlasModal(currentUnitId, onSelectUnit) {
    notifyModalOpened('atlas');
    activeBackCloseFn = closeModal;
    function buildSemGrid(sem, label) {
      const units = global.MathBank.curriculum.getUnitsBySemester(sem) || [];
      return (
        '<div class="atlas-sec">' +
          '<div class="atlas-sec-title">' + label + '</div>' +
          '<div class="atlas-grid">' +
            units.map(function (u) {
              const reg = MythRPG.data.getRegion(u.id);
              const clearedCnt = u.lessons.filter(function (l) { return MythRPG.state.isLessonCleared(l.id); }).length;
              const isUnitDone = MythRPG.state.isUnitCleared(u.id);
              const isUnlocked = !MythRPG.state.isUnitUnlocked || MythRPG.state.isUnitUnlocked(u.id);
              const isCur = u.id === currentUnitId;
              const isTyphon = u.id === '2-2-u6';
              return (
                '<button type="button" class="atlas-card' + (isCur ? ' is-cur' : '') + (isUnitDone ? ' is-done' : '') + (!isUnlocked ? ' is-locked' : '') + (isTyphon ? ' is-final-boss' : '') + '" data-atlas-unit="' + u.id + '"' + (!isUnlocked ? ' data-locked="1"' : '') + '>' +
                  '<div class="ac-top">' +
                    '<span class="ac-code">' + reg.code + '</span>' +
                    '<span class="ac-prog">' + (!isUnlocked ? '🔒 잠김' : (isUnitDone ? '👑 정복!' : (clearedCnt + '/' + u.lessons.length + ' 차시'))) + '</span>' +
                  '</div>' +
                  '<div class="ac-region">' + reg.regionName + '</div>' +
                  '<div class="ac-math">' + u.title + '</div>' +
                  '<div class="ac-hero">' +
                    '<span class="ac-hero-dot">' + (isTyphon ? '🌪️ 최종보스 티폰 · 👑×2' : ('👑 ' + reg.monster.bossName + ' · 황금×2')) + '</span>' +
                  '</div>' +
                '</button>'
              );
            }).join('') +
          '</div>' +
        '</div>'
      );
    }

    const root = getModalRoot();
    root.innerHTML =
      '<div class="myth-modal-backdrop" id="at-backdrop">' +
        '<div class="myth-modal atlas-modal" role="dialog" aria-modal="true">' +
          '<div class="sm-head">' +
            '<h2>🗺️ 올림포스 12단원 월드맵 이동</h2>' +
            '<button type="button" class="modal-x-btn" id="at-close">✕</button>' +
          '</div>' +
          '<div class="sm-body atlas-body">' +
            buildSemGrid('2-1', '🌸 2학년 1학기 (1~6단원)') +
            buildSemGrid('2-2', '🍂 2학년 2학기 (1~6단원 · 최종 보스 티폰!)') +
          '</div>' +
        '</div>' +
      '</div>';

    root.querySelector('#at-close').addEventListener('click', closeModal);
    root.querySelector('#at-backdrop').addEventListener('click', function (e) {
      if (e.target.id === 'at-backdrop') closeModal();
    });
    root.querySelectorAll('[data-atlas-unit]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const uid = btn.getAttribute('data-atlas-unit');
        if (btn.getAttribute('data-locked') === '1') {
          MythRPG.audio.playTap();
          if (MythRPG.app && MythRPG.app.showToast) {
            MythRPG.app.showToast('🔒 이전 단원 보스를 먼저 격파해야 열려요!');
          }
          return;
        }
        MythRPG.audio.playTap();
        closeModal();
        onSelectUnit(uid);
      });
    });
  }

  /* ===================== 6. 설정 · 구글 드라이브 동기화 · JSON 백업 · 빠른 테스트 도구 모달 ===================== */
  function openSettingsModal(opts) {
    opts = opts || {};
    const onChanged = opts.onChanged || function () {};
    const onOpenBox = opts.onOpenBox || function () {};
    const onSimClear = opts.onSimClear || function () {};
    let editingClientId = false;
    let syncFeedback = '';
    let parentUnlocked = false;
    let showTtsKey = false;
    let ttsFeedback = '';
    let ttsFeedbackErr = false;

    function escAttr(str) {
      return String(str || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    function buildSyncBoxHTML() {
      const sync = MythRPG.sync;
      if (!sync) return '';
      const st = sync.getStatus();
      const statusBadge =
        st.state === 'syncing' ? '<span class="ssb-pill is-syncing">🔄 동기화 중...</span>' :
        st.state === 'connected' ? '<span class="ssb-pill is-ok">✓ 연결됨</span>' :
        st.state === 'reauth' ? '<span class="ssb-pill is-warn">🔑 재연결 필요</span>' :
        st.state === 'disconnected' ? '<span class="ssb-pill is-off">미연결</span>' :
        '<span class="ssb-pill is-off">초기 설정 필요</span>';

      const showClientInput = !st.configured || editingClientId;
      const originTxt = (global.location && global.location.origin && global.location.origin !== 'null')
        ? global.location.origin
        : 'https://lycosjam.github.io';

      return (
        '<div class="sm-sync-box" id="sm-sync-box">' +
          '<div class="ssb-head">' +
            '<div class="ssb-title">☁️ 구글 드라이브 다기기 자동 동기화 <small>(' + st.gradeLabel + ' 전용 저장)</small></div>' +
            statusBadge +
          '</div>' +
          '<div class="ssb-meta">' +
            (st.userEmail ? '<span>계정: <b>' + escAttr(st.userEmail) + '</b></span> · ' : '') +
            '<span>최근 동기화: <b>' + sync.formatSyncTime(st.lastSyncAt) + '</b></span>' +
          '</div>' +
          (syncFeedback
            ? '<div class="ssb-msg">' + escAttr(syncFeedback) + '</div>'
            : (st.lastError ? '<div class="ssb-msg is-err">⚠️ ' + escAttr(st.lastError) + '</div>' : '')) +
          (showClientInput
            ? '<div class="ssb-cid-wrap">' +
                '<div class="ssb-cid-row">' +
                  '<input type="text" class="ssb-cid-input" id="st-gd-cid" placeholder="xxxx.apps.googleusercontent.com" value="' + escAttr(st.clientId) + '" autocomplete="off" />' +
                  '<button type="button" class="myth-btn is-sky is-xs" id="st-gd-save-cid">저장</button>' +
                  (editingClientId ? '<button type="button" class="sm-chip" id="st-gd-cancel-cid">취소</button>' : '') +
                '</div>' +
                '<details class="ssb-guide"' + (!st.configured ? ' open' : '') + '>' +
                  '<summary>📖 Google OAuth 클라이언트 ID 1회 발급 방법 (무료 · 3분)</summary>' +
                  '<ol>' +
                    '<li><b>Google Cloud Console</b>에서 새 프로젝트 생성 → <b>Google Drive API</b> 사용 설정</li>' +
                    '<li><b>OAuth 동의 화면</b>(외부 · 테스트 모드) → <b>테스트 사용자</b>에 사용할 구글 이메일 추가</li>' +
                    '<li><b>사용자 인증 정보 → OAuth 클라이언트 ID (웹 애플리케이션)</b> 생성</li>' +
                    '<li><b>승인된 자바스크립트 원본</b>에 <code>' + escAttr(originTxt) + '</code> 추가 후 발급된 ID 붙여넣기!</li>' +
                  '</ol>' +
                '</details>' +
              '</div>'
            : '<div class="sm-chip-row">' +
                (st.connected
                  ? '<button type="button" class="myth-btn is-green is-sm" id="st-gd-sync">🔄 지금 동기화</button>' +
                    '<button type="button" class="sm-chip" id="st-gd-push">⬆️ 드라이브 저장</button>' +
                    '<button type="button" class="sm-chip" id="st-gd-pull">⬇️ 불러오기</button>' +
                    '<button type="button" class="sm-chip is-danger" id="st-gd-disconnect">연결 해제</button>'
                  : '<button type="button" class="myth-btn is-gold is-sm" id="st-gd-connect">☁️ ' +
                      (st.state === 'reauth' ? '구글 재연결 & 이어하기' : '구글 계정으로 로그인 & 동기화') +
                    '</button>') +
                '<button type="button" class="sm-chip" id="st-gd-copy-link" title="다른 폰·태블릿에서 열면 클라이언트 ID가 자동 설정돼요">🔗 기기 공유링크</button>' +
                '<button type="button" class="sm-chip" id="st-gd-edit-cid">⚙️ ID 변경</button>' +
              '</div>') +
          '<div class="ssb-foot">문제를 풀거나 장비를 바꾸면 내 구글 드라이브 비공개 앱 폴더에 자동 저장돼요. (내 드라이브 일반 파일은 접근하지 않아요)</div>' +
        '</div>'
      );
    }

    function maskApiKey(key) {
      const k = String(key || '').trim();
      if (!k) return '';
      if (k.length <= 10) return k.slice(0, 4) + '...';
      return k.slice(0, 6) + '••••' + k.slice(-4);
    }

    function buildLiveTtsBoxHTML() {
      const sp = global.MathBank && global.MathBank.speech;
      if (!sp || !sp.getLiveConfig) return '';
      const cfg = sp.getLiveConfig();
      const st = sp.getStatus ? sp.getStatus() : { mode: 'device', hasKey: !!cfg.effectiveApiKey, sharedKey: !!cfg.sharedKey };
      const statusBadge =
        cfg.engine === 'device' ? '<span class="ssb-pill is-off">기기 TTS 고정</span>' :
        (cfg.apiKey ? '<span class="ssb-pill is-ok">✓ 직접 입력 키 사용</span>' :
        (cfg.sharedKey ? '<span class="ssb-pill is-syncing">🔗 공용 키 자동 연동</span>' :
        '<span class="ssb-pill is-warn">키 미설정 (기기 TTS)</span>'));

      const effMasked = maskApiKey(cfg.effectiveApiKey);
      const keyMeta = cfg.apiKey
        ? '직접 저장된 키: <b>' + escAttr(maskApiKey(cfg.apiKey)) + '</b>'
        : (cfg.sharedKey
          ? '다른 앱 공용 키 연동 중: <b>' + escAttr(effMasked) + '</b> (직접 입력하면 이 키가 우선 적용돼요)'
          : '저장된 키가 없어 현재 기기 기본 음성으로 읽고 있어요.');

      return (
        '<div class="sm-sync-box" id="sm-tts-box" style="margin-bottom:6px;">' +
          '<div class="ssb-head">' +
            '<div class="ssb-title">🔊 라이브 TTS · Google Gemini API 키 <small>(1·2학년 공통)</small></div>' +
            statusBadge +
          '</div>' +
          '<div class="ssb-meta">' + keyMeta + '</div>' +
          (ttsFeedback
            ? '<div class="ssb-msg' + (ttsFeedbackErr ? ' is-err' : '') + '">' + escAttr(ttsFeedback) + '</div>'
            : '') +
          '<div class="ssb-cid-wrap">' +
            '<div class="ssb-cid-row">' +
              '<input type="' + (showTtsKey ? 'text' : 'password') + '" class="ssb-cid-input" id="st-tts-apikey" placeholder="AIza... (Google Gemini API 키 직접 입력)" value="' + escAttr(cfg.apiKey || '') + '" autocomplete="off" spellcheck="false" />' +
              '<button type="button" class="sm-chip" id="st-tts-toggle-vis" title="키 보기/숨기기">' + (showTtsKey ? '🙈' : '👁️') + '</button>' +
              '<button type="button" class="myth-btn is-sky is-xs" id="st-tts-save">저장</button>' +
            '</div>' +
            '<div class="sm-chip-row">' +
              '<button type="button" class="sm-chip' + (cfg.voice === 'Aoede' ? ' active' : '') + '" data-tts-voice="Aoede">👩 여자 선생님</button>' +
              '<button type="button" class="sm-chip' + (cfg.voice === 'Puck' ? ' active' : '') + '" data-tts-voice="Puck">👨 남자 선생님</button>' +
              '<button type="button" class="sm-chip' + (cfg.engine !== 'device' ? ' active' : '') + '" data-tts-engine="auto">🤖 라이브 우선</button>' +
              '<button type="button" class="sm-chip' + (cfg.engine === 'device' ? ' active' : '') + '" data-tts-engine="device">🔊 기기만</button>' +
            '</div>' +
            '<div class="sm-chip-row">' +
              '<button type="button" class="myth-btn is-green is-xs" id="st-tts-test">🔌 연결·음성 테스트</button>' +
              (cfg.apiKey ? '<button type="button" class="sm-chip is-danger" id="st-tts-clear">🗑️ 직접 키 지우기</button>' : '') +
            '</div>' +
          '</div>' +
          '<div class="ssb-foot">Google AI Studio(aistudio.google.com)에서 발급한 <code>AIza...</code> API 키를 입력해 주세요.</div>' +
        '</div>'
      );
    }

    function render() {
      const s = MythRPG.state.get();
      const wrongCnt = (s.progress.wrongNotes || []).length;
      const root = getModalRoot();
      root.innerHTML =
        '<div class="myth-modal-backdrop" id="st-backdrop">' +
          '<div class="myth-modal simple-modal is-settings" role="dialog" aria-modal="true">' +
            '<div class="sm-head">' +
              '<h2>⚙️ 모험 설정 & ☁️ 동기화</h2>' +
              '<button type="button" class="modal-x-btn" id="st-close">✕</button>' +
            '</div>' +
            '<div class="sm-body">' +
              buildSyncBoxHTML() +

              /* 부모 설정(라이브 TTS API 키) · 테스트 도구 (부모 길게 누르기 잠금) */
              '<div class="sm-field"' + (parentUnlocked ? ' style="display:none;"' : '') + '>' +
                '<button type="button" class="sm-chip" id="tst-parent-unlock" style="width:100%;justify-content:center;opacity:0.75;">🔒 부모 설정 · API 키 / 테스트 도구 (2.5초 길게 누르기)</button>' +
              '</div>' +
              '<div class="sm-test-box" id="sm-test-box"' + (parentUnlocked ? '' : ' style="display:none;"') + '>' +
                buildLiveTtsBoxHTML() +
                '<div class="stb-head">🧪 테스트용 체험 도구 (부모 잠금 해제됨)</div>' +
                '<div class="sm-chip-row">' +
                  '<button type="button" class="sm-chip is-highlight" id="tst-unlock-all">🔓 전체 ' + MythRPG.data.HEROES.length + '영웅·' + MythRPG.data.ITEMS.length + '장비 열기</button>' +
                  '<button type="button" class="sm-chip" id="tst-add-wrong">📝 오답 +1 추가 (현재 ' + wrongCnt + ')</button>' +
                  '<button type="button" class="sm-chip" id="tst-wood">🎁 나무상자</button>' +
                  '<button type="button" class="sm-chip" id="tst-gold">👑 황금상자</button>' +
                  '<button type="button" class="sm-chip" id="tst-shards">✨ 별조각 +20</button>' +
                  '<button type="button" class="sm-chip" id="tst-day">⭐ +1일 완료</button>' +
                  '<button type="button" class="sm-chip is-danger" id="tst-reset">↺ 초기화</button>' +
                '</div>' +
              '</div>' +

              '<div class="sm-field">' +
                '<label>📱 화면 방향 (가로 / 세로 모드)</label>' +
                '<div class="sm-chip-row">' +
                  [
                    { id: 'auto', lbl: '🔄 자동 회전 (가로·세로)' },
                    { id: 'portrait', lbl: '📱 세로 모드' },
                    { id: 'landscape', lbl: '📺 가로 모드' }
                  ].map(function (opt) {
                    const curPref = s.settings.orientationPref || 'auto';
                    return '<button type="button" class="sm-chip' + (curPref === opt.id ? ' active' : '') + '" data-orient="' + opt.id + '">' + opt.lbl + '</button>';
                  }).join('') +
                '</div>' +
              '</div>' +

              '<div class="sm-field">' +
                '<label>오늘의 미션 문제 수 (기본 8문제)</label>' +
                '<div class="sm-chip-row">' +
                  [4, 6, 8, 10, 12].map(function (n) {
                    return '<button type="button" class="sm-chip' + (s.progress.questionsPerDay === n ? ' active' : '') + '" data-qpd="' + n + '">' + n + '문제</button>';
                  }).join('') +
                '</div>' +
              '</div>' +
              '<div class="sm-field sm-toggle-row">' +
                '<button type="button" class="sm-chip' + (!s.settings.muted ? ' active' : '') + '" id="st-sound">🔊 효과음 ' + (!s.settings.muted ? 'ON' : 'OFF') + '</button>' +
                '<button type="button" class="sm-chip' + (s.settings.autoRead ? ' active' : '') + '" id="st-autoread">🗣️ 문제 자동 읽기 ' + (s.settings.autoRead ? 'ON' : 'OFF') + '</button>' +
              '</div>' +
              '<div class="sm-field">' +
                '<label>💾 JSON 데이터 백업 / 복원</label>' +
                '<div class="sm-chip-row">' +
                  '<button type="button" class="myth-btn is-sky is-sm" id="st-export">⬇️ JSON 내보내기</button>' +
                  '<label class="myth-btn is-soft is-sm sm-file-lbl">⬆️ JSON 불러오기<input type="file" id="st-import" accept="application/json" hidden /></label>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      activeBackCloseFn = closeModal;

      root.querySelector('#st-close').addEventListener('click', function () { closeModal(false); });
      root.querySelector('#st-backdrop').addEventListener('click', function (e) {
        if (e.target.id === 'st-backdrop') closeModal(false);
      });

      /* 구글 드라이브 동기화 이벤트 바인딩 */
      const sync = MythRPG.sync;
      if (sync) {
        const saveCidBtn = root.querySelector('#st-gd-save-cid');
        if (saveCidBtn) {
          saveCidBtn.addEventListener('click', function () {
            const inp = root.querySelector('#st-gd-cid');
            const val = inp ? inp.value.trim() : '';
            if (val && val.indexOf('.apps.googleusercontent.com') < 0) {
              syncFeedback = '⚠️ 클라이언트 ID는 보통 .apps.googleusercontent.com 으로 끝나요.';
              render();
              return;
            }
            sync.setClientId(val);
            editingClientId = false;
            syncFeedback = val ? '✓ 클라이언트 ID를 저장했어요! 이제 구글 로그인을 눌러 보세요.' : '클라이언트 ID를 비웠어요.';
            MythRPG.audio.playPop();
            render();
          });
        }
        const cancelCidBtn = root.querySelector('#st-gd-cancel-cid');
        if (cancelCidBtn) {
          cancelCidBtn.addEventListener('click', function () {
            editingClientId = false;
            render();
          });
        }
        const editCidBtn = root.querySelector('#st-gd-edit-cid');
        if (editCidBtn) {
          editCidBtn.addEventListener('click', function () {
            editingClientId = true;
            syncFeedback = '';
            render();
          });
        }
        const copyLinkBtn = root.querySelector('#st-gd-copy-link');
        if (copyLinkBtn) {
          copyLinkBtn.addEventListener('click', function () {
            const shareUrl = sync.getShareConfigUrl();
            if (!shareUrl) return;
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(shareUrl).then(function () {
                syncFeedback = '🔗 설정 포함 링크를 복사했어요! 다른 기기에서 열면 바로 로그인할 수 있어요.';
                MythRPG.audio.playPop();
                render();
              }).catch(function () {
                global.prompt('아래 링크를 복사해 다른 기기에서 열어 주세요:', shareUrl);
              });
            } else {
              global.prompt('아래 링크를 복사해 다른 기기에서 열어 주세요:', shareUrl);
            }
          });
        }
        const connectBtn = root.querySelector('#st-gd-connect');
        if (connectBtn) {
          connectBtn.addEventListener('click', function () {
            MythRPG.audio.playTap();
            syncFeedback = 'Google 로그인 창을 여는 중...';
            render();
            sync.connect({ mode: 'auto' }).then(function (res) {
              if (res && res.ok) {
                syncFeedback = res.message || '☁️ 구글 드라이브 동기화가 완료되었어요!';
                MythRPG.audio.playFlagPlant();
                onChanged();
              } else {
                syncFeedback = '⚠️ ' + ((res && res.error) || '연결에 실패했어요.');
              }
              if (isModalOpen()) render();
            });
          });
        }
        const syncNowBtn = root.querySelector('#st-gd-sync');
        if (syncNowBtn) {
          syncNowBtn.addEventListener('click', function () {
            MythRPG.audio.playTap();
            syncFeedback = '동기화 확인 중...';
            render();
            sync.syncNow('auto').then(function (res) {
              syncFeedback = (res && res.ok) ? (res.message || '✓ 동기화 완료!') : ('⚠️ ' + ((res && res.error) || '동기화 실패'));
              if (res && res.ok) {
                MythRPG.audio.playPop();
                if (res.action === 'pulled') onChanged();
              }
              if (isModalOpen()) render();
            });
          });
        }
        const pushBtn = root.querySelector('#st-gd-push');
        if (pushBtn) {
          pushBtn.addEventListener('click', function () {
            MythRPG.audio.playTap();
            syncFeedback = '구글 드라이브에 저장 중...';
            render();
            sync.syncNow('push').then(function (res) {
              syncFeedback = (res && res.ok) ? (res.message || '✓ 저장 완료!') : ('⚠️ ' + ((res && res.error) || '저장 실패'));
              if (res && res.ok) MythRPG.audio.playPop();
              if (isModalOpen()) render();
            });
          });
        }
        const pullBtn = root.querySelector('#st-gd-pull');
        if (pullBtn) {
          pullBtn.addEventListener('click', function () {
            if (!global.confirm('구글 드라이브에 저장된 기록으로 현재 기기 기록을 덮어쓸까요?')) return;
            MythRPG.audio.playTap();
            syncFeedback = '구글 드라이브에서 불러오는 중...';
            render();
            sync.syncNow('pull').then(function (res) {
              syncFeedback = (res && res.ok) ? (res.message || '✓ 불러오기 완료!') : ('⚠️ ' + ((res && res.error) || '불러오기 실패'));
              if (res && res.ok && res.action === 'pulled') {
                MythRPG.audio.playFlagPlant();
                onChanged();
              }
              if (isModalOpen()) render();
            });
          });
        }
        const discBtn = root.querySelector('#st-gd-disconnect');
        if (discBtn) {
          discBtn.addEventListener('click', function () {
            sync.disconnect();
            syncFeedback = '구글 드라이브 연결을 해제했어요.';
            MythRPG.audio.playTap();
            render();
          });
        }
      }

      root.querySelectorAll('[data-orient]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          MythRPG.audio.playTap();
          const pref = btn.getAttribute('data-orient') || 'auto';
          MythRPG.state.updateSettings({ orientationPref: pref });
          if (MythRPG.app && MythRPG.app.applyOrientationPref) {
            MythRPG.app.applyOrientationPref(pref, true);
          }
          render();
        });
      });

      root.querySelector('#tst-unlock-all').addEventListener('click', function () {
        MythRPG.state.unlockAllForTest();
        MythRPG.audio.playFlagPlant();
        MythRPG.audio.burstSparkles(28);
        onChanged();
        closeModal(false);
      });
      root.querySelector('#tst-add-wrong').addEventListener('click', function () {
        MythRPG.state.addSampleWrongNote();
        MythRPG.audio.playPop();
        onChanged();
        render();
      });

      root.querySelectorAll('[data-qpd]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          MythRPG.audio.playTap();
          MythRPG.state.setQuestionsPerDay(Number(btn.getAttribute('data-qpd')));
          onChanged();
          render();
        });
      });

      root.querySelector('#st-sound').addEventListener('click', function () {
        const nextMuted = !MythRPG.state.get().settings.muted;
        MythRPG.state.updateSettings({ muted: nextMuted });
        MythRPG.audio.setMuted(nextMuted);
        if (!nextMuted) MythRPG.audio.playPop();
        onChanged();
        render();
      });

      root.querySelector('#st-autoread').addEventListener('click', function () {
        const nextAuto = !MythRPG.state.get().settings.autoRead;
        MythRPG.state.updateSettings({ autoRead: nextAuto });
        MythRPG.audio.playTap();
        onChanged();
        render();
      });

      root.querySelector('#st-export').addEventListener('click', function () {
        const blob = new Blob([MythRPG.state.exportJSON()], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'math-myth-backup-' + new Date().toISOString().slice(0, 10) + '.json';
        a.click();
        URL.revokeObjectURL(url);
        MythRPG.audio.playPop();
      });

      root.querySelector('#st-import').addEventListener('change', function (e) {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function () {
          try {
            MythRPG.state.importJSON(String(reader.result || ''));
            MythRPG.audio.playFlagPlant();
            onChanged();
            closeModal(false);
            alert('백업 데이터를 성공적으로 불러왔어요!');
          } catch (err) {
            alert(err.message || '파일을 읽을 수 없어요.');
          }
        };
        reader.readAsText(file);
      });

      const parentUnlockBtn = root.querySelector('#tst-parent-unlock');
      const testBoxEl = root.querySelector('#sm-test-box');
      if (parentUnlockBtn && testBoxEl) {
        let holdTimer = null;
        const cancelHold = function () {
          if (holdTimer) {
            global.clearTimeout(holdTimer);
            holdTimer = null;
            if (testBoxEl.style.display === 'none') {
              parentUnlockBtn.textContent = '🔒 부모/테스트 도구 (2.5초 길게 누르기)';
            }
          }
        };
        parentUnlockBtn.addEventListener('pointerdown', function () {
          if (testBoxEl.style.display !== 'none') return;
          parentUnlockBtn.textContent = '⏳ 계속 누르고 계세요...';
          holdTimer = global.setTimeout(function () {
            holdTimer = null;
            parentUnlocked = true;
            testBoxEl.style.display = '';
            if (parentUnlockBtn.parentNode) parentUnlockBtn.parentNode.style.display = 'none';
            else parentUnlockBtn.style.display = 'none';
            MythRPG.audio.playPop();
          }, 2500);
        });
        parentUnlockBtn.addEventListener('pointerup', cancelHold);
        parentUnlockBtn.addEventListener('pointerleave', cancelHold);
        parentUnlockBtn.addEventListener('pointercancel', cancelHold);
      }

      /* 라이브 TTS API 키 설정 이벤트 바인딩 */
      const spApi = global.MathBank && global.MathBank.speech;
      if (spApi && spApi.setLiveConfig) {
        const ttsVisBtn = root.querySelector('#st-tts-toggle-vis');
        if (ttsVisBtn) {
          ttsVisBtn.addEventListener('click', function () {
            showTtsKey = !showTtsKey;
            const inp = root.querySelector('#st-tts-apikey');
            if (inp) inp.type = showTtsKey ? 'text' : 'password';
            ttsVisBtn.textContent = showTtsKey ? '🙈' : '👁️';
          });
        }

        const cleanApiKeyInput = function (raw) {
          return String(raw || '')
            .trim()
            .replace(/^["'\u201C\u201D]+|["'\u201C\u201D]+$/g, '')
            .replace(/\s+/g, '');
        };

        const ttsSaveBtn = root.querySelector('#st-tts-save');
        if (ttsSaveBtn) {
          ttsSaveBtn.addEventListener('click', function () {
            const inp = root.querySelector('#st-tts-apikey');
            const val = cleanApiKeyInput(inp ? inp.value : '');
            if (val && /^https?:\/\//i.test(val)) {
              ttsFeedbackErr = true;
              ttsFeedback = '⚠️ URL 주소가 아니라 AIza로 시작하는 Google Gemini API 키를 입력해 주세요.';
              render();
              return;
            }
            const curCfg = spApi.getLiveConfig ? spApi.getLiveConfig() : {};
            spApi.setLiveConfig({
              apiKey: val,
              engine: val ? 'auto' : (curCfg.engine || 'auto')
            });
            ttsFeedbackErr = false;
            if (!val) {
              ttsFeedback = '직접 입력한 API 키를 비웠어요.';
            } else if (val.indexOf('AIza') !== 0) {
              ttsFeedback = '✓ 키를 저장했어요. (보통 AIza로 시작하니 아래 테스트로 확인해 주세요)';
            } else {
              ttsFeedback = '✓ Google API 키를 저장했어요! [연결·음성 테스트]를 눌러 확인해 보세요.';
            }
            MythRPG.audio.playPop();
            render();
          });
        }

        const ttsClearBtn = root.querySelector('#st-tts-clear');
        if (ttsClearBtn) {
          ttsClearBtn.addEventListener('click', function () {
            spApi.setLiveConfig({ apiKey: '' });
            ttsFeedbackErr = false;
            ttsFeedback = '직접 입력한 API 키를 지웠어요.';
            MythRPG.audio.playTap();
            render();
          });
        }

        root.querySelectorAll('[data-tts-voice]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            const v = btn.getAttribute('data-tts-voice');
            spApi.setLiveConfig({ voice: v });
            ttsFeedbackErr = false;
            ttsFeedback = (v === 'Puck' ? '👨 남자 선생님' : '👩 여자 선생님') + ' 목소리로 바꿨어요.';
            MythRPG.audio.playTap();
            render();
          });
        });

        root.querySelectorAll('[data-tts-engine]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            const eng = btn.getAttribute('data-tts-engine');
            spApi.setLiveConfig({ engine: eng });
            ttsFeedbackErr = false;
            ttsFeedback = eng === 'device' ? '🔊 기기 기본 음성만 사용하도록 설정했어요.' : '🤖 라이브 TTS 우선 모드로 설정했어요.';
            MythRPG.audio.playTap();
            render();
          });
        });

        const ttsTestBtn = root.querySelector('#st-tts-test');
        if (ttsTestBtn) {
          ttsTestBtn.addEventListener('click', function () {
            const inp = root.querySelector('#st-tts-apikey');
            const typed = cleanApiKeyInput(inp ? inp.value : '');
            if (typed && /^https?:\/\//i.test(typed)) {
              ttsFeedbackErr = true;
              ttsFeedback = '⚠️ URL 주소가 아니라 AIza로 시작하는 API 키를 입력해 주세요.';
              render();
              return;
            }
            if (typed) {
              spApi.setLiveConfig({ apiKey: typed, engine: 'auto' });
            }
            const effKey = (spApi.getLiveConfig && spApi.getLiveConfig().effectiveApiKey) || '';
            if (!effKey) {
              ttsFeedbackErr = true;
              ttsFeedback = '⚠️ 먼저 Google Gemini API 키(AIza...)를 입력하고 저장해 주세요.';
              render();
              return;
            }
            MythRPG.audio.playTap();
            ttsFeedbackErr = false;
            ttsFeedback = '🔄 Google Live TTS 서버 연결을 확인하는 중...';
            render();

            const models = ['gemini-3.8-live', 'gemini-2.5-flash-native-audio-preview-12-2025'];
            const voiceName = (spApi.getLiveConfig && spApi.getLiveConfig().voice) || 'Aoede';

            function probeModel(idx, lastErr) {
              if (idx >= models.length) {
                ttsFeedbackErr = true;
                ttsFeedback = '⚠️ 연결 실패: ' + (lastErr || 'API 키 또는 네트워크를 확인해 주세요.');
                if (isModalOpen()) render();
                return;
              }
              const modelName = models[idx];
              let settled = false;
              let sock = null;
              let timer = null;
              const finishProbe = function (ok, errText) {
                if (settled) return;
                settled = true;
                if (timer) global.clearTimeout(timer);
                if (sock) {
                  try { sock.onopen = sock.onmessage = sock.onerror = sock.onclose = null; sock.close(1000); } catch (_) {}
                }
                if (ok) {
                  ttsFeedbackErr = false;
                  ttsFeedback = '✓ 라이브 TTS 연결 성공! (' + modelName + ') 테스트 음성을 재생해요.';
                  MythRPG.audio.playFlagPlant();
                  if (isModalOpen()) render();
                  if (spApi.speak) spApi.speak('안녕하세요! 올림포스 수학 모험 라이브 음성 연결에 성공했어요.', true);
                } else {
                  probeModel(idx + 1, errText);
                }
              };

              try {
                const url = 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=' + encodeURIComponent(effKey);
                sock = new WebSocket(url);
              } catch (e) {
                finishProbe(false, (e && e.message) || 'WebSocket 생성 실패');
                return;
              }
              timer = global.setTimeout(function () {
                finishProbe(false, '응답 시간 초과 (인터넷 연결 확인)');
              }, 8000);

              sock.onopen = function () {
                try {
                  sock.send(JSON.stringify({
                    setup: {
                      model: 'models/' + modelName,
                      generationConfig: {
                        responseModalities: ['AUDIO'],
                        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voiceName } } }
                      }
                    }
                  }));
                } catch (_) {
                  finishProbe(false, '초기 설정 전송 실패');
                }
              };
              sock.onmessage = function (ev) {
                const handleRaw = function (raw) {
                  try {
                    const m = JSON.parse(raw);
                    if (m.setupComplete) finishProbe(true);
                    else if (m.error) finishProbe(false, m.error.message || 'API 오류');
                  } catch (_) {}
                };
                if (ev.data instanceof Blob) ev.data.text().then(handleRaw).catch(function () {});
                else handleRaw(ev.data);
              };
              sock.onerror = function () {
                // wait for onclose to capture close code & reason
              };
              sock.onclose = function (ev) {
                const code = ev && ev.code ? ev.code : '';
                const reason = ev && ev.reason ? String(ev.reason) : '';
                finishProbe(false, '코드 ' + code + (reason ? ' (' + reason + ')' : ''));
              };
            }

            probeModel(0, '');
          });
        }
      }

      root.querySelector('#tst-wood').addEventListener('click', function () {
        closeModal(false);
        onOpenBox('wood');
      });
      root.querySelector('#tst-gold').addEventListener('click', function () {
        closeModal(false);
        onOpenBox('gold');
      });
      root.querySelector('#tst-shards').addEventListener('click', function () {
        MythRPG.state.addStarShards(20);
        MythRPG.audio.playShardGain();
        onChanged();
        render();
      });
      root.querySelector('#tst-day').addEventListener('click', function () {
        closeModal(false);
        onSimClear();
      });
      root.querySelector('#tst-reset').addEventListener('click', function () {
        if (global.confirm('올림포스 모험 진행도와 수집한 장비를 처음 상태로 되돌릴까요?')) {
          MythRPG.state.resetAll();
          MythRPG.audio.playTap();
          onChanged();
          closeModal(false);
        }
      });
    }

    if (MythRPG.sync && MythRPG.sync.onStatusChange) {
      const unsub = MythRPG.sync.onStatusChange(function () {
        const box = document.getElementById('sm-sync-box');
        if (box && !editingClientId && document.activeElement !== document.getElementById('st-gd-cid') && document.activeElement !== document.getElementById('st-tts-apikey')) {
          render();
        }
      });
      activeModalCleanup = unsub;
    }

    notifyModalOpened('settings');
    render();
  }

  MythRPG.modals = {
    close: closeModal,
    isOpen: isModalOpen,
    closeFromBack: closeFromBack,
    openWardrobe: openWardrobeModal,
    openBox: openBoxModal,
    openClear: openClearModal,
    openFreeReview: openFreeReviewModal,
    openAtlas: openAtlasModal,
    openSettings: openSettingsModal
  };
})(window);
