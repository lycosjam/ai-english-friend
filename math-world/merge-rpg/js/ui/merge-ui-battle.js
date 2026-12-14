/**
 * merge-rpg/js/ui/merge-ui-battle.js (v3.2)
 * 풀스크린 3D 아레나 + 내부 플로팅 상단 스테이지 바 / 하단 소환·출격 독
 */
import { CONSUMABLES, RULES, getTierBadgeText } from '../data/merge-config.js?v=20261213i';
import { getHeroMeta } from '../data/merge-heroes.js?v=20261211f';
import { getBoardTotalPower } from '../core/merge-roster.js?v=20261211f';
import { getStageInfo } from '../core/merge-battle-sim.js?v=20261213i';
import { mergeStore } from '../core/merge-store.js?v=20261214b';
import { svgIcon, boosterIconName } from './merge-ui-icons.js?v=20261211f';

export function renderBattleTabHTML(state, uiState) {
  const arenaNum = state.arena || 1;
  const stageNum = uiState.selectedStage || state.stage.current || 1;
  const stInfo = getStageInfo(stageNum, arenaNum);
  const bossKey = `${arenaNum}_${stInfo.stage}`;
  const bossDone = Boolean(state.stage.bossRewardedStages[bossKey]);
  const totalPower = getBoardTotalPower(state);
  const inBattle = Boolean(uiState.inBattle);

  const tickets = Number(state.tickets) || 0;
  const cash = mergeStore.getCash();
  const canCashSummon = tickets <= 0 && cash >= RULES.TICKET_CASH_PRICE;
  const summonCostLabel = tickets > 0
    ? '1장'
    : (canCashSummon ? `${RULES.TICKET_CASH_PRICE}C` : '1장');

  const boostersHTML = Object.values(CONSUMABLES).map((c) => {
    const cnt = Number(state.consumables[c.id]) || 0;
    const active = state.selectedConsumable === c.id && cnt > 0;
    return `
      <button type="button"
              class="mrg-bubble-btn is-booster ${cnt > 0 ? 'is-ready' : 'is-empty'} ${active ? 'is-active' : ''}"
              data-action="toggle-cons"
              data-id="${c.id}"
              title="${c.name} (${c.desc})"
              ${inBattle ? 'disabled' : ''}>
        ${svgIcon(boosterIconName(c.id), 18)}
        <span class="mrg-bubble-lbl">${c.shortName}</span>
        <span class="mrg-bubble-cnt">${cnt}</span>
      </button>
    `;
  }).join('');

  const overflowUnit = state.overflowSlot;
  const overflowHTML = overflowUnit ? (() => {
    const meta = getHeroMeta(overflowUnit.heroId);
    const badge = getTierBadgeText(overflowUnit.tier, overflowUnit.transcend);
    return `
      <div class="mrg-overflow-bar">
        <span>임시 대기석: <strong>${meta.name} (${badge}단계)</strong></span>
        <button type="button" class="mrg-mini-btn is-accent" data-action="place-overflow" ${inBattle ? 'disabled' : ''}>보드 배치</button>
      </div>
    `;
  })() : '';

  const stageLabel = stInfo.isBoss && stInfo.bossName
    ? `ST.${stInfo.stage} · ${stInfo.bossName}`
    : `제${arenaNum}경기장 · ST.${stInfo.stage}`;

  return `
    <div class="mrg-arena-wrap">
      <div class="mrg-arena-stage" data-role="arena-stage"></div>

      <div class="mrg-arena-top-float">
        <div class="mrg-stage-bar ${stInfo.isBoss ? 'is-boss' : ''}">
          <button type="button" class="mrg-stage-nav" data-action="stage-prev" ${inBattle || stageNum <= 1 ? 'disabled' : ''}>◀</button>
          <div class="mrg-stage-center">
            ${stInfo.isBoss ? `<span class="mrg-boss-chip">${svgIcon('crown', 13)} BOSS</span>` : ''}
            <span class="mrg-stage-num">${stageLabel}</span>
            ${stInfo.isBoss && !bossDone ? `<span class="mrg-stage-reward-chip">+${RULES.BOSS_CLEAR_CASH}C</span>` : ''}
          </div>
          <button type="button" class="mrg-stage-nav" data-action="stage-next" ${inBattle || stageNum >= state.stage.current ? 'disabled' : ''}>▶</button>
        </div>
      </div>

      <div class="mrg-power-badge" data-role="power-badge">${svgIcon('sword', 13)} 전투력 ${totalPower.toLocaleString()}</div>
      <div class="mrg-buff-pill" data-role="buff-pill">${svgIcon('flame', 13)} 공격력 +8%!</div>

      <div class="mrg-arena-tools">
        <button type="button" class="mrg-bubble-btn is-speed" data-action="toggle-speed" title="배속">${uiState.battleSpeed}x</button>
        <button type="button" class="mrg-bubble-btn is-stop" data-role="stop-btn" data-action="stop-battle" style="display:${inBattle ? 'flex' : 'none'};">중단</button>
      </div>

      <div class="mrg-arena-boosters">${boostersHTML}</div>

      <div class="mrg-arena-bottom-float">
        ${overflowHTML}
        <div class="mrg-action-dock ${inBattle ? 'is-in-battle' : ''}" data-role="action-dock">
          <div class="mrg-summon-row">
            <button type="button" class="mrg-summon-btn is-melee" data-action="summon-branch" data-branch="melee" ${inBattle ? 'disabled' : ''}>
              <span class="mrg-summon-lbl">${svgIcon('sword', 18)} 근거리 뽑기</span>
              <small>${summonCostLabel}</small>
            </button>
            <button type="button" class="mrg-summon-btn is-ranged" data-action="summon-branch" data-branch="ranged" ${inBattle ? 'disabled' : ''}>
              <span class="mrg-summon-lbl">${svgIcon('bow', 18)} 원거리 뽑기</span>
              <small>${summonCostLabel}</small>
            </button>
          </div>
          <button type="button" class="mrg-fight-btn" data-action="start-battle" ${inBattle ? 'disabled' : ''}>
            ${inBattle ? '전투 진행 중...' : `${svgIcon('navBattle', 20)} 전투 시작!`}
          </button>
        </div>
      </div>
    </div>
  `;
}

export function renderBattleResultModalHTML(res) {
  if (res.victory) {
    return `
      <div class="mrg-modal-inner mrg-result-box">
        <div class="mrg-result-badge is-win">${svgIcon('crown', 22)} 승리!</div>
        <h3 class="mrg-modal-title">제${res.arena}경기장 ST.${res.stage} 클리어!</h3>
        ${res.bossCashReward > 0
          ? `<div class="mrg-reward-pill">${svgIcon('cash', 18)} 보스 최초 격파 보상 +${res.bossCashReward}C</div>`
          : `<p class="mrg-modal-sub">모든 영웅이 체력 100%로 기지에 복귀했어요.</p>`}
        <div class="mrg-modal-actions">
          <button type="button" class="mrg-btn-primary" data-action="battle-next">다음 스테이지</button>
          <button type="button" class="mrg-btn-secondary" data-action="close-modal">기지로</button>
        </div>
      </div>
    `;
  }

  return `
    <div class="mrg-modal-inner mrg-result-box">
      <div class="mrg-result-badge is-lose">아쉬워요!</div>
      <h3 class="mrg-modal-title">ST.${res.stage} 재도전해 볼까요?</h3>
      <p class="mrg-modal-sub">같은 영웅을 합체하거나 부스터를 사용하면 더 강해져요!</p>
      <div class="mrg-modal-actions">
        <button type="button" class="mrg-btn-primary" data-action="retry-battle">다시 도전</button>
        <button type="button" class="mrg-btn-secondary" data-action="close-modal">기지 정비</button>
      </div>
    </div>
  `;
}
