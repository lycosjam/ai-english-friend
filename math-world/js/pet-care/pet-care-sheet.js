/* =========================================================
   js/pet-care/pet-care-sheet.js · 파트너 포켓몬 돌봄 슬라이드 업 시트
   - 보유 포켓몬 교체 · 따라오기 전환 · 돌봄 일지 · 특별 알 현황
   - pet-care-ui.js 직전 로드 (Classic Script IIFE)
   - WorldApp.petCareSheet = { openSheet, closeSheet, renderSheetContents, isSheetOpen }
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});

  let sheetEl = null;
  let activeCtx = null;

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getPokemonName(partnerId) {
    const dex = WorldApp.pokemonDex;
    const info = dex && typeof dex.getPokemonById === 'function' ? dex.getPokemonById(partnerId) : null;
    return (info && (info.ko || info.name)) || '파트너';
  }

  function getArtworkUrls(partnerId) {
    const dex = WorldApp.pokemonDex;
    const primary = dex && typeof dex.pokeHomeArtUrl === 'function' ? dex.pokeHomeArtUrl(partnerId) : '';
    const fallback = dex && typeof dex.pokeArtUrl === 'function' ? dex.pokeArtUrl(partnerId) : '';
    const svgFallback = (dex && dex.POKEBALL_SVG) || '';
    return { primary: primary || fallback || svgFallback, fallback: fallback || svgFallback, svgFallback: svgFallback };
  }

  function getPokemonDialogue(partnerId, key) {
    if (WorldApp.petDialogues && typeof WorldApp.petDialogues.getPokemonDialogue === 'function') {
      return WorldApp.petDialogues.getPokemonDialogue(partnerId, key);
    }
    return '';
  }

  function closeSheet() {
    if (sheetEl && sheetEl.parentNode) {
      sheetEl.parentNode.removeChild(sheetEl);
    }
    sheetEl = null;
    activeCtx = null;
  }

  function renderSheetContents(ctx) {
    if (!sheetEl) return;
    const curCtx = ctx || activeCtx || {};
    const opts = curCtx.opts || {};
    const syncUI = typeof curCtx.syncUI === 'function' ? curCtx.syncUI : function () {};
    const showBubble = typeof curCtx.showBubble === 'function' ? curCtx.showBubble : function () {};

    const st = WorldApp.state.getPetCareState();
    const bal = WorldApp.state.getPetCareBalance();
    const partnerId = st.partnerId || 25;
    const pokeName = getPokemonName(partnerId);
    const followMode = st.care.followMode !== false;
    const daysTogether = Math.max(1, Math.floor(Number(st.pet.daysTogether) || 1));
    const totalFed = Math.max(0, Math.floor(Number(st.pet.totalFed) || 0));
    const totalBathed = Math.max(0, Math.floor(Number(st.pet.totalBathed) || 0));
    const bondLevel = Math.max(1, Math.floor(Number(st.pet.bondLevel) || 1));
    const dailyFeedAff = Math.max(0, Math.floor(Number(st.care.dailyFeedAffection) || 0));
    const dailyFeedCap = bal.DAILY_FEED_AFFECTION_CAP || 45;
    const hatchedCount = Number(st.hatchedEggCount) || 0;
    const totalEggCount = Number(st.totalEggPoolCount) || 10;
    const ids3d = WorldApp.petDialogues && WorldApp.petDialogues.POKEMON_3D_IDS;

    const dex = WorldApp.pokemonDex;
    const pokeInfo = dex && typeof dex.getPokemonById === 'function' ? dex.getPokemonById(partnerId) : null;
    const stage = Math.max(0, Math.floor(Number(pokeInfo && pokeInfo.stage) || 0));
    const hasEvoTo = !!(pokeInfo && pokeInfo.evoTo);
    const isStandalone = stage === 0 && !hasEvoTo;

    const stamps = [
      { ico: '🥚', label: '첫 만남', sub: '보유', done: true },
      { ico: '✨', label: '첫 진화', sub: isStandalone ? (Math.min(totalFed, 10) + '/10') : (stage >= 1 ? '달성' : '1단 진화'), done: isStandalone ? (totalFed >= 10) : (stage >= 1) },
      { ico: '👑', label: '최종 진화', sub: isStandalone ? ('Lv.' + bondLevel + '/2') : (!hasEvoTo && stage >= 1 ? '달성' : '최종'), done: isStandalone ? (bondLevel >= 2) : (!hasEvoTo && stage >= 1) },
      { ico: '🍎', label: '먹보 친구', sub: Math.min(totalFed, 30) + '/30', done: totalFed >= 30 },
      { ico: '🫧', label: '깔끔 대장', sub: Math.min(totalBathed, 5) + '/5', done: totalBathed >= 5 }
    ];
    const doneStampCount = stamps.filter(function (s) { return s.done; }).length;
    const isMasterPartner = doneStampCount === stamps.length;

    const stampBoardHtml =
      '<div class="pcl-stamp-section">' +
        '<div class="pcl-stamp-head">' +
          '<span>📔 ' + esc(pokeName) + ' 성장 수첩 (' + doneStampCount + '/5)</span>' +
          (isMasterPartner ? '<span class="pcl-master-badge">⭐ 마스터 파트너</span>' : '') +
        '</div>' +
        '<div class="pcl-stamp-grid">' +
          stamps.map(function (s) {
            return '<div class="pcl-stamp-slot' + (s.done ? ' is-done' : '') + '">' +
              '<span class="pcl-stamp-ico">' + s.ico + '</span>' +
              '<span class="pcl-stamp-lbl">' + s.label + '</span>' +
              '<span class="pcl-stamp-sub">' + esc(s.sub) + '</span>' +
            '</div>';
          }).join('') +
        '</div>' +
      '</div>';

    const ownedHubPetIds = Array.isArray(st.ownedHubPetIds) && st.ownedHubPetIds.length
      ? st.ownedHubPetIds
      : [partnerId];

    const ownedListHtml = '<div class="pet-roam-list">' + ownedHubPetIds.map(function (id) {
      const isSel = id === partnerId;
      const is3D = !!(ids3d && ids3d.has(id));
      const rArts = getArtworkUrls(id);
      const rName = getPokemonName(id);
      return '<button type="button" class="pet-roam-chip' + (isSel ? ' is-active' : '') + '" data-owned-id="' + id + '">' +
        (isSel ? '<span class="pet-roam-star" aria-label="선택됨">⭐</span>' : '') +
        (is3D ? '<span class="pet-roam-3d">3D</span>' : '') +
        '<img class="pet-roam-img" src="' + esc(rArts.primary) + '" data-fb="' + esc(rArts.fallback) + '" data-svg="' + esc(rArts.svgFallback) + '" alt="' + esc(rName) + '" />' +
        '<span class="pet-roam-name">' + esc(rName) + '</span>' +
      '</button>';
    }).join('') + '</div>';

    let eggHtml = '';
    if (st.egg && st.egg.active) {
      eggHtml =
        '<div class="pc-egg-bar">' +
          '<div class="pc-egg-title">🥚 특별 3D 알 (' + hatchedCount + '/' + totalEggCount + ') · 🔥 온기 ' + st.egg.warmth + '/' + st.eggGoal + ' · 📅 ' + st.egg.daysTended + '/' + st.eggMinDays + '일</div>' +
        '</div>';
    } else if (st.allCuratedEggsHatched) {
      eggHtml =
        '<div class="pc-egg-bar">' +
          '<div class="pc-egg-title">🏆 특별 3D 알 ' + totalEggCount + '/' + totalEggCount + ' 모두 완료!</div>' +
        '</div>';
    } else if (st.pendingFinalChain) {
      const chain = st.pendingFinalChain;
      const eggGoalTitle = chain.isStandalone
        ? '🥚 메타몽 단짝 Lv.2 달성 시 새 알! (' + hatchedCount + '/' + totalEggCount + ')'
        : '🥚 ' + esc(getPokemonName(chain.finalId)) + ' 진화 시 새 알! (' + hatchedCount + '/' + totalEggCount + ')';
      eggHtml =
        '<div class="pc-egg-bar">' +
          '<div class="pc-egg-title">' + eggGoalTitle + '</div>' +
        '</div>';
    }

    const body = sheetEl.querySelector('.pcl-sheet-body');
    if (!body) return;
    body.innerHTML =
      '<div class="pet-roam-section">' +
        '<div class="pet-roam-head">🐾 보유 포켓몬 교체 <strong>(' + ownedHubPetIds.length + ')</strong></div>' +
        ownedListHtml +
      '</div>' +
      stampBoardHtml +
      '<div class="pcl-sheet-row">' +
        '<button type="button" class="pcl-follow-toggle' + (followMode ? ' is-on' : '') + '" id="pcl-sheet-follow">' +
          '<span>' + (followMode ? '🐾 따라오기 ON (함께 산책 중)' : '🌿 따라오기 OFF (섬에서 자유 산책)') + '</span>' +
        '</button>' +
      '</div>' +
      '<div class="pcl-diary-strip">' +
        '<span>📅 ' + esc(pokeName) + '와 ' + daysTogether + '일째</span>' +
        '<span>🍎 먹이 ' + totalFed + '회</span>' +
        '<span>🫧 목욕 ' + totalBathed + '회</span>' +
        '<span>💖 오늘 먹이 친밀도 ' + dailyFeedAff + '/' + dailyFeedCap + '</span>' +
      '</div>' +
      eggHtml;

    body.querySelectorAll('.pet-roam-img').forEach(function (rImg) {
      rImg.onerror = function () {
        const fb = rImg.getAttribute('data-fb');
        const svg = rImg.getAttribute('data-svg');
        if (rImg.dataset.step !== '1' && fb && rImg.src !== fb) {
          rImg.dataset.step = '1';
          rImg.src = fb;
        } else if (svg && rImg.src !== svg) {
          rImg.onerror = null;
          rImg.src = svg;
        }
      };
    });

    body.querySelectorAll('.pet-roam-chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        const pid = Math.floor(Number(chip.getAttribute('data-owned-id')));
        if (!Number.isFinite(pid) || pid < 1 || pid === partnerId) return;
        if (typeof opts.onSwitchPartner === 'function') {
          opts.onSwitchPartner(pid);
        } else if (WorldApp.state && typeof WorldApp.state.setPokemonPartner === 'function') {
          WorldApp.state.setPokemonPartner(pid);
        }
        syncUI();
        const newSt = WorldApp.state.getPetCareState();
        const newHunger = Math.round(Number(newSt.pet.hunger) || 0);
        showBubble(
          getPokemonDialogue(pid, newHunger <= 35 ? 'hungry' : 'greet'),
          '🐾 ' + getPokemonName(pid) + '이(가) 반갑게 인사해요!',
          'good',
          3000
        );
        closeSheet();
      });
    });

    const followBtn = body.querySelector('#pcl-sheet-follow');
    if (followBtn) {
      followBtn.addEventListener('click', function () {
        const nextMode = WorldApp.state.togglePetFollowMode();
        syncUI();
        showBubble(
          nextMode ? '어디든 졸졸 따라갈게!' : '잠깐 섬을 자유롭게 둘러볼게!',
          nextMode ? '🐾 따라오기 ON' : '🌿 자유 산책 OFF',
          'info',
          2600
        );
        if (typeof opts.onToggleFollow === 'function') opts.onToggleFollow(nextMode);
      });
    }
  }

  function openSheet(ctx) {
    ctx = ctx || {};
    if (typeof ctx.isClosed === 'function' && ctx.isClosed()) return;
    if (sheetEl) {
      closeSheet();
      return;
    }
    if (!ctx.layer) return;
    activeCtx = ctx;
    sheetEl = document.createElement('div');
    sheetEl.className = 'pcl-sheet-backdrop';
    sheetEl.innerHTML =
      '<div class="pcl-sheet" role="dialog" aria-modal="true" aria-label="보유 포켓몬 및 돌봄 정보">' +
        '<div class="pcl-sheet-head">' +
          '<div class="pcl-sheet-title">🐾 친구 교체 · 알 현황</div>' +
          '<button type="button" class="w-close-btn pcl-sheet-close" aria-label="닫기">✕</button>' +
        '</div>' +
        '<div class="pcl-sheet-body"></div>' +
      '</div>';

    sheetEl.addEventListener('click', function (e) {
      if (e.target === sheetEl) closeSheet();
    });
    const sClose = sheetEl.querySelector('.pcl-sheet-close');
    if (sClose) sClose.addEventListener('click', closeSheet);

    ctx.layer.appendChild(sheetEl);
    renderSheetContents(ctx);
  }

  WorldApp.petCareSheet = {
    openSheet: openSheet,
    closeSheet: closeSheet,
    renderSheetContents: renderSheetContents,
    isSheetOpen: function () { return !!sheetEl; }
  };
})(window);
