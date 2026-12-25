/* =========================================================
 * js/app.js · 올림포스 3D 수학 월드 메인 컨트롤러
 * - math-bank 프로필·클라우드 동기화 및 아이별 산 던전(연산/단원) 출제 연동
 * - 3D 라이브 클로즈업 파트너 포켓몬 돌봄 모드 연동
 * - 포켓몬 야외 놀이터(world3d mode='playground') 진입·편집·상호작용 완전 통합
 * - 백그라운드 진입 시 3D 엔진 완전 중지 및 1초 타이머 스킵 최적화
 * ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});

  let engine = null;
  let dungeonSession = null;
  let weaponDrawerOpen = false;
  let resetJoystickFn = function () {};
  let activePetCareCtrl = null;

  function showToast(msg) {
    const layer = document.getElementById('fx-toast-layer');
    if (!layer || !msg) return;
    const el = document.createElement('div');
    el.className = 'fx-toast';
    el.textContent = msg;
    layer.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 2600);
  }

  function closeLivePetCareIfOpen() {
    if (activePetCareCtrl && typeof activePetCareCtrl.close === 'function') {
      activePetCareCtrl.close(false);
    } else if (WorldApp.petCareUI && typeof WorldApp.petCareUI.closeActiveCare === 'function') {
      WorldApp.petCareUI.closeActiveCare();
    } else if (engine && engine.exitPetCareMode) {
      engine.exitPetCareMode();
    }
    activePetCareCtrl = null;
  }

  function unmountPlaygroundUIIfOpen() {
    if (WorldApp.playgroundUI && typeof WorldApp.playgroundUI.unmount === 'function') {
      WorldApp.playgroundUI.unmount();
    }
    const shell = document.getElementById('game-shell');
    if (shell) {
      shell.classList.remove('is-playground');
      shell.classList.remove('is-playground-build');
      shell.classList.remove('is-playground-arena');
    }
    const jumpBtn = document.getElementById('btn-jump');
    if (jumpBtn) {
      jumpBtn.classList.remove('is-arena-boost', 'is-cooldown');
      jumpBtn.setAttribute('aria-label', '점프');
      const ico = jumpBtn.querySelector('.jump-ico');
      const lbl = jumpBtn.querySelector('.jump-lbl');
      if (ico) ico.textContent = '⬆️';
      if (lbl) lbl.textContent = '점프';
    }
  }

  function makeMountainConfigSig(mCfg, scopeSig) {
    if (scopeSig && typeof scopeSig === 'string') return scopeSig;
    if (!mCfg || typeof mCfg !== 'object') return 'default';
    return [
      Number(mCfg.calcCount != null ? mCfg.calcCount : 7),
      Number(mCfg.unitCount != null ? mCfg.unitCount : 3),
      String(mCfg.calcSource || 'world_stage'),
      String(mCfg.calcStyle || 'mix'),
      (Array.isArray(mCfg.calcTopicIds) ? mCfg.calcTopicIds.slice().sort().join(',') : '')
    ].join('|');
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

  function persistDungeonSession() {
    if (!dungeonSession || dungeonSession.dungeonType === 'desert') return;
    if (engine) dungeonSession.nodesState = engine.exportNodesState();
    WorldApp.state.saveActiveDungeonForProfile(
      dungeonSession.profileId || WorldApp.state.getActiveProfileId(),
      dungeonSession
    );
  }

  function syncAudioAndCameraFromState() {
    const s = WorldApp.state.get();
    if (global.MythRPG && global.MythRPG.audio) {
      global.MythRPG.audio.setMuted(!!s.settings.muted);
    } else if (global.MathBank && global.MathBank.sound) {
      global.MathBank.sound.setMuted(!!s.settings.muted);
    }
    if (engine) engine.setCamClose(!!s.settings.camClose);
  }

  function pauseEngine() {
    resetJoystickFn();
    if (engine) engine.setPaused(true);
  }

  function closeWeaponDrawer() {
    if (!weaponDrawerOpen) return;
    weaponDrawerOpen = false;
    renderWeaponDrawer();
  }

  function isMonsterDungeonActive() {
    return !!(dungeonSession && dungeonSession.waveType && dungeonSession.waveType !== 'static');
  }

  function getWaveBannerLabel(theme, waveType) {
    if (waveType === 'iqA') return '🧠 아이큐 몬스터 군단';
    if (theme === 'desert') {
      if (waveType === 'greekB') return '⚙️ 올림포스 청동군';
      if (waveType === 'greekD') return '🔥 하데스 명계군';
      if (waveType === 'monsterA') return '🦎 모래 파충류·벌레군';
      if (waveType === 'monsterB') return '🏛️ 고대 유적 수호자군';
      return '';
    }
    if (waveType === 'greekA') return '🏛️ 크레타 미궁군';
    if (waveType === 'greekC') return '🦁 헤라클레스 12과업군';
    if (waveType === 'monsterA') return '🌿 숲속 정령군';
    if (waveType === 'monsterB') return '❄️ 설산 야수군';
    return '';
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
    const inAnyPlayground = inPlayground || inPlaygroundArena;

    const shell = document.getElementById('game-shell');
    if (shell) {
      shell.classList.toggle('is-playground', inAnyPlayground);
      shell.classList.toggle('is-playground-arena', inPlaygroundArena);
      if (!inPlayground) shell.classList.remove('is-playground-build');
    }

    document.getElementById('btn-return-hub').classList.toggle('is-hidden', inPlaygroundArena || !(inDungeon || inArcade || inPokemon || inPlayground));
    document.getElementById('hud-dungeon-progress').classList.toggle('is-hidden', !inDungeon);
    const stagePill = document.getElementById('hud-stage-pill');
    if (stagePill) stagePill.classList.toggle('is-hidden', inArcade || inPokemon || inAnyPlayground);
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
      const showDex = !inDungeon && !inArcade && !inAnyPlayground;
      pkDexBtn.classList.toggle('is-hidden', !showDex);
      const pk = WorldApp.state.getPokemonState();
      const cntEl = document.getElementById('hud-dex-count');
      if (cntEl) cntEl.textContent = String(Object.keys(pk.cards || {}).length);
    }

    const mergeBtn = document.getElementById('btn-open-merge-rpg');
    if (mergeBtn) mergeBtn.classList.toggle('is-hidden', inDungeon || inArcade || inPokemon || inAnyPlayground);

    const dailyRow = document.getElementById('hud-merge-daily-row');
    if (dailyRow) {
      dailyRow.classList.toggle('is-hidden', inArcade || inAnyPlayground);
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
    const showBoxes = !inArcade && !inPokemon && !inAnyPlayground && s.pendingBoxes > 0;
    boxBtn.classList.toggle('is-hidden', !showBoxes);
    document.getElementById('hud-box-count').textContent = String(s.pendingBoxes);

    renderWeaponSlot();
    renderWeaponDrawer();
  }

  let launchingMountain = false;

  function launchMountainStage(stageIndex, resumeSaved) {
    if (launchingMountain) return;
    closeLivePetCareIfOpen();
    unmountPlaygroundUIIfOpen();
    launchingMountain = true;
    weaponDrawerOpen = false;
    resetJoystickFn();

    const syncP = (WorldApp.bankBridge && typeof WorldApp.bankBridge.syncFromCloudWithTimeout === 'function')
      ? WorldApp.bankBridge.syncFromCloudWithTimeout(true, 1800)
      : Promise.resolve();

    syncP.then(function () {
      const pid = WorldApp.state.getActiveProfileId();
      const g = WorldApp.state.getGrade();
      const bankGrade = WorldApp.state.getBankGrade ? WorldApp.state.getBankGrade() : g;
      const hits = WorldApp.state.getWeaponMiningHits();
      const saved = WorldApp.state.getActiveDungeon();

      const cfgPromise = (WorldApp.bankBridge && typeof WorldApp.bankBridge.getMountainConfig === 'function')
        ? WorldApp.bankBridge.getMountainConfig(pid)
        : Promise.resolve({ calcCount: 7, unitCount: 3, calcSource: 'world_stage', calcTopicIds: [], calcStyle: 'mix' });

      const sigPromise = (WorldApp.bankBridge && typeof WorldApp.bankBridge.getScopeSignature === 'function')
        ? WorldApp.bankBridge.getScopeSignature(pid, bankGrade)
        : Promise.resolve('');

      return Promise.all([cfgPromise, sigPromise]).then(function (pair) {
        const mCfg = pair[0];
        const scopeSig = pair[1];
        const cfgSig = makeMountainConfigSig(mCfg, scopeSig);
        const savedBankGrade = Number((saved && (saved.bankGrade || saved.grade)) || 0);
        const scopeChanged = !!(saved && saved.configSig && saved.configSig !== cfgSig);

        const canResume = resumeSaved &&
          saved &&
          saved.grade === g &&
          savedBankGrade === bankGrade &&
          Array.isArray(saved.questions) &&
          saved.questions.length > 0 &&
          saved.configSig === cfgSig;

        if (canResume) {
          const savedWaveType = saved.waveType || 'static';
          dungeonSession = saved;
          dungeonSession.profileId = pid;
          dungeonSession.dungeonType = 'mountain';
          dungeonSession.waveType = savedWaveType;
          dungeonSession.solvedMap = dungeonSession.solvedMap || {};
          dungeonSession.wrongMap = dungeonSession.wrongMap || {};
          engine.enterMountainDungeon(saved.questions.length, hits, saved.nodesState || null, savedWaveType);
          engine.setPaused(false);
          syncHUD();
          const solvedCnt = Object.keys(dungeonSession.solvedMap).length;
          const waveLabel = getWaveBannerLabel('mountain', savedWaveType);
          showToast((waveLabel ? (waveLabel + ' 이어하기! ') : '⛰️ 산 던전 이어하기! ') + '(' + solvedCnt + ' / ' + saved.questions.length + ')');
          return;
        }

        const targetIdx = Math.max(0, Math.floor(Number(stageIndex) || 0));
        if (WorldApp.state.setGradeStageIndex) WorldApp.state.setGradeStageIndex(g, targetIdx);
        const waveType = WorldApp.state.getDungeonWaveType ? WorldApp.state.getDungeonWaveType('mountain') : 'static';

        const mixFn = (WorldApp.stages && WorldApp.stages.generateMixedMountainDungeon)
          ? WorldApp.stages.generateMixedMountainDungeon({
              grade: g,
              bankGrade: bankGrade,
              stageIndex: targetIdx,
              childId: pid,
              mountainConfig: mCfg
            })
          : Promise.resolve(WorldApp.stages.generateDungeonQuestions(g, targetIdx, 10));

        return mixFn.then(function (gen) {
          if (!gen || !Array.isArray(gen.questions) || gen.questions.length === 0) {
            WorldApp.state.clearActiveDungeon();
            if (engine) engine.setPaused(false);
            syncHUD();
            showToast('⚠️ 문제은행 [DB·연동]에서 ' + bankGrade + '학년 출제 단원을 1개 이상 켜 주세요!');
            return;
          }

          dungeonSession = {
            profileId: pid,
            dungeonType: 'mountain',
            waveType: waveType,
            grade: g,
            bankGrade: bankGrade,
            stageIndex: targetIdx,
            stage: gen.stage,
            calcCount: gen.calcCount != null ? gen.calcCount : mCfg.calcCount,
            unitCount: gen.unitCount != null ? gen.unitCount : mCfg.unitCount,
            calcSource: gen.calcSource || mCfg.calcSource || 'world_stage',
            calcTopicIds: gen.calcTopicIds || mCfg.calcTopicIds || [],
            configSig: cfgSig,
            questions: gen.questions,
            nodesState: null,
            solvedMap: {},
            wrongMap: {},
            firstTryCount: 0,
            earnedCash: 0,
            createdAt: Date.now()
          };

          engine.enterMountainDungeon(gen.questions.length, hits, null, waveType);
          engine.setPaused(false);
          persistDungeonSession();
          syncHUD();
          const waveLabel = getWaveBannerLabel('mountain', waveType);
          const compLabel = formatMountainCompositionLabel(dungeonSession.calcCount, dungeonSession.unitCount, dungeonSession.calcSource);
          const topicCnt = Array.isArray(dungeonSession.calcTopicIds) ? dungeonSession.calcTopicIds.length : 0;
          const topicNote = (dungeonSession.calcSource === 'bank_custom' && dungeonSession.calcCount > 0 && topicCnt > 0)
            ? (' · 연산 ' + topicCnt + '유형')
            : '';
          if (gen.unitFallbackToCalc) {
            showToast('⚠️ 활성 단원이 없어 연산 문제로 출제했어요! (문제은행 DB·연동 확인)');
          } else if (dungeonSession.calcSource === 'bank_custom' && dungeonSession.calcCount > 0 && topicCnt === 0) {
            const pName = (WorldApp.state && WorldApp.state.getProfileName) ? WorldApp.state.getProfileName() : '현재 아이';
            showToast('⚠️ ' + pName + '의 선택 연산이 없어 기본 1단계로 출제했어요! (DB·연동 확인)');
          } else if (scopeChanged) {
            showToast('🔄 문제은행 새 설정 반영! ' + compLabel + topicNote + ' 시작!');
          } else {
            showToast(waveLabel
              ? (waveLabel + ' 등장! ' + compLabel + topicNote + ' (' + gen.questions.length + '마리)')
              : ('⛰️ 산 던전 (' + compLabel + topicNote + ') 시작!'));
          }
        });
      });
    }).catch(function () {
      if (engine) engine.setPaused(false);
      showToast('⚠️ 산 던전을 준비하는 중 오류가 발생했어요. 다시 시도해 주세요.');
    }).finally(function () {
      launchingMountain = false;
    });
  }

  function openHiddenMountainStageSelect() {
    closeWeaponDrawer();
    pauseEngine();
    const g = WorldApp.state.getGrade();
    const saved = WorldApp.state.getActiveDungeon();
    WorldApp.quiz.openMountainStageSelectModal({
      grade: g,
      savedDungeon: saved,
      onResumeDungeon: function () { launchMountainStage(saved ? saved.stageIndex : 0, true); },
      onSelectStage: function (idx) { launchMountainStage(idx, false); },
      onClose: function () { engine.setPaused(false); syncHUD(); }
    });
  }

  function startOrResumeMountainDungeon() {
    const g = WorldApp.state.getGrade();
    const s = WorldApp.state.get();
    const saved = WorldApp.state.getActiveDungeon();
    if (saved && saved.grade === g && Array.isArray(saved.questions) && saved.questions.length > 0) {
      launchMountainStage(saved.stageIndex, true);
    } else {
      launchMountainStage(s.stageIndex || 0, false);
    }
  }

  function openRecordBoard() {
    closeLivePetCareIfOpen();
    closeWeaponDrawer();
    pauseEngine();
    let curBoardGrade = WorldApp.state.getGrade();
    function showBoard() {
      WorldApp.quiz.openRecordBoardModal({
        grade: curBoardGrade,
        onChallenge: function (stageIdx, selectedGrade) {
          const runGrade = selectedGrade === 2 ? 2 : (selectedGrade === 1 ? 1 : curBoardGrade);
          curBoardGrade = runGrade;
          WorldApp.quiz.openTimeAttackModal({
            grade: runGrade,
            stageIndex: stageIdx,
            onFinished: function (res) {
              if (res && (res.resultType === 'first' || res.resultType === 'record') && WorldApp.state && WorldApp.state.grantBerries) {
                WorldApp.state.grantBerries(0, 1);
                showToast('🌟 신기록 보너스! 황금 열매 +1!');
              }
              syncHUD();
            },
            onBackToBoard: function () { syncHUD(); showBoard(); },
            onClose: function () { engine.setPaused(false); syncHUD(); }
          });
        },
        onClose: function () { engine.setPaused(false); syncHUD(); }
      });
    }
    showBoard();
  }

  function buildSharedDeckCtx(pid, seenIds) {
    const desertCfg = (WorldApp.state && typeof WorldApp.state.getDesertConfig === 'function')
      ? WorldApp.state.getDesertConfig(pid)
      : null;
    const wrongWords = (WorldApp.state && typeof WorldApp.state.getWrongWords === 'function')
      ? WorldApp.state.getWrongWords(pid)
      : [];
    const ctx = {
      profileId: pid,
      seenIds: Array.isArray(seenIds) ? seenIds : [],
      wrongWords: Array.isArray(wrongWords) ? wrongWords : []
    };
    if (desertCfg && typeof desertCfg === 'object') {
      if (desertCfg.quotas) ctx.quotas = desertCfg.quotas;
      if (desertCfg.levelsBySubject) ctx.levels = desertCfg.levelsBySubject;
      if (desertCfg.englishFilter) ctx.english = desertCfg.englishFilter;
    }
    return ctx;
  }

  function startDesertDungeon() {
    if (!WorldApp.desertBank) {
      showToast('🏜️ 사막 문제 은행을 불러오는 중이에요!');
      return;
    }
    closeLivePetCareIfOpen();
    unmountPlaygroundUIIfOpen();
    weaponDrawerOpen = false;
    resetJoystickFn();
    const pid = WorldApp.state.getActiveProfileId();
    const g = WorldApp.state.getGrade();
    const hits = WorldApp.state.getWeaponMiningHits();
    const seenIds = WorldApp.state.getDesertSeenIds();
    const waveType = WorldApp.state.getDungeonWaveType ? WorldApp.state.getDungeonWaveType('desert') : 'static';

    const syncP = (WorldApp.bankBridge && typeof WorldApp.bankBridge.syncFromCloudWithTimeout === 'function')
      ? WorldApp.bankBridge.syncFromCloudWithTimeout(true, 1800).catch(function () {})
      : Promise.resolve();

    syncP.then(function () {
      if (typeof WorldApp.desertBank.pickFromSharedDeck === 'function') {
        return WorldApp.desertBank.pickFromSharedDeck(
          WorldApp.state.DUNGEON_QUESTION_COUNT,
          buildSharedDeckCtx(pid, seenIds)
        );
      }
      return WorldApp.desertBank.pickQuestions(WorldApp.state.DUNGEON_QUESTION_COUNT, seenIds, { profileId: pid, wordCount: 3 });
    })
      .then(function (picked) {
        const qs = picked.questions || [];
        if (!qs.length) {
          showToast('🏜️ 출제할 사막 문제가 없어요.');
          return;
        }
        WorldApp.state.recordDesertSeenIds(qs.map(function (q) { return q.id; }), picked.resetSeen);
        dungeonSession = {
          profileId: pid,
          dungeonType: 'desert',
          waveType: waveType,
          grade: g,
          questions: qs,
          nodesState: null,
          solvedMap: {},
          wrongMap: {},
          firstTryCount: 0,
          earnedCash: 0,
          createdAt: Date.now()
        };
        engine.enterDesertDungeon(qs.length, hits, waveType);
        syncHUD();
        const waveLabel = getWaveBannerLabel('desert', waveType);
        showToast(waveLabel
          ? (waveLabel + ' 등장! 사막 던전 ' + qs.length + '마리')
          : ('🏜️ 사막 던전 ' + qs.length + '문제 시작!'));
      })
      .catch(function () {
        showToast('⚠️ 사막 문제 파일을 불러오지 못했어요. 다시 시도해 주세요.');
      });
  }

  function finishDesertDungeon() {
    if (!dungeonSession || dungeonSession.dungeonType !== 'desert') return;
    closeWeaponDrawer();
    pauseEngine();
    const total = dungeonSession.questions.length;
    const correctCount = dungeonSession.firstTryCount;
    const earned = dungeonSession.earnedCash;

    WorldApp.state.applyDesertClear(correctCount, total);
    if (WorldApp.state && WorldApp.state.grantBerries) {
      WorldApp.state.grantBerries(0, 1);
      showToast('🌟 사막 완주 보너스! 황금 열매 +1!');
    }
    if (WorldApp.mergeRpg && WorldApp.mergeRpg.recordDungeonClear) {
      const mr = WorldApp.mergeRpg.recordDungeonClear('desert', { correctCount: correctCount });
      if (mr && mr.ticketGain) showToast('🎟️ 사막 첫 클리어 보상! 소환권 +' + mr.ticketGain + '장');
    }
    if (global.MathBank && global.MathBank.sound) {
      global.MathBank.sound.playVictory();
      global.MathBank.sound.burstConfetti(32);
    }

    dungeonSession = null;
    syncHUD();

    WorldApp.quiz.openDesertClearModal(
      { correctCount: correctCount, totalQuestions: total, earnedCash: earned },
      function onRetry() { engine.setPaused(false); startDesertDungeon(); },
      function onGoHub() { engine.returnToHub(); engine.setPaused(false); syncHUD(); }
    );
  }

  function returnToHub() {
    closeLivePetCareIfOpen();
    unmountPlaygroundUIIfOpen();
    weaponDrawerOpen = false;
    resetJoystickFn();
    const wasArcade = !!(engine && engine.isInArcade && engine.isInArcade());
    const wasPlayground = !!(engine && engine.isInPlayground && engine.isInPlayground());
    const wasDesert = !!(dungeonSession && dungeonSession.dungeonType === 'desert');
    if (dungeonSession && !wasDesert) persistDungeonSession();
    dungeonSession = null;
    engine.returnToHub();
    syncHUD();
    showToast((wasDesert || wasArcade || wasPlayground) ? '🏝️ 메인 섬으로 돌아왔어요!' : '🏝️ 진행을 저장하고 메인 섬으로 돌아왔어요!');
  }

  function enterPlayground() {
    if (!engine || typeof engine.enterPlayground !== 'function') {
      showToast('🎡 포켓몬 놀이터를 준비 중이에요! 잠시 후 다시 눌러 주세요.');
      return;
    }
    closeLivePetCareIfOpen();
    closeWeaponDrawer();
    resetJoystickFn();
    if (dungeonSession) {
      if (dungeonSession.dungeonType !== 'desert') persistDungeonSession();
      dungeonSession = null;
    }

    engine.setSuspended(false);
    engine.setPaused(false);
    engine.enterPlayground();

    if (WorldApp.playgroundUI && typeof WorldApp.playgroundUI.mount === 'function') {
      WorldApp.playgroundUI.mount({
        engine: engine,
        onExit: exitPlayground,
        onToast: showToast,
        onCashChanged: syncHUD
      });
    }
    syncHUD();
    showToast('🎡 포켓몬 야외 놀이터에 입장했어요!');
  }

  function exitPlayground() {
    returnToHub();
  }

  function openDungeonQuiz(nodeIndex) {
    if (!dungeonSession || dungeonSession.solvedMap[nodeIndex]) return;
    closeWeaponDrawer();
    pauseEngine();

    const q = dungeonSession.questions[nodeIndex];
    const rockNo = Object.keys(dungeonSession.solvedMap).length + 1;
    const totalRocks = dungeonSession.questions.length;

    if (dungeonSession.dungeonType === 'desert') {
      WorldApp.quiz.openDesertQuestionModal({
        question: q,
        rockNo: rockNo,
        totalRocks: totalRocks,
        onFinished: function (res) {
          engine.setPaused(false);
          if (!dungeonSession) return;
          dungeonSession.solvedMap[nodeIndex] = true;
          const isEngQ = q.kind === 'english' || q.type === 'english_choice' || q.type === 'en_to_ko' || q.type === 'ko_to_en' || q.type === 'sentence_blank';
          const targetWord = q.word || (q.wordType === 'en_to_ko' ? q.question : '');
          if (isEngQ && targetWord && WorldApp.state && typeof WorldApp.state.recordWordResult === 'function') {
            WorldApp.state.recordWordResult(targetWord, !!(res && res.correct));
          }
          if (res && res.correct) {
            dungeonSession.firstTryCount += 1;
            const unitCash = Number(q.cashReward) || (q.kind === 'english' ? 10 : 5);
            const reward = WorldApp.state.calcQuestionCash(unitCash);
            WorldApp.state.addCash(reward.total);
            dungeonSession.earnedCash += reward.total;
            if (isEngQ && WorldApp.mergeRpg && WorldApp.mergeRpg.recordDungeonClear) {
              const mr = WorldApp.mergeRpg.recordDungeonClear('english_word', { wordsCount: 1 });
              if (mr && mr.ticketGain) {
                showToast('💰 +' + reward.total + 'C · 🎟️ 오늘 영단어 소환권 +' + mr.ticketGain + '장!');
              } else {
                showToast('💰 +' + reward.total + ' 캐쉬 획득!');
              }
            } else {
              showToast('💰 +' + reward.total + ' 캐쉬 획득!');
            }
            if (WorldApp.state && WorldApp.state.recordQuizAnswerForBerries) {
              const br = WorldApp.state.recordQuizAnswerForBerries(1);
              if (br && br.earnedBerries > 0) showToast('🍎 5문제 돌파! 열매 +' + br.earnedBerries + ' 획득!');
            }
          }
          engine.completeMineNode(nodeIndex);
          syncHUD();
          if (Object.keys(dungeonSession.solvedMap).length >= dungeonSession.questions.length) {
            setTimeout(finishDesertDungeon, 420);
          }
        },
        onCancel: function () { engine.setPaused(false); }
      });
      return;
    }

    dungeonSession.wrongMap = dungeonSession.wrongMap || {};
    WorldApp.quiz.openQuestionModal({
      question: q,
      stage: dungeonSession.stage,
      rockNo: rockNo,
      totalRocks: totalRocks,
      alreadyWrong: !!dungeonSession.wrongMap[nodeIndex],
      onOpenStageSelect: openHiddenMountainStageSelect,
      onWrong: function () {
        if (!dungeonSession) return;
        dungeonSession.wrongMap = dungeonSession.wrongMap || {};
        dungeonSession.wrongMap[nodeIndex] = true;
        persistDungeonSession();
      },
      onSolved: function (res) {
        engine.setPaused(false);
        dungeonSession.solvedMap[nodeIndex] = true;
        if (res.firstTry && !dungeonSession.wrongMap[nodeIndex]) dungeonSession.firstTryCount += 1;
        const mtnCash = Number(q.cashReward) || (q.kind === 'unit' ? 10 : 5);
        const reward = WorldApp.state.calcQuestionCash(mtnCash);
        WorldApp.state.addCash(reward.total);
        dungeonSession.earnedCash += reward.total;
        engine.completeMineNode(nodeIndex);
        persistDungeonSession();
        syncHUD();
        showToast('💰 +' + reward.total + ' 캐쉬 획득!');
        if (WorldApp.state && WorldApp.state.recordQuizAnswerForBerries) {
          const br = WorldApp.state.recordQuizAnswerForBerries(1);
          if (br && br.earnedBerries > 0) showToast('🍎 5문제 돌파! 열매 +' + br.earnedBerries + ' 획득!');
        }
      },
      onCancel: function () { engine.setPaused(false); }
    });
  }

  function openSummitChest() {
    if (!dungeonSession) return;
    closeWeaponDrawer();
    pauseEngine();
    const total = dungeonSession.questions.length;
    const firstTry = dungeonSession.firstTryCount;
    const earned = dungeonSession.earnedCash;
    const compLabel = formatMountainCompositionLabel(
      dungeonSession.calcCount != null ? dungeonSession.calcCount : 7,
      dungeonSession.unitCount != null ? dungeonSession.unitCount : 3,
      dungeonSession.calcSource || 'world_stage'
    );
    const customTitle = (dungeonSession.calcSource === 'bank_custom' || dungeonSession.calcCount === 0)
      ? ('산 던전 · ' + compLabel)
      : '';

    if (WorldApp.bankBridge && WorldApp.bankBridge.reportMountainClear) {
      WorldApp.bankBridge.reportMountainClear(dungeonSession);
    }
    const clearInfo = WorldApp.state.applyDungeonClear(firstTry, total, dungeonSession.stageIndex);
    if (WorldApp.state && WorldApp.state.grantBerries) {
      const bonusNormal = clearInfo.stars >= 5 ? 1 : 0;
      WorldApp.state.grantBerries(bonusNormal, 1);
      showToast(bonusNormal > 0 ? '🌟 산 던전 만점 완주! 황금 열매 +1 · 일반 열매 +1!' : '🌟 산 던전 완주 보너스! 황금 열매 +1!');
    }
    if (WorldApp.mergeRpg && WorldApp.mergeRpg.recordDungeonClear) {
      const mr = WorldApp.mergeRpg.recordDungeonClear('mountain', { correctCount: firstTry, promoted: false });
      if (mr && mr.ticketGain) showToast('🎟️ 산 첫 클리어 보상! 소환권 +' + mr.ticketGain + '장');
    }
    if (global.MathBank && global.MathBank.sound) {
      global.MathBank.sound.playVictory();
      global.MathBank.sound.burstConfetti(clearInfo.stars >= 4 ? 42 : 24);
    }

    dungeonSession = null;
    syncHUD();

    WorldApp.quiz.openClearSummaryModal(
      Object.assign({}, clearInfo, {
        firstTryCorrect: firstTry,
        totalQuestions: total,
        earnedCash: earned,
        compositionLabel: compLabel,
        customTitle: customTitle
      }),
      function onOpenBox() { engine.returnToHub(); syncHUD(); openGacha(); },
      function onGoHub() { engine.returnToHub(); engine.setPaused(false); syncHUD(); },
      function onNextStage(nextIdx) { launchMountainStage(nextIdx, false); },
      function onRetrySame(sameIdx) { launchMountainStage(sameIdx, false); }
    );
  }

  function openShop() {
    closeLivePetCareIfOpen();
    closeWeaponDrawer();
    pauseEngine();
    WorldApp.shop.openShopModal({
      onChanged: function (slot) {
        engine.refreshHero(WorldApp.state.get().equipped, slot);
        if (slot === 'weapon') engine.updateWeaponMiningPower(WorldApp.state.getWeaponMiningHits());
        syncHUD();
      },
      onClosed: function () { engine.setPaused(false); syncHUD(); }
    });
  }

  function openGacha() {
    closeLivePetCareIfOpen();
    closeWeaponDrawer();
    pauseEngine();
    WorldApp.shop.openGachaModal({
      onChanged: function (slot) {
        engine.refreshHero(WorldApp.state.get().equipped, slot);
        if (slot === 'weapon') engine.updateWeaponMiningPower(WorldApp.state.getWeaponMiningHits());
        syncHUD();
      },
      onClosed: function () { engine.setPaused(false); syncHUD(); }
    });
  }

  function openMergeRpg() {
    if (!WorldApp.mergeRpg || typeof WorldApp.mergeRpg.mount !== 'function') {
      showToast('⚔️ 영웅 합체 경기장을 불러오는 중이에요! 잠시 후 다시 눌러 주세요.');
      return;
    }
    closeLivePetCareIfOpen();
    unmountPlaygroundUIIfOpen();
    closeWeaponDrawer();
    resetJoystickFn();
    if (engine && engine.setSuspended) engine.setSuspended(true);
    else pauseEngine();

    const s = WorldApp.state.get();
    WorldApp.mergeRpg.mount({
      profileId: WorldApp.state.getActiveProfileId(),
      parentEl: document.body,
      cashAdapter: {
        getCash: function () { return WorldApp.state.get().cash; },
        addCash: function (amt) { return WorldApp.state.addCash(amt); },
        spendCash: function (amt) { return WorldApp.state.spendCash(amt); }
      },
      muted: !!(s.settings && s.settings.muted),
      onExit: function () {
        WorldApp.state.sync3DUnequipRuntime();
        if (engine) {
          if (engine.setSuspended) engine.setSuspended(false);
          engine.setPaused(false);
          engine.refreshHero(WorldApp.state.get().equipped, null);
        }
        syncHUD();
      }
    });
  }

  function startArcadeGame(gameId) {
    closeLivePetCareIfOpen();
    unmountPlaygroundUIIfOpen();
    closeWeaponDrawer();
    resetJoystickFn();
    dungeonSession = null;
    if (engine && engine.enterArcadeGame) engine.enterArcadeGame(gameId);
    syncHUD();
  }

  function openArcadeLobby() {
    if (!WorldApp.arcadeUI) {
      showToast('🎮 신전 게임장을 불러오는 중이에요!');
      return;
    }
    closeLivePetCareIfOpen();
    closeWeaponDrawer();
    pauseEngine();
    WorldApp.arcadeUI.openLobbyModal({
      onSelectGame: function (gid) { startArcadeGame(gid); },
      onClosed: function () { engine.setPaused(false); syncHUD(); }
    });
  }

  function handleArcadeHud(info) {
    if (!info) return;
    const nm = document.getElementById('hud-arcade-name');
    const tm = document.getElementById('hud-arcade-time');
    const sc = document.getElementById('hud-arcade-score');
    if (nm) nm.textContent = (info.icon || '🎮') + ' ' + (info.name || '게임장');
    if (tm) tm.textContent = String(info.timeLeft);
    if (sc) sc.textContent = String(info.score);
  }

  function handleArcadeFinish(result) {
    closeWeaponDrawer();
    pauseEngine();
    if (!WorldApp.arcadeUI) { returnToHub(); engine.setPaused(false); return; }
    WorldApp.arcadeUI.openResultModal(result, {
      onReplay: function (gid) { startArcadeGame(gid); },
      onLobby: function () { engine.returnToHub(); syncHUD(); openArcadeLobby(); },
      onHub: function () { engine.returnToHub(); engine.setPaused(false); syncHUD(); }
    });
    syncHUD();
  }

  function pickPokemonSoccerQuestions(count) {
    if (!WorldApp.desertBank) return Promise.resolve([]);
    const pid = WorldApp.state.getActiveProfileId();
    const seenIds = WorldApp.state.getDesertSeenIds ? WorldApp.state.getDesertSeenIds() : [];
    const req = typeof WorldApp.desertBank.pickFromSharedDeck === 'function'
      ? WorldApp.desertBank.pickFromSharedDeck(count, buildSharedDeckCtx(pid, seenIds))
      : (typeof WorldApp.desertBank.pickQuestions === 'function'
        ? WorldApp.desertBank.pickQuestions(count, seenIds, { profileId: pid, wordCount: 2 })
        : Promise.resolve({ questions: [] }));
    return Promise.resolve(req).then(function (picked) {
      const qs = Array.isArray(picked) ? picked : ((picked && picked.questions) || []);
      if (qs.length && WorldApp.state.recordDesertSeenIds) {
        WorldApp.state.recordDesertSeenIds(qs.map(function (q) { return q.id; }), !!(picked && picked.resetSeen));
      }
      return qs.slice(0, count);
    }).catch(function () {
      return [];
    });
  }

  function isPokemonTurnComplete(cyc) {
    if (!cyc) return false;
    const doneKeys = Array.isArray(cyc.keysCollected) ? cyc.keysCollected.filter(Boolean).length : 0;
    const doneSoccer = Array.isArray(cyc.soccerSolved) ? cyc.soccerSolved.filter(Boolean).length : 0;
    return doneKeys >= 3 && !!cyc.battleCleared && doneSoccer >= 6;
  }

  function openPokemonTurnCompleteModal(cyc) {
    const root = document.getElementById('world-modal-root');
    if (!root) return;
    closeWeaponDrawer();
    pauseEngine();
    const wordText = (cyc && cyc.word) ? String(cyc.word) : '';
    const soccerCorrect = (cyc && typeof cyc.soccerCorrectCount === 'number') ? cyc.soccerCorrectCount : 6;
    root.innerHTML =
      '<div class="w-backdrop">' +
      '<div class="w-modal" role="dialog" aria-modal="true" aria-label="포켓몬 축구장 10문제 턴 완료">' +
      '<div class="w-modal-head desert-head" style="background:linear-gradient(135deg,#059669,#10B981);">' +
      '<h2 class="w-modal-title">⚽ 포켓몬 축구장 10문제 턴 완료!</h2>' +
      '</div>' +
      '<div class="w-modal-body">' +
      '<div class="result-box">' +
      '<div class="result-big-ico">🏆</div>' +
      '<h3 class="result-headline">10 / 10 문제 모두 완료!</h3>' +
      (wordText ? '<p style="margin:0 0 10px;font-weight:800;color:#065F46;">오늘의 영단어: ' + wordText + '</p>' : '') +
      '<div class="result-stat-grid">' +
      '<div class="result-stat-card"><div class="result-stat-label">포켓몬 배틀</div><div class="result-stat-val">🔑 3/3 · 🔴 완료</div></div>' +
      '<div class="result-stat-card"><div class="result-stat-label">축구공 퀴즈</div><div class="result-stat-val">⚽ 6/6 (정답 ' + soccerCorrect + ')</div></div>' +
      '<div class="result-stat-card" style="grid-column:1 / -1;"><div class="result-stat-label">턴 완료 보너스</div><div class="result-stat-val">💰 +30C</div></div>' +
      '</div>' +
      '<button type="button" class="w-primary-btn" id="pk-turn-next" style="width:100%;">✨ 다음 라운드(새 10문제)</button>' +
      '<button type="button" class="w-primary-btn is-blue" id="pk-turn-hub" style="width:100%;">🏝️ 메인 섬으로</button>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '</div>';

    document.getElementById('pk-turn-next').addEventListener('click', function () {
      root.innerHTML = '';
      if (engine) engine.setPaused(false);
      startNextPokemonWordCycle();
    });
    document.getElementById('pk-turn-hub').addEventListener('click', function () {
      root.innerHTML = '';
      if (engine) engine.setPaused(false);
      returnToHub();
    });
  }

  function checkPokemonTurnComplete(cyc) {
    if (!isPokemonTurnComplete(cyc)) return false;
    if (!cyc.turnRewarded) {
      cyc.turnRewarded = true;
      WorldApp.state.savePokemonCycle(cyc);
      WorldApp.state.addCash(30);
      if (global.MathBank && global.MathBank.sound) {
        global.MathBank.sound.playVictory();
        global.MathBank.sound.burstConfetti(36);
      }
      syncHUD();
    }
    setTimeout(function () {
      openPokemonTurnCompleteModal(cyc);
    }, 360);
    return true;
  }

  function ensureActivePokemonCycle(forceNext) {
    const dex = WorldApp.pokemonDex;
    if (!dex) return Promise.resolve(null);
    const grade = WorldApp.state.getGrade();
    const pk = WorldApp.state.getPokemonState();
    let cyc = pk.activeCycle;
    const needNew = forceNext || !cyc || cyc.grade !== grade || !cyc.wordObj || !cyc.word;

    if (needNew) {
      let curIdx = (pk.wordCursorByGrade && typeof pk.wordCursorByGrade[grade] === 'number') ? pk.wordCursorByGrade[grade] : 0;
      if (forceNext) { curIdx += 1; WorldApp.state.advancePokemonWordCursor(grade, curIdx); }
      const picked = dex.getWordForCursor(grade, curIdx);
      const wild = dex.pickWildPokemon(pk.cards);
      return pickPokemonSoccerQuestions(6).then(function (soccerQs) {
        cyc = {
          grade: grade,
          cursorIdx: picked.cursorIdx,
          word: picked.word.word,
          wordObj: picked.word,
          keysCollected: [false, false, false],
          soccerQuestions: soccerQs,
          soccerSolved: [false, false, false, false, false, false],
          soccerCorrectCount: 0,
          wildPokemonId: wild.id,
          battleProgress: { step4Done: false, step6Done: false },
          battleCleared: false,
          turnRewarded: false
        };
        WorldApp.state.savePokemonCycle(cyc);
        return cyc;
      });
    }

    const needMigrateQs = !Array.isArray(cyc.soccerQuestions) || cyc.soccerQuestions.length < 6;
    if (needMigrateQs) {
      return pickPokemonSoccerQuestions(6).then(function (soccerQs) {
        cyc.soccerQuestions = soccerQs;
        if (!Array.isArray(cyc.soccerSolved) || cyc.soccerSolved.length !== 6) {
          cyc.soccerSolved = [false, false, false, false, false, false];
        }
        if (typeof cyc.soccerCorrectCount !== 'number') cyc.soccerCorrectCount = 0;
        if (cyc.outerKeysCollected) delete cyc.outerKeysCollected;
        WorldApp.state.savePokemonCycle(cyc);
        return cyc;
      });
    }

    if (!Array.isArray(cyc.soccerSolved) || cyc.soccerSolved.length !== 6 || cyc.outerKeysCollected) {
      if (!Array.isArray(cyc.soccerSolved) || cyc.soccerSolved.length !== 6) {
        cyc.soccerSolved = [false, false, false, false, false, false];
      }
      if (cyc.outerKeysCollected) delete cyc.outerKeysCollected;
      WorldApp.state.savePokemonCycle(cyc);
    }
    return Promise.resolve(cyc);
  }

  function enterPokemonStadium() {
    if (!WorldApp.pokemonDex || !WorldApp.pokemonBattle) {
      showToast('⚽ 포켓몬 배틀 모듈을 불러오는 중이에요! 잠시 후 다시 눌러 주세요.');
      return;
    }
    closeLivePetCareIfOpen();
    unmountPlaygroundUIIfOpen();
    weaponDrawerOpen = false;
    resetJoystickFn();
    WorldApp.pokemonDex.ensureWordBankReady()
      .then(function () { return ensureActivePokemonCycle(false); })
      .then(function (cyc) {
        if (!cyc) return;
        engine.enterPokemonStadium(cyc);
        syncHUD();
        const g = WorldApp.state.getGrade();
        const trackLbl = g === 1 ? '1학년 파닉스' : '2학년 주제별';
        const doneCnt = (cyc.keysCollected || []).filter(Boolean).length;
        showToast(doneCnt >= 3
          ? ('⚽ 축구장 입장! 포켓몬볼 배틀과 축구공 퀴즈로 10문제를 완성하자! (' + trackLbl + ')')
          : ('⚽ ' + trackLbl + ' 축구장 입장! 황금 열쇠 3개 + 축구공 6개를 모아 보자!'));
      });
  }

  function startNextPokemonWordCycle() {
    if (!WorldApp.pokemonDex) return;
    ensureActivePokemonCycle(true).then(function (cyc) {
      if (!cyc) return;
      if (engine && engine.isInPokemonStadium && engine.isInPokemonStadium()) {
        engine.syncPokemonStadium(cyc);
        engine.resetPlayerPos(0, 0, 8.6);
      }
      syncHUD();
      showToast('✨ 새 10문제 라운드 시작! 황금 열쇠 3개와 축구공 6개를 풀어 보자!');
    });
  }

  function openPokemonDex() {
    if (!WorldApp.pokemonDex) { showToast('📖 포켓몬 도감을 불러오는 중이에요!'); return; }
    closeLivePetCareIfOpen();
    closeWeaponDrawer();
    pauseEngine();
    WorldApp.pokemonDex.openDexModal({
      onPartnerChanged: function (p) {
        if (engine && engine.refreshHubPets) engine.refreshHubPets();
        syncHUD();
        if (p) showToast('⭐ ' + p.name + '을(를) 내 파트너 포켓몬으로 정했어!');
      },
      onClosed: function () { engine.setPaused(false); syncHUD(); }
    });
  }

  function handlePokemonInteract(target) {
    if (!target || !WorldApp.pokemonBattle || !WorldApp.pokemonDex) return;
    ensureActivePokemonCycle(false).then(function (cyc) {
      if (!cyc) return;
      const doneMain = (cyc.keysCollected || []).filter(Boolean).length;

      if (target.kind === 'mainKey') {
        if (doneMain >= 3 || cyc.keysCollected[target.idx]) return;
        closeWeaponDrawer(); pauseEngine();
        const completeMainKey = function () {
          cyc.keysCollected[target.idx] = true;
          WorldApp.state.savePokemonCycle(cyc);
          WorldApp.state.addCash(5);
          const nowDone = cyc.keysCollected.filter(Boolean).length;
          if (engine) { engine.syncPokemonStadium(cyc); engine.spawnBurst(target.x || 0, 1.1, target.z || 0, 0xFACC15, 22); engine.setPaused(false); }
          syncHUD();
          showToast(nowDone >= 3 ? '🔑 열쇠 3개 완성! 중앙 포켓몬볼에 도전할 자격이 생겼어! (+5 캐쉬)' : ('🔑 열쇠 획득! (' + nowDone + '/3) +5 캐쉬!'));
        };
        const onCancel = function () { if (engine) engine.setPaused(false); };
        if (doneMain === 0) WorldApp.pokemonBattle.openKeyStep1Modal(cyc.wordObj, { onDone: completeMainKey, onCancel: onCancel });
        else if (doneMain === 1) WorldApp.pokemonBattle.openKeyStep5Modal(cyc.wordObj, { title: '🔑 두 번째 열쇠 · 5스텝 한글 뜻 고르기', onDone: completeMainKey, onCancel: onCancel });
        else WorldApp.pokemonBattle.openKeyStep3TraceModal(cyc.wordObj, { onDone: completeMainKey, onCancel: onCancel });
        return;
      }

      if (target.kind === 'soccerBall') {
        if (!Array.isArray(cyc.soccerSolved)) cyc.soccerSolved = [false, false, false, false, false, false];
        if (cyc.soccerSolved[target.idx]) return;
        const q = cyc.soccerQuestions && cyc.soccerQuestions[target.idx];
        if (!q) {
          showToast('⚽ 축구공 문제를 준비하는 중이에요! 잠시 후 다시 눌러 주세요.');
          return;
        }
        const doneBattle = cyc.battleCleared ? 1 : 0;
        const doneSoccer = cyc.soccerSolved.filter(Boolean).length;
        const rockNo = Math.min(10, doneMain + doneBattle + doneSoccer + 1);
        closeWeaponDrawer(); pauseEngine();
        WorldApp.quiz.openDesertQuestionModal({
          question: q,
          rockNo: rockNo,
          totalRocks: 10,
          modalTitle: '⚽ 축구공 퀴즈',
          onFinished: function (res) {
            if (engine) engine.setPaused(false);
            cyc.soccerSolved[target.idx] = true;
            const isCorrect = !!(res && res.correct);
            if (isCorrect) cyc.soccerCorrectCount = (cyc.soccerCorrectCount || 0) + 1;
            WorldApp.state.savePokemonCycle(cyc);

            const isEng = q.kind === 'english' || q.type === 'english_choice';
            if (isEng && q.word && WorldApp.state.recordWordResult) {
              WorldApp.state.recordWordResult(q.word, isCorrect);
            }

            if (isCorrect) {
              const unitCash = Number(q.cashReward) || (isEng ? 10 : 5);
              const reward = WorldApp.state.calcQuestionCash(unitCash);
              WorldApp.state.addCash(reward.total);
              if (isEng && WorldApp.mergeRpg && WorldApp.mergeRpg.recordDungeonClear) {
                const mr = WorldApp.mergeRpg.recordDungeonClear('english_word', { wordsCount: 1 });
                if (mr && mr.ticketGain) {
                  showToast('⚽ 정답! 💰 +' + reward.total + 'C · 🎟️ 오늘 영단어 소환권 +' + mr.ticketGain + '장!');
                } else {
                  showToast('⚽ 정답! 💰 +' + reward.total + ' 캐쉬 획득!');
                }
              } else {
                showToast('⚽ 정답! 💰 +' + reward.total + ' 캐쉬 획득!');
              }
              if (engine) engine.spawnBurst(target.x || 0, 1.0, target.z || 0, 0x10B981, 22);
            } else if (engine) {
              engine.spawnBurst(target.x || 0, 1.0, target.z || 0, 0x94A3B8, 12);
            }

            if (engine) engine.syncPokemonStadium(cyc);
            syncHUD();
            checkPokemonTurnComplete(cyc);
          },
          onCancel: function () { if (engine) engine.setPaused(false); }
        });
        return;
      }

      if (target.kind === 'pokeball') {
        if (doneMain < 3) { showToast('🔒 황금 열쇠 3개를 모두 모아야 포켓몬볼에 도전할 수 있어! (' + doneMain + '/3)'); return; }
        closeWeaponDrawer(); resetJoystickFn();
        const pk = WorldApp.state.getPokemonState();
        const startProgress = cyc.battleCleared ? { step4Done: false, step6Done: false } : Object.assign({ step4Done: false, step6Done: false }, cyc.battleProgress || {});
        WorldApp.pokemonBattle.openPokeballBattleModal({
          engine: engine, wordObj: cyc.wordObj, partnerId: pk.partnerId || 25, wildId: cyc.wildPokemonId || 1,
          battleProgress: startProgress,
          onProgressSave: function (bp) { if (!cyc.battleCleared) { cyc.battleProgress = Object.assign({ step4Done: false, step6Done: false }, bp); WorldApp.state.savePokemonCycle(cyc); } },
          onBattleCleared: function (res) {
            cyc.battleProgress = { step4Done: true, step6Done: true }; cyc.battleCleared = true;
            WorldApp.state.savePokemonCycle(cyc);
            const grantRes = WorldApp.state.grantPokemonCard(res.wildId, cyc.wordObj.word);
            if (WorldApp.mergeRpg && WorldApp.mergeRpg.recordDungeonClear) {
              const mr = WorldApp.mergeRpg.recordDungeonClear('english_word');
              const eInfo = mr.dailyStatus && mr.dailyStatus.dungeons && mr.dailyStatus.dungeons.english;
              if (mr.ticketGain) showToast('🎟️ 영단어 3개 완료! 소환권 +1 (오늘 영어 소환권 완료!)');
              else if (eInfo && eInfo.ticketRemain > 0) showToast('📖 영단어 ' + eInfo.wordsDone + '/' + eInfo.wordsNeeded + ' 완료! ' + eInfo.wordsRemain + '개 더 풀면 🎟️ 소환권 +1!');
              else showToast('⚽ 영어 던전 오늘 소환권 보상 완료!');
              syncHUD();
            }
            const bonusCash = res.critical ? 20 : 15;
            WorldApp.state.addCash(bonusCash);
            if (WorldApp.state && WorldApp.state.grantBerries) {
              WorldApp.state.grantBerries(2, 1);
              showToast('🍎 포켓몬 배틀 보상! 열매 +2 · 황금 열매 +1!');
            }
            showToast('🎉 포켓몬 카드 획득! +' + bonusCash + ' 캐쉬!');
            return Object.assign({ bonusCash: bonusCash }, grantRes || {});
          },
          onPartnerChanged: function (p) { if (engine && engine.refreshHubPets) engine.refreshHubPets(); syncHUD(); if (p && (p.ko || p.name)) showToast('⭐ ' + (p.ko || p.name) + '을(를) 내 파트너 포켓몬으로 지정했어!'); },
          onNextWord: function () {
            if (engine) {
              if (engine.exitPokemonBattleArena) engine.exitPokemonBattleArena();
              engine.setPaused(false);
              engine.syncPokemonStadium(cyc);
            }
            syncHUD();
            if (isPokemonTurnComplete(cyc)) {
              if (!cyc.turnRewarded) checkPokemonTurnComplete(cyc);
              else startNextPokemonWordCycle();
            } else {
              const remSoccer = 6 - (cyc.soccerSolved || []).filter(Boolean).length;
              showToast('⚽ 구장의 남은 축구공 ' + remSoccer + '개를 모두 풀면 다음 라운드로 넘어갈 수 있어!');
            }
          },
          onExit: function () {
            if (engine) {
              if (engine.exitPokemonBattleArena) engine.exitPokemonBattleArena();
              engine.setPaused(false);
              engine.syncPokemonStadium(cyc);
            }
            syncHUD();
            if (isPokemonTurnComplete(cyc) && !cyc.turnRewarded) {
              checkPokemonTurnComplete(cyc);
            }
          }
        });
      }
    });
  }

  function openParentSettingsFlow() {
    closeLivePetCareIfOpen();
    closeWeaponDrawer(); pauseEngine();
    WorldApp.shop.openParentGateModal({
      onPassed: function () {
        WorldApp.shop.openSettingsModal({
          onBeforeProfileSwitch: function () {
            unmountPlaygroundUIIfOpen();
            if (engine && engine.dismissSantaGiftBox) engine.dismissSantaGiftBox(false);
            if (dungeonSession) { persistDungeonSession(); dungeonSession = null; engine.returnToHub(); }
            else if (engine && ((engine.isInArcade && engine.isInArcade()) || (engine.isInPokemonStadium && engine.isInPokemonStadium()) || (engine.isInPlayground && engine.isInPlayground()))) {
              engine.returnToHub();
            }
          },
          onProfileSwitch: function () {
            syncAudioAndCameraFromState();
            engine.refreshHero(WorldApp.state.get().equipped, null);
            engine.updateWeaponMiningPower(WorldApp.state.getWeaponMiningHits());
            if (engine && engine.refreshHubPets) engine.refreshHubPets();
            if (engine && engine.refreshPlaygroundFromStore) engine.refreshPlaygroundFromStore();
            if (engine && engine.refreshChristmasTheme) engine.refreshChristmasTheme({ clearBox: true });
            syncHUD();
            showToast('👦 ' + WorldApp.state.getProfileName() + ' 프로필 적용!');
          },
          onProfileRenamed: syncHUD,
          onStageChanged: function () { if (dungeonSession && dungeonSession.dungeonType === 'mountain') { dungeonSession = null; engine.returnToHub(); } syncHUD(); },
          onSnapshotRestored: function () {
            unmountPlaygroundUIIfOpen();
            if (dungeonSession) { dungeonSession = null; engine.returnToHub(); }
            else if (engine && engine.isInPlayground && engine.isInPlayground()) engine.returnToHub();
            syncAudioAndCameraFromState();
            engine.refreshHero(WorldApp.state.get().equipped, null);
            if (engine && engine.refreshHubPets) engine.refreshHubPets();
            if (engine && engine.refreshChristmasTheme) engine.refreshChristmasTheme({ clearBox: true });
            syncHUD();
            showToast('📂 저장된 백업을 복원했어요!');
          },
          onEquipmentReset: function () { engine.refreshHero(WorldApp.state.get().equipped, null); engine.updateWeaponMiningPower(WorldApp.state.getWeaponMiningHits()); syncHUD(); },
          onSettingsChanged: function () { syncAudioAndCameraFromState(); engine.refreshHero(WorldApp.state.get().equipped, null); syncHUD(); },
          onPlaygroundLockChanged: function (unlocked) {
            if (engine && engine.refreshPlaygroundLockState) engine.refreshPlaygroundLockState();
            syncHUD();
            showToast(unlocked ? '🔓 포켓몬 놀이터 잠금이 해제되었어요!' : '🔒 포켓몬 놀이터를 다시 잠갔어요.');
          },
          onPlaygroundDataChanged: function () {
            if (engine && engine.refreshPlaygroundFromStore) engine.refreshPlaygroundFromStore();
            if (WorldApp.playgroundUI && typeof WorldApp.playgroundUI.refresh === 'function') {
              WorldApp.playgroundUI.refresh();
            }
            syncHUD();
          },
          onTestPlayground: function () {
            if (engine) engine.setPaused(false);
            enterPlayground();
          },
          onChristmasModeChanged: function (mode, active) {
            if (engine && engine.refreshChristmasTheme) {
              engine.refreshChristmasTheme({ clearBox: !active });
            }
            syncHUD();
          },
          onChristmasResetToday: function () {
            if (engine && engine.refreshChristmasTheme) {
              engine.refreshChristmasTheme({ clearBox: true });
            }
            syncHUD();
          },
          onChristmasSummonTest: function () {
            handleParentChristmasSummon();
          },
          onArcadeLockChanged: function (unlocked) { if (engine && engine.refreshArcadeLockState) engine.refreshArcadeLockState(); syncHUD(); showToast(unlocked ? '🔓 신전 게임장 잠금이 해제되었어요!' : '🔒 신전 게임장을 다시 잠갔어요.'); },
          onTestArcade: openArcadeLobby,
          onPokemonLockChanged: function (unlocked) { if (engine && engine.refreshPokemonLockState) engine.refreshPokemonLockState(); syncHUD(); showToast(unlocked ? '🔓 포켓몬 던전 잠금이 해제되었어요!' : '🔒 포켓몬 던전을 다시 잠갔어요.'); },
          onTestPokemon: function () { if (engine) engine.setPaused(false); enterPokemonStadium(); },
          onClosed: function () { engine.setPaused(false); syncHUD(); }
        });
      },
      onCancel: function () { engine.setPaused(false); }
    });
  }

  function bindJoystick() {
    const base = document.getElementById('joystick-base');
    const knob = document.getElementById('joystick-knob');
    if (!base || !knob) return;
    let activeId = null, cx = 0, cy = 0, maxR = 38;

    function updateStick(clientX, clientY) {
      if (engine && engine.isPaused && engine.isPaused()) { resetStick(); return; }
      const dx = clientX - cx, dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      const clamped = Math.min(dist, maxR);
      const ang = Math.atan2(dy, dx);
      const ox = Math.cos(ang) * clamped, oy = Math.sin(ang) * clamped;
      knob.style.transform = 'translate(' + ox.toFixed(1) + 'px, ' + oy.toFixed(1) + 'px)';
      if (engine) engine.setMoveVector(ox / maxR, oy / maxR);
    }

    function resetStick() {
      if (activeId !== null && base.releasePointerCapture) { try { base.releasePointerCapture(activeId); } catch (_) {} }
      activeId = null; knob.style.transform = 'translate(0px, 0px)';
      if (engine) engine.setMoveVector(0, 0);
    }

    resetJoystickFn = resetStick;
    base.addEventListener('pointerdown', function (e) {
      e.preventDefault(); closeWeaponDrawer();
      if (engine && engine.isPaused && engine.isPaused()) return;
      if (activeId !== null) return;
      activeId = e.pointerId;
      const rect = base.getBoundingClientRect();
      cx = rect.left + rect.width / 2; cy = rect.top + rect.height / 2; maxR = rect.width * 0.34;
      if (base.setPointerCapture) { try { base.setPointerCapture(e.pointerId); } catch (_) {} }
      updateStick(e.clientX, e.clientY);
    });
    base.addEventListener('pointermove', function (e) { if (e.pointerId === activeId) { e.preventDefault(); updateStick(e.clientX, e.clientY); } });
    base.addEventListener('pointerup', function (e) { if (e.pointerId === activeId) resetStick(); });
    base.addEventListener('pointercancel', function (e) { if (e.pointerId === activeId) resetStick(); });
  }

  function bindUI() {
    bindJoystick();
    const jumpBtn = document.getElementById('btn-jump');
    jumpBtn.addEventListener('pointerdown', function (e) {
      e.preventDefault(); e.stopPropagation(); closeWeaponDrawer();
      jumpBtn.classList.add('is-pressed');
      if (engine) engine.jump();
    });
    const clearJumpPress = function () { jumpBtn.classList.remove('is-pressed'); };
    jumpBtn.addEventListener('pointerup', clearJumpPress);
    jumpBtn.addEventListener('pointercancel', clearJumpPress);
    jumpBtn.addEventListener('pointerleave', clearJumpPress);

    document.getElementById('btn-context-action').addEventListener('click', function () {
      closeWeaponDrawer();
      if (engine) engine.interactNearest();
    });

    function bindLongPress(el, holdMs, onTrigger, onShortTap) {
      if (!el) return;
      let timer = null, triggered = false, activePid = null;
      const cancel = function (notifyShort) {
        if (timer) { clearTimeout(timer); timer = null; }
        el.classList.remove('is-holding');
        if (activePid !== null && el.releasePointerCapture) { try { el.releasePointerCapture(activePid); } catch (_) {} }
        activePid = null;
        if (notifyShort && !triggered && typeof onShortTap === 'function') onShortTap();
      };
      el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      el.addEventListener('pointerdown', function (e) {
        if (e.button && e.button !== 0) return;
        e.preventDefault(); closeWeaponDrawer();
        triggered = false; activePid = e.pointerId;
        el.classList.add('is-holding');
        if (el.setPointerCapture) { try { el.setPointerCapture(e.pointerId); } catch (_) {} }
        timer = setTimeout(function () {
          timer = null; triggered = true; el.classList.remove('is-holding');
          if (activePid !== null && el.releasePointerCapture) { try { el.releasePointerCapture(activePid); } catch (_) {} }
          activePid = null; onTrigger();
        }, holdMs);
      });
      el.addEventListener('pointerup', function (e) { if (e.pointerId === activePid) cancel(true); });
      el.addEventListener('pointercancel', function (e) { if (e.pointerId === activePid) cancel(false); });
      el.addEventListener('pointerleave', function (e) { if (e.pointerId === activePid) cancel(false); });
    }

    bindLongPress(document.getElementById('btn-grade-badge'), 1000, openParentSettingsFlow);
    bindLongPress(document.getElementById('btn-settings'), 1000, openParentSettingsFlow);
    document.getElementById('btn-open-pending-box').addEventListener('click', openGacha);
    document.getElementById('btn-return-hub').addEventListener('click', returnToHub);
    const pkDexBtn = document.getElementById('btn-pokemon-dex');
    if (pkDexBtn) pkDexBtn.addEventListener('click', openPokemonDex);
    const pkNextBtn = document.getElementById('btn-pokemon-next');
    if (pkNextBtn) pkNextBtn.addEventListener('click', startNextPokemonWordCycle);
    const mergeBtn = document.getElementById('btn-open-merge-rpg');
    if (mergeBtn) mergeBtn.addEventListener('click', openMergeRpg);

    document.getElementById('btn-mute').addEventListener('click', function () {
      closeWeaponDrawer();
      const s = WorldApp.state.get();
      WorldApp.state.updateSettings({ muted: !s.settings.muted });
      syncAudioAndCameraFromState();
      syncHUD();
    });

    document.getElementById('btn-cam-zoom').addEventListener('click', function () {
      closeWeaponDrawer();
      const s = WorldApp.state.get();
      WorldApp.state.updateSettings({ camClose: !s.settings.camClose });
      syncAudioAndCameraFromState();
      syncHUD();
    });

    document.getElementById('btn-weapon-slot').addEventListener('click', function () {
      weaponDrawerOpen = !weaponDrawerOpen;
      renderWeaponDrawer();
    });

    document.getElementById('weapon-drawer-list').addEventListener('click', function (e) {
      const item = e.target.closest('[data-wid]');
      if (!item) return;
      const wid = item.getAttribute('data-wid');
      if (wid === '__bare__') {
        WorldApp.state.equip('weapon', null);
        showToast('✋ 맨손 상태 (6타 채굴)');
      } else {
        WorldApp.state.equip('weapon', wid);
        const w = global.MythRPG && global.MythRPG.data && global.MythRPG.data.getItem(wid);
        const hits = WorldApp.state.getWeaponMiningHits();
        if (w) showToast('⚔️ ' + w.name + ' 장착! (' + hits + '타 채굴)');
      }
      if (global.MythRPG && global.MythRPG.audio) global.MythRPG.audio.playEquip();
      if (engine) {
        engine.refreshHero(WorldApp.state.get().equipped, 'weapon');
        engine.updateWeaponMiningPower(WorldApp.state.getWeaponMiningHits());
      }
      weaponDrawerOpen = false;
      syncHUD();
    });

    let wasPausedBeforeHide = false;
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') {
        persistDungeonSession();
        WorldApp.state.save();
        if (engine && engine.setSuspended) {
          wasPausedBeforeHide = !!(engine.isPaused && engine.isPaused());
          engine.setSuspended(true);
        }
      } else if (document.visibilityState === 'visible') {
        if (engine && engine.setSuspended) {
          const isOverlayMounted =
            !!(WorldApp.mergeRpg && WorldApp.mergeRpg.isMounted && WorldApp.mergeRpg.isMounted());
          if (!isOverlayMounted) {
            engine.setSuspended(false);
            if (!wasPausedBeforeHide) engine.setPaused(false);
          }
        }
        if (WorldApp.bankBridge && typeof WorldApp.bankBridge.syncFromCloud === 'function') {
          WorldApp.bankBridge.syncFromCloud(false);
        }
      }
    });
    global.addEventListener('pagehide', function () {
      persistDungeonSession(); WorldApp.state.save();
    });
  }

  let hubEggHatching = false;

  function getPartnerDisplayName(partnerId) {
    const dex = WorldApp.pokemonDex;
    if (dex && typeof dex.getPokemonById === 'function') {
      const info = dex.getPokemonById(partnerId);
      if (info && (info.ko || info.name)) return info.ko || info.name;
    }
    return '파트너';
  }

  function pickEggHatchPokemon() {
    const dex = WorldApp.pokemonDex;
    const list = (dex && Array.isArray(dex.POKEDEX)) ? dex.POKEDEX : [];
    const basePool = list.filter(function (p) { return p && (!p.stage || Number(p.stage) === 0); });
    if (!basePool.length) return { id: 133, ko: '이브이', name: '이브이' };
    const pk = WorldApp.state.getPokemonState();
    const cards = (pk && pk.cards) || {};
    const unowned = basePool.filter(function (p) { return !cards[String(p.id)]; });
    const pool = unowned.length ? unowned : basePool;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function handleHubPetTap() {
    if (!WorldApp.petCareUI || typeof WorldApp.petCareUI.openCareModal !== 'function') {
      if (!WorldApp.state || typeof WorldApp.state.petPartner !== 'function') return;
      const res = WorldApp.state.petPartner();
      if (engine && engine.playHubPetReaction) engine.playHubPetReaction(!!res.growthTierUp);
      return;
    }

    closeWeaponDrawer();
    resetJoystickFn();

    const careCtrl = WorldApp.petCareUI.openCareModal({
      onFeed: function (kind, res) {
        if (global.MathBank && global.MathBank.sound) {
          if (res && res.growthTierUp) global.MathBank.sound.playVictory();
          else global.MathBank.sound.playCorrect();
        }
        if (engine && engine.playHubPetFeed) {
          engine.playHubPetFeed(kind, !!(res && res.growthTierUp));
        }
        syncHUD();
      },
      onPet: function (res) {
        if (global.MathBank && global.MathBank.sound && res && res.growthTierUp) {
          global.MathBank.sound.playVictory();
        }
        if (engine && engine.playHubPetReaction) {
          engine.playHubPetReaction(!!(res && res.growthTierUp));
        } else if (res && WorldApp.pokemonDex && typeof WorldApp.pokemonDex.playPokeCrySafe === 'function') {
          WorldApp.pokemonDex.playPokeCrySafe(res.partnerId);
        }
        syncHUD();
      },
      onBath: function (res) {
        if (global.MathBank && global.MathBank.sound && res && res.growthTierUp) {
          global.MathBank.sound.playVictory();
        }
        if (engine && engine.playHubPetBath) {
          engine.playHubPetBath(!!(res && res.growthTierUp));
        }
        syncHUD();
      },
      onBathModeChange: function (flag) {
        if (engine && engine.setHubPetBathMode) engine.setHubPetBathMode(!!flag);
      },
      onBathPhaseChange: function (phase) {
        if (engine && engine.setHubPetBathPhase) engine.setHubPetBathPhase(phase);
      },
      onBathFoamChange: function (progress) {
        if (engine && engine.setHubPetBathFoam) engine.setHubPetBathFoam(progress);
      },
      onBathRinse: function (onDone) {
        if (engine && engine.playHubPetRinse) engine.playHubPetRinse(onDone);
        else if (typeof onDone === 'function') setTimeout(onDone, 860);
      },
      onCakeBuy: function () {
        if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playCorrect();
        syncHUD();
      },
      onAccessoryChange: function (res) {
        if (global.MathBank && global.MathBank.sound) {
          if (res && res.unequipped) global.MathBank.sound.playPop();
          else global.MathBank.sound.playCorrect();
        }
        if (engine && engine.refreshHubPets) engine.refreshHubPets();
        syncHUD();
      },
      onFetchBall: function () {
        if (!engine || typeof engine.throwHubFetchBall !== 'function') return;
        if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playPop();
        engine.throwHubFetchBall(function () {
          if (!WorldApp.state || typeof WorldApp.state.recordPetFetch !== 'function') return;
          const res = WorldApp.state.recordPetFetch();
          const pokeName = getPartnerDisplayName(res && res.partnerId);
          if (global.MathBank && global.MathBank.sound) {
            if (res && res.growthTierUp) global.MathBank.sound.playVictory();
            else if (res && res.gained) global.MathBank.sound.playCorrect();
            else global.MathBank.sound.playPop();
          }
          if (engine && engine.refreshHubPets) engine.refreshHubPets();
          syncHUD();
          if (res && res.growthTierUp) {
            showToast('🎉 공놀이 대성공! ' + pokeName + '이(가) 한 뼘 더 자랐어요! (친밀도 +' + res.gain + ')');
          } else if (res && res.gained) {
            showToast('🎾 ' + pokeName + '이(가) 공을 물어왔어요! 💖 친밀도 +' + res.gain + ' (' + res.count + '/' + res.limit + ')');
          } else {
            showToast('🎾 ' + pokeName + '이(가) 신나게 공을 물어왔어요! (무한 놀이)');
          }
        });
      },
      onToggleFollow: function () {
        if (engine && engine.refreshHubPets) engine.refreshHubPets();
      },
      onSwitchPartner: function (targetId) {
        if (!WorldApp.state || typeof WorldApp.state.setPokemonPartner !== 'function') return;
        if (WorldApp.state.setPokemonPartner(targetId)) {
          if (WorldApp.pokemonDex && typeof WorldApp.pokemonDex.playPokeCrySafe === 'function') {
            WorldApp.pokemonDex.playPokeCrySafe(targetId);
          }
          if (engine && engine.refreshHubPets) engine.refreshHubPets();
          syncHUD();
        }
      },
      onEvolveRequest: function () {
        if (!WorldApp.state || typeof WorldApp.state.evolvePartnerPet !== 'function') return;
        const res = WorldApp.state.evolvePartnerPet();
        if (!res || !res.ok) return;
        const notifyEggOutcome = function () {
          const unlockedAccs = Array.isArray(res.newlyUnlockedAccessories)
            ? res.newlyUnlockedAccessories
            : (res.newlyUnlockedAccessory ? [res.newlyUnlockedAccessory] : []);
          if (unlockedAccs.length) {
            const accNames = unlockedAccs.map(function (id) { return id === 'crown' ? '👑 황금 왕관' : (id === 'starband' ? '⭐ 별 머리띠' : id); }).join(' · ');
            setTimeout(function () {
              showToast('🎀 축하해요! ' + accNames + ' 머리 장식이 무료 해금되었어요!');
            }, 900);
          }
          if (res.nextEggUnlocked) {
            setTimeout(function () {
              showToast('🥚 축하해요! 허브 둥지에 새로운 신비한 알이 도착했어요!');
              if (engine && engine.refreshHubPets) engine.refreshHubPets();
              if (activePetCareCtrl && activePetCareCtrl.syncUI) activePetCareCtrl.syncUI();
            }, 1600);
          } else if (res.allCuratedEggsCompleted) {
            setTimeout(function () {
              showToast('🏆 대단해요! 5종 특별 3D 포켓몬 육성을 모두 완료했어요!');
              if (engine && engine.refreshHubPets) engine.refreshHubPets();
              if (activePetCareCtrl && activePetCareCtrl.syncUI) activePetCareCtrl.syncUI();
            }, 1600);
          }
        };
        if (res.mode === 'evolve') {
          const prevName = getPartnerDisplayName(res.prevId);
          const nextName = getPartnerDisplayName(res.nextId);
          if (activePetCareCtrl && activePetCareCtrl.showBubble) {
            activePetCareCtrl.showBubble('어라…? 몸에서 눈부신 빛이 나고 있어!', '✨ 진화 의식 진행 중!', 'celebrate', 1600);
          }
          const finishEvo = function () {
            if (WorldApp.pokemonDex && typeof WorldApp.pokemonDex.playPokeCrySafe === 'function') {
              WorldApp.pokemonDex.playPokeCrySafe(res.nextId);
            }
            if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playVictory();
            syncHUD();
            if (engine && engine.refreshHubPets) engine.refreshHubPets();
            if (activePetCareCtrl) {
              if (activePetCareCtrl.syncUI) activePetCareCtrl.syncUI();
              const evoLine = WorldApp.petCareUI.getPokemonDialogue
                ? WorldApp.petCareUI.getPokemonDialogue(res.nextId, 'greet')
                : (nextName + '(으)로 진화했어!');
              const bonusText = res.cashBonus > 0 ? (' (+' + res.cashBonus + ' 캐쉬!)') : '';
              activePetCareCtrl.showBubble(evoLine, '✨ 「' + prevName + '」 → 「' + nextName + '」 진화 완료!' + bonusText, 'celebrate', 4000);
            }
            const bonusText = res.cashBonus > 0 ? (' (+' + res.cashBonus + ' 캐쉬!)') : '';
            showToast('✨ 와아! 「' + prevName + '」이(가) 「' + nextName + '」으로 진화했어요!' + bonusText);
            notifyEggOutcome();
          };
          if (engine && engine.playHubEvolution) engine.playHubEvolution(res.prevId, res.nextId, finishEvo);
          else finishEvo();
        } else if (res.mode === 'bond_level_up') {
          if (engine && engine.playHubBondLevelUp) engine.playHubBondLevelUp();
          if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playVictory();
          syncHUD();
          if (engine && engine.refreshHubPets) engine.refreshHubPets();
          if (activePetCareCtrl) {
            if (activePetCareCtrl.syncUI) activePetCareCtrl.syncUI();
            activePetCareCtrl.showBubble('우리 우정은 영원해! 최고야!', '👑 단짝 Lv.' + res.bondLevel + ' 달성 · 🎁 보상 상자 +1개!', 'celebrate', 3800);
          }
          showToast('👑 단짝 레벨 Lv.' + res.bondLevel + ' 달성! 🎁 올림포스 보상 상자 +1개 획득!');
          notifyEggOutcome();
        }
      },
      onClosed: function () {
        activePetCareCtrl = null;
        if (engine && engine.exitPetCareMode) engine.exitPetCareMode();
        if (engine && engine.refreshHubPets) engine.refreshHubPets();
        syncHUD();
      }
    });

    activePetCareCtrl = careCtrl;

    if (engine && typeof engine.enterPetCareMode === 'function') {
      engine.enterPetCareMode({
        isBathMode: function () {
          return !!(activePetCareCtrl && activePetCareCtrl.isBathMode && activePetCareCtrl.isBathMode());
        },
        onRubStep: function (clientX, clientY, stepDist) {
          if (activePetCareCtrl && activePetCareCtrl.isBathFoamMode && activePetCareCtrl.isBathFoamMode()) {
            if (activePetCareCtrl.onBathRubMove) activePetCareCtrl.onBathRubMove(clientX, clientY, stepDist);
          }
        },
        onRubMove: function (clientX, clientY, progress) {
          if (activePetCareCtrl && activePetCareCtrl.spawnRubFx) {
            activePetCareCtrl.spawnRubFx(clientX, clientY, progress);
          }
        },
        onRubComplete: function (clientX, clientY) {
          if (!activePetCareCtrl) return;
          if (activePetCareCtrl.isBathMode && activePetCareCtrl.isBathMode()) return;
          if (activePetCareCtrl.performPetAction) {
            activePetCareCtrl.performPetAction(clientX, clientY);
          }
        },
        onQuickTap: function (clientX, clientY) {
          if (activePetCareCtrl && activePetCareCtrl.handleQuickTap) {
            activePetCareCtrl.handleQuickTap(clientX, clientY);
          }
        }
      });
    }
  }

  function handleHubRoamingTap(pokemonId) {
    if (engine && engine.playHubRoamingReaction) engine.playHubRoamingReaction(pokemonId);
    if (WorldApp.pokemonDex && typeof WorldApp.pokemonDex.playPokeCrySafe === 'function') {
      WorldApp.pokemonDex.playPokeCrySafe(pokemonId);
    }
    const name = getPartnerDisplayName(pokemonId);
    showToast('🐾 ' + name + '이(가) 허브 섬에서 신나게 놀고 있어요!');
  }

  function handlePlaygroundPetTap(pokemonId) {
    if (WorldApp.pokemonDex && typeof WorldApp.pokemonDex.playPokeCrySafe === 'function') {
      WorldApp.pokemonDex.playPokeCrySafe(pokemonId);
    }
    const name = getPartnerDisplayName(pokemonId);
    showToast('🎡 ' + name + '이(가) 놀이터에서 신나게 놀고 있어요!');
  }

  function handleHubTreasureTap(pos) {
    if (!WorldApp.state || typeof WorldApp.state.claimHubTreasure !== 'function') return;
    const res = WorldApp.state.claimHubTreasure();
    if (!res || !res.ok) return;
    const tx = pos && Number.isFinite(Number(pos.x)) ? Number(pos.x) : 0;
    const tz = pos && Number.isFinite(Number(pos.z)) ? Number(pos.z) : 0;
    if (engine && engine.playHubTreasureDig) engine.playHubTreasureDig(tx, tz);
    if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playCorrect();
    syncHUD();
    const rewardLabel = res.rewardType === 'berry' ? '일반 열매 +1' : '+10 캐쉬';
    showToast('💎 포켓몬이 숨은 보물을 찾았어요! ' + rewardLabel + ' · 친밀도 +3!');
    if (res.growthTierUp) {
      const pk = WorldApp.state.getPokemonState();
      const name = getPartnerDisplayName(pk && pk.partnerId);
      showToast('🌱 우와! ' + name + '이(가) 한 뼘 더 쑥쑥 자랐어요!');
    }
  }

  function handleHubPoopTap(poopId, pos) {
    if (!WorldApp.state || typeof WorldApp.state.cleanHubPoop !== 'function') return;
    const res = WorldApp.state.cleanHubPoop(poopId);
    if (!res || !res.ok) return;
    const px = pos && Number.isFinite(Number(pos.x)) ? Number(pos.x) : 0;
    const pz = pos && Number.isFinite(Number(pos.z)) ? Number(pos.z) : 0;
    if (engine && engine.playHubPoopClean) engine.playHubPoopClean(px, pz);
    if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playCorrect();
    syncHUD();
    const cashGain = Number(res.cashGain) || 0;
    const affectionGain = Number(res.affectionGain) || 0;
    showToast('🧹 반짝반짝 섬 청소 완료! +' + cashGain + ' 캐쉬 · 친밀도 +' + affectionGain + '!');
    if (res.growthTierUp) {
      const pk = WorldApp.state.getPokemonState();
      const name = getPartnerDisplayName(pk && pk.partnerId);
      showToast('🌱 우와! ' + name + '이(가) 한 뼘 더 쑥쑥 자랐어요!');
    }
  }

  function handleHubEggTap() {
    if (hubEggHatching) return;
    if (!WorldApp.state || typeof WorldApp.state.getPetCareState !== 'function') return;
    const st = WorldApp.state.getPetCareState();
    if (!st || !st.egg || !st.egg.active) return;

    if (st.canHatch) {
      const curatedId = (typeof WorldApp.state.pickNextCuratedEggPokemonId === 'function')
        ? WorldApp.state.pickNextCuratedEggPokemonId()
        : null;
      const pickedId = curatedId != null ? curatedId : pickEggHatchPokemon().id;
      hubEggHatching = true;
      const finishHatch = function () {
        hubEggHatching = false;
        const hRes = WorldApp.state.hatchHubEgg(pickedId);
        if (hRes && hRes.hatched) {
          if (WorldApp.pokemonDex && typeof WorldApp.pokemonDex.playPokeCrySafe === 'function') {
            WorldApp.pokemonDex.playPokeCrySafe(pickedId);
          }
          if (global.MathBank && global.MathBank.sound) {
            global.MathBank.sound.playVictory();
          }
          const hatchedName = getPartnerDisplayName(pickedId);
          const countText = '(' + hRes.hatchedEggCount + '/' + hRes.totalEggPoolCount + ')';
          if (Number(pickedId) === 132) {
            showToast('🎉 3D 특별 알에서 「메타몽」이 태어났어요! 단짝 Lv.2를 달성하면 다음 알이 와요! ' + countText);
          } else if (hRes.pendingFinalChain && hRes.pendingFinalChain.finalId) {
            const finalName = getPartnerDisplayName(hRes.pendingFinalChain.finalId);
            showToast('🎉 3D 특별 알에서 「' + hatchedName + '」이(가) 태어났어요! 「' + finalName + '」까지 진화시키면 다음 알이 와요! ' + countText);
          } else {
            showToast('🎉 알에서 「' + hatchedName + '」이(가) 태어났어요! 도감에 등록됐어요!');
          }
          if (engine && engine.refreshHubPets) engine.refreshHubPets();
          syncHUD();
        }
      };
      if (engine && engine.playHubEggHatch) engine.playHubEggHatch(finishHatch);
      else finishHatch();
      return;
    }

    const res = WorldApp.state.warmHubEgg(12);
    if (engine && engine.playHubEggReaction) engine.playHubEggReaction(res.crackStage);
    if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playPop();

    if (res.canHatch) {
      showToast('✨ 알이 크게 흔들려요! 한 번 더 터치해서 부화시켜 보자!');
    } else if (res.dailyCapped && !res.warmed) {
      showToast('🥚 오늘은 충분히 따뜻해요! 내일 또 안아주면 곧 깨어나요! (' + res.daysTended + '/' + res.eggMinDays + '일)');
    } else {
      showToast('🥚 알을 따뜻하게 안아줬어요! 온기 ' + res.warmth + '/' + res.eggGoal + ' · ' + res.daysTended + '/' + res.eggMinDays + '일');
    }
  }

  function playChristmasSfx(kind) {
    try {
      const s = WorldApp.state && WorldApp.state.get ? WorldApp.state.get() : null;
      if (s && s.settings && s.settings.muted) return;
      if (kind === 'summon') {
        if (global.MythRPG && global.MythRPG.audio && typeof global.MythRPG.audio.playShardGain === 'function') {
          global.MythRPG.audio.playShardGain();
        } else if (global.MathBank && global.MathBank.sound && typeof global.MathBank.sound.playPop === 'function') {
          global.MathBank.sound.playPop();
        }
      } else {
        if (global.MathBank && global.MathBank.sound && typeof global.MathBank.sound.playPop === 'function') {
          global.MathBank.sound.playPop();
        } else if (global.MythRPG && global.MythRPG.audio && typeof global.MythRPG.audio.playPop === 'function') {
          global.MythRPG.audio.playPop();
        }
      }
    } catch (_) {}
  }

  function handleSantaTap() {
    if (!engine || !WorldApp.state || !WorldApp.state.isChristmasEventActive || !WorldApp.state.isChristmasEventActive()) return;
    closeWeaponDrawer();
    const st = WorldApp.state.getChristmasGiftStatus ? WorldApp.state.getChristmasGiftStatus() : null;
    if (st && st.claimedToday) {
      if (engine.playSantaGreetReaction) engine.playSantaGreetReaction();
      playChristmasSfx('pop');
      showToast(st.isFinalDay
        ? '🎅 메리 크리스마스! 크리스마스 마지막 날까지 함께해 줘서 고마워!'
        : '🎅 메리 크리스마스! 내일 또 선물 받으러 오렴!');
      return;
    }

    if (engine.hasSummonedSantaGiftBox && engine.hasSummonedSantaGiftBox()) {
      if (engine.bounceSantaGiftBox) engine.bounceSantaGiftBox();
      playChristmasSfx('pop');
      showToast('🎁 옆에 소환된 선물상자를 눌러 열어 봐!');
      return;
    }

    const res = engine.summonSantaGiftBox ? engine.summonSantaGiftBox() : 'inactive';
    if (res === 'summoned') {
      playChristmasSfx('summon');
      showToast('🎅 호호호! 산타가 선물상자를 소환했어! 옆 상자를 눌러 열어 봐!');
    }
  }

  function handleOpenSantaGiftBox() {
    if (!engine || !WorldApp.state || !WorldApp.state.isChristmasEventActive || !WorldApp.state.isChristmasEventActive()) return;
    if (WorldApp.state.hasClaimedChristmasGiftToday && WorldApp.state.hasClaimedChristmasGiftToday()) {
      if (engine.dismissSantaGiftBox) engine.dismissSantaGiftBox(false);
      if (engine.refreshChristmasTheme) engine.refreshChristmasTheme();
      showToast('🎅 오늘은 이미 산타 선물을 받았어요! 내일 또 만나요!');
      return;
    }
    if (!WorldApp.christmas || typeof WorldApp.christmas.openGiftBoxModal !== 'function') {
      showToast('🎁 산타 선물상자를 준비하는 중이에요!');
      return;
    }

    closeLivePetCareIfOpen();
    closeWeaponDrawer();
    pauseEngine();

    let didClaim = false;
    WorldApp.christmas.openGiftBoxModal({
      onClaimed: function () {
        didClaim = true;
        syncHUD();
      },
      onChanged: function (slot) {
        if (engine) {
          engine.refreshHero(WorldApp.state.get().equipped, slot || null);
          if (slot === 'weapon') engine.updateWeaponMiningPower(WorldApp.state.getWeaponMiningHits());
        }
        syncHUD();
      },
      onClosed: function () {
        if (engine) {
          engine.setPaused(false);
          if (didClaim) {
            if (engine.dismissSantaGiftBox) engine.dismissSantaGiftBox(true);
            if (engine.refreshChristmasTheme) engine.refreshChristmasTheme();
          }
        }
        syncHUD();
      }
    });
  }

  function handleParentChristmasSummon() {
    if (!engine) return;
    closeLivePetCareIfOpen();
    unmountPlaygroundUIIfOpen();
    closeWeaponDrawer();
    resetJoystickFn();

    const curMode = engine.getMode ? engine.getMode() : 'hub';
    if (dungeonSession) {
      if (dungeonSession.dungeonType !== 'desert') persistDungeonSession();
      dungeonSession = null;
      engine.returnToHub();
    } else if (curMode !== 'hub') {
      engine.returnToHub();
    }

    if (engine.setSuspended) engine.setSuspended(false);
    engine.setPaused(false);

    if (WorldApp.state && WorldApp.state.hasClaimedChristmasGiftToday && WorldApp.state.hasClaimedChristmasGiftToday()) {
      if (engine.refreshChristmasTheme) engine.refreshChristmasTheme();
      syncHUD();
      showToast('🎅 오늘 수령 완료 · [오늘 선물 초기화] 후 소환 가능해요!');
      return;
    }

    let forcedOn = false;
    if (WorldApp.state && WorldApp.state.isChristmasEventActive && !WorldApp.state.isChristmasEventActive()) {
      if (WorldApp.state.setChristmasMode) WorldApp.state.setChristmasMode('on');
      forcedOn = true;
    }

    if (engine.refreshChristmasTheme) engine.refreshChristmasTheme();
    syncHUD();

    if (engine.hasSummonedSantaGiftBox && engine.hasSummonedSantaGiftBox()) {
      if (engine.bounceSantaGiftBox) engine.bounceSantaGiftBox();
      playChristmasSfx('pop');
      showToast('🎁 이미 소환된 선물상자가 있어요! 상자를 눌러 열어 봐!');
      return;
    }

    const res = engine.summonSantaGiftBox ? engine.summonSantaGiftBox() : 'inactive';
    if (res === 'summoned') {
      playChristmasSfx('summon');
      showToast(forcedOn
        ? '🎄 크리스마스를 켜고 산타 선물상자를 바로 소환했어요!'
        : '🎅 산타 선물상자를 바로 소환했어요! 상자를 눌러 열어 봐!');
    }
  }

  function boot() {
    WorldApp.state.init();
    const canvasWrap = document.getElementById('world-canvas-wrap');
    const ctxBtn = document.getElementById('btn-context-action');
    const ctxIco = document.getElementById('ctx-act-ico');
    const ctxLbl = document.getElementById('ctx-act-label');
    const guideEl = document.getElementById('guide-banner');
    let lastGuide = '', lastCtxKey = '';

    engine = WorldApp.world3d.create(canvasWrap, {
      onOpenShop: openShop,
      onSantaTap: handleSantaTap,
      onOpenSantaGiftBox: handleOpenSantaGiftBox,
      onOpenBoard: openRecordBoard,
      onEnterMountain: startOrResumeMountainDungeon,
      onEnterDesert: startDesertDungeon,
      onEnterPokemon: enterPokemonStadium,
      onPokemonInteract: handlePokemonInteract,
      onHubPetTap: handleHubPetTap,
      onHubPoopTap: handleHubPoopTap,
      onHubEggTap: handleHubEggTap,
      onHubRoamingTap: handleHubRoamingTap,
      onHubTreasureTap: handleHubTreasureTap,
      onEnterPlayground: enterPlayground,
      onExitPlayground: exitPlayground,
      onPlaygroundPetTap: handlePlaygroundPetTap,
      onPlaygroundDraftChange: function (draft) {
        if (WorldApp.playgroundUI && typeof WorldApp.playgroundUI.onDraftChange === 'function') {
          WorldApp.playgroundUI.onDraftChange(draft);
        }
      },
      onPlaygroundBuildModeChange: function (isBuild) {
        const shell = document.getElementById('game-shell');
        if (shell) shell.classList.toggle('is-playground-build', !!isBuild);
        if (WorldApp.playgroundUI && typeof WorldApp.playgroundUI.onBuildModeChange === 'function') {
          WorldApp.playgroundUI.onBuildModeChange(!!isBuild);
        }
      },
      onPlaygroundChanged: function () {
        if (WorldApp.playgroundUI && typeof WorldApp.playgroundUI.refresh === 'function') {
          WorldApp.playgroundUI.refresh();
        }
        syncHUD();
      },
      onOpenPlaygroundArena: function () {
        if (WorldApp.playgroundUI && typeof WorldApp.playgroundUI.openArenaSheet === 'function') {
          WorldApp.playgroundUI.openArenaSheet();
        }
      },
      onPlaygroundArenaHud: function (hud) {
        if (WorldApp.playgroundUI && typeof WorldApp.playgroundUI.onArenaHud === 'function') {
          WorldApp.playgroundUI.onArenaHud(hud);
        }
      },
      onPlaygroundArenaCountdown: function (text) {
        if (WorldApp.playgroundUI && typeof WorldApp.playgroundUI.onArenaCountdown === 'function') {
          WorldApp.playgroundUI.onArenaCountdown(text);
        }
      },
      onPlaygroundArenaFinish: function (result) {
        if (WorldApp.playgroundUI && typeof WorldApp.playgroundUI.onArenaFinish === 'function') {
          WorldApp.playgroundUI.onArenaFinish(result);
        }
        syncHUD();
      },
      onEnterMergeRpg: openMergeRpg,
      onOpenArcade: openArcadeLobby,
      onArcadeHud: handleArcadeHud,
      onArcadeFinish: handleArcadeFinish,
      onOpenQuiz: openDungeonQuiz,
      onOpenSummitChest: openSummitChest,
      onNodesChanged: function () { persistDungeonSession(); },
      onCanvasPointerDown: closeWeaponDrawer,
      onToast: showToast,
      onContextChange: function (info) {
        if (info.guide && info.guide !== lastGuide) { lastGuide = info.guide; guideEl.textContent = info.guide; }
        const key = info.visible ? (info.ico + '|' + info.label) : 'off';
        if (key !== lastCtxKey) {
          lastCtxKey = key;
          ctxBtn.classList.toggle('is-hidden', !info.visible);
          if (info.visible) { ctxIco.textContent = info.ico || '⚡'; ctxLbl.textContent = info.label || '선택'; }
        }
      }
    });
    syncAudioAndCameraFromState();
    if (engine && engine.refreshChristmasTheme) engine.refreshChristmasTheme();

    function syncPlayTimerHUD() {
      const pill = document.getElementById('hud-play-timer');
      const fill = document.getElementById('hud-play-timer-fill');
      const txt = document.getElementById('hud-play-timer-text');
      if (!pill || !fill || !txt || !WorldApp.state || !WorldApp.state.getPlayTimeStatus) return;
      const st = WorldApp.state.getPlayTimeStatus();
      if (st.isUnlimited) {
        fill.style.width = '100%'; fill.classList.remove('is-warn', 'is-danger'); pill.classList.remove('is-danger'); txt.textContent = '무제한'; return;
      }
      const pct = Math.round(st.ratio * 100);
      const mm = Math.floor(st.remainSec / 60), ss = st.remainSec % 60;
      fill.style.width = pct + '%';
      const isDanger = st.remainSec <= 180 || st.ratio <= 0.1;
      const isWarn = !isDanger && (st.remainSec <= 450 || st.ratio <= 0.25);
      fill.classList.toggle('is-danger', isDanger); fill.classList.toggle('is-warn', isWarn); pill.classList.toggle('is-danger', isDanger);
      txt.textContent = String(mm).padStart(2, '0') + ':' + String(ss).padStart(2, '0');
    }

    let timeUpModalShown = false;
    function openTimeUpModal() {
      if (timeUpModalShown) return;
      const root = document.getElementById('world-modal-root');
      if (!root) return;
      closeLivePetCareIfOpen();
      timeUpModalShown = true; closeWeaponDrawer(); pauseEngine();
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
      if (pBtn) pBtn.addEventListener('click', function () { timeUpModalShown = false; root.innerHTML = ''; openParentSettingsFlow(); });
    }

    bindUI(); syncHUD(); syncPlayTimerHUD();
    global.addEventListener('mergerpg:ready', syncHUD);
    global.addEventListener('mathworld:bank-synced', syncHUD);
    global.addEventListener('pokemondex:ready', function () {
      if (engine && engine.refreshHubPets) engine.refreshHubPets();
      if (activePetCareCtrl && activePetCareCtrl.syncUI) activePetCareCtrl.syncUI();
    });

    if (WorldApp.bankBridge) {
      if (typeof WorldApp.bankBridge.syncFromCloudWithTimeout === 'function') {
        WorldApp.bankBridge.syncFromCloudWithTimeout(true, 2200);
      } else if (typeof WorldApp.bankBridge.syncFromCloud === 'function') {
        WorldApp.bankBridge.syncFromCloud(false);
      }
    }

    setInterval(function () {
      if (document.visibilityState === 'hidden') return;
      if (!WorldApp.state || !WorldApp.state.getPlayTimeStatus) return;
      const root = document.getElementById('world-modal-root');
      const isParentOpen = !!(root && root.querySelector('.settings-modal, .gate-modal'));
      const isMergeOpen = !!(WorldApp.mergeRpg && WorldApp.mergeRpg.isMounted && WorldApp.mergeRpg.isMounted());
      if (isParentOpen || isMergeOpen) { syncPlayTimerHUD(); return; }
      const st = WorldApp.state.tickPlayTime(1);
      syncPlayTimerHUD();
      if (st.isExpired) openTimeUpModal();
      else if (timeUpModalShown) { timeUpModalShown = false; if (root) root.innerHTML = ''; if (engine) engine.setPaused(false); }
    }, 1000);
  }

  function waitAndBoot() {
    if (WorldApp.world3d && global.MythRPG && global.MythRPG.viewer3d) { boot(); return; }
    let booted = false;
    let pollId = null;
    function tryBoot() {
      if (!booted && WorldApp.world3d && global.MythRPG && global.MythRPG.viewer3d) {
        booted = true;
        if (pollId) { clearInterval(pollId); pollId = null; }
        boot();
      }
    }
    global.addEventListener('world3d:ready', tryBoot);
    global.addEventListener('myth3d:ready', tryBoot);
    global.addEventListener('load', tryBoot);
    pollId = setInterval(tryBoot, 60);
    setTimeout(function () {
      if (pollId) { clearInterval(pollId); pollId = null; }
      tryBoot();
    }, 5000);
  }

  waitAndBoot();
})(window);
