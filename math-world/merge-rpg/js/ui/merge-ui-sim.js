/**
 * merge-rpg/js/ui/merge-ui-sim.js
 * 단독 실행 전용 가상 학습 시뮬레이터 UI 및 동작 (통합 모드에서는 자동 숨김)
 */
import { mergeStore } from '../core/merge-store.js';

let promoteBonus = false;

export function setPromoteBonus(flag) { promoteBonus = Boolean(flag); }
export function isPromoteBonus() { return promoteBonus; }

export function runSimAction(kind, dungeonId) {
  if (kind === 'dungeon') {
    const res = mergeStore.recordDungeonClear(dungeonId, { promoted: dungeonId === 'mountain' && promoteBonus, grantCash: true });
    const names = { mountain: '산(+15문제)', desert: '사막(+15문제)', english: '영어(3단어)' };
    return `${names[dungeonId] || dungeonId}: +${res.cashGain}C, 소환권 +${res.ticketGain}, 물약 +${res.potionGain}${res.notes[0] ? ` (${res.notes[0]})` : ''}`;
  }
  if (kind === 'basic') {
    const r1 = mergeStore.recordDungeonClear('mountain', { promoted: promoteBonus, grantCash: true });
    const r2 = mergeStore.recordDungeonClear('desert', { grantCash: true });
    const r3 = mergeStore.recordDungeonClear('english', { grantCash: true });
    return `기본 1턴: +${r1.cashGain + r2.cashGain + r3.cashGain}C · 소환권 +${r1.ticketGain + r2.ticketGain + r3.ticketGain} · 물약 +${r1.potionGain + r2.potionGain}`;
  }
  if (kind === 'max') {
    const s = mergeStore.getState();
    let c = 0, t = 0, p = 0;
    for (let i = s.daily.dungeonClears.mountain; i < 3; i++) {
      const r = mergeStore.recordDungeonClear('mountain', { promoted: promoteBonus, grantCash: true });
      c += r.cashGain; t += r.ticketGain; p += r.potionGain;
    }
    for (let i = s.daily.dungeonClears.desert; i < 2; i++) {
      const r = mergeStore.recordDungeonClear('desert', { grantCash: true });
      c += r.cashGain; t += r.ticketGain; p += r.potionGain;
    }
    if (s.daily.dungeonClears.english < 1) {
      const r = mergeStore.recordDungeonClear('english', { grantCash: true });
      c += r.cashGain; t += r.ticketGain; p += r.potionGain;
    }
    return c === 0 ? '오늘 최대 학습 상한을 이미 채웠습니다. [다음 날]을 눌러 주세요.' : `최대 1턴: +${c}C · 소환권 +${t} · 물약 +${p}`;
  }
  if (kind === 'nextday') {
    mergeStore.resetDailyCounters(true);
    return `Day ${mergeStore.getState().simDay} 시작! 일일 상한·타이머 초기화`;
  }
  if (kind === 'timetest') {
    const s = mergeStore.getState();
    s.playTimer.locked = false;
    s.playTimer.pendingLockAfterBattle = false;
    s.playTimer.usedSec = Math.max(0, s.playTimer.limitSec - 15);
    mergeStore.save();
    mergeStore.notify('timer');
    return '남은 이용시간을 15초로 설정했습니다.';
  }
  return '';
}

export function renderSimDrawerHTML(state) {
  const tCnt = (state.daily.ticketsClaimed.mountain ? 1 : 0) + (state.daily.ticketsClaimed.desert ? 1 : 0) + (state.daily.ticketsClaimed.english ? 1 : 0);
  const pCnt = state.daily.potionsClaimed.mountain + state.daily.potionsClaimed.desert;
  return `
    <div class="mrg-sim-head">
      <strong>가상 학습 시뮬레이터 (단독 테스트)</strong>
      <span class="mrg-sim-status">소환권 ${tCnt}/3 · 물약 ${pCnt}/5 · +${state.daily.cashEarnedToday}C</span>
    </div>
    <div class="mrg-sim-row">
      <button type="button" class="mrg-sim-btn" data-action="sim-dungeon" data-id="mountain">산 +15문제<small>물약 ${state.daily.potionsClaimed.mountain}/3</small></button>
      <button type="button" class="mrg-sim-btn" data-action="sim-dungeon" data-id="desert">사막 +15문제<small>물약 ${state.daily.potionsClaimed.desert}/2</small></button>
      <button type="button" class="mrg-sim-btn" data-action="sim-dungeon" data-id="english">영어 3단어<small>${state.daily.ticketsClaimed.english ? '소환권 완료' : '소환권 1'}</small></button>
    </div>
    <div class="mrg-sim-row">
      <button type="button" class="mrg-sim-btn is-primary" data-action="sim-basic">기본 1턴</button>
      <button type="button" class="mrg-sim-btn is-accent" data-action="sim-max">최대 1턴</button>
      <button type="button" class="mrg-sim-btn is-dark" data-action="sim-nextday">다음 날 (Day+1)</button>
    </div>
    <div class="mrg-sim-footer">
      <label class="mrg-sim-chk">
        <input type="checkbox" data-action="sim-promote" ${promoteBonus ? 'checked' : ''} /> 산 승급(+25C)
      </label>
      <div class="mrg-sim-minis">
        <button type="button" class="mrg-mini-btn" data-action="switch-profile">${state.profileId === 'p1' ? '아이 2' : '아이 1'}</button>
        <button type="button" class="mrg-mini-btn" data-action="sim-timetest">15초</button>
        <button type="button" class="mrg-mini-btn is-danger" data-action="sim-reset">초기화</button>
      </div>
    </div>
  `;
}
