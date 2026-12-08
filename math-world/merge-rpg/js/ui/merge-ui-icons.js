/**
 * merge-rpg/js/ui/merge-ui-icons.js
 * 게임형 SVG 아이콘(일반 이모지 배제) 및 36명 영웅 치비 초상화 생성기
 */
import { GRADE_MAP } from '../data/merge-config.js';
import { HERO_MAP } from '../data/merge-heroes.js';

const ICON_PATHS = {
  cash:   '<circle cx="12" cy="12" r="9" fill="#f59e0b" stroke="#b45309" stroke-width="2"/><text x="12" y="16" text-anchor="middle" font-size="11" font-weight="900" fill="#fff">C</text>',
  ticket: '<rect x="3" y="6" width="18" height="12" rx="2" fill="#3b82f6" stroke="#1d4ed8" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="#dbeafe"/>',
  potion: '<path d="M9 3h6v3l4 8a4 4 0 0 1-3.5 6h-7A4 4 0 0 1 5 14l4-8V3z" fill="#10b981" stroke="#047857" stroke-width="2"/>',
  sword:  '<path d="M14.5 3.5l6 6-9.5 9.5-3.5.5.5-3.5L17.5 6.5z" fill="#f97316" stroke="#9a3412" stroke-width="1.8"/><path d="M6 14l4 4" stroke="#9a3412" stroke-width="2"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-3z" fill="#3b82f6" stroke="#1d4ed8" stroke-width="1.8"/>',
  helm:   '<path d="M5 14a7 7 0 0 1 14 0v4H5v-4z" fill="#8b5cf6" stroke="#5b21b6" stroke-width="1.8"/><path d="M12 4v6" stroke="#fde047" stroke-width="2.5"/>',
  lock:   '<rect x="5" y="11" width="14" height="10" rx="2" fill="#f59e0b" stroke="#92400e" stroke-width="1.8"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="#92400e" stroke-width="2"/>',
  unlock: '<rect x="5" y="11" width="14" height="10" rx="2" fill="#e2e8f0" stroke="#64748b" stroke-width="1.8"/><path d="M8 11V8a4 4 0 0 1 7.5-1.5" fill="none" stroke="#64748b" stroke-width="2"/>',
  star:   '<polygon points="12,2 15,9 22,9.5 16.5,14 18.2,21 12,17.2 5.8,21 7.5,14 2,9.5 9,9" fill="#eab308" stroke="#a16207" stroke-width="1.5"/>',
  clock:  '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  merge:  '<path d="M7 5v5l5 4 5-4V5M12 14v6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  volOn:  '<path d="M11 5L6 9H3v6h3l5 4V5z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  volOff: '<path d="M11 5L6 9H3v6h3l5 4V5z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
};

export function svgIcon(name, size = 15) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" class="mrg-ico" aria-hidden="true">${ICON_PATHS[name] || ''}</svg>`;
}

export function heroPortraitSvg(heroId, size = 50) {
  const meta = HERO_MAP[heroId];
  if (!meta) return '';
  const g = GRADE_MAP[meta.grade];
  const [c1, c2, c3] = meta.colors;
  const roleMark = meta.role === 'melee'
    ? `<path d="M40 30 L48 16" stroke="${c2}" stroke-width="3.5" stroke-linecap="round"/>`
    : meta.role === 'ranged'
    ? `<path d="M41 18 Q48 25 41 34" fill="none" stroke="${c2}" stroke-width="2.8" stroke-linecap="round"/>`
    : `<circle cx="43" cy="22" r="5" fill="${c2}" stroke="${c3}" stroke-width="1.5"/>`;

  return `<svg width="${size}" height="${size}" viewBox="0 0 56 56" aria-hidden="true">
    <rect x="2" y="2" width="52" height="52" rx="12" fill="${g.bg}" stroke="${g.color}" stroke-width="2.8"/>
    <ellipse cx="28" cy="48" rx="14" ry="4" fill="rgba(15,23,42,0.14)"/>
    <rect x="17" y="30" width="22" height="17" rx="7" fill="${c1}" stroke="${c3}" stroke-width="1.8"/>
    <path d="M22 33 L34 33" stroke="${c2}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="28" cy="21" r="11" fill="#fde68a" stroke="#1e293b" stroke-width="1.6"/>
    <path d="M17 19 A11 11 0 0 1 39 19 Z" fill="${c3}"/>
    <rect x="22" y="13" width="12" height="3.2" rx="1.5" fill="${c2}"/>
    <circle cx="24" cy="22" r="1.6" fill="#0f172a"/>
    <circle cx="32" cy="22" r="1.6" fill="#0f172a"/>
    <path d="M25.5 26 Q28 28 30.5 26" fill="none" stroke="#92400e" stroke-width="1.3" stroke-linecap="round"/>
    ${roleMark}
  </svg>`;
}
