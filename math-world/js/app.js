/* =========================================================
   js/app.js · 올림포스 3D 수학 월드 메인 컨트롤러
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});

  let engine = null;
  let dungeonSession = null; // { stage, questions, solvedMap, firstTryCount, streak, earnedCash }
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

  function renderWeaponSlot() {
    const s = WorldApp.state.get();
    const data = global.MythRPG && global.MythRPG.data;
    const art = global.MythRPG && global.MythRPG.art;
    const w = data && data.getItem(s.equipped.weaponId);
    const rInfo = WorldApp.state.getRarityInfo(w ? w.rarity : 'common');

    const dot = document.getElementById('ws-rarity-dot');
    const ico = document.getElementById('ws-icon');
    const nm = document.getElementById('ws-name');
    if (dot) dot.style.background = rInfo.color;
    if (ico) ico.innerHTML = (art && art.renderItemThumb && w) ? art.renderItemThumb(w, false) : '🗡️';
    if (nm) nm.textContent = w ? w.name : '나무 검';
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

    listEl.innerHTML = owned.map(function (w) {
      const isEq = s.equipped.weaponId === w.id;
      const thumb = (art && art.renderItemThumb) ? art.renderItemThumb(w, false) : '⚔️';
      return (
        '<button type="button" class="wd-item' + (isEq ? ' is-equipped' : '') + '" data-wid="' + w.id + '">' +
          '<div class="wd-item-ico">' + thumb + '</div>' +
          '<div class="wd-item-name">' + w.name + '</div>' +
        '</button>'
      );
    }).join('');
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
      const solvedCnt = Object.keys(dungeonSession.solvedMap).length;
      document.getElementById('hud-rock-count').textContent = solvedCnt + ' / ' + dungeonSession.questions.length;
      document.getElementById('hud-correct-count').textContent = String(dungeonSession.firstTryCount);
    }

    const boxBtn = document.getElementById('btn-open-pending-box');
    const showBoxes = !inDungeon && s.pendingBoxes > 0;
    boxBtn.classList.toggle('is-hidden', !showBoxes);
    document.getElementById('hud-box-count').textContent = String(s.pendingBoxes);

    renderWeaponSlot();
    renderWeaponDrawer();
  }

  function startMountainDungeon() {
    weaponDrawerOpen = false;
    const g = WorldApp.state.getGrade();
    const s = WorldApp.state.get();
    const gen = WorldApp.stages.generateDungeonQuestions(g, s.stageIndex, 10);

    dungeonSession = {
      stage: gen.stage,
      questions: gen.questions,
      solvedMap: {},
      firstTryCount: 0,
      streak: 0,
      earnedCash: 0
    };

    const hits = WorldApp.state.getWeaponMiningHits();
    engine.enterMountainDungeon(gen.questions.length, hits);
    syncHUD();
    showToast('⛰️ ' + gen.stage.fullLabel + ' 시작!');
  }

  function returnToHub() {
    weaponDrawerOpen = false;
    dungeonSession = null;
    engine.returnToHub();
    syncHUD();
    showToast('🏝️ 메인 섬으로 돌아왔어요!');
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
          dungeonSession.streak += 1;
        } else {
          dungeonSession.streak = 0;
        }

        const reward = WorldApp.state.calcQuestionCash(
          WorldApp.state.get().stageIndex,
          res.firstTry,
          dungeonSession.streak
        );
        WorldApp.state.addCash(reward.total);
        dungeonSession.earnedCash += reward.total;

        engine.completeMineNode(nodeIndex);
        syncHUD();

        const bonusTxt = reward.comboBonus > 0 ? (' (🔥 콤보 +' + reward.comboBonus + '!)') : '';
        showToast('💰 +' + reward.total + ' 캐쉬 획득!' + bonusTxt);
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
        syncHUD();
      },
      onClosed: function () {
        engine.setPaused(false);
        syncHUD();
      }
    });
  }

  function openSettings() {
    weaponDrawerOpen = false;
    renderWeaponDrawer();
    engine.setPaused(true);
    WorldApp.shop.openSettingsModal({
      onGradeSwitch: function (nextG) {
        if (dungeonSession) {
          dungeonSession = null;
          engine.returnToHub();
        }
        engine.refreshHero(WorldApp.state.get().equipped, null);
        syncHUD();
        showToast('🎒 ' + nextG + '학년 모드로 전환했어요!');
      },
      onSettingsChanged: function () {
        syncHUD();
      },
      onClosed: function () {
        engine.setPaused(false);
        syncHUD();
      }
    });
  }

  /* ===================== 가상 조이스틱 바인딩 ===================== */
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

  /* ===================== UI 버튼 바인딩 ===================== */
  function bindUI() {
    bindJoystick();

    document.getElementById('btn-jump').addEventListener('click', function () {
      if (engine) engine.jump();
    });

    document.getElementById('btn-context-action').addEventListener('click', function () {
      if (engine) engine.interactNearest();
    });

    document.getElementById('btn-grade-badge').addEventListener('click', openSettings);
    document.getElementById('btn-settings').addEventListener('click', openSettings);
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

    // 보유 무기 빠른 교체 슬롯
    document.getElementById('btn-weapon-slot').addEventListener('click', function () {
      weaponDrawerOpen = !weaponDrawerOpen;
      renderWeaponDrawer();
    });

    document.getElementById('weapon-drawer-list').addEventListener('click', function (e) {
      const item = e.target.closest('[data-wid]');
      if (!item) return;
      const wid = item.getAttribute('data-wid');
      WorldApp.state.equip('weapon', wid);
      if (global.MythRPG && global.MythRPG.audio) global.MythRPG.audio.playEquip();
      if (engine) engine.refreshHero(WorldApp.state.get().equipped, 'weapon');
      weaponDrawerOpen = false;
      syncHUD();
      const w = global.MythRPG && global.MythRPG.data && global.MythRPG.data.getItem(wid);
      if (w) showToast('⚔️ ' + w.name + ' 장착!');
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
      onEnterMountain: startMountainDungeon,
      onOpenQuiz: openDungeonQuiz,
      onOpenSummitChest: openSummitChest,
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
