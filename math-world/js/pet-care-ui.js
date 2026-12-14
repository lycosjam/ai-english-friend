/* =========================================================
   js/pet-care-ui.js · 3D 라이브 클로즈업 파트너 포켓몬 돌봄 HUD
   - 배경 3D 엔진 실시간 유지 · 투명 상단 게이지 바 · 하단 교감 독 · 손가락 하트 트레일 FX
   - 14종 3D 포켓몬 + 공통 폴백 성격별 말풍선 대사 (인사 · 쓰다듬기 · 열매 · 황금열매 · 배고픔 · 3회 완료 후)
   - 보유 포켓몬 교체 · 따라오기 전환 · 특별 알 현황은 슬라이드 업 시트로 분리
   - #world-modal-root > .pet-care-live-layer + .w-close-btn (back-nav.js 2단계 뒤로가기 호환)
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

  const POKEMON_DIALOGUES = {
    25: {
      greet: '피카! 놀러 왔어?',
      pet: '피카피카~ 간지러워!',
      feed: '피카! 달콤해!',
      hungry: '피카… 배고파요'
    },
    26: {
      greet: '라이! 오늘도 파이팅!',
      pet: '찌릿! 기분 최고야!',
      feed: '와작! 힘이 솟아!',
      hungry: '배에서 꼬르륵 소리 나'
    },
    656: {
      greet: '케로! 거품 만져볼래?',
      pet: '케로~ 몽글몽글 좋아!',
      feed: '꿀꺽! 진짜 맛있어!',
      hungry: '케로… 열매 먹고파'
    },
    657: {
      greet: '수련할 준비됐어!',
      pet: '헤헤, 칭찬 고마워!',
      feed: '든든해! 더 빨라질래!',
      hungry: '힘이 빠져… 간식 줘!'
    },
    658: {
      greet: '물수리검 준비 완료!',
      pet: '너랑 있으면 든든해.',
      feed: '최고의 맛이야. 고마워!',
      hungry: '잠시 보급이 필요해…'
    },
    4: {
      greet: '파이! 꼬리 불꽃 봐!',
      pet: '따뜻하지? 더 만져줘!',
      feed: '냠냠! 불꽃이 커졌어!',
      hungry: '불꽃이 작아져… 배고파'
    },
    5: {
      greet: '오늘 던전 가자!',
      pet: '으쓱! 기분 좋은데?',
      feed: '꿀맛! 열정이 타올라!',
      hungry: '배고파서 힘이 안 나!'
    },
    6: {
      greet: '내 날개에 맡겨!',
      pet: '하하, 역시 네 손길이 좋아!',
      feed: '크앙! 완벽한 한 끼야!',
      hungry: '날기 전에 열매 좀 줘!'
    },
    447: {
      greet: '파동이 느껴져!',
      pet: '와! 마음이 따뜻해져!',
      feed: '우적우적! 힘이 난다!',
      hungry: '배고파… 파동이 약해'
    },
    448: {
      greet: '네 마음이 다 전해져.',
      pet: '고마워, 최고의 파트너야.',
      feed: '정말 맛있군. 힘내자!',
      hungry: '조금 쉬면서 먹고 싶어.'
    },
    813: {
      greet: '깡총! 같이 뛰자!',
      pet: '히히! 발바닥 간지러워!',
      feed: '아삭아삭! 신난다!',
      hungry: '뛸 힘이 없어… 배고파!'
    },
    814: {
      greet: '멋지게 한 골 넣을까?',
      pet: '흥, 싫지는 않아!',
      feed: '음, 꽤 맛있는데?',
      hungry: '슬슬 배고픈데…'
    },
    815: {
      greet: '불꽃 슛 갈 준비 끝!',
      pet: '최고의 응원 고마워!',
      feed: '완벽해! 경기 가자!',
      hungry: '하프타임 간식 타임이야!'
    },
    132: {
      greet: '몽~ 말랑말랑해?',
      pet: '몰랑몰랑~ 기분 좋아!',
      feed: '꿀꺽! 달콤한 맛이야!',
      hungry: '납작해졌어… 열매 줘…'
    },
    default: {
      greet: '안녕! 같이 모험하자!',
      pet: '히히, 정말 기분 좋아!',
      feed: '냠냠! 힘이 불끈 나!',
      hungry: '꼬르륵… 열매 먹고파!'
    }
  };

  const GOLDEN_BERRY_LINES = [
    '우와! 반짝반짝 황금 열매야!',
    '최고의 별미야! 친밀도 쑥쑥!'
  ];

  const EXTRA_PET_LINES = [
    '기분 최고야! 계속 놀자!',
    '헤헤, 너랑 노는 게 제일 좋아!'
  ];

  let activeSession = null;

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function pickOne(arr) {
    if (!Array.isArray(arr) || !arr.length) return '';
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function getPokemonDialogue(partnerId, key) {
    const id = Number(partnerId);
    const entry = POKEMON_DIALOGUES[id] || POKEMON_DIALOGUES.default;
    return entry[key] || POKEMON_DIALOGUES.default[key] || '';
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

  function closeActiveCare() {
    if (activeSession && typeof activeSession.close === 'function') {
      activeSession.close();
    }
  }

  function openCareModal(opts) {
    opts = opts || {};
    const root = document.getElementById('world-modal-root');
    if (!root || !WorldApp.state || typeof WorldApp.state.getPetCareState !== 'function') return null;

    if (activeSession && typeof activeSession.close === 'function') {
      activeSession.close(true);
    }
    const existing = root.querySelector('.pet-care-live-layer, .pet-care-backdrop');
    if (existing) existing.remove();

    const shell = document.getElementById('game-shell');
    if (shell) shell.classList.add('is-pet-care-live');

    const layer = document.createElement('div');
    layer.className = 'pet-care-live-layer';
    layer.setAttribute('role', 'region');
    layer.setAttribute('aria-label', '파트너 포켓몬 라이브 돌봄');

    layer.innerHTML =
      '<div class="pcl-fx-layer" aria-hidden="true"></div>' +

      '<div class="pcl-top-wrap">' +
        '<div class="pcl-top-bar">' +
          '<div class="pcl-top-head">' +
            '<div class="pcl-title-cluster">' +
              '<span class="pcl-name" id="pcl-name"></span>' +
              '<span class="pc-growth-badge" id="pcl-badge"></span>' +
              '<span class="pcl-days-pill" id="pcl-days"></span>' +
            '</div>' +
            '<button type="button" class="w-close-btn pcl-close-btn" aria-label="닫기">✕</button>' +
          '</div>' +
          '<div class="pcl-gauges-row">' +
            '<div class="pcl-mini-gauge">' +
              '<div class="pcl-mini-label"><span>🍎 포만감</span><strong id="pcl-hunger-txt"></strong></div>' +
              '<div class="pc-bar-track pcl-track"><div class="pc-bar-fill pc-bar-hunger" id="pcl-hunger-fill"></div></div>' +
            '</div>' +
            '<div class="pcl-mini-gauge">' +
              '<div class="pcl-mini-label"><span>💖 친밀도</span><strong id="pcl-aff-txt"></strong></div>' +
              '<div class="pc-bar-track pcl-track"><div class="pc-bar-fill pc-bar-affection" id="pcl-aff-fill"></div></div>' +
            '</div>' +
          '</div>' +
          '<div class="pcl-sub-meta" id="pcl-sub-meta"></div>' +
        '</div>' +

        '<div class="pcl-speech-wrap">' +
          '<div class="pcl-speech-bubble is-hidden" id="pcl-speech">' +
            '<div class="pcl-speech-text" id="pcl-speech-text"></div>' +
            '<div class="pcl-speech-sub is-empty" id="pcl-speech-sub"></div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="pcl-bottom-wrap">' +
        '<div class="pcl-rub-hint" id="pcl-rub-hint">👆 포켓몬을 손가락으로 쓱쓱 문질러 쓰다듬어 봐요!</div>' +
        '<button type="button" class="pet-evo-btn pcl-evo-btn is-hidden" id="pc-evolve-btn"></button>' +
        '<div class="pcl-bottom-dock">' +
          '<div class="pcl-dock-grid">' +
            '<button type="button" class="pcl-dock-btn pc-btn-normal" data-act="feed-normal">' +
              '<span class="pcl-dock-ico">🍎</span>' +
              '<span class="pcl-dock-title">열매</span>' +
              '<span class="pcl-dock-sub" id="pcl-berries-cnt">0개</span>' +
            '</button>' +
            '<button type="button" class="pcl-dock-btn pc-btn-golden" data-act="feed-golden">' +
              '<span class="pcl-dock-ico">🌟</span>' +
              '<span class="pcl-dock-title">황금열매</span>' +
              '<span class="pcl-dock-sub" id="pcl-gberries-cnt">0개</span>' +
            '</button>' +
            '<button type="button" class="pcl-dock-btn pc-btn-pet" data-act="pet">' +
              '<span class="pcl-dock-ico">💕</span>' +
              '<span class="pcl-dock-title">쓰다듬기</span>' +
              '<span class="pcl-dock-sub" id="pcl-pet-cnt">0/3</span>' +
            '</button>' +
            '<button type="button" class="pcl-dock-btn pc-btn-follow" data-act="open-sheet">' +
              '<span class="pcl-dock-ico">🐾</span>' +
              '<span class="pcl-dock-title">친구·알</span>' +
              '<span class="pcl-dock-sub" id="pcl-owned-cnt">1마리</span>' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    root.appendChild(layer);

    const fxLayer = layer.querySelector('.pcl-fx-layer');
    const nameEl = layer.querySelector('#pcl-name');
    const badgeEl = layer.querySelector('#pcl-badge');
    const daysEl = layer.querySelector('#pcl-days');
    const hungerTxtEl = layer.querySelector('#pcl-hunger-txt');
    const hungerFillEl = layer.querySelector('#pcl-hunger-fill');
    const affTxtEl = layer.querySelector('#pcl-aff-txt');
    const affFillEl = layer.querySelector('#pcl-aff-fill');
    const subMetaEl = layer.querySelector('#pcl-sub-meta');
    const speechEl = layer.querySelector('#pcl-speech');
    const speechTextEl = layer.querySelector('#pcl-speech-text');
    const speechSubEl = layer.querySelector('#pcl-speech-sub');
    const rubHintEl = layer.querySelector('#pcl-rub-hint');
    const evoBtnEl = layer.querySelector('#pc-evolve-btn');
    const btnFeedNormal = layer.querySelector('[data-act="feed-normal"]');
    const btnFeedGolden = layer.querySelector('[data-act="feed-golden"]');
    const berriesCntEl = layer.querySelector('#pcl-berries-cnt');
    const gBerriesCntEl = layer.querySelector('#pcl-gberries-cnt');
    const petCntEl = layer.querySelector('#pcl-pet-cnt');
    const ownedCntEl = layer.querySelector('#pcl-owned-cnt');

    let closed = false;
    let speechTimer = null;
    let rubHintHidden = false;
    let sheetEl = null;

    function hideRubHint() {
      if (rubHintHidden) return;
      rubHintHidden = true;
      if (rubHintEl) rubHintEl.classList.add('is-hidden');
    }

    function showBubble(line, subText, tone, durationMs) {
      if (closed || !speechEl) return;
      if (speechTimer) {
        clearTimeout(speechTimer);
        speechTimer = null;
      }
      speechTextEl.textContent = line || '';
      if (subText) {
        speechSubEl.textContent = subText;
        speechSubEl.className = 'pcl-speech-sub is-' + (tone || 'good');
      } else {
        speechSubEl.textContent = '';
        speechSubEl.className = 'pcl-speech-sub is-empty';
      }
      speechEl.className = 'pcl-speech-bubble is-' + (tone || 'info');
      void speechEl.offsetWidth;
      speechEl.classList.add('is-pop');

      const ms = Number(durationMs) > 0 ? Number(durationMs) : 3200;
      speechTimer = setTimeout(function () {
        speechTimer = null;
        if (speechEl && !closed) {
          speechEl.classList.add('is-fade');
        }
      }, ms);
    }

    function spawnSpark(x, y, emoji, big) {
      if (closed || !fxLayer) return;
      const el = document.createElement('span');
      el.className = 'pcl-rub-spark' + (big ? ' is-big' : '');
      el.textContent = emoji || '💕';
      const jitterX = (Math.random() - 0.5) * (big ? 46 : 20);
      const jitterY = (Math.random() - 0.5) * (big ? 24 : 14);
      el.style.left = Math.round(x + jitterX) + 'px';
      el.style.top = Math.round(y + jitterY) + 'px';
      fxLayer.appendChild(el);
      setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 760);
    }

    function spawnRubFx(clientX, clientY, progress) {
      hideRubHint();
      const glyphs = progress > 0.65 ? ['💖', '✨', '💕'] : ['💕', '✨'];
      spawnSpark(clientX, clientY, pickOne(glyphs), false);
    }

    function spawnHeartBurst(clientX, clientY, count, isGold) {
      const cx = Number.isFinite(Number(clientX)) ? Number(clientX) : Math.round(window.innerWidth * 0.5);
      const cy = Number.isFinite(Number(clientY)) ? Number(clientY) : Math.round(window.innerHeight * 0.44);
      const emojis = isGold ? ['🌟', '✨', '💖', '💛'] : ['💕', '💖', '✨', '🎵'];
      const n = Math.max(2, Math.min(8, Number(count) || 5));
      for (let i = 0; i < n; i++) {
        (function (idx) {
          setTimeout(function () {
            spawnSpark(cx, cy, emojis[idx % emojis.length], idx % 2 === 0);
          }, idx * 45);
        })(i);
      }
    }

    function closeSheet() {
      if (sheetEl && sheetEl.parentNode) {
        sheetEl.parentNode.removeChild(sheetEl);
      }
      sheetEl = null;
    }

    function renderSheetContents() {
      if (!sheetEl) return;
      const st = WorldApp.state.getPetCareState();
      const bal = WorldApp.state.getPetCareBalance();
      const partnerId = st.partnerId || 25;
      const pokeName = getPokemonName(partnerId);
      const followMode = st.care.followMode !== false;
      const daysTogether = Math.max(1, Math.floor(Number(st.pet.daysTogether) || 1));
      const totalFed = Math.max(0, Math.floor(Number(st.pet.totalFed) || 0));
      const dailyFeedAff = Math.max(0, Math.floor(Number(st.care.dailyFeedAffection) || 0));
      const dailyFeedCap = bal.DAILY_FEED_AFFECTION_CAP || 45;
      const hatchedCount = Number(st.hatchedEggCount) || 0;
      const totalEggCount = Number(st.totalEggPoolCount) || 5;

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
        '<div class="pcl-sheet-row">' +
          '<button type="button" class="pcl-follow-toggle' + (followMode ? ' is-on' : '') + '" id="pcl-sheet-follow">' +
            '<span>' + (followMode ? '🐾 따라오기 ON (함께 산책 중)' : '🌿 따라오기 OFF (섬에서 자유 산책)') + '</span>' +
          '</button>' +
        '</div>' +
        '<div class="pcl-diary-strip">' +
          '<span>📅 ' + esc(pokeName) + '와 ' + daysTogether + '일째</span>' +
          '<span>🍎 먹이 ' + totalFed + '회</span>' +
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

    function openSheet() {
      if (closed) return;
      if (sheetEl) {
        closeSheet();
        return;
      }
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

      layer.appendChild(sheetEl);
      renderSheetContents();
    }

    function syncUI() {
      if (closed) return;
      const st = WorldApp.state.getPetCareState();
      const bal = WorldApp.state.getPetCareBalance();
      const partnerId = st.partnerId || 25;
      const pokeName = getPokemonName(partnerId);
      const badge = GROWTH_BADGES[st.growthTier] || GROWTH_BADGES[0];

      const hungerVal = Math.round(Number(st.pet.hunger) || 0);
      const hungerMax = bal.HUNGER_MAX || 100;
      const hungerPct = Math.max(0, Math.min(100, Math.round((hungerVal / hungerMax) * 100)));
      const hungerLow = hungerVal <= 35;

      const affVal = Math.max(0, Math.floor(Number(st.pet.affection) || 0));
      const affGoal = Math.max(1, Math.floor(Number(st.affectionGoal) || 160));
      const affPct = Math.max(0, Math.min(100, Math.round((affVal / affGoal) * 100)));

      const daysTogether = Math.max(1, Math.floor(Number(st.pet.daysTogether) || 1));
      const minDays = Math.max(0, Math.floor(Number(st.minDaysRequired) || 0));

      const berries = Math.max(0, Math.floor(Number(st.care.berries) || 0));
      const goldenBerries = Math.max(0, Math.floor(Number(st.care.goldenBerries) || 0));
      const dailyPetCount = Math.max(0, Math.floor(Number(st.care.dailyPetCount) || 0));
      const dailyPetLimit = bal.DAILY_PET_LIMIT || 3;
      const ownedCount = Array.isArray(st.ownedHubPetIds) ? st.ownedHubPetIds.length : 1;

      nameEl.textContent = pokeName;
      badgeEl.textContent = badge.label;
      badgeEl.className = 'pc-growth-badge ' + badge.cls;
      daysEl.textContent = '📅 ' + daysTogether + '일째';

      hungerTxtEl.textContent = hungerVal + '/' + hungerMax;
      hungerTxtEl.className = hungerLow ? 'is-low' : '';
      hungerFillEl.style.width = hungerPct + '%';
      hungerFillEl.className = 'pc-bar-fill pc-bar-hunger' + (hungerLow ? ' is-low' : '');

      affTxtEl.textContent = affVal + '/' + affGoal;
      affFillEl.style.width = affPct + '%';
      affFillEl.className = 'pc-bar-fill pc-bar-affection' + (st.canEvolve ? ' is-ready' : '');

      const evoToId = st.evoToId ? Number(st.evoToId) : null;
      if (st.canEvolve) {
        evoBtnEl.classList.remove('is-hidden');
        if (evoToId) {
          evoBtnEl.className = 'pet-evo-btn pcl-evo-btn';
          evoBtnEl.textContent = '✨ 지금 진화하기! (→ ' + getPokemonName(evoToId) + ')';
        } else {
          evoBtnEl.className = 'pet-evo-btn pcl-evo-btn is-bond';
          evoBtnEl.textContent = '👑 단짝 레벨업! (🎁 보상 상자 +1개)';
        }
        subMetaEl.textContent = evoToId
          ? '✨ 진화 준비 완료! 아래 버튼을 눌러 봐요!'
          : '👑 단짝 레벨업 준비 완료! 보상 상자를 받아 봐요!';
      } else {
        evoBtnEl.classList.add('is-hidden');
        subMetaEl.textContent = evoToId
          ? ('✨ ' + getPokemonName(evoToId) + ' 진화 조건: 친밀도 ' + affVal + '/' + affGoal + ' · 📅 ' + daysTogether + '/' + minDays + '일')
          : ('🎁 다음 보상 상자까지 친밀도 ' + affVal + '/' + affGoal + ' (단짝 Lv.' + (st.pet.bondLevel || 1) + ')');
      }

      berriesCntEl.textContent = berries + '개';
      gBerriesCntEl.textContent = goldenBerries + '개';
      petCntEl.textContent = dailyPetCount + '/' + dailyPetLimit;
      ownedCntEl.textContent = ownedCount + '마리';

      if (btnFeedNormal) btnFeedNormal.disabled = berries <= 0;
      if (btnFeedGolden) btnFeedGolden.disabled = goldenBerries <= 0;

      if (sheetEl) renderSheetContents();
    }

    function performFeedAction(kind) {
      if (closed) return;
      hideRubHint();
      const res = WorldApp.state.feedPartnerPet(kind);
      const st = WorldApp.state.getPetCareState();
      const partnerId = st.partnerId || 25;
      const pokeName = getPokemonName(partnerId);
      const bal = WorldApp.state.getPetCareBalance();
      const dailyCap = bal.DAILY_FEED_AFFECTION_CAP || 45;

      if (!res || !res.ok) {
        if (res && res.reason === 'no_berry') {
          showBubble(
            getPokemonDialogue(partnerId, 'hungry'),
            kind === 'golden'
              ? '🌟 황금 열매가 부족해요! 던전 완주·신기록으로 모아 보자!'
              : '🍎 일반 열매가 부족해요! 문제를 5개 풀면 1개 얻어요!',
            'warn',
            3200
          );
        } else if (res && res.reason === 'full_and_capped') {
          showBubble(
            '배가 빵빵해서 더 못 먹겠어~!',
            '😋 포만감과 오늘 먹이 친밀도(' + dailyCap + ')가 모두 가득 찼어요!',
            'warn',
            3200
          );
        }
        syncUI();
        return;
      }

      const line = kind === 'golden'
        ? pickOne(GOLDEN_BERRY_LINES)
        : getPokemonDialogue(partnerId, 'feed');

      let subText = '';
      let tone = 'good';
      if (res.growthTierUp) {
        subText = '🎉 ' + pokeName + '이(가) 한 뼘 더 자랐어요! (포만감 +' + Math.round(res.hungerGain) + ' · 친밀도 +' + res.affectionGain + ')';
        tone = 'celebrate';
      } else if (res.dailyCapReached && res.affectionGain === 0) {
        subText = '포만감 +' + Math.round(res.hungerGain) + ' (오늘 먹이 친밀도 상한 달성)';
        tone = 'info';
      } else {
        subText = (kind === 'golden' ? '🌟 ' : '🍎 ') + '포만감 +' + Math.round(res.hungerGain) + ' · 친밀도 +' + res.affectionGain;
        tone = kind === 'golden' ? 'celebrate' : 'good';
      }

      syncUI();
      showBubble(line, subText, tone, 3200);
      spawnHeartBurst(window.innerWidth * 0.5, window.innerHeight * 0.42, kind === 'golden' ? 6 : 4, kind === 'golden');
      if (typeof opts.onFeed === 'function') opts.onFeed(kind, res);
    }

    function performPetAction(clientX, clientY) {
      if (closed) return;
      hideRubHint();
      const res = WorldApp.state.petPartner();
      const partnerId = (res && res.partnerId) || WorldApp.state.getPetCareState().partnerId || 25;
      const pokeName = getPokemonName(partnerId);

      let line = '';
      let subText = '';
      let tone = 'good';
      if (res && res.growthTierUp) {
        line = getPokemonDialogue(partnerId, 'pet');
        subText = '🎉 우와! ' + pokeName + '이(가) 한 뼘 더 자랐어요! (친밀도 +' + res.gain + ')';
        tone = 'celebrate';
      } else if (res && res.gained) {
        line = getPokemonDialogue(partnerId, 'pet');
        subText = '💕 친밀도 +' + res.gain + ' (' + res.count + '/' + res.limit + ')';
        tone = 'good';
      } else {
        line = pickOne(EXTRA_PET_LINES);
        subText = '💕 오늘 쓰다듬기 보너스 완료 (언제든 계속 놀 수 있어요!)';
        tone = 'info';
      }

      syncUI();
      showBubble(line, subText, tone, 3000);
      spawnHeartBurst(clientX, clientY, res && res.growthTierUp ? 7 : 5, !!(res && res.growthTierUp));
      if (typeof opts.onPet === 'function') opts.onPet(res);
    }

    function handleQuickTap(clientX, clientY) {
      if (closed) return;
      hideRubHint();
      const st = WorldApp.state.getPetCareState();
      const partnerId = st.partnerId || 25;
      const hungerVal = Math.round(Number(st.pet.hunger) || 0);
      const line = getPokemonDialogue(partnerId, hungerVal <= 35 ? 'hungry' : 'greet');
      showBubble(line, '', 'info', 2500);
      spawnHeartBurst(clientX, clientY, 3, false);
    }

    function closeModal(silent) {
      if (closed) return;
      closed = true;
      if (speechTimer) {
        clearTimeout(speechTimer);
        speechTimer = null;
      }
      closeSheet();
      if (layer.parentNode) layer.parentNode.removeChild(layer);
      if (shell) shell.classList.remove('is-pet-care-live');
      if (activeSession && activeSession._layer === layer) {
        activeSession = null;
      }
      if (!silent && typeof opts.onClosed === 'function') opts.onClosed();
    }

    const closeBtn = layer.querySelector('.pcl-close-btn');
    if (closeBtn) closeBtn.addEventListener('click', function () { closeModal(false); });

    if (evoBtnEl) {
      evoBtnEl.addEventListener('click', function () {
        if (closed) return;
        closeSheet();
        if (typeof opts.onEvolveRequest === 'function') opts.onEvolveRequest();
      });
    }

    layer.querySelectorAll('.pcl-dock-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const act = btn.getAttribute('data-act');
        if (act === 'feed-normal') performFeedAction('normal');
        else if (act === 'feed-golden') performFeedAction('golden');
        else if (act === 'pet') performPetAction(window.innerWidth * 0.5, window.innerHeight * 0.44);
        else if (act === 'open-sheet') openSheet();
      });
    });

    syncUI();

    const initSt = WorldApp.state.getPetCareState();
    const initId = initSt.partnerId || 25;
    const initHunger = Math.round(Number(initSt.pet.hunger) || 0);
    showBubble(
      getPokemonDialogue(initId, initHunger <= 35 ? 'hungry' : 'greet'),
      initHunger <= 35 ? '🍎 배가 고픈가 봐요! 열매를 줘 볼까요?' : '',
      initHunger <= 35 ? 'warn' : 'info',
      3400
    );

    const controller = {
      _layer: layer,
      close: closeModal,
      syncUI: syncUI,
      showBubble: showBubble,
      spawnRubFx: spawnRubFx,
      spawnHeartBurst: spawnHeartBurst,
      performPetAction: performPetAction,
      performFeedAction: performFeedAction,
      handleQuickTap: handleQuickTap,
      closeSheet: closeSheet,
      isSheetOpen: function () { return !!sheetEl; }
    };
    activeSession = controller;
    return controller;
  }

  WorldApp.petCareUI = {
    openCareModal: openCareModal,
    openLiveCare: openCareModal,
    closeActiveCare: closeActiveCare,
    isOpen: function () { return !!activeSession; },
    getPokemonDialogue: getPokemonDialogue
  };
})(window);
