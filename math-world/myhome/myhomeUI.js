/**
 * myhome/myhomeUI.js
 * 올림포스 3D 수학 월드 - 마이홈 세로모드 오버레이 UI
 * - 상단 바 (월드 복귀, 캐쉬, 꾸미기/구경 전환, 시점 전환, 상점)
 * - 3D 캔버스 영역 + 가구 위 2D 플로팅 액션 바 + 이불 스킨 선택 바
 * - 하단 인벤토리 서랍 (가로 스와이프 + 위로 24px 드래그 시 3D 배치 전환)
 * - 마이홈 가구 상점 모달 (카테고리 탭 + 방 확장 카드)
 */

import {
  SHOP_TABS,
  DRAWER_TABS,
  getItemById,
  getItemsByShopTab,
  getItemsByDrawerTab,
  getRoomLevelConfig,
} from './myhomeCatalog.js';
import { myhomeStore } from './myhomeStore.js';

const STYLE_ID = 'myhome-ui-styles-v1';
const UPWARD_DRAG_PX = 24;
const SCROLL_LOCK_PX = 14;

const MYHOME_CSS = `
.mh-root {
  position: fixed;
  inset: 0;
  z-index: 900;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100dvh;
  overflow: hidden;
  background: #dceeff;
  font-family: 'Pretendard', 'Noto Sans KR', system-ui, -apple-system, sans-serif;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
}
.mh-root * { box-sizing: border-box; }

/* 상단 바 (safe-area 대응) */
.mh-topbar {
  min-height: 54px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 5px;
  padding: calc(env(safe-area-inset-top, 0px) + 6px) 8px 6px;
  background: rgba(255, 255, 255, 0.94);
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  z-index: 20;
}
.mh-top-left, .mh-top-right {
  display: flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
}
.mh-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 3px;
  min-height: 38px;
  padding: 0 9px;
  border: none;
  border-radius: 12px;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  background: #f1f3f5;
  color: #212529;
  white-space: nowrap;
  flex-shrink: 0;
  transition: transform 0.1s ease, background 0.15s ease;
}
.mh-btn:active { transform: scale(0.94); }
.mh-btn-primary { background: #339af0; color: #ffffff; }
.mh-btn-accent { background: #ff922b; color: #ffffff; }
.mh-btn-mode-view { background: #51cf66; color: #ffffff; }
.mh-btn-friends { background: #ede9fe; color: #5b21b6; }
.mh-cash-badge {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  height: 34px;
  padding: 0 8px;
  border-radius: 999px;
  background: #fff3bf;
  color: #8f5b00;
  font-size: 13px;
  font-weight: 800;
  border: 1.5px solid #ffd43b;
  white-space: nowrap;
}
@media (max-width: 390px) {
  .mh-btn { padding: 0 7px; font-size: 11.5px; min-height: 36px; }
  .mh-cash-badge { padding: 0 7px; font-size: 12px; height: 32px; }
}

/* 중앙 3D 캔버스 스테이지 */
.mh-stage {
  position: relative;
  flex: 1;
  min-height: 0;
  width: 100%;
  overflow: hidden;
}
.mh-canvas-host {
  width: 100%;
  height: 100%;
}

/* 플로팅 액션 바 (최소 48x48 터치 버튼) */
.mh-floating-bar {
  position: absolute;
  left: 0;
  top: 0;
  z-index: 30;
  display: none;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  pointer-events: none;
  transform: translate(-50%, -100%);
}
.mh-floating-bar.is-open { display: flex; }
.mh-floating-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px;
  border-radius: 16px;
  background: rgba(33, 37, 41, 0.88);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.28);
  pointer-events: auto;
}
.mh-act-btn {
  min-width: 52px;
  min-height: 48px;
  padding: 4px 10px;
  border: none;
  border-radius: 12px;
  background: #ffffff;
  color: #212529;
  font-size: 12px;
  font-weight: 700;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  cursor: pointer;
}
.mh-act-btn:active { transform: scale(0.93); }
.mh-act-btn .ico { font-size: 17px; line-height: 1; }
.mh-act-btn.is-danger { background: #ffe3e3; color: #c92a2a; }
.mh-act-btn.is-done { background: #40c057; color: #ffffff; }

/* 이불 스킨 선택 팝업 */
.mh-bedding-picker {
  display: none;
  align-items: center;
  gap: 6px;
  padding: 6px 8px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.22);
  pointer-events: auto;
}
.mh-bedding-picker.is-open { display: flex; }
.mh-skin-chip {
  min-height: 40px;
  padding: 4px 10px;
  border-radius: 10px;
  border: 2px solid #dee2e6;
  background: #f8f9fa;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}
.mh-skin-chip.is-active {
  border-color: #339af0;
  background: #e7f5ff;
  color: #1864ab;
}

/* 토스트 알림 */
.mh-toast {
  position: absolute;
  left: 50%;
  top: 14px;
  transform: translateX(-50%) translateY(-10px);
  z-index: 40;
  padding: 9px 16px;
  border-radius: 999px;
  background: rgba(33, 37, 41, 0.9);
  color: #ffffff;
  font-size: 13px;
  font-weight: 700;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.18s ease, transform 0.18s ease;
  white-space: nowrap;
}
.mh-toast.is-show {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}

/* 하단 인벤토리 서랍 (148px + safe-area) */
.mh-drawer {
  min-height: 148px;
  padding-bottom: env(safe-area-inset-bottom, 0px);
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  background: rgba(255, 255, 255, 0.97);
  border-top: 1px solid rgba(0, 0, 0, 0.1);
  box-shadow: 0 -4px 14px rgba(0, 0, 0, 0.08);
  z-index: 25;
}
.mh-drawer.is-hidden { display: none; }
.mh-drawer-tabs {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px 4px;
  overflow-x: auto;
  scrollbar-width: none;
}
.mh-drawer-tabs::-webkit-scrollbar { display: none; }
.mh-tab-btn {
  flex-shrink: 0;
  height: 30px;
  padding: 0 12px;
  border-radius: 999px;
  border: none;
  background: #f1f3f5;
  color: #495057;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}
.mh-tab-btn.is-active {
  background: #228be6;
  color: #ffffff;
}
.mh-drawer-list {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 10px 8px;
  overflow-x: auto;
  overflow-y: hidden;
  touch-action: pan-x;
  -webkit-overflow-scrolling: touch;
}
.mh-drawer-empty {
  width: 100%;
  text-align: center;
  color: #868e96;
  font-size: 13px;
  font-weight: 600;
}
.mh-inv-card {
  position: relative;
  flex-shrink: 0;
  width: 82px;
  height: 92px;
  padding: 6px 4px;
  border-radius: 14px;
  border: 2px solid #dee2e6;
  background: #f8f9fa;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  touch-action: pan-x;
  cursor: grab;
}
.mh-inv-card.is-empty {
  opacity: 0.45;
  cursor: default;
}
.mh-inv-card.is-active-theme {
  border-color: #40c057;
  background: #ebfbee;
}
.mh-inv-card .ico { font-size: 28px; line-height: 1; }
.mh-inv-card .name {
  font-size: 11px;
  font-weight: 700;
  color: #343a40;
  text-align: center;
  line-height: 1.15;
  word-break: keep-all;
}
.mh-inv-badge {
  position: absolute;
  top: 4px;
  right: 4px;
  min-width: 20px;
  height: 18px;
  padding: 0 5px;
  border-radius: 999px;
  background: #228be6;
  color: #ffffff;
  font-size: 10px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
}
.mh-inv-badge.is-zero { background: #adb5bd; }
.mh-inv-badge.is-applied { background: #40c057; }

/* 가구 상점 모달 */
.mh-modal-backdrop {
  position: absolute;
  inset: 0;
  z-index: 60;
  display: none;
  align-items: center;
  justify-content: center;
  padding: 14px;
  background: rgba(0, 0, 0, 0.55);
}
.mh-modal-backdrop.is-open { display: flex; }
.mh-shop-modal {
  width: 100%;
  max-width: 440px;
  max-height: 86dvh;
  display: flex;
  flex-direction: column;
  background: #ffffff;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.3);
}
.mh-shop-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px;
  background: #fff9db;
  border-bottom: 1px solid #ffe066;
}
.mh-shop-title { font-size: 16px; font-weight: 800; color: #212529; }
.mh-shop-tabs {
  display: flex;
  gap: 6px;
  padding: 8px 12px;
  overflow-x: auto;
  border-bottom: 1px solid #f1f3f5;
  flex-shrink: 0;
}
.mh-shop-body {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  align-content: start;
}
.mh-shop-expand-card {
  grid-column: 1 / -1;
  padding: 12px;
  border-radius: 14px;
  background: linear-gradient(135deg, #e7f5ff 0%, #fff3bf 100%);
  border: 2px solid #74c0fc;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.mh-shop-card {
  padding: 10px;
  border-radius: 14px;
  border: 1.5px solid #e9ecef;
  background: #f8f9fa;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  text-align: center;
}
.mh-shop-card .ico { font-size: 32px; line-height: 1.1; }
.mh-shop-card .name { font-size: 13px; font-weight: 800; color: #212529; }
.mh-shop-card .meta { font-size: 11px; color: #6c757d; font-weight: 600; }
.mh-buy-btn {
  width: 100%;
  min-height: 40px;
  border: none;
  border-radius: 10px;
  background: #ff922b;
  color: #ffffff;
  font-size: 13px;
  font-weight: 800;
  cursor: pointer;
}
.mh-buy-btn:disabled {
  background: #ced4da;
  color: #495057;
  cursor: default;
}

/* 구경 모드 하단 조작 UI (조이스틱 + 점프 버튼) */
.mh-view-controls {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 28;
  display: none;
  align-items: flex-end;
  justify-content: space-between;
  padding: 10px 18px calc(env(safe-area-inset-bottom, 0px) + 18px);
  pointer-events: none;
}
.mh-view-controls.is-open { display: flex; }
.mh-joy-base {
  position: relative;
  width: 110px;
  height: 110px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.38);
  border: 2.5px solid rgba(255, 255, 255, 0.78);
  box-shadow: 0 6px 18px rgba(15, 23, 42, 0.18);
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: auto;
  touch-action: none;
}
.mh-joy-knob {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, #ffffff, #cbd5e1);
  border: 2.5px solid #339af0;
  box-shadow: 0 4px 10px rgba(15, 23, 42, 0.24);
  pointer-events: none;
}
.mh-view-hint {
  position: absolute;
  left: 50%;
  bottom: calc(env(safe-area-inset-bottom, 0px) + 12px);
  transform: translateX(-50%);
  padding: 5px 12px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.68);
  color: #ffffff;
  font-size: 11.5px;
  font-weight: 700;
  white-space: nowrap;
  pointer-events: none;
}
.mh-jump-btn {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  border: 3px solid #ffffff;
  background: linear-gradient(145deg, #38bdf8, #2563eb);
  color: #ffffff;
  font-size: 13px;
  font-weight: 800;
  box-shadow: 0 6px 18px rgba(37, 99, 235, 0.36);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1px;
  pointer-events: auto;
  touch-action: none;
  cursor: pointer;
}
.mh-jump-btn.is-pressed, .mh-jump-btn:active { transform: scale(0.92); }
.mh-jump-btn .ico { font-size: 20px; line-height: 1; }

/* 방 친구(최대 3명) 선택 모달 */
.mh-hero-grid {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  align-content: start;
}
.mh-hero-card {
  position: relative;
  padding: 8px 6px;
  border-radius: 14px;
  border: 2px solid #e2e8f0;
  background: #f8fafc;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  text-align: center;
}
.mh-hero-card.is-selected {
  border-color: #7c3aed;
  background: #f5f3ff;
  box-shadow: 0 3px 10px rgba(124, 58, 237, 0.18);
}
.mh-hero-thumb {
  width: 54px;
  height: 54px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30px;
}
.mh-hero-thumb svg { width: 100%; height: 100%; display: block; }
.mh-hero-name {
  font-size: 11.5px;
  font-weight: 800;
  color: #1e293b;
  line-height: 1.2;
}
.mh-hero-tag {
  font-size: 10px;
  font-weight: 800;
  padding: 2px 7px;
  border-radius: 999px;
  background: #e2e8f0;
  color: #475569;
}
.mh-hero-card.is-selected .mh-hero-tag {
  background: #7c3aed;
  color: #ffffff;
}
.mh-hero-tip {
  grid-column: 1 / -1;
  padding: 8px 10px;
  border-radius: 10px;
  background: #eff6ff;
  color: #1e40af;
  font-size: 12px;
  font-weight: 700;
  text-align: center;
}
`;

export class MyHomeUI {
  /**
   * @param {HTMLElement} parentEl - 마이홈 UI를 붙일 컨테이너 (보통 document.body)
   * @param {Object} [options]
   * @param {() => void} [options.onExit] - [← 월드] 버튼 클릭 콜백
   * @param {(mode: 'edit'|'view') => void} [options.onModeChange] - 모드 변경 콜백
   * @param {() => string[]} [options.getUnlockedHeroes] - 보유 영웅 ID 배열 조회
   * @param {(heroId: string) => { id: string, name: string, thumbHtml?: string }} [options.getHeroMeta]
   * @param {string|null} [options.preferredHeroId] - 현재 장착 영웅 ID
   */
  constructor(parentEl, options = {}) {
    this.parentEl = parentEl || document.body;
    this.options = options;
    this.scene = null;

    this.mode = 'edit';
    this.activeDrawerTab = 'all';
    this.activeShopTab = 'bedroom';
    this.shopOpen = false;
    this.heroesModalOpen = false;
    this.beddingPickerOpen = false;
    this.selectionInfo = null;
    this.toastTimer = null;

    // 하단 서랍 카드 드래그 제스처 판별 상태
    this.cardGesture = null;
    // 구경 모드 조이스틱 포인터 상태
    this.joyState = { pointerId: null, cx: 0, cy: 0, maxR: 36 };

    this.injectStyles();
    this.buildDOM();
    this.bindEvents();

    this.unsubscribeStore = myhomeStore.subscribe(() => {
      this.refreshCash();
      this.refreshFriendBadge();
      this.renderDrawer();
      if (this.shopOpen) this.renderShopBody();
      if (this.heroesModalOpen) this.renderHeroesModal();
      if (this.selectionInfo) this.renderFloatingBar();
    });

    this.refreshCash();
    this.refreshFriendBadge();
    this.renderDrawerTabs();
    this.renderDrawer();
  }

  injectStyles() {
    const old = document.getElementById(STYLE_ID);
    if (old) old.remove();
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = MYHOME_CSS;
    document.head.appendChild(style);
  }

  buildDOM() {
    this.root = document.createElement('div');
    this.root.className = 'mh-root';
    this.root.innerHTML = `
      <header class="mh-topbar">
        <div class="mh-top-left">
          <button type="button" class="mh-btn" data-act="exit">← 월드</button>
          <span class="mh-cash-badge">💰 <span data-role="cash">0</span></span>
        </div>
        <div class="mh-top-right">
          <button type="button" class="mh-btn mh-btn-primary" data-act="toggle-mode">꾸미기</button>
          <button type="button" class="mh-btn mh-btn-friends" data-act="open-heroes" title="방 친구 선택 (최대 3명)">👥 <span data-role="friend-count">1</span></button>
          <button type="button" class="mh-btn" data-act="camera" title="시점 전환">🎥</button>
          <button type="button" class="mh-btn mh-btn-accent" data-act="open-shop">🛒 상점</button>
        </div>
      </header>

      <main class="mh-stage">
        <div class="mh-canvas-host" data-role="canvas-host"></div>
        <div class="mh-toast" data-role="toast"></div>
        <div class="mh-floating-bar" data-role="floating-bar">
          <div class="mh-bedding-picker" data-role="bedding-picker"></div>
          <div class="mh-floating-row" data-role="floating-row"></div>
        </div>
        <div class="mh-view-controls" data-role="view-controls">
          <div class="mh-joy-base" data-role="joy-base">
            <div class="mh-joy-knob" data-role="joy-knob"></div>
          </div>
          <div class="mh-view-hint">🕹️ 이동 · ⬆️ 점프 · 친구/가구 톡!</div>
          <button type="button" class="mh-jump-btn" data-role="jump-btn" aria-label="점프">
            <span class="ico">⬆️</span>
            <span>점프</span>
          </button>
        </div>
      </main>

      <section class="mh-drawer" data-role="drawer">
        <div class="mh-drawer-tabs" data-role="drawer-tabs"></div>
        <div class="mh-drawer-list" data-role="drawer-list"></div>
      </section>

      <div class="mh-modal-backdrop" data-role="shop-backdrop">
        <div class="mh-shop-modal">
          <div class="mh-shop-header">
            <span class="mh-shop-title">🏠 마이홈 가구 상점</span>
            <div style="display:flex;align-items:center;gap:8px;">
              <span class="mh-cash-badge">💰 <span data-role="shop-cash">0</span></span>
              <button type="button" class="mh-btn" data-act="close-shop">✕</button>
            </div>
          </div>
          <div class="mh-shop-tabs" data-role="shop-tabs"></div>
          <div class="mh-shop-body" data-role="shop-body"></div>
        </div>
      </div>

      <div class="mh-modal-backdrop" data-role="hero-backdrop">
        <div class="mh-shop-modal">
          <div class="mh-shop-header" style="background:#f5f3ff;border-bottom-color:#ddd6fe;">
            <span class="mh-shop-title">👥 마이홈 친구 선택 <small data-role="hero-count-label">(0/3명)</small></span>
            <button type="button" class="mh-btn" data-act="close-heroes">✕</button>
          </div>
          <div class="mh-hero-grid" data-role="hero-grid"></div>
        </div>
      </div>
    `;

    this.parentEl.appendChild(this.root);

    this.el = {
      cash: this.root.querySelector('[data-role="cash"]'),
      shopCash: this.root.querySelector('[data-role="shop-cash"]'),
      friendCount: this.root.querySelector('[data-role="friend-count"]'),
      modeBtn: this.root.querySelector('[data-act="toggle-mode"]'),
      stage: this.root.querySelector('.mh-stage'),
      canvasHost: this.root.querySelector('[data-role="canvas-host"]'),
      toast: this.root.querySelector('[data-role="toast"]'),
      floatingBar: this.root.querySelector('[data-role="floating-bar"]'),
      floatingRow: this.root.querySelector('[data-role="floating-row"]'),
      beddingPicker: this.root.querySelector('[data-role="bedding-picker"]'),
      viewControls: this.root.querySelector('[data-role="view-controls"]'),
      joyBase: this.root.querySelector('[data-role="joy-base"]'),
      joyKnob: this.root.querySelector('[data-role="joy-knob"]'),
      jumpBtn: this.root.querySelector('[data-role="jump-btn"]'),
      drawer: this.root.querySelector('[data-role="drawer"]'),
      drawerTabs: this.root.querySelector('[data-role="drawer-tabs"]'),
      drawerList: this.root.querySelector('[data-role="drawer-list"]'),
      shopBackdrop: this.root.querySelector('[data-role="shop-backdrop"]'),
      shopTabs: this.root.querySelector('[data-role="shop-tabs"]'),
      shopBody: this.root.querySelector('[data-role="shop-body"]'),
      heroBackdrop: this.root.querySelector('[data-role="hero-backdrop"]'),
      heroCountLabel: this.root.querySelector('[data-role="hero-count-label"]'),
      heroGrid: this.root.querySelector('[data-role="hero-grid"]'),
    };
  }

  /**
   * myhomeMain.js에서 MyHomeScene 생성 시 전달할 캔버스 호스트 반환
   */
  getCanvasContainer() {
    return this.el.canvasHost;
  }

  bindScene(scene) {
    this.scene = scene;
  }

  // ======================== 이벤트 바인딩 ========================

  bindEvents() {
    this.onRootClick = this.handleRootClick.bind(this);
    this.onDrawerPointerDown = this.handleDrawerPointerDown.bind(this);
    this.onWindowPointerMove = this.handleWindowPointerMove.bind(this);
    this.onWindowPointerUp = this.handleWindowPointerUp.bind(this);

    this.onJoyDown = (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (this.joyState.pointerId !== null) return;
      const rect = this.el.joyBase.getBoundingClientRect();
      this.joyState.pointerId = e.pointerId;
      this.joyState.cx = rect.left + rect.width / 2;
      this.joyState.cy = rect.top + rect.height / 2;
      this.joyState.maxR = rect.width * 0.34;
      this.el.joyBase.setPointerCapture?.(e.pointerId);
      this.updateJoystick(e.clientX, e.clientY);
    };
    this.onJoyMove = (e) => {
      if (e.pointerId !== this.joyState.pointerId) return;
      e.preventDefault();
      this.updateJoystick(e.clientX, e.clientY);
    };
    this.onJoyUp = (e) => {
      if (e.pointerId === this.joyState.pointerId) this.resetJoystick();
    };
    this.onJumpDown = (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.el.jumpBtn.classList.add('is-pressed');
      this.scene?.jumpAvatar();
    };
    this.onJumpUp = () => {
      this.el.jumpBtn.classList.remove('is-pressed');
    };

    this.root.addEventListener('click', this.onRootClick);
    this.el.drawerList.addEventListener('pointerdown', this.onDrawerPointerDown);
    this.el.joyBase.addEventListener('pointerdown', this.onJoyDown);
    this.el.joyBase.addEventListener('pointermove', this.onJoyMove);
    this.el.joyBase.addEventListener('pointerup', this.onJoyUp);
    this.el.joyBase.addEventListener('pointercancel', this.onJoyUp);
    this.el.jumpBtn.addEventListener('pointerdown', this.onJumpDown);
    this.el.jumpBtn.addEventListener('pointerup', this.onJumpUp);
    this.el.jumpBtn.addEventListener('pointercancel', this.onJumpUp);
    this.el.jumpBtn.addEventListener('pointerleave', this.onJumpUp);
    window.addEventListener('pointermove', this.onWindowPointerMove, { passive: false });
    window.addEventListener('pointerup', this.onWindowPointerUp);
    window.addEventListener('pointercancel', this.onWindowPointerUp);
  }

  updateJoystick(clientX, clientY) {
    const dx = clientX - this.joyState.cx;
    const dy = clientY - this.joyState.cy;
    const dist = Math.hypot(dx, dy);
    const maxR = this.joyState.maxR || 36;
    const clamped = Math.min(dist, maxR);
    const ang = Math.atan2(dy, dx);
    const ox = Math.cos(ang) * clamped;
    const oy = Math.sin(ang) * clamped;
    this.el.joyKnob.style.transform = `translate(${ox.toFixed(1)}px, ${oy.toFixed(1)}px)`;
    this.scene?.setMoveInput(ox / maxR, oy / maxR);
  }

  resetJoystick() {
    if (this.joyState.pointerId !== null) {
      try { this.el.joyBase.releasePointerCapture?.(this.joyState.pointerId); } catch (_) {}
    }
    this.joyState.pointerId = null;
    this.el.joyKnob.style.transform = 'translate(0px, 0px)';
    this.scene?.setMoveInput(0, 0);
  }

  handleRootClick(e) {
    const btn = e.target.closest('[data-act]');
    if (!btn) {
      if (e.target === this.el.shopBackdrop) this.closeShop();
      if (e.target === this.el.heroBackdrop) this.closeHeroesModal();
      return;
    }

    const act = btn.dataset.act;
    if (act === 'exit') {
      this.options.onExit?.();
    } else if (act === 'toggle-mode') {
      this.toggleMode();
    } else if (act === 'open-heroes') {
      this.openHeroesModal();
    } else if (act === 'close-heroes') {
      this.closeHeroesModal();
    } else if (act === 'toggle-room-hero') {
      const heroId = btn.dataset.heroId;
      const unlocked = this.options.getUnlockedHeroes ? this.options.getUnlockedHeroes() : [];
      const res = myhomeStore.toggleRoomHero(heroId, unlocked, this.options.preferredHeroId);
      if (!res.ok) {
        this.showToast(res.reason);
      } else {
        const meta = this.options.getHeroMeta ? this.options.getHeroMeta(heroId) : { name: heroId };
        this.showToast(res.selected ? `✨ ${meta.name}을(를) 방에 초대했어요!` : `${meta.name}이(가) 잠깐 쉬러 갔어요.`);
      }
    } else if (act === 'camera') {
      this.scene?.cycleCameraView();
    } else if (act === 'open-shop') {
      this.openShop();
    } else if (act === 'close-shop') {
      this.closeShop();
    } else if (act === 'drawer-tab') {
      this.activeDrawerTab = btn.dataset.tab;
      this.renderDrawerTabs();
      this.renderDrawer();
    } else if (act === 'shop-tab') {
      this.activeShopTab = btn.dataset.tab;
      this.renderShopTabs();
      this.renderShopBody();
    } else if (act === 'buy-item') {
      const res = myhomeStore.buyItem(btn.dataset.id);
      this.showToast(res.ok ? `${res.item.name}을(를) 구매했어요!` : res.reason);
    } else if (act === 'expand-room') {
      const res = myhomeStore.expandRoom();
      this.showToast(res.ok ? `${res.roomConfig.name}(으)로 넓어졌어요!` : res.reason);
    } else if (act === 'rotate') {
      if (!this.selectionInfo) return;
      const res = myhomeStore.rotatePlacedItem(this.selectionInfo.uid);
      if (!res.ok) this.showToast(res.reason);
    } else if (act === 'wall-height') {
      if (!this.selectionInfo) return;
      const res = myhomeStore.cycleWallHeight(this.selectionInfo.uid);
      if (!res.ok) this.showToast(res.reason);
    } else if (act === 'store-item') {
      if (!this.selectionInfo) return;
      myhomeStore.storePlacedItem(this.selectionInfo.uid);
      this.showToast('가구를 인벤토리에 보관했어요.');
    } else if (act === 'done-select') {
      this.scene?.selectFurniture(null);
    } else if (act === 'toggle-bedding') {
      this.beddingPickerOpen = !this.beddingPickerOpen;
      this.renderBeddingPicker();
    } else if (act === 'apply-bedding') {
      if (!this.selectionInfo) return;
      const res = myhomeStore.setBedSkin(this.selectionInfo.uid, btn.dataset.skin);
      if (res.ok) {
        this.beddingPickerOpen = false;
        this.renderBeddingPicker();
        this.showToast('이불을 바꿨어요!');
      }
    }
  }

  // ======================== 서랍 카드 드래그 & 탭 제스처 ========================

  handleDrawerPointerDown(e) {
    if (this.mode !== 'edit') return;
    const card = e.target.closest('.mh-inv-card');
    if (!card) return;

    const itemId = card.dataset.id;
    const item = getItemById(itemId);
    if (!item) return;

    this.cardGesture = {
      pointerId: e.pointerId,
      itemId,
      layer: item.layer,
      startX: e.clientX,
      startY: e.clientY,
      state: 'pending', // 'pending' | 'scrolling' | 'dragging3d'
    };
  }

  handleWindowPointerMove(e) {
    const g = this.cardGesture;
    if (!g || e.pointerId !== g.pointerId) return;

    // 3D 배치로 이미 넘어간 경우: myhomeScene.js의 window pointermove가 고스트를 추적함
    if (g.state === 'dragging3d') {
      if (e.cancelable) e.preventDefault();
      return;
    }
    if (g.state === 'scrolling') return;

    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;
    const isPlaceable = g.layer === 'floor' || g.layer === 'rug' || g.layer === 'wall';

    // 가로 스와이프 우선 판정 (목록 스크롤 방해 금지)
    if (Math.abs(dx) > SCROLL_LOCK_PX && Math.abs(dx) > Math.abs(dy)) {
      g.state = 'scrolling';
      return;
    }

    // 위로 24px 이상 드래그 시 3D 고스트 배치 모드 진입
    if (isPlaceable && dy <= -UPWARD_DRAG_PX) {
      const started = this.scene?.startNewItemDrag(g.itemId, e.clientX, e.clientY);
      if (started) {
        g.state = 'dragging3d';
        if (e.cancelable) e.preventDefault();
      } else {
        g.state = 'scrolling';
      }
    }
  }

  handleWindowPointerUp(e) {
    const g = this.cardGesture;
    if (!g || e.pointerId !== g.pointerId) return;

    const wasPending = g.state === 'pending';
    const itemId = g.itemId;
    const layer = g.layer;
    this.cardGesture = null;

    // 드래그 없이 카드를 짧게 탭한 경우의 편의 동작
    if (wasPending) {
      if (layer === 'wallpaper' || layer === 'flooring') {
        const res = myhomeStore.applyTheme(itemId);
        if (res.ok) this.showToast(`${res.item.name}을(를) 적용했어요!`);
      } else if (layer === 'bedding') {
        if (this.selectionInfo?.item?.isBed) {
          const res = myhomeStore.setBedSkin(this.selectionInfo.uid, itemId);
          if (res.ok) this.showToast('선택한 침대 이불을 바꿨어요!');
        } else {
          this.showToast('배치된 침대를 먼저 탭하면 이불을 바꿀 수 있어요.');
        }
      } else if (myhomeStore.getRemainingCount(itemId) > 0) {
        this.showToast('카드를 위로 끌어 방 안에 놓아보세요!');
      } else {
        this.showToast('모두 배치했어요. 가구를 눌러 보관할 수 있어요.');
      }
    }
  }

  // ======================== 모드 · 플로팅 바 · 토스트 ========================

  toggleMode() {
    this.mode = this.mode === 'edit' ? 'view' : 'edit';
    this.beddingPickerOpen = false;
    this.resetJoystick();

    const isView = this.mode === 'view';
    this.el.modeBtn.textContent = isView ? '구경 중' : '꾸미기';
    this.el.modeBtn.classList.toggle('mh-btn-mode-view', isView);
    this.el.modeBtn.classList.toggle('mh-btn-primary', !isView);
    this.el.drawer.classList.toggle('is-hidden', isView);
    this.el.viewControls.classList.toggle('is-open', isView);

    if (isView) this.setSelection(null);
    this.scene?.handleResize();
    this.scene?.setMode(this.mode);
    this.options.onModeChange?.(this.mode);
  }

  refreshFriendBadge() {
    const unlocked = this.options.getUnlockedHeroes ? this.options.getUnlockedHeroes() : [];
    const active = myhomeStore.resolveRoomHeroes(unlocked, this.options.preferredHeroId);
    if (this.el.friendCount) {
      this.el.friendCount.textContent = String(active.length);
    }
  }

  openHeroesModal() {
    this.heroesModalOpen = true;
    this.resetJoystick();
    this.scene?.selectFurniture(null);
    this.renderHeroesModal();
    this.el.heroBackdrop.classList.add('is-open');
  }

  closeHeroesModal() {
    this.heroesModalOpen = false;
    this.el.heroBackdrop.classList.remove('is-open');
  }

  renderHeroesModal() {
    const unlocked = this.options.getUnlockedHeroes ? this.options.getUnlockedHeroes() : [];
    const selected = myhomeStore.resolveRoomHeroes(unlocked, this.options.preferredHeroId);
    if (this.el.heroCountLabel) {
      this.el.heroCountLabel.textContent = `(${selected.length}/3명)`;
    }

    const tipText =
      unlocked.length <= 1
        ? '꾸미기 가게나 보상 상자에서 새 캐릭터를 얻으면 최대 3명까지 방에서 함께 놀 수 있어요!'
        : '방에서 자유롭게 놀고 싶은 캐릭터를 최대 3명까지 선택해 보세요! 방에서 캐릭터를 톡 누르면 반갑게 인사해요.';

    const cards = [`<div class="mh-hero-tip">${tipText}</div>`];
    unlocked.forEach((heroId) => {
      const meta = this.options.getHeroMeta ? this.options.getHeroMeta(heroId) : { id: heroId, name: heroId };
      const isSel = selected.includes(heroId);
      const thumb = meta.thumbHtml || '🦸';
      cards.push(`
        <button type="button" class="mh-hero-card ${isSel ? 'is-selected' : ''}" data-act="toggle-room-hero" data-hero-id="${heroId}">
          <div class="mh-hero-thumb">${thumb}</div>
          <div class="mh-hero-name">${meta.name || heroId}</div>
          <span class="mh-hero-tag">${isSel ? '노는 중 ✓' : '초대하기'}</span>
        </button>
      `);
    });

    this.el.heroGrid.innerHTML = cards.join('');
  }

  setSelection(info) {
    this.selectionInfo = info;
    this.beddingPickerOpen = false;
    this.renderFloatingBar();
    if (info?.screenPos) this.updateFloatingPos(info.screenPos);
  }

  renderFloatingBar() {
    if (!this.selectionInfo || this.mode !== 'edit') {
      this.el.floatingBar.classList.remove('is-open');
      this.el.beddingPicker.classList.remove('is-open');
      return;
    }

    const { item } = this.selectionInfo;
    const isWall = item.layer === 'wall';

    const buttons = [];
    if (isWall) {
      buttons.push(`<button type="button" class="mh-act-btn" data-act="wall-height"><span class="ico">↕️</span><span>높이</span></button>`);
    } else {
      buttons.push(`<button type="button" class="mh-act-btn" data-act="rotate"><span class="ico">🔄</span><span>회전</span></button>`);
    }
    if (item.isBed) {
      buttons.push(`<button type="button" class="mh-act-btn" data-act="toggle-bedding"><span class="ico">🛏️</span><span>이불</span></button>`);
    }
    buttons.push(`<button type="button" class="mh-act-btn is-danger" data-act="store-item"><span class="ico">📦</span><span>보관</span></button>`);
    buttons.push(`<button type="button" class="mh-act-btn is-done" data-act="done-select"><span class="ico">✅</span><span>완료</span></button>`);

    this.el.floatingRow.innerHTML = buttons.join('');
    this.el.floatingBar.classList.add('is-open');
    this.renderBeddingPicker();
  }

  renderBeddingPicker() {
    if (!this.beddingPickerOpen || !this.selectionInfo?.item?.isBed) {
      this.el.beddingPicker.classList.remove('is-open');
      return;
    }
    const curSkin = this.selectionInfo.placed.skinId;
    const ownedIds = myhomeStore.getOwnedBeddingIds();

    this.el.beddingPicker.innerHTML = ownedIds
      .map((id) => {
        const skin = getItemById(id);
        const active = id === curSkin ? 'is-active' : '';
        return `<button type="button" class="mh-skin-chip ${active}" data-act="apply-bedding" data-skin="${id}">${skin.icon} ${skin.name.replace(' 이불', '')}</button>`;
      })
      .join('');
    this.el.beddingPicker.classList.add('is-open');
  }

  updateFloatingPos(screenPos) {
    if (!screenPos || !this.selectionInfo || this.mode !== 'edit') return;
    const stageW = this.el.stage.clientWidth || 360;
    const stageH = this.el.stage.clientHeight || 500;
    const halfBarW = Math.max(115, this.el.floatingBar.offsetWidth / 2);
    const barH = Math.max(66, this.el.floatingBar.offsetHeight);

    const x = Math.min(Math.max(halfBarW + 8, screenPos.x), stageW - halfBarW - 8);
    const y = Math.min(Math.max(barH + 14, screenPos.y - 10), stageH - 12);

    this.el.floatingBar.style.left = `${x}px`;
    this.el.floatingBar.style.top = `${y}px`;
  }

  showToast(message) {
    if (!message) return;
    this.el.toast.textContent = message;
    this.el.toast.classList.add('is-show');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.el.toast.classList.remove('is-show');
    }, 2000);
  }

  // ======================== 서랍 & 상점 렌더링 ========================

  refreshCash() {
    const formatted = myhomeStore.getCash().toLocaleString();
    this.el.cash.textContent = formatted;
    this.el.shopCash.textContent = formatted;
  }

  renderDrawerTabs() {
    this.el.drawerTabs.innerHTML = DRAWER_TABS.map(
      (t) =>
        `<button type="button" class="mh-tab-btn ${t.id === this.activeDrawerTab ? 'is-active' : ''}" data-act="drawer-tab" data-tab="${t.id}">${t.label}</button>`
    ).join('');
  }

  renderDrawer() {
    const state = myhomeStore.getState();
    const items = getItemsByDrawerTab(this.activeDrawerTab).filter(
      (item) => myhomeStore.getOwnedCount(item.id) > 0
    );

    if (items.length === 0) {
      this.el.drawerList.innerHTML = `<div class="mh-drawer-empty">보유한 아이템이 없어요. 상점에서 꾸미기 아이템을 구매해 보세요!</div>`;
      return;
    }

    this.el.drawerList.innerHTML = items
      .map((item) => {
        const isTheme = item.layer === 'wallpaper' || item.layer === 'flooring';
        const isBedding = item.layer === 'bedding';
        const isApplied =
          (item.layer === 'wallpaper' && state.wallpaperId === item.id) ||
          (item.layer === 'flooring' && state.floorId === item.id);

        let badgeHtml = '';
        let cardCls = 'mh-inv-card';

        if (isTheme) {
          if (isApplied) {
            cardCls += ' is-active-theme';
            badgeHtml = `<span class="mh-inv-badge is-applied">적용</span>`;
          }
        } else if (isBedding) {
          badgeHtml = `<span class="mh-inv-badge">스킨</span>`;
        } else {
          const rem = myhomeStore.getRemainingCount(item.id);
          if (rem <= 0) cardCls += ' is-empty';
          badgeHtml = `<span class="mh-inv-badge ${rem <= 0 ? 'is-zero' : ''}">${rem}</span>`;
        }

        return `
          <div class="${cardCls}" data-id="${item.id}">
            ${badgeHtml}
            <span class="ico">${item.icon}</span>
            <span class="name">${item.name}</span>
          </div>
        `;
      })
      .join('');
  }

  openShop() {
    this.shopOpen = true;
    this.resetJoystick();
    this.scene?.selectFurniture(null);
    this.refreshCash();
    this.renderShopTabs();
    this.renderShopBody();
    this.el.shopBackdrop.classList.add('is-open');
  }

  closeShop() {
    this.shopOpen = false;
    this.el.shopBackdrop.classList.remove('is-open');
  }

  renderShopTabs() {
    this.el.shopTabs.innerHTML = SHOP_TABS.map(
      (t) =>
        `<button type="button" class="mh-tab-btn ${t.id === this.activeShopTab ? 'is-active' : ''}" data-act="shop-tab" data-tab="${t.id}">${t.icon} ${t.label}</button>`
    ).join('');
  }

  renderShopBody() {
    const cash = myhomeStore.getCash();
    const cards = [];

    // 테마·확장 탭 최상단에 방 확장 카드 배치
    if (this.activeShopTab === 'theme') {
      const curRoom = getRoomLevelConfig(myhomeStore.getState().roomLevel);
      const nextRoom = myhomeStore.getNextRoomLevel();
      if (nextRoom) {
        const canAfford = cash >= nextRoom.price;
        cards.push(`
          <div class="mh-shop-expand-card">
            <div>
              <div style="font-size:14px;font-weight:800;color:#1864ab;">🏰 ${nextRoom.name} (${nextRoom.gridSize}×${nextRoom.gridSize})</div>
              <div style="font-size:12px;color:#495057;margin-top:2px;">현재: ${curRoom.gridSize}×${curRoom.gridSize} · ${nextRoom.desc}</div>
            </div>
            <button type="button" class="mh-buy-btn" style="width:auto;padding:0 14px;" data-act="expand-room" ${canAfford ? '' : 'disabled'}>
              💰 ${nextRoom.price.toLocaleString()}
            </button>
          </div>
        `);
      } else {
        cards.push(`
          <div class="mh-shop-expand-card">
            <div style="font-size:13px;font-weight:800;color:#2b8a3e;">✨ 최고 단계 방(${curRoom.name} ${curRoom.gridSize}×${curRoom.gridSize}) 확장 완료!</div>
          </div>
        `);
      }
    }

    const items = getItemsByShopTab(this.activeShopTab).filter((it) => !it.isDefault);
    items.forEach((item) => {
      const owned = myhomeStore.getOwnedCount(item.id);
      const alreadyMax = item.unique && owned >= 1;
      const canAfford = cash >= item.price;

      let btnLabel = `💰 ${item.price.toLocaleString()}`;
      if (alreadyMax) btnLabel = '보유 중';

      cards.push(`
        <div class="mh-shop-card">
          <span class="ico">${item.icon}</span>
          <span class="name">${item.name}</span>
          <span class="meta">${item.unique ? (owned ? '해금 완료' : '1회 영구 해금') : `보유 ${owned}개`}</span>
          <button type="button" class="mh-buy-btn" data-act="buy-item" data-id="${item.id}" ${alreadyMax || !canAfford ? 'disabled' : ''}>
            ${btnLabel}
          </button>
        </div>
      `);
    });

    this.el.shopBody.innerHTML = cards.join('');
  }

  // ======================== 메모리·DOM 정리 ========================

  destroy() {
    clearTimeout(this.toastTimer);
    this.unsubscribeStore?.();
    this.root.removeEventListener('click', this.onRootClick);
    this.el.drawerList.removeEventListener('pointerdown', this.onDrawerPointerDown);
    this.el.joyBase.removeEventListener('pointerdown', this.onJoyDown);
    this.el.joyBase.removeEventListener('pointermove', this.onJoyMove);
    this.el.joyBase.removeEventListener('pointerup', this.onJoyUp);
    this.el.joyBase.removeEventListener('pointercancel', this.onJoyUp);
    this.el.jumpBtn.removeEventListener('pointerdown', this.onJumpDown);
    this.el.jumpBtn.removeEventListener('pointerup', this.onJumpUp);
    this.el.jumpBtn.removeEventListener('pointercancel', this.onJumpUp);
    this.el.jumpBtn.removeEventListener('pointerleave', this.onJumpUp);
    window.removeEventListener('pointermove', this.onWindowPointerMove);
    window.removeEventListener('pointerup', this.onWindowPointerUp);
    window.removeEventListener('pointercancel', this.onWindowPointerUp);

    if (this.root.parentNode) {
      this.root.parentNode.removeChild(this.root);
    }
    this.scene = null;
  }
}
