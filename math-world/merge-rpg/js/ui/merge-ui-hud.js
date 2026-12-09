/**
 * merge-rpg/js/ui/merge-ui-hud.js
 * 미취학 초직관 상단 HUD (코인·뽑기권·물약 3개 + 톱니바퀴 설정) · 하단 4탭(전투·대기실·도감·상점)
 */
import { mergeBridge } from '../core/merge-bridge.js?v=20261209s';
import { mergeStore } from '../core/merge-store.js?v=20261209s';
import { getMergeReadyGrades } from '../core/merge-roster.js?v=20261209s';
import { svgIcon } from './merge-ui-icons.js?v=20261209s';

export function formatTimer(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export function renderHudHTML(state, uiState) {
  const remain = Math.max(0, state.playTimer.limitSec - state.playTimer.usedSec);
  const integrated = mergeBridge.isIntegrated();
  const cash = mergeStore.getCash();

  return `
    <div class="mrg-hud-bar-one">
      ${integrated
        ? `<button type="button" class="mrg-exit-btn" data-action="exit-world">${svgIcon('map', 16)}<span>지도</span></button>`
        : `<button type="button" class="mrg-exit-btn" data-action="open-sim-modal" title="3초간 누르면 테스트 메뉴가 열려요">${svgIcon('gear', 16)}<span>설정</span></button>`}

      <div class="mrg-hud-pills">
        <div class="mrg-res-chip">${svgIcon('cash', 20)}<strong>${cash.toLocaleString()}</strong></div>
        <div class="mrg-res-chip">${svgIcon('ticket', 20)}<strong>${state.tickets}</strong></div>
        <div class="mrg-res-chip">${svgIcon('potion', 20)}<strong>${state.potions}</strong></div>
      </div>

      <button type="button" class="mrg-gear-btn ${remain <= 60 ? 'is-warn' : ''}" data-action="open-parent" aria-label="설정">
        ${svgIcon('gear', 20)}
      </button>
    </div>
  `;
}

export function syncNavBadges(rootEl, state, activeTab) {
  const ready = getMergeReadyGrades();
  const loungeAlert = ready.length > 0 || state.tickets > 0;

  rootEl.querySelectorAll('.mrg-nav-btn').forEach((btn) => {
    const tab = btn.dataset.tab;
    btn.classList.toggle('is-active', tab === activeTab);
    const hasAlert = tab === 'heroes' && loungeAlert;
    btn.classList.toggle('is-alert', hasAlert && tab !== activeTab);
  });

  const bLounge = rootEl.querySelector('[data-badge="lounge"]');
  if (bLounge) {
    if (ready.length > 0) {
      bLounge.textContent = '합체';
      bLounge.classList.add('is-show');
    } else if (state.tickets > 0) {
      bLounge.textContent = String(state.tickets);
      bLounge.classList.add('is-show');
    } else {
      bLounge.textContent = '';
      bLounge.classList.remove('is-show');
    }
  }
}

export function renderParentModalHTML(state, uiState) {
  const curMin = Math.round(state.playTimer.limitSec / 60);
  const remain = Math.max(0, state.playTimer.limitSec - state.playTimer.usedSec);
  const muted = mergeBridge.isMuted();

  return `
    <h3>${svgIcon('gear', 18)} 부모님 설정 & 테마</h3>
    <div class="mrg-stat-grid">
      <div><span>프로필</span><strong>${mergeBridge.getProfileName()}</strong></div>
      <div><span>남은 시간</span><strong>${formatTimer(remain)}</strong></div>
      <div><span>최고 스테이지</span><strong>제${state.arena || 1}경기장 · 누적 ${state.stage.highestCleared}</strong></div>
    </div>

    <div class="mrg-exp-box">
      <div class="mrg-exp-top"><span>게임 화면 테마 · 소리</span></div>
      <div class="mrg-btn-row">
        <button type="button" class="mrg-mini-btn ${uiState.theme === 'olympus' ? 'is-primary' : ''}" data-action="set-theme" data-theme-id="olympus">안1 올림포스</button>
        <button type="button" class="mrg-mini-btn ${uiState.theme === 'scroll' ? 'is-primary' : ''}" data-action="set-theme" data-theme-id="scroll">안2 두루마리</button>
        <button type="button" class="mrg-mini-btn" data-action="toggle-mute">${svgIcon(muted ? 'volOff' : 'volOn', 14)} ${muted ? '소리 꺼짐' : '소리 켜짐'}</button>
      </div>
    </div>

    <div class="mrg-parent-row">
      <label for="mrgLimitMinInput">하루 머지게임 시간 (분):</label>
      <input id="mrgLimitMinInput" type="number" min="1" max="120" value="${curMin}" />
    </div>
    <p class="mrg-modal-sub">전투 중 시간이 끝나면 현재 전투만 끝낸 뒤 자동 저장·잠금됩니다.</p>
    <div class="mrg-modal-actions">
      <button type="button" class="mrg-btn-primary" data-action="save-parent">저장</button>
      <button type="button" class="mrg-btn-secondary" data-action="unlock-timer">시간 리셋</button>
      <button type="button" class="mrg-btn-secondary" data-action="close-modal">닫기</button>
    </div>
  `;
}
