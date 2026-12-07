/* =========================================================
   js/shop-gacha.js · A안 통합 보상 상자 (캐쉬 65% · 아이템 35%, 5회 천장)
   - 기존 js/shop.js에서 분리됨 (WorldApp.shop.openGachaModal 인터페이스 100% 유지)
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const shop = (WorldApp.shop = WorldApp.shop || {});

  function getModalRoot() {
    if (typeof shop._getModalRoot === 'function') return shop._getModalRoot();
    return document.getElementById('world-modal-root');
  }

  function renderThumbSVG(kind, id) {
    if (typeof shop._renderThumbSVG === 'function') return shop._renderThumbSVG(kind, id);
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

  /* ===================== A안 통합 보상 상자 ===================== */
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

  shop.openGachaModal = openGachaModal;
})(window);
