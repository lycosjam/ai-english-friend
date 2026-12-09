/**
 * merge-rpg/js/ui/merge-ui-battle.js
 * 미취학 아동 초직관 원스크린 3D 전투 로비
 * - 3D 영웅 드래그앤드롭으로 앞/중/뒤 자리 교체
 * - 하단 캐릭터 이름/카드 탭으로 해당 자리 영웅·장비 즉시 변경
 */
import { GRADE_MAP, FORMATION_SLOTS, ROLES } from '../data/merge-config.js?v=20261209s';
import { HERO_MAP } from '../data/merge-heroes.js?v=20261209s';
import { CONSUMABLES, EQUIP_SLOTS, EQUIP_CATALOG_MAP, getEquipBonus } from '../data/merge-catalog.js?v=20261209s';
import { getStageInfo } from '../core/merge-battle-sim.js?v=20261209s';
import { sortHeroes, computeHeroStats } from '../core/merge-roster.js?v=20261209s';
import { findEquip } from '../core/merge-shop.js?v=20261209s';
import { svgIcon, gradeBadgeSvg, gradeIconTag, heroPortraitSvg, equipThumbSvg, roleIconName } from './merge-ui-icons.js?v=20261209s';

const SLOT_COLORS = ['#ea580c', '#9333ea', '#0284c7'];
const SLOT_ICONS = ['shield', 'bolt', 'bow'];

export function renderBattleTabHTML(state, uiState) {
  const arenaNum = state.arena || 1;
  const stageNum = uiState.selectedStage || state.stage.current;
  const stInfo = getStageInfo(stageNum, arenaNum);
  const bossKey = arenaNum > 1 ? `${arenaNum}-${stInfo.stage}` : String(stInfo.stage);
  const bossDone = Boolean(state.stage.bossRewardedStages[bossKey]);

  const ownedBoosters = Object.values(CONSUMABLES)
    .map((c) => {
      const cnt = state.consumables[c.id] || 0;
      const active = state.selectedConsumable === c.id && cnt > 0;
      const ico = c.id === 'lightning_candy' ? 'bolt' : 'flame';
      const shortLbl = c.id === 'lightning_candy' ? '사탕' : '힘물약';
      return `<button type="button" class="mrg-bubble-btn is-booster ${cnt > 0 ? 'is-ready' : 'is-empty'} ${active ? 'is-active' : ''}" data-action="toggle-cons" data-id="${c.id}" title="${c.name} (${c.desc})">
        ${svgIcon(ico, 20)}
        <span class="mrg-bubble-lbl">${shortLbl}</span>
        <span class="mrg-bubble-cnt">${cnt}</span>
      </button>`;
    }).join('');

  // 하단 3슬롯 카드 — 탭하면 영웅/장비 즉시 교체 모달 오픈
  const partyHTML = FORMATION_SLOTS.map((slot, idx) => {
    const hUid = state.party[slot.idx];
    const hero = hUid ? state.heroes.find((h) => h.uid === hUid) : null;
    const sel = uiState.selectedSwapSlot === slot.idx;
    if (!hero) {
      return `<button type="button" class="mrg-slot-pill is-empty ${sel ? 'is-selected' : ''}" data-action="open-slot-edit" data-idx="${slot.idx}">
        <span class="mrg-slot-role-dot" style="background:${SLOT_COLORS[idx]}">${svgIcon(SLOT_ICONS[idx], 10)} ${slot.label}</span>
        <span>+ 영웅 넣기</span>
      </button>`;
    }
    const meta = HERO_MAP[hero.heroId];
    const g = GRADE_MAP[hero.grade];
    return `<button type="button" class="mrg-slot-pill ${sel ? 'is-selected' : ''}" style="border-color:${g.color}" data-action="open-slot-edit" data-idx="${slot.idx}">
      <span class="mrg-slot-role-dot" style="background:${SLOT_COLORS[idx]}">${svgIcon(roleIconName(meta.role), 10)} ${slot.label}</span>
      ${heroPortraitSvg(hero.heroId, 42)}
      <div class="mrg-slot-meta">
        <div class="mrg-slot-name-row">${gradeBadgeSvg(hero.grade, 13)}<strong>${meta.name}</strong></div>
        <span style="color:${g.color}">${g.name} · Lv.${hero.level}</span>
      </div>
    </button>`;
  }).join('');

  return `
    <div class="mrg-stage-bar ${stInfo.isBoss ? 'is-boss' : ''}">
      <button type="button" class="mrg-stage-nav" data-action="stage-prev" ${stageNum <= 1 ? 'disabled' : ''}>◀</button>
      <div class="mrg-stage-center">
        ${stInfo.isBoss ? `<span class="mrg-boss-chip">${svgIcon('crown', 14)} BOSS</span>` : ''}
        <span class="mrg-stage-num">제${arenaNum}경기장 · ST.${stInfo.stage}</span>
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
        <button type="button" class="mrg-bubble-btn" data-action="auto-party" title="최강 유닛 자동장착">${svgIcon('autoParty', 20)}<span class="mrg-bubble-lbl">유닛</span></button>
        <button type="button" class="mrg-bubble-btn" data-action="auto-equip" title="최강 장비 자동장착">${svgIcon('sparkle', 18)}<span class="mrg-bubble-lbl">장비</span></button>
        <button type="button" class="mrg-bubble-btn is-stop" data-role="stop-btn" data-action="stop-battle" title="전투 중단" style="display:none;">중단</button>
      </div>
      <div class="mrg-arena-boosters">${ownedBoosters}</div>
    </div>

    <div class="mrg-formation-dock">${partyHTML}</div>

    <button type="button" class="mrg-btn-start" data-action="start-battle">
      ${svgIcon('navBattle', 24)} <span>출격!</span>
    </button>
  `;
}

/**
 * 전투 하단 캐릭터 카드 탭 시 열리는 [영웅 · 장비 즉시 변경] 모달
 */
export function renderSlotEditModalHTML(state, slotIdx) {
  const slot = FORMATION_SLOTS[slotIdx] || FORMATION_SLOTS[0];
  const hUid = state.party[slotIdx];
  const hero = hUid ? state.heroes.find((h) => h.uid === hUid) : null;
  if (!hero) return renderSlotHeroPickerModalHTML(state, slotIdx);

  const meta = HERO_MAP[hero.heroId];
  const g = GRADE_MAP[hero.grade];
  const st = computeHeroStats(hero, state);

  const eqRows = ['weapon', 'armor', 'helm'].map((eqSlot) => {
    const sl = EQUIP_SLOTS[eqSlot];
    const eq = hero.equips && hero.equips[eqSlot] ? findEquip(hero.equips[eqSlot]) : null;
    const thumb = eq
      ? equipThumbSvg(eq.catalogKey, 36)
      : `<span class="mrg-art-wrap" style="width:36px;height:36px;background:#f1f5f9;border:1.5px dashed #cbd5e1;">${svgIcon(eqSlot === 'weapon' ? 'sword' : (eqSlot === 'armor' ? 'shield' : 'helm'), 18)}</span>`;
    const txt = eq ? `${EQUIP_CATALOG_MAP[eq.catalogKey].name}${sl.upgradeable ? ` Lv.${eq.level}` : ''} (+${Math.round(getEquipBonus(eq) * 100)}%)` : '비어 있음';
    return `<div class="mrg-eq-row">
      <div class="mrg-item-left">${thumb}<span><strong>${sl.name}</strong> · ${txt}</span></div>
      <button type="button" class="mrg-mini-btn is-primary" data-action="open-equip-picker" data-hero="${hero.uid}" data-slot="${eqSlot}" data-return-slot="${slotIdx}">바꾸기</button>
    </div>`;
  }).join('');

  return `
    <div class="mrg-hm-head">
      ${heroPortraitSvg(hero.heroId, 66)}
      <div class="mrg-hm-title">
        <div class="mrg-tag-row">
          <span class="mrg-soft-tag" style="background:${SLOT_COLORS[slotIdx]};color:#fff;">${slot.label} 자리</span>
          ${gradeIconTag(hero.grade)}
          <span class="mrg-soft-tag">Lv.${hero.level}</span>
        </div>
        <h3>${meta.name}</h3>
        <p>전투력 <strong>${st.power.toLocaleString()}</strong> · 체력 ${st.maxHp.toLocaleString()} · 공격 ${st.atk.toLocaleString()}</p>
      </div>
    </div>

    <div class="mrg-btn-row" style="margin-bottom:10px;">
      <button type="button" class="mrg-mini-btn is-primary" style="flex:1;" data-action="open-slot-hero-picker" data-idx="${slotIdx}">영웅 바꾸기</button>
      <button type="button" class="mrg-mini-btn is-accent" data-action="open-hero" data-uid="${hero.uid}">물약 · 상세</button>
      <button type="button" class="mrg-mini-btn is-danger" data-action="remove-party" data-slot="${slotIdx}">빼기</button>
    </div>

    <div class="mrg-shop-sec"><h4>장비 바꾸기</h4>${eqRows}</div>
    <p class="mrg-modal-sub" style="margin-bottom:0;">💡 3D 전장에서 영웅을 손가락으로 끌면 앞·중·뒤 위치를 바로 바꿀 수 있어요!</p>
    <div class="mrg-modal-actions">
      <button type="button" class="mrg-btn-secondary" data-action="close-modal">닫기</button>
    </div>
  `;
}

/**
 * 특정 자리(앞/중/뒤)에 배치할 보유 영웅 선택 모달
 */
export function renderSlotHeroPickerModalHTML(state, slotIdx) {
  const slot = FORMATION_SLOTS[slotIdx] || FORMATION_SLOTS[0];
  const sorted = sortHeroes(state.heroes, state);
  const currentUid = state.party[slotIdx];

  const rows = sorted.map((h) => {
    const meta = HERO_MAP[h.heroId];
    const g = GRADE_MAP[h.grade];
    const role = ROLES[meta.role];
    const st = computeHeroStats(h, state);
    const pIdx = state.party.indexOf(h.uid);
    const isHere = h.uid === currentUid;
    const posTag = pIdx !== -1 ? ` (${['앞줄', '중간', '뒷줄'][pIdx]})` : '';

    return `<div class="mrg-picker-row">
      <div class="mrg-item-left">
        ${heroPortraitSvg(h.heroId, 44)}
        <div>
          <div class="mrg-tag-row" style="margin-bottom:2px;">
            ${gradeIconTag(h.grade)}
            <strong>${meta.name}</strong>
            <span style="color:${g.color};font-weight:900;">Lv.${h.level}</span>
          </div>
          <small>${svgIcon(roleIconName(meta.role), 11)} ${role.name} · 전투력 ${st.power.toLocaleString()}${posTag}</small>
        </div>
      </div>
      ${isHere
        ? '<span class="mrg-max-tag">출전 중</span>'
        : `<button type="button" class="mrg-mini-btn is-primary" data-action="pick-slot-hero" data-idx="${slotIdx}" data-uid="${h.uid}">${pIdx !== -1 ? '자리교체' : '배치'}</button>`}
    </div>`;
  }).join('');

  return `
    <h3>${slot.label} 영웅 고르기</h3>
    <div class="mrg-picker-list">${rows || '<div class="mrg-empty-box">보유 영웅이 없어요.</div>'}</div>
    <div class="mrg-modal-actions">
      <button type="button" class="mrg-btn-secondary" data-action="close-modal">닫기</button>
    </div>
  `;
}

export function renderBattleResultModalHTML(res) {
  const arenaNum = res.arena || 1;
  const arenaHTML = res.arenaAdvanced
    ? `<div class="mrg-reward-box">${svgIcon('crown', 22)} 제${arenaNum}경기장 100스테이지 정복! <strong>제${res.nextArena}경기장</strong> 개방!</div>`
    : '';

  const rewardHTML = res.bossPotionReward > 0
    ? `<div class="mrg-reward-box">${svgIcon('potion', 22)} 보스 보상! <strong>물약 +1</strong></div>`
    : (!res.arenaAdvanced ? `<p class="mrg-modal-sub">${res.victory ? '멋지게 이겼어요! 다음 스테이지로 가자!' : '영웅을 키우거나 자리를 바꿔 다시 도전해요!'}</p>` : '');

  const lockHTML = res.lockedNow
    ? `<div class="mrg-warn-box">오늘 게임 시간이 끝나 자동 저장되었어요!</div>`
    : '';

  const nextLabel = res.arenaAdvanced
    ? `제${res.nextArena}경기장 ST.1 가자!`
    : `제${arenaNum}경기장 ST.${res.stage + 1} 가자!`;

  const actionsHTML = res.victory
    ? `<button type="button" class="mrg-btn-primary" data-action="battle-next">${nextLabel}</button>
       <button type="button" class="mrg-btn-secondary" data-action="close-modal">확인</button>`
    : `<button type="button" class="mrg-btn-primary" data-action="retry-battle">다시 도전!</button>
       <button type="button" class="mrg-btn-secondary" data-action="goto-tab" data-tab="heroes">대기실 가기</button>`;

  return `
    <div class="mrg-result ${res.victory ? 'is-win' : 'is-lose'}">
      <h3>${res.victory ? svgIcon('crown', 26) : ''} 제${arenaNum}경기장 ST.${res.stage} ${res.victory ? '승리!' : '다시 도전!'}</h3>
      ${arenaHTML}
      ${rewardHTML}
      ${lockHTML}
      <div class="mrg-modal-actions">${actionsHTML}</div>
    </div>
  `;
}
