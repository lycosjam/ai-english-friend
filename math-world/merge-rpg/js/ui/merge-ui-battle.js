/**
 * merge-rpg/js/ui/merge-ui-battle.js (v3.2)
 * 풀스크린 3D 아레나 + 내부 플로팅 상단 스테이지 바 / 하단 소환·출격 독
 */
import {
  CONSUMABLES, RULES, getTierBadgeText, getTierInfo,
  resolveArenaTheme, getArenaThemeMeta
} from '../data/merge-config.js?v=20261228b';
import { getHeroMeta } from '../data/merge-heroes.js?v=20261211f';
import { getBoardTotalPower, getUnitUpgradePreview } from '../core/merge-roster.js?v=20261228a';
import { getStageInfo } from '../core/merge-battle-sim.js?v=20261228b';
import { mergeStore } from '../core/merge-store.js?v=20261228b';
import { svgIcon, boosterIconName, heroPortraitSvg } from './merge-ui-icons.js?v=20261228a';

export function renderBattleTabHTML(state, uiState) {
  const arenaNum = state.arena || 1;
  const stageNum = uiState.selectedStage || state.stage.current || 1;
  const stInfo = getStageInfo(stageNum, arenaNum);
  const activeArenaId = resolveArenaTheme(uiState.theme, stInfo.arenaTheme);
  const arenaMeta = getArenaThemeMeta(activeArenaId);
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
    : `${arenaMeta.shortName} · ST.${stInfo.stage}`;

  return `
    <div class="mrg-arena-wrap">
      <div class="mrg-arena-stage" data-role="arena-stage"></div>

      <div class="mrg-unit-popover" data-role="unit-popover" aria-live="polite"></div>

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

      <button type="button"
              class="mrg-trash-zone ${inBattle ? 'is-hidden' : ''}"
              data-role="trash-zone"
              data-action="trash-hint"
              title="영웅을 여기로 끌어다 놓으면 투입 캐쉬를 돌려받아요"
              ${inBattle ? 'disabled' : ''}>
        <span class="mrg-trash-ico">${svgIcon('trash', 22)}</span>
        <span class="mrg-trash-lbl">휴지통</span>
      </button>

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

export function renderUnitPopoverHTML(unit, slotIdx, cash) {
  const preview = getUnitUpgradePreview(unit);
  if (!preview) return '';
  const curBadge = getTierBadgeText(preview.curTier, preview.curTranscend);
  const nextBadge = getTierBadgeText(preview.nextTier, preview.nextTranscend);
  const canAfford = cash >= preview.cost;
  const refund = Math.max(0, Math.floor(Number(unit.investedCash) || 0));
  const nextTierInfo = getTierInfo(preview.nextTier);

  return `
    <div class="mrg-pop-head">
      <span class="mrg-pop-cur">${preview.curMeta.name} <em>${curBadge}단계</em></span>
      <button type="button" class="mrg-pop-close" data-action="close-unit-popover" aria-label="닫기">×</button>
    </div>
    <div class="mrg-pop-next">
      <span class="mrg-pop-arrow">다음</span>
      <strong style="color:${nextTierInfo.color}">${preview.nextMeta.name} (${nextBadge}단계)</strong>
    </div>
    <div class="mrg-pop-cost ${canAfford ? '' : 'is-short'}">
      ${svgIcon('cash', 14)}
      <span>필요 캐쉬 <strong>${preview.cost.toLocaleString()}C</strong></span>
      ${canAfford ? '' : '<em class="mrg-pop-short-tag">부족</em>'}
    </div>
    <div class="mrg-pop-actions">
      <button type="button"
              class="mrg-pop-btn is-upgrade ${canAfford ? '' : 'is-insufficient'}"
              data-action="prompt-unit-upgrade"
              data-slot="${slotIdx}">
        ${svgIcon('arrowUp', 14)} 성장
      </button>
      <button type="button"
              class="mrg-pop-btn is-trash"
              data-action="prompt-unit-trash"
              data-slot="${slotIdx}"
              title="휴지통에 버리고 투입 캐쉬 반환">
        ${svgIcon('trash', 14)} ${refund > 0 ? `+${refund.toLocaleString()}C` : '버리기'}
      </button>
    </div>
  `;
}

export function renderUpgradeConfirmModalHTML(unit, slotIdx, cash) {
  const preview = getUnitUpgradePreview(unit);
  if (!preview) return '';
  const curBadge = getTierBadgeText(preview.curTier, preview.curTranscend);
  const nextBadge = getTierBadgeText(preview.nextTier, preview.nextTranscend);
  const curTierInfo = getTierInfo(preview.curTier);
  const nextTierInfo = getTierInfo(preview.nextTier);
  const powerDiff = preview.nextStats.power - preview.curStats.power;
  const remainCash = Math.max(0, cash - preview.cost);

  return `
    <div class="mrg-modal-inner mrg-result-box">
      <div class="mrg-confirm-badge is-upgrade">${svgIcon('sparkle', 16)} ${preview.isTranscend ? '초월 성장 확인' : '캐쉬 성장 확인'}</div>
      <div class="mrg-upgrade-compare">
        <div class="mrg-upgrade-unit">
          ${heroPortraitSvg(preview.curMeta.id, 62, false)}
          <span class="mrg-tier-pill" style="background:${curTierInfo.color}">${curBadge}단계</span>
          <strong>${preview.curMeta.name}</strong>
        </div>
        <div class="mrg-upgrade-arrow">➜</div>
        <div class="mrg-upgrade-unit is-next">
          ${heroPortraitSvg(preview.nextMeta.id, 62, false)}
          <span class="mrg-tier-pill" style="background:${nextTierInfo.color}">${nextBadge}단계</span>
          <strong style="color:${nextTierInfo.color}">${preview.nextMeta.name}</strong>
        </div>
      </div>
      <div class="mrg-confirm-stat">
        전투력 ${preview.curStats.power.toLocaleString()} → <strong>${preview.nextStats.power.toLocaleString()}</strong>
        <span class="mrg-stat-up">(+${powerDiff.toLocaleString()})</span>
      </div>
      <div class="mrg-confirm-cash-box">
        <div class="mrg-confirm-cash-row">
          <span>필요 캐쉬</span>
          <strong class="is-cost">${svgIcon('cash', 15)} -${preview.cost.toLocaleString()}C</strong>
        </div>
        <div class="mrg-confirm-cash-row is-sub">
          <span>성장 후 보유 캐쉬</span>
          <span>${cash.toLocaleString()}C → <strong>${remainCash.toLocaleString()}C</strong></span>
        </div>
      </div>
      <div class="mrg-modal-actions">
        <button type="button" class="mrg-btn-secondary" data-action="close-modal">취소</button>
        <button type="button" class="mrg-btn-primary" data-action="confirm-unit-upgrade" data-slot="${slotIdx}">
          ${preview.cost.toLocaleString()}C로 성장
        </button>
      </div>
    </div>
  `;
}

export function renderTrashConfirmModalHTML(unit, slotIdx) {
  const meta = getHeroMeta(unit.heroId);
  const badge = getTierBadgeText(unit.tier, unit.transcend || 0);
  const tierInfo = getTierInfo(unit.tier);
  const refund = Math.max(0, Math.floor(Number(unit.investedCash) || 0));

  return `
    <div class="mrg-modal-inner mrg-result-box">
      <div class="mrg-confirm-badge is-trash">${svgIcon('trash', 16)} 영웅 정리 (휴지통)</div>
      <div class="mrg-upgrade-unit" style="margin:2px 0;">
        ${heroPortraitSvg(meta.id, 72, false)}
        <span class="mrg-tier-pill" style="background:${tierInfo.color}">${badge}단계</span>
        <strong>${meta.name}</strong>
      </div>
      <div class="mrg-confirm-cash-box ${refund > 0 ? 'is-refund' : ''}">
        <div class="mrg-confirm-cash-row">
          <span>반환 캐쉬</span>
          <strong class="${refund > 0 ? 'is-gain' : ''}">${svgIcon('cash', 15)} +${refund.toLocaleString()}C</strong>
        </div>
        ${refund === 0
          ? '<p class="mrg-confirm-note">무료 소환권 또는 기본 지급으로 얻은 영웅은 반환 캐쉬가 0C예요.</p>'
          : '<p class="mrg-confirm-note">그동안 이 영웅을 성장시키는 데 쓴 캐쉬를 전액 돌려받아요.</p>'}
      </div>
      <p class="mrg-modal-sub">휴지통에 버린 영웅은 기지에서 사라지며 되돌릴 수 없어요.</p>
      <div class="mrg-modal-actions">
        <button type="button" class="mrg-btn-secondary" data-action="close-modal">취소</button>
        <button type="button" class="mrg-btn-danger" data-action="confirm-unit-trash" data-slot="${slotIdx}">
          ${refund > 0 ? `버리기 (+${refund.toLocaleString()}C)` : '영웅 버리기'}
        </button>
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
      <p class="mrg-modal-sub">같은 단계 영웅을 합체하거나 캐쉬로 성장시키면 더 강해져요!</p>
      <div class="mrg-modal-actions">
        <button type="button" class="mrg-btn-primary" data-action="retry-battle">다시 도전</button>
        <button type="button" class="mrg-btn-secondary" data-action="close-modal">기지 정비</button>
      </div>
    </div>
  `;
}
