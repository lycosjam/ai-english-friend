/**
 * merge-rpg/js/ui/merge-ui-battle.js
 * 미취학 아동 초직관 원스크린(Zero-Scroll) 3D 전투 로비 · 대형 출격 버튼
 */
import { GRADE_MAP, FORMATION_SLOTS } from '../data/merge-config.js?v=20261209g';
import { HERO_MAP } from '../data/merge-heroes.js?v=20261209g';
import { CONSUMABLES } from '../data/merge-catalog.js?v=20261209g';
import { getStageInfo } from '../core/merge-battle-sim.js?v=20261209g';
import { svgIcon, heroPortraitSvg, roleIconName } from './merge-ui-icons.js?v=20261209g';

const SLOT_COLORS = ['#ea580c', '#9333ea', '#0284c7'];
const SLOT_ICONS = ['shield', 'bolt', 'bow'];

export function renderBattleTabHTML(state, uiState) {
  const stageNum = uiState.selectedStage || state.stage.current;
  const stInfo = getStageInfo(stageNum);
  const bossDone = Boolean(state.stage.bossRewardedStages[String(stInfo.stage)]);

  // 보유량이 1개 이상인 부스터만 전장 좌하단에 반짝이는 방울로 표시 (0개일 때는 숨김)
  const ownedBoosters = Object.values(CONSUMABLES)
    .filter((c) => (state.consumables[c.id] || 0) > 0)
    .map((c) => {
      const cnt = state.consumables[c.id] || 0;
      const active = state.selectedConsumable === c.id;
      const ico = c.id === 'lightning_candy' ? 'bolt' : 'flame';
      return `<button type="button" class="mrg-bubble-btn ${active ? 'is-active' : ''}" data-action="toggle-cons" data-id="${c.id}" title="${c.name}">
        ${svgIcon(ico, 22)}
        <span class="mrg-bubble-cnt">${cnt}</span>
      </button>`;
    }).join('');

  // 콤팩트 3인 진형 독 (얼굴·등급색·역할 아이콘 중심)
  const partyHTML = FORMATION_SLOTS.map((slot, idx) => {
    const hUid = state.party[slot.idx];
    const hero = hUid ? state.heroes.find((h) => h.uid === hUid) : null;
    const sel = uiState.selectedSwapSlot === slot.idx;
    if (!hero) {
      return `<button type="button" class="mrg-slot-pill is-empty ${sel ? 'is-selected' : ''}" data-action="tap-slot" data-idx="${slot.idx}">
        <span class="mrg-slot-role-dot" style="background:${SLOT_COLORS[idx]}">${svgIcon(SLOT_ICONS[idx], 10)} ${slot.label}</span>
        <span>+ 빈 자리</span>
      </button>`;
    }
    const meta = HERO_MAP[hero.heroId];
    const g = GRADE_MAP[hero.grade];
    return `<button type="button" class="mrg-slot-pill ${sel ? 'is-selected' : ''}" style="border-color:${g.color}" data-action="tap-slot" data-idx="${slot.idx}">
      <span class="mrg-slot-role-dot" style="background:${SLOT_COLORS[idx]}">${svgIcon(roleIconName(meta.role), 10)} ${slot.label}</span>
      ${heroPortraitSvg(hero.heroId, 44)}
      <div class="mrg-slot-meta">
        <strong>${meta.name}</strong>
        <span style="color:${g.color}">Lv.${hero.level}</span>
      </div>
    </button>`;
  }).join('');

  return `
    <div class="mrg-stage-bar ${stInfo.isBoss ? 'is-boss' : ''}">
      <button type="button" class="mrg-stage-nav" data-action="stage-prev" ${stageNum <= 1 ? 'disabled' : ''}>◀</button>
      <div class="mrg-stage-center">
        ${stInfo.isBoss ? `<span class="mrg-boss-chip">${svgIcon('crown', 14)} BOSS</span>` : ''}
        <span class="mrg-stage-num">STAGE ${stInfo.stage}</span>
        <span class="mrg-stage-reward-chip">×${stInfo.monsterCount}</span>
        ${stInfo.isBoss && !bossDone ? `<span class="mrg-stage-reward-chip">${svgIcon('potion', 13)} +1</span>` : ''}
      </div>
      <button type="button" class="mrg-stage-nav" data-action="stage-next" ${stageNum >= state.stage.current ? 'disabled' : ''}>▶</button>
    </div>

    <div class="mrg-arena-wrap">
      <div class="mrg-arena-stage" data-role="arena-stage"></div>
      <div class="mrg-buff-pill" data-role="buff-pill">${svgIcon('flame', 13)} 공격력 UP!</div>
      <div class="mrg-arena-tools">
        <button type="button" class="mrg-bubble-btn is-speed" data-action="toggle-speed" title="배속">${uiState.battleSpeed}x</button>
        <button type="button" class="mrg-bubble-btn" data-action="auto-equip" title="최강 장비 자동장착">${svgIcon('sparkle', 20)}</button>
        <button type="button" class="mrg-bubble-btn is-stop" data-role="stop-btn" data-action="stop-battle" title="전투 중단" style="display:none;">중단</button>
      </div>
      ${ownedBoosters ? `<div class="mrg-arena-boosters">${ownedBoosters}</div>` : ''}
    </div>

    <div class="mrg-formation-dock">${partyHTML}</div>

    <button type="button" class="mrg-btn-start" data-action="start-battle">
      ${svgIcon('navBattle', 24)} <span>출격!</span>
    </button>
  `;
}

export function renderBattleResultModalHTML(res) {
  const rewardHTML = res.bossPotionReward > 0
    ? `<div class="mrg-reward-box">${svgIcon('potion', 22)} 보스 보상! <strong>물약 +1</strong></div>`
    : `<p class="mrg-modal-sub">${res.victory ? '멋지게 이겼어요! 다음 스테이지로 가자!' : '영웅을 키우거나 자리를 바꿔 다시 도전해요!'}</p>`;

  const lockHTML = res.lockedNow
    ? `<div class="mrg-warn-box">오늘 게임 시간이 끝나 자동 저장되었어요!</div>`
    : '';

  const actionsHTML = res.victory
    ? `<button type="button" class="mrg-btn-primary" data-action="battle-next">STAGE ${res.stage + 1} 가자!</button>
       <button type="button" class="mrg-btn-secondary" data-action="close-modal">확인</button>`
    : `<button type="button" class="mrg-btn-primary" data-action="retry-battle">다시 도전!</button>
       <button type="button" class="mrg-btn-secondary" data-action="goto-tab" data-tab="heroes">영웅 키우기</button>`;

  return `
    <div class="mrg-result ${res.victory ? 'is-win' : 'is-lose'}">
      <h3>${res.victory ? svgIcon('crown', 26) : ''} STAGE ${res.stage} ${res.victory ? '승리!' : '다시 도전!'}</h3>
      ${rewardHTML}
      ${lockHTML}
      <div class="mrg-modal-actions">${actionsHTML}</div>
    </div>
  `;
}
