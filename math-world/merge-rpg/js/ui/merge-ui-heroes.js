/**
 * merge-rpg/js/ui/merge-ui-heroes.js
 * 3D 영웅 대기실 UI (플로팅 뽑기·드래그 물약 · 짝꿍 자동정렬 · 사진 결과 카드 + NEW 배지)
 */
import {
  GRADES, GRADE_MAP, ROLES, SKILLS, WORLDS,
  getExpNeededForNextLevel, getNextGrade
} from '../data/merge-config.js?v=20261209i';
import { HERO_MAP } from '../data/merge-heroes.js?v=20261209i';
import { EQUIP_SLOTS, EQUIP_CATALOG_MAP, getEquipBonus } from '../data/merge-catalog.js?v=20261209i';
import {
  findHero, sortHeroesForLounge, computeHeroStats,
  getMergeReadyGrades, canUseAsMaterial, getFeedExpValue, previewFeedResult, isInParty
} from '../core/merge-roster.js?v=20261209i';
import { findEquip } from '../core/merge-shop.js?v=20261209i';
import { svgIcon, gradeIconTag, heroPortraitSvg, equipThumbSvg, roleIconName } from './merge-ui-icons.js?v=20261209i';

export const LOUNGE_PAGE_SIZE = 9;

export function getFilteredLoungeHeroes(state, heroFilter) {
  const sorted = sortHeroesForLounge(state.heroes, state);
  return heroFilter === 'all' ? sorted : sorted.filter((h) => h.grade === heroFilter);
}

export function renderHeroesLoungeTabHTML(state, heroFilter, pageIdx) {
  const ready = getMergeReadyGrades();
  const filtered = getFilteredLoungeHeroes(state, heroFilter);
  const totalPages = Math.max(1, Math.ceil(filtered.length / LOUNGE_PAGE_SIZE));
  const safePage = Math.max(0, Math.min(totalPages - 1, pageIdx || 0));

  const filters = [
    `<button type="button" class="mrg-filter-pill ${heroFilter === 'all' ? 'is-active' : ''}" data-action="filter-hero" data-grade="all">전체 ${state.heroes.length}</button>`,
    ...GRADES.map((g) => {
      const cnt = state.heroes.filter((h) => h.grade === g.id).length;
      if (cnt === 0 && heroFilter !== g.id) return '';
      return `<button type="button" class="mrg-filter-pill ${heroFilter === g.id ? 'is-active' : ''}" data-action="filter-hero" data-grade="${g.id}">${g.name} ${cnt}</button>`;
    })
  ].join('');

  const readyPill = ready.length > 0
    ? `<span class="mrg-lounge-ready-chip">${svgIcon('sparkle', 13)} ${ready.map((m) => `${m.grade.name} Lv.5`).join(', ')} 합체 가능!</span>`
    : '';

  const pagerHTML = totalPages > 1
    ? `<div class="mrg-lounge-pager">
        <button type="button" class="mrg-mini-btn" data-action="lounge-prev" ${safePage <= 0 ? 'disabled' : ''}>◀ 이전</button>
        <span>대기실 ${safePage + 1} / ${totalPages}</span>
        <button type="button" class="mrg-mini-btn" data-action="lounge-next" ${safePage >= totalPages - 1 ? 'disabled' : ''}>다음 ▶</button>
      </div>`
    : '';

  return `
    <div class="mrg-lounge-top">
      <div class="mrg-filter-row" style="margin-bottom:0;padding-bottom:2px;">${filters}</div>
    </div>

    <div class="mrg-lounge-wrap">
      <div class="mrg-arena-stage" data-role="lounge-stage"></div>
      ${readyPill}

      <div class="mrg-lounge-floats">
        <button type="button" class="mrg-float-action is-summon ${state.tickets > 0 ? 'is-hop' : ''}" data-action="open-summon-modal" title="영웅 뽑기">
          ${svgIcon('navSummon', 24)}
          <span>뽑기</span>
          ${state.tickets > 0 ? `<em class="mrg-float-cnt">${state.tickets}</em>` : ''}
        </button>

        <button type="button" class="mrg-float-action is-potion" data-role="potion-drag-btn" data-action="tap-potion-float" title="물약을 영웅에게 끌어다 놓으세요">
          ${svgIcon('potion', 24)}
          <span>물약</span>
          <em class="mrg-float-cnt is-green">${state.potions}</em>
        </button>
      </div>
    </div>

    ${pagerHTML}

    <div class="mrg-lounge-hint">
      ${svgIcon('navMerge', 15)}
      <span>영웅·물약을 <strong>끌어다 놓으면</strong> 합체·레벨업! · <strong>톡 누르면</strong> 상세·장비</span>
    </div>
  `;
}

export function renderDragMergeConfirmHTML(uidA, uidB) {
  const hA = findHero(uidA);
  const hB = findHero(uidB);
  if (!hA || !hB) return '';
  const nextG = getNextGrade(hA.grade);
  const partyNote = (isInParty(uidA) || isInParty(uidB))
    ? '<br/><small style="color:#2563eb;font-weight:900;">출전 중인 영웅 자리에 새 영웅이 바로 들어가요!</small>'
    : '';

  return `
    <div class="mrg-result">
      <h3>${svgIcon('navMerge', 22)} 합성하겠습니까?</h3>
      <p class="mrg-modal-sub">
        두 Lv.5 영웅을 합쳐 <strong style="color:${nextG.color}">${nextG.name}</strong> 영웅을 소환해요!${partyNote}
      </p>
      <div class="mrg-confirm-pair">
        <div>${heroPortraitSvg(hA.heroId, 58)}<strong>${HERO_MAP[hA.heroId].name}</strong><small>Lv.5</small></div>
        <strong style="align-self:center;font-size:20px;color:#d97706;">+</strong>
        <div>${heroPortraitSvg(hB.heroId, 58)}<strong>${HERO_MAP[hB.heroId].name}</strong><small>Lv.5</small></div>
        <strong style="align-self:center;font-size:20px;color:#d97706;">→</strong>
        <div>
          <span class="mrg-art-wrap" style="width:58px;height:58px;background:${nextG.bg};border:2.5px solid ${nextG.color};">${svgIcon('sparkle', 32)}</span>
          <strong style="color:${nextG.color}">${nextG.name}!</strong>
          <small>Lv.1</small>
        </div>
      </div>
      <div class="mrg-modal-actions">
        <button type="button" class="mrg-btn-primary" data-action="exec-drag-merge" data-a="${uidA}" data-b="${uidB}">합성하기!</button>
        <button type="button" class="mrg-btn-secondary" data-action="close-modal">취소</button>
      </div>
    </div>
  `;
}

/**
 * 합성 성공 후 큰 사진(일러스트 카드) 확인 모달 + 신규 영웅 NEW 리본
 */
export function renderMergePhotoResultHTML(res, state) {
  const meta = res.meta;
  const g = GRADE_MAP[meta.grade];
  const role = ROLES[meta.role];
  const st = computeHeroStats(res.instance, state);

  return `
    <div class="mrg-result is-win">
      <h3>${svgIcon('crown', 24)} 합성 대성공!</h3>
      <div class="mrg-photo-reveal" style="border-color:${g.color};background:${g.bg}" data-animate="cinema">
        ${res.isNew ? '<span class="mrg-new-ribbon">NEW!</span>' : ''}
        ${heroPortraitSvg(meta.id, 112)}
        <div class="mrg-tag-row" style="justify-content:center;">
          ${gradeIconTag(meta.grade)}
          <span class="mrg-soft-tag">${svgIcon(roleIconName(meta.role), 12)} ${role.name}</span>
          <span class="mrg-soft-tag">${WORLDS[meta.world].short}</span>
        </div>
        <strong class="mrg-photo-name" style="color:${g.color}">${meta.name} <small>Lv.1</small></strong>
        <span class="mrg-photo-power">${svgIcon('star', 14)} 전투력 ${st.power.toLocaleString()}</span>
        <p class="mrg-modal-sub" style="margin:2px 0 0;">${meta.skill ? `${SKILLS[meta.skill].name}: ${SKILLS[meta.skill].desc}` : meta.skillTitle}</p>
        ${res.returnedEquips.length > 0 ? `<small style="color:#0369a1;font-weight:800;">끼고 있던 장비 ${res.returnedEquips.length}개는 가방에 보관되었어요!</small>` : ''}
      </div>
      <div class="mrg-modal-actions">
        <button type="button" class="mrg-btn-primary" data-action="confirm-merge-photo">확인 (대기실로!)</button>
        <button type="button" class="mrg-btn-secondary" data-action="open-hero" data-uid="${res.instance.uid}">영웅 보기</button>
      </div>
    </div>
  `;
}

export function renderDragFeedConfirmHTML(targetUid, materialUid) {
  const target = findHero(targetUid);
  const mat = findHero(materialUid);
  if (!target || !mat) return '';
  const prev = previewFeedResult(targetUid, materialUid);
  const tMeta = HERO_MAP[target.heroId];
  const mMeta = HERO_MAP[mat.heroId];
  const tG = GRADE_MAP[target.grade];

  return `
    <div class="mrg-result">
      <h3>${svgIcon('potion', 22)} 경험치를 먹이겠습니까?</h3>
      <p class="mrg-modal-sub">
        <strong>${mMeta.name}</strong>을(를) 재료로 먹여 <strong style="color:${tG.color}">${tMeta.name}</strong>에게 <strong>+${prev.expGain} EXP</strong>를 줘요!
      </p>
      <div class="mrg-confirm-pair">
        <div>${heroPortraitSvg(mat.heroId, 56)}<strong>${mMeta.name}</strong><small>재료 (사라짐)</small></div>
        <strong style="align-self:center;font-size:22px;color:#10b981;">→</strong>
        <div>
          ${heroPortraitSvg(target.heroId, 62)}
          <strong>${tMeta.name}</strong>
          <small style="color:#059669;font-weight:900;">Lv.${prev.beforeLevel} → Lv.${prev.afterLevel}${prev.reachesMax ? ' (MAX!)' : ''}</small>
        </div>
      </div>
      <div class="mrg-modal-actions">
        <button type="button" class="mrg-btn-primary" data-action="exec-drag-feed" data-target="${targetUid}" data-mat="${materialUid}">경험치 먹이기!</button>
        <button type="button" class="mrg-btn-secondary" data-action="close-modal">취소</button>
      </div>
    </div>
  `;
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
          ${gradeIconTag(h.grade)}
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
        <button type="button" class="mrg-mini-btn" data-action="open-feed" data-uid="${h.uid}" ${isMax || feedCnt === 0 ? 'disabled' : ''}>재료 선택(${feedCnt})</button>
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

export function renderEquipPickerModalHTML(state, heroUid, slot, returnSlotIdx = null) {
  const sl = EQUIP_SLOTS[slot];
  const list = state.equipments.filter((e) => e.slot === slot).sort((a, b) => getEquipBonus(b) - getEquipBonus(a));
  const retAttr = returnSlotIdx !== null && returnSlotIdx !== undefined ? ` data-return-slot="${returnSlotIdx}"` : '';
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
        ? `<button type="button" class="mrg-mini-btn is-danger" data-action="do-unequip" data-hero="${heroUid}" data-slot="${slot}"${retAttr}>벗기</button>`
        : `<button type="button" class="mrg-mini-btn is-primary" data-action="do-equip" data-hero="${heroUid}" data-eq="${eq.uid}"${retAttr}>입기</button>`}
    </div>`;
  }).join('');

  const backAction = returnSlotIdx !== null && returnSlotIdx !== undefined
    ? `data-action="open-slot-edit" data-idx="${returnSlotIdx}"`
    : `data-action="open-hero" data-uid="${heroUid}"`;

  return `
    <h3>${sl.name} 고르기</h3>
    <div class="mrg-picker-list">${rows || '<div class="mrg-empty-box">상점에서 장비를 사 오세요!</div>'}</div>
    <div class="mrg-modal-actions"><button type="button" class="mrg-btn-secondary" ${backAction}>뒤로</button></div>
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
