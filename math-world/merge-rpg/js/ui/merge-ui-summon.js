/**
 * merge-rpg/js/ui/merge-ui-summon.js
 * 영웅 소환 제단 · 4회차 안심 보정 표시 · 36종 도감 · 소환 시네마틱 모달
 */
import { GRADES, GRADE_MAP, ROLES, WORLDS, RULES } from '../data/merge-config.js';
import { getHeroesByGrade } from '../data/merge-heroes.js';
import { svgIcon, heroPortraitSvg } from './merge-ui-icons.js';

export function renderSummonTabHTML(state, summonResults) {
  const remainPity = Math.max(1, RULES.PITY_COMMON_LIMIT + 1 - state.pityCommonStreak);
  const codexCnt = Object.keys(state.codex).length;

  const resultGrid = summonResults.length > 0
    ? `<div class="mrg-sec-head"><span>최근 소환 결과 (${summonResults.length}명)</span></div>
       <div class="mrg-card-grid">
         ${summonResults.map((r) => {
           const g = GRADE_MAP[r.meta.grade];
           return `<div class="mrg-summon-card" style="border-color:${g.color};background:${g.bg}" data-action="open-hero" data-uid="${r.instance.uid}">
             ${r.isNew ? '<span class="mrg-badge-new">NEW</span>' : ''}
             ${r.isPity ? '<span class="mrg-badge-pity">안심보정</span>' : ''}
             ${heroPortraitSvg(r.meta.id, 52)}
             <strong>${r.meta.name}</strong>
             <span style="color:${g.color};font-weight:800">${g.name} · ${ROLES[r.meta.role].name}</span>
           </div>`;
         }).join('')}
       </div>`
    : `<div class="mrg-empty-box">소환권을 사용해 그리스 신화·삼국지 영웅을 소환해 보세요.<br>영웅·전설·신화 등급은 Lv.5 합체로만 탄생합니다.</div>`;

  return `
    <div class="mrg-summon-banner">
      <div>
        <h3>영웅 소환 제단</h3>
        <p>확률: 일반 70% · 고급 25% · 희귀 5%</p>
        <div class="mrg-pity-bar">
          안심 보정: ${state.pityCommonStreak >= 3
            ? '<strong>다음 소환 고급 이상 확정!</strong>'
            : `일반 ${state.pityCommonStreak}/3 (최대 ${remainPity}회 내 고급 이상)`}
        </div>
      </div>
      <button type="button" class="mrg-codex-btn" data-action="open-codex">도감 ${codexCnt}/36</button>
    </div>

    <div class="mrg-summon-actions">
      <button type="button" class="mrg-btn-summon is-one" data-action="summon-one" ${state.tickets < 1 ? 'disabled' : ''}>
        ${svgIcon('ticket', 18)} 1회 소환
      </button>
      <button type="button" class="mrg-btn-summon is-all" data-action="summon-all" ${state.tickets < 1 ? 'disabled' : ''}>
        ${svgIcon('ticket', 18)} 보유 ${state.tickets}장 일괄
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
      <h3>영웅 소환 성공! (${results.length}명)</h3>
      <div class="mrg-cinema-hero" data-animate="cinema">
        ${heroPortraitSvg(top.meta.id, 78)}
        <strong style="color:${g.color};font-size:16px">[${g.name}] ${top.meta.name}</strong>
        <span>${top.isNew ? '도감 신규 해금!' : `${ROLES[top.meta.role].name} 영웅 합류!`}</span>
      </div>
      <div class="mrg-modal-actions">
        <button type="button" class="mrg-btn-primary" data-action="close-modal">결과 확인</button>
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
              ${heroPortraitSvg(h.id, 42)}
              <strong>${owned ? h.name : '???'}</strong>
              <small>${WORLDS[h.world].short} · ${ROLES[h.role].name}</small>
            </div>`;
          }).join('')}
        </div>
      </div>`;
  }).join('');

  return `
    <h3>영웅 도감 (${Object.keys(state.codex).length}/36)</h3>
    <div class="mrg-codex-scroll">${sections}</div>
    <div class="mrg-modal-actions">
      <button type="button" class="mrg-btn-secondary" data-action="close-modal">닫기</button>
    </div>
  `;
}
