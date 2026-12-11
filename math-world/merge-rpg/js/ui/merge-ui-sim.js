/**
 * merge-rpg/js/ui/merge-ui-sim.js (v3.0)
 * 단독 실행 전용 테스트 패널 (통합 모드에서는 자동 숨김)
 */
import { CONSUMABLES, RULES } from '../data/merge-config.js?v=20261211b';
import { mergeStore } from '../core/merge-store.js?v=20261211b';
import { mergeBridge } from '../core/merge-bridge.js?v=20261211b';

export function renderSimDrawerHTML(state, open) {
  if (!open) return '';
  return `
    <div class="mrg-sim-box">
      <div class="mrg-sim-head">
        <strong>단독 테스트 패널 (v3.0 · ${mergeBridge.getProfileName()})</strong>
        <button type="button" class="mrg-mini-btn" data-action="toggle-sim">닫기</button>
      </div>
      <div class="mrg-sim-grid">
        <button type="button" data-action="sim-act" data-kind="cash500">+500C</button>
        <button type="button" data-action="sim-act" data-kind="cash5000">+5,000C</button>
        <button type="button" data-action="sim-act" data-kind="t10">소환권 +10</button>
        <button type="button" data-action="sim-act" data-kind="t50">소환권 +50</button>
        <button type="button" data-action="sim-act" data-kind="boost5">부스터 +5</button>
        <button type="button" data-action="sim-act" data-kind="basic">기본 1턴</button>
        <button type="button" data-action="sim-act" data-kind="max">최대 1턴</button>
        <button type="button" data-action="sim-act" data-kind="nextday">다음 날(+2장)</button>
        <button type="button" data-action="sim-act" data-kind="jump5">ST +5</button>
        <button type="button" data-action="sim-act" data-kind="profile">프로필 전환</button>
        <button type="button" data-action="sim-act" data-kind="reset" class="is-danger">초기화</button>
      </div>
    </div>
  `;
}

export function runSimTestAction(kind) {
  const s = mergeStore.state;
  if (kind === 'cash500') {
    mergeStore.addCash(500, 'sim');
    return '+500C 지급!';
  }
  if (kind === 'cash5000') {
    mergeStore.addCash(5000, 'sim');
    return '+5,000C 지급!';
  }
  if (kind === 't10') {
    mergeStore.addTickets(10, 'sim');
    return '소환권 +10장 지급!';
  }
  if (kind === 't50') {
    mergeStore.addTickets(50, 'sim');
    return '소환권 +50장 지급!';
  }
  if (kind === 'boost5') {
    Object.keys(CONSUMABLES).forEach((k) => {
      s.consumables[k] = (Number(s.consumables[k]) || 0) + 5;
    });
    mergeStore.save('sim_boost');
    return '부스터 3종 각 +5개 지급!';
  }
  if (kind === 'basic') {
    const r1 = mergeStore.recordDungeonClear('mountain', { cashGain: 90 });
    const r2 = mergeStore.recordDungeonClear('desert', { cashGain: 75 });
    const r3 = mergeStore.recordDungeonClear('english', { cashGain: 30, wordsCount: 3 });
    const tg = r1.ticketGain + r2.ticketGain + r3.ticketGain;
    return `기본 1턴 완료: +195C · 소환권 +${tg}장`;
  }
  if (kind === 'max') {
    const r1 = mergeStore.recordDungeonClear('mountain', { cashGain: 270 });
    const r2 = mergeStore.recordDungeonClear('desert', { cashGain: 150 });
    const r3 = mergeStore.recordDungeonClear('english', { cashGain: 0, wordsCount: 3 });
    const tg = r1.ticketGain + r2.ticketGain + r3.ticketGain;
    return `최대 1턴 완료: +420C · 소환권 +${tg}장`;
  }
  if (kind === 'nextday') {
    const res = mergeStore.resetDailyCounters(true);
    return `DAY ${res.simDay} 시작! 접속 보상 소환권 +${res.loginTickets}장`;
  }
  if (kind === 'jump5') {
    let nextSt = (s.stage.current || 1) + 5;
    while (nextSt > RULES.MAX_STAGE_PER_ARENA) {
      nextSt -= RULES.MAX_STAGE_PER_ARENA;
      s.arena = (s.arena || 1) + 1;
    }
    s.stage.current = nextSt;
    mergeStore.save('sim_jump');
    return `제${s.arena}경기장 ST.${s.stage.current} 이동!`;
  }
  if (kind === 'profile') {
    const nextP = s.profileId === 'p1' ? 'p2' : 'p1';
    mergeStore.loadProfile(nextP);
    return `${mergeBridge.getProfileName()} 프로필 전환`;
  }
  if (kind === 'reset') {
    mergeStore.resetAll();
    return 'v3.0 초기 상태로 초기화 완료!';
  }
  return '';
}
