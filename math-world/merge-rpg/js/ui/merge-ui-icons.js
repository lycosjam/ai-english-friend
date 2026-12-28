/**
 * merge-rpg/js/ui/merge-ui-icons.js (v3.0)
 * 컬러 RPG SVG 아이콘 세트 + MythRPG.art 영웅 일러스트 직결
 */
import { getTierInfo } from '../data/merge-config.js?v=20261228a';
import { HERO_MAP } from '../data/merge-heroes.js?v=20261211f';

const ICON_PATHS = {
  cash: '<circle cx="12" cy="12" r="9.5" fill="#fbbf24" stroke="#b45309" stroke-width="2"/><circle cx="12" cy="12" r="6.5" fill="#f59e0b" stroke="#fef08a" stroke-width="1.2"/><text x="12" y="16" text-anchor="middle" font-size="11" font-weight="900" fill="#fff">C</text>',
  ticket: '<path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4V7z" fill="#3b82f6" stroke="#1d4ed8" stroke-width="1.8"/><polygon points="12,7.5 13.4,10.5 16.6,10.8 14.2,13 14.9,16.2 12,14.5 9.1,16.2 9.8,13 7.4,10.8 10.6,10.5" fill="#fde047"/>',
  crown: '<path d="M3 18L5 7l4.5 4L12 5l2.5 6L19 7l2 11H3z" fill="#facc15" stroke="#b45309" stroke-width="1.8" stroke-linejoin="round"/>',
  navBattle: '<path d="M5 19l5-5m9-9l-9 9m0 0l-3-3m12-6l-4 1-7 7m1 4l-3-3" stroke="#ef4444" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M19 19l-5-5M5 5l9 9" stroke="#f59e0b" stroke-width="2.2" stroke-linecap="round"/>',
  navCodex: '<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v18H6.5A2.5 2.5 0 0 0 4 22V4.5z" fill="#fbbf24" stroke="#92400e" stroke-width="1.8"/><path d="M8 6.5h8M8 10.5h6" stroke="#92400e" stroke-width="1.8" stroke-linecap="round"/><polygon points="14.5,12.5 15.6,14.8 18,15.1 16.2,16.8 16.7,19.2 14.5,18 12.3,19.2 12.8,16.8 11,15.1 13.4,14.8" fill="#ef4444"/>',
  navShop: '<path d="M4 9l1.5-5h13L20 9v2a2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0V9z" fill="#ef4444" stroke="#991b1b" stroke-width="1.6"/><path d="M5 13v7h14v-7" fill="#fef3c7" stroke="#b45309" stroke-width="1.8"/><rect x="10" y="15" width="4" height="5" fill="#d97706"/>',
  sword: '<path d="M14.5 3.5l6 6-9.5 9.5-3.5.5.5-3.5L17.5 6.5z" fill="#f97316" stroke="#9a3412" stroke-width="1.8"/><path d="M6 14l4 4" stroke="#9a3412" stroke-width="2.2"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-3z" fill="#eab308" stroke="#854d0e" stroke-width="1.8"/>',
  bow: '<path d="M6 18C6 10 10 6 18 6" fill="none" stroke="#0284c7" stroke-width="2.4" stroke-linecap="round"/><path d="M6 18L18 6M13 6h5v5" fill="none" stroke="#f59e0b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  bolt: '<polygon points="13,2 4,14 11,14 10,22 20,10 13,10" fill="#38bdf8" stroke="#0369a1" stroke-width="1.7" stroke-linejoin="round"/>',
  flame: '<path d="M12 2c2 4 6 5.5 6 10.5a6 6 0 1 1-12 0c0-3 1.5-5 3-6.5 0 2 1.2 3 2 3 0-3 1-5 1-7z" fill="#ef4444" stroke="#991b1b" stroke-width="1.6"/><path d="M12 11c1.5 1.8 2.5 3 2.5 5a2.5 2.5 0 1 1-5 0c0-2 1.5-3.5 2.5-5z" fill="#fde047"/>',
  sparkle: '<path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z" fill="#facc15" stroke="#b45309" stroke-width="1.4"/>',
  backArrow: '<path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 12h11" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>',
  map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2V6z" fill="#fef3c7" stroke="#b45309" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 4v14M15 6v14" stroke="#d97706" stroke-width="1.5"/>',
  gear: '<circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  volOn: '<path d="M11 5L6 9H3v6h3l5 4V5z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  volOff: '<path d="M11 5L6 9H3v6h3l5 4V5z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  trash: '<path d="M4 7h16" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M9 7V4.8A1.3 1.3 0 0 1 10.3 3.5h3.4A1.3 1.3 0 0 1 15 4.8V7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6.5 7l1 12.2a1.8 1.8 0 0 0 1.8 1.6h5.4a1.8 1.8 0 0 0 1.8-1.6L17.5 7" fill="rgba(255,255,255,0.22)" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M10 11v6M14 11v6" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
  arrowUp: '<path d="M12 19V5M6.5 10.5L12 5l5.5 5.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
};

export function svgIcon(name, size = 18) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" class="mrg-ico" aria-hidden="true">${ICON_PATHS[name] || ''}</svg>`;
}

export function roleIconName(roleId) {
  return roleId === 'ranged' ? 'bow' : 'sword';
}

export function boosterIconName(id) {
  if (id === 'lightning_candy') return 'bolt';
  if (id === 'power_potion') return 'flame';
  return 'shield';
}

export function heroPortraitSvg(heroId, size = 54, locked = false) {
  const meta = HERO_MAP[heroId];
  if (!meta) return '';
  const t = getTierInfo(meta.tier);

  try {
    const mythArt = window.MythRPG && window.MythRPG.art;
    if (mythArt && typeof mythArt.renderHeroPortrait === 'function') {
      const thumb = mythArt.renderHeroPortrait(heroId, Boolean(locked));
      if (thumb && thumb.indexOf('<svg') !== -1) {
        return `<span class="mrg-art-wrap" style="width:${size}px;height:${size}px;background:${t.bg};border:2.2px solid ${locked ? '#cbd5e1' : t.color};">${thumb}</span>`;
      }
    }
  } catch (_) {}

  const [c1, c2, c3] = meta.colors || ['#3b82f6', '#dbeafe', '#1e3a8a'];
  const fillBody = locked ? '#94a3b8' : c1;
  const fillCap = locked ? '#64748b' : c3;
  const fillSkin = locked ? '#cbd5e1' : '#fde68a';
  const roleMark = meta.role === 'ranged'
    ? `<path d="M41 18 Q48 25 41 34" fill="none" stroke="${locked ? '#e2e8f0' : c2}" stroke-width="2.8" stroke-linecap="round"/>`
    : `<path d="M40 30 L48 16" stroke="${locked ? '#e2e8f0' : c2}" stroke-width="3.5" stroke-linecap="round"/>`;

  return `<span class="mrg-art-wrap" style="width:${size}px;height:${size}px;">
    <svg width="${size}" height="${size}" viewBox="0 0 56 56" aria-hidden="true">
      <rect x="2" y="2" width="52" height="52" rx="12" fill="${locked ? '#f1f5f9' : t.bg}" stroke="${locked ? '#cbd5e1' : t.color}" stroke-width="2.8"/>
      <ellipse cx="28" cy="48" rx="14" ry="4" fill="rgba(15,23,42,0.14)"/>
      <rect x="17" y="30" width="22" height="17" rx="7" fill="${fillBody}" stroke="${fillCap}" stroke-width="1.8"/>
      <circle cx="28" cy="21" r="11" fill="${fillSkin}" stroke="#1e293b" stroke-width="1.6"/>
      <path d="M17 19 A11 11 0 0 1 39 19 Z" fill="${fillCap}"/>
      <circle cx="24" cy="22" r="1.6" fill="#0f172a"/>
      <circle cx="32" cy="22" r="1.6" fill="#0f172a"/>
      ${roleMark}
    </svg>
  </span>`;
}
