/**
 * merge-rpg/js/ui/merge-ui-hud.js (v3.0)
 * 상단 HUD: 항상 표시되는 [← 나가기] 버튼, 타이틀('올림포스 영웅 합체'), 2종 재화 칩, 단독 테스트/부모 설정
 */
import { mergeBridge } from '../core/merge-bridge.js?v=20261211f';
import { mergeStore } from '../core/merge-store.js?v=20261211f';
import { svgIcon } from './merge-ui-icons.js?v=20261211f';

export function formatTimer(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export function renderHudHTML(state) {
  const remain = Math.max(0, (state.playTimer.limitSec || 1200) - (state.playTimer.usedSec || 0));
  const integrated = mergeBridge.isIntegrated();
  const cash = mergeStore.getCash();
  const tickets = Number(state.tickets) || 0;

  return `
    <div class="mrg-hud-bar-one">
      <button type="button" class="mrg-exit-btn" data-action="exit-world" title="${integrated ? '메인 섬으로 나가기' : '수학 월드로 나가기'}">
        ${svgIcon('backArrow', 16)}<span>나가기</span>
      </button>

      <div class="mrg-hud-title-box">
        <div class="mrg-hud-title">올림포스 영웅 합체</div>
        <div class="mrg-hud-sub">DAY ${state.daily.simDay || 1} · 제${state.arena || 1}경기장</div>
      </div>

      <div class="mrg-hud-pills">
        <div class="mrg-res-chip is-cash" title="보유 캐쉬">${svgIcon('cash', 18)}<strong>${cash.toLocaleString()}</strong></div>
        <div class="mrg-res-chip is-ticket" title="보유 소환권">${svgIcon('ticket', 18)}<strong>${tickets.toLocaleString()}</strong></div>
      </div>

      ${!integrated
        ? `<button type="button" class="mrg-sim-toggle-btn" data-action="toggle-sim" title="단독 테스트 패널">테스트</button>`
        : ''}

      <button type="button" class="mrg-gear-btn ${remain <= 60 ? 'is-warn' : ''}" data-action="open-parent" aria-label="설정">
        ${svgIcon('gear', 19)}
      </button>
    </div>
  `;
}

export function renderParentModalHTML(state, uiState) {
  const curMin = Math.round((state.playTimer.limitSec || 1200) / 60);
  const remain = Math.max(0, (state.playTimer.limitSec || 1200) - (state.playTimer.usedSec || 0));
  const muted = mergeBridge.isMuted();

  return `
    <div class="mrg-modal-inner">
      <h3 class="mrg-modal-title">${svgIcon('gear', 18)} 부모님 설정 & 테마</h3>
      <div class="mrg-stat-grid">
        <div><span>프로필</span><strong>${mergeBridge.getProfileName()}</strong></div>
        <div><span>남은 시간</span><strong>${formatTimer(remain)}</strong></div>
        <div><span>최고 단계</span><strong>${state.stats.highestTierReached || 1}단계</strong></div>
      </div>

      <div class="mrg-parent-box">
        <div class="mrg-parent-lbl">화면 테마 · 소리</div>
        <div class="mrg-btn-row">
          <button type="button" class="mrg-mini-btn ${uiState.theme === 'olympus' ? 'is-primary' : ''}" data-action="set-theme" data-theme-id="olympus">안1 올림포스</button>
          <button type="button" class="mrg-mini-btn ${uiState.theme === 'scroll' ? 'is-primary' : ''}" data-action="set-theme" data-theme-id="scroll">안2 두루마리</button>
          <button type="button" class="mrg-mini-btn" data-action="toggle-mute">${svgIcon(muted ? 'volOff' : 'volOn', 14)} ${muted ? '꺼짐' : '켜짐'}</button>
        </div>
      </div>

      <div class="mrg-parent-row">
        <label for="mrgLimitMinInput">하루 게임 시간 (분)</label>
        <input id="mrgLimitMinInput" type="number" min="1" max="120" value="${curMin}" />
      </div>
      <p class="mrg-modal-sub">전투 중 시간이 끝나면 현재 전투만 끝낸 뒤 자동 저장·잠금됩니다.</p>
      <div class="mrg-modal-actions">
        <button type="button" class="mrg-btn-primary" data-action="save-parent">저장</button>
        <button type="button" class="mrg-btn-secondary" data-action="unlock-timer">시간 리셋</button>
        <button type="button" class="mrg-btn-secondary" data-action="close-modal">닫기</button>
      </div>
    </div>
  `;
}
