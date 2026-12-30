/**
 * merge-rpg/js/app/merge-board-actions.js
 * 소환, 드래그 합체/이동/휴지통 확인 모달, 유닛 팝오버 성장·정리 및 부모 기어 홀드 Pointer Events 핸들러
 */
import { getTierBadgeText, CONSUMABLES } from '../data/merge-config.js?v=20261228b';
import { getHeroMeta } from '../data/merge-heroes.js?v=20261211f';
import { mergeStore } from '../core/merge-store.js?v=20261228b';
import {
  summonUnit, moveOrMergeSlot, placeOverflowToBoard,
  getBoardUnits, getUnitUpgradePreview, upgradeUnitWithCash, trashUnitAt
} from '../core/merge-roster.js?v=20261228a';
import { selectBattleConsumable } from '../core/merge-shop.js?v=20261228a';
import { mergeSfx, burstCelebrationConfetti } from '../scene3d/merge-3d-fx.js?v=20261214a';
import {
  renderUnitPopoverHTML, renderUpgradeConfirmModalHTML, renderTrashConfirmModalHTML
} from '../ui/merge-ui-battle.js?v=20261228b';
import { renderNewHeroModalHTML } from './merge-shell.js?v=20261230a';

export function createBoardActions(ctx) {
  const { refs, ui } = ctx;

  const isRunning = () => Boolean(ctx.isBattleRunning && ctx.isBattleRunning());
  const getStage3d = () => (ctx.getStage3d ? ctx.getStage3d() : null);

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
    const stage3d = getStage3d();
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

  const openTrashConfirm = (slotIdx) => {
    clearUnitPopover();
    if (isRunning()) return;
    const s = mergeStore.state;
    const unit = s.board[slotIdx];
    if (!unit) return;
    if (getBoardUnits(s).length <= 1) {
      ctx.showToast('최소 1명의 영웅은 기지에 남아 있어야 해요!', 'warn');
      return;
    }
    mergeSfx.pop();
    ctx.openModal(renderTrashConfirmModalHTML(unit, slotIdx));
  };

  const handleDropSlot = (fromIdx, toIdx) => {
    if (isRunning()) return;
    clearUnitPopover();
    const res = moveOrMergeSlot(fromIdx, toIdx);
    if (!res.ok) return;
    const stage3d = getStage3d();
    if (res.action === 'merged') {
      const meta = getHeroMeta(res.unit.heroId);
      const badge = getTierBadgeText(res.unit.tier, res.unit.transcend || 0);
      if (stage3d) {
        stage3d.syncBoard(mergeStore.state);
        stage3d.playMergeFx(toIdx, res.unit.tier, res.isTranscend ? `초월 ${badge}!` : `${badge}단계 변신!`);
      }
      if (res.isTranscend) {
        ctx.showToast(`${res.isCrossBranch ? '근·원거리 초월! ' : '초월 성공! '}${meta.name} ${badge}`, 'ok');
      } else if (res.isCrossBranch) {
        ctx.showToast(`근·원거리 합체! ${badge}단계 ${meta.name} (근거리)`, 'ok');
      } else {
        ctx.showToast(`합체 변신! ${badge}단계 ${meta.name}`, 'ok');
      }
      if (res.isNew) {
        burstCelebrationConfetti('normal');
        ctx.openModal(renderNewHeroModalHTML(res.unit));
      }
    } else {
      mergeSfx.pop();
      if (stage3d) stage3d.syncBoard(mergeStore.state);
    }
  };

  const handleToggleConsumable = (consId) => {
    if (isRunning()) return;
    const s = mergeStore.state;
    if ((s.consumables[consId] || 0) <= 0) {
      const item = CONSUMABLES[consId];
      ctx.showToast(
        item ? `상점에서 ${item.name}(${item.price}C)을 살 수 있어요!` : '상점에서 부스터를 구매해 보세요!',
        'info'
      );
      return;
    }
    mergeSfx.pop();
    selectBattleConsumable(consId);
  };

  const handleSummonBranch = (branch) => {
    if (isRunning()) return;
    const res = summonUnit(branch, { allowCashFallback: true });
    if (!res.ok) {
      ctx.showToast(res.message, 'warn');
      return;
    }
    const meta = getHeroMeta(res.unit.heroId);
    const stage3d = getStage3d();
    if (res.action === 'auto_merged') {
      if (stage3d) stage3d.playMergeFx(res.slotKey, res.unit.tier);
      ctx.showToast(`만석 자동 합체! ${meta.name} 탄생!`, 'ok');
      if (res.isNew) {
        burstCelebrationConfetti('normal');
        ctx.openModal(renderNewHeroModalHTML(res.unit));
      }
    } else if (res.action === 'overflow') {
      mergeSfx.summon();
      ctx.showToast('임시 대기석에 배치되었어요! 보드를 합체해 빈칸을 만들어 주세요.', 'info');
    } else {
      mergeSfx.summon();
      if (res.paidCash) ctx.showToast(`50C로 ${meta.name} 소환!`, 'ok');
    }
  };

  const handlePlaceOverflow = () => {
    if (isRunning()) return;
    const res = placeOverflowToBoard();
    if (!res.ok) {
      ctx.showToast(res.message || '빈칸이 없어요!', 'warn');
      return;
    }
    const stage3d = getStage3d();
    if (res.action === 'merged') {
      const meta = getHeroMeta(res.unit.heroId);
      if (stage3d) stage3d.playMergeFx(res.toKey, res.unit.tier);
      ctx.showToast(`합체 변신! ${res.unit.tier}단계 ${meta.name}`, 'ok');
      if (res.isNew) ctx.openModal(renderNewHeroModalHTML(res.unit));
    } else {
      mergeSfx.pop();
    }
  };

  const handlePromptUnitUpgrade = (slotIdx) => {
    if (isRunning()) return;
    const unit = mergeStore.state.board[slotIdx];
    if (!unit) {
      clearUnitPopover();
      return;
    }
    const preview = getUnitUpgradePreview(unit);
    const cash = mergeStore.getCash();
    if (!preview) return;
    if (cash < preview.cost) {
      ctx.showToast(`캐쉬가 부족해요! (${preview.cost.toLocaleString()}C 필요)`, 'warn');
      return;
    }
    clearUnitPopover();
    mergeSfx.pop();
    ctx.openModal(renderUpgradeConfirmModalHTML(unit, slotIdx, cash));
  };

  const handleConfirmUnitUpgrade = (slotIdx) => {
    if (isRunning()) return;
    const res = upgradeUnitWithCash(slotIdx);
    ctx.closeModal();
    if (!res.ok) {
      ctx.showToast(res.message || '성장에 실패했어요.', 'warn');
      return;
    }
    const meta = getHeroMeta(res.unit.heroId);
    const badge = getTierBadgeText(res.unit.tier, res.unit.transcend || 0);
    const stage3d = getStage3d();
    if (stage3d) {
      stage3d.syncBoard(mergeStore.state);
      stage3d.playMergeFx(slotIdx, res.unit.tier, res.isTranscend ? `초월 ${badge}!` : `${badge}단계 성장!`);
    }
    ctx.showToast(`${res.cost.toLocaleString()}C로 ${meta.name} (${badge}단계) 성장!`, 'ok');
    if (res.isNew) {
      burstCelebrationConfetti('normal');
      ctx.openModal(renderNewHeroModalHTML(res.unit));
    }
  };

  const handleConfirmUnitTrash = (slotIdx) => {
    if (isRunning()) return;
    const res = trashUnitAt(slotIdx);
    ctx.closeModal();
    if (!res.ok) {
      ctx.showToast(res.message || '정리할 수 없어요.', 'warn');
      return;
    }
    const stage3d = getStage3d();
    if (stage3d) stage3d.syncBoard(mergeStore.state);
    const meta = getHeroMeta(res.unit.heroId);
    if (res.refund > 0) {
      mergeSfx.coin();
      ctx.showToast(`${meta.name} 정리 완료! +${res.refund.toLocaleString()}C 반환`, 'ok');
    } else {
      mergeSfx.pop();
      ctx.showToast(`${meta.name}을(를) 기지에서 정리했어요.`, 'info');
    }
  };

  return {
    clearUnitPopover,
    showUnitPopover,
    setTrashZoneState,
    isPointOverTrash,
    openTrashConfirm,
    handleDropSlot,
    handleToggleConsumable,
    handleSummonBranch,
    handlePlaceOverflow,
    handlePromptUnitUpgrade,
    handleConfirmUnitUpgrade,
    handleConfirmUnitTrash
  };
}

export function bindParentGearHold(hudEl, { onTrigger, showToast }) {
  let gearHoldTimer = null;
  let gearHoldPid = null;
  let gearHoldTriggered = false;
  let gearHoldBtn = null;

  const cancel = (notifyShort = false) => {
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
    cancel(false);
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
      cancel(false);
      onTrigger();
    }, 1000);
  };

  const onHudPointerUp = (e) => {
    if (gearHoldPid !== null && e.pointerId === gearHoldPid) cancel(true);
  };

  const onHudPointerCancel = (e) => {
    if (gearHoldPid !== null && e.pointerId === gearHoldPid) cancel(false);
  };

  hudEl.addEventListener('contextmenu', onHudContextMenu);
  hudEl.addEventListener('pointerdown', onHudPointerDown);
  window.addEventListener('pointerup', onHudPointerUp);
  window.addEventListener('pointercancel', onHudPointerCancel);

  return {
    isHolding: () => Boolean(gearHoldTimer),
    cancel,
    dispose: () => {
      cancel(false);
      hudEl.removeEventListener('contextmenu', onHudContextMenu);
      hudEl.removeEventListener('pointerdown', onHudPointerDown);
      window.removeEventListener('pointerup', onHudPointerUp);
      window.removeEventListener('pointercancel', onHudPointerCancel);
    }
  };
}
