/**
 * merge-rpg/js/ui/merge-ui-battle.js
 * 안 A(3D 전투 로비 직행형) UI · 진형 슬롯 · 1판 부스터 · 전투 결과 모달
 */
import { GRADE_MAP, FORMATION_SLOTS } from '../data/merge-config.js';
import { HERO_MAP } from '../data/merge-heroes.js';
import { CONSUMABLES } from '../data/merge-catalog.js';
import { computeHeroStats } from '../core/merge-roster.js';
import { getStageInfo } from '../core/merge-battle-sim.js';
import { svgIcon, heroPortraitSvg } from './merge-ui-icons.js';

export function renderBattleTabHTML(state, uiState) {
  const stageNum = uiState.selectedStage || state.stage.current;
  const stInfo = getStageInfo(stageNum);
  const bossDone = Boolean(state.stage.bossRewardedStages[String(stInfo.stage)]);

  const partyHTML = FORMATION_SLOTS.map((slot) => {
    const hUid = state.party[slot.idx];
    const hero = hUid ? state.heroes.find((h) => h.uid === hUid) : null;
    const sel = uiState.selectedSwapSlot === slot.idx;
    if (!hero) {
      return `<button type="button" class="mrg-party-slot is-empty ${sel ? 'is-selected' : ''}" data-action="tap-slot" data-idx="${slot.idx}">
        <span class="mrg-slot-tag">${slot.label} (${slot.roleHint})</span>
        <span>+ 빈 자리</span>
      </button>`;
    }
    const meta = HERO_MAP[hero.heroId];
    const g = GRADE_MAP[hero.grade];
    const st = computeHeroStats(hero, state);
    return `<button type="button" class="mrg-party-slot ${sel ? 'is-selected' : ''}" style="border-color:${g.color}" data-action="tap-slot" data-idx="${slot.idx}">
      <span class="mrg-slot-tag">${slot.label}</span>
      ${heroPortraitSvg(hero.heroId, 44)}
      <strong class="mrg-p-name">${meta.name}</strong>
      <span class="mrg-p-sub" style="color:${g.color}">${g.name} Lv.${hero.level}</span>
      <span class="mrg-p-pow">${svgIcon('star', 11)} ${st.power}</span>
    </button>`;
  }).join('');

  const consHTML = Object.values(CONSUMABLES).map((c) => {
    const cnt = state.consumables[c.id] || 0;
    const active = state.selectedConsumable === c.id;
    return `<button type="button" class="mrg-cons-chip ${active ? 'is-active' : ''}" data-action="toggle-cons" data-id="${c.id}">
      <span>${c.name}</span><strong>${cnt}개</strong>
    </button>`;
  }).join('');

  return `
    <div class="mrg-stage-bar ${stInfo.isBoss ? 'is-boss' : ''}">
      <button type="button" class="mrg-stage-nav" data-action="stage-prev" ${stageNum <= 1 ? 'disabled' : ''}>◀</button>
      <div class="mrg-stage-title">
        <div class="mrg-stage-main">
          <strong>STAGE ${stInfo.stage}</strong>
          ${stInfo.isBoss ? '<span class="mrg-boss-badge">BOSS</span>' : ''}
        </div>
        <div class="mrg-stage-meta">
          ${stInfo.isBoss
            ? (bossDone ? '보스 최초 보상 수령 완료' : '최초 클리어 보상: 경험치 물약 +1')
            : `몬스터 ${stInfo.monsterCount}마리 · 권장 전투력 ${stInfo.recommendedPower.toLocaleString()}`}
        </div>
      </div>
      <button type="button" class="mrg-stage-nav" data-action="stage-next" ${stageNum >= state.stage.current ? 'disabled' : ''}>▶</button>
    </div>

    <div class="mrg-arena-wrap">
      <div class="mrg-arena-stage" data-role="arena-stage"></div>
      <div class="mrg-buff-pill" data-role="buff-pill">공격력 +25%</div>
      <div class="mrg-arena-tools">
        <button type="button" class="mrg-tool-btn" data-action="toggle-speed">${uiState.battleSpeed}x</button>
        <button type="button" class="mrg-tool-btn" data-action="auto-equip">자동장착</button>
      </div>
    </div>

    <div class="mrg-sec-head">
      <span>앞·중·뒤 진형 (바닥 발판이나 카드를 차례로 탭해 교체)</span>
    </div>
    <div class="mrg-party-grid">${partyHTML}</div>

    <div class="mrg-battle-ctrl">
      <div class="mrg-cons-row">
        <span class="mrg-cons-lbl">1판 부스터:</span>
        ${consHTML}
      </div>
      <button type="button" class="mrg-btn-start" data-action="start-battle">
        STAGE ${stInfo.stage} 전투 시작!
      </button>
    </div>
  `;
}

export function renderBattleResultModalHTML(res) {
  const rewardHTML = res.bossPotionReward > 0
    ? `<div class="mrg-reward-box">${svgIcon('potion', 18)} 보스 최초 클리어 보상: <strong>경험치 물약 +1 (20 EXP)</strong></div>`
    : `<p class="mrg-modal-sub">${res.victory ? '다음 스테이지가 열렸습니다.' : '진형을 바꾸거나 영웅·장비를 강화해 다시 도전해 보세요.'}</p>`;

  const lockHTML = res.lockedNow
    ? `<div class="mrg-warn-box">오늘 머지게임 이용시간이 끝나 전투 마무리 후 자동 저장·잠금되었습니다.</div>`
    : '';

  const actionsHTML = res.victory
    ? `<button type="button" class="mrg-btn-primary" data-action="battle-next">STAGE ${res.stage + 1} 준비</button>
       <button type="button" class="mrg-btn-secondary" data-action="close-modal">확인</button>`
    : `<button type="button" class="mrg-btn-primary" data-action="retry-battle">다시 도전</button>
       <button type="button" class="mrg-btn-secondary" data-action="goto-tab" data-tab="heroes">영웅 키우기</button>
       <button type="button" class="mrg-btn-secondary" data-action="goto-tab" data-tab="shop">장비 상점</button>`;

  return `
    <div class="mrg-result ${res.victory ? 'is-win' : 'is-lose'}">
      <h3>STAGE ${res.stage} ${res.victory ? '승리!' : '아쉬운 패배'}</h3>
      ${rewardHTML}
      ${lockHTML}
      <div class="mrg-modal-actions">${actionsHTML}</div>
    </div>
  `;
}
