/* =========================================================
 * js/christmas-event.js · 산타 확정 선물상자 개봉 모달 (아이템 3개 확정)
 * - 1단계: 산타 인사말 + 열기 확인 (클릭 시 원자적 3종 지급 & 저장)
 * - 2단계: 1/3 → 2/3 → 3/3 연속 공개 + 미보유 즉시 장착 버튼
 * - 3단계: 3개 요약 화면 + 확인
 * - #world-modal-root 렌더링 · .w-close-btn으로 back-nav.js 뒤로가기 호환
 * ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});

  function getModalRoot() {
    if (WorldApp.shop && typeof WorldApp.shop._getModalRoot === 'function') {
      return WorldApp.shop._getModalRoot();
    }
    return document.getElementById('world-modal-root');
  }

  function renderThumbSVG(kind, id) {
    if (WorldApp.shop && typeof WorldApp.shop._renderThumbSVG === 'function') {
      return WorldApp.shop._renderThumbSVG(kind, id);
    }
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

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function isMuted() {
    try {
      const s = WorldApp.state && WorldApp.state.get ? WorldApp.state.get() : null;
      return !!(s && s.settings && s.settings.muted);
    } catch (_) {
      return false;
    }
  }

  function playVictoryFx(confettiCount) {
    if (global.MathBank && global.MathBank.sound) {
      if (!isMuted() && typeof global.MathBank.sound.playVictory === 'function') {
        try { global.MathBank.sound.playVictory(); } catch (_) {}
      }
      if (typeof global.MathBank.sound.burstConfetti === 'function') {
        try { global.MathBank.sound.burstConfetti(confettiCount || 32); } catch (_) {}
      }
    }
  }

  function playRarityRevealFx(rarity) {
    if (!isMuted() && global.MythRPG && global.MythRPG.audio && typeof global.MythRPG.audio.playBoxOpen === 'function') {
      try { global.MythRPG.audio.playBoxOpen(rarity || 'common'); } catch (_) {}
    } else if (!isMuted() && global.MathBank && global.MathBank.sound && typeof global.MathBank.sound.playPop === 'function') {
      try { global.MathBank.sound.playPop(); } catch (_) {}
    }
    if (global.MathBank && global.MathBank.sound && typeof global.MathBank.sound.burstConfetti === 'function') {
      const cnt = rarity === 'legendary' ? 48 : (rarity === 'epic' ? 34 : 18);
      try { global.MathBank.sound.burstConfetti(cnt); } catch (_) {}
    }
  }

  function playEquipSfx() {
    if (!isMuted() && global.MythRPG && global.MythRPG.audio && typeof global.MythRPG.audio.playEquip === 'function') {
      try { global.MythRPG.audio.playEquip(); } catch (_) {}
    }
  }

  function isCurrentlyEquipped(reward) {
    if (!reward || !WorldApp.state || !WorldApp.state.get) return false;
    const s = WorldApp.state.get();
    if (!s || !s.equipped) return false;
    if (reward.slot === 'hero') return s.equipped.heroId === reward.id;
    if (reward.slot === 'weapon') return !s.unequipped.weapon && s.equipped.weaponId === reward.id;
    if (reward.slot === 'helmet') return !s.unequipped.helmet && s.equipped.helmetId === reward.id;
    if (reward.slot === 'outfit') return !s.unequipped.outfit && s.equipped.outfitId === reward.id;
    return false;
  }

  function openGiftBoxModal(opts) {
    opts = opts || {};
    const onClaimed = opts.onClaimed || function () {};
    const onChanged = opts.onChanged || function () {};
    const onClosed = opts.onClosed || function () {};
    const root = getModalRoot();
    if (!root) {
      onClosed(null);
      return;
    }

    let claimResult = null;
    let claiming = false;
    const equippedMap = {};

    function closeModal() {
      root.innerHTML = '';
      onClosed(claimResult);
    }

    function renderConfirmOpen() {
      const childName = (WorldApp.state && WorldApp.state.getProfileName) ? WorldApp.state.getProfileName() : '멋진 영웅';
      const st = (WorldApp.state && WorldApp.state.getChristmasGiftStatus) ? WorldApp.state.getChristmasGiftStatus() : null;
      const greetLine = (st && st.isFinalDay)
        ? ('호호호! 메리 크리스마스, ' + escHtml(childName) + '!<br/>크리스마스 마지막 날 특별한 선물상자를 준비했단다!')
        : ('호호호! 메리 크리스마스, ' + escHtml(childName) + '!<br/>올림포스 섬에 찾아온 산타의 특별한 선물상자를 열어 보렴!');

      root.innerHTML =
        '<div class="w-backdrop">' +
          '<div class="w-modal xmas-modal" role="dialog" aria-modal="true" aria-label="산타의 크리스마스 선물상자">' +
            '<div class="w-modal-head xmas-modal-head">' +
              '<h2 class="w-modal-title">🎅 산타의 크리스마스 선물상자</h2>' +
              '<button type="button" class="w-close-btn" id="xmas-close" aria-label="닫기">✕</button>' +
            '</div>' +
            '<div class="w-modal-body">' +
              '<div class="result-box">' +
                '<div class="xmas-greeting-card">' + greetLine + '</div>' +
                '<div class="xmas-guarantee-pill">✨ 아이템 3개 확정 (영웅/전설 최소 1개!)</div>' +
                '<button type="button" class="xmas-chest-btn" id="xmas-chest-btn" title="눌러서 열기" aria-label="선물상자 열기">' +
                  '<span class="gacha-chest">🎁</span>' +
                '</button>' +
                '<h3 class="result-headline">선물상자를 톡 눌러 열어 보자!</h3>' +
                '<button type="button" class="w-primary-btn xmas-open-btn" id="xmas-open-btn" style="width:100%;">🎄 선물상자 열기!</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      const triggerOpen = function () {
        if (claiming) return;
        claiming = true;
        const res = (WorldApp.state && typeof WorldApp.state.claimChristmasGiftPack === 'function')
          ? WorldApp.state.claimChristmasGiftPack()
          : null;

        if (!res || !res.ok || !Array.isArray(res.rewards) || !res.rewards.length) {
          claiming = false;
          closeModal();
          return;
        }

        claimResult = res;
        onClaimed(res);
        onChanged(null);
        playVictoryFx(36);
        renderRevealStep(0);
      };

      const closeBtn = document.getElementById('xmas-close');
      const chestBtn = document.getElementById('xmas-chest-btn');
      const openBtn = document.getElementById('xmas-open-btn');
      if (closeBtn) closeBtn.addEventListener('click', closeModal);
      if (chestBtn) chestBtn.addEventListener('click', triggerOpen);
      if (openBtn) openBtn.addEventListener('click', triggerOpen);
    }

    function renderRevealStep(idx) {
      const rewards = (claimResult && claimResult.rewards) || [];
      const total = rewards.length;
      if (idx < 0 || idx >= total) {
        renderSummary();
        return;
      }

      const reward = rewards[idx];
      const rInfo = reward.rarityInfo || { label: '일반', color: '#22C55E' };
      const rKey = reward.kind + ':' + reward.id;
      const alreadyEq = !!equippedMap[rKey] || isCurrentlyEquipped(reward);

      if (idx > 0 || reward.rarity === 'legendary' || reward.rarity === 'epic') {
        playRarityRevealFx(reward.rarity);
      }

      let stepDotsHtml = '<div class="xmas-step-row">';
      for (let i = 0; i < total; i++) {
        const cls = i === idx ? ' is-current' : (i < idx ? ' is-done' : '');
        stepDotsHtml += '<span class="xmas-step-dot' + cls + '">' + (i + 1) + '/' + total + '</span>';
      }
      stepDotsHtml += '</div>';

      const guaranteedHtml = reward.guaranteedHighTier
        ? '<span class="xmas-guaranteed-tag">⭐ 산타 확정 영웅/전설 보너스!</span>'
        : '';

      const dupHtml = reward.isDuplicate
        ? '<div class="refund-pill">♻️ 이미 보유 중! 정가 100% <b>+' + reward.refundCash.toLocaleString() + ' 캐쉬</b> 환급!</div>'
        : '<div class="refund-pill" style="background:#DCFCE7;border-color:#22C55E;color:#15803D;">✨ NEW! 새로운 ' + escHtml(reward.slotLabel) + ' 획득!</div>';

      const equipBtnHtml = !reward.isDuplicate
        ? '<button type="button" class="w-primary-btn is-green xmas-action-btn" id="xmas-equip" style="width:100%;"' + (alreadyEq ? ' disabled' : '') + '>' + (alreadyEq ? '✅ 장착 완료!' : '✨ 바로 장착하기!') + '</button>'
        : '';

      const nextBtnText = (idx + 1 < total)
        ? ('🎁 다음 선물 보기 (' + (idx + 2) + '/' + total + ')')
        : '🎄 받은 선물 3개 한눈에 보기';

      root.innerHTML =
        '<div class="w-backdrop">' +
          '<div class="w-modal xmas-modal" role="dialog" aria-modal="true" aria-label="산타 선물 공개 ' + (idx + 1) + '/' + total + '">' +
            '<div class="w-modal-head" style="background:' + rInfo.color + ';border-bottom:3px solid #FACC15;">' +
              '<h2 class="w-modal-title">🎁 산타 선물 (' + (idx + 1) + '/' + total + ') · ' + escHtml(rInfo.label) + '</h2>' +
              '<button type="button" class="w-close-btn" id="xmas-close" aria-label="닫기">✕</button>' +
            '</div>' +
            '<div class="w-modal-body">' +
              '<div class="result-box">' +
                stepDotsHtml +
                '<div class="gacha-reveal-card xmas-reveal-card" style="border-color:' + rInfo.color + ';">' +
                  '<span class="shop-rarity-tag" style="background:' + rInfo.color + ';font-size:13px;padding:4px 12px;">' + escHtml(rInfo.label) + ' · ' + escHtml(reward.slotLabel) + '</span>' +
                  guaranteedHtml +
                  '<div class="gacha-art-big">' + renderThumbSVG(reward.kind, reward.id) + '</div>' +
                  '<h3 class="result-headline">' + escHtml(reward.name) + '</h3>' +
                  dupHtml +
                '</div>' +
                equipBtnHtml +
                '<button type="button" class="w-primary-btn is-blue xmas-action-btn" id="xmas-next" style="width:100%;">' + nextBtnText + '</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      const closeBtn = document.getElementById('xmas-close');
      if (closeBtn) closeBtn.addEventListener('click', closeModal);

      const eqBtn = document.getElementById('xmas-equip');
      if (eqBtn) {
        eqBtn.addEventListener('click', function () {
          if (WorldApp.state && typeof WorldApp.state.equip === 'function') {
            WorldApp.state.equip(reward.slot, reward.id);
          }
          equippedMap[rKey] = true;
          playEquipSfx();
          onChanged(reward.slot);
          eqBtn.disabled = true;
          eqBtn.textContent = '✅ 장착 완료!';
        });
      }

      const nextBtn = document.getElementById('xmas-next');
      if (nextBtn) {
        nextBtn.addEventListener('click', function () {
          if (idx + 1 < total) renderRevealStep(idx + 1);
          else renderSummary();
        });
      }
    }

    function renderSummary() {
      const rewards = (claimResult && claimResult.rewards) || [];
      const totalRefund = Number((claimResult && claimResult.totalRefundCash) || 0);

      const cardsHtml = rewards.map(function (reward, i) {
        const rInfo = reward.rarityInfo || { label: '일반', color: '#22C55E' };
        const rKey = reward.kind + ':' + reward.id;
        const alreadyEq = !!equippedMap[rKey] || isCurrentlyEquipped(reward);
        const tagHtml = reward.isDuplicate
          ? '<span class="xmas-summary-tag is-dup">+' + reward.refundCash.toLocaleString() + 'C</span>'
          : '<span class="xmas-summary-tag is-new">NEW</span>';
        const eqHtml = !reward.isDuplicate
          ? '<button type="button" class="xmas-mini-equip-btn" data-xmas-eq-idx="' + i + '"' + (alreadyEq ? ' disabled' : '') + '>' + (alreadyEq ? '장착됨' : '장착') + '</button>'
          : '';

        return (
          '<div class="xmas-summary-card" style="border-color:' + rInfo.color + ';">' +
            '<span class="shop-rarity-tag" style="background:' + rInfo.color + ';font-size:10.5px;padding:2px 7px;">' + escHtml(rInfo.label) + '</span>' +
            '<div class="xmas-summary-thumb">' + renderThumbSVG(reward.kind, reward.id) + '</div>' +
            '<div class="xmas-summary-name">' + escHtml(reward.name) + '</div>' +
            tagHtml +
            eqHtml +
          '</div>'
        );
      }).join('');

      const refundSummaryHtml = totalRefund > 0
        ? '<div class="refund-pill">💰 중복 환급 총 <b>+' + totalRefund.toLocaleString() + ' 캐쉬</b> 지급 완료!</div>'
        : '<div class="refund-pill" style="background:#DCFCE7;border-color:#22C55E;color:#15803D;">🎄 새 선물 3종 모두 보관함에 저장 완료!</div>';

      root.innerHTML =
        '<div class="w-backdrop">' +
          '<div class="w-modal xmas-modal" role="dialog" aria-modal="true" aria-label="산타 선물 요약">' +
            '<div class="w-modal-head xmas-modal-head is-summary">' +
              '<h2 class="w-modal-title">🎄 메리 크리스마스! 선물 3개 완료</h2>' +
              '<button type="button" class="w-close-btn" id="xmas-close" aria-label="닫기">✕</button>' +
            '</div>' +
            '<div class="w-modal-body">' +
              '<div class="result-box">' +
                '<div class="xmas-summary-grid">' + cardsHtml + '</div>' +
                refundSummaryHtml +
                '<button type="button" class="w-primary-btn is-blue xmas-action-btn" id="xmas-done" style="width:100%;">🎅 고마워요 산타! 확인</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      playVictoryFx(28);

      const closeBtn = document.getElementById('xmas-close');
      const doneBtn = document.getElementById('xmas-done');
      if (closeBtn) closeBtn.addEventListener('click', closeModal);
      if (doneBtn) doneBtn.addEventListener('click', closeModal);

      root.querySelectorAll('[data-xmas-eq-idx]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const i = Number(btn.getAttribute('data-xmas-eq-idx'));
          const reward = rewards[i];
          if (!reward || reward.isDuplicate) return;
          if (WorldApp.state && typeof WorldApp.state.equip === 'function') {
            WorldApp.state.equip(reward.slot, reward.id);
          }
          equippedMap[reward.kind + ':' + reward.id] = true;
          playEquipSfx();
          onChanged(reward.slot);
          renderSummary();
        });
      });
    }

    renderConfirmOpen();
  }

  WorldApp.christmas = {
    openGiftBoxModal: openGiftBoxModal
  };
})(window);
