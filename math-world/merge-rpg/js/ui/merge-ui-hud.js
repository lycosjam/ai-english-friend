/**
 * merge-rpg/js/ui/merge-ui-hud.js (v3.0)
 * 상단 HUD: 항상 표시되는 [← 나가기] 버튼, 타이틀('올림포스 영웅 합체'), 2종 재화 칩, 단독 테스트/부모 설정
 */
import { ARENA_THEMES } from '../data/merge-config.js?v=20261228b';
import { mergeBridge } from '../core/merge-bridge.js?v=20261211f';
import { mergeStore } from '../core/merge-store.js?v=20261228b';
import { svgIcon } from './merge-ui-icons.js?v=20261228a';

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

      <button type="button" class="mrg-gear-btn ${remain <= 60 ? 'is-warn' : ''}" data-role="parent-gear-btn" aria-label="부모님 설정 (길게 누르기)" title="1초 이상 길게 누르면 부모님 설정이 열립니다">
        ${svgIcon('gear', 19)}
      </button>
    </div>
  `;
}

const PARENT_GATE_POOL = [
  { a: 12, b: 4 }, { a: 13, b: 4 }, { a: 14, b: 3 }, { a: 15, b: 3 },
  { a: 16, b: 3 }, { a: 17, b: 3 }, { a: 18, b: 3 }, { a: 19, b: 3 },
  { a: 14, b: 4 }, { a: 15, b: 4 }, { a: 16, b: 4 }, { a: 12, b: 6 },
  { a: 13, b: 5 }, { a: 14, b: 5 }, { a: 12, b: 7 }, { a: 13, b: 6 },
  { a: 17, b: 4 }, { a: 18, b: 4 }
];

export function makeParentGateQuiz() {
  const p = PARENT_GATE_POOL[Math.floor(Math.random() * PARENT_GATE_POOL.length)];
  const ans = p.a * p.b;
  const seen = { [ans]: true };
  const deltas = [-12, -10, -8, -6, -4, -3, 3, 4, 6, 8, 10, 12];
  const choices = [ans];
  while (choices.length < 4) {
    const cand = ans + deltas[Math.floor(Math.random() * deltas.length)];
    if (cand > 15 && !seen[cand]) {
      seen[cand] = true;
      choices.push(cand);
    }
  }
  for (let i = choices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = choices[i]; choices[i] = choices[j]; choices[j] = tmp;
  }
  return { expr: `${p.a} × ${p.b} = ?`, ans, choices };
}

export function renderParentGateModalHTML(quiz, errText = '') {
  return `
    <div class="mrg-modal-inner">
      <h3 class="mrg-modal-title">🔒 부모님 확인</h3>
      <p class="mrg-modal-sub">설정 메뉴는 부모님 전용이에요.<br/>아래 곱셈의 정답을 눌러 입장해 주세요.</p>
      <div class="mrg-gate-expr">${quiz.expr}</div>
      ${errText ? `<div class="mrg-gate-err">${errText}</div>` : ''}
      <div class="mrg-gate-choices">
        ${quiz.choices.map((c) => (
          `<button type="button" class="mrg-gate-choice-btn" data-action="parent-gate-choice" data-ans="${c}">${c}</button>`
        )).join('')}
      </div>
      <div class="mrg-modal-actions">
        <button type="button" class="mrg-btn-secondary" data-action="close-modal">닫기</button>
      </div>
    </div>
  `;
}

export function renderParentModalHTML(state, uiState) {
  const curMin = Math.round((state.playTimer.limitSec || 1200) / 60);
  const remain = Math.max(0, (state.playTimer.limitSec || 1200) - (state.playTimer.usedSec || 0));
  const muted = mergeBridge.isMuted();
  const arena = Math.max(1, Math.floor(Number(state.arena) || 1));
  const stage = Math.max(1, Math.floor(Number(state.stage?.current) || 1));
  const cash = mergeStore.getCash();
  const tickets = Math.max(0, Math.floor(Number(state.tickets) || 0));

  return `
    <div class="mrg-modal-inner">
      <h3 class="mrg-modal-title">${svgIcon('gear', 18)} 부모님 설정 & 테마</h3>
      <div class="mrg-stat-grid">
        <div><span>프로필</span><strong>${mergeBridge.getProfileName()}</strong></div>
        <div><span>남은 시간</span><strong>${formatTimer(remain)}</strong></div>
        <div><span>최고 단계</span><strong>${state.stats.highestTierReached || 1}단계</strong></div>
      </div>

      <div class="mrg-parent-box">
        <div class="mrg-parent-lbl">경기장 테마 (8종) · 소리</div>
        <div class="mrg-btn-row" style="flex-wrap:wrap;gap:6px;">
          ${ARENA_THEMES.map((t) => (
            `<button type="button" class="mrg-mini-btn ${uiState.theme === t.id ? 'is-primary' : ''}" data-action="set-theme" data-theme-id="${t.id}" title="${t.name} (${t.world})">${t.shortName}</button>`
          )).join('')}
          <button type="button" class="mrg-mini-btn" data-action="toggle-mute">${svgIcon(muted ? 'volOff' : 'volOn', 14)} ${muted ? '꺼짐' : '켜짐'}</button>
        </div>
      </div>

      <div class="mrg-parent-box">
        <div class="mrg-parent-lbl">스테이지 · 재화 직접 수정</div>
        <div class="mrg-parent-row">
          <label for="mrgParentArenaInput">경기장 (Arena)</label>
          <input id="mrgParentArenaInput" type="number" min="1" max="99" value="${arena}" />
        </div>
        <div class="mrg-parent-row">
          <label for="mrgParentStageInput">스테이지 (1~100)</label>
          <input id="mrgParentStageInput" type="number" min="1" max="100" value="${stage}" />
        </div>
        <div class="mrg-parent-row">
          <label for="mrgParentCashInput">보유 캐쉬 (C)</label>
          <input id="mrgParentCashInput" type="number" min="0" max="999999" value="${cash}" />
        </div>
        <div class="mrg-parent-row">
          <label for="mrgParentTicketsInput">보유 소환권 (장)</label>
          <input id="mrgParentTicketsInput" type="number" min="0" max="9999" value="${tickets}" />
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
