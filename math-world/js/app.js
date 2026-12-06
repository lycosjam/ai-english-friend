/* =========================================================
   js/app.js · 올림포스 3D 수학 월드 v2 메인 컨트롤러
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});

  let engine = null;
  let dungeonSession = null; // { grade, stageIndex, stage, questions, nodesState, solvedMap, wrongMap, firstTryCount, earnedCash }
  let weaponDrawerOpen = false;
  let resetJoystickFn = function () {};

  function showToast(msg) {
    const layer = document.getElementById('fx-toast-layer');
    if (!layer || !msg) return;
    const el = document.createElement('div');
    el.className = 'fx-toast';
    el.textContent = msg;
    layer.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 2250);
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
    if (engine) {
      engine.setCamClose(!!s.settings.camClose);
    }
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

  function renderWeaponSlot() {
    const s = WorldApp.state.get();
    const data = global.MythRPG && global.MythRPG.data;
    const art = global.MythRPG && global.MythRPG.art;
    const isOff = !!s.unequipped.weapon || !s.equipped.weaponId;
    const w = !isOff && data ? data.getItem(s.equipped.weaponId) : null;
    const rInfo = WorldApp.state.getRarityInfo(w ? w.rarity : 'common');
    const hits = WorldApp.state.getWeaponMiningHits();

    const dot = document.getElementById('ws-rarity-dot');
    const hitsBadge = document.getElementById('ws-hits-badge');
    const ico = document.getElementById('ws-icon');
    const nm = document.getElementById('ws-name');
    if (dot) dot.style.background = isOff ? '#94A3B8' : rInfo.color;
    if (hitsBadge) hitsBadge.textContent = hits + '타';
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
        '<div class="wd-item-hits">6타</div>' +
      '</button>';

    const weaponCards = owned.map(function (w) {
      const isEq = !isBare && s.equipped.weaponId === w.id;
      const thumb = (art && art.renderItemThumb) ? art.renderItemThumb(w, false) : '⚔️';
      const rInfo = WorldApp.state.getRarityInfo(w.rarity);
      return (
        '<button type="button" class="wd-item' + (isEq ? ' is-equipped' : '') + '" data-wid="' + w.id + '">' +
          '<div class="wd-item-ico">' + thumb + '</div>' +
          '<div class="wd-item-name">' + w.name + '</div>' +
          '<div class="wd-item-hits" style="color:' + rInfo.color + ';">' + rInfo.label + ' · ' + rInfo.hits + '타</div>' +
        '</button>'
      );
    }).join('');

    listEl.innerHTML = weaponCards + bareCard;
  }

  function syncHUD() {
    const g = WorldApp.state.getGrade();
    const s = WorldApp.state.get();
    const st = WorldApp.stages.getStage(g, s.stageIndex);

    const isDesert = !!(dungeonSession && dungeonSession.dungeonType === 'desert');
    document.getElementById('hud-grade-text').textContent = WorldApp.state.getProfileName();
    document.getElementById('hud-cash-val').textContent = s.cash.toLocaleString();
    document.getElementById('hud-stage-text').textContent = isDesert
      ? '🏜️ 사막 던전 · 초등 1~2학년 상식'
      : ('⛰️ ' + st.shortLabel);

    document.getElementById('mute-ico').textContent = s.settings.muted ? '🔇' : '🔊';
    document.getElementById('cam-zoom-ico').textContent = s.settings.camClose ? '🔎' : '🔍';
    document.getElementById('cam-zoom-lbl').textContent = s.settings.camClose ? '멀리' : '가까이';
    document.getElementById('btn-cam-zoom').classList.toggle('is-active', !!s.settings.camClose);

    const inDungeon = !!dungeonSession;
    const inArcade = !!(engine && engine.isInArcade && engine.isInArcade());
    document.getElementById('btn-return-hub').classList.toggle('is-hidden', !(inDungeon || inArcade));
    document.getElementById('hud-dungeon-progress').classList.toggle('is-hidden', !inDungeon);
    const stagePill = document.getElementById('hud-stage-pill');
    if (stagePill) stagePill.classList.toggle('is-hidden', inArcade);
    const arcPill = document.getElementById('hud-arcade-status');
    if (arcPill) arcPill.classList.toggle('is-hidden', !inArcade);

    if (inDungeon) {
      const solvedCnt = Object.keys(dungeonSession.solvedMap || {}).length;
      document.getElementById('hud-rock-count').textContent = solvedCnt + ' / ' + dungeonSession.questions.length;
      document.getElementById('hud-correct-count').textContent = String(dungeonSession.firstTryCount || 0);
    }

    const boxBtn = document.getElementById('btn-open-pending-box');
    const showBoxes = !inDungeon && !inArcade && s.pendingBoxes > 0;
    boxBtn.classList.toggle('is-hidden', !showBoxes);
    document.getElementById('hud-box-count').textContent = String(s.pendingBoxes);

    renderWeaponSlot();
    renderWeaponDrawer();
  }

  function startOrResumeMountainDungeon() {
    weaponDrawerOpen = false;
    resetJoystickFn();
    const pid = WorldApp.state.getActiveProfileId();
    const g = WorldApp.state.getGrade();
    const s = WorldApp.state.get();
    const hits = WorldApp.state.getWeaponMiningHits();
    const saved = WorldApp.state.getActiveDungeon();

    // 저장된 진행 중 던전이 있고 현재 학년과 일치하면 이어하기!
    if (saved && saved.grade === g && Array.isArray(saved.questions) && saved.questions.length > 0) {
      dungeonSession = saved;
      dungeonSession.profileId = pid;
      dungeonSession.dungeonType = 'mountain';
      dungeonSession.solvedMap = dungeonSession.solvedMap || {};
      dungeonSession.wrongMap = dungeonSession.wrongMap || {};
      engine.enterMountainDungeon(saved.questions.length, hits, saved.nodesState || null);
      syncHUD();
      const solvedCnt = Object.keys(dungeonSession.solvedMap).length;
      showToast('⛰️ 산 던전 이어하기! (' + solvedCnt + ' / ' + saved.questions.length + ')');
      return;
    }

    // 새로 시작: 매번 새로운 랜덤 연산 문제 15개 생성
    const gen = WorldApp.stages.generateDungeonQuestions(g, s.stageIndex, WorldApp.state.DUNGEON_QUESTION_COUNT);
    dungeonSession = {
      profileId: pid,
      dungeonType: 'mountain',
      grade: g,
      stageIndex: s.stageIndex,
      stage: gen.stage,
      questions: gen.questions,
      nodesState: null,
      solvedMap: {},
      wrongMap: {},
      firstTryCount: 0,
      earnedCash: 0,
      createdAt: Date.now()
    };

    engine.enterMountainDungeon(gen.questions.length, hits, null);
    persistDungeonSession();
    syncHUD();
    showToast('⛰️ ' + gen.stage.fullLabel + ' (15문제) 시작!');
  }

  function startDesertDungeon() {
    if (!WorldApp.desertBank) {
      showToast('🏜️ 사막 문제 은행을 불러오는 중이에요!');
      return;
    }
    weaponDrawerOpen = false;
    resetJoystickFn();
    const pid = WorldApp.state.getActiveProfileId();
    const g = WorldApp.state.getGrade();
    const hits = WorldApp.state.getWeaponMiningHits();
    const seenIds = WorldApp.state.getDesertSeenIds();

    WorldApp.desertBank.pickQuestions(WorldApp.state.DUNGEON_QUESTION_COUNT, seenIds)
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
          grade: g,
          questions: qs,
          nodesState: null,
          solvedMap: {},
          wrongMap: {},
          firstTryCount: 0,
          earnedCash: 0,
          createdAt: Date.now()
        };
        engine.enterDesertDungeon(qs.length, hits);
        syncHUD();
        showToast('🏜️ 사막 던전 새 문제 ' + qs.length + '개 출제! (총 ' + picked.totalBankSize + '문제 풀)');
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
    if (global.MathBank && global.MathBank.sound) {
      global.MathBank.sound.playVictory();
      global.MathBank.sound.burstConfetti(32);
    }

    dungeonSession = null;
    syncHUD();

    WorldApp.quiz.openDesertClearModal(
      { correctCount: correctCount, totalQuestions: total, earnedCash: earned },
      function onRetry() {
        engine.setPaused(false);
        startDesertDungeon();
      },
      function onGoHub() {
        engine.returnToHub();
        engine.setPaused(false);
        syncHUD();
      }
    );
  }

  function returnToHub() {
    weaponDrawerOpen = false;
    resetJoystickFn();
    const wasArcade = !!(engine && engine.isInArcade && engine.isInArcade());
    const wasDesert = !!(dungeonSession && dungeonSession.dungeonType === 'desert');
    if (dungeonSession && !wasDesert) {
      persistDungeonSession(); // 산 던전은 나가기 직전 현재 상태 저장!
    }
    dungeonSession = null;
    engine.returnToHub();
    syncHUD();
    showToast((wasDesert || wasArcade) ? '🏝️ 메인 섬으로 돌아왔어요!' : '🏝️ 진행을 저장하고 메인 섬으로 돌아왔어요!');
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
          if (res && res.correct) {
            dungeonSession.firstTryCount += 1;
            const reward = WorldApp.state.calcQuestionCash();
            WorldApp.state.addCash(reward.total);
            dungeonSession.earnedCash += reward.total;
            showToast('💰 +' + reward.total + ' 캐쉬 획득!');
          }
          engine.completeMineNode(nodeIndex);
          syncHUD();
          if (Object.keys(dungeonSession.solvedMap).length >= dungeonSession.questions.length) {
            setTimeout(finishDesertDungeon, 420);
          }
        },
        onCancel: function () {
          engine.setPaused(false);
        }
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
      onWrong: function () {
        if (!dungeonSession) return;
        dungeonSession.wrongMap = dungeonSession.wrongMap || {};
        dungeonSession.wrongMap[nodeIndex] = true;
        persistDungeonSession();
      },
      onSolved: function (res) {
        engine.setPaused(false);
        dungeonSession.solvedMap[nodeIndex] = true;
        if (res.firstTry && !dungeonSession.wrongMap[nodeIndex]) {
          dungeonSession.firstTryCount += 1;
        }

        const reward = WorldApp.state.calcQuestionCash();
        WorldApp.state.addCash(reward.total);
        dungeonSession.earnedCash += reward.total;

        engine.completeMineNode(nodeIndex);
        persistDungeonSession();
        syncHUD();
        showToast('💰 +' + reward.total + ' 캐쉬 획득!');
      },
      onCancel: function () {
        engine.setPaused(false);
      }
    });
  }

  function openSummitChest() {
    if (!dungeonSession) return;
    closeWeaponDrawer();
    pauseEngine();
    const total = dungeonSession.questions.length;
    const firstTry = dungeonSession.firstTryCount;
    const earned = dungeonSession.earnedCash;

    const clearInfo = WorldApp.state.applyDungeonClear(firstTry, total);
    if (global.MathBank && global.MathBank.sound) {
      global.MathBank.sound.playVictory();
      global.MathBank.sound.burstConfetti(36);
    }

    dungeonSession = null;
    syncHUD();

    WorldApp.quiz.openClearSummaryModal(
      Object.assign({}, clearInfo, {
        firstTryCorrect: firstTry,
        totalQuestions: total,
        earnedCash: earned
      }),
      function onOpenBox() {
        engine.returnToHub();
        syncHUD();
        openGacha();
      },
      function onGoHub() {
        engine.returnToHub();
        engine.setPaused(false);
        syncHUD();
      }
    );
  }

  function openShop() {
    closeWeaponDrawer();
    pauseEngine();
    WorldApp.shop.openShopModal({
      onChanged: function (slot) {
        engine.refreshHero(WorldApp.state.get().equipped, slot);
        if (slot === 'weapon') {
          engine.updateWeaponMiningPower(WorldApp.state.getWeaponMiningHits());
        }
        syncHUD();
      },
      onClosed: function () {
        engine.setPaused(false);
        syncHUD();
      }
    });
  }

  function openGacha() {
    closeWeaponDrawer();
    pauseEngine();
    WorldApp.shop.openGachaModal({
      onChanged: function (slot) {
        engine.refreshHero(WorldApp.state.get().equipped, slot);
        if (slot === 'weapon') {
          engine.updateWeaponMiningPower(WorldApp.state.getWeaponMiningHits());
        }
        syncHUD();
      },
      onClosed: function () {
        engine.setPaused(false);
        syncHUD();
      }
    });
  }

  function openMyHome() {
    if (!WorldApp.myhome || typeof WorldApp.myhome.mount !== 'function') {
      showToast('🏠 마이홈을 불러오는 중이에요! 잠시 후 다시 눌러 주세요.');
      return;
    }
    closeWeaponDrawer();
    resetJoystickFn();
    // 메인월드 WebGL 렌더 루프를 완전히 일시 중지하여 모바일 발열·프레임 저하 방지
    if (engine && engine.setSuspended) engine.setSuspended(true);
    else pauseEngine();

    const s = WorldApp.state.get();
    WorldApp.myhome.mount({
      profileId: WorldApp.state.getActiveProfileId(),
      grade: WorldApp.state.getGrade(),
      parentEl: document.body,
      cashAdapter: {
        getCash: function () { return WorldApp.state.get().cash; },
        spendCash: function (amount) { return WorldApp.state.spendCash(amount); }
      },
      unlockedHeroes: (s.unlockedHeroes || ['apollo_kid']).slice(),
      equipped: Object.assign({}, s.equipped),
      unequipped: Object.assign({}, s.unequipped),
      muted: !!(s.settings && s.settings.muted),
      onExit: function () {
        WorldApp.state.sync3DUnequipRuntime();
        if (engine) {
          if (engine.setSuspended) engine.setSuspended(false);
          engine.setPaused(false);
          engine.refreshHero(WorldApp.state.get().equipped, null);
          engine.refreshMyHomeLockState && engine.refreshMyHomeLockState();
        }
        syncHUD();
      }
    });
  }

  function startArcadeGame(gameId) {
    closeWeaponDrawer();
    resetJoystickFn();
    dungeonSession = null;
    if (engine && engine.enterArcadeGame) {
      engine.enterArcadeGame(gameId);
    }
    syncHUD();
  }

  function openArcadeLobby() {
    if (!WorldApp.arcadeUI) {
      showToast('🎮 신전 게임장을 불러오는 중이에요!');
      return;
    }
    closeWeaponDrawer();
    pauseEngine();
    WorldApp.arcadeUI.openLobbyModal({
      onSelectGame: function (gid) {
        startArcadeGame(gid);
      },
      onClosed: function () {
        engine.setPaused(false);
        syncHUD();
      }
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
    if (!WorldApp.arcadeUI) {
      returnToHub();
      engine.setPaused(false);
      return;
    }
    WorldApp.arcadeUI.openResultModal(result, {
      onReplay: function (gid) {
        startArcadeGame(gid);
      },
      onLobby: function () {
        engine.returnToHub();
        syncHUD();
        openArcadeLobby();
      },
      onHub: function () {
        engine.returnToHub();
        engine.setPaused(false);
        syncHUD();
      }
    });
    syncHUD();
  }

  function openParentSettingsFlow() {
    closeWeaponDrawer();
    pauseEngine();
    WorldApp.shop.openParentGateModal({
      onPassed: function () {
        WorldApp.shop.openSettingsModal({
          onBeforeProfileSwitch: function () {
            if (dungeonSession) {
              persistDungeonSession(); // 전환 전, 원래 아이 프로필에 안전 저장
              dungeonSession = null;
              engine.returnToHub();
            } else if (engine && engine.isInArcade && engine.isInArcade()) {
              engine.returnToHub();
            }
          },
          onProfileSwitch: function () {
            syncAudioAndCameraFromState();
            engine.refreshHero(WorldApp.state.get().equipped, null);
            engine.updateWeaponMiningPower(WorldApp.state.getWeaponMiningHits());
            syncHUD();
            showToast('👦 ' + WorldApp.state.getProfileName() + ' 프로필 적용!');
          },
          onProfileRenamed: function () {
            syncHUD();
          },
          onStageChanged: function () {
            // 현재 플레이 중인 산 던전의 학년·단계가 바뀌면 이전 세션을 안전 종료하고 허브 복귀
            if (dungeonSession && dungeonSession.dungeonType === 'mountain') {
              dungeonSession = null;
              engine.returnToHub();
            }
            syncHUD();
          },
          onSnapshotRestored: function () {
            // 복원 직전 던전 세션을 복원본에 덮어쓰지 않고 안전 폐기 후 허브 복귀
            if (dungeonSession) {
              dungeonSession = null;
              engine.returnToHub();
            }
            syncAudioAndCameraFromState();
            engine.refreshHero(WorldApp.state.get().equipped, null);
            syncHUD();
            showToast('📂 저장된 백업을 복원했어요!');
          },
          onEquipmentReset: function () {
            engine.refreshHero(WorldApp.state.get().equipped, null);
            engine.updateWeaponMiningPower(WorldApp.state.getWeaponMiningHits());
            syncHUD();
          },
          onSettingsChanged: function () {
            syncAudioAndCameraFromState();
            engine.refreshHero(WorldApp.state.get().equipped, null);
            syncHUD();
          },
          onMyHomeLockChanged: function (unlocked) {
            if (engine && engine.refreshMyHomeLockState) engine.refreshMyHomeLockState();
            syncHUD();
            showToast(unlocked ? '🔓 마이홈 잠금이 해제되었어요!' : '🔒 마이홈을 다시 잠갔어요.');
          },
          onTestMyHome: function () {
            openMyHome();
          },
          onArcadeLockChanged: function (unlocked) {
            if (engine && engine.refreshArcadeLockState) engine.refreshArcadeLockState();
            syncHUD();
            showToast(unlocked ? '🔓 신전 게임장 잠금이 해제되었어요!' : '🔒 신전 게임장을 다시 잠갔어요.');
          },
          onTestArcade: function () {
            openArcadeLobby();
          },
          onClosed: function () {
            engine.setPaused(false);
            syncHUD();
          }
        });
      },
      onCancel: function () {
        engine.setPaused(false);
      }
    });
  }

  /* ===================== 가상 조이스틱 + 이동 중 멀티터치 점프 바인딩 ===================== */
  function bindJoystick() {
    const base = document.getElementById('joystick-base');
    const knob = document.getElementById('joystick-knob');
    if (!base || !knob) return;

    let activeId = null;
    let cx = 0, cy = 0, maxR = 38;

    function updateStick(clientX, clientY) {
      if (engine && engine.isPaused && engine.isPaused()) {
        resetStick();
        return;
      }
      const dx = clientX - cx;
      const dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      const clamped = Math.min(dist, maxR);
      const ang = Math.atan2(dy, dx);
      const ox = Math.cos(ang) * clamped;
      const oy = Math.sin(ang) * clamped;
      knob.style.transform = 'translate(' + ox.toFixed(1) + 'px, ' + oy.toFixed(1) + 'px)';
      if (engine) engine.setMoveVector(ox / maxR, oy / maxR);
    }

    function resetStick() {
      if (activeId !== null && base.releasePointerCapture) {
        try { base.releasePointerCapture(activeId); } catch (_) {}
      }
      activeId = null;
      knob.style.transform = 'translate(0px, 0px)';
      if (engine) engine.setMoveVector(0, 0);
    }

    resetJoystickFn = resetStick;

    base.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      closeWeaponDrawer();
      if (engine && engine.isPaused && engine.isPaused()) return;
      if (activeId !== null) return;
      activeId = e.pointerId;
      const rect = base.getBoundingClientRect();
      cx = rect.left + rect.width / 2;
      cy = rect.top + rect.height / 2;
      maxR = rect.width * 0.34;
      if (base.setPointerCapture) {
        try { base.setPointerCapture(e.pointerId); } catch (_) {}
      }
      updateStick(e.clientX, e.clientY);
    });

    base.addEventListener('pointermove', function (e) {
      if (e.pointerId !== activeId) return;
      e.preventDefault();
      updateStick(e.clientX, e.clientY);
    });

    base.addEventListener('pointerup', function (e) {
      if (e.pointerId === activeId) resetStick();
    });
    base.addEventListener('pointercancel', function (e) {
      if (e.pointerId === activeId) resetStick();
    });
  }

  function bindUI() {
    bindJoystick();

    // 점프 버튼: pointerdown으로 즉시 반응 (조이스틱과 동시 멀티터치 이동+점프 완벽 지원!)
    const jumpBtn = document.getElementById('btn-jump');
    jumpBtn.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      e.stopPropagation();
      closeWeaponDrawer();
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
      let timer = null;
      let triggered = false;
      let activePid = null;

      const cancel = function (notifyShort) {
        if (timer) {
          clearTimeout(timer);
          timer = null;
        }
        el.classList.remove('is-holding');
        if (activePid !== null && el.releasePointerCapture) {
          try { el.releasePointerCapture(activePid); } catch (_) {}
        }
        activePid = null;
        if (notifyShort && !triggered && typeof onShortTap === 'function') {
          onShortTap();
        }
      };

      el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      el.addEventListener('pointerdown', function (e) {
        if (e.button && e.button !== 0) return;
        e.preventDefault();
        closeWeaponDrawer();
        triggered = false;
        activePid = e.pointerId;
        el.classList.add('is-holding');
        if (el.setPointerCapture) {
          try { el.setPointerCapture(e.pointerId); } catch (_) {}
        }
        timer = setTimeout(function () {
          timer = null;
          triggered = true;
          el.classList.remove('is-holding');
          if (activePid !== null && el.releasePointerCapture) {
            try { el.releasePointerCapture(activePid); } catch (_) {}
          }
          activePid = null;
          onTrigger();
        }, holdMs);
      });
      el.addEventListener('pointerup', function (e) {
        if (e.pointerId === activePid) cancel(true);
      });
      el.addEventListener('pointercancel', function (e) {
        if (e.pointerId === activePid) cancel(false);
      });
      el.addEventListener('pointerleave', function (e) {
        if (e.pointerId === activePid) cancel(false);
      });
    }

    const notifyLongPressHint = function () {
      showToast('⚙️ 설정 버튼을 1초간 길게 누르면 부모님 설정이 열려요!');
    };
    bindLongPress(document.getElementById('btn-grade-badge'), 1000, openParentSettingsFlow, notifyLongPressHint);
    bindLongPress(document.getElementById('btn-settings'), 1000, openParentSettingsFlow, notifyLongPressHint);
    document.getElementById('btn-open-pending-box').addEventListener('click', openGacha);
    document.getElementById('btn-return-hub').addEventListener('click', returnToHub);

    document.getElementById('btn-mute').addEventListener('click', function () {
      closeWeaponDrawer();
      const s = WorldApp.state.get();
      const nextMuted = !s.settings.muted;
      WorldApp.state.updateSettings({ muted: nextMuted });
      syncAudioAndCameraFromState();
      syncHUD();
    });

    document.getElementById('btn-cam-zoom').addEventListener('click', function () {
      closeWeaponDrawer();
      const s = WorldApp.state.get();
      const nextClose = !s.settings.camClose;
      WorldApp.state.updateSettings({ camClose: nextClose });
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

    // 앱 백그라운드 전환 시 현재 던전 상태 자동 저장
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') {
        persistDungeonSession();
        WorldApp.state.save();
      }
    });
    global.addEventListener('pagehide', function () {
      persistDungeonSession();
      WorldApp.state.save();
    });
  }

  function boot() {
    WorldApp.state.init();

    const canvasWrap = document.getElementById('world-canvas-wrap');
    const ctxBtn = document.getElementById('btn-context-action');
    const ctxIco = document.getElementById('ctx-act-ico');
    const ctxLbl = document.getElementById('ctx-act-label');
    const guideEl = document.getElementById('guide-banner');
    let lastGuide = '';
    let lastCtxKey = '';

    engine = WorldApp.world3d.create(canvasWrap, {
      onOpenShop: openShop,
      onEnterMountain: startOrResumeMountainDungeon,
      onEnterDesert: startDesertDungeon,
      onEnterMyHome: openMyHome,
      onOpenArcade: openArcadeLobby,
      onArcadeHud: handleArcadeHud,
      onArcadeFinish: handleArcadeFinish,
      onOpenQuiz: openDungeonQuiz,
      onOpenSummitChest: openSummitChest,
      onNodesChanged: function () { persistDungeonSession(); },
      onCanvasPointerDown: closeWeaponDrawer,
      onToast: showToast,
      onContextChange: function (info) {
        if (info.guide && info.guide !== lastGuide) {
          lastGuide = info.guide;
          guideEl.textContent = info.guide;
        }
        const key = info.visible ? (info.ico + '|' + info.label) : 'off';
        if (key !== lastCtxKey) {
          lastCtxKey = key;
          ctxBtn.classList.toggle('is-hidden', !info.visible);
          if (info.visible) {
            ctxIco.textContent = info.ico || '⚡';
            ctxLbl.textContent = info.label || '선택';
          }
        }
      }
    });
    syncAudioAndCameraFromState();

    bindUI();
    syncHUD();
  }

  function waitAndBoot() {
    if (WorldApp.world3d && global.MythRPG && global.MythRPG.viewer3d) {
      boot();
      return;
    }
    let booted = false;
    function tryBoot() {
      if (booted) return;
      if (WorldApp.world3d && global.MythRPG && global.MythRPG.viewer3d) {
        booted = true;
        boot();
      }
    }
    global.addEventListener('world3d:ready', tryBoot);
    global.addEventListener('myth3d:ready', tryBoot);
    setTimeout(tryBoot, 350);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', waitAndBoot);
  } else {
    waitAndBoot();
  }
})(window);
