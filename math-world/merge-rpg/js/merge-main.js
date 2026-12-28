/**
 * merge-rpg/js/merge-main.js (v3.2)
 * 올림포스 15칸 원스크린 순수 변신 머지 RPG 통합 진입·종료 컨트롤러
 * - window.WorldApp.mergeRpg 공개 인터페이스 100% 호환 (app.js & parent-settings.js 직결)
 */
import {
  getTierInfo, getTierBadgeText, CONSUMABLES,
  resolveArenaTheme, getArenaThemeMeta
} from './data/merge-config.js?v=20261228b';
import { getHeroMeta } from './data/merge-heroes.js?v=20261211f';
import { mergeBridge } from './core/merge-bridge.js?v=20261211f';
import { mergeStore } from './core/merge-store.js?v=20261228b';
import {
  summonUnit, moveOrMergeSlot, placeOverflowToBoard, findMergeablePairs,
  getBoardUnits, getUnitUpgradePreview, upgradeUnitWithCash, trashUnitAt
} from './core/merge-roster.js?v=20261228a';
import { buyTickets, buyConsumable, selectBattleConsumable } from './core/merge-shop.js?v=20261228a';
import { MergeBattleSim, getStageInfo } from './core/merge-battle-sim.js?v=20261228b';
import { Merge3DStage } from './scene3d/merge-3d-stage.js?v=20261228b';
import { mergeSfx, burstCelebrationConfetti } from './scene3d/merge-3d-fx.js?v=20261214a';
import { svgIcon, heroPortraitSvg } from './ui/merge-ui-icons.js?v=20261228a';
import {
  renderHudHTML, renderParentModalHTML, makeParentGateQuiz, renderParentGateModalHTML
} from './ui/merge-ui-hud.js?v=20261228b';
import {
  renderBattleTabHTML, renderBattleResultModalHTML,
  renderUnitPopoverHTML, renderUpgradeConfirmModalHTML, renderTrashConfirmModalHTML
} from './ui/merge-ui-battle.js?v=20261228b';
import { renderCodexTabHTML, renderCodexHeroPreviewHTML } from './ui/merge-ui-summon.js?v=20261228a';
import { renderShopTabHTML } from './ui/merge-ui-shop.js?v=20261228a';
import { renderTutorialBannerHTML } from './ui/merge-ui-tutorial.js?v=20261228a';
import { renderSimDrawerHTML, runSimTestAction } from './ui/merge-ui-sim.js?v=20261228a';

let active = null;

function createShellHTML(integrated) {
  return `
    <div class="mrg-shell">
      <header class="mrg-hud" data-role="hud"></header>
      <div data-role="tuto"></div>
      <div class="mrg-sim-drawer" data-role="sim-drawer"></div>
      <main class="mrg-content is-battle-mode" data-role="content"></main>
      <nav class="mrg-nav">
        <button type="button" class="mrg-nav-btn is-active" data-action="nav-tab" data-tab="battle">
          <span class="mrg-nav-ico">${svgIcon('navBattle', 22)}</span><span>전투</span>
        </button>
        <button type="button" class="mrg-nav-btn" data-action="nav-tab" data-tab="codex">
          <span class="mrg-nav-ico">${svgIcon('navCodex', 22)}</span><span>도감</span>
        </button>
        <button type="button" class="mrg-nav-btn" data-action="nav-tab" data-tab="shop">
          <span class="mrg-nav-ico">${svgIcon('navShop', 22)}</span><span>상점</span>
        </button>
      </nav>
      <div class="mrg-modal-overlay" data-role="modal-ov">
        <div class="mrg-modal-card" data-role="modal-body"></div>
      </div>
      <div class="mrg-lock-overlay" data-role="lock-ov">
        <div class="mrg-lock-card">
          <h3>오늘 게임 시간이 끝났어요!</h3>
          <p class="mrg-modal-sub">진행 상황이 자동으로 저장되었어요. 내일 또 만나요!</p>
          <div class="mrg-modal-actions">
            ${integrated
              ? '<button type="button" class="mrg-btn-primary" data-action="exit-world">모험 지도로 가기</button>'
              : '<button type="button" class="mrg-btn-primary" data-action="sim-act" data-kind="nextday">다음 날 (Day+1)</button>'}
          </div>
        </div>
      </div>
      <div class="mrg-toast" data-role="toast"></div>
    </div>
  `;
}

function renderNewHeroModalHTML(unit) {
  const meta = getHeroMeta(unit.heroId);
  const t = getTierInfo(unit.tier);
  const badge = getTierBadgeText(unit.tier, unit.transcend || 0);
  return `
    <div class="mrg-modal-inner mrg-result-box" data-animate="cinema">
      <div class="mrg-new-badge">${svgIcon('sparkle', 18)} NEW 영웅 변신!</div>
      ${heroPortraitSvg(meta.id, 96, false)}
      <span class="mrg-tier-pill" style="background:${t.color}">${badge}단계</span>
      <h3 class="mrg-new-name" style="color:${t.color}">${meta.name}</h3>
      <p class="mrg-modal-sub">${meta.title} · ${meta.skillTitle}</p>
      <div class="mrg-modal-actions">
        <button type="button" class="mrg-btn-primary" data-action="close-modal">멋져요!</button>
      </div>
    </div>
  `;
}

export function mountMergeRpg(optionsOrEl = {}, maybeOpts = {}) {
  if (active) unmountMergeRpg({ invokeOnExit: false });

  let options = optionsOrEl || {};
  if (optionsOrEl instanceof HTMLElement) {
    options = Object.assign({}, maybeOpts, { parentEl: optionsOrEl });
  }

  mergeBridge.configure(options);
  const integrated = mergeBridge.isIntegrated() && !options.standalone;
  const parentEl = options.parentEl || document.body;

  const rootEl = document.createElement('div');
  rootEl.id = 'merge-rpg-root';
  rootEl.className = 'mrg-root';
  rootEl.setAttribute('data-theme', getArenaThemeMeta(mergeStore.getTheme()).cssTheme);
  rootEl.innerHTML = createShellHTML(integrated);
  parentEl.appendChild(rootEl);

  const refs = {
    hud: rootEl.querySelector('[data-role="hud"]'),
    tuto: rootEl.querySelector('[data-role="tuto"]'),
    simDrawer: rootEl.querySelector('[data-role="sim-drawer"]'),
    content: rootEl.querySelector('[data-role="content"]'),
    modalOv: rootEl.querySelector('[data-role="modal-ov"]'),
    modalBody: rootEl.querySelector('[data-role="modal-body"]'),
    lockOv: rootEl.querySelector('[data-role="lock-ov"]'),
    toast: rootEl.querySelector('[data-role="toast"]')
  };

  const ui = {
    tab: 'battle',
    battleSpeed: 1,
    selectedStage: null,
    selectedSlot: null,
    inBattle: false,
    simOpen: false,
    theme: mergeStore.getTheme()
  };

  let stage3d = null;
  let sim = null;

  const showToast = (msg, tone = 'info') => {
    if (!refs.toast || !msg) return;
    refs.toast.textContent = msg;
    refs.toast.className = `mrg-toast is-show is-${tone}`;
    clearTimeout(refs.toast._tid);
    refs.toast._tid = setTimeout(() => { refs.toast.className = 'mrg-toast'; }, 2200);
  };

  const clearUnitPopover = () => {
    ui.selectedSlot = null;
    const pop = refs.content.querySelector('[data-role="unit-popover"]');
    if (pop) {
      pop.classList.remove('is-open');
      pop.innerHTML = '';
    }
  };

  const showUnitPopover = (slotIdx) => {
    if (ui.inBattle || ui.tab !== 'battle') return;
    const u = mergeStore.state.board[slotIdx];
    const pop = refs.content.querySelector('[data-role="unit-popover"]');
    const wrap = refs.content.querySelector('.mrg-arena-wrap');
    if (!u || !pop || !wrap) {
      clearUnitPopover();
      return;
    }
    ui.selectedSlot = slotIdx;
    pop.innerHTML = renderUnitPopoverHTML(u, slotIdx, mergeStore.getCash());
    const wrapW = wrap.clientWidth || 380;
    const wrapH = wrap.clientHeight || 420;
    const pos = stage3d && typeof stage3d.getSlotScreenPosition === 'function'
      ? stage3d.getSlotScreenPosition(slotIdx, 1.85)
      : { x: wrapW * 0.5, y: wrapH * 0.45 };
    const clampedX = Math.max(106, Math.min(wrapW - 106, pos ? pos.x : wrapW * 0.5));
    const clampedY = Math.max(134, Math.min(wrapH - 130, pos ? pos.y : wrapH * 0.45));
    pop.style.left = `${Math.round(clampedX)}px`;
    pop.style.top = `${Math.round(clampedY)}px`;
    pop.classList.add('is-open');
  };

  const setTrashZoneState = ({ dragging = false, hover = false } = {}) => {
    const trashEl = refs.content.querySelector('[data-role="trash-zone"]');
    if (!trashEl) return;
    trashEl.classList.toggle('is-dragging', Boolean(dragging));
    trashEl.classList.toggle('is-hover', Boolean(hover));
  };

  const isPointOverTrash = (clientX, clientY) => {
    const trashEl = refs.content.querySelector('[data-role="trash-zone"]');
    if (!trashEl || trashEl.classList.contains('is-hidden')) return false;
    const r = trashEl.getBoundingClientRect();
    const pad = 16;
    return (
      clientX >= r.left - pad &&
      clientX <= r.right + pad &&
      clientY >= r.top - pad &&
      clientY <= r.bottom + pad
    );
  };

  const openModal = (html) => {
    refs.modalBody.innerHTML = html;
    refs.modalOv.classList.add('is-open');
    const cine = refs.modalBody.querySelector('[data-animate="cinema"]');
    if (cine && window.gsap) {
      window.gsap.fromTo(cine, { scale: 0.48, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.38, ease: 'back.out(1.7)' });
    }
  };

  let activeParentGateQuiz = null;

  const closeModal = () => {
    activeParentGateQuiz = null;
    refs.modalOv.classList.remove('is-open');
  };

  const openTrashConfirm = (slotIdx) => {
    clearUnitPopover();
    if (sim.running) return;
    const s = mergeStore.state;
    const unit = s.board[slotIdx];
    if (!unit) return;
    if (getBoardUnits(s).length <= 1) {
      showToast('최소 1명의 영웅은 기지에 남아 있어야 해요!', 'warn');
      return;
    }
    mergeSfx.pop();
    openModal(renderTrashConfirmModalHTML(unit, slotIdx));
  };

  const openParentGateFlow = () => {
    mergeSfx.pop();
    activeParentGateQuiz = makeParentGateQuiz();
    openModal(renderParentGateModalHTML(activeParentGateQuiz));
  };

  const disposeStage = () => {
    if (sim && sim.running) sim.stop();
    if (stage3d) { stage3d.dispose(); stage3d = null; }
  };

  const syncIdleScene = () => {
    if (!stage3d || (sim && sim.running)) return;
    const s = mergeStore.state;
    const stNum = ui.selectedStage || s.stage.current || 1;
    const stInfo = getStageInfo(stNum, s.arena || 1);
    const activeArena = resolveArenaTheme(ui.theme, stInfo.arenaTheme);
    rootEl.setAttribute('data-theme', getArenaThemeMeta(activeArena).cssTheme);
    stage3d.setTheme(activeArena);
    stage3d.setBossMode(stInfo.isBoss);
    stage3d.setBattleMode(false);
    stage3d.syncBoard(s);
    const preview = sim.buildPreviewEnemies(stNum, s.arena || 1);
    stage3d.syncPreviewEnemies(preview);
  };

  const handleBattleFinish = (res) => {
    ui.inBattle = false;
    const s = mergeStore.state;
    if (stage3d) stage3d.playBattleEndFx(res.victory, res.isBoss);
    if (res.victory) {
      ui.selectedStage = s.stage.current;
      if (res.arenaAdvanced) {
        showToast(`제${res.nextArena}경기장이 열렸어요! ST.1부터 새로운 도전!`, 'ok');
      }
    }
    if (s.playTimer.pendingLockAfterBattle) {
      mergeStore.finalizePendingTimeLock();
    }
    renderAll();
    openModal(renderBattleResultModalHTML(res));
  };

  sim = new MergeBattleSim({
    onStart: (simInst) => {
      if (stage3d && simInst.isBossStage) stage3d.playBossIntroZoom();
    },
    onWaveChange: (waveIdx) => {
      if (stage3d) {
        stage3d.syncBattleFrame(sim);
        stage3d.playWaveBanner(waveIdx);
      }
    },
    onAttack: (attacker, target) => {
      if (stage3d) stage3d.playAttackFx(attacker, target);
    },
    onHit: (_src, target, dmg, isCrit, side) => {
      if (stage3d) stage3d.playHitFx(target, dmg, isCrit, side);
    },
    onSkill: (caster, skill, target) => {
      if (stage3d) stage3d.playSkillFx(caster, skill, target);
    },
    onBossTelegraph: (attacker, target) => {
      if (stage3d) stage3d.playBossTelegraph(attacker, target);
    },
    onBossSlam: (_attacker, target) => {
      if (stage3d) stage3d.playBossSlam(target);
    },
    onFinish: handleBattleFinish,
    onStop: () => {
      ui.inBattle = false;
      renderAll();
    }
  });

  const handleDropSlot = (fromIdx, toIdx) => {
    if (sim.running) return;
    clearUnitPopover();
    const res = moveOrMergeSlot(fromIdx, toIdx);
    if (!res.ok) return;
    if (res.action === 'merged') {
      const meta = getHeroMeta(res.unit.heroId);
      const badge = getTierBadgeText(res.unit.tier, res.unit.transcend || 0);
      if (stage3d) {
        stage3d.syncBoard(mergeStore.state);
        stage3d.playMergeFx(toIdx, res.unit.tier, res.isTranscend ? `초월 ${badge}!` : `${badge}단계 변신!`);
      }
      if (res.isTranscend) {
        showToast(`${res.isCrossBranch ? '근·원거리 초월! ' : '초월 성공! '}${meta.name} ${badge}`, 'ok');
      } else if (res.isCrossBranch) {
        showToast(`근·원거리 합체! ${badge}단계 ${meta.name} (근거리)`, 'ok');
      } else {
        showToast(`합체 변신! ${badge}단계 ${meta.name}`, 'ok');
      }
      if (res.isNew) {
        burstCelebrationConfetti('normal');
        openModal(renderNewHeroModalHTML(res.unit));
      }
    } else {
      mergeSfx.pop();
      if (stage3d) stage3d.syncBoard(mergeStore.state);
    }
  };

  const mountArenaStage = () => {
    disposeStage();
    const host = refs.content.querySelector('[data-role="arena-stage"]');
    if (!host) return;
    const s = mergeStore.state;
    const stNum = ui.selectedStage || s.stage.current || 1;
    const stInfo = getStageInfo(stNum, s.arena || 1);
    sim.setSpeed(ui.battleSpeed);
    stage3d = new Merge3DStage(host, {
      onDropSlot: handleDropSlot,
      onSelectSlot: (idx) => {
        if (ui.selectedSlot === idx) {
          clearUnitPopover();
          return;
        }
        mergeSfx.pop();
        showUnitPopover(idx);
      },
      onClearSelection: () => {
        clearUnitPopover();
      },
      onDragStart: () => {
        clearUnitPopover();
        setTrashZoneState({ dragging: true, hover: false });
      },
      onDragTrashHover: (isOver) => {
        setTrashZoneState({ dragging: true, hover: isOver });
      },
      onDragEnd: () => {
        setTrashZoneState({ dragging: false, hover: false });
      },
      isPointOverTrash,
      onDropTrash: (slotIdx) => {
        openTrashConfirm(slotIdx);
      },
      onTick: (dt) => {
        if (sim && sim.running) {
          sim.step(dt);
          if (stage3d) stage3d.syncBattleFrame(sim);
          const buffPill = refs.content.querySelector('[data-role="buff-pill"]');
          if (buffPill) buffPill.classList.toggle('is-show', sim.teamAtkBuffTimer > 0);
        }
      }
    });
    const activeArena = resolveArenaTheme(ui.theme, stInfo.arenaTheme);
    rootEl.setAttribute('data-theme', getArenaThemeMeta(activeArena).cssTheme);
    stage3d.syncBoard(s);
    stage3d.syncPreviewEnemies(sim.buildPreviewEnemies(stNum, s.arena || 1));
    stage3d.init(activeArena, stInfo.isBoss);
  };

  const renderHeader = (s) => {
    refs.hud.innerHTML = renderHudHTML(s);
    refs.tuto.innerHTML = ui.tab === 'battle' ? renderTutorialBannerHTML(s) : '';
    refs.simDrawer.innerHTML = (!integrated && ui.simOpen) ? renderSimDrawerHTML(s, true) : '';
    refs.simDrawer.classList.toggle('is-open', !integrated && ui.simOpen);
    refs.lockOv.classList.toggle('is-open', Boolean(s.playTimer.locked));

    rootEl.querySelectorAll('.mrg-nav-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.tab === ui.tab);
    });
  };

  const renderMain = (s, forceRebuildStage = false) => {
    if (ui.inBattle && ui.tab === 'battle') return;
    refs.content.classList.toggle('is-battle-mode', ui.tab === 'battle');

    if (ui.tab !== 'battle') disposeStage();

    if (ui.tab === 'battle') {
      if (ui.selectedStage === null || ui.selectedStage > s.stage.current) {
        ui.selectedStage = s.stage.current;
      }
      const hasHost = Boolean(refs.content.querySelector('[data-role="arena-stage"]'));
      if (forceRebuildStage || !hasHost || !stage3d) {
        refs.content.innerHTML = renderBattleTabHTML(s, ui);
        mountArenaStage();
      } else {
        const prevCanvas = refs.content.querySelector('[data-role="arena-stage"]');
        refs.content.innerHTML = renderBattleTabHTML(s, ui);
        const newHost = refs.content.querySelector('[data-role="arena-stage"]');
        if (newHost && prevCanvas && stage3d) {
          newHost.replaceWith(prevCanvas);
          stage3d.container = prevCanvas;
          stage3d.resize();
          syncIdleScene();
        } else {
          mountArenaStage();
        }
      }
    } else if (ui.tab === 'codex') {
      refs.content.innerHTML = renderCodexTabHTML(s);
    } else if (ui.tab === 'shop') {
      refs.content.innerHTML = renderShopTabHTML(s);
    }
  };

  const renderAll = (forceRebuildStage = false) => {
    const s = mergeStore.state;
    renderHeader(s);
    renderMain(s, forceRebuildStage);
  };

  const onClick = (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn || btn.disabled) return;
    const act = btn.dataset.action;
    const s = mergeStore.state;

    const allowedWhenLocked = [
      'exit-world', 'open-parent', 'parent-gate-choice', 'unlock-timer', 'save-parent',
      'close-modal', 'set-theme', 'toggle-mute', 'toggle-sim', 'sim-act', 'stop-battle'
    ];
    if (s.playTimer.locked && !allowedWhenLocked.includes(act)) {
      showToast('오늘 게임 시간이 끝났어요!', 'warn');
      return;
    }

    switch (act) {
      case 'exit-world':
        doExitWorld();
        return;

      case 'toggle-sim':
        if (integrated) return;
        ui.simOpen = !ui.simOpen;
        renderHeader(s);
        return;

      case 'sim-act': {
        const kind = btn.dataset.kind;
        if (sim.running && ['nextday', 'jump5', 'profile', 'reset'].includes(kind)) sim.stop();
        const msg = runSimTestAction(kind);
        if (['jump5', 'profile', 'reset'].includes(kind)) {
          ui.selectedStage = mergeStore.state.stage.current;
        }
        mergeSfx.coin();
        showToast(msg, 'ok');
        renderAll(kind === 'profile' || kind === 'reset');
        return;
      }

      case 'nav-tab':
        if (sim.running && btn.dataset.tab !== 'battle') {
          showToast('전투가 끝난 뒤 탭을 이동해요!', 'warn');
          return;
        }
        mergeSfx.pop();
        ui.tab = btn.dataset.tab;
        renderAll(ui.tab === 'battle');
        return;

      case 'close-tuto':
        s.tutorialDone = true;
        mergeStore.save('tutorial_done');
        mergeSfx.pop();
        return;

      case 'stage-prev':
        if (sim.running) return;
        mergeSfx.pop();
        ui.selectedStage = Math.max(1, (ui.selectedStage || 1) - 1);
        renderAll(false);
        return;

      case 'stage-next':
        if (sim.running) return;
        mergeSfx.pop();
        ui.selectedStage = Math.min(s.stage.current, (ui.selectedStage || 1) + 1);
        renderAll(false);
        return;

      case 'toggle-speed':
        mergeSfx.pop();
        ui.battleSpeed = ui.battleSpeed === 1 ? 2 : 1;
        sim.setSpeed(ui.battleSpeed);
        btn.textContent = `${ui.battleSpeed}x`;
        return;

      case 'toggle-cons': {
        if (sim.running) return;
        const consId = btn.dataset.id;
        if ((s.consumables[consId] || 0) <= 0) {
          const item = CONSUMABLES[consId];
          showToast(item ? `상점에서 ${item.name}(${item.price}C)을 살 수 있어요!` : '상점에서 부스터를 구매해 보세요!', 'info');
          return;
        }
        mergeSfx.pop();
        selectBattleConsumable(consId);
        return;
      }

      case 'summon-branch': {
        if (sim.running) return;
        const res = summonUnit(btn.dataset.branch, { allowCashFallback: true });
        if (!res.ok) {
          showToast(res.message, 'warn');
          return;
        }
        const meta = getHeroMeta(res.unit.heroId);
        if (res.action === 'auto_merged') {
          if (stage3d) stage3d.playMergeFx(res.slotKey, res.unit.tier);
          showToast(`만석 자동 합체! ${meta.name} 탄생!`, 'ok');
          if (res.isNew) {
            burstCelebrationConfetti('normal');
            openModal(renderNewHeroModalHTML(res.unit));
          }
        } else if (res.action === 'overflow') {
          mergeSfx.summon();
          showToast('임시 대기석에 배치되었어요! 보드를 합체해 빈칸을 만들어 주세요.', 'info');
        } else {
          mergeSfx.summon();
          if (res.paidCash) showToast(`50C로 ${meta.name} 소환!`, 'ok');
        }
        return;
      }

      case 'place-overflow': {
        if (sim.running) return;
        const res = placeOverflowToBoard();
        if (!res.ok) {
          showToast(res.message || '빈칸이 없어요!', 'warn');
          return;
        }
        if (res.action === 'merged') {
          const meta = getHeroMeta(res.unit.heroId);
          if (stage3d) stage3d.playMergeFx(res.toKey, res.unit.tier);
          showToast(`합체 변신! ${res.unit.tier}단계 ${meta.name}`, 'ok');
          if (res.isNew) openModal(renderNewHeroModalHTML(res.unit));
        } else {
          mergeSfx.pop();
        }
        return;
      }

      case 'start-battle': {
        if (sim.running) return;
        clearUnitPopover();
        const stNum = ui.selectedStage || s.stage.current || 1;
        sim.setSpeed(ui.battleSpeed);
        const res = sim.start({ state: s, stage: stNum, arena: s.arena || 1 });
        if (!res.ok) {
          showToast('기지에 배치된 영웅이 없어요!', 'warn');
          return;
        }
        ui.inBattle = true;
        mergeSfx.pop();
        if (stage3d) {
          stage3d.setBattleMode(true, sim);
          stage3d.syncBattleFrame(sim);
        }
        btn.disabled = true;
        btn.textContent = '전투 진행 중...';
        refs.content.querySelectorAll('.mrg-summon-btn, .mrg-stage-nav, .mrg-bubble-btn.is-booster').forEach((el) => {
          el.disabled = true;
        });
        const trashEl = refs.content.querySelector('[data-role="trash-zone"]');
        if (trashEl) trashEl.classList.add('is-hidden');
        const dock = refs.content.querySelector('[data-role="action-dock"]');
        if (dock) dock.classList.add('is-in-battle');
        const stopBtn = refs.content.querySelector('[data-role="stop-btn"]');
        if (stopBtn) stopBtn.style.display = 'flex';
        return;
      }

      case 'close-unit-popover':
        clearUnitPopover();
        return;

      case 'trash-hint':
        if (sim.running) return;
        showToast('영웅을 휴지통으로 끌어다 놓거나, 영웅을 터치해 버릴 수 있어요!', 'info');
        return;

      case 'prompt-unit-upgrade': {
        if (sim.running) return;
        const slotIdx = Number(btn.dataset.slot);
        const unit = s.board[slotIdx];
        if (!unit) {
          clearUnitPopover();
          return;
        }
        const preview = getUnitUpgradePreview(unit);
        const cash = mergeStore.getCash();
        if (!preview) return;
        if (cash < preview.cost) {
          showToast(`캐쉬가 부족해요! (${preview.cost.toLocaleString()}C 필요)`, 'warn');
          return;
        }
        clearUnitPopover();
        mergeSfx.pop();
        openModal(renderUpgradeConfirmModalHTML(unit, slotIdx, cash));
        return;
      }

      case 'confirm-unit-upgrade': {
        if (sim.running) return;
        const slotIdx = Number(btn.dataset.slot);
        const res = upgradeUnitWithCash(slotIdx);
        closeModal();
        if (!res.ok) {
          showToast(res.message || '성장에 실패했어요.', 'warn');
          return;
        }
        const meta = getHeroMeta(res.unit.heroId);
        const badge = getTierBadgeText(res.unit.tier, res.unit.transcend || 0);
        if (stage3d) {
          stage3d.syncBoard(mergeStore.state);
          stage3d.playMergeFx(slotIdx, res.unit.tier, res.isTranscend ? `초월 ${badge}!` : `${badge}단계 성장!`);
        }
        showToast(`${res.cost.toLocaleString()}C로 ${meta.name} (${badge}단계) 성장!`, 'ok');
        if (res.isNew) {
          burstCelebrationConfetti('normal');
          openModal(renderNewHeroModalHTML(res.unit));
        }
        return;
      }

      case 'prompt-unit-trash': {
        if (sim.running) return;
        const slotIdx = Number(btn.dataset.slot);
        openTrashConfirm(slotIdx);
        return;
      }

      case 'confirm-unit-trash': {
        if (sim.running) return;
        const slotIdx = Number(btn.dataset.slot);
        const res = trashUnitAt(slotIdx);
        closeModal();
        if (!res.ok) {
          showToast(res.message || '정리할 수 없어요.', 'warn');
          return;
        }
        if (stage3d) stage3d.syncBoard(mergeStore.state);
        const meta = getHeroMeta(res.unit.heroId);
        if (res.refund > 0) {
          mergeSfx.coin();
          showToast(`${meta.name} 정리 완료! +${res.refund.toLocaleString()}C 반환`, 'ok');
        } else {
          mergeSfx.pop();
          showToast(`${meta.name}을(를) 기지에서 정리했어요.`, 'info');
        }
        return;
      }

      case 'stop-battle':
        if (sim.running) {
          sim.stop();
          showToast('전투를 중단하고 기지로 복귀했어요.', 'info');
        }
        return;

      case 'battle-next': {
        closeModal();
        const curStage = mergeStore.state.stage.current;
        if (ui.selectedStage !== curStage) {
          ui.selectedStage = curStage;
          renderAll(false);
        }
        return;
      }

      case 'retry-battle':
        closeModal();
        renderAll(false);
        setTimeout(() => {
          const fightBtn = refs.content.querySelector('[data-action="start-battle"]');
          if (fightBtn && !fightBtn.disabled) fightBtn.click();
        }, 80);
        return;

      case 'open-codex-hero':
        mergeSfx.pop();
        openModal(renderCodexHeroPreviewHTML(btn.dataset.id, Boolean(s.codex[btn.dataset.id])));
        return;

      case 'buy-ticket': {
        const res = buyTickets(Number(btn.dataset.count) || 1);
        if (res.ok) mergeSfx.coin();
        showToast(res.ok ? `소환권 +${res.count}장 구매 완료!` : res.message, res.ok ? 'ok' : 'warn');
        return;
      }

      case 'buy-cons': {
        const res = buyConsumable(btn.dataset.id);
        if (res.ok) mergeSfx.coin();
        showToast(res.ok ? `${res.item.name} 구매 완료! (보유 ${res.count}개)` : res.message, res.ok ? 'ok' : 'warn');
        return;
      }

      case 'open-parent':
        openParentGateFlow();
        return;

      case 'parent-gate-choice': {
        if (!activeParentGateQuiz) return;
        const picked = Number(btn.dataset.ans);
        if (picked === activeParentGateQuiz.ans) {
          activeParentGateQuiz = null;
          mergeSfx.pop();
          openModal(renderParentModalHTML(mergeStore.state, ui));
        } else {
          activeParentGateQuiz = makeParentGateQuiz();
          openModal(renderParentGateModalHTML(activeParentGateQuiz, '아쉽지만 틀렸어요! 다시 풀어보세요.'));
        }
        return;
      }

      case 'set-theme': {
        ui.theme = mergeStore.setTheme(btn.dataset.themeId);
        const s = mergeStore.state;
        const stNum = ui.selectedStage || s.stage.current || 1;
        const stInfo = getStageInfo(stNum, s.arena || 1);
        const activeArena = resolveArenaTheme(ui.theme, stInfo.arenaTheme);
        rootEl.setAttribute('data-theme', getArenaThemeMeta(activeArena).cssTheme);
        if (stage3d) stage3d.setTheme(activeArena);
        renderAll(false);
        openModal(renderParentModalHTML(mergeStore.state, ui));
        const chosenMeta = getArenaThemeMeta(ui.theme);
        showToast(`경기장 테마: ${chosenMeta.name}!`, 'info');
        return;
      }

      case 'toggle-mute':
        mergeBridge.setMuted(!mergeBridge.isMuted());
        openModal(renderParentModalHTML(mergeStore.state, ui));
        return;

      case 'save-parent': {
        const limitInp = refs.modalBody.querySelector('#mrgLimitMinInput');
        const arenaInp = refs.modalBody.querySelector('#mrgParentArenaInput');
        const stageInp = refs.modalBody.querySelector('#mrgParentStageInput');
        const cashInp = refs.modalBody.querySelector('#mrgParentCashInput');
        const ticketsInp = refs.modalBody.querySelector('#mrgParentTicketsInput');

        if (limitInp) mergeStore.setPlayLimitMinutes(Number(limitInp.value));
        mergeStore.applyParentSettings({
          arena: arenaInp ? Number(arenaInp.value) : undefined,
          stage: stageInp ? Number(stageInp.value) : undefined,
          cash: cashInp ? Number(cashInp.value) : undefined,
          tickets: ticketsInp ? Number(ticketsInp.value) : undefined
        });
        ui.selectedStage = mergeStore.state.stage.current;
        closeModal();
        renderAll(false);
        showToast('부모님 설정을 저장했어요!', 'ok');
        return;
      }

      case 'unlock-timer':
        mergeStore.resetPlayTimer();
        closeModal();
        showToast('이용시간을 초기화했어요!', 'ok');
        return;

      case 'close-modal':
        closeModal();
        return;
    }
  };

  const doExitWorld = () => {
    if (sim && sim.running) sim.stop();
    mergeSfx.pop();
    if (integrated) {
      unmountMergeRpg({ invokeOnExit: true });
    } else {
      window.location.href = '../index.html';
    }
  };

  const handleBackAction = () => {
    if (refs.modalOv.classList.contains('is-open')) {
      closeModal();
      return true;
    }
    if (ui.selectedSlot !== null) {
      clearUnitPopover();
      return true;
    }
    if (!integrated && ui.simOpen) {
      ui.simOpen = false;
      renderHeader(mergeStore.state);
      return true;
    }
    if (ui.tab !== 'battle') {
      mergeSfx.pop();
      ui.tab = 'battle';
      renderAll(true);
      return true;
    }
    if (sim && sim.running) {
      sim.stop();
      showToast('전투를 중단하고 기지로 복귀했어요.', 'info');
      return true;
    }
    doExitWorld();
    return true;
  };

  const onKeyDown = (e) => {
    if (e.key !== 'Escape') return;
    e.stopImmediatePropagation();
    handleBackAction();
  };

  let onStandalonePopState = null;
  let onStandaloneTouchInit = null;
  if (!integrated) {
    const pushStandaloneGuard = () => {
      try {
        if (!window.history.state || window.history.state.mrgGuard !== 'active') {
          window.history.pushState({ mrgGuard: 'active' }, '');
        }
      } catch (_) {}
    };
    try {
      window.history.replaceState({ mrgGuard: 'base' }, '');
      window.history.pushState({ mrgGuard: 'active' }, '');
    } catch (_) {}

    onStandaloneTouchInit = () => { pushStandaloneGuard(); };
    window.addEventListener('pointerdown', onStandaloneTouchInit, { passive: true });

    onStandalonePopState = () => {
      if (!active) return;
      const atTopLevel = (
        !refs.modalOv.classList.contains('is-open') &&
        !ui.simOpen &&
        ui.tab === 'battle' &&
        !(sim && sim.running)
      );
      if (atTopLevel) {
        doExitWorld();
        return;
      }
      handleBackAction();
      pushStandaloneGuard();
    };
    window.addEventListener('popstate', onStandalonePopState);
  }

  let gearHoldTimer = null;
  let gearHoldPid = null;
  let gearHoldTriggered = false;
  let gearHoldBtn = null;

  const cancelGearHold = (notifyShort = false) => {
    if (gearHoldTimer) {
      clearTimeout(gearHoldTimer);
      gearHoldTimer = null;
    }
    if (gearHoldBtn) {
      gearHoldBtn.classList.remove('is-holding');
      if (gearHoldPid !== null && gearHoldBtn.releasePointerCapture) {
        try { gearHoldBtn.releasePointerCapture(gearHoldPid); } catch (_) {}
      }
    }
    gearHoldBtn = null;
    gearHoldPid = null;
    if (notifyShort && !gearHoldTriggered) {
      showToast('부모님 설정은 1초 이상 길게 눌러주세요!', 'info');
    }
  };

  const onHudContextMenu = (e) => {
    if (e.target.closest('[data-role="parent-gear-btn"]')) e.preventDefault();
  };

  const onHudPointerDown = (e) => {
    const btn = e.target.closest('[data-role="parent-gear-btn"]');
    if (!btn) return;
    if (e.button && e.button !== 0) return;
    e.preventDefault();
    cancelGearHold(false);
    gearHoldTriggered = false;
    gearHoldPid = e.pointerId;
    gearHoldBtn = btn;
    btn.classList.add('is-holding');
    if (btn.setPointerCapture) {
      try { btn.setPointerCapture(e.pointerId); } catch (_) {}
    }
    gearHoldTimer = setTimeout(() => {
      gearHoldTimer = null;
      gearHoldTriggered = true;
      cancelGearHold(false);
      openParentGateFlow();
    }, 1000);
  };

  const onHudPointerUp = (e) => {
    if (gearHoldPid !== null && e.pointerId === gearHoldPid) cancelGearHold(true);
  };

  const onHudPointerCancel = (e) => {
    if (gearHoldPid !== null && e.pointerId === gearHoldPid) cancelGearHold(false);
  };

  refs.hud.addEventListener('contextmenu', onHudContextMenu);
  refs.hud.addEventListener('pointerdown', onHudPointerDown);
  window.addEventListener('pointerup', onHudPointerUp);
  window.addEventListener('pointercancel', onHudPointerCancel);

  rootEl.addEventListener('click', onClick);
  window.addEventListener('keydown', onKeyDown);

  const unsub = mergeStore.subscribe((snap, reason) => {
    if (reason === 'timer') { renderHeader(snap); return; }
    if (ui.inBattle) { renderHeader(snap); return; }
    renderAll(false);
  });

  const timerId = setInterval(() => {
    if (document.visibilityState === 'hidden') return;
    const s = mergeStore.state;
    if (s.playTimer.locked) return;
    const tick = mergeStore.tickPlayTimer(1, Boolean(sim && sim.running));
    if (!gearHoldTimer) renderHeader(mergeStore.state);
    if (tick.pending && !(sim && sim.running)) {
      mergeStore.finalizePendingTimeLock();
      if (!gearHoldTimer) renderHeader(mergeStore.state);
    }
  }, 1000);

  const { justClaimedLoginTickets } = mergeStore.loadProfile(options.profileId || mergeBridge.getProfileId());
  renderAll(true);

  const loginBonus = justClaimedLoginTickets || mergeStore.consumePendingLoginReward();
  if (loginBonus > 0) {
    showToast(`오늘의 접속 보상! 소환권 +${loginBonus}장`, 'ok');
  }

  const onPageHideSave = () => {
    if (mergeStore._loaded) mergeStore.save('bg_save');
  };
  const onVisibilitySave = () => {
    if (document.visibilityState === 'hidden' && mergeStore._loaded) {
      mergeStore.save('bg_save');
    }
  };
  window.addEventListener('pagehide', onPageHideSave);
  document.addEventListener('visibilitychange', onVisibilitySave);

  active = {
    rootEl,
    handleBack: handleBackAction,
    dispose: () => {
      clearInterval(timerId);
      cancelGearHold(false);
      unsub();
      disposeStage();
      refs.hud.removeEventListener('contextmenu', onHudContextMenu);
      refs.hud.removeEventListener('pointerdown', onHudPointerDown);
      window.removeEventListener('pointerup', onHudPointerUp);
      window.removeEventListener('pointercancel', onHudPointerCancel);
      rootEl.removeEventListener('click', onClick);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pagehide', onPageHideSave);
      document.removeEventListener('visibilitychange', onVisibilitySave);
      if (onStandalonePopState) window.removeEventListener('popstate', onStandalonePopState);
      if (onStandaloneTouchInit) window.removeEventListener('pointerdown', onStandaloneTouchInit);
      if (rootEl.parentNode) rootEl.parentNode.removeChild(rootEl);
    }
  };
  return active;
}

export function unmountMergeRpg({ invokeOnExit = false } = {}) {
  if (!active) return;
  const inst = active;
  active = null;
  inst.dispose();
  if (invokeOnExit) mergeBridge.requestExit();
  mergeBridge.clearMount();
}

export function isMergeRpgMounted() { return Boolean(active); }
export function recordDungeonClear(dungeonId, opts = {}) { return mergeStore.recordDungeonClear(dungeonId, opts); }
export function getDailyRewardStatus() { return mergeStore.getDailyRewardStatus(); }
export function getPlayTimeStatus() { return mergeStore.getPlayTimeStatus(); }
export function setPlayLimitMinutes(minutes) { return mergeStore.setPlayLimitMinutes(minutes); }
export function resetPlayTimer() { return mergeStore.resetPlayTimer(); }
export function reloadProfile(profileId) { return mergeStore.loadProfile(profileId || mergeBridge.getProfileId()); }
export function getMergeSummary() {
  const base = mergeStore.getSummary();
  return Object.assign(base, {
    potions: 0,
    mergeReadyCount: findMergeablePairs(mergeStore.state).length
  });
}

export function handleMergeRpgBack() {
  if (!active || typeof active.handleBack !== 'function') return false;
  return Boolean(active.handleBack());
}

export const mergeRpgMain = {
  mount: mountMergeRpg,
  unmount: unmountMergeRpg,
  isMounted: isMergeRpgMounted,
  handleBack: handleMergeRpgBack,
  recordDungeonClear,
  getDailyRewardStatus,
  getPlayTimeStatus,
  setPlayLimitMinutes,
  resetPlayTimer,
  reloadProfile,
  getSummary: getMergeSummary
};

const WorldApp = (window.WorldApp = window.WorldApp || {});
WorldApp.mergeRpg = mergeRpgMain;
window.dispatchEvent(new Event('mergerpg:ready'));

function bootStandaloneIfHost() {
  const host = document.getElementById('merge-standalone-host') || document.getElementById('merge-rpg-standalone');
  if (!host || active) return;
  try {
    host.innerHTML = '';
    mountMergeRpg({ parentEl: host, standalone: true });
  } catch (err) {
    console.error('[MergeRPG] standalone boot error:', err);
    host.innerHTML = `<div style="padding:20px;font-family:sans-serif;color:#b91c1c;background:#fff;min-height:100vh;">
      <h3>머지 RPG 실행 오류</h3>
      <pre style="white-space:pre-wrap;font-size:12px;">${String(err && err.stack ? err.stack : err)}</pre>
    </div>`;
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootStandaloneIfHost);
} else {
  bootStandaloneIfHost();
}

export default mergeRpgMain;
