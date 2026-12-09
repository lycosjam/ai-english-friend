/**
 * merge-rpg/js/merge-main.js
 * 통합 진입·종료 컨트롤러 (v2.5)
 * - 4탭: 전투 · 대기실(3D 드래그 합성/물약 + 뽑기) · 도감 · 상점
 * - 전투 3D 영웅 드래그 위치 교체 + 하단 카드 탭 영웅/장비 즉시 변경
 */
import { mergeBridge } from './core/merge-bridge.js?v=20261209q';
import { mergeStore } from './core/merge-store.js?v=20261209q';
import {
  summonOne, summonAll, usePotion, feedHeroes, mergeHeroes,
  toggleLock, setPartySlot, swapPartySlots, getMergeReadyGrades, getRemainingExpToMax,
  autoSelectBestParty
} from './core/merge-roster.js?v=20261209q';
import {
  findEquip, buyEquipment, upgradeEquipment, equipItem, unequipItem,
  sellEquipment, autoEquipParty, buyConsumable, selectBattleConsumable
} from './core/merge-shop.js?v=20261209q';
import { MergeBattleSim } from './core/merge-battle-sim.js?v=20261209q';
import { Merge3DStage } from './scene3d/merge-3d-stage.js?v=20261209q';
import { Merge3DLounge } from './scene3d/merge-3d-lounge.js?v=20261209q';
import { mergeSfx, burstCelebrationConfetti } from './scene3d/merge-3d-fx.js?v=20261209q';
import { HERO_MAP } from './data/merge-heroes.js?v=20261209q';
import { CONSUMABLES } from './data/merge-catalog.js?v=20261209q';
import { svgIcon } from './ui/merge-ui-icons.js?v=20261209q';
import { renderHudHTML, syncNavBadges, renderParentModalHTML } from './ui/merge-ui-hud.js?v=20261209q';
import { renderSimModalHTML, runSimAction, runCheatAction, setPromoteBonus, setSimTab } from './ui/merge-ui-sim.js?v=20261209q';
import {
  renderBattleTabHTML, renderSlotEditModalHTML, renderSlotHeroPickerModalHTML, renderBattleResultModalHTML
} from './ui/merge-ui-battle.js?v=20261209q';
import {
  renderCodexTabHTML, renderCodexHeroPreviewHTML, renderSummonChoiceModalHTML, renderSummonResultModalHTML
} from './ui/merge-ui-summon.js?v=20261209q';
import {
  LOUNGE_PAGE_SIZE, getFilteredLoungeHeroes, renderHeroesLoungeTabHTML,
  renderDragMergeConfirmHTML, renderMergePhotoResultHTML, renderDragFeedConfirmHTML,
  renderHeroDetailModalHTML, renderEquipPickerModalHTML, renderFeedModalHTML
} from './ui/merge-ui-heroes.js?v=20261209q';
import { renderShopTabHTML, renderLegendSellConfirmHTML } from './ui/merge-ui-shop.js?v=20261209q';
import {
  renderTutorialModalHTML, runTutorialStepAction, applyCompletedTutorialState
} from './ui/merge-ui-tutorial.js?v=20261209q';

let active = null;

function createShellHTML(integrated) {
  return `
    <div class="mrg-shell">
      <header class="mrg-hud" data-role="hud"></header>
      <main class="mrg-content is-battle-mode" data-role="content"></main>
      <nav class="mrg-nav">
        <button type="button" class="mrg-nav-btn is-active" data-action="nav-tab" data-tab="battle">
          <span class="mrg-nav-ico">${svgIcon('navBattle', 24)}</span><span>전투</span>
        </button>
        <button type="button" class="mrg-nav-btn" data-action="nav-tab" data-tab="heroes">
          <span class="mrg-nav-ico">${svgIcon('navMerge', 24)}</span><span>대기실</span>
          <i class="mrg-nav-badge" data-badge="lounge"></i>
        </button>
        <button type="button" class="mrg-nav-btn" data-action="nav-tab" data-tab="codex">
          <span class="mrg-nav-ico">${svgIcon('navCodex', 24)}</span><span>도감</span>
        </button>
        <button type="button" class="mrg-nav-btn" data-action="nav-tab" data-tab="shop">
          <span class="mrg-nav-ico">${svgIcon('navShop', 24)}</span><span>상점</span>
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
              : '<button type="button" class="mrg-btn-primary" data-action="sim-nextday">다음 날 (Day+1)</button>'}
            <button type="button" class="mrg-btn-secondary" data-action="open-parent">부모님 설정</button>
          </div>
        </div>
      </div>
      <div class="mrg-toast" data-role="toast"></div>
    </div>
  `;
}

export function mountMergeRpg(options = {}) {
  if (active) unmountMergeRpg({ invokeOnExit: false });

  mergeBridge.configure(options);
  const integrated = mergeBridge.isIntegrated() && !options.standalone;
  const parentEl = options.parentEl || document.body;

  const rootEl = document.createElement('div');
  rootEl.id = 'merge-rpg-root';
  rootEl.className = 'mrg-root';
  rootEl.setAttribute('data-theme', mergeStore.getTheme());
  rootEl.innerHTML = createShellHTML(integrated);
  parentEl.appendChild(rootEl);

  const refs = {
    hud: rootEl.querySelector('[data-role="hud"]'),
    content: rootEl.querySelector('[data-role="content"]'),
    modalOv: rootEl.querySelector('[data-role="modal-ov"]'),
    modalBody: rootEl.querySelector('[data-role="modal-body"]'),
    lockOv: rootEl.querySelector('[data-role="lock-ov"]'),
    toast: rootEl.querySelector('[data-role="toast"]')
  };

  const ui = {
    tab: 'battle',
    shopSub: 'buy',
    heroFilter: 'all',
    codexWorld: 'all',
    loungePage: 0,
    battleSpeed: 1,
    selectedStage: null,
    selectedSwapSlot: null,
    theme: mergeStore.getTheme(),
    simModalOpen: false,
    loungeCinematicActive: false
  };

  let stage3d = null;
  let lounge3d = null;
  let sim = null;
  let potionDrag = null; // { pointerId, startX, startY, dragging, ghostEl, hoverHero }

  const showToast = (msg, tone = 'info') => {
    if (!refs.toast || !msg) return;
    refs.toast.textContent = msg;
    refs.toast.className = `mrg-toast is-show is-${tone}`;
    clearTimeout(refs.toast._tid);
    refs.toast._tid = setTimeout(() => { refs.toast.className = 'mrg-toast'; }, 2200);
  };

  const openModal = (html, isSimModal = false) => {
    ui.simModalOpen = isSimModal;
    refs.modalBody.innerHTML = html;
    refs.modalOv.classList.add('is-open');
    const cine = refs.modalBody.querySelector('[data-animate="cinema"]');
    if (cine && window.gsap) {
      window.gsap.fromTo(cine, { scale: 0.45, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.42, ease: 'back.out(1.8)' });
    }
  };

  const closeModal = () => {
    ui.simModalOpen = false;
    refs.modalOv.classList.remove('is-open');
  };

  const disposeStage = () => {
    if (sim) sim.stop();
    if (stage3d) { stage3d.dispose(); stage3d = null; }
  };

  const cleanupPotionDrag = () => {
    if (!potionDrag) return;
    if (potionDrag.ghostEl && potionDrag.ghostEl.parentNode) {
      potionDrag.ghostEl.parentNode.removeChild(potionDrag.ghostEl);
    }
    if (lounge3d) lounge3d.setExternalHover(null, 'none', '');
    potionDrag = null;
  };

  const disposeLounge = () => {
    cleanupPotionDrag();
    if (lounge3d) { lounge3d.dispose(); lounge3d = null; }
  };

  const handleBattleFinish = (res) => {
    const s = mergeStore.getState();
    if (res.victory) {
      ui.selectedStage = s.stage.current;
      if (res.arenaAdvanced) {
        burstCelebrationConfetti('normal');
        showToast(`🏆 제${res.nextArena}경기장이 열렸어요! ST.1부터 새로운 도전!`, 'ok');
      }
    }
    openModal(renderBattleResultModalHTML(res));
    renderAll();
  };

  sim = new MergeBattleSim({
    onEvent: (type, payload) => {
      if (stage3d) stage3d.handleSimEvent(type, payload);
      const buffPill = refs.content.querySelector('[data-role="buff-pill"]');
      if (buffPill) buffPill.classList.toggle('is-show', sim.partyAtkBuffTimer > 0);
    },
    onFinish: handleBattleFinish
  });

  const mountArenaStage = () => {
    disposeLounge();
    disposeStage();
    const host = refs.content.querySelector('[data-role="arena-stage"]');
    if (!host) return;
    const s = mergeStore.getState();
    const stageNum = ui.selectedStage || s.stage.current;
    const snap = sim.buildPreview(stageNum, s.arena || 1);
    sim.setSpeed(ui.battleSpeed);
    stage3d = new Merge3DStage(host, sim, {
      onSwapSlots: (fromIdx, toIdx) => {
        if (sim.running) return;
        swapPartySlots(fromIdx, toIdx);
        ui.selectedSwapSlot = null;
        mergeSfx.pop();
        showToast('위치를 바꿨어요!', 'ok');
      },
      onPadTap: (idx) => handlePadTap(idx)
    });
    stage3d.setSelectedSlot(ui.selectedSwapSlot);
    stage3d.init(ui.theme, snap.stageInfo);
  };

  const getCurrentLoungeSlice = (s) => {
    const filtered = getFilteredLoungeHeroes(s, ui.heroFilter);
    const totalPages = Math.max(1, Math.ceil(filtered.length / LOUNGE_PAGE_SIZE));
    ui.loungePage = Math.max(0, Math.min(totalPages - 1, ui.loungePage));
    const start = ui.loungePage * LOUNGE_PAGE_SIZE;
    return filtered.slice(start, start + LOUNGE_PAGE_SIZE);
  };

  const bindPotionDrag = () => {
    const btn = refs.content.querySelector('[data-role="potion-drag-btn"]');
    if (!btn) return;
    btn.addEventListener('pointerdown', (e) => {
      const s = mergeStore.getState();
      if (s.playTimer.locked) return;
      if (s.potions <= 0) {
        showToast('경험치 물약이 없어요! 던전이나 테스트에서 얻어 보세요.', 'warn');
        return;
      }
      try { btn.setPointerCapture(e.pointerId); } catch (_) {}
      potionDrag = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        dragging: false,
        ghostEl: null,
        hoverHero: null
      };
    });

    btn.addEventListener('pointermove', (e) => {
      if (!potionDrag || e.pointerId !== potionDrag.pointerId) return;
      const dist = Math.hypot(e.clientX - potionDrag.startX, e.clientY - potionDrag.startY);
      if (!potionDrag.dragging && dist > 10) {
        potionDrag.dragging = true;
        mergeSfx.pop();
        const ghost = document.createElement('div');
        ghost.className = 'mrg-potion-ghost';
        ghost.innerHTML = svgIcon('potion', 32);
        document.body.appendChild(ghost);
        potionDrag.ghostEl = ghost;
      }
      if (!potionDrag.dragging) return;

      if (potionDrag.ghostEl) {
        potionDrag.ghostEl.style.left = `${e.clientX}px`;
        potionDrag.ghostEl.style.top = `${e.clientY}px`;
      }
      if (lounge3d) {
        const hitHero = lounge3d.hitTestHeroAtScreen(e.clientX, e.clientY);
        potionDrag.hoverHero = hitHero;
        if (hitHero) {
          const rem = getRemainingExpToMax(hitHero);
          if (rem > 0) {
            lounge3d.setExternalHover(hitHero.uid, 'feed', `🧪 ${HERO_MAP[hitHero.heroId].name}에게 물약 1개 먹이기!`);
          } else {
            lounge3d.setExternalHover(hitHero.uid, 'blocked', `${HERO_MAP[hitHero.heroId].name}은(는) 이미 최대 레벨이에요!`);
          }
        } else {
          lounge3d.setExternalHover(null, 'info', '물약을 원하는 3D 영웅 위에 놓아 주세요!');
        }
      }
    });

    const finishPotionDrag = (e) => {
      if (!potionDrag || e.pointerId !== potionDrag.pointerId) return;
      try { btn.releasePointerCapture(e.pointerId); } catch (_) {}
      const pd = potionDrag;
      cleanupPotionDrag();
      if (!pd.dragging) return;

      if (pd.hoverHero) {
        const res = usePotion(pd.hoverHero.uid, 1);
        if (res.ok) {
          const after = mergeStore.getState();
          renderHeader(after);
          if (lounge3d) {
            lounge3d.setHeroes(getCurrentLoungeSlice(after), after);
            lounge3d.playFeedEffect(pd.hoverHero.uid, res.leveledUp);
          }
          const cntEl = refs.content.querySelector('[data-role="potion-drag-btn"] .mrg-float-cnt');
          if (cntEl) cntEl.textContent = String(after.potions);
          showToast(res.leveledUp ? `${HERO_MAP[pd.hoverHero.heroId].name} Lv.${res.afterLevel} 레벨업!` : `경험치 +${res.expGained} EXP!`, 'ok');
        } else {
          showToast(res.reason, 'warn');
        }
      }
    };

    btn.addEventListener('pointerup', finishPotionDrag);
    btn.addEventListener('pointercancel', finishPotionDrag);
  };

  const mountLoungeStage = () => {
    disposeStage();
    disposeLounge();
    const host = refs.content.querySelector('[data-role="lounge-stage"]');
    if (!host) return;
    const s = mergeStore.getState();
    const slice = getCurrentLoungeSlice(s);
    lounge3d = new Merge3DLounge(host, {
      onTapHero: (heroUid) => {
        mergeSfx.pop();
        openModal(renderHeroDetailModalHTML(mergeStore.getState(), heroUid));
      },
      onDropMerge: (uidA, uidB) => {
        mergeSfx.pop();
        openModal(renderDragMergeConfirmHTML(uidA, uidB));
      },
      onDropFeed: (targetUid, materialUid) => {
        mergeSfx.pop();
        openModal(renderDragFeedConfirmHTML(targetUid, materialUid));
      },
      onDropBlocked: (msg) => {
        showToast(msg, 'warn');
      }
    });
    lounge3d.init(ui.theme, slice, s);
    bindPotionDrag();
  };

  const handlePadTap = (idx) => {
    if (sim.running) return;
    mergeSfx.pop();
    if (ui.selectedSwapSlot === null) {
      ui.selectedSwapSlot = idx;
      if (stage3d) stage3d.setSelectedSlot(idx);
      renderBattleSelectionOnly();
    } else if (ui.selectedSwapSlot === idx) {
      ui.selectedSwapSlot = null;
      if (stage3d) stage3d.setSelectedSlot(null);
      renderBattleSelectionOnly();
    } else {
      swapPartySlots(ui.selectedSwapSlot, idx);
      ui.selectedSwapSlot = null;
      showToast('위치를 바꿨어요!', 'ok');
    }
  };

  const renderHeader = (s) => {
    refs.hud.innerHTML = renderHudHTML(s, ui);
    refs.lockOv.classList.toggle('is-open', Boolean(s.playTimer.locked));
    syncNavBadges(rootEl, s, ui.tab);
  };

  const renderBattleSelectionOnly = () => {
    refs.content.querySelectorAll('.mrg-slot-pill').forEach((el) => {
      el.classList.toggle('is-selected', Number(el.dataset.idx) === ui.selectedSwapSlot);
    });
  };

  const renderMain = (s) => {
    if (sim.running && ui.tab === 'battle') return;
    if (ui.loungeCinematicActive && ui.tab === 'heroes') return;

    refs.content.classList.toggle('is-battle-mode', ui.tab === 'battle');
    refs.content.classList.toggle('is-lounge-mode', ui.tab === 'heroes');

    if (ui.tab !== 'battle') disposeStage();
    if (ui.tab !== 'heroes') disposeLounge();

    if (ui.tab === 'battle') {
      if (ui.selectedStage === null || ui.selectedStage > s.stage.current) ui.selectedStage = s.stage.current;
      refs.content.innerHTML = renderBattleTabHTML(s, ui);
      mountArenaStage();
    } else if (ui.tab === 'heroes') {
      refs.content.innerHTML = renderHeroesLoungeTabHTML(s, ui.heroFilter, ui.loungePage);
      mountLoungeStage();
    } else if (ui.tab === 'codex') {
      refs.content.innerHTML = renderCodexTabHTML(s, ui.codexWorld);
    } else if (ui.tab === 'shop') {
      refs.content.innerHTML = renderShopTabHTML(s, ui.shopSub);
    }
  };

  const renderAll = () => {
    const s = mergeStore.getState();
    renderHeader(s);
    renderMain(s);
    if (ui.simModalOpen) {
      refs.modalBody.innerHTML = renderSimModalHTML(s, ui.selectedStage);
    }
  };

  const onPointerUp = (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn || btn.disabled || btn.tagName === 'INPUT') return;
    const act = btn.dataset.action;
    const s = mergeStore.getState();

    const allowedWhenLocked = [
      'exit-world', 'open-parent', 'unlock-timer', 'save-parent',
      'close-modal', 'set-theme', 'toggle-mute', 'open-sim-modal',
      'sim-nextday', 'switch-profile', 'sim-reset', 'sim-tab',
      'cheat-run', 'cheat-stage-go', 'cheat-stage-quick', 'cheat-stage-delta', 'stop-battle'
    ];
    if (s.playTimer.locked && !allowedWhenLocked.includes(act)) {
      showToast('오늘 게임 시간이 끝났어요!', 'warn');
      return;
    }

    switch (act) {
      case 'exit-world':
        if (sim.running) { showToast('이번 전투가 끝나고 이동해요!', 'warn'); return; }
        mergeSfx.pop();
        unmountMergeRpg({ invokeOnExit: true });
        return;
      case 'open-sim-modal':
        return;
      case 'sim-tab':
        setSimTab(btn.dataset.tab);
        openModal(renderSimModalHTML(mergeStore.getState(), ui.selectedStage), true);
        return;
      case 'nav-tab':
        if (ui.loungeCinematicActive) return;
        if (sim.running) {
          if (!integrated) {
            sim.stop();
            showToast('전투를 잠시 멈추고 이동했어요.', 'info');
          } else {
            showToast('전투가 끝난 뒤 이동해요!', 'warn');
            return;
          }
        }
        mergeSfx.pop();
        ui.tab = btn.dataset.tab;
        ui.selectedSwapSlot = null;
        renderAll();
        return;
      case 'goto-tab':
        closeModal();
        ui.tab = btn.dataset.tab;
        renderAll();
        return;
      case 'set-theme': {
        ui.theme = mergeStore.setTheme(btn.dataset.themeId);
        rootEl.setAttribute('data-theme', ui.theme);
        if (stage3d) stage3d.setTheme(ui.theme);
        if (lounge3d) lounge3d.setTheme(ui.theme);
        openModal(renderParentModalHTML(mergeStore.getState(), ui));
        showToast(ui.theme === 'olympus' ? '안 1: 올림포스 테마!' : '안 2: 고대 두루마리 테마!', 'info');
        return;
      }
      case 'toggle-mute':
        mergeBridge.setMuted(!mergeBridge.isMuted());
        openModal(renderParentModalHTML(mergeStore.getState(), ui));
        return;
      case 'stop-battle':
        if (sim.running) {
          sim.stop();
          showToast('전투를 중단했습니다.', 'info');
          renderAll();
        }
        return;
      case 'cheat-run': {
        const kind = btn.dataset.kind;
        if (sim.running && ['legend_gear', 'max_gear', 'party_lv5', 'mythic'].includes(kind)) sim.stop();
        const msg = runCheatAction(kind);
        mergeSfx.coin();
        showToast(msg, 'ok');
        return;
      }
      case 'cheat-stage-go':
      case 'cheat-stage-quick':
      case 'cheat-stage-delta': {
        if (sim.running) sim.stop();
        let nextSt = ui.selectedStage || s.stage.current;
        if (act === 'cheat-stage-go') {
          const inp = refs.modalBody.querySelector('#mrgStageJumpInput');
          nextSt = inp ? Number(inp.value) : nextSt;
        } else if (act === 'cheat-stage-quick') {
          nextSt = Number(btn.dataset.stage);
        } else {
          nextSt = (ui.selectedStage || s.stage.current) + Number(btn.dataset.delta || 5);
        }
        nextSt = Math.max(1, Math.min(200, Math.floor(nextSt || 1)));
        ui.tab = 'battle';
        closeModal();
        const msg = runCheatAction('stage', nextSt);
        ui.selectedStage = mergeStore.getState().stage.current;
        mergeSfx.pop();
        showToast(msg, 'ok');
        renderAll();
        return;
      }
      case 'sim-dungeon':
        showToast(runSimAction('dungeon', btn.dataset.id), 'ok');
        return;
      case 'sim-basic':
        showToast(runSimAction('basic'), 'ok');
        return;
      case 'sim-max':
        showToast(runSimAction('max'), 'ok');
        return;
      case 'sim-nextday':
        if (sim.running) sim.stop();
        showToast(runSimAction('nextday'), 'ok');
        return;
      case 'sim-timetest':
        closeModal();
        showToast(runSimAction('timetest'), 'warn');
        return;
      case 'switch-profile': {
        if (sim.running) sim.stop();
        const nextP = s.profileId === 'p1' ? 'p2' : 'p1';
        ui.selectedStage = null;
        ui.loungePage = 0;
        mergeStore.loadProfile(nextP);
        showToast(`${nextP === 'p1' ? '아이 1' : '아이 2'} 프로필`, 'info');
        return;
      }
      case 'sim-reset':
        if (sim.running) sim.stop();
        ui.selectedStage = 1;
        ui.loungePage = 0;
        mergeStore.resetCurrentProfile();
        showToast('초기화 완료! 초심자 선물팩(소환권 5 · 물약 5) 지급!', 'ok');
        return;
      case 'tutorial-step': {
        const stepNum = Number(btn.dataset.step) || 1;
        const res = runTutorialStepAction(stepNum);
        mergeSfx.coin();
        if (res.nextStep === 4) burstCelebrationConfetti('normal');
        if (res.toast) showToast(res.toast, 'ok');
        openModal(renderTutorialModalHTML(res.nextStep));
        renderAll();
        return;
      }
      case 'tutorial-skip': {
        applyCompletedTutorialState();
        mergeSfx.coin();
        burstCelebrationConfetti('normal');
        showToast('🎁 체험학습 선물이 모두 지급되었어요!', 'ok');
        openModal(renderTutorialModalHTML(4));
        renderAll();
        return;
      }
      case 'stage-prev':
        mergeSfx.pop();
        ui.selectedStage = Math.max(1, (ui.selectedStage || 1) - 1);
        renderAll();
        return;
      case 'stage-next':
        mergeSfx.pop();
        ui.selectedStage = Math.min(s.stage.current, (ui.selectedStage || 1) + 1);
        renderAll();
        return;
      case 'open-slot-edit':
        if (sim.running) { showToast('전투가 끝난 뒤 바꿀 수 있어요!', 'warn'); return; }
        mergeSfx.pop();
        openModal(renderSlotEditModalHTML(s, Number(btn.dataset.idx)));
        return;
      case 'open-slot-hero-picker':
        mergeSfx.pop();
        openModal(renderSlotHeroPickerModalHTML(s, Number(btn.dataset.idx)));
        return;
      case 'pick-slot-hero': {
        const slotIdx = Number(btn.dataset.idx);
        setPartySlot(slotIdx, btn.dataset.uid);
        mergeSfx.coin();
        openModal(renderSlotEditModalHTML(mergeStore.getState(), slotIdx));
        showToast('출전 영웅을 바꿨어요!', 'ok');
        return;
      }
      case 'auto-party':
        if (sim.running && !integrated) sim.stop();
        autoSelectBestParty();
        mergeSfx.coin();
        showToast('최강 유닛 3명 자동 장착!', 'ok');
        return;
      case 'auto-equip':
        if (sim.running && !integrated) sim.stop();
        autoEquipParty();
        mergeSfx.coin();
        showToast('최강 장비 자동 장착!', 'ok');
        return;
      case 'toggle-cons': {
        const consId = btn.dataset.id;
        if ((s.consumables[consId] || 0) <= 0) {
          const item = CONSUMABLES[consId];
          showToast(item ? `상점에서 ${item.name}(${item.price}C)을 살 수 있어요!` : '상점에서 부스터를 구매해 보세요!', 'info');
          return;
        }
        const res = selectBattleConsumable(consId);
        if (!res.ok) showToast(res.reason, 'warn');
        else mergeSfx.pop();
        return;
      }
      case 'toggle-speed':
        mergeSfx.pop();
        ui.battleSpeed = ui.battleSpeed === 1 ? 2 : 1;
        sim.setSpeed(ui.battleSpeed);
        btn.textContent = `${ui.battleSpeed}x`;
        return;
      case 'start-battle': {
        if (sim.running) return;
        const res = sim.start(ui.selectedStage || s.stage.current, s.arena || 1);
        if (!res.ok) { showToast(res.reason, 'warn'); return; }
        mergeSfx.pop();
        btn.disabled = true;
        btn.innerHTML = '<span>전투 중...</span>';
        const stopBtn = refs.content.querySelector('[data-role="stop-btn"]');
        if (stopBtn) stopBtn.style.display = 'flex';
        return;
      }
      case 'battle-next':
        closeModal();
        ui.selectedStage = mergeStore.getState().stage.current;
        renderAll();
        return;
      case 'retry-battle':
        closeModal();
        renderAll();
        setTimeout(() => {
          const b = refs.content.querySelector('[data-action="start-battle"]');
          if (b) b.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
        }, 70);
        return;
      case 'open-summon-modal':
        mergeSfx.pop();
        openModal(renderSummonChoiceModalHTML(s));
        return;
      case 'tap-potion-float':
        if (s.potions > 0) showToast('물약 아이콘을 끌어서 원하는 3D 영웅 위에 놓아 보세요!', 'info');
        return;
      case 'summon-one':
      case 'summon-all': {
        const res = act === 'summon-one' ? summonOne() : summonAll();
        if (!res.ok) { showToast(res.reason, 'warn'); return; }
        mergeSfx.summon();
        burstCelebrationConfetti('normal');
        ui.heroFilter = 'all';
        ui.loungePage = 0;
        renderAll();
        openModal(renderSummonResultModalHTML(res.results));
        return;
      }
      case 'filter-codex':
        mergeSfx.pop();
        ui.codexWorld = btn.dataset.world;
        renderAll();
        return;
      case 'open-codex-hero':
        mergeSfx.pop();
        openModal(renderCodexHeroPreviewHTML(btn.dataset.id, Boolean(s.codex[btn.dataset.id])));
        return;
      case 'filter-hero':
        ui.heroFilter = btn.dataset.grade;
        ui.loungePage = 0;
        renderAll();
        return;
      case 'lounge-prev':
        mergeSfx.pop();
        ui.loungePage = Math.max(0, ui.loungePage - 1);
        renderAll();
        return;
      case 'lounge-next':
        mergeSfx.pop();
        ui.loungePage += 1;
        renderAll();
        return;
      case 'exec-drag-merge': {
        const uidA = btn.dataset.a;
        const uidB = btn.dataset.b;
        closeModal();
        ui.loungeCinematicActive = true;
        const res = mergeHeroes(uidA, uidB, { allowPartyReplace: true });
        if (!res.ok) {
          ui.loungeCinematicActive = false;
          showToast(res.reason, 'warn');
          renderAll();
          return;
        }
        ui.heroFilter = 'all';
        ui.loungePage = 0;
        const afterState = mergeStore.getState();
        renderHeader(afterState);

        if (lounge3d) {
          lounge3d.setHeroes(getCurrentLoungeSlice(afterState).filter((h) => h.uid !== res.instance.uid), afterState);
          lounge3d.playMergeFlash(res.meta.grade, () => {
            ui.loungeCinematicActive = false;
            renderAll();
            openModal(renderMergePhotoResultHTML(res, mergeStore.getState()));
          });
        } else {
          ui.loungeCinematicActive = false;
          renderAll();
          openModal(renderMergePhotoResultHTML(res, afterState));
        }
        return;
      }
      case 'confirm-merge-photo':
        closeModal();
        renderAll();
        return;
      case 'exec-drag-feed': {
        const targetUid = btn.dataset.target;
        const matUid = btn.dataset.mat;
        closeModal();
        const res = feedHeroes(targetUid, [matUid]);
        if (!res.ok) { showToast(res.reason, 'warn'); return; }
        const afterState = mergeStore.getState();
        renderHeader(afterState);
        if (lounge3d) {
          lounge3d.setHeroes(getCurrentLoungeSlice(afterState), afterState);
          lounge3d.playFeedEffect(targetUid, res.leveledUp);
        } else {
          renderAll();
        }
        showToast(res.leveledUp ? `레벨업! Lv.${res.afterLevel} 달성!` : `경험치 +${res.expGained} EXP!`, 'ok');
        return;
      }
      case 'open-hero':
        mergeSfx.pop();
        openModal(renderHeroDetailModalHTML(s, btn.dataset.uid));
        return;
      case 'toggle-lock':
        toggleLock(btn.dataset.uid);
        mergeSfx.pop();
        openModal(renderHeroDetailModalHTML(mergeStore.getState(), btn.dataset.uid));
        return;
      case 'use-potion': {
        const res = usePotion(btn.dataset.uid, Number(btn.dataset.count));
        if (res.ok) mergeSfx.coin();
        showToast(res.ok ? `레벨업! (+${res.expGained} EXP)` : res.reason, res.ok ? 'ok' : 'warn');
        openModal(renderHeroDetailModalHTML(mergeStore.getState(), btn.dataset.uid));
        return;
      }
      case 'assign-party':
        setPartySlot(Number(btn.dataset.slot), btn.dataset.uid);
        mergeSfx.pop();
        openModal(renderHeroDetailModalHTML(mergeStore.getState(), btn.dataset.uid));
        return;
      case 'remove-party': {
        const res = setPartySlot(Number(btn.dataset.slot), null);
        if (!res.ok) showToast(res.reason, 'warn'); else closeModal();
        return;
      }
      case 'open-equip-picker': {
        const retSlot = btn.dataset.returnSlot !== undefined ? Number(btn.dataset.returnSlot) : null;
        openModal(renderEquipPickerModalHTML(s, btn.dataset.hero, btn.dataset.slot, retSlot));
        return;
      }
      case 'do-equip': {
        equipItem(btn.dataset.hero, btn.dataset.eq);
        mergeSfx.coin();
        const retSlot = btn.dataset.returnSlot !== undefined ? Number(btn.dataset.returnSlot) : null;
        if (retSlot !== null) openModal(renderSlotEditModalHTML(mergeStore.getState(), retSlot));
        else openModal(renderHeroDetailModalHTML(mergeStore.getState(), btn.dataset.hero));
        return;
      }
      case 'do-unequip': {
        unequipItem(btn.dataset.hero, btn.dataset.slot);
        const retSlot = btn.dataset.returnSlot !== undefined ? Number(btn.dataset.returnSlot) : null;
        if (retSlot !== null) openModal(renderSlotEditModalHTML(mergeStore.getState(), retSlot));
        else openModal(renderHeroDetailModalHTML(mergeStore.getState(), btn.dataset.hero));
        return;
      }
      case 'open-feed':
        openModal(renderFeedModalHTML(s, btn.dataset.uid));
        return;
      case 'confirm-feed': {
        const ids = [...refs.modalBody.querySelectorAll('.mrg-feed-chk:checked')].map((c) => c.value);
        const res = feedHeroes(btn.dataset.uid, ids);
        if (res.ok) mergeSfx.coin();
        showToast(res.ok ? `레벨업! (+${res.expGained} EXP)` : res.reason, res.ok ? 'ok' : 'warn');
        if (res.ok) openModal(renderHeroDetailModalHTML(mergeStore.getState(), btn.dataset.uid));
        return;
      }
      case 'shop-sub':
        mergeSfx.pop();
        ui.shopSub = btn.dataset.sub;
        renderAll();
        return;
      case 'buy-equip': {
        const res = buyEquipment(btn.dataset.key);
        if (res.ok) mergeSfx.coin();
        showToast(res.ok ? `${res.catalog.name} 샀어요!` : res.reason, res.ok ? 'ok' : 'warn');
        return;
      }
      case 'buy-cons': {
        const res = buyConsumable(btn.dataset.id);
        if (res.ok) mergeSfx.coin();
        showToast(res.ok ? `${res.item.name} 샀어요! (${res.count}개)` : res.reason, res.ok ? 'ok' : 'warn');
        return;
      }
      case 'upgrade-equip': {
        const res = upgradeEquipment(btn.dataset.uid);
        if (res.ok) mergeSfx.coin();
        showToast(res.ok ? `강화 성공! Lv.${res.equip.level}` : res.reason, res.ok ? 'ok' : 'warn');
        return;
      }
      case 'unequip-from-bag':
        unequipItem(btn.dataset.hero, btn.dataset.slot);
        showToast('장비를 벗겼어요.', 'info');
        return;
      case 'sell-equip': {
        const eq = findEquip(btn.dataset.uid);
        if (eq && eq.grade === 'legendary') { openModal(renderLegendSellConfirmHTML(eq)); return; }
        const res = sellEquipment(btn.dataset.uid);
        if (res.ok) mergeSfx.coin();
        showToast(res.ok ? `+${res.refund}C 돌려받았어요!` : res.reason, res.ok ? 'ok' : 'warn');
        return;
      }
      case 'confirm-sell': {
        const res = sellEquipment(btn.dataset.uid);
        closeModal();
        if (res.ok) { mergeSfx.coin(); showToast(`+${res.refund}C 돌려받았어요!`, 'ok'); }
        return;
      }
      case 'open-parent':
        openModal(renderParentModalHTML(s, ui));
        return;
      case 'save-parent': {
        const inp = refs.modalBody.querySelector('#mrgLimitMinInput');
        if (inp) mergeStore.setPlayLimitMinutes(Number(inp.value));
        closeModal();
        showToast('시간 설정을 저장했어요!', 'ok');
        return;
      }
      case 'unlock-timer': {
        const cur = mergeStore.getState();
        cur.playTimer.usedSec = 0;
        cur.playTimer.locked = false;
        cur.playTimer.pendingLockAfterBattle = false;
        mergeStore.save();
        mergeStore.notify('timer');
        closeModal();
        showToast('이용시간을 초기화했어요!', 'ok');
        return;
      }
      case 'close-modal':
        closeModal();
        return;
    }
  };

  const onChange = (e) => {
    if (e.target && e.target.dataset.action === 'sim-promote') setPromoteBonus(e.target.checked);
  };

  const onKeyDown = (e) => {
    if (e.key !== 'Escape') return;
    if (refs.modalOv.classList.contains('is-open')) closeModal();
    else if (integrated && !sim.running) unmountMergeRpg({ invokeOnExit: true });
  };

  let simHoldTimer = null;
  const clearSimHold = () => {
    if (simHoldTimer) {
      clearTimeout(simHoldTimer);
      simHoldTimer = null;
    }
  };
  const onPointerDown = (e) => {
    const btn = e.target.closest('[data-action="open-sim-modal"]');
    if (!btn) return;
    clearSimHold();
    simHoldTimer = setTimeout(() => {
      simHoldTimer = null;
      mergeSfx.pop();
      openModal(renderSimModalHTML(mergeStore.getState(), ui.selectedStage));
    }, 3000);
  };

  rootEl.addEventListener('pointerdown', onPointerDown);
  rootEl.addEventListener('pointerup', clearSimHold);
  rootEl.addEventListener('pointercancel', clearSimHold);
  rootEl.addEventListener('pointerup', onPointerUp);
  rootEl.addEventListener('change', onChange);
  window.addEventListener('keydown', onKeyDown);

  const unsub = mergeStore.subscribe((snap, reason) => {
    if (reason === 'timer') { renderHeader(snap); return; }
    if (ui.loungeCinematicActive) { renderHeader(snap); return; }
    renderAll();
  });

  const timerId = setInterval(() => {
    const s = mergeStore.getState();
    if (s.playTimer.locked) return;
    const tick = mergeStore.tickPlayTimer(1, sim.running);
    renderHeader(mergeStore.getState());
    if (tick.pending && !sim.running) {
      mergeStore.finalizePendingTimeLock();
      renderHeader(mergeStore.getState());
    }
  }, 1000);

  mergeStore.loadProfile(options.profileId || mergeBridge.getProfileId());
  renderAll();

  active = {
    rootEl,
    dispose: () => {
      clearInterval(timerId);
      unsub();
      disposeStage();
      disposeLounge();
      rootEl.removeEventListener('pointerup', onPointerUp);
      rootEl.removeEventListener('change', onChange);
      window.removeEventListener('keydown', onKeyDown);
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
export function getPlayTimeStatus() {
  const s = mergeStore.getState();
  const limitSec = s.playTimer.limitSec || 1200;
  const usedSec = s.playTimer.usedSec || 0;
  return {
    limitMin: Math.round(limitSec / 60),
    remainSec: Math.max(0, limitSec - usedSec),
    locked: Boolean(s.playTimer.locked)
  };
}
export function setPlayLimitMinutes(minutes) {
  mergeStore.setPlayLimitMinutes(minutes);
  return getPlayTimeStatus();
}
export function resetPlayTimer() {
  const s = mergeStore.getState();
  s.playTimer.usedSec = 0;
  s.playTimer.locked = false;
  s.playTimer.pendingLockAfterBattle = false;
  mergeStore.save();
  mergeStore.notify('timer');
  return getPlayTimeStatus();
}
export function getMergeSummary() {
  const s = mergeStore.getState();
  return { tickets: s.tickets, potions: s.potions, mergeReadyCount: getMergeReadyGrades().length, stage: s.stage.current };
}

export const mergeRpgMain = {
  mount: mountMergeRpg,
  unmount: unmountMergeRpg,
  isMounted: isMergeRpgMounted,
  recordDungeonClear,
  getDailyRewardStatus,
  getPlayTimeStatus,
  setPlayLimitMinutes,
  resetPlayTimer,
  getSummary: getMergeSummary
};

const WorldApp = (window.WorldApp = window.WorldApp || {});
WorldApp.mergeRpg = mergeRpgMain;
window.dispatchEvent(new Event('mergerpg:ready'));

function bootStandaloneIfHost() {
  const host = document.getElementById('merge-standalone-host');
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
