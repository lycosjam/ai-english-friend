/* =========================================================
   js/app.js · 올림포스 3D 수학 월드 v2 메인 컨트롤러
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});

  let engine = null;
  let dungeonSession = null; // { grade, stageIndex, stage, questions, nodesState, solvedMap, firstTryCount, earnedCash }
  let weaponDrawerOpen = false;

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
    if (!dungeonSession) return;
    if (engine) dungeonSession.nodesState = engine.exportNodesState();
    WorldApp.state.saveActiveDungeon(dungeonSession);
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
    const drawer = document.getElementById('weapon-drawer');
    const listEl = document.getElementById('weapon-drawer-list');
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

    document.getElementById('hud-grade-text').textContent = g + '학년';
    document.getElementById('hud-cash-val').textContent = s.cash.toLocaleString();
    document.getElementById('hud-stage-text').textContent = '⛰️ ' + st.shortLabel;

    document.getElementById('mute-ico').textContent = s.settings.muted ? '🔇' : '🔊';
    document.getElementById('cam-zoom-lbl').textContent = s.settings.camClose ? '멀리' : '가까이';

    const inDungeon = !!dungeonSession;
    document.getElementById('btn-return-hub').classList.toggle('is-hidden', !inDungeon);
    document.getElementById('hud-dungeon-progress').classList.toggle('is-hidden', !inDungeon);

    if (inDungeon) {
      const solvedCnt = Object.keys(dungeonSession.solvedMap || {}).length;
      document.getElementById('hud-rock-count').textContent = solvedCnt + ' / ' + dungeonSession.questions.length;
      document.getElementById('hud-correct-count').textContent = String(dungeonSession.firstTryCount || 0);
    }

    const boxBtn = document.getElementById('btn-open-pending-box');
    const showBoxes = !inDungeon && s.pendingBoxes > 0;
    boxBtn.classList.toggle('is-hidden', !showBoxes);
    document.getElementById('hud-box-count').textContent = String(s.pendingBoxes);

    renderWeaponSlot();
    renderWeaponDrawer();
  }

  function startOrResumeMountainDungeon() {
    weaponDrawerOpen = false;
    const g = WorldApp.state.getGrade();
    const s = WorldApp.state.get();
    const hits = WorldApp.state.getWeaponMiningHits();
    const saved = WorldApp.state.getActiveDungeon();

    // 저장된 진행 중 던전이 있고 현재 학년과 일치하면 이어하기!
    if (saved && saved.grade === g && Array.isArray(saved.questions) && saved.questions.length > 0) {
      dungeonSession = saved;
      engine.enterMountainDungeon(saved.questions.length, hits, saved.nodesState || null);
      syncHUD();
      const solvedCnt = Object.keys(saved.solvedMap || {}).length;
      showToast('⛰️ 산 던전 이어하기! (' + solvedCnt + ' / ' + saved.questions.length + ')');
      return;
    }

    // 새로 시작: 매번 새로운 랜덤 연산 문제 15개 생성
    const gen = WorldApp.stages.generateDungeonQuestions(g, s.stageIndex, WorldApp.state.DUNGEON_QUESTION_COUNT);
    dungeonSession = {
      grade: g,
      stageIndex: s.stageIndex,
      stage: gen.stage,
      questions: gen.questions,
      nodesState: null,
      solvedMap: {},
      firstTryCount: 0,
      earnedCash: 0,
      createdAt: Date.now()
    };

    engine.enterMountainDungeon(gen.questions.length, hits, null);
    persistDungeonSession();
    syncHUD();
    showToast('⛰️ ' + gen.stage.fullLabel + ' (15문제) 시작!');
  }

  function returnToHub() {
    weaponDrawerOpen = false;
    if (dungeonSession) {
      persistDungeonSession(); // 나가기 직전 현재 상태 저장!
    }
    dungeonSession = null;
    engine.returnToHub();
    syncHUD();
    showToast('🏝️ 진행을 저장하고 메인 섬으로 돌아왔어요!');
  }

  function openDungeonQuiz(nodeIndex) {
    if (!dungeonSession || dungeonSession.solvedMap[nodeIndex]) return;
    weaponDrawerOpen = false;
    renderWeaponDrawer();
    engine.setPaused(true);

    const q = dungeonSession.questions[nodeIndex];
    WorldApp.quiz.openQuestionModal({
      question: q,
      stage: dungeonSession.stage,
      rockNo: Object.keys(dungeonSession.solvedMap).length + 1,
      totalRocks: dungeonSession.questions.length,
      onSolved: function (res) {
        engine.setPaused(false);
        dungeonSession.solvedMap[nodeIndex] = true;
        if (res.firstTry) {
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
    engine.setPaused(true);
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
    weaponDrawerOpen = false;
    renderWeaponDrawer();
    engine.setPaused(true);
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
    weaponDrawerOpen = false;
    renderWeaponDrawer();
    engine.setPaused(true);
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

  function openParentSettingsFlow() {
    weaponDrawerOpen = false;
    renderWeaponDrawer();
    engine.setPaused(true);
    WorldApp.shop.openParentGateModal({
      onPassed: function () {
        WorldApp.shop.openSettingsModal({
          onGradeSwitch: function (nextG) {
            if (dungeonSession) {
              persistDungeonSession();
              dungeonSession = null;
              engine.returnToHub();
            }
            engine.refreshHero(WorldApp.state.get().equipped, null);
            syncHUD();
            showToast('🎒 ' + nextG + '학년 프로필 적용!');
          },
          onSettingsChanged: function () {
            engine.refreshHero(WorldApp.state.get().equipped, null);
            syncHUD();
          },
          onToast: showToast,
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
      activeId = null;
      knob.style.transform = 'translate(0px, 0px)';
      if (engine) engine.setMoveVector(0, 0);
    }

    base.addEventListener('pointerdown', function (e) {
      e.preventDefault();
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
      jumpBtn.classList.add('is-pressed');
      if (engine) engine.jump();
    });
    const clearJumpPress = function () { jumpBtn.classList.remove('is-pressed'); };
    jumpBtn.addEventListener('pointerup', clearJumpPress);
    jumpBtn.addEventListener('pointercancel', clearJumpPress);
    jumpBtn.addEventListener('pointerleave', clearJumpPress);

    document.getElementById('btn-context-action').addEventListener('click', function () {
      if (engine) engine.interactNearest();
    });

    document.getElementById('btn-grade-badge').addEventListener('click', openParentSettingsFlow);
    document.getElementById('btn-settings').addEventListener('click', openParentSettingsFlow);
    document.getElementById('btn-open-pending-box').addEventListener('click', openGacha);
    document.getElementById('btn-return-hub').addEventListener('click', returnToHub);

    document.getElementById('btn-mute').addEventListener('click', function () {
      const s = WorldApp.state.get();
      const nextMuted = !s.settings.muted;
      WorldApp.state.updateSettings({ muted: nextMuted });
      if (global.MythRPG && global.MythRPG.audio) global.MythRPG.audio.setMuted(nextMuted);
      syncHUD();
    });

    document.getElementById('btn-cam-zoom').addEventListener('click', function () {
      const s = WorldApp.state.get();
      const nextClose = !s.settings.camClose;
      WorldApp.state.updateSettings({ camClose: nextClose });
      if (engine) engine.setCamClose(nextClose);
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
    const s = WorldApp.state.get();
    if (global.MythRPG && global.MythRPG.audio) {
      global.MythRPG.audio.setMuted(!!s.settings.muted);
    }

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
      onOpenQuiz: openDungeonQuiz,
      onOpenSummitChest: openSummitChest,
      onNodesChanged: function () { persistDungeonSession(); },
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
    engine.setCamClose(!!s.settings.camClose);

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
