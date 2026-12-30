/**
 * merge-rpg/js/app/merge-shell.js
 * 머지 RPG 루트 셸 HTML, 신규 영웅 모달, 토스트·모달·탭/HUD DOM 리프레시 조율
 */
import {
  getTierInfo, getTierBadgeText,
  resolveArenaTheme, getArenaThemeMeta
} from '../data/merge-config.js?v=20261228b';
import { getHeroMeta } from '../data/merge-heroes.js?v=20261211f';
import { mergeStore } from '../core/merge-store.js?v=20261228b';
import { getStageInfo } from '../core/merge-battle-sim.js?v=20261228b';
import { svgIcon, heroPortraitSvg } from '../ui/merge-ui-icons.js?v=20261228a';
import { renderHudHTML } from '../ui/merge-ui-hud.js?v=20261228b';
import { renderBattleTabHTML } from '../ui/merge-ui-battle.js?v=20261228b';
import { renderCodexTabHTML } from '../ui/merge-ui-summon.js?v=20261228a';
import { renderShopTabHTML } from '../ui/merge-ui-shop.js?v=20261228a';
import { renderTutorialBannerHTML } from '../ui/merge-ui-tutorial.js?v=20261228a';
import { renderSimDrawerHTML } from '../ui/merge-ui-sim.js?v=20261228a';

export function createShellHTML(integrated) {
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

export function renderNewHeroModalHTML(unit) {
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

export function createShellController(ctx) {
  const { rootEl, refs, ui, integrated } = ctx;

  const cancelActiveDrag = () => {
    const stage3d = ctx.getStage3d ? ctx.getStage3d() : null;
    if (stage3d && typeof stage3d._cancelDrag === 'function') {
      stage3d._cancelDrag();
    }
  };

  const clearToastTimer = () => {
    if (refs.toast && refs.toast._tid) {
      clearTimeout(refs.toast._tid);
      refs.toast._tid = null;
    }
  };

  const showToast = (msg, tone = 'info') => {
    if (!refs.toast || !msg) return;
    refs.toast.textContent = msg;
    refs.toast.className = `mrg-toast is-show is-${tone}`;
    clearToastTimer();
    refs.toast._tid = setTimeout(() => {
      refs.toast._tid = null;
      refs.toast.className = 'mrg-toast';
    }, 2200);
  };

  const openModal = (html) => {
    cancelActiveDrag();
    refs.modalBody.innerHTML = html;
    refs.modalOv.classList.add('is-open');
    const cine = refs.modalBody.querySelector('[data-animate="cinema"]');
    if (cine && window.gsap) {
      window.gsap.fromTo(
        cine,
        { scale: 0.48, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.38, ease: 'back.out(1.7)' }
      );
    }
  };

  const closeModal = () => {
    if (ctx.clearParentGateQuiz) ctx.clearParentGateQuiz();
    cancelActiveDrag();
    refs.modalOv.classList.remove('is-open');
  };

  const syncIdleScene = () => {
    const stage3d = ctx.getStage3d ? ctx.getStage3d() : null;
    const sim = ctx.getSim ? ctx.getSim() : null;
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

    if (ui.tab !== 'battle') ctx.disposeStage();

    if (ui.tab === 'battle') {
      if (ui.selectedStage === null || ui.selectedStage > s.stage.current) {
        ui.selectedStage = s.stage.current;
      }
      const stage3d = ctx.getStage3d ? ctx.getStage3d() : null;
      const hasHost = Boolean(refs.content.querySelector('[data-role="arena-stage"]'));
      if (forceRebuildStage || !hasHost || !stage3d) {
        refs.content.innerHTML = renderBattleTabHTML(s, ui);
        ctx.mountArenaStage();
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
          ctx.mountArenaStage();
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

  return {
    showToast,
    clearToastTimer,
    openModal,
    closeModal,
    syncIdleScene,
    renderHeader,
    renderMain,
    renderAll
  };
}
