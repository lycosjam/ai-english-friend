/**
 * merge-rpg/js/app/merge-battle-loop.js
 * 출격 시작/배속/중단, MergeBattleSim 틱-3D 스테이지 동기화, 보스 인트로, 승패 정산 및 플레이 타이머 틱
 */
import { resolveArenaTheme, getArenaThemeMeta } from '../data/merge-config.js?v=20261228b';
import { mergeStore } from '../core/merge-store.js?v=20261228b';
import { MergeBattleSim, getStageInfo } from '../core/merge-battle-sim.js?v=20261228b';
import { Merge3DStage } from '../scene3d/merge-3d-stage.js?v=20261230a';
import { mergeSfx } from '../scene3d/merge-3d-fx.js?v=20261214a';
import { renderBattleResultModalHTML } from '../ui/merge-ui-battle.js?v=20261228b';

export function createBattleLoop(ctx) {
  const { rootEl, refs, ui } = ctx;
  let stage3d = null;
  let retryTimerId = null;

  const clearRetryTimer = () => {
    if (retryTimerId !== null) {
      clearTimeout(retryTimerId);
      retryTimerId = null;
    }
  };

  const handleBattleFinish = (res) => {
    ui.inBattle = false;
    const s = mergeStore.state;
    if (stage3d) stage3d.playBattleEndFx(res.victory, res.isBoss);
    if (res.victory) {
      ui.selectedStage = s.stage.current;
      if (res.arenaAdvanced) {
        ctx.showToast(`제${res.nextArena}경기장이 열렸어요! ST.1부터 새로운 도전!`, 'ok');
      }
    }
    if (s.playTimer.pendingLockAfterBattle) {
      mergeStore.finalizePendingTimeLock();
    }
    ctx.renderAll();
    ctx.openModal(renderBattleResultModalHTML(res));
  };

  const sim = new MergeBattleSim({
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
      ctx.renderAll();
    }
  });

  const disposeStage = () => {
    clearRetryTimer();
    if (sim && sim.running) sim.stop();
    if (stage3d) {
      stage3d.dispose();
      stage3d = null;
    }
  };

  const mountArenaStage = () => {
    disposeStage();
    const host = refs.content.querySelector('[data-role="arena-stage"]');
    if (!host) return;
    const s = mergeStore.state;
    const stNum = ui.selectedStage || s.stage.current || 1;
    const stInfo = getStageInfo(stNum, s.arena || 1);
    const board = ctx.getBoardActions();

    sim.setSpeed(ui.battleSpeed);
    stage3d = new Merge3DStage(host, {
      onDropSlot: board.handleDropSlot,
      onSelectSlot: (idx) => {
        if (ui.selectedSlot === idx) {
          board.clearUnitPopover();
          return;
        }
        mergeSfx.pop();
        board.showUnitPopover(idx);
      },
      onClearSelection: () => {
        board.clearUnitPopover();
      },
      onDragStart: () => {
        board.clearUnitPopover();
        board.setTrashZoneState({ dragging: true, hover: false });
      },
      onDragTrashHover: (isOver) => {
        board.setTrashZoneState({ dragging: true, hover: isOver });
      },
      onDragEnd: () => {
        board.setTrashZoneState({ dragging: false, hover: false });
      },
      isPointOverTrash: board.isPointOverTrash,
      onDropTrash: (slotIdx) => {
        board.openTrashConfirm(slotIdx);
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

  const startBattle = (btn) => {
    if (sim.running) return;
    const board = ctx.getBoardActions();
    board.clearUnitPopover();
    const s = mergeStore.state;
    const stNum = ui.selectedStage || s.stage.current || 1;
    sim.setSpeed(ui.battleSpeed);
    const res = sim.start({ state: s, stage: stNum, arena: s.arena || 1 });
    if (!res.ok) {
      ctx.showToast('기지에 배치된 영웅이 없어요!', 'warn');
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
  };

  const stopBattle = () => {
    if (sim.running) {
      sim.stop();
      ctx.showToast('전투를 중단하고 기지로 복귀했어요.', 'info');
    }
  };

  const toggleSpeed = (btn) => {
    mergeSfx.pop();
    ui.battleSpeed = ui.battleSpeed === 1 ? 2 : 1;
    sim.setSpeed(ui.battleSpeed);
    btn.textContent = `${ui.battleSpeed}x`;
  };

  const retryBattle = () => {
    ctx.closeModal();
    ctx.renderAll(false);
    clearRetryTimer();
    retryTimerId = setTimeout(() => {
      retryTimerId = null;
      const fightBtn = refs.content.querySelector('[data-action="start-battle"]');
      if (fightBtn && !fightBtn.disabled) fightBtn.click();
    }, 80);
  };

  const startPlayTimerTick = (isGearHolding) => {
    const timerId = setInterval(() => {
      if (document.visibilityState === 'hidden') return;
      const s = mergeStore.state;
      if (s.playTimer.locked) return;
      const tick = mergeStore.tickPlayTimer(1, Boolean(sim && sim.running));
      if (!isGearHolding()) ctx.renderHeader(mergeStore.state);
      if (tick.pending && !(sim && sim.running)) {
        mergeStore.finalizePendingTimeLock();
        if (!isGearHolding()) ctx.renderHeader(mergeStore.state);
      }
    }, 1000);
    return () => clearInterval(timerId);
  };

  return {
    sim,
    getSim: () => sim,
    getStage3d: () => stage3d,
    isRunning: () => Boolean(sim && sim.running),
    disposeStage,
    mountArenaStage,
    startBattle,
    stopBattle,
    toggleSpeed,
    retryBattle,
    startPlayTimerTick
  };
}
