# Merge RPG v3.0 최종 결과물 — 4단계 (안티그래비티 검수용)

- **대상 경로:** `math-world/merge-rpg/`
- **포함 파일:** `js/ui/*` (6개), `js/merge-main.js`, `css/merge-rpg.css`, `index.html`, `balance-sim.html`
- **참고:** 1~3단계 코드는 `merge_rpg_v3_deliverable.md`에 수록되어 있습니다.

---

## 4단계: UI · 메인 컨트롤러 · CSS · HTML

### 9) `math-world/merge-rpg/js/ui/merge-ui-hud.js`

```javascript
/**
 * merge-rpg/js/ui/merge-ui-hud.js (v3.0)
 * 상단 HUD: 타이틀('올림포스 영웅 합체'), 2종 재화 칩(캐쉬·소환권), 지도 복귀·테스트 패널 토글
 */
import { mergeStore } from '../core/merge-store.js?v=20261211a';
import { mergeBridge } from '../merge-bridge.js?v=20261211a';

export function renderHud(container, callbacks = {}) {
  if (!container) return;
  const s = mergeStore.state;
  const cash = mergeStore.getCash();
  const tickets = Number(s.tickets) || 0;
  const integrated = !!(mergeBridge && mergeBridge.isIntegrated && mergeBridge.isIntegrated());

  container.innerHTML = `
    <div class="mrg-hud-left">
      ${integrated
        ? `<button type="button" class="mrg-icon-btn" data-act="exit" title="지도로 돌아가기">🗺️</button>`
        : `<button type="button" class="mrg-icon-btn" data-act="sim" title="테스트 패널">🛠️</button>`
      }
      <div class="mrg-title-wrap">
        <div class="mrg-title">올림포스 영웅 합체</div>
        <div class="mrg-sub">DAY ${s.daily.simDay || 1} · 제${s.arena}경기장</div>
      </div>
    </div>
    <div class="mrg-hud-right">
      <div class="mrg-chip mrg-chip-cash" title="보유 캐쉬">
        <span class="mrg-chip-ic">💰</span>
        <span class="mrg-chip-val">${cash.toLocaleString()}</span>
      </div>
      <div class="mrg-chip mrg-chip-ticket" title="보유 소환권">
        <span class="mrg-chip-ic">🎫</span>
        <span class="mrg-chip-val">${tickets.toLocaleString()}</span>
      </div>
    </div>
  `;

  const exitBtn = container.querySelector('[data-act="exit"]');
  if (exitBtn && callbacks.onExit) exitBtn.onclick = callbacks.onExit;

  const simBtn = container.querySelector('[data-act="sim"]');
  if (simBtn && callbacks.onToggleSim) simBtn.onclick = callbacks.onToggleSim;
}
```

### 10) `math-world/merge-rpg/js/ui/merge-ui-battle.js`

```javascript
/**
 * merge-rpg/js/ui/merge-ui-battle.js (v3.0)
 * 15칸 원스크린 전투/기지 UI: 스테이지 바, 부스터 토글, 임시 대기석, 근/원거리 뽑기, 전투 시작
 */
import { CONSUMABLES, RULES, getTierBadgeText } from '../data/merge-config.js?v=20261211a';
import { getHeroMeta } from '../data/merge-heroes.js?v=20261211a';
import { getBoardTotalPower } from '../core/merge-roster.js?v=20261211a';
import { mergeStore } from '../core/merge-store.js?v=20261211a';

export function renderBattleOverlay(container, ctx = {}) {
  if (!container) return;
  const s = mergeStore.state;
  const inBattle = !!ctx.inBattle;
  const speed = ctx.speed === 2 ? 2 : 1;
  const stage = s.stage.current || 1;
  const isBoss = (stage % 5 === 0);
  const totalPower = getBoardTotalPower(s);
  const tickets = Number(s.tickets) || 0;
  const cash = mergeStore.getCash();
  const canCashSummon = tickets <= 0 && cash >= RULES.TICKET_CASH_PRICE;
  const summonCostLabel = tickets > 0 ? '1장' : (canCashSummon ? `${RULES.TICKET_CASH_PRICE}C` : '1장');

  const boosterKeys = Object.keys(CONSUMABLES);
  const boosterHtml = boosterKeys.map((key) => {
    const item = CONSUMABLES[key];
    const cnt = Number(s.consumables[key]) || 0;
    const active = s.selectedConsumable === key;
    return `
      <button type="button"
        class="mrg-booster-chip ${active ? 'is-active' : ''} ${cnt <= 0 ? 'is-empty' : ''}"
        data-booster="${key}"
        ${inBattle || cnt <= 0 ? 'disabled' : ''}>
        <span>${item.shortName}</span>
        <strong>${cnt}</strong>
      </button>
    `;
  }).join('');

  const overflowUnit = s.overflowSlot;
  const overflowHtml = overflowUnit ? (() => {
    const meta = getHeroMeta(overflowUnit.heroId);
    const badge = getTierBadgeText(overflowUnit.tier, overflowUnit.transcend);
    return `
      <div class="mrg-overflow-bar">
        <span>임시 대기석: <strong>${meta.name} (${badge}단계)</strong></span>
        <button type="button" class="mrg-mini-btn" data-act="place-overflow" ${inBattle ? 'disabled' : ''}>빈칸 배치</button>
      </div>
    `;
  })() : '';

  container.innerHTML = `
    <div class="mrg-stage-bar">
      <div class="mrg-stage-pill ${isBoss ? 'is-boss' : ''}">
        <span>ST.${stage}</span>
        ${isBoss ? `<span class="mrg-boss-tag">BOSS · +${RULES.BOSS_CLEAR_CASH}C</span>` : ''}
      </div>
      <div class="mrg-power-pill">⚔️ 전투력 ${totalPower.toLocaleString()}</div>
      <div class="mrg-stage-tools">
        <button type="button" class="mrg-tool-btn" data-act="speed">${speed}x</button>
        ${inBattle ? `<button type="button" class="mrg-tool-btn is-danger" data-act="stop">중단</button>` : ''}
      </div>
    </div>

    <div class="mrg-booster-row">${boosterHtml}</div>

    <div class="mrg-stage-spacer"></div>

    ${overflowHtml}

    <div class="mrg-action-dock ${inBattle ? 'is-disabled' : ''}">
      <div class="mrg-summon-row">
        <button type="button" class="mrg-summon-btn is-melee" data-summon="melee" ${inBattle ? 'disabled' : ''}>
          <span>⚔️ 근거리 뽑기</span>
          <small>${summonCostLabel}</small>
        </button>
        <button type="button" class="mrg-summon-btn is-ranged" data-summon="ranged" ${inBattle ? 'disabled' : ''}>
          <span>🏹 원거리 뽑기</span>
          <small>${summonCostLabel}</small>
        </button>
      </div>
      <button type="button" class="mrg-fight-btn" data-act="fight" ${inBattle ? 'disabled' : ''}>
        ${inBattle ? '⚔️ 전투 진행 중...' : '⚔️ 전투 시작!'}
      </button>
    </div>
  `;

  container.querySelector('[data-act="speed"]')?.addEventListener('click', () => ctx.onToggleSpeed?.());
  container.querySelector('[data-act="stop"]')?.addEventListener('click', () => ctx.onStopBattle?.());
  container.querySelector('[data-act="fight"]')?.addEventListener('click', () => ctx.onStartBattle?.());
  container.querySelector('[data-act="place-overflow"]')?.addEventListener('click', () => ctx.onPlaceOverflow?.());

  container.querySelectorAll('[data-summon]').forEach((btn) => {
    btn.addEventListener('click', () => ctx.onSummon?.(btn.dataset.summon));
  });
  container.querySelectorAll('[data-booster]').forEach((btn) => {
    btn.addEventListener('click', () => ctx.onSelectBooster?.(btn.dataset.booster));
  });
}
```

### 11) `math-world/merge-rpg/js/ui/merge-ui-shop.js`

```javascript
/**
 * merge-rpg/js/ui/merge-ui-shop.js (v3.0)
 * 캐쉬 상점: 추가 소환권(50C 고정가·무제한) + 1판용 부스터 3종(30C)
 */
import { CONSUMABLES, RULES } from '../data/merge-config.js?v=20261211a';
import { mergeStore } from '../core/merge-store.js?v=20261211a';

export function renderShopView(container, callbacks = {}) {
  if (!container) return;
  const s = mergeStore.state;
  const cash = mergeStore.getCash();
  const p1 = RULES.TICKET_CASH_PRICE;
  const p5 = RULES.TICKET_CASH_PRICE * 5;

  const boosterCards = Object.values(CONSUMABLES).map((item) => {
    const owned = Number(s.consumables[item.id]) || 0;
    const canBuy = cash >= item.price;
    return `
      <div class="mrg-shop-card">
        <div class="mrg-shop-card-head">
          <strong style="color:${item.color}">${item.name}</strong>
          <span class="mrg-owned-badge">보유 ${owned}</span>
        </div>
        <div class="mrg-shop-desc">${item.desc}</div>
        <button type="button" class="mrg-buy-btn" data-buy-booster="${item.id}" ${canBuy ? '' : 'disabled'}>
          💰 ${item.price}C 구매
        </button>
      </div>
    `;
  }).join('');

  container.innerHTML = `
    <div class="mrg-panel-scroll">
      <section class="mrg-section">
        <h3 class="mrg-sec-title">🎫 추가 소환권 (무제한)</h3>
        <div class="mrg-shop-card mrg-ticket-card">
          <div class="mrg-shop-desc">근거리(꼬마 아폴론) 또는 원거리(이카로스)를 바로 소환할 수 있어요.</div>
          <div class="mrg-ticket-btns">
            <button type="button" class="mrg-buy-btn" data-buy-ticket="1" ${cash >= p1 ? '' : 'disabled'}>
              1장 · 💰 ${p1}C
            </button>
            <button type="button" class="mrg-buy-btn is-gold" data-buy-ticket="5" ${cash >= p5 ? '' : 'disabled'}>
              5장 · 💰 ${p5}C
            </button>
          </div>
        </div>
      </section>

      <section class="mrg-section">
        <h3 class="mrg-sec-title">⚡ 1판용 전투 부스터</h3>
        <div class="mrg-shop-grid">${boosterCards}</div>
      </section>
    </div>
  `;

  container.querySelectorAll('[data-buy-ticket]').forEach((btn) => {
    btn.addEventListener('click', () => callbacks.onBuyTickets?.(Number(btn.dataset.buyTicket)));
  });
  container.querySelectorAll('[data-buy-booster]').forEach((btn) => {
    btn.addEventListener('click', () => callbacks.onBuyBooster?.(btn.dataset.buyBooster));
  });
}
```

### 12) `math-world/merge-rpg/js/ui/merge-ui-summon.js`

```javascript
/**
 * merge-rpg/js/ui/merge-ui-summon.js (v3.0)
 * 그리스 신화 18종 영웅 도감 전용 화면 (근거리 9단계 + 원거리 9단계)
 */
import { SKILLS, getTierInfo } from '../data/merge-config.js?v=20261211a';
import { HEROES, getHeroesByBranch } from '../data/merge-heroes.js?v=20261211a';
import { mergeStore } from '../core/merge-store.js?v=20261211a';

function renderBranchList(title, branch, codex) {
  const list = getHeroesByBranch(branch);
  const cards = list.map((h) => {
    const unlocked = !!codex[h.id];
    const t = getTierInfo(h.tier);
    const skillInfo = h.skill ? SKILLS[h.skill] : null;
    return `
      <div class="mrg-codex-card ${unlocked ? 'is-unlocked' : 'is-locked'}" style="border-color:${unlocked ? t.border : '#e2e8f0'}">
        <div class="mrg-codex-tier" style="background:${unlocked ? t.color : '#94a3b8'}">${h.tier}단계</div>
        <div class="mrg-codex-name">${unlocked ? h.name : '???'}</div>
        <div class="mrg-codex-sub">${unlocked ? h.title : '합체로 해금'}</div>
        ${unlocked && skillInfo ? `<div class="mrg-codex-skill" style="color:${skillInfo.color}">★ ${skillInfo.short}</div>` : ''}
      </div>
    `;
  }).join('');

  return `
    <section class="mrg-section">
      <h3 class="mrg-sec-title">${title}</h3>
      <div class="mrg-codex-grid">${cards}</div>
    </section>
  `;
}

export function renderCodexView(container) {
  if (!container) return;
  const codex = mergeStore.state.codex || {};
  const unlockedCount = HEROES.filter((h) => codex[h.id]).length;

  container.innerHTML = `
    <div class="mrg-panel-scroll">
      <div class="mrg-codex-header">
        <strong>📖 올림포스 영웅 도감</strong>
        <span>${unlockedCount} / ${HEROES.length} 해금</span>
      </div>
      ${renderBranchList('⚔️ 근거리 전사 트리 (1~9단계)', 'melee', codex)}
      ${renderBranchList('🏹 원거리 신궁 트리 (1~9단계)', 'ranged', codex)}
    </div>
  `;
}
```

### 13) `math-world/merge-rpg/js/ui/merge-ui-tutorial.js`

```javascript
/**
 * merge-rpg/js/ui/merge-ui-tutorial.js (v3.0)
 * 2단계 체험학습: 꼬마 아폴론 소환 → 드래그 합체(테세우스 변신) → 전투 시작 안내
 */
import { mergeStore } from '../core/merge-store.js?v=20261211a';

export function renderTutorialBanner(container, onDismiss) {
  if (!container) return;
  const s = mergeStore.state;
  if (s.tutorialDone) {
    container.innerHTML = '';
    container.style.display = 'none';
    return;
  }

  const hasMerged = (s.stats.totalMerges || 0) > 0;
  const hasSummoned = (s.stats.totalSummons || 0) > 0;

  let text = '1단계: 아래 [⚔️ 근거리 뽑기]를 눌러 꼬마 아폴론을 소환해 보세요!';
  if (hasSummoned && !hasMerged) {
    text = '2단계: 같은 꼬마 아폴론끼리 끌어다 겹치면 2단계 테세우스로 변신해요!';
  } else if (hasMerged) {
    text = '멋져요! 이제 [⚔️ 전투 시작!] 버튼을 눌러 몬스터와 싸워 보세요!';
  }

  container.style.display = 'flex';
  container.innerHTML = `
    <div class="mrg-tuto-text">✨ ${text}</div>
    <button type="button" class="mrg-tuto-close" data-act="close-tuto">확인</button>
  `;

  container.querySelector('[data-act="close-tuto"]')?.addEventListener('click', () => {
    s.tutorialDone = true;
    mergeStore.save('tutorial_done');
    onDismiss?.();
  });
}
```

### 14) `math-world/merge-rpg/js/ui/merge-ui-sim.js`

```javascript
/**
 * merge-rpg/js/ui/merge-ui-sim.js (v3.0)
 * 단독 테스트 패널 (통합 모드에서는 숨김)
 */
import { CONSUMABLES } from '../data/merge-config.js?v=20261211a';
import { mergeStore } from '../core/merge-store.js?v=20261211a';

export function renderSimDrawer(container, visible, callbacks = {}) {
  if (!container) return;
  if (!visible) {
    container.innerHTML = '';
    container.style.display = 'none';
    return;
  }

  container.style.display = 'block';
  container.innerHTML = `
    <div class="mrg-sim-box">
      <div class="mrg-sim-head">
        <strong>🛠️ 단독 테스트 패널 (v3.0)</strong>
        <button type="button" class="mrg-mini-btn" data-sim="close">닫기</button>
      </div>
      <div class="mrg-sim-grid">
        <button type="button" data-sim="cash500">+500C</button>
        <button type="button" data-sim="cash5000">+5,000C</button>
        <button type="button" data-sim="t10">소환권 +10</button>
        <button type="button" data-sim="t50">소환권 +50</button>
        <button type="button" data-sim="boost5">부스터 +5</button>
        <button type="button" data-sim="turn_basic">기본 1턴</button>
        <button type="button" data-sim="turn_max">최대 1턴</button>
        <button type="button" data-sim="next_day">다음 날(+2장)</button>
        <button type="button" data-sim="jump5">ST +5</button>
        <button type="button" data-sim="reset" class="is-danger">초기화</button>
      </div>
    </div>
  `;

  container.querySelectorAll('[data-sim]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const act = btn.dataset.sim;
      const s = mergeStore.state;
      if (act === 'close') { callbacks.onClose?.(); return; }
      if (act === 'cash500') mergeStore.addCash(500, 'sim');
      else if (act === 'cash5000') mergeStore.addCash(5000, 'sim');
      else if (act === 't10') mergeStore.addTickets(10, 'sim');
      else if (act === 't50') mergeStore.addTickets(50, 'sim');
      else if (act === 'boost5') {
        Object.keys(CONSUMABLES).forEach((k) => { s.consumables[k] = (s.consumables[k] || 0) + 5; });
        mergeStore.save('sim_boost');
      } else if (act === 'turn_basic') {
        mergeStore.recordDungeonClear('mountain', { cashGain: 90 });
        mergeStore.recordDungeonClear('desert', { cashGain: 75 });
        mergeStore.recordDungeonClear('english', { cashGain: 30, wordsCount: 3 });
      } else if (act === 'turn_max') {
        mergeStore.recordDungeonClear('mountain', { cashGain: 270 });
        mergeStore.recordDungeonClear('desert', { cashGain: 150 });
        mergeStore.recordDungeonClear('english', { cashGain: 0, wordsCount: 3 });
      } else if (act === 'next_day') {
        mergeStore.resetDailyCounters(true);
      } else if (act === 'jump5') {
        s.stage.current = Math.min(100, (s.stage.current || 1) + 5);
        mergeStore.save('sim_jump');
      } else if (act === 'reset') {
        mergeStore.resetAll();
      }
      callbacks.onAfterAction?.(act);
    });
  });
}
```

### 15) `math-world/merge-rpg/js/merge-main.js`

```javascript
/**
 * merge-rpg/js/merge-main.js (v3.0)
 * 올림포스 15칸 원스크린 순수 변신 머지 RPG 메인 컨트롤러
 * - window.WorldApp.mergeRpg 공개 인터페이스 100% 호환
 */
import { BOARD_SIZE, getTierInfo } from './data/merge-config.js?v=20261211a';
import { getHeroMeta } from './data/merge-heroes.js?v=20261211a';
import { mergeStore } from './core/merge-store.js?v=20261211a';
import { moveOrMergeSlot, summonUnit } from './core/merge-roster.js?v=20261211a';
import { buyConsumable, buyTickets, selectBattleConsumable } from './core/merge-shop.js?v=20261211a';
import { MergeBattleSim } from './core/merge-battle-sim.js?v=20261211a';
import { Merge3DStage } from './scene3d/merge-3d-stage.js?v=20261211a';
import { renderHud } from './ui/merge-ui-hud.js?v=20261211a';
import { renderBattleOverlay } from './ui/merge-ui-battle.js?v=20261211a';
import { renderShopView } from './ui/merge-ui-shop.js?v=20261211a';
import { renderCodexView } from './ui/merge-ui-summon.js?v=20261211a';
import { renderTutorialBanner } from './ui/merge-ui-tutorial.js?v=20261211a';
import { renderSimDrawer } from './ui/merge-ui-sim.js?v=20261211a';

class MergeRpgApp {
  constructor() {
    this._root = null;
    this._mounted = false;
    this._tab = 'battle'; // 'battle' | 'codex' | 'shop'
    this._simOpen = false;
    this._speed = 1;
    this._stage3d = null;
    this._battleSim = null;
    this._unsub = null;
    this._onExitCallback = null;
    this._toastTimer = 0;
  }

  isMounted() {
    return this._mounted;
  }

  mount(container, opts = {}) {
    if (!container) return;
    if (this._mounted) this.unmount();

    this._onExitCallback = opts.onExit || null;
    const { justClaimedLoginTickets } = mergeStore.loadProfile(opts.profileId || 'standalone');

    container.innerHTML = `
      <div class="mrg-root">
        <header class="mrg-hud" data-el="hud"></header>
        <div class="mrg-tuto-banner" data-el="tuto" style="display:none"></div>
        <main class="mrg-main">
          <section class="mrg-view mrg-view-battle" data-view="battle">
            <div class="mrg-canvas-host" data-el="canvas"></div>
            <div class="mrg-battle-overlay" data-el="battle-overlay"></div>
          </section>
          <section class="mrg-view mrg-view-codex" data-view="codex" style="display:none"></section>
          <section class="mrg-view mrg-view-shop" data-view="shop" style="display:none"></section>
        </main>
        <nav class="mrg-nav" data-el="nav">
          <button type="button" class="mrg-nav-btn is-active" data-tab="battle">⚔️ 전투</button>
          <button type="button" class="mrg-nav-btn" data-tab="codex">📖 도감</button>
          <button type="button" class="mrg-nav-btn" data-tab="shop">🛒 상점</button>
        </nav>
        <div class="mrg-sim-drawer" data-el="sim" style="display:none"></div>
        <div class="mrg-modal-host" data-el="modal" style="display:none"></div>
        <div class="mrg-toast" data-el="toast"></div>
      </div>
    `;

    this._root = container.querySelector('.mrg-root');
    this._mounted = true;

    this._battleSim = new MergeBattleSim({
      onHit: (_src, target, _dmg, isCrit) => this._stage3d?.playHitFx(target, isCrit),
      onWaveChange: () => this._stage3d?.syncBattleFrame(this._battleSim),
      onFinish: (res) => this._onBattleFinish(res),
      onStop: () => this._onBattleStop()
    });

    const canvasHost = this._root.querySelector('[data-el="canvas"]');
    this._stage3d = new Merge3DStage(canvasHost, {
      onDropSlot: (fromIdx, toIdx) => this._handleDrop(fromIdx, toIdx),
      onTick: (dt) => {
        if (this._battleSim?.running) {
          this._battleSim.step(dt);
          this._stage3d?.syncBattleFrame(this._battleSim);
        }
      }
    });

    this._root.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => this._switchTab(btn.dataset.tab));
    });

    this._unsub = mergeStore.subscribe(() => this._renderAll());
    this._syncIdleScene();
    this._renderAll();

    const loginReward = justClaimedLoginTickets || mergeStore.consumePendingLoginReward();
    if (loginReward > 0) {
      this._showToast(`🎁 오늘의 접속 보상! 소환권 +${loginReward}장`);
    }
  }

  unmount() {
    if (!this._mounted) return;
    if (this._battleSim?.running) this._battleSim.stop();
    if (this._stage3d) {
      this._stage3d.destroy();
      this._stage3d = null;
    }
    if (this._unsub) {
      this._unsub();
      this._unsub = null;
    }
    this._mounted = false;
    this._root = null;
  }

  recordDungeonClear(dungeonId, opts = {}) {
    return mergeStore.recordDungeonClear(dungeonId, opts);
  }

  getSummary() {
    return mergeStore.getSummary();
  }

  _switchTab(tab) {
    if (this._battleSim?.running && tab !== 'battle') {
      this._showToast('전투 중에는 탭을 이동할 수 없어요!');
      return;
    }
    this._tab = tab;
    this._root.querySelectorAll('[data-view]').forEach((el) => {
      el.style.display = el.dataset.view === tab ? 'flex' : 'none';
    });
    this._root.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.tab === tab);
    });
    if (tab === 'battle') {
      this._stage3d?.resize();
      this._syncIdleScene();
    }
    this._renderAll();
  }

  _syncIdleScene() {
    if (!this._stage3d || this._battleSim?.running) return;
    const s = mergeStore.state;
    this._stage3d.setArenaTheme(s.arena || 1);
    this._stage3d.setBattleMode(false);
    this._stage3d.syncBoard(s);
    const preview = this._battleSim.buildPreviewEnemies(s.stage.current || 1, s.arena || 1);
    this._stage3d.syncPreviewEnemies(preview);
  }

  _handleSummon(branch) {
    if (this._battleSim?.running) return;
    const res = summonUnit(branch, { allowCashFallback: true });
    if (!res.ok) {
      this._showToast(res.message || '소환할 수 없어요.');
      return;
    }
    this._syncIdleScene();
    if (res.action === 'auto_merged') {
      this._stage3d?.playMergeFx(res.slotKey);
      this._showToast(`✨ 만석 자동 합체! ${getHeroMeta(res.unit.heroId).name} 탄생!`);
      if (res.isNew) this._showNewHeroModal(res.unit);
    } else if (res.action === 'overflow') {
      this._showToast('임시 대기석에 배치되었어요. 보드를 합체해 빈칸을 만들어 주세요!');
    } else if (res.paidCash) {
      this._showToast(`💰 50C로 ${getHeroMeta(res.unit.heroId).name} 소환!`);
    }
  }

  _handleDrop(fromIdx, toIdx) {
    if (this._battleSim?.running) return;
    const res = moveOrMergeSlot(fromIdx, toIdx);
    this._syncIdleScene();
    if (res.ok && res.action === 'merged') {
      this._stage3d?.playMergeFx(toIdx);
      const meta = getHeroMeta(res.unit.heroId);
      this._showToast(res.isTranscend
        ? `🔥 초월 성공! ${meta.name} ${res.unit.tier}+${res.unit.transcend}`
        : `✨ 합체 변신! ${res.unit.tier}단계 ${meta.name}`);
      if (res.isNew) this._showNewHeroModal(res.unit);
    }
  }

  _handlePlaceOverflow() {
    const s = mergeStore.state;
    if (!s.overflowSlot) return;
    const emptyIdx = s.board.findIndex((u) => !u);
    if (emptyIdx < 0) {
      this._showToast('기지에 빈칸이 없어요! 먼저 같은 영웅을 합체해 주세요.');
      return;
    }
    moveOrMergeSlot('overflow', emptyIdx);
    this._syncIdleScene();
  }

  _startBattle() {
    if (this._battleSim?.running) return;
    this._battleSim.setSpeed(this._speed);
    const res = this._battleSim.start({ state: mergeStore.state });
    if (!res.ok) {
      this._showToast('기지에 배치된 영웅이 없어요!');
      return;
    }
    this._stage3d?.setBattleMode(true);
    this._stage3d?.syncBattleFrame(this._battleSim);
    this._renderAll();
  }

  _onBattleFinish(res) {
    if (res.victory) {
      const msg = res.bossCashReward > 0
        ? `🏆 ST.${res.stage} 보스 격파! 💰 +${res.bossCashReward}C`
        : `🏆 ST.${res.stage} 승리! 다음 스테이지로 이동합니다.`;
      this._showToast(msg);
    } else {
      this._showToast(`💪 ST.${res.stage} 패배! 영웅을 합체해 다시 도전해 보세요.`);
    }
    this._syncIdleScene();
    this._renderAll();
  }

  _onBattleStop() {
    this._showToast('전투를 중단하고 기지로 복귀했어요.');
    this._syncIdleScene();
    this._renderAll();
  }

  _showNewHeroModal(unit) {
    const host = this._root?.querySelector('[data-el="modal"]');
    if (!host) return;
    const meta = getHeroMeta(unit.heroId);
    const t = getTierInfo(unit.tier);
    host.style.display = 'flex';
    host.innerHTML = `
      <div class="mrg-modal-card">
        <div class="mrg-new-badge">✨ NEW 영웅 탄생!</div>
        <div class="mrg-new-tier" style="background:${t.color}">${unit.tier}단계</div>
        <h2 class="mrg-new-name">${meta.name}</h2>
        <p class="mrg-new-sub">${meta.title} · ${meta.skillTitle}</p>
        <button type="button" class="mrg-fight-btn" data-act="close-modal">확인</button>
      </div>
    `;
    host.querySelector('[data-act="close-modal"]')?.addEventListener('click', () => {
      host.style.display = 'none';
      host.innerHTML = '';
    });
  }

  _showToast(msg) {
    const el = this._root?.querySelector('[data-el="toast"]');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => el.classList.remove('is-show'), 2200);
  }

  _renderAll() {
    if (!this._mounted || !this._root) return;
    const inBattle = !!this._battleSim?.running;

    renderHud(this._root.querySelector('[data-el="hud"]'), {
      onExit: () => this._onExitCallback?.(),
      onToggleSim: () => {
        this._simOpen = !this._simOpen;
        this._renderAll();
      }
    });

    renderTutorialBanner(this._root.querySelector('[data-el="tuto"]'), () => this._renderAll());

    renderBattleOverlay(this._root.querySelector('[data-el="battle-overlay"]'), {
      inBattle,
      speed: this._speed,
      onToggleSpeed: () => {
        this._speed = this._speed === 1 ? 2 : 1;
        this._battleSim?.setSpeed(this._speed);
        this._renderAll();
      },
      onStopBattle: () => this._battleSim?.stop(),
      onStartBattle: () => this._startBattle(),
      onSummon: (branch) => this._handleSummon(branch),
      onSelectBooster: (id) => selectBattleConsumable(id),
      onPlaceOverflow: () => this._handlePlaceOverflow()
    });

    if (this._tab === 'codex') {
      renderCodexView(this._root.querySelector('[data-view="codex"]'));
    }
    if (this._tab === 'shop') {
      renderShopView(this._root.querySelector('[data-view="shop"]'), {
        onBuyTickets: (n) => {
          const r = buyTickets(n);
          this._showToast(r.ok ? `🎫 소환권 +${r.count}장 구매 완료!` : r.message);
        },
        onBuyBooster: (id) => {
          const r = buyConsumable(id);
          this._showToast(r.ok ? `⚡ ${r.item.name} 구매 완료!` : r.message);
        }
      });
    }

    renderSimDrawer(this._root.querySelector('[data-el="sim"]'), this._simOpen, {
      onClose: () => { this._simOpen = false; this._renderAll(); },
      onAfterAction: () => { this._syncIdleScene(); this._renderAll(); }
    });
  }
}

const app = new MergeRpgApp();
window.WorldApp = window.WorldApp || {};
window.WorldApp.mergeRpg = {
  mount: (container, opts) => app.mount(container, opts),
  unmount: () => app.unmount(),
  isMounted: () => app.isMounted(),
  recordDungeonClear: (dungeonId, opts) => app.recordDungeonClear(dungeonId, opts),
  getSummary: () => app.getSummary()
};

if (document.getElementById('merge-rpg-standalone')) {
  app.mount(document.getElementById('merge-rpg-standalone'), { profileId: 'standalone' });
}
```

### 16) `math-world/merge-rpg/css/merge-rpg.css`

```css
/* merge-rpg/css/merge-rpg.css (v3.0) — .mrg-root 스코핑, light only, 100dvh */
.mrg-root {
  color-scheme: light only;
  position: relative;
  width: 100%;
  height: 100dvh;
  max-width: 520px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #f8fafc;
  color: #0f172a;
  font-family: 'Pretendard', system-ui, -apple-system, sans-serif;
  user-select: none;
  -webkit-user-select: none;
}

.mrg-root * { box-sizing: border-box; }

.mrg-hud {
  height: 54px;
  padding: 0 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #ffffff;
  border-bottom: 1px solid #e2e8f0;
  flex-shrink: 0;
  z-index: 10;
}
.mrg-hud-left, .mrg-hud-right { display: flex; align-items: center; gap: 8px; }
.mrg-icon-btn {
  width: 36px; height: 36px; border-radius: 10px;
  border: 1px solid #cbd5e1; background: #f8fafc; font-size: 18px; cursor: pointer;
}
.mrg-title { font-size: 15px; font-weight: 800; line-height: 1.15; }
.mrg-sub { font-size: 11px; color: #64748b; font-weight: 600; }
.mrg-chip {
  display: inline-flex; align-items: center; gap: 4px;
  padding: 5px 10px; border-radius: 999px; font-size: 13px; font-weight: 800;
  background: #f1f5f9; border: 1px solid #e2e8f0;
}
.mrg-chip-cash { background: #fef9c3; border-color: #fde047; color: #854d0e; }
.mrg-chip-ticket { background: #e0f2fe; border-color: #7dd3fc; color: #075985; }

.mrg-tuto-banner {
  padding: 8px 12px; background: #fef3c7; border-bottom: 1px solid #fcd34d;
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  font-size: 12px; font-weight: 700; color: #78350f; flex-shrink: 0;
}
.mrg-tuto-close {
  padding: 4px 10px; border-radius: 8px; border: none;
  background: #f59e0b; color: #fff; font-weight: 800; font-size: 11px; cursor: pointer;
}

.mrg-main { position: relative; flex: 1; min-height: 0; display: flex; }
.mrg-view { position: relative; width: 100%; height: 100%; display: flex; flex-direction: column; }

.mrg-canvas-host { position: absolute; inset: 0; z-index: 1; }
.mrg-battle-overlay {
  position: relative; z-index: 2; width: 100%; height: 100%;
  display: flex; flex-direction: column; padding: 10px 12px 12px;
  pointer-events: none;
}
.mrg-battle-overlay button, .mrg-overflow-bar { pointer-events: auto; }

.mrg-stage-bar {
  display: flex; align-items: center; justify-content: space-between; gap: 6px;
}
.mrg-stage-pill, .mrg-power-pill {
  padding: 6px 10px; border-radius: 999px; background: rgba(255, 255, 255, 0.92);
  border: 1px solid #cbd5e1; font-size: 12px; font-weight: 800;
  display: inline-flex; align-items: center; gap: 6px;
}
.mrg-stage-pill.is-boss { background: #fef2f2; border-color: #fca5a5; color: #b91c1c; }
.mrg-boss-tag {
  padding: 2px 6px; border-radius: 999px; background: #ef4444; color: #fff; font-size: 10px;
}
.mrg-stage-tools { display: flex; gap: 6px; }
.mrg-tool-btn {
  padding: 6px 10px; border-radius: 10px; border: 1px solid #cbd5e1;
  background: rgba(255, 255, 255, 0.92); font-weight: 800; font-size: 12px; cursor: pointer;
}
.mrg-tool-btn.is-danger { background: #fee2e2; border-color: #fca5a5; color: #b91c1c; }

.mrg-booster-row { display: flex; gap: 6px; margin-top: 8px; }
.mrg-booster-chip {
  padding: 5px 9px; border-radius: 999px; border: 1px solid #cbd5e1;
  background: rgba(255, 255, 255, 0.9); font-size: 11px; font-weight: 700;
  display: inline-flex; align-items: center; gap: 4px; cursor: pointer;
}
.mrg-booster-chip.is-active { background: #fef08a; border-color: #eab308; color: #713f12; }
.mrg-booster-chip.is-empty { opacity: 0.45; }

.mrg-stage-spacer { flex: 1; }

.mrg-overflow-bar {
  margin-bottom: 8px; padding: 8px 10px; border-radius: 12px;
  background: rgba(254, 243, 199, 0.96); border: 1px solid #f59e0b;
  display: flex; align-items: center; justify-content: space-between; font-size: 12px;
}
.mrg-mini-btn {
  padding: 5px 10px; border-radius: 8px; border: 1px solid #cbd5e1;
  background: #fff; font-size: 11px; font-weight: 800; cursor: pointer;
}

.mrg-action-dock { display: flex; flex-direction: column; gap: 8px; }
.mrg-summon-row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.mrg-summon-btn {
  padding: 10px 8px; border-radius: 14px; border: 2px solid transparent;
  color: #fff; font-weight: 800; font-size: 13px; cursor: pointer;
  display: flex; align-items: center; justify-content: space-between;
  box-shadow: 0 3px 0 rgba(15, 23, 42, 0.18);
}
.mrg-summon-btn.is-melee { background: #ea580c; border-color: #fdba74; }
.mrg-summon-btn.is-ranged { background: #0284c7; border-color: #7dd3fc; }
.mrg-summon-btn small {
  padding: 2px 7px; border-radius: 999px; background: rgba(15, 23, 42, 0.22); font-size: 11px;
}
.mrg-fight-btn {
  width: 100%; padding: 13px; border-radius: 16px; border: 2px solid #86efac;
  background: linear-gradient(180deg, #22c55e, #16a34a);
  color: #fff; font-size: 16px; font-weight: 900; cursor: pointer;
  box-shadow: 0 4px 0 #15803d;
}
.mrg-fight-btn:disabled, .mrg-summon-btn:disabled { opacity: 0.55; cursor: not-allowed; }

.mrg-nav {
  height: 58px; display: grid; grid-template-columns: repeat(3, 1fr);
  background: #ffffff; border-top: 1px solid #e2e8f0; flex-shrink: 0; z-index: 10;
}
.mrg-nav-btn {
  border: none; background: transparent; font-size: 13px; font-weight: 800;
  color: #64748b; cursor: pointer;
}
.mrg-nav-btn.is-active { color: #0284c7; background: #f0f9ff; border-top: 3px solid #0284c7; }

.mrg-panel-scroll { flex: 1; overflow-y: auto; padding: 14px 12px 24px; }
.mrg-section { margin-bottom: 18px; }
.mrg-sec-title { margin: 0 0 10px; font-size: 14px; font-weight: 900; color: #1e293b; }

.mrg-shop-grid { display: grid; grid-template-columns: 1fr; gap: 10px; }
.mrg-shop-card {
  padding: 12px; border-radius: 14px; background: #fff; border: 1px solid #e2e8f0;
  display: flex; flex-direction: column; gap: 8px;
}
.mrg-shop-card-head { display: flex; justify-content: space-between; align-items: center; }
.mrg-owned-badge { font-size: 11px; font-weight: 800; color: #475569; background: #f1f5f9; padding: 3px 8px; border-radius: 999px; }
.mrg-shop-desc { font-size: 12px; color: #475569; }
.mrg-ticket-btns { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.mrg-buy-btn {
  padding: 10px; border-radius: 12px; border: none; background: #0284c7;
  color: #fff; font-weight: 800; font-size: 13px; cursor: pointer;
}
.mrg-buy-btn.is-gold { background: #d97706; }
.mrg-buy-btn:disabled { background: #cbd5e1; color: #64748b; cursor: not-allowed; }

.mrg-codex-header {
  display: flex; justify-content: space-between; align-items: center;
  margin-bottom: 14px; padding: 10px 12px; border-radius: 12px; background: #fff; border: 1px solid #e2e8f0;
  font-size: 13px; font-weight: 800;
}
.mrg-codex-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.mrg-codex-card {
  padding: 10px 6px; border-radius: 12px; background: #fff; border: 2px solid #e2e8f0;
  text-align: center; display: flex; flex-direction: column; align-items: center; gap: 4px;
}
.mrg-codex-card.is-locked { background: #f1f5f9; opacity: 0.7; }
.mrg-codex-tier {
  padding: 2px 7px; border-radius: 999px; color: #fff; font-size: 10px; font-weight: 800;
}
.mrg-codex-name { font-size: 12px; font-weight: 800; }
.mrg-codex-sub { font-size: 10px; color: #64748b; }
.mrg-codex-skill { font-size: 10px; font-weight: 800; }

.mrg-sim-drawer {
  position: absolute; top: 58px; left: 10px; right: 10px; z-index: 30;
}
.mrg-sim-box {
  padding: 12px; border-radius: 14px; background: #fff; border: 2px solid #0f172a;
  box-shadow: 0 10px 25px rgba(15, 23, 42, 0.25);
}
.mrg-sim-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; font-size: 13px; }
.mrg-sim-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
.mrg-sim-grid button {
  padding: 8px 4px; border-radius: 8px; border: 1px solid #cbd5e1;
  background: #f8fafc; font-size: 11px; font-weight: 800; cursor: pointer;
}
.mrg-sim-grid button.is-danger { background: #fee2e2; color: #b91c1c; border-color: #fca5a5; }

.mrg-modal-host {
  position: absolute; inset: 0; z-index: 40;
  background: rgba(15, 23, 42, 0.55);
  display: flex; align-items: center; justify-content: center; padding: 20px;
}
.mrg-modal-card {
  width: 100%; max-width: 300px; padding: 20px; border-radius: 20px;
  background: #fff; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 8px;
}
.mrg-new-badge { font-size: 13px; font-weight: 900; color: #d97706; }
.mrg-new-tier { padding: 3px 10px; border-radius: 999px; color: #fff; font-size: 12px; font-weight: 800; }
.mrg-new-name { margin: 4px 0 0; font-size: 22px; font-weight: 900; }
.mrg-new-sub { margin: 0 0 8px; font-size: 13px; color: #475569; }

.mrg-toast {
  position: absolute; left: 50%; bottom: 72px; transform: translateX(-50%) translateY(10px);
  padding: 9px 14px; border-radius: 999px; background: rgba(15, 23, 42, 0.92);
  color: #fff; font-size: 12px; font-weight: 800; white-space: nowrap;
  opacity: 0; pointer-events: none; transition: opacity 0.2s, transform 0.2s; z-index: 50;
}
.mrg-toast.is-show { opacity: 1; transform: translateX(-50%) translateY(0); }
```

### 17) `math-world/merge-rpg/index.html`

```html
<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
  <title>올림포스 영웅 합체 (v3.0)</title>
  <link rel="stylesheet" href="./css/merge-themes.css?v=20261211a" />
  <link rel="stylesheet" href="./css/merge-rpg.css?v=20261211a" />
  <style>
    html, body { margin: 0; padding: 0; height: 100%; background: #e2e8f0; overflow: hidden; }
  </style>
</head>
<body>
  <div id="merge-rpg-standalone"></div>

  <script src="https://unpkg.com/three@0.160.0/build/three.min.js"></script>
  <script src="../js/myth-data.js?v=20261211a"></script>
  <script src="../js/myth-3d.js?v=20261211a"></script>
  <script type="module" src="./js/merge-main.js?v=20261211a"></script>
</body>
</html>
```

### 18) `math-world/merge-rpg/balance-sim.html`

```html
<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>올림포스 영웅 합체 v3.0 — 30일 밸런스 시뮬레이터</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 16px; background: #f8fafc; color: #0f172a; }
    .bar { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; align-items: center; }
    select, button { padding: 8px 12px; border-radius: 8px; border: 1px solid #cbd5e1; font-weight: 700; cursor: pointer; }
    button.primary { background: #0284c7; color: #fff; border-color: #0284c7; }
    table { width: 100%; border-collapse: collapse; background: #fff; font-size: 13px; }
    th, td { border: 1px solid #e2e8f0; padding: 6px 8px; text-align: right; }
    th { background: #f1f5f9; text-align: center; }
    td.left { text-align: left; }
    pre { background: #0f172a; color: #e2e8f0; padding: 12px; border-radius: 10px; overflow-x: auto; font-size: 12px; }
  </style>
</head>
<body>
  <h2>⚔️ 올림포스 영웅 합체 v3.0 — 30일 자동 밸런스 시뮬레이터</h2>
  <div class="bar">
    <label>학습 패턴:
      <select id="mode">
        <option value="free">무료만 (하루 6장)</option>
        <option value="basic" selected>기본 1턴 (무료 6장 + 195C → 50C 소환)</option>
        <option value="max">최대 1턴 (무료 6장 + 420C → 50C 소환)</option>
      </select>
    </label>
    <button id="runBtn" class="primary">30일 시뮬레이션 실행</button>
    <button id="copyBtn">리포트 복사</button>
  </div>
  <div id="tableWrap"></div>
  <h3>복사용 요약 리포트</h3>
  <pre id="reportBox">실행 버튼을 눌러 주세요.</pre>

  <script type="module">
    import { BOARD_SIZE, MAX_TIER, RULES } from './js/data/merge-config.js?v=20261211a';
    import { createDefaultState, makeInitialUnit } from './js/core/merge-store.js?v=20261211a';
    import { canMergeUnits, getBoardTotalPower } from './js/core/merge-roster.js?v=20261211a';
    import { runHeadlessBattle } from './js/core/merge-battle-sim.js?v=20261211a';

    function autoMergeAll(state) {
      let merged = true;
      while (merged) {
        merged = false;
        for (let i = 0; i < BOARD_SIZE; i++) {
          const uA = state.board[i];
          if (!uA) continue;
          for (let j = i + 1; j < BOARD_SIZE; j++) {
            const uB = state.board[j];
            if (!uB) continue;
            if (canMergeUnits(uA, uB)) {
              const nextTier = uA.tier < MAX_TIER ? uA.tier + 1 : MAX_TIER;
              const nextTr = uA.tier < MAX_TIER ? 0 : (uA.transcend || 0) + 1;
              state.board[i] = makeInitialUnit(uA.branch, nextTier, nextTr);
              state.board[j] = null;
              merged = true;
              break;
            }
          }
          if (merged) break;
        }
      }
    }

    function simSummon(state, branch) {
      const emptyIdx = state.board.findIndex((u) => !u);
      if (emptyIdx >= 0) {
        state.board[emptyIdx] = makeInitialUnit(branch, 1, 0);
        return true;
      }
      const t1Idx = state.board.findIndex((u) => u && u.branch === branch && u.tier === 1 && !(u.transcend || 0));
      if (t1Idx >= 0) {
        state.board[t1Idx] = makeInitialUnit(branch, 2, 0);
        return true;
      }
      return false;
    }

    function run30Days(mode) {
      const state = createDefaultState();
      const rows = [];
      let nextBranch = 'melee';
      let cashPool = 0;

      for (let day = 1; day <= 30; day++) {
        // 일일 무료 6장 (접속2 + 산2 + 사막1 + 영어1; 1일차 초기 2장 포함 보정)
        let tickets = day === 1 ? 6 : 6;
        if (mode === 'basic') cashPool += 195;
        if (mode === 'max') cashPool += 420;

        while (cashPool >= RULES.TICKET_CASH_PRICE) {
          cashPool -= RULES.TICKET_CASH_PRICE;
          tickets += 1;
        }

        for (let t = 0; t < tickets; t++) {
          simSummon(state, nextBranch);
          nextBranch = nextBranch === 'melee' ? 'ranged' : 'melee';
          autoMergeAll(state);
        }

        let clearsToday = 0;
        let guard = 0;
        while (guard < 25) {
          guard += 1;
          const res = runHeadlessBattle(state, state.stage.current, state.arena);
          if (!res.victory) break;
          clearsToday += 1;
          if (state.stage.current % 5 === 0) {
            cashPool += RULES.BOSS_CLEAR_CASH;
          }
          if (state.stage.current < RULES.MAX_STAGE_PER_ARENA) {
            state.stage.current += 1;
          } else if (state.arena === 1) {
            state.arena = 2;
            state.stage.current = 1;
          } else {
            break;
          }
        }

        let maxTier = 1;
        let maxTr = 0;
        for (const u of state.board) {
          if (!u) continue;
          if (u.tier > maxTier || (u.tier === maxTier && (u.transcend || 0) > maxTr)) {
            maxTier = u.tier;
            maxTr = u.transcend || 0;
          }
        }

        rows.push({
          day,
          arena: state.arena,
          stage: state.stage.current,
          clearsToday,
          power: getBoardTotalPower(state),
          topUnit: maxTr > 0 ? `${maxTier}+${maxTr}` : `${maxTier}단계`
        });
      }
      return rows;
    }

    function render(mode) {
      const rows = run30Days(mode);
      const trs = rows.map((r) => `
        <tr>
          <td>${r.day}일차</td>
          <td>A${r.arena} ST.${r.stage}</td>
          <td>+${r.clearsToday}</td>
          <td>${r.power.toLocaleString()}</td>
          <td>${r.topUnit}</td>
        </tr>
      `).join('');

      document.getElementById('tableWrap').innerHTML = `
        <table>
          <thead><tr><th>일차</th><th>도달 스테이지</th><th>당일 돌파</th><th>보드 총 전투력</th><th>최고 단계</th></tr></thead>
          <tbody>${trs}</tbody>
        </table>
      `;

      const lines = [`[v3.0 Balance Sim - ${mode}]`];
      rows.filter((r) => [1, 3, 7, 14, 21, 30].includes(r.day)).forEach((r) => {
        lines.push(`Day ${r.day}: A${r.arena} ST.${r.stage} (+${r.clearsToday}) | Power ${r.power.toLocaleString()} | Top ${r.topUnit}`);
      });
      document.getElementById('reportBox').textContent = lines.join('\n');
    }

    document.getElementById('runBtn').onclick = () => render(document.getElementById('mode').value);
    document.getElementById('copyBtn').onclick = () => {
      navigator.clipboard?.writeText(document.getElementById('reportBox').textContent);
      alert('리포트가 복사되었습니다.');
    };
    render('basic');
  </script>
</body>
</html>
```