/**
 * merge-rpg/js/ui/merge-ui-heroes.js
 * 영웅 보관함 · 상세 육성 모달 · 재료 먹이기 · Lv.5 합성 · 2단계 확인 및 합체 시네마틱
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
import { svgIcon, heroPortraitSvg } from './merge-ui-icons.js';

export function renderHeroesTabHTML(state, heroFilter) {
  const ready = getMergeReadyGrades();
  const sorted = sortHeroes(state.heroes, state);
  const list = heroFilter === 'all' ? sorted : sorted.filter((h) => h.grade === heroFilter);

  const banner = ready.length > 0
    ? `<div class="mrg-merge-alert">
        <div>
          <strong>합체 가능!</strong>
          <span>${ready.map((m) => `${m.grade.name} Lv.5 (${m.heroes.length}명)`).join(', ')}</span>
        </div>
        <button type="button" class="mrg-btn-merge" data-action="open-merge">${svgIcon('merge', 15)} 합체하기</button>
      </div>`
    : `<div class="mrg-merge-subtle">
        <span>같은 등급 Lv.5 영웅 2명을 합체하면 상위 등급 Lv.1이 탄생합니다.</span>
        <button type="button" class="mrg-mini-btn" data-action="open-merge">합체소</button>
      </div>`;

  const filters = [
    `<button type="button" class="mrg-filter-pill ${heroFilter === 'all' ? 'is-active' : ''}" data-action="filter-hero" data-grade="all">전체(${state.heroes.length})</button>`,
    ...GRADES.map((g) => {
      const cnt = state.heroes.filter((h) => h.grade === g.id).length;
      return `<button type="button" class="mrg-filter-pill ${heroFilter === g.id ? 'is-active' : ''}" data-action="filter-hero" data-grade="${g.id}">${g.name}(${cnt})</button>`;
    })
  ].join('');

  const cards = list.map((h) => {
    const meta = HERO_MAP[h.heroId];
    const g = GRADE_MAP[h.grade];
    const st = computeHeroStats(h, state);
    const pIdx = state.party.indexOf(h.uid);
    const eqCnt = ['weapon', 'armor', 'helm'].filter((sl) => h.equips && h.equips[sl]).length;
    return `<div class="mrg-hero-card" style="border-color:${g.color}" data-action="open-hero" data-uid="${h.uid}">
      <div class="mrg-hc-top">
        <span class="mrg-grade-tag" style="background:${g.color}">${g.name}</span>
        ${pIdx !== -1 ? `<span class="mrg-party-tag">${['앞', '중', '뒤'][pIdx]}</span>` : ''}
        ${h.locked ? svgIcon('lock', 12) : ''}
      </div>
      ${heroPortraitSvg(h.heroId, 50)}
      <strong class="mrg-hc-name">${meta.name}</strong>
      <div class="mrg-hc-meta">Lv.${h.level}/${g.maxLevel} · ${ROLES[meta.role].name}</div>
      <div class="mrg-hc-pow">${svgIcon('star', 11)} ${st.power}${eqCnt > 0 ? `<small>장비${eqCnt}</small>` : ''}</div>
    </div>`;
  }).join('');

  return `${banner}<div class="mrg-filter-row">${filters}</div><div class="mrg-card-grid">${cards || '<div class="mrg-empty-box">해당 등급 영웅이 없습니다.</div>'}</div>`;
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
    const txt = eq ? `${EQUIP_CATALOG_MAP[eq.catalogKey].name}${sl.upgradeable ? ` Lv.${eq.level}` : ''} (+${Math.round(getEquipBonus(eq) * 100)}%)` : '미장착';
    return `<div class="mrg-eq-row">
      <span><strong>${sl.name}</strong>: ${txt}</span>
      <button type="button" class="mrg-mini-btn" data-action="open-equip-picker" data-hero="${h.uid}" data-slot="${slot}">변경</button>
    </div>`;
  }).join('');

  return `
    <div class="mrg-hm-head">
      ${heroPortraitSvg(h.heroId, 62)}
      <div class="mrg-hm-title">
        <div class="mrg-tag-row">
          <span class="mrg-grade-tag" style="background:${g.color}">${g.name}</span>
          <span class="mrg-soft-tag">${WORLDS[meta.world].short}</span>
          <span class="mrg-soft-tag">${role.name}</span>
        </div>
        <h3>${meta.name} <small>Lv.${h.level}/${g.maxLevel}</small></h3>
        <p>${meta.skill ? `${SKILLS[meta.skill].name}: ${SKILLS[meta.skill].desc}` : meta.skillTitle}</p>
      </div>
      <button type="button" class="mrg-lock-btn ${h.locked ? 'is-locked' : ''}" data-action="toggle-lock" data-uid="${h.uid}">
        ${svgIcon(h.locked ? 'lock' : 'unlock', 18)}
      </button>
    </div>

    <div class="mrg-stat-grid">
      <div><span>체력</span><strong>${st.maxHp.toLocaleString()}</strong></div>
      <div><span>공격력</span><strong>${st.atk.toLocaleString()}</strong></div>
      <div><span>전투력</span><strong>${st.power.toLocaleString()}</strong></div>
    </div>

    <div class="mrg-exp-box">
      <div class="mrg-exp-top">
        <span>경험치 ${isMax ? 'MAX' : `${h.exp} / ${needExp}`}</span>
        <span>보유 물약: ${state.potions}개</span>
      </div>
      <div class="mrg-exp-bar"><div style="width:${isMax ? 100 : Math.min(100, Math.round((h.exp / needExp) * 100))}%"></div></div>
      <div class="mrg-btn-row">
        <button type="button" class="mrg-mini-btn is-primary" data-action="use-potion" data-uid="${h.uid}" data-count="1" ${isMax || state.potions < 1 ? 'disabled' : ''}>물약 1개</button>
        <button type="button" class="mrg-mini-btn is-accent" data-action="use-potion" data-uid="${h.uid}" data-count="99" ${isMax || state.potions < 1 ? 'disabled' : ''}>최대 물약</button>
        <button type="button" class="mrg-mini-btn" data-action="open-feed" data-uid="${h.uid}" ${isMax || feedCnt === 0 ? 'disabled' : ''}>재료 먹이기(${feedCnt})</button>
      </div>
    </div>

    <div class="mrg-btn-row" style="margin-bottom:10px;font-size:11.5px;font-weight:800">
      <span>출전:</span>
      ${[0, 1, 2].map((i) => `<button type="button" class="mrg-mini-btn ${pIdx === i ? 'is-primary' : ''}" data-action="assign-party" data-uid="${h.uid}" data-slot="${i}">${['앞줄', '중간', '뒷줄'][i]}</button>`).join('')}
      ${pIdx !== -1 ? `<button type="button" class="mrg-mini-btn is-danger" data-action="remove-party" data-slot="${pIdx}">빼기</button>` : ''}
    </div>

    <div class="mrg-shop-sec"><h4>장착 장비 (자유 이동)</h4>${eqRows}</div>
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
      <div>
        <strong style="color:${g.color}">[${g.name}] ${cat.name}${sl.upgradeable ? ` Lv.${eq.level}` : ''}</strong><br/>
        <small>${sl.statLabel} +${Math.round(getEquipBonus(eq) * 100)}% ${owner && !isHere ? `(${HERO_MAP[owner.heroId].name} → 이동)` : ''}</small>
      </div>
      ${isHere
        ? `<button type="button" class="mrg-mini-btn is-danger" data-action="do-unequip" data-hero="${heroUid}" data-slot="${slot}">해제</button>`
        : `<button type="button" class="mrg-mini-btn is-primary" data-action="do-equip" data-hero="${heroUid}" data-eq="${eq.uid}">장착</button>`}
    </div>`;
  }).join('');

  return `
    <h3>${sl.name} 선택</h3>
    <div class="mrg-picker-list">${rows || '<div class="mrg-empty-box">보유 장비가 없습니다. 상점에서 구매해 주세요.</div>'}</div>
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
      ${heroPortraitSvg(m.heroId, 38)}
      <div>
        <strong>${meta.name} <span style="color:${g.color}">(${g.name} Lv.${m.level})</span></strong><br/>
        <small>제공 +${getFeedExpValue(m)} EXP (누적 100% 계승 · 장비 반환)</small>
      </div>
    </label>`;
  }).join('');

  return `
    <h3>${HERO_MAP[target.heroId].name}에게 재료 먹이기</h3>
    <p class="mrg-modal-sub">출전 중·잠금·신화 영웅은 자동 보호됩니다.</p>
    <div class="mrg-picker-list">${rows || '<div class="mrg-empty-box">사용할 재료 영웅이 없습니다.</div>'}</div>
    <div class="mrg-modal-actions">
      <button type="button" class="mrg-btn-primary" data-action="confirm-feed" data-uid="${targetUid}">재료 소비</button>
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
      ${heroPortraitSvg(h.heroId, 44)}
      <strong>${meta.name}</strong>
      <span style="color:${g.color}">${g.name} Lv.5</span>
    </button>`;
  }).join('');

  return `
    <h3>영웅 합체 (동일 등급 Lv.5 × 2명)</h3>
    <div class="mrg-merge-stage">
      <div class="mrg-ms-slot">${hA ? `${heroPortraitSvg(hA.heroId, 46)}<span>${HERO_MAP[hA.heroId].name}</span>` : '<span>재료 1</span>'}</div>
      <strong>+</strong>
      <div class="mrg-ms-slot">${hB ? `${heroPortraitSvg(hB.heroId, 46)}<span>${HERO_MAP[hB.heroId].name}</span>` : '<span>재료 2</span>'}</div>
      <strong>→</strong>
      <div class="mrg-ms-slot" style="${nextG ? `border-color:${nextG.color};background:${nextG.bg}` : ''}">
        <span>${nextG ? `${nextG.name} Lv.1` : '상위 영웅'}</span>
      </div>
    </div>
    <p class="mrg-modal-sub">출전 중·잠금 영웅은 보호됩니다. 장착 장비는 보관함으로 자동 반환됩니다.</p>
    <div class="mrg-card-grid" style="max-height:210px;overflow-y:auto">${grid || '<div class="mrg-empty-box" style="grid-column:1/-1">Lv.5 달성 후 출전 해제된 영웅 2명이 필요합니다.</div>'}</div>
    <div class="mrg-modal-actions">
      <button type="button" class="mrg-btn-primary" data-action="ask-merge-confirm" ${canExec ? '' : 'disabled'}>합체 진행</button>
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
    <p class="mrg-modal-sub">아래 2명이 사라지고 <strong style="color:${nextG.color}">${nextG.name} Lv.1</strong> 영웅 1명이 탄생합니다. 장착 장비는 안전하게 반환됩니다.</p>
    <div class="mrg-confirm-pair">
      <div>${heroPortraitSvg(hA.heroId, 52)}<strong>${HERO_MAP[hA.heroId].name}</strong></div>
      <div>${heroPortraitSvg(hB.heroId, 52)}<strong>${HERO_MAP[hB.heroId].name}</strong></div>
    </div>
    <div class="mrg-modal-actions">
      <button type="button" class="mrg-btn-primary" data-action="exec-merge">합체 확정!</button>
      <button type="button" class="mrg-btn-secondary" data-action="open-merge">다시 고르기</button>
    </div>
  `;
}

export function renderMergeResultHTML(res) {
  const g = GRADE_MAP[res.meta.grade];
  return `
    <div class="mrg-result is-win">
      <h3>합체 대성공!</h3>
      <div class="mrg-cinema-hero" data-animate="cinema">
        ${heroPortraitSvg(res.meta.id, 80)}
        <strong style="color:${g.color};font-size:17px">[${g.name}] ${res.meta.name} Lv.1</strong>
        <span>${res.isNew ? '도감 신규 해금!' : '영웅 보관함에 합류했습니다.'}</span>
        ${res.returnedEquips.length > 0 ? `<small>장착 장비 ${res.returnedEquips.length}개가 보관함으로 반환되었습니다.</small>` : ''}
      </div>
      <div class="mrg-modal-actions">
        <button type="button" class="mrg-btn-primary" data-action="open-hero" data-uid="${res.instance.uid}">영웅 확인</button>
        <button type="button" class="mrg-btn-secondary" data-action="close-modal">닫기</button>
      </div>
    </div>
  `;
}
