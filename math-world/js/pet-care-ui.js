/* =========================================================
   js/pet-care-ui.js · 허브 섬 파트너 포켓몬 돌봄 모달 UI (Phase 2)
   - 포만감 · 친밀도 · 성장 배지 · 육성 일기 · 열매 먹이기 · 쓰다듬기 · 산책 모드 전환
   - #world-modal-root > .w-backdrop > .w-modal.pet-care-modal + .w-close-btn (back-nav.js 호환)
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});

  const GROWTH_BADGES = [
    { tier: 0, label: '🌱 아기', cls: 'tier-0' },
    { tier: 1, label: '🌿 쑥쑥', cls: 'tier-1' },
    { tier: 2, label: '🌟 듬직', cls: 'tier-2' }
  ];

  const POKEMON_3D_IDS = new Set([25, 26, 656, 657, 658, 4, 5, 6, 447, 448, 813, 814, 815, 132]);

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

  function playCry(partnerId) {
    const dex = WorldApp.pokemonDex;
    if (dex && typeof dex.playPokeCrySafe === 'function') {
      try { dex.playPokeCrySafe(partnerId); } catch (_) {}
    }
  }

  function openCareModal(opts) {
    opts = opts || {};
    const root = document.getElementById('world-modal-root');
    if (!root || !WorldApp.state || typeof WorldApp.state.getPetCareState !== 'function') return;

    const existing = root.querySelector('.pet-care-backdrop');
    if (existing) existing.remove();

    const backdrop = document.createElement('div');
    backdrop.className = 'w-backdrop pet-care-backdrop';

    let closed = false;
    function closeModal() {
      if (closed) return;
      closed = true;
      backdrop.remove();
      if (typeof opts.onClosed === 'function') opts.onClosed();
    }

    let feedbackMsg = '';
    let feedbackTone = 'info';

    function setFeedback(msg, tone) {
      feedbackMsg = msg || '';
      feedbackTone = tone || 'info';
      const el = backdrop.querySelector('.pc-feedback');
      if (!el) return;
      if (!feedbackMsg) {
        el.textContent = '';
        el.className = 'pc-feedback is-empty';
        return;
      }
      el.textContent = feedbackMsg;
      el.className = 'pc-feedback is-' + feedbackTone;
    }

    function triggerHeartPop() {
      const wrap = backdrop.querySelector('.pc-art-wrap');
      if (!wrap) return;
      const pop = document.createElement('span');
      pop.className = 'pc-heart-pop';
      pop.textContent = '💕';
      wrap.appendChild(pop);
      setTimeout(function () { if (pop.parentNode) pop.remove(); }, 750);
    }

    function render() {
      const st = WorldApp.state.getPetCareState();
      const bal = WorldApp.state.getPetCareBalance();
      const partnerId = st.partnerId || 25;
      const pokeName = getPokemonName(partnerId);
      const arts = getArtworkUrls(partnerId);
      const badge = GROWTH_BADGES[st.growthTier] || GROWTH_BADGES[0];

      const hungerVal = Math.round(Number(st.pet.hunger) || 0);
      const hungerMax = bal.HUNGER_MAX || 100;
      const hungerPct = Math.max(0, Math.min(100, Math.round((hungerVal / hungerMax) * 100)));
      const hungerLow = hungerVal <= 35;

      const affVal = Math.max(0, Math.floor(Number(st.pet.affection) || 0));
      const affGoal = Math.max(1, Math.floor(Number(st.affectionGoal) || 250));
      const affPct = Math.max(0, Math.min(100, Math.round((affVal / affGoal) * 100)));

      const daysTogether = Math.max(1, Math.floor(Number(st.pet.daysTogether) || 1));
      const minDays = Math.max(0, Math.floor(Number(st.minDaysRequired) || 0));
      const totalFed = Math.max(0, Math.floor(Number(st.pet.totalFed) || 0));

      const berries = Math.max(0, Math.floor(Number(st.care.berries) || 0));
      const goldenBerries = Math.max(0, Math.floor(Number(st.care.goldenBerries) || 0));
      const dailyPetCount = Math.max(0, Math.floor(Number(st.care.dailyPetCount) || 0));
      const dailyPetLimit = bal.DAILY_PET_LIMIT || 3;
      const followMode = st.care.followMode !== false;

      const hatchedCount = Number(st.hatchedEggCount) || 0;
      const totalEggCount = Number(st.totalEggPoolCount) || 5;

      let eggHtml = '';
      if (st.egg && st.egg.active) {
        eggHtml =
          '<div class="pc-egg-bar">' +
            '<div class="pc-egg-title">🥚 특별 알 (' + hatchedCount + '/' + totalEggCount + ') · 🔥 ' + st.egg.warmth + '/' + st.eggGoal + ' · 📅 ' + st.egg.daysTended + '/' + st.eggMinDays + '일</div>' +
          '</div>';
      } else if (st.allCuratedEggsHatched) {
        eggHtml =
          '<div class="pc-egg-bar">' +
            '<div class="pc-egg-title">🏆 특별 3D 알 ' + totalEggCount + '/' + totalEggCount + ' 완료!</div>' +
          '</div>';
      } else if (st.pendingFinalChain) {
        const chain = st.pendingFinalChain;
        const eggGoalTitle = chain.isStandalone
          ? '🥚 메타몽 단짝 Lv.2 시 새 알! (' + hatchedCount + '/' + totalEggCount + ')'
          : '🥚 ' + esc(getPokemonName(chain.finalId)) + ' 진화 시 새 알! (' + hatchedCount + '/' + totalEggCount + ')';
        eggHtml =
          '<div class="pc-egg-bar">' +
            '<div class="pc-egg-title">' + eggGoalTitle + '</div>' +
          '</div>';
      }

      const evoToId = st.evoToId ? Number(st.evoToId) : null;
      const evolveHtml = st.canEvolve
        ? (evoToId
          ? '<button type="button" class="pet-evo-btn" id="pc-evolve-btn">✨ 지금 진화하기! (→ ' + esc(getPokemonName(evoToId)) + ')</button>'
          : '<button type="button" class="pet-evo-btn is-bond" id="pc-evolve-btn">👑 단짝 레벨업! (🎁 보상 상자 +1개)</button>')
        : (evoToId
          ? '<div class="pc-cond-note">✨ 진화까지 📅 ' + daysTogether + '/' + minDays + '일</div>'
          : '<div class="pc-cond-note">🎁 보상 상자까지 ' + affVal + '/' + affGoal + '</div>');

      const ownedHubPetIds = Array.isArray(st.ownedHubPetIds) && st.ownedHubPetIds.length
        ? st.ownedHubPetIds
        : [partnerId];

      const ownedListHtml = '<div class="pet-roam-list">' + ownedHubPetIds.map(function (id) {
        const isSel = id === partnerId;
        const is3D = POKEMON_3D_IDS.has(id);
        const rArts = getArtworkUrls(id);
        const rName = getPokemonName(id);
        return '<button type="button" class="pet-roam-chip' + (isSel ? ' is-active' : '') + '" data-owned-id="' + id + '">' +
          (isSel ? '<span class="pet-roam-star" aria-label="선택됨">⭐</span>' : '') +
          (is3D ? '<span class="pet-roam-3d">3D</span>' : '') +
          '<img class="pet-roam-img" src="' + esc(rArts.primary) + '" data-fb="' + esc(rArts.fallback) + '" data-svg="' + esc(rArts.svgFallback) + '" alt="' + esc(rName) + '" />' +
          '<span class="pet-roam-name">' + esc(rName) + '</span>' +
        '</button>';
      }).join('') + '</div>';

      const roamSectionHtml =
        '<div class="pet-roam-section">' +
          '<div class="pet-roam-head">🐾 보유 포켓몬 <strong>(' + ownedHubPetIds.length + ')</strong></div>' +
          ownedListHtml +
        '</div>';

      backdrop.innerHTML =
        '<div class="w-modal pet-care-modal" role="dialog" aria-modal="true" aria-label="파트너 돌봄방">' +
          '<div class="w-modal-head pc-head">' +
            '<div class="w-modal-title">🐾 ' + esc(pokeName) + ' 돌봄방</div>' +
            '<button type="button" class="w-close-btn" aria-label="닫기">✕</button>' +
          '</div>' +
          '<div class="w-modal-body pc-body">' +
            '<div class="pc-profile-card">' +
              '<button type="button" class="pc-art-wrap" aria-label="' + esc(pokeName) + ' 울음소리 듣기">' +
                '<img class="pc-art-img" src="' + esc(arts.primary) + '" alt="' + esc(pokeName) + '" />' +
              '</button>' +
              '<div class="pc-profile-info">' +
                '<div class="pc-name-row">' +
                  '<span class="pc-name">' + esc(pokeName) + '</span>' +
                  '<span class="pc-growth-badge ' + badge.cls + '">' + badge.label + '</span>' +
                '</div>' +
                '<div class="pc-diary">📅 <strong>' + daysTogether + '일째</strong> · 🍎 <strong>' + totalFed + '회</strong></div>' +
              '</div>' +
            '</div>' +

            '<div class="pc-gauges">' +
              '<div class="pc-gauge-row">' +
                '<div class="pc-gauge-label">' +
                  '<span>🍎 포만감</span>' +
                  '<strong class="' + (hungerLow ? 'is-low' : '') + '">' + hungerVal + '/' + hungerMax + '</strong>' +
                '</div>' +
                '<div class="pc-bar-track">' +
                  '<div class="pc-bar-fill pc-bar-hunger' + (hungerLow ? ' is-low' : '') + '" style="width:' + hungerPct + '%"></div>' +
                '</div>' +
              '</div>' +

              '<div class="pc-gauge-row">' +
                '<div class="pc-gauge-label">' +
                  '<span>💖 친밀도</span>' +
                  '<strong>' + affVal + '/' + affGoal + '</strong>' +
                '</div>' +
                '<div class="pc-bar-track">' +
                  '<div class="pc-bar-fill pc-bar-affection' + (st.canEvolve ? ' is-ready' : '') + '" style="width:' + affPct + '%"></div>' +
                '</div>' +
                evolveHtml +
              '</div>' +
            '</div>' +

            '<div class="pc-feedback ' + (feedbackMsg ? ('is-' + feedbackTone) : 'is-empty') + '">' + esc(feedbackMsg) + '</div>' +

            '<div class="pc-actions-grid">' +
              '<button type="button" class="pc-action-btn pc-btn-normal" data-act="feed-normal"' + (berries <= 0 ? ' disabled' : '') + '>' +
                '<span class="pc-act-ico">🍎</span>' +
                '<span class="pc-act-title">열매</span>' +
                '<span class="pc-act-sub">' + berries + '개</span>' +
              '</button>' +
              '<button type="button" class="pc-action-btn pc-btn-golden" data-act="feed-golden"' + (goldenBerries <= 0 ? ' disabled' : '') + '>' +
                '<span class="pc-act-ico">🌟</span>' +
                '<span class="pc-act-title">황금열매</span>' +
                '<span class="pc-act-sub">' + goldenBerries + '개</span>' +
              '</button>' +
              '<button type="button" class="pc-action-btn pc-btn-pet" data-act="pet">' +
                '<span class="pc-act-ico">💕</span>' +
                '<span class="pc-act-title">쓰다듬기</span>' +
                '<span class="pc-act-sub">' + dailyPetCount + '/' + dailyPetLimit + '</span>' +
              '</button>' +
              '<button type="button" class="pc-action-btn pc-btn-follow' + (followMode ? ' is-on' : '') + '" data-act="toggle-follow">' +
                '<span class="pc-act-ico">🐾</span>' +
                '<span class="pc-act-title">따라오기</span>' +
                '<span class="pc-act-sub">' + (followMode ? 'ON' : 'OFF') + '</span>' +
              '</button>' +
            '</div>' +

            roamSectionHtml +
            eggHtml +
          '</div>' +
        '</div>';

      // 아트워크 폴백 처리
      const img = backdrop.querySelector('.pc-art-img');
      if (img) {
        img.onerror = function () {
          if (img.dataset.step !== '1' && arts.fallback && img.src !== arts.fallback) {
            img.dataset.step = '1';
            img.src = arts.fallback;
          } else if (arts.svgFallback && img.src !== arts.svgFallback) {
            img.onerror = null;
            img.src = arts.svgFallback;
          }
        };
      }

      backdrop.querySelectorAll('.pet-roam-img').forEach(function (rImg) {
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

      // 닫기 버튼
      const closeBtn = backdrop.querySelector('.w-close-btn');
      if (closeBtn) closeBtn.addEventListener('click', closeModal);

      // 진화 / 단짝 레벨업 버튼
      const evoBtn = backdrop.querySelector('#pc-evolve-btn');
      if (evoBtn) {
        evoBtn.addEventListener('click', function () {
          closeModal();
          if (typeof opts.onEvolveRequest === 'function') opts.onEvolveRequest();
        });
      }

      // 포켓몬 터치 -> 울음소리
      const artBtn = backdrop.querySelector('.pc-art-wrap');
      if (artBtn) {
        artBtn.addEventListener('click', function () {
          playCry(partnerId);
          triggerHeartPop();
        });
      }

      // 보유 포켓몬 칩 선택 (단독 방목 · 던전/축구장 동행 파트너 교체)
      backdrop.querySelectorAll('.pet-roam-chip').forEach(function (chip) {
        chip.addEventListener('click', function () {
          const pid = Math.floor(Number(chip.getAttribute('data-owned-id')));
          if (!Number.isFinite(pid) || pid < 1 || pid === partnerId) return;
          if (typeof opts.onSwitchPartner === 'function') {
            opts.onSwitchPartner(pid);
          } else if (WorldApp.state && typeof WorldApp.state.setPokemonPartner === 'function') {
            WorldApp.state.setPokemonPartner(pid);
          }
          feedbackMsg = '🐾 ' + getPokemonName(pid) + '이(가) 함께 모험해요!';
          feedbackTone = 'good';
          render();
          triggerHeartPop();
        });
      });

      // 액션 버튼들
      backdrop.querySelectorAll('.pc-action-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const act = btn.getAttribute('data-act');
          if (act === 'feed-normal' || act === 'feed-golden') {
            const kind = act === 'feed-golden' ? 'golden' : 'normal';
            const res = WorldApp.state.feedPartnerPet(kind);
            if (!res || !res.ok) {
              if (res && res.reason === 'no_berry') {
                setFeedback(kind === 'golden' ? '🌟 황금 열매가 부족해요! 던전 완주로 모아 보자!' : '🍎 일반 열매가 부족해요! 문제를 5개 풀면 1개 얻어요!', 'warn');
              } else if (res && res.reason === 'full_and_capped') {
                setFeedback('😋 배도 부르고 오늘 먹이 친밀도(40)도 가득 찼어요! 내일 또 먹여 줄까?', 'warn');
              }
              return;
            }
            const label = kind === 'golden' ? '🌟 황금 열매' : '🍎 일반 열매';
            if (res.growthTierUp) {
              feedbackMsg = '🎉 우와! ' + pokeName + '이(가) 한 뼘 더 자랐어요! (포만감 +' + Math.round(res.hungerGain) + ', 친밀도 +' + res.affectionGain + ')';
              feedbackTone = 'celebrate';
            } else if (res.dailyCapReached && res.affectionGain === 0) {
              feedbackMsg = label + ' 냠냠! 포만감 +' + Math.round(res.hungerGain) + ' (오늘 먹이 친밀도 상한 달성)';
              feedbackTone = 'info';
            } else {
              feedbackMsg = label + ' 냠냠! 포만감 +' + Math.round(res.hungerGain) + ' · 친밀도 +' + res.affectionGain + '!';
              feedbackTone = 'good';
            }
            render();
            triggerHeartPop();
            if (typeof opts.onFeed === 'function') opts.onFeed(kind, res);
          } else if (act === 'pet') {
            const res = WorldApp.state.petPartner();
            if (res && res.growthTierUp) {
              feedbackMsg = '🎉 ' + pokeName + '이(가) 너무 좋아하며 한 뼘 더 자랐어요! (친밀도 +' + res.gain + ')';
              feedbackTone = 'celebrate';
            } else if (res && res.gained) {
              feedbackMsg = '💕 ' + pokeName + '을(를) 쓰다듬었어요! 친밀도 +' + res.gain + ' (' + res.count + '/' + res.limit + ')';
              feedbackTone = 'good';
            } else {
              feedbackMsg = '💕 ' + pokeName + '이(가) 방긋 웃어요! (오늘 쓰다듬기 보너스 완료)';
              feedbackTone = 'info';
            }
            render();
            triggerHeartPop();
            if (typeof opts.onPet === 'function') opts.onPet(res);
          } else if (act === 'toggle-follow') {
            const nextMode = WorldApp.state.togglePetFollowMode();
            feedbackMsg = nextMode ? '🐾 이제 ' + pokeName + '이(가) 나를 졸졸 따라다녀요!' : '🌿 ' + pokeName + '이(가) 섬을 자유롭게 산책해요!';
            feedbackTone = 'info';
            render();
            if (typeof opts.onToggleFollow === 'function') opts.onToggleFollow(nextMode);
          }
        });
      });
    }

    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) closeModal();
    });

    render();
    root.appendChild(backdrop);
    return { close: closeModal, refresh: render };
  }

  WorldApp.petCareUI = {
    openCareModal: openCareModal
  };
})(window);
