/* =========================================================
   js/shop.js · 꾸미기 가게 · 통합 보상 상자(가챠) · 학년 설정 모달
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

  function renderThumbSVG(kind, id) {
    const art = global.MythRPG && global.MythRPG.art;
    const data = global.MythRPG && global.MythRPG.data;
    if (art) {
      if (kind === 'hero' && art.renderHeroPortrait) return art.renderHeroPortrait(id, false);
      if (kind !== 'hero' && art.renderItemThumb && data) {
        const it = data.getItem(id);
        if (it) return art.renderItemThumb(it, false);
      }
    }
    return kind === 'hero' ? '⚡' : '⚔️';
  }

  /* ===================== 1. 꾸미기 가게 모달 ===================== */
  function openShopModal(opts) {
    opts = opts || {};
    const onChanged = opts.onChanged || function () {};
    const onClosed = opts.onClosed || function () {};
    const data = global.MythRPG && global.MythRPG.data;
    if (!data) return;

    disposeShopViewer();
    let activeTab = 'weapon'; // 'weapon' | 'helmet' | 'outfit' | 'hero'
    let previewEq = Object.assign({}, WorldApp.state.get().equipped);
    let selected = { kind: 'item', slot: 'weapon', id: previewEq.weaponId };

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

    // 3D 미리보기 마운트
    const host = document.getElementById('shop-3d-host');
    if (global.MythRPG && global.MythRPG.viewer3d) {
      shopViewer = global.MythRPG.viewer3d.mount(host, {
        mode: 'wardrobe',
        equipped: previewEq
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
          return { kind: 'hero', slot: 'hero', id: h.id, name: h.name, sub: h.title, rarity: h.rarity };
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
          return { kind: 'item', slot: it.slot, id: it.id, name: it.name, sub: it.setName || it.slotLabel, rarity: it.rarity };
        });
    }

    function syncPreviewAndFooter() {
      const s = WorldApp.state.get();
      document.getElementById('shop-cash-val').textContent = s.cash.toLocaleString();
      const hObj = data.getHero(previewEq.heroId);
      document.getElementById('shop-hero-badge').textContent = hObj ? hObj.name : '영웅';

      const nameEl = document.getElementById('shop-sel-name');
      const subEl = document.getElementById('shop-sel-sub');
      const btn = document.getElementById('shop-action-btn');

      if (!selected) return;
      const isHero = selected.kind === 'hero';
      const entry = isHero ? data.getHero(selected.id) : data.getItem(selected.id);
      const rInfo = WorldApp.state.getRarityInfo(entry.rarity);
      const owned = isHero ? s.unlockedHeroes.includes(selected.id) : s.unlockedItems.includes(selected.id);
      const eqKey = selected.slot === 'hero' ? 'heroId' : selected.slot + 'Id';
      const equipped = s.equipped[eqKey] === selected.id;

      nameEl.textContent = '[' + rInfo.label + '] ' + entry.name;
      if (owned) {
        if (equipped) {
          subEl.textContent = '현재 장착 중인 아이템이에요';
          if (selected.slot === 'helmet' || selected.slot === 'outfit') {
            btn.className = 'w-primary-btn is-blue';
            btn.disabled = false;
            btn.textContent = '벗기';
          } else {
            btn.className = 'w-primary-btn';
            btn.disabled = true;
            btn.textContent = '장착 중';
          }
        } else {
          subEl.textContent = '보유 중 · 바로 장착할 수 있어요';
          btn.className = 'w-primary-btn is-green';
          btn.disabled = false;
          btn.textContent = '장착하기';
        }
      } else {
        subEl.textContent = '가격: 💰 ' + rInfo.price.toLocaleString() + ' 캐쉬';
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

      wrap.innerHTML = '<div class="shop-grid">' + list.map(function (entry) {
        const owned = entry.kind === 'hero'
          ? s.unlockedHeroes.includes(entry.id)
          : s.unlockedItems.includes(entry.id);
        const isEq = s.equipped[eqKey] === entry.id;
        const isSel = selected && selected.id === entry.id;
        const rInfo = WorldApp.state.getRarityInfo(entry.rarity);
        const pillCls = isEq ? 'is-equipped' : owned ? 'is-owned' : '';
        const pillText = isEq ? '장착 중' : owned ? '보유' : ('💰 ' + rInfo.price);

        return (
          '<button type="button" class="shop-card' + (isEq ? ' is-equipped' : '') + (isSel ? ' is-selected' : '') + '" data-kind="' + entry.kind + '" data-slot="' + entry.slot + '" data-id="' + entry.id + '">' +
            '<span class="shop-rarity-tag" style="background:' + rInfo.color + ';">' + rInfo.label + '</span>' +
            '<div class="shop-art">' + renderThumbSVG(entry.kind, entry.id) + '</div>' +
            '<div class="shop-item-name">' + entry.name + '</div>' +
            '<span class="shop-price-pill ' + pillCls + '">' + pillText + '</span>' +
          '</button>'
        );
      }).join('') + '</div>';

      syncPreviewAndFooter();
    }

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

      // 3D 미리 입어보기
      previewEq = Object.assign({}, WorldApp.state.get().equipped);
      if (slot === 'hero') previewEq.heroId = id;
      else previewEq[slot + 'Id'] = id;
      if (shopViewer) shopViewer.equip(previewEq, slot);
      if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playTap();
      renderGrid();
    });

    document.getElementById('shop-action-btn').addEventListener('click', function () {
      if (!selected) return;
      const s = WorldApp.state.get();
      const isHero = selected.kind === 'hero';
      const owned = isHero ? s.unlockedHeroes.includes(selected.id) : s.unlockedItems.includes(selected.id);
      const eqKey = selected.slot === 'hero' ? 'heroId' : selected.slot + 'Id';

      if (owned) {
        if (s.equipped[eqKey] === selected.id && (selected.slot === 'helmet' || selected.slot === 'outfit')) {
          WorldApp.state.equip(selected.slot, null);
        } else {
          WorldApp.state.equip(selected.slot, selected.id);
        }
        if (global.MythRPG && global.MythRPG.audio) global.MythRPG.audio.playEquip();
        previewEq = Object.assign({}, WorldApp.state.get().equipped);
        if (shopViewer) shopViewer.equip(previewEq, selected.slot);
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
          if (shopViewer) shopViewer.equip(previewEq, selected.slot);
          onChanged(selected.slot);
          renderGrid();
        }
      }
    });

    document.getElementById('shop-close').addEventListener('click', function () {
      disposeShopViewer();
      root.innerHTML = '';
      onClosed();
    });

    renderGrid();
  }

  /* ===================== 2. 통합 보상 상자 (가챠) 모달 ===================== */
  function openGachaModal(opts) {
    opts = opts || {};
    const onChanged = opts.onChanged || function () {};
    const onClosed = opts.onClosed || function () {};
    const root = getModalRoot();

    function renderClosedChest() {
      const remain = WorldApp.state.get().pendingBoxes;
      if (remain <= 0) {
        root.innerHTML = '';
        onClosed();
        return;
      }
      root.innerHTML =
        '<div class="w-backdrop">' +
          '<div class="w-modal" role="dialog" aria-modal="true" aria-label="보상 상자 열기">' +
            '<div class="w-modal-head">' +
              '<h2 class="w-modal-title">🎁 올림포스 보상 상자 (' + remain + '개)</h2>' +
              '<button type="button" class="w-close-btn" id="gx-close">✕</button>' +
            '</div>' +
            '<div class="w-modal-body">' +
              '<div class="result-box">' +
                '<div class="gacha-chest" id="gx-chest-btn" title="눌러서 열기">🎁</div>' +
                '<h3 class="result-headline">상자를 톡 눌러 열어 보자!</h3>' +
                '<div style="font-size:13px;color:#64748B;font-weight:700;">영웅 · 무기 · 투구 · 의상이 모두 나와요!<br/>중복 아이템은 정가 100% 캐쉬로 환급돼요 💰</div>' +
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
          global.MathBank.sound.burstConfetti(reward.rarity === 'legendary' ? 45 : 24);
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
      const rInfo = reward.rarityInfo;
      const dupHtml = reward.isDuplicate
        ? '<div class="refund-pill">♻️ 이미 보유 중! 정가 100% <b>+' + reward.refundCash.toLocaleString() + ' 캐쉬</b> 환급!</div>'
        : '<div class="refund-pill" style="background:#DCFCE7;border-color:#22C55E;color:#15803D;">✨ NEW! 새로운 ' + reward.slotLabel + ' 획득!</div>';

      const equipBtnHtml = !reward.isDuplicate
        ? '<button type="button" class="w-primary-btn is-green" id="gx-equip" style="width:100%;">바로 장착하기!</button>'
        : '';

      const nextBtnText = reward.remainingBoxes > 0
        ? ('🎁 남은 상자 열기 (' + reward.remainingBoxes + '개)')
        : '확인';

      root.innerHTML =
        '<div class="w-backdrop">' +
          '<div class="w-modal" role="dialog" aria-modal="true" aria-label="상자 결과">' +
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

      document.getElementById('gx-next').addEventListener('click', function () {
        if (reward.remainingBoxes > 0) renderClosedChest();
        else { root.innerHTML = ''; onClosed(); }
      });
    }

    renderClosedChest();
  }

  /* ===================== 3. 설정 모달 (1학년/2학년 전환 + 단계 조정 + TTS) ===================== */
  function openSettingsModal(opts) {
    opts = opts || {};
    const onGradeSwitch = opts.onGradeSwitch || function () {};
    const onSettingsChanged = opts.onSettingsChanged || function () {};
    const onClosed = opts.onClosed || function () {};
    const root = getModalRoot();

    function render() {
      const g = WorldApp.state.getGrade();
      const s = WorldApp.state.get();
      const stages = WorldApp.stages.getStages(g);

      const optionsHtml = stages.map(function (st) {
        return '<option value="' + st.index + '"' + (st.index === s.stageIndex ? ' selected' : '') + '>' + st.fullLabel + '</option>';
      }).join('');

      root.innerHTML =
        '<div class="w-backdrop">' +
          '<div class="w-modal" role="dialog" aria-modal="true" aria-label="설정">' +
            '<div class="w-modal-head">' +
              '<h2 class="w-modal-title">⚙️ 게임 설정</h2>' +
              '<button type="button" class="w-close-btn" id="set-close">✕</button>' +
            '</div>' +
            '<div class="w-modal-body">' +
              '<div class="setting-section">' +
                '<div class="setting-label">🎒 학년 모드 전환 (프로필 자동 분리 저장)</div>' +
                '<div class="grade-switch-row">' +
                  '<button type="button" class="grade-choice-btn' + (g === 1 ? ' active' : '') + '" data-grade="1">1학년 모드<br/><small style="font-size:12px;opacity:.85;">33단계 연산</small></button>' +
                  '<button type="button" class="grade-choice-btn' + (g === 2 ? ' active' : '') + '" data-grade="2">2학년 모드<br/><small style="font-size:12px;opacity:.85;">54단계 (덧뺄→구구단)</small></button>' +
                '</div>' +
              '</div>' +
              '<div class="setting-section">' +
                '<div class="setting-label">⛰️ 현재 산 던전 연산 단계 (직접 조정 가능)</div>' +
                '<select class="stage-select" id="set-stage-sel">' + optionsHtml + '</select>' +
              '</div>' +
              '<div class="setting-section">' +
                '<div class="setting-toggle-row">' +
                  '<span>🔊 문제 자동 읽어주기 (TTS)</span>' +
                  '<input type="checkbox" id="set-autoread" style="width:22px;height:22px;"' + (s.settings.autoRead ? ' checked' : '') + ' />' +
                '</div>' +
                '<div class="setting-toggle-row">' +
                  '<span>🎵 효과음 켜기</span>' +
                  '<input type="checkbox" id="set-sound" style="width:22px;height:22px;"' + (!s.settings.muted ? ' checked' : '') + ' />' +
                '</div>' +
              '</div>' +
              '<button type="button" class="w-primary-btn is-blue" id="set-done" style="width:100%;">확인</button>' +
            '</div>' +
          '</div>' +
        '</div>';

      root.querySelectorAll('[data-grade]').forEach(function (b) {
        b.addEventListener('click', function () {
          const nextG = Number(b.getAttribute('data-grade'));
          if (nextG !== WorldApp.state.getGrade()) {
            WorldApp.state.setGrade(nextG);
            onGradeSwitch(nextG);
            render();
          }
        });
      });

      document.getElementById('set-stage-sel').addEventListener('change', function (e) {
        WorldApp.state.setStageIndex(Number(e.target.value));
        onSettingsChanged();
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

      const closeFn = function () { root.innerHTML = ''; onClosed(); };
      document.getElementById('set-close').addEventListener('click', closeFn);
      document.getElementById('set-done').addEventListener('click', closeFn);
    }

    render();
  }

  WorldApp.shop = {
    openShopModal: openShopModal,
    openGachaModal: openGachaModal,
    openSettingsModal: openSettingsModal
  };
})(window);
