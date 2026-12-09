/**
 * merge-rpg/js/ui/merge-ui-heroes.js
 * 미취학 직관 영웅 보관함 · 별 5개 레벨 표시 · 육성 · Lv.5 합체소 · 2단계 보호 확인
 */
import {
  GRADES, GRADE_MAP, ROLES, SKILLS, WORLDS,
  getExpNeededForNextLevel, getNextGrade
} from '../data/merge-config.js';
import { HERO_MAP } from '../data/merge-heroes.js';
import { EQUIP_SLOTS, EQUIP_CATALOG_MAP, getEquipBonus } from '../data/merge-catalog.js';
import {
  findHero, sortHeroes, computeHeroStats,
  getMergeReadyGrades, canUseAsMaterial, getFeedExpValue
} from '../core/merge-roster.js';
import { findEquip } from '../core/merge-shop.js';
import { svgIcon, heroPortraitSvg, equipThumbSvg, renderLevelStars, roleIconName } from './merge-ui-icons.js';

export function renderHeroesTabHTML(state, heroFilter) {
  const ready = getMergeReadyGrades();
  const sorted = sortHeroes(state.heroes, state);
  const list = heroFilter === 'all' ? sorted : sorted.filter((h) => h.grade === heroFilter);

  const banner = ready.length > 0
    ? `<div class="mrg-merge-alert">
        <div>
          <strong>합체할 수 있어요!</strong>
          <span>${ready.map((m) => `${m.grade.name} ★5 (${m.heroes.length}명)`).join(', ')}</span>
        </div>
        <button type="button" class="mrg-btn-merge" data-action="open-merge">${svgIcon('navMerge', 18)} 합체!</button>
      </div>`
    : `<div class="mrg-merge-subtle">
        <span>★5 영웅 2명 → 더 강한 영웅 합체!</span>
        <button type="button" class="mrg-mini-btn is-accent" data-action="open-merge">합체소</button>
      </div>`;

  const filters = [
    `<button type="button" class="mrg-filter-pill ${heroFilter === 'all' ? 'is-active' : ''}" data-action="filter-hero" data-grade="all">전체 ${state.heroes.length}</button>`,
    ...GRADES.map((g) => {
      const cnt = state.heroes.filter((h) => h.grade === g.id).length;
      if (cnt === 0 && heroFilter !== g.id) return '';
      return `<button type="button" class="mrg-filter-pill ${heroFilter === g.id ? 'is-active' : ''}" data-action="filter-hero" data-grade="${g.id}">${g.name} ${cnt}</button>`;
    })
  ].join('');

  const cards = list.map((h) => {
    const meta = HERO_MAP[h.heroId];
    const g = GRADE_MAP[h.grade];
    const st = computeHeroStats(h, state);
    const pIdx = state.party.indexOf(h.uid);
    return `<div class="mrg-hero-card" style="border-color:${g.color}" data-action="open-hero" data-uid="${h.uid}">
      <div class="mrg-hc-top">
        <span class="mrg-grade-tag" style="background:${g.color}">${g.name}</span>
        ${pIdx !== -1 ? `<span class="mrg-party-tag">${['앞', '중', '뒤'][pIdx]}</span>` : ''}
        ${h.locked ? svgIcon('lock', 13) : ''}
      </div>
      ${heroPortraitSvg(h.heroId, 58)}
      <strong class="mrg-hc-name">${meta.name}</strong>
      ${renderLevelStars(h.level, g.maxLevel)}
      <div class="mrg-hc-pow">${svgIcon('star', 11)} ${st.power}</div>
    </div>`;
  }).join('');

  return `${banner}<div class="mrg-filter-row">${filters}</div><div class="mrg-card-grid">${cards || '<div class="mrg-empty-box">영웅을 뽑아 보세요!</div>'}</div>`;
}

export function renderHeroDetailModalHTML(state, heroUid) {
  const h = findHero(heroUid);
  if (!h) return '';
  const meta = HERO_MAP[h.heroId];
  const g = GRADE_MAP[h.grade];
  const role = ROLES[meta.role];
  const st = computeHeroStats(h, state);
  const needExp = getExpNeededForNextLevel(h.grade, h.level);
  const isMax = h.level >= g.maxLevel;
  const pIdx = state.party.indexOf(h.uid);
  const feedCnt = state.heroes.filter((x) => x.uid !== h.uid && canUseAsMaterial(x, 'feed').ok).length;

  const eqRows = ['weapon', 'armor', 'helm'].map((slot) => {
    const sl = EQUIP_SLOTS[slot];
    const eq = h.equips && h.equips[slot] ? findEquip(h.equips[slot]) : null;
    const thumb = eq ? equipThumbSvg(eq.catalogKey, 34) : `<span class="mrg-art-wrap" style="width:34px;height:34px;background:#f1f5f9;border:1.5px dashed #cbd5e1;">${svgIcon(slot === 'weapon' ? 'sword' : (slot === 'armor' ? 'shield' : 'helm'), 18)}</span>`;
    const txt = eq ? `${EQUIP_CATALOG_MAP[eq.catalogKey].name}${sl.upgradeable ? ` Lv.${eq.level}` : ''} (+${Math.round(getEquipBonus(eq) * 100)}%)` : '비어 있음';
    return `<div class="mrg-eq-row">
      <div class="mrg-item-left">${thumb}<span><strong>${sl.name}</strong> · ${txt}</span></div>
      <button type="button" class="mrg-mini-btn" data-action="open-equip-picker" data-hero="${h.uid}" data-slot="${slot}">바꾸기</button>
    </div>`;
  }).join('');

  return `
    <div class="mrg-hm-head">
      ${heroPortraitSvg(h.heroId, 68)}
      <div class="mrg-hm-title">
        <div class="mrg-tag-row">
          <span class="mrg-grade-tag" style="background:${g.color}">${g.name}</span>
          <span class="mrg-soft-tag">${svgIcon(roleIconName(meta.role), 12)} ${role.name}</span>
          <span class="mrg-soft-tag">${WORLDS[meta.world].short}</span>
        </div>
        <h3>${meta.name} <small>Lv.${h.level}/${g.maxLevel}</small></h3>
        <p>${meta.skill ? `${SKILLS[meta.skill].name}: ${SKILLS[meta.skill].desc}` : meta.skillTitle}</p>
      </div>
      <button type="button" class="mrg-lock-btn ${h.locked ? 'is-locked' : ''}" data-action="toggle-lock" data-uid="${h.uid}">
        ${svgIcon(h.locked ? 'lock' : 'unlock', 20)}
      </button>
    </div>

    <div class="mrg-stat-grid">
      <div><span>체력</span><strong>${st.maxHp.toLocaleString()}</strong></div>
      <div><span>공격력</span><strong>${st.atk.toLocaleString()}</strong></div>
      <div><span>전투력</span><strong>${st.power.toLocaleString()}</strong></div>
    </div>

    <div class="mrg-exp-box">
      <div class="mrg-exp-top">
        <span>레벨업 ${isMax ? 'MAX!' : `${h.exp} / ${needExp}`}</span>
        <span>${svgIcon('potion', 14)} ${state.potions}개</span>
      </div>
      <div class="mrg-exp-bar"><div style="width:${isMax ? 100 : Math.min(100, Math.round((h.exp / needExp) * 100))}%"></div></div>
      <div class="mrg-btn-row">
        <button type="button" class="mrg-mini-btn is-primary" data-action="use-potion" data-uid="${h.uid}" data-count="1" ${isMax || state.potions < 1 ? 'disabled' : ''}>물약 1개</button>
        <button type="button" class="mrg-mini-btn is-accent" data-action="use-potion" data-uid="${h.uid}" data-count="99" ${isMax || state.potions < 1 ? 'disabled' : ''}>최대 먹이기</button>
        <button type="button" class="mrg-mini-btn" data-action="open-feed" data-uid="${h.uid}" ${isMax || feedCnt === 0 ? 'disabled' : ''}>영웅 재료(${feedCnt})</button>
      </div>
    </div>

    <div class="mrg-btn-row" style="margin-bottom:10px;font-size:12px;font-weight:900">
      <span>출전:</span>
      ${[0, 1, 2].map((i) => `<button type="button" class="mrg-mini-btn ${pIdx === i ? 'is-primary' : ''}" data-action="assign-party" data-uid="${h.uid}" data-slot="${i}">${['앞줄', '중간', '뒷줄'][i]}</button>`).join('')}
      ${pIdx !== -1 ? `<button type="button" class="mrg-mini-btn is-danger" data-action="remove-party" data-slot="${pIdx}">빼기</button>` : ''}
    </div>

    <div class="mrg-shop-sec"><h4>장비</h4>${eqRows}</div>
    <div class="mrg-modal-actions"><button type="button" class="mrg-btn-secondary" data-action="close-modal">닫기</button></div>
  `;
}

export function renderEquipPickerModalHTML(state, heroUid, slot) {
  const sl = EQUIP_SLOTS[slot];
  const list = state.equipments.filter((e) => e.slot === slot).sort((a, b) => getEquipBonus(b) - getEquipBonus(a));
  const rows = list.map((eq) => {
    const cat = EQUIP_CATALOG_MAP[eq.catalogKey];
    const g = GRADE_MAP[eq.grade];
    const owner = eq.equippedBy ? state.heroes.find((x) => x.uid === eq.equippedBy) : null;
    const isHere = eq.equippedBy === heroUid;
    return `<div class="mrg-picker-row">
      <div class="mrg-item-left">
        ${equipThumbSvg(eq.catalogKey, 40)}
        <div>
          <strong style="color:${g.color}">${cat.name}${sl.upgradeable ? ` Lv.${eq.level}` : ''}</strong><br/>
          <small>${sl.statLabel} +${Math.round(getEquipBonus(eq) * 100)}% ${owner && !isHere ? `(${HERO_MAP[owner.heroId].name}→이동)` : ''}</small>
        </div>
      </div>
      ${isHere
        ? `<button type="button" class="mrg-mini-btn is-danger" data-action="do-unequip" data-hero="${heroUid}" data-slot="${slot}">벗기</button>`
        : `<button type="button" class="mrg-mini-btn is-primary" data-action="do-equip" data-hero="${heroUid}" data-eq="${eq.uid}">입기</button>`}
    </div>`;
  }).join('');

  return `
    <h3>${sl.name} 고르기</h3>
    <div class="mrg-picker-list">${rows || '<div class="mrg-empty-box">상점에서 장비를 사 오세요!</div>'}</div>
    <div class="mrg-modal-actions"><button type="button" class="mrg-btn-secondary" data-action="open-hero" data-uid="${heroUid}">뒤로</button></div>
  `;
}

export function renderFeedModalHTML(state, targetUid) {
  const target = findHero(targetUid);
  if (!target) return '';
  const list = state.heroes
    .filter((h) => h.uid !== targetUid && canUseAsMaterial(h, 'feed').ok)
    .sort((a, b) => GRADE_MAP[a.grade].order - GRADE_MAP[b.grade].order);

  const rows = list.map((m) => {
    const meta = HERO_MAP[m.heroId];
    const g = GRADE_MAP[m.grade];
    return `<label class="mrg-feed-row">
      <input type="checkbox" class="mrg-feed-chk" value="${m.uid}" />
      ${heroPortraitSvg(m.heroId, 42)}
      <div>
        <strong>${meta.name} <span style="color:${g.color}">(${g.name} Lv.${m.level})</span></strong><br/>
        <small>+${getFeedExpValue(m)} EXP</small>
      </div>
    </label>`;
  }).join('');

  return `
    <h3>${HERO_MAP[target.heroId].name} 키우기</h3>
    <div class="mrg-picker-list">${rows || '<div class="mrg-empty-box">남는 영웅이 없어요.</div>'}</div>
    <div class="mrg-modal-actions">
      <button type="button" class="mrg-btn-primary" data-action="confirm-feed" data-uid="${targetUid}">먹이기!</button>
      <button type="button" class="mrg-btn-secondary" data-action="open-hero" data-uid="${targetUid}">취소</button>
    </div>
  `;
}

export function renderMergeModalHTML(state, pickA, pickB) {
  const candidates = state.heroes
    .filter((h) => canUseAsMaterial(h, 'merge').ok)
    .sort((a, b) => GRADE_MAP[b.grade].order - GRADE_MAP[a.grade].order);
  const hA = pickA ? findHero(pickA) : null;
  const hB = pickB ? findHero(pickB) : null;
  const canExec = Boolean(hA && hB && hA.grade === hB.grade);
  const nextG = canExec ? getNextGrade(hA.grade) : null;

  const grid = candidates.map((h) => {
    const meta = HERO_MAP[h.heroId];
    const g = GRADE_MAP[h.grade];
    const picked = h.uid === pickA || h.uid === pickB;
    const disabled = Boolean(hA && !picked && h.grade !== hA.grade);
    return `<button type="button" class="mrg-merge-pick ${picked ? 'is-picked' : ''}" style="border-color:${g.color}" data-action="pick-merge" data-uid="${h.uid}" ${disabled ? 'disabled' : ''}>
      ${heroPortraitSvg(h.heroId, 48)}
      <strong>${meta.name}</strong>
      <span style="color:${g.color}">${g.name} ★5</span>
    </button>`;
  }).join('');

  return `
    <h3>${svgIcon('navMerge', 20)} 영웅 합체!</h3>
    <div class="mrg-merge-stage">
      <div class="mrg-ms-slot">${hA ? `${heroPortraitSvg(hA.heroId, 48)}<span>${HERO_MAP[hA.heroId].name}</span>` : '<span>1번 영웅</span>'}</div>
      <strong>+</strong>
      <div class="mrg-ms-slot">${hB ? `${heroPortraitSvg(hB.heroId, 48)}<span>${HERO_MAP[hB.heroId].name}</span>` : '<span>2번 영웅</span>'}</div>
      <strong>→</strong>
      <div class="mrg-ms-slot" style="${nextG ? `border-color:${nextG.color};background:${nextG.bg}` : ''}">
        ${svgIcon('sparkle', 24)}
        <span>${nextG ? `${nextG.name}!` : '???'}</span>
      </div>
    </div>
    <div class="mrg-card-grid" style="max-height:215px;overflow-y:auto">${grid || '<div class="mrg-empty-box" style="grid-column:1/-1">★5(Lv.5) 만들고 출전 해제한 영웅 2명이 필요해요!</div>'}</div>
    <div class="mrg-modal-actions">
      <button type="button" class="mrg-btn-primary" data-action="ask-merge-confirm" ${canExec ? '' : 'disabled'}>합체하기!</button>
      <button type="button" class="mrg-btn-secondary" data-action="close-modal">닫기</button>
    </div>
  `;
}

export function renderMergeConfirmHTML(uidA, uidB) {
  const hA = findHero(uidA);
  const hB = findHero(uidB);
  if (!hA || !hB) return '';
  const nextG = getNextGrade(hA.grade);
  return `
    <h3>정말 합체할까요?</h3>
    <p class="mrg-modal-sub">두 영웅이 합쳐져 <strong style="color:${nextG.color}">${nextG.name}</strong> 영웅이 탄생해요!</p>
    <div class="mrg-confirm-pair">
      <div>${heroPortraitSvg(hA.heroId, 58)}<strong>${HERO_MAP[hA.heroId].name}</strong></div>
      <div>${heroPortraitSvg(hB.heroId, 58)}<strong>${HERO_MAP[hB.heroId].name}</strong></div>
    </div>
    <div class="mrg-modal-actions">
      <button type="button" class="mrg-btn-primary" data-action="exec-merge">합체 변신!</button>
      <button type="button" class="mrg-btn-secondary" data-action="open-merge">다시 고르기</button>
    </div>
  `;
}

export function renderMergeResultHTML(res) {
  const g = GRADE_MAP[res.meta.grade];
  return `
    <div class="mrg-result is-win">
      <h3>${svgIcon('crown', 24)} 합체 대성공!</h3>
      <div class="mrg-cinema-hero" data-animate="cinema">
        ${heroPortraitSvg(res.meta.id, 94)}
        <strong style="color:${g.color};font-size:19px">[${g.name}] ${res.meta.name}</strong>
        <span style="font-weight:800">${res.isNew ? '도감 새 영웅 등장!' : '더 강해졌어요!'}</span>
        ${res.returnedEquips.length > 0 ? `<small>끼고 있던 장비 ${res.returnedEquips.length}개는 가방에 안전 보관!</small>` : ''}
      </div>
      <div class="mrg-modal-actions">
        <button type="button" class="mrg-btn-primary" data-action="open-hero" data-uid="${res.instance.uid}">영웅 보기</button>
        <button type="button" class="mrg-btn-secondary" data-action="close-modal">신난다!</button>
      </div>
    </div>
  `;
}
