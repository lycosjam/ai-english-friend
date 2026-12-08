/**
 * merge-rpg/js/ui/merge-ui-hud.js
 * 상단 플로팅 HUD · 하단 4탭 알림 배지 · 보호자 시간 관리 모달 렌더링
 */
import { mergeBridge } from '../core/merge-bridge.js';
import { mergeStore } from '../core/merge-store.js';
import { getPartyTotalPower, getMergeReadyGrades } from '../core/merge-roster.js';
import { svgIcon } from './merge-ui-icons.js';

export function formatTimer(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export function renderHudHTML(state, uiState) {
  const remain = Math.max(0, state.playTimer.limitSec - state.playTimer.usedSec);
  const timerTxt = state.playTimer.pendingLockAfterBattle ? '전투 후 종료' : formatTimer(remain);
  const integrated = mergeBridge.isIntegrated();
  const muted = mergeBridge.isMuted();
  const cash = mergeStore.getCash();

  return `
    <div class="mrg-hud-top">
      <div class="mrg-hud-left">
        ${integrated
          ? `<button type="button" class="mrg-exit-btn" data-action="exit-world">◀ 모험 지도</button>`
          : `<span class="mrg-day-pill">Day ${state.simDay}</span>`}
        <span class="mrg-profile-lbl">${mergeBridge.getProfileName()}</span>
      </div>
      <div class="mrg-hud-right">
        <button type="button" class="mrg-pill-btn" data-action="toggle-theme" title="안1(올림포스) ↔ 안2(두루마리) 테마 전환">
          ${uiState.theme === 'olympus' ? '안1 올림포스' : '안2 두루마리'}
        </button>
        <button type="button" class="mrg-pill-btn ${remain <= 60 ? 'is-warn' : ''}" data-action="open-parent">
          ${svgIcon('clock', 12)} <span>${timerTxt}</span>
        </button>
        <button type="button" class="mrg-pill-btn" data-action="toggle-mute" aria-label="음소거">
          ${svgIcon(muted ? 'volOff' : 'volOn', 13)}
        </button>
        ${!integrated
          ? `<button type="button" class="mrg-pill-btn" data-action="toggle-sim">시뮬${uiState.simOpen ? '▲' : '▼'}</button>`
          : ''}
      </div>
    </div>
    <div class="mrg-hud-res">
      <div class="mrg-res-chip">${svgIcon('cash', 15)} <strong>${cash.toLocaleString()}</strong><span>캐쉬</span></div>
      <div class="mrg-res-chip">${svgIcon('ticket', 15)} <strong>${state.tickets}</strong><span>소환권</span></div>
      <div class="mrg-res-chip">${svgIcon('potion', 15)} <strong>${state.potions}</strong><span>물약</span></div>
      <div class="mrg-res-chip is-power">${svgIcon('star', 15)} <strong>${getPartyTotalPower(state).toLocaleString()}</strong><span>전투력</span></div>
    </div>
  `;
}

export function syncNavBadges(rootEl, state, activeTab) {
  rootEl.querySelectorAll('.mrg-nav-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.tab === activeTab);
  });
  const bSummon = rootEl.querySelector('[data-badge="summon"]');
  if (bSummon) {
    bSummon.textContent = state.tickets > 0 ? String(state.tickets) : '';
    bSummon.classList.toggle('is-show', state.tickets > 0);
  }
  const ready = getMergeReadyGrades();
  const bMerge = rootEl.querySelector('[data-badge="merge"]');
  if (bMerge) {
    bMerge.textContent = ready.length > 0 ? '!' : '';
    bMerge.classList.toggle('is-show', ready.length > 0);
  }
}

export function renderParentModalHTML(state) {
  const curMin = Math.round(state.playTimer.limitSec / 60);
  return `
    <h3>보호자 머지게임 시간 관리</h3>
    <div class="mrg-stat-grid">
      <div><span>프로필</span><strong>${mergeBridge.getProfileName()}</strong></div>
      <div><span>소환 / 합성</span><strong>${state.stats.totalSummons} / ${state.stats.totalMerges}</strong></div>
      <div><span>최고 스테이지</span><strong>STAGE ${state.stage.highestCleared}</strong></div>
    </div>
    <div class="mrg-parent-row">
      <label for="mrgLimitMinInput">하루 머지게임 이용시간 (분):</label>
      <input id="mrgLimitMinInput" type="number" min="1" max="120" value="${curMin}" />
    </div>
    <p class="mrg-modal-sub">학습 던전 풀이 시간은 차감되지 않으며, 전투 도중 시간이 종료되면 현재 전투만 마무리한 뒤 자동 저장·잠금됩니다.</p>
    <div class="mrg-modal-actions">
      <button type="button" class="mrg-btn-primary" data-action="save-parent">저장</button>
      <button type="button" class="mrg-btn-secondary" data-action="unlock-timer">시간 초기화</button>
      <button type="button" class="mrg-btn-secondary" data-action="close-modal">닫기</button>
    </div>
  `;
}
