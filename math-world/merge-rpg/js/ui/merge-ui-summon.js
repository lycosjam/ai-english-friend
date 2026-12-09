/**
 * merge-rpg/js/ui/merge-ui-summon.js
 * 미취학 아동 초직관 영웅 뽑기 제단 · 안심 보정 불빛 · 36종 도감
 */
import { GRADES, GRADE_MAP, ROLES, WORLDS } from '../data/merge-config.js?v=20261209g';
import { getHeroesByGrade } from '../data/merge-heroes.js?v=20261209g';
import { svgIcon, heroPortraitSvg, roleIconName } from './merge-ui-icons.js?v=20261209g';

export function renderSummonTabHTML(state, summonResults) {
  const codexCnt = Object.keys(state.codex).length;
  const streak = state.pityCommonStreak || 0;
  const dots = [0, 1, 2].map((i) => `<span class="mrg-pity-dot ${i < streak ? 'is-on' : ''}"></span>`).join('');

  const resultGrid = summonResults.length > 0
    ? `<div class="mrg-card-grid">
         ${summonResults.map((r) => {
           const g = GRADE_MAP[r.meta.grade];
           return `<div class="mrg-summon-card" style="border-color:${g.color};background:${g.bg}" data-action="open-hero" data-uid="${r.instance.uid}">
             ${r.isNew ? '<span class="mrg-badge-new">NEW</span>' : ''}
             ${r.isPity ? '<span class="mrg-badge-pity">보너스</span>' : ''}
             ${heroPortraitSvg(r.meta.id, 58)}
             <strong>${r.meta.name}</strong>
             <span style="color:${g.color};font-weight:900">${g.name}</span>
           </div>`;
         }).join('')}
       </div>`
    : `<div class="mrg-empty-box">${svgIcon('navSummon', 36)}<br/>뽑기 버튼을 눌러 멋진 영웅을 만나요!</div>`;

  return `
    <div class="mrg-summon-banner">
      <div>
        <h3>${svgIcon('navSummon', 20)} 영웅 뽑기!</h3>
        <div class="mrg-pity-dots">
          ${dots}
          <span>${streak >= 3 ? '다음엔 고급 이상!' : '반짝 보너스'}</span>
        </div>
      </div>
      <button type="button" class="mrg-codex-btn" data-action="open-codex">
        ${svgIcon('book', 20)}
        <span>도감 ${codexCnt}/36</span>
      </button>
    </div>

    <div class="mrg-summon-actions">
      <button type="button" class="mrg-btn-summon is-one" data-action="summon-one" ${state.tickets < 1 ? 'disabled' : ''}>
        ${svgIcon('ticket', 22)} <span>1번 뽑기</span>
      </button>
      <button type="button" class="mrg-btn-summon is-all" data-action="summon-all" ${state.tickets < 1 ? 'disabled' : ''}>
        ${svgIcon('sparkle', 20)} <span>${state.tickets}장 다 뽑기!</span>
      </button>
    </div>

    ${resultGrid}
  `;
}

export function renderSummonCinematicHTML(results) {
  const top = [...results].sort((a, b) => GRADE_MAP[b.meta.grade].order - GRADE_MAP[a.meta.grade].order)[0];
  const g = GRADE_MAP[top.meta.grade];
  return `
    <div class="mrg-result is-win">
      <h3>${svgIcon('sparkle', 22)} 영웅 등장!</h3>
      <div class="mrg-cinema-hero" data-animate="cinema">
        ${heroPortraitSvg(top.meta.id, 92)}
        <strong style="color:${g.color};font-size:19px">[${g.name}] ${top.meta.name}</strong>
        <span style="font-size:13px;font-weight:800">${top.isNew ? '새로운 영웅이에요!' : `${results.length}명이 합류했어요!`}</span>
      </div>
      <div class="mrg-modal-actions">
        <button type="button" class="mrg-btn-primary" data-action="close-modal">신난다!</button>
      </div>
    </div>
  `;
}

export function renderCodexModalHTML(state) {
  const sections = GRADES.map((g) => {
    const list = getHeroesByGrade(g.id);
    const ownedCnt = list.filter((h) => state.codex[h.id]).length;
    return `
      <div class="mrg-shop-sec">
        <h4 style="color:${g.color}">${g.name} (${ownedCnt}/6)</h4>
        <div class="mrg-card-grid">
          ${list.map((h) => {
            const owned = Boolean(state.codex[h.id]);
            return `<div class="mrg-codex-card ${owned ? '' : 'is-locked'}">
              ${heroPortraitSvg(h.id, 46)}
              <strong>${owned ? h.name : '???'}</strong>
              <small>${svgIcon(roleIconName(h.role), 11)} ${WORLDS[h.world].short}</small>
            </div>`;
          }).join('')}
        </div>
      </div>`;
  }).join('');

  return `
    <h3>${svgIcon('book', 20)} 영웅 도감 (${Object.keys(state.codex).length}/36)</h3>
    <div class="mrg-codex-scroll">${sections}</div>
    <div class="mrg-modal-actions">
      <button type="button" class="mrg-btn-secondary" data-action="close-modal">닫기</button>
    </div>
  `;
}
