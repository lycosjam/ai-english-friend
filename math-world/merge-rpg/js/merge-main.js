/**
 * merge-rpg/js/merge-main.js
 * 통합 진입·종료 컨트롤러 (WorldApp.mergeRpg 공개 인터페이스 + 단독 실행 자동 부트)
 * - mount / unmount 시 WebGL·타이머·DOM·이벤트 누수 방지 (myhomeMain.js 패턴 준수)
 */
import { mergeBridge } from './core/merge-bridge.js';
import { mergeStore } from './core/merge-store.js';
import {
  summonOne, summonAll, usePotion, feedHeroes, mergeHeroes,
  toggleLock, setPartySlot, swapPartySlots, getMergeReadyGrades
} from './core/merge-roster.js';
import {
  findEquip, buyEquipment, upgradeEquipment, equipItem, unequipItem,
  sellEquipment, autoEquipParty, buyConsumable, selectBattleConsumable
} from './core/merge-shop.js';
import { MergeBattleSim } from './core/merge-battle-sim.js';
import { Merge3DStage } from './scene3d/merge-3d-stage.js';
import { mergeSfx } from './scene3d/merge-3d-fx.js';
import { renderHudHTML, syncNavBadges, renderParentModalHTML } from './ui/merge-ui-hud.js';
import { renderSimDrawerHTML, runSimAction, setPromoteBonus } from './ui/merge-ui-sim.js';
import { renderBattleTabHTML, renderBattleResultModalHTML } from './ui/merge-ui-battle.js';
import { renderSummonTabHTML, renderSummonCinematicHTML, renderCodexModalHTML } from './ui/merge-ui-summon.js';
import {
  renderHeroesTabHTML, renderHeroDetailModalHTML, renderEquipPickerModalHTML,
  renderFeedModalHTML, renderMergeModalHTML, renderMergeConfirmHTML, renderMergeResultHTML
} from './ui/merge-ui-heroes.js';
import { renderShopTabHTML, renderLegendSellConfirmHTML } from './ui/merge-ui-shop.js';

let active = null;

function createShellHTML(integrated) {
  return `
    <div class="mrg-shell">
      <header class="mrg-hud" data-role="hud"></header>
      <section class="mrg-sim-drawer" data-role="sim"></section>
      <main class="mrg-content" data-role="content"></main>
      <nav class="mrg-nav">
        <button type="button" class="mrg-nav-btn is-active" data-action="nav-tab" data-tab="battle"><span>전투</span></button>
        <button type="button" class="mrg-nav-btn" data-action="nav-tab" data-tab="summon"><span>소환</span><i class="mrg-nav-badge" data-badge="summon"></i></button>
        <button type="button" class="mrg-nav-btn" data-action="nav-tab" data-tab="heroes"><span>영웅·합체</span><i class="mrg-nav-badge" data-badge="merge"></i></button>
        <button type="button" class="mrg-nav-btn" data-action="nav-tab" data-tab="shop"><span>상점</span></button>
      </nav>
      <div class="mrg-modal-overlay" data-role="modal-ov">
        <div class="mrg-modal-card" data-role="modal-body"></div>
      </div>
      <div class="mrg-lock-overlay" data-role="lock-ov">
        <div class="mrg-lock-card">
          <h3>오늘 머지게임 이용시간이 끝났어요!</h3>
          <p class="mrg-modal-sub">진행 상황이 자동으로 저장되었습니다.</p>
          <div class="mrg-modal-actions">
            ${integrated
              ? '<button type="button" class="mrg-btn-primary" data-action="exit-world">모험 지도로 돌아가기</button>'
              : '<button type="button" class="mrg-btn-primary" data-action="sim-nextday">다음 날 (Day+1)</button>'}
            <button type="button" class="mrg-btn-secondary" data-action="open-parent">보호자 설정</button>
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
    sim: rootEl.querySelector('[data-role="sim"]'),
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
    simOpen: !integrated,
    battleSpeed: 1,
    selectedStage: null,
    selectedSwapSlot: null,
    mergePickA: null,
    mergePickB: null,
    summonResults: [],
    theme: mergeStore.getTheme()
  };

  let stage3d = null;
  let sim = null;

  const showToast = (msg, tone = 'info') => {
    if (!refs.toast || !msg) return;
    refs.toast.textContent = msg;
    refs.toast.className = `mrg-toast is-show is-${tone}`;
    clearTimeout(refs.toast._tid);
    refs.toast._tid = setTimeout(() => { refs.toast.className = 'mrg-toast'; }, 2300);
  };

  const openModal = (html) => {
    refs.modalBody.innerHTML = html;
    refs.modalOv.classList.add('is-open');
    const cine = refs.modalBody.querySelector('[data-animate="cinema"]');
    if (cine && window.gsap) {
      window.gsap.fromTo(cine, { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(1.7)' });
    }
  };

  const closeModal = () => {
    refs.modalOv.classList.remove('is-open');
  };

  const disposeStage = () => {
    if (sim) sim.stop();
    if (stage3d) { stage3d.dispose(); stage3d = null; }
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

  const handleSlotTap = (idx) => {
    if (sim.running) return;
    if (ui.selectedSwapSlot === null) {
      ui.selectedSwapSlot = idx;
      if (stage3d) stage3d.setSelectedSlot(idx);
      renderBattleControlsOnly();
    } else if (ui.selectedSwapSlot === idx) {
      ui.selectedSwapSlot = null;
      if (stage3d) stage3d.setSelectedSlot(null);
      renderBattleControlsOnly();
    } else {
      swapPartySlots(ui.selectedSwapSlot, idx);
      ui.selectedSwapSlot = null;
      showToast('출전 진형을 교체했습니다.', 'info');
    }
  };

  const renderHeaderAndSim = (s) => {
    refs.hud.innerHTML = renderHudHTML(s, ui);
    refs.lockOv.classList.toggle('is-open', Boolean(s.playTimer.locked));
    if (!integrated && ui.simOpen) {
      refs.sim.classList.add('is-open');
      refs.sim.innerHTML = renderSimDrawerHTML(s);
    } else {
      refs.sim.classList.remove('is-open');
      refs.sim.innerHTML = '';
    }
    syncNavBadges(rootEl, s, ui.tab);
  };

  const renderBattleControlsOnly = () => {
    const s = mergeStore.getState();
    refs.content.querySelectorAll('.mrg-party-slot').forEach((el) => {
      el.classList.toggle('is-selected', Number(el.dataset.idx) === ui.selectedSwapSlot);
    });
    renderHeaderAndSim(s);
  };

  const renderMain = (s) => {
    if (sim.running && ui.tab === 'battle') return;
    if (ui.tab !== 'battle') disposeStage();

    if (ui.tab === 'battle') {
      if (ui.selectedStage === null || ui.selectedStage > s.stage.current) ui.selectedStage = s.stage.current;
      refs.content.innerHTML = renderBattleTabHTML(s, ui);
      mountArenaStage();
    } else if (ui.tab === 'summon') {
      refs.content.innerHTML = renderSummonTabHTML(s, ui.summonResults);
    } else if (ui.tab === 'heroes') {
      refs.content.innerHTML = renderHeroesTabHTML(s, ui.heroFilter);
    } else if (ui.tab === 'shop') {
      refs.content.innerHTML = renderShopTabHTML(s, ui.shopSub);
    }
  };

  const renderAll = () => {
    const s = mergeStore.getState();
    renderHeaderAndSim(s);
    renderMain(s);
  };

  const onPointerUp = (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn || btn.disabled || btn.tagName === 'INPUT') return;
    const act = btn.dataset.action;
    const s = mergeStore.getState();

    const allowedWhenLocked = [
      'exit-world', 'open-parent', 'unlock-timer', 'save-parent',
      'close-modal', 'toggle-theme', 'toggle-mute', 'toggle-sim',
      'sim-nextday', 'switch-profile', 'sim-reset'
    ];
    if (s.playTimer.locked && !allowedWhenLocked.includes(act)) {
      showToast('오늘 머지게임 이용시간이 종료되었습니다.', 'warn');
      return;
    }

    switch (act) {
      case 'exit-world':
        if (sim.running) { showToast('현재 전투가 끝난 뒤 이동해 주세요.', 'warn'); return; }
        unmountMergeRpg({ invokeOnExit: true });
        return;
      case 'nav-tab':
        if (sim.running) { showToast('전투가 끝난 뒤 이동해 주세요.', 'warn'); return; }
        ui.tab = btn.dataset.tab;
        ui.selectedSwapSlot = null;
        renderAll();
        return;
      case 'goto-tab':
        closeModal();
        ui.tab = btn.dataset.tab;
        renderAll();
        return;
      case 'toggle-theme':
        ui.theme = mergeStore.setTheme(ui.theme === 'olympus' ? 'scroll' : 'olympus');
        rootEl.setAttribute('data-theme', ui.theme);
        if (stage3d) stage3d.setTheme(ui.theme);
        renderHeaderAndSim(s);
        showToast(ui.theme === 'olympus' ? '안 1: 밝은 올림포스·영웅전 테마' : '안 2: 고대 영웅 모험 두루마리 테마', 'info');
        return;
      case 'toggle-mute':
        mergeBridge.setMuted(!mergeBridge.isMuted());
        renderHeaderAndSim(s);
        return;
      case 'toggle-sim':
        ui.simOpen = !ui.simOpen;
        renderHeaderAndSim(s);
        return;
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
        showToast(runSimAction('timetest'), 'warn');
        return;
      case 'switch-profile': {
        if (sim.running) sim.stop();
        const nextP = s.profileId === 'p1' ? 'p2' : 'p1';
        ui.selectedStage = null;
        ui.summonResults = [];
        mergeStore.loadProfile(nextP);
        showToast(`${nextP === 'p1' ? '아이 1' : '아이 2'} 프로필 전환`, 'info');
        return;
      }
      case 'sim-reset':
        if (sim.running) sim.stop();
        ui.selectedStage = 1;
        ui.summonResults = [];
        mergeStore.resetCurrentProfile();
        showToast('현재 프로필 데이터를 초기화했습니다.', 'warn');
        return;
      case 'stage-prev':
        ui.selectedStage = Math.max(1, (ui.selectedStage || 1) - 1);
        renderAll();
        return;
      case 'stage-next':
        ui.selectedStage = Math.min(s.stage.current, (ui.selectedStage || 1) + 1);
        renderAll();
        return;
      case 'tap-slot':
        handleSlotTap(Number(btn.dataset.idx));
        return;
      case 'auto-equip':
        autoEquipParty();
        showToast('출전 영웅들에게 최강 장비를 자동 장착했습니다.', 'ok');
        return;
      case 'toggle-cons': {
        const res = selectBattleConsumable(btn.dataset.id);
        if (!res.ok) showToast(res.reason, 'warn');
        return;
      }
      case 'toggle-speed':
        ui.battleSpeed = ui.battleSpeed === 1 ? 2 : 1;
        sim.setSpeed(ui.battleSpeed);
        btn.textContent = `${ui.battleSpeed}x`;
        return;
      case 'start-battle': {
        if (sim.running) return;
        const res = sim.start(ui.selectedStage || s.stage.current);
        if (!res.ok) { showToast(res.reason, 'warn'); return; }
        btn.disabled = true;
        btn.textContent = '자동 전투 진행 중...';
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
        renderAll();
        return;
      case 'open-hero':
        openModal(renderHeroDetailModalHTML(s, btn.dataset.uid));
        return;
      case 'toggle-lock':
        toggleLock(btn.dataset.uid);
        openModal(renderHeroDetailModalHTML(mergeStore.getState(), btn.dataset.uid));
        return;
      case 'use-potion': {
        const res = usePotion(btn.dataset.uid, Number(btn.dataset.count));
        showToast(res.ok ? `물약 ${res.usedPotions}개 사용 (+${res.expGained} EXP)` : res.reason, res.ok ? 'ok' : 'warn');
        openModal(renderHeroDetailModalHTML(mergeStore.getState(), btn.dataset.uid));
        return;
      }
      case 'assign-party':
        setPartySlot(Number(btn.dataset.slot), btn.dataset.uid);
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
        showToast(res.ok ? `재료 ${res.consumedCount}명 소비 (+${res.expGained} EXP)` : res.reason, res.ok ? 'ok' : 'warn');
        if (res.ok) openModal(renderHeroDetailModalHTML(mergeStore.getState(), btn.dataset.uid));
        return;
      }
      case 'open-merge':
        openModal(renderMergeModalHTML(s, ui.mergePickA, ui.mergePickB));
        return;
      case 'pick-merge': {
        const id = btn.dataset.uid;
        if (ui.mergePickA === id) ui.mergePickA = null;
        else if (ui.mergePickB === id) ui.mergePickB = null;
        else if (!ui.mergePickA) ui.mergePickA = id;
        else if (!ui.mergePickB) ui.mergePickB = id;
        openModal(renderMergeModalHTML(s, ui.mergePickA, ui.mergePickB));
        return;
      }
      case 'ask-merge-confirm':
        openModal(renderMergeConfirmHTML(ui.mergePickA, ui.mergePickB));
        return;
      case 'exec-merge': {
        const res = mergeHeroes(ui.mergePickA, ui.mergePickB);
        ui.mergePickA = null;
        ui.mergePickB = null;
        if (!res.ok) { showToast(res.reason, 'warn'); openModal(renderMergeModalHTML(mergeStore.getState(), null, null)); return; }
        mergeSfx.summon();
        openModal(renderMergeResultHTML(res));
        return;
      }
      case 'shop-sub':
        ui.shopSub = btn.dataset.sub;
        renderAll();
        return;
      case 'buy-equip': {
        const res = buyEquipment(btn.dataset.key);
        showToast(res.ok ? `${res.catalog.name} 구매 완료!` : res.reason, res.ok ? 'ok' : 'warn');
        return;
      }
      case 'buy-cons': {
        const res = buyConsumable(btn.dataset.id);
        showToast(res.ok ? `${res.item.name} 구매 완료 (${res.count}개)` : res.reason, res.ok ? 'ok' : 'warn');
        return;
      }
      case 'upgrade-equip': {
        const res = upgradeEquipment(btn.dataset.uid);
        showToast(res.ok ? `강화 성공! Lv.${res.equip.level}` : res.reason, res.ok ? 'ok' : 'warn');
        return;
      }
      case 'unequip-from-bag':
        unequipItem(btn.dataset.hero, btn.dataset.slot);
        showToast('장비를 해제했습니다.', 'info');
        return;
      case 'sell-equip': {
        const eq = findEquip(btn.dataset.uid);
        if (eq && eq.grade === 'legendary') { openModal(renderLegendSellConfirmHTML(eq)); return; }
        const res = sellEquipment(btn.dataset.uid);
        showToast(res.ok ? `장비 판매 완료 (+${res.refund}C 환급)` : res.reason, res.ok ? 'ok' : 'warn');
        return;
      }
      case 'confirm-sell': {
        const res = sellEquipment(btn.dataset.uid);
        closeModal();
        if (res.ok) showToast(`전설 장비 판매 (+${res.refund}C 환급)`, 'ok');
        return;
      }
      case 'open-parent':
        openModal(renderParentModalHTML(s));
        return;
      case 'save-parent': {
        const inp = refs.modalBody.querySelector('#mrgLimitMinInput');
        if (inp) mergeStore.setPlayLimitMinutes(Number(inp.value));
        closeModal();
        showToast('머지게임 이용시간 설정을 저장했습니다.', 'ok');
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
        showToast('이용시간을 초기화했습니다.', 'ok');
        return;
      }
      case 'close-modal':
        closeModal();
        return;
    }
  };

  const onChange = (e) => {
    if (e.target && e.target.dataset.action === 'sim-promote') {
      setPromoteBonus(e.target.checked);
    }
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
    if (reason === 'timer') {
      renderHeaderAndSim(snap);
      return;
    }
    renderAll();
  });

  // 머지게임 화면 체류 시간만 차감하는 전용 1초 타이머
  const timerId = setInterval(() => {
    const s = mergeStore.getState();
    if (s.playTimer.locked) return;
    const tick = mergeStore.tickPlayTimer(1, sim.running);
    renderHeaderAndSim(mergeStore.getState());
    if (tick.pending && !sim.running) {
      mergeStore.finalizePendingTimeLock();
      renderHeaderAndSim(mergeStore.getState());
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

export function isMergeRpgMounted() {
  return Boolean(active);
}

export function recordDungeonClear(dungeonId, opts = {}) {
  return mergeStore.recordDungeonClear(dungeonId, opts);
}

export function getMergeSummary() {
  const s = mergeStore.getState();
  return {
    tickets: s.tickets,
    potions: s.potions,
    mergeReadyCount: getMergeReadyGrades().length,
    stage: s.stage.current
  };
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

// 단독 실행(index.html) 자동 마운트
document.addEventListener('DOMContentLoaded', () => {
  const host = document.getElementById('merge-standalone-host');
  if (host) {
    mountMergeRpg({ parentEl: host, standalone: true });
  }
});

export default mergeRpgMain;
