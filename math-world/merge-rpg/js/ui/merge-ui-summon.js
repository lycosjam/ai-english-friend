/**
 * merge-rpg/js/ui/merge-ui-summon.js
 * 도감 메인 탭(수집률 게이지·세계관 필터·영웅 미리보기) + 대기실 뽑기 선택/사진 결과 모달
 */
import { GRADES, GRADE_MAP, ROLES, SKILLS, WORLDS } from '../data/merge-config.js?v=20261209o';
import { HERO_MAP, getHeroesByGrade } from '../data/merge-heroes.js?v=20261209o';
import { svgIcon, gradeBadgeSvg, gradeIconTag, heroPortraitSvg, roleIconName } from './merge-ui-icons.js?v=20261209o';

export function renderCodexTabHTML(state, worldFilter = 'all') {
  const totalCount = 36;
  const ownedCount = Object.keys(state.codex).length;
  const pct = Math.round((ownedCount / totalCount) * 100);

  const worldFilters = [
    `<button type="button" class="mrg-filter-pill ${worldFilter === 'all' ? 'is-active' : ''}" data-action="filter-codex" data-world="all">전체 (${ownedCount}/36)</button>`,
    `<button type="button" class="mrg-filter-pill ${worldFilter === 'greek' ? 'is-active' : ''}" data-action="filter-codex" data-world="greek">그리스 신화</button>`,
    `<button type="button" class="mrg-filter-pill ${worldFilter === 'tk' ? 'is-active' : ''}" data-action="filter-codex" data-world="tk">삼국지</button>`
  ].join('');

  const sections = [...GRADES].reverse().map((g) => {
    let list = getHeroesByGrade(g.id);
    if (worldFilter !== 'all') list = list.filter((h) => h.world === worldFilter);
    const ownedInSec = list.filter((h) => state.codex[h.id]).length;

    return `
      <div class="mrg-shop-sec">
        <h4 style="color:${g.color}">${gradeBadgeSvg(g.id, 17)} ${g.name} (${ownedInSec}/${list.length})</h4>
        <div class="mrg-card-grid">
          ${list.map((h) => {
            const owned = Boolean(state.codex[h.id]);
            return `<button type="button" class="mrg-codex-card ${owned ? '' : 'is-locked'}" style="border-color:${owned ? g.color : '#cbd5e1'}" data-action="open-codex-hero" data-id="${h.id}">
              ${heroPortraitSvg(h.id, 52)}
              <strong>${owned ? h.name : '???'}</strong>
              <small>${svgIcon(roleIconName(h.role), 11)} ${WORLDS[h.world].short}</small>
            </button>`;
          }).join('')}
        </div>
      </div>`;
  }).join('');

  return `
    <div class="mrg-codex-banner">
      <div class="mrg-codex-banner-top">
        <h3>${svgIcon('navCodex', 22)} 영웅 도감</h3>
        <strong>${ownedCount} / ${totalCount} (${pct}%)</strong>
      </div>
      <div class="mrg-codex-bar"><div style="width:${pct}%"></div></div>
    </div>

    <div class="mrg-filter-row">${worldFilters}</div>
    ${sections}
  `;
}

export function renderCodexHeroPreviewHTML(heroId, isOwned) {
  const meta = HERO_MAP[heroId];
  if (!meta) return '';
  const g = GRADE_MAP[meta.grade];
  const role = ROLES[meta.role];

  return `
    <div class="mrg-result">
      <div class="mrg-photo-reveal ${isOwned ? '' : 'is-locked-preview'}" style="border-color:${g.color};background:${g.bg}">
        ${heroPortraitSvg(meta.id, 108)}
        <div class="mrg-tag-row" style="justify-content:center;">
          ${gradeIconTag(meta.grade)}
          <span class="mrg-soft-tag">${svgIcon(roleIconName(meta.role), 12)} ${role.name}</span>
          <span class="mrg-soft-tag">${WORLDS[meta.world].short}</span>
        </div>
        <strong class="mrg-photo-name" style="color:${g.color}">${isOwned ? meta.name : '??? (미획득 영웅)'}</strong>
        <p class="mrg-modal-sub" style="margin:4px 0 0;">
          ${isOwned
            ? (meta.skill ? `${SKILLS[meta.skill].name}: ${SKILLS[meta.skill].desc}` : meta.skillTitle)
            : '뽑기나 합성을 통해 새로운 영웅을 만나 보세요!'}
        </p>
      </div>
      <div class="mrg-modal-actions">
        <button type="button" class="mrg-btn-secondary" data-action="close-modal">닫기</button>
      </div>
    </div>
  `;
}

/**
 * 대기실 플로팅 [뽑기] 아이콘을 눌렀을 때 뜨는 선택 모달 (1번 뽑기 / 전부 뽑기)
 */
export function renderSummonChoiceModalHTML(state) {
  const streak = state.pityCommonStreak || 0;
  const dots = [0, 1, 2].map((i) => `<span class="mrg-pity-dot ${i < streak ? 'is-on' : ''}"></span>`).join('');

  return `
    <div class="mrg-result">
      <div class="mrg-summon-banner" style="margin-bottom:12px;">
        <div style="text-align:left;">
          <h3>${svgIcon('navSummon', 20)} 영웅 뽑기!</h3>
          <div class="mrg-pity-dots">
            ${dots}
            <span>${streak >= 3 ? '다음엔 고급 이상!' : '반짝 보너스'}</span>
          </div>
        </div>
        <div class="mrg-res-chip" style="padding:5px 10px;">${svgIcon('ticket', 20)}<strong>${state.tickets}장</strong></div>
      </div>

      ${state.tickets < 1
        ? '<p class="mrg-modal-sub">뽑기권이 없어요! 학습 던전을 깨거나 테스트 설정에서 받아 보세요.</p>'
        : '<p class="mrg-modal-sub">뽑은 영웅은 바로 3D 대기실로 합류해요!</p>'}

      <div class="mrg-summon-actions" style="margin-bottom:4px;">
        <button type="button" class="mrg-btn-summon is-one" data-action="summon-one" ${state.tickets < 1 ? 'disabled' : ''}>
          ${svgIcon('ticket', 22)} <span>1번 뽑기</span>
        </button>
        <button type="button" class="mrg-btn-summon is-all" data-action="summon-all" ${state.tickets < 1 ? 'disabled' : ''}>
          ${svgIcon('sparkle', 20)} <span>전부 뽑기 (${state.tickets})</span>
        </button>
      </div>

      <div class="mrg-modal-actions">
        <button type="button" class="mrg-btn-secondary" data-action="close-modal">닫기</button>
      </div>
    </div>
  `;
}

/**
 * 뽑기 결과 사진 카드 모달 (1장일 때 대형 카드, 여러 장일 때 NEW 배지 포함 카드 그리드)
 */
export function renderSummonResultModalHTML(results) {
  const sorted = [...results].sort((a, b) => GRADE_MAP[b.meta.grade].order - GRADE_MAP[a.meta.grade].order);
  const top = sorted[0];
  const g = GRADE_MAP[top.meta.grade];

  const bodyHTML = results.length === 1
    ? `<div class="mrg-photo-reveal" style="border-color:${g.color};background:${g.bg}" data-animate="cinema">
        ${top.isNew ? '<span class="mrg-new-ribbon">NEW!</span>' : ''}
        ${top.isPity ? '<span class="mrg-badge-pity" style="top:10px;left:10px;right:auto;">보너스</span>' : ''}
        ${heroPortraitSvg(top.meta.id, 108)}
        <div class="mrg-tag-row" style="justify-content:center;">${gradeIconTag(top.meta.grade)}<span class="mrg-soft-tag">Lv.1</span></div>
        <strong class="mrg-photo-name" style="color:${g.color}">${top.meta.name}</strong>
      </div>`
    : `<div class="mrg-card-grid" style="max-height:46dvh;overflow-y:auto;padding:2px;" data-animate="cinema">
        ${sorted.map((r) => {
          const rg = GRADE_MAP[r.meta.grade];
          return `<div class="mrg-summon-card" style="border-color:${rg.color};background:${rg.bg}" data-action="open-hero" data-uid="${r.instance.uid}">
            ${r.isNew ? '<span class="mrg-badge-new">NEW</span>' : ''}
            ${r.isPity ? '<span class="mrg-badge-pity">보너스</span>' : ''}
            ${heroPortraitSvg(r.meta.id, 56)}
            <div class="mrg-slot-name-row" style="justify-content:center;">${gradeBadgeSvg(r.meta.grade, 12)}<strong>${r.meta.name}</strong></div>
            <span style="color:${rg.color};font-weight:900;font-size:10.5px;">${rg.name} Lv.1</span>
          </div>`;
        }).join('')}
      </div>`;

  return `
    <div class="mrg-result is-win">
      <h3>${svgIcon('sparkle', 22)} 영웅 ${results.length}명 등장!</h3>
      ${bodyHTML}
      <div class="mrg-modal-actions">
        <button type="button" class="mrg-btn-primary" data-action="close-modal">대기실로!</button>
      </div>
    </div>
  `;
}
