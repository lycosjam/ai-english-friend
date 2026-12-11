/**
 * merge-rpg/js/ui/merge-ui-summon.js (v3.0)
 * 그리스 신화 18종 영웅 도감 전용 화면 (근거리 9단계 + 원거리 9단계)
 */
import { SKILLS, ROLES, getTierInfo } from '../data/merge-config.js?v=20261211d';
import { HEROES, HERO_MAP, getHeroesByBranch } from '../data/merge-heroes.js?v=20261211d';
import { svgIcon, heroPortraitSvg, roleIconName } from './merge-ui-icons.js?v=20261211d';

function renderBranchSection(title, iconName, branch, codex) {
  const list = getHeroesByBranch(branch);
  const ownedCnt = list.filter((h) => codex[h.id]).length;
  const cards = list.map((h) => {
    const unlocked = Boolean(codex[h.id]);
    const t = getTierInfo(h.tier);
    const sk = h.skill ? SKILLS[h.skill] : null;
    return `
      <button type="button" class="mrg-codex-card ${unlocked ? '' : 'is-locked'}"
        style="border-color:${unlocked ? t.color : '#cbd5e1'}"
        data-action="open-codex-hero" data-id="${h.id}">
        <span class="mrg-codex-tier" style="background:${unlocked ? t.color : '#94a3b8'}">${h.tier}단계</span>
        ${heroPortraitSvg(h.id, 52, !unlocked)}
        <strong>${unlocked ? h.name : '???'}</strong>
        <small>${unlocked ? (sk ? `스킬: ${sk.short}` : h.title) : '합체로 해금'}</small>
      </button>
    `;
  }).join('');

  return `
    <div class="mrg-shop-sec">
      <h4>${svgIcon(iconName, 17)} ${title} (${ownedCnt}/${list.length})</h4>
      <div class="mrg-codex-grid">${cards}</div>
    </div>
  `;
}

export function renderCodexTabHTML(state) {
  const codex = state.codex || {};
  const total = HEROES.length;
  const owned = HEROES.filter((h) => codex[h.id]).length;
  const pct = Math.round((owned / total) * 100);

  return `
    <div class="mrg-codex-banner">
      <div class="mrg-codex-banner-top">
        <h3>${svgIcon('navCodex', 20)} 올림포스 영웅 도감</h3>
        <strong>${owned} / ${total} (${pct}%)</strong>
      </div>
      <div class="mrg-codex-bar"><div style="width:${pct}%"></div></div>
    </div>
    ${renderBranchSection('근거리 전사 트리 (1~9단계)', 'sword', 'melee', codex)}
    ${renderBranchSection('원거리 신궁 트리 (1~9단계)', 'bow', 'ranged', codex)}
  `;
}

export function renderCodexHeroPreviewHTML(heroId, isOwned) {
  const meta = HERO_MAP[heroId];
  if (!meta) return '';
  const t = getTierInfo(meta.tier);
  const role = ROLES[meta.role];
  const sk = meta.skill ? SKILLS[meta.skill] : null;

  return `
    <div class="mrg-modal-inner mrg-result-box">
      <div class="mrg-photo-reveal ${isOwned ? '' : 'is-locked-preview'}" style="border-color:${t.color};background:${t.bg}">
        ${heroPortraitSvg(meta.id, 96, !isOwned)}
        <div class="mrg-tag-row">
          <span class="mrg-tier-pill" style="background:${t.color}">${meta.tier}단계</span>
          <span class="mrg-soft-tag">${svgIcon(roleIconName(meta.role), 12)} ${role.name}</span>
          <span class="mrg-soft-tag">전투력 ${t.basePower.toLocaleString()}</span>
        </div>
        <strong class="mrg-photo-name" style="color:${t.color}">${isOwned ? meta.name : '??? (미해금 영웅)'}</strong>
        <p class="mrg-modal-sub">
          ${isOwned
            ? (sk ? `${meta.skillTitle} (${sk.desc})` : `${meta.title} · ${meta.skillTitle}`)
            : '같은 단계 영웅 둘을 합체해 새로운 올림포스 영웅을 깨워 보세요!'}
        </p>
      </div>
      <div class="mrg-modal-actions">
        <button type="button" class="mrg-btn-secondary" data-action="close-modal">닫기</button>
      </div>
    </div>
  `;
}
