/* =========================================================
 * js/app/app-hud.js · 상단/하단 HUD · 토스트 · 무기 슬롯/서랍 · 플레이 타이머 (패턴 A)
 * - WorldApp._app.hud 등록 (WorldApp._appCtx 런타임 컨텍스트 공유)
 * ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const appMod = (WorldApp._app = WorldApp._app || {});

  let timeUpModalShown = false;

  function ctx() {
    return WorldApp._appCtx || {};
  }

  function showToast(msg) {
    const layer = document.getElementById('fx-toast-layer');
    if (!layer || !msg) return;
    const el = document.createElement('div');
    el.className = 'fx-toast';
    el.textContent = msg;
    layer.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 2600);
  }

  function formatMountainCompositionLabel(calcCount, unitCount, calcSource) {
    if (calcCount > 0 && unitCount > 0) {
      return (calcSource === 'bank_custom' ? '맞춤연산' : '연산') + calcCount + '+단원' + unitCount;
    }
    if (calcCount > 0) {
      return (calcSource === 'bank_custom' ? '맞춤연산 ' : '연산 ') + calcCount + '문항';
    }
    return '단원풀이 ' + unitCount + '문항';
  }

  function getCachedMountainConfigSync(pid) {
    try {
      const MB = global.MathBank;
      if (MB && MB.state && typeof MB.state.getMountainConfig === 'function') {
        return MB.state.getMountainConfig(pid);
      }
    } catch (_) {}
    return null;
  }

  function syncAudioAndCameraFromState() {
    const c = ctx();
    const engine = c.engine;
    const s = WorldApp.state.get();
    if (global.MythRPG && global.MythRPG.audio) {
      global.MythRPG.audio.setMuted(!!s.settings.muted);
    } else if (global.MathBank && global.MathBank.sound) {
      global.MathBank.sound.setMuted(!!s.settings.muted);
    }
    if (engine) engine.setCamClose(!!s.settings.camClose);
  }

  function closeWeaponDrawer() {
    const c = ctx();
    if (!c.weaponDrawerOpen) return;
    c.weaponDrawerOpen = false;
    renderWeaponDrawer();
  }

  function isMonsterDungeonActive() {
    const ds = ctx().dungeonSession;
    return !!(ds && ds.waveType && ds.waveType !== 'static');
  }

  function renderWeaponSlot() {
    const s = WorldApp.state.get();
    const data = global.MythRPG && global.MythRPG.data;
    const art = global.MythRPG && global.MythRPG.art;
    const isOff = !!s.unequipped.weapon || !s.equipped.weaponId;
    const w = !isOff && data ? data.getItem(s.equipped.weaponId) : null;
    const rInfo = WorldApp.state.getRarityInfo(w ? w.rarity : 'common');
    const hits = WorldApp.state.getWeaponMiningHits();
    const atk = WorldApp.state.getWeaponAttackPower ? WorldApp.state.getWeaponAttackPower() : 1;

    const dot = document.getElementById('ws-rarity-dot');
    const hitsBadge = document.getElementById('ws-hits-badge');
    const ico = document.getElementById('ws-icon');
    const nm = document.getElementById('ws-name');
    if (dot) dot.style.background = isOff ? '#94A3B8' : rInfo.color;
    if (hitsBadge) hitsBadge.textContent = isMonsterDungeonActive() ? ('힘' + atk) : (hits + '타');
    if (ico) ico.innerHTML = (w && art && art.renderItemThumb) ? art.renderItemThumb(w, false) : '✋';
    if (nm) nm.textContent = w ? w.name : '맨손';
  }

  function renderWeaponDrawer() {
    const weaponDrawerOpen = !!ctx().weaponDrawerOpen;
    const shell = document.getElementById('game-shell');
    const drawer = document.getElementById('weapon-drawer');
    const listEl = document.getElementById('weapon-drawer-list');
    if (shell) shell.classList.toggle('weapon-drawer-open', weaponDrawerOpen);
    if (!drawer || !listEl) return;
    drawer.classList.toggle('is-hidden', !weaponDrawerOpen);
    if (!weaponDrawerOpen) return;

    const s = WorldApp.state.get();
    const owned = WorldApp.state.getOwnedWeapons();
    const art = global.MythRPG && global.MythRPG.art;
    const isBare = !!s.unequipped.weapon || !s.equipped.weaponId;

    const bareCard =
      '<button type="button" class="wd-item' + (isBare ? ' is-equipped' : '') + '" data-wid="__bare__">' +
      '<div class="wd-item-ico">✋</div>' +
      '<div class="wd-item-name">맨손(벗기)</div>' +
      '<div class="wd-item-hits">6타 · 힘1</div>' +
      '</button>';

    const weaponCards = owned.map(function (w) {
      const isEq = !isBare && s.equipped.weaponId === w.id;
      const thumb = (art && art.renderItemThumb) ? art.renderItemThumb(w, false) : '⚔️';
      const rInfo = WorldApp.state.getRarityInfo(w.rarity);
      const atk = rInfo.attack || 1;
      return (
        '<button type="button" class="wd-item' + (isEq ? ' is-equipped' : '') + '" data-wid="' + w.id + '">' +
        '<div class="wd-item-ico">' + thumb + '</div>' +
        '<div class="wd-item-name">' + w.name + '</div>' +
        '<div class="wd-item-hits" style="color:' + rInfo.color + ';">' + rInfo.label + ' · ' + rInfo.hits + '타 · 힘' + atk + '</div>' +
        '</button>'
      );
    }).join('');

    listEl.innerHTML = weaponCards + bareCard;
  }

  function syncHUD() {
    const c = ctx();
    const engine = c.engine;
    const dungeonSession = c.dungeonSession;
    const pid = WorldApp.state.getActiveProfileId();
    const g = WorldApp.state.getGrade();
    const s = WorldApp.state.get();
    const st = WorldApp.stages.getStage(g, s.stageIndex);
    const mCfg = getCachedMountainConfigSync(pid);

    const isDesert = !!(dungeonSession && dungeonSession.dungeonType === 'desert');
    document.getElementById('hud-grade-text').textContent = WorldApp.state.getProfileName();
    document.getElementById('hud-cash-val').textContent = s.cash.toLocaleString();

    let stageText = '⛰️ ' + st.shortLabel;
    if (isDesert) {
      stageText = '🏜️ 사막 던전 · 상식7+영단어3';
    } else if (dungeonSession && dungeonSession.dungeonType === 'mountain') {
      const comp = formatMountainCompositionLabel(
        dungeonSession.calcCount != null ? dungeonSession.calcCount : 7,
        dungeonSession.unitCount != null ? dungeonSession.unitCount : 3,
        dungeonSession.calcSource || 'world_stage'
      );
      stageText = dungeonSession.calcSource === 'bank_custom' || dungeonSession.calcCount === 0
        ? ('⛰️ 산 던전 · ' + comp)
        : ('⛰️ ' + st.shortLabel + ' · ' + comp);
    } else if (mCfg && (mCfg.calcSource === 'bank_custom' || mCfg.calcCount === 0 || mCfg.unitCount === 0 || mCfg.calcCount !== 7 || mCfg.unitCount !== 3)) {
      const comp = formatMountainCompositionLabel(mCfg.calcCount, mCfg.unitCount, mCfg.calcSource);
      stageText = mCfg.calcSource === 'bank_custom' || mCfg.calcCount === 0
        ? ('⛰️ 산 던전 · ' + comp)
        : ('⛰️ ' + st.shortLabel + ' · ' + comp);
    }
    document.getElementById('hud-stage-text').textContent = stageText;

    document.getElementById('mute-ico').textContent = s.settings.muted ? '🔇' : '🔊';
    document.getElementById('cam-zoom-ico').textContent = s.settings.camClose ? '🔎' : '🔍';
    document.getElementById('cam-zoom-lbl').textContent = s.settings.camClose ? '멀리' : '가까이';
    document.getElementById('btn-cam-zoom').classList.toggle('is-active', !!s.settings.camClose);

    const inDungeon = !!dungeonSession;
    const inArcade = !!(engine && engine.isInArcade && engine.isInArcade());
    const inPokemon = !!(engine && engine.isInPokemonStadium && engine.isInPokemonStadium());
    const inPlaygroundArena = !!(engine && engine.isInPlaygroundArena && engine.isInPlaygroundArena());
    const inPlayground = !!(engine && engine.isInPlayground && engine.isInPlayground());
    const inTown = !!(engine && engine.isInTown && engine.isInTown());
    const inAnyPlayground = inPlayground || inPlaygroundArena;
    const inQuietZone = inAnyPlayground || inTown;

    const shell = document.getElementById('game-shell');
    if (shell) {
      shell.classList.toggle('is-playground', inAnyPlayground);
      shell.classList.toggle('is-playground-arena', inPlaygroundArena);
      shell.classList.toggle('is-town', inTown);
      if (!inPlayground) shell.classList.remove('is-playground-build');
      if (!inTown) shell.classList.remove('is-town-build');
    }

    document.getElementById('btn-return-hub').classList.toggle('is-hidden', inPlaygroundArena || !(inDungeon || inArcade || inPokemon || inPlayground || inTown));
    document.getElementById('hud-dungeon-progress').classList.toggle('is-hidden', !inDungeon);
    const stagePill = document.getElementById('hud-stage-pill');
    if (stagePill) stagePill.classList.toggle('is-hidden', inArcade || inPokemon || inQuietZone);
    const arcPill = document.getElementById('hud-arcade-status');
    if (arcPill) arcPill.classList.toggle('is-hidden', !inArcade);

    const pkPill = document.getElementById('hud-pokemon-status');
    const pkDexBtn = document.getElementById('btn-pokemon-dex');
    const pkNextBtn = document.getElementById('btn-pokemon-next');
    if (pkPill) {
      pkPill.classList.toggle('is-hidden', !inPokemon);
      if (inPokemon) {
        const pk = WorldApp.state.getPokemonState();
        const cyc = pk.activeCycle;
        const doneKeys = cyc && Array.isArray(cyc.keysCollected) ? cyc.keysCollected.filter(Boolean).length : 0;
        const doneBattle = cyc && cyc.battleCleared ? 1 : 0;
        const doneSoccer = cyc && Array.isArray(cyc.soccerSolved) ? cyc.soccerSolved.filter(Boolean).length : 0;
        const totalDone = doneKeys + doneBattle + doneSoccer;
        const isTurnDone = doneKeys >= 3 && doneBattle >= 1 && doneSoccer >= 6;
        const kEl = document.getElementById('hud-pokemon-keys');
        const wEl = document.getElementById('hud-pokemon-word');
        if (kEl) kEl.textContent = doneKeys + '/3 · ⚽' + doneSoccer + '/6 (' + totalDone + '/10)';
        if (wEl) wEl.textContent = cyc && cyc.word ? (doneKeys >= 1 ? cyc.word : '???') : '...';
        if (pkNextBtn) pkNextBtn.classList.toggle('is-hidden', !isTurnDone);
      } else if (pkNextBtn) {
        pkNextBtn.classList.add('is-hidden');
      }
    }
    if (pkDexBtn) {
      const showDex = !inDungeon && !inArcade && !inQuietZone;
      pkDexBtn.classList.toggle('is-hidden', !showDex);
      const pk = WorldApp.state.getPokemonState();
      const cntEl = document.getElementById('hud-dex-count');
      if (cntEl) cntEl.textContent = String(Object.keys(pk.cards || {}).length);
    }

    const mergeBtn = document.getElementById('btn-open-merge-rpg');
    if (mergeBtn) mergeBtn.classList.toggle('is-hidden', inDungeon || inArcade || inPokemon || inQuietZone);

    const townBtn = document.getElementById('btn-open-town');
    if (townBtn) {
      const showTownBtn = !(inDungeon || inArcade || inPokemon || inQuietZone);
      townBtn.classList.toggle('is-hidden', !showTownBtn);
      const townOpen = !!(WorldApp.townStore && typeof WorldApp.townStore.isUnlocked === 'function' && WorldApp.townStore.isUnlocked());
      townBtn.classList.toggle('is-locked', !townOpen);
      const lockBadge = document.getElementById('hud-town-lock');
      if (lockBadge) lockBadge.textContent = townOpen ? '' : ' 🔒';
    }

    const dailyRow = document.getElementById('hud-merge-daily-row');
    if (dailyRow) {
      dailyRow.classList.toggle('is-hidden', inArcade || inQuietZone);
      if (WorldApp.mergeRpg && typeof WorldApp.mergeRpg.getDailyRewardStatus === 'function') {
        const ds = WorldApp.mergeRpg.getDailyRewardStatus();
        const tEl = document.getElementById('hud-daily-tickets');
        if (tEl) tEl.textContent = ds.ticketsClaimed + '/' + ds.ticketsMax;
      }
    }

    if (inDungeon) {
      const solvedCnt = Object.keys(dungeonSession.solvedMap || {}).length;
      document.getElementById('hud-rock-count').textContent = solvedCnt + ' / ' + dungeonSession.questions.length;
      document.getElementById('hud-correct-count').textContent = String(dungeonSession.firstTryCount || 0);
    }

    const boxBtn = document.getElementById('btn-open-pending-box');
    const showBoxes = !inArcade && !inPokemon && !inQuietZone && s.pendingBoxes > 0;
    boxBtn.classList.toggle('is-hidden', !showBoxes);
    document.getElementById('hud-box-count').textContent = String(s.pendingBoxes);

    renderWeaponSlot();
    renderWeaponDrawer();
  }

  function syncPlayTimerHUD() {
    const pill = document.getElementById('hud-play-timer');
    const fill = document.getElementById('hud-play-timer-fill');
    const txt = document.getElementById('hud-play-timer-text');
    if (!pill || !fill || !txt || !WorldApp.state || !WorldApp.state.getPlayTimeStatus) return;
    const st = WorldApp.state.getPlayTimeStatus();
    if (st.isUnlimited) {
      fill.style.width = '100%';
      fill.classList.remove('is-warn', 'is-danger');
      pill.classList.remove('is-danger');
      txt.textContent = '무제한';
      return;
    }
    const pct = Math.round(st.ratio * 100);
    const mm = Math.floor(st.remainSec / 60);
    const ss = st.remainSec % 60;
    fill.style.width = pct + '%';
    const isDanger = st.remainSec <= 180 || st.ratio <= 0.1;
    const isWarn = !isDanger && (st.remainSec <= 450 || st.ratio <= 0.25);
    fill.classList.toggle('is-danger', isDanger);
    fill.classList.toggle('is-warn', isWarn);
    pill.classList.toggle('is-danger', isDanger);
    txt.textContent = String(mm).padStart(2, '0') + ':' + String(ss).padStart(2, '0');
  }

  function openTimeUpModal() {
    if (timeUpModalShown) return;
    const root = document.getElementById('world-modal-root');
    if (!root) return;
    const c = ctx();
    if (c.closeLivePetCareIfOpen) c.closeLivePetCareIfOpen();
    timeUpModalShown = true;
    closeWeaponDrawer();
    if (c.pauseEngine) c.pauseEngine();
    root.innerHTML =
      '<div class="w-backdrop"><div class="w-modal" role="dialog" aria-modal="true" aria-label="플레이 시간 종료">' +
      '<div class="w-modal-head"><h2 class="w-modal-title">⏰ 오늘의 플레이 시간 종료!</h2></div>' +
      '<div class="w-modal-body"><div class="result-box">' +
      '<div class="result-big-ico">🌙</div>' +
      '<h3 class="result-headline">약속한 시간이 모두 지났어요!</h3>' +
      '<p style="margin:6px 0 14px;color:#475569;font-size:14px;font-weight:700;line-height:1.5;">눈을 잠시 쉬어 주세요. 시간을 더 늘리려면 부모님 설정에서 조정할 수 있어요.</p>' +
      '<button type="button" class="w-primary-btn is-blue" id="btn-timeup-parent" style="width:100%;">⚙️ 부모님 설정 (시간 조정)</button>' +
      '</div></div>' +
      '</div></div>';
    const pBtn = document.getElementById('btn-timeup-parent');
    if (pBtn) {
      pBtn.addEventListener('click', function () {
        timeUpModalShown = false;
        root.innerHTML = '';
        if (appMod.submodes && appMod.submodes.openParentSettingsFlow) {
          appMod.submodes.openParentSettingsFlow();
        }
      });
    }
  }

  function isTimeUpModalShown() {
    return timeUpModalShown;
  }

  function closeTimeUpModal() {
    timeUpModalShown = false;
  }

  appMod.hud = {
    showToast: showToast,
    formatMountainCompositionLabel: formatMountainCompositionLabel,
    getCachedMountainConfigSync: getCachedMountainConfigSync,
    syncAudioAndCameraFromState: syncAudioAndCameraFromState,
    closeWeaponDrawer: closeWeaponDrawer,
    isMonsterDungeonActive: isMonsterDungeonActive,
    renderWeaponSlot: renderWeaponSlot,
    renderWeaponDrawer: renderWeaponDrawer,
    syncHUD: syncHUD,
    syncPlayTimerHUD: syncPlayTimerHUD,
    openTimeUpModal: openTimeUpModal,
    isTimeUpModalShown: isTimeUpModalShown,
    closeTimeUpModal: closeTimeUpModal
  };
})(window);
