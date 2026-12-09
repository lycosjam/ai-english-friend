/**
 * merge-rpg/js/merge-main.js
 * 통합 진입·종료 컨트롤러 (WorldApp.mergeRpg + 단독 실행 자동 부트)
 * - 단일 [테스트] 모달 버튼 · 3D 전투 로비 · 3D 영웅 대기실(드래그앤드롭 합성/경험치 + 짠! 등장)
 */
import { mergeBridge } from './core/merge-bridge.js?v=20261209g';
import { mergeStore } from './core/merge-store.js?v=20261209g';
import {
  summonOne, summonAll, usePotion, feedHeroes, mergeHeroes,
  toggleLock, setPartySlot, swapPartySlots, getMergeReadyGrades
} from './core/merge-roster.js?v=20261209g';
import {
  findEquip, buyEquipment, upgradeEquipment, equipItem, unequipItem,
  sellEquipment, autoEquipParty, buyConsumable, selectBattleConsumable
} from './core/merge-shop.js?v=20261209g';
import { MergeBattleSim } from './core/merge-battle-sim.js?v=20261209g';
import { Merge3DStage } from './scene3d/merge-3d-stage.js?v=20261209g';
import { Merge3DLounge } from './scene3d/merge-3d-lounge.js?v=20261209g';
import { mergeSfx, burstCelebrationConfetti } from './scene3d/merge-3d-fx.js?v=20261209g';
import { svgIcon } from './ui/merge-ui-icons.js?v=20261209g';
import { renderHudHTML, syncNavBadges, renderParentModalHTML } from './ui/merge-ui-hud.js?v=20261209g';
import { renderSimModalHTML, runSimAction, runCheatAction, setPromoteBonus, setSimTab } from './ui/merge-ui-sim.js?v=20261209g';
import { renderBattleTabHTML, renderBattleResultModalHTML } from './ui/merge-ui-battle.js?v=20261209g';
import { renderSummonTabHTML, renderSummonCinematicHTML, renderCodexModalHTML } from './ui/merge-ui-summon.js?v=20261209g';
import {
  LOUNGE_PAGE_SIZE, getFilteredLoungeHeroes, renderHeroesLoungeTabHTML,
  renderDragMergeConfirmHTML, renderDragFeedConfirmHTML,
  renderHeroDetailModalHTML, renderEquipPickerModalHTML, renderFeedModalHTML
} from './ui/merge-ui-heroes.js?v=20261209g';
import { renderShopTabHTML, renderLegendSellConfirmHTML } from './ui/merge-ui-shop.js?v=20261209g';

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
        <button type="button" class="mrg-nav-btn" data-action="nav-tab" data-tab="summon">
          <span class="mrg-nav-ico">${svgIcon('navSummon', 24)}</span><span>뽑기</span>
          <i class="mrg-nav-badge" data-badge="summon"></i>
        </button>
        <button type="button" class="mrg-nav-btn" data-action="nav-tab" data-tab="heroes">
          <span class="mrg-nav-ico">${svgIcon('navMerge', 24)}</span><span>대기실</span>
          <i class="mrg-nav-badge" data-badge="merge"></i>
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
    loungePage: 0,
    battleSpeed: 1,
    selectedStage: null,
    selectedSwapSlot: null,
    summonResults: [],
    theme: mergeStore.getTheme(),
    simModalOpen: false,
    loungeCinematicActive: false
  };

  let stage3d = null;
  let lounge3d = null;
  let sim = null;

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
      window.gsap.fromTo(cine, { scale: 0.45, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(1.8)' });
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

  const disposeLounge = () => {
    if (lounge3d) { lounge3d.dispose(); lounge3d = null; }
  };

  const handleBattleFinish = (res) => {
    const s = mergeStore.getState();
    if (res.victory) ui.selectedStage = s.stage.current;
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
    const snap = sim.buildPreview(stageNum);
    sim.setSpeed(ui.battleSpeed);
    stage3d = new Merge3DStage(host, sim, {
      onPadTap: (idx) => handleSlotTap(idx)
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
  };

  const handleSlotTap = (idx) => {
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
      showToast('자리를 바꿨어요!', 'ok');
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
    } else if (ui.tab === 'summon') {
      refs.content.innerHTML = renderSummonTabHTML(s, ui.summonResults);
    } else if (ui.tab === 'heroes') {
      refs.content.innerHTML = renderHeroesLoungeTabHTML(s, ui.heroFilter, ui.loungePage);
      mountLoungeStage();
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
        mergeSfx.pop();
        openModal(renderSimModalHTML(s, ui.selectedStage), true);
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
        ui.selectedStage = nextSt;
        ui.tab = 'battle';
        closeModal();
        const msg = runCheatAction('stage', nextSt);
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
        ui.summonResults = [];
        mergeStore.loadProfile(nextP);
        showToast(`${nextP === 'p1' ? '아이 1' : '아이 2'} 프로필`, 'info');
        return;
      }
      case 'sim-reset':
        if (sim.running) sim.stop();
        ui.selectedStage = 1;
        ui.loungePage = 0;
        ui.summonResults = [];
        mergeStore.resetCurrentProfile();
        showToast('초기화 완료!', 'warn');
        return;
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
      case 'tap-slot':
        handleSlotTap(Number(btn.dataset.idx));
        return;
      case 'auto-equip':
        if (sim.running && !integrated) sim.stop();
        autoEquipParty();
        mergeSfx.coin();
        showToast('최강 장비 자동 장착!', 'ok');
        return;
      case 'toggle-cons': {
        const res = selectBattleConsumable(btn.dataset.id);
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
        const res = sim.start(ui.selectedStage || s.stage.current);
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
      case 'summon-one':
      case 'summon-all': {
        const res = act === 'summon-one' ? summonOne() : summonAll();
        if (!res.ok) { showToast(res.reason, 'warn'); return; }
        mergeSfx.summon();
        burstCelebrationConfetti('normal');
        ui.summonResults = res.results;
        renderAll();
        openModal(renderSummonCinematicHTML(res.results));
        return;
      }
      case 'open-codex':
        openModal(renderCodexModalHTML(s));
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
        // 새 영웅이 대기실 첫 화면에 보이도록 필터 전체 전환
        ui.heroFilter = 'all';
        ui.loungePage = 0;
        const afterState = mergeStore.getState();
        renderHeader(afterState);

        if (lounge3d) {
          lounge3d.setHeroes(getCurrentLoungeSlice(afterState).filter((h) => h.uid !== res.instance.uid), afterState);
          lounge3d.playMergeEmergence(res.instance, afterState, () => {
            ui.loungeCinematicActive = false;
            renderAll();
            if (res.returnedEquips.length > 0) {
              showToast(`장비 ${res.returnedEquips.length}개가 가방으로 안전 반환되었어요!`, 'info');
            }
          });
        } else {
          ui.loungeCinematicActive = false;
          renderAll();
        }
        return;
      }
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
      case 'open-equip-picker':
        openModal(renderEquipPickerModalHTML(s, btn.dataset.hero, btn.dataset.slot));
        return;
      case 'do-equip':
        equipItem(btn.dataset.hero, btn.dataset.eq);
        mergeSfx.coin();
        openModal(renderHeroDetailModalHTML(mergeStore.getState(), btn.dataset.hero));
        return;
      case 'do-unequip':
        unequipItem(btn.dataset.hero, btn.dataset.slot);
        openModal(renderHeroDetailModalHTML(mergeStore.getState(), btn.dataset.hero));
        return;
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
export function getMergeSummary() {
  const s = mergeStore.getState();
  return { tickets: s.tickets, potions: s.potions, mergeReadyCount: getMergeReadyGrades().length, stage: s.stage.current };
}

export const mergeRpgMain = {
  mount: mountMergeRpg,
  unmount: unmountMergeRpg,
  isMounted: isMergeRpgMounted,
  recordDungeonClear,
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
