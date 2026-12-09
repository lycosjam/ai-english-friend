/**
 * merge-rpg/js/ui/merge-ui-icons.js
 * 게임형 컬러 RPG SVG 아이콘 풀세트 + 기존 MythRPG.art 영웅/장비 일러스트 직결
 */
import { GRADE_MAP } from '../data/merge-config.js?v=20261209q';
import { HERO_MAP } from '../data/merge-heroes.js?v=20261209q';
import { EQUIP_CATALOG_MAP } from '../data/merge-catalog.js?v=20261209q';

const ICON_PATHS = {
  // 재화·상태
  cash:    '<circle cx="12" cy="12" r="9.5" fill="#fbbf24" stroke="#b45309" stroke-width="2"/><circle cx="12" cy="12" r="6.5" fill="#f59e0b" stroke="#fef08a" stroke-width="1.2"/><text x="12" y="16" text-anchor="middle" font-size="11" font-weight="900" fill="#fff">C</text>',
  ticket:  '<path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4V7z" fill="#3b82f6" stroke="#1d4ed8" stroke-width="1.8"/><polygon points="12,7.5 13.4,10.5 16.6,10.8 14.2,13 14.9,16.2 12,14.5 9.1,16.2 9.8,13 7.4,10.8 10.6,10.5" fill="#fde047"/>',
  potion:  '<rect x="9" y="2.5" width="6" height="3" rx="1" fill="#d97706" stroke="#78350f" stroke-width="1.4"/><path d="M9.5 5.5h5v2.5l4.2 7.2A4.5 4.5 0 0 1 14.8 22H9.2a4.5 4.5 0 0 1-3.9-6.8L9.5 8V5.5z" fill="#10b981" stroke="#065f46" stroke-width="1.8"/><path d="M7.5 16.5c1.5-1 3.5-1 5 0s3.5 1 4.5 0" fill="none" stroke="#a7f3d0" stroke-width="2" stroke-linecap="round"/>',
  star:    '<polygon points="12,2 15,9 22,9.5 16.5,14.2 18.2,21.2 12,17.4 5.8,21.2 7.5,14.2 2,9.5 9,9" fill="#facc15" stroke="#b45309" stroke-width="1.5"/>',
  starDim: '<polygon points="12,2 15,9 22,9.5 16.5,14.2 18.2,21.2 12,17.4 5.8,21.2 7.5,14.2 2,9.5 9,9" fill="#cbd5e1" stroke="#94a3b8" stroke-width="1.3"/>',
  crown:   '<path d="M3 18L5 7l4.5 4L12 5l2.5 6L19 7l2 11H3z" fill="#facc15" stroke="#b45309" stroke-width="1.8" stroke-linejoin="round"/>',
  // 하단 4탭 RPG 아이콘
  navBattle: '<path d="M5 19l5-5m9-9l-9 9m0 0l-3-3m12-6l-4 1-7 7m1 4l-3-3" stroke="#ef4444" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M19 19l-5-5M5 5l9 9" stroke="#f59e0b" stroke-width="2.2" stroke-linecap="round"/>',
  navSummon: '<polygon points="12,2 14.8,8.5 22,9.3 16.5,14 18.2,21 12,17.3 5.8,21 7.5,14 2,9.3 9.2,8.5" fill="#facc15" stroke="#b45309" stroke-width="1.8"/><circle cx="12" cy="12" r="3" fill="#fff"/>',
  navMerge:  '<circle cx="7" cy="7" r="4" fill="#38bdf8" stroke="#0369a1" stroke-width="1.6"/><circle cx="17" cy="7" r="4" fill="#fb923c" stroke="#c2410c" stroke-width="1.6"/><path d="M7 11v2a3 3 0 0 0 3 3h4a3 3 0 0 0 3-3v-2M12 16v5" fill="none" stroke="#10b981" stroke-width="2.4" stroke-linecap="round"/><polygon points="12,22 9,18.5 15,18.5" fill="#10b981"/>',
  navCodex:  '<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v18H6.5A2.5 2.5 0 0 0 4 22V4.5z" fill="#fbbf24" stroke="#92400e" stroke-width="1.8"/><path d="M8 6.5h8M8 10.5h6" stroke="#92400e" stroke-width="1.8" stroke-linecap="round"/><polygon points="14.5,12.5 15.6,14.8 18,15.1 16.2,16.8 16.7,19.2 14.5,18 12.3,19.2 12.8,16.8 11,15.1 13.4,14.8" fill="#ef4444"/>',
  navShop:   '<path d="M4 9l1.5-5h13L20 9v2a2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0V9z" fill="#ef4444" stroke="#991b1b" stroke-width="1.6"/><path d="M5 13v7h14v-7" fill="#fef3c7" stroke="#b45309" stroke-width="1.8"/><rect x="10" y="15" width="4" height="5" fill="#d97706"/>',
  // 역할·장비·소모품·유틸
  sword:   '<path d="M14.5 3.5l6 6-9.5 9.5-3.5.5.5-3.5L17.5 6.5z" fill="#f97316" stroke="#9a3412" stroke-width="1.8"/><path d="M6 14l4 4" stroke="#9a3412" stroke-width="2.2"/>',
  shield:  '<path d="M12 3l8 3v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-3z" fill="#3b82f6" stroke="#1d4ed8" stroke-width="1.8"/>',
  helm:    '<path d="M5 14a7 7 0 0 1 14 0v4H5v-4z" fill="#8b5cf6" stroke="#5b21b6" stroke-width="1.8"/><path d="M12 4v6" stroke="#fde047" stroke-width="2.5"/>',
  bow:     '<path d="M6 18C6 10 10 6 18 6" fill="none" stroke="#0284c7" stroke-width="2.4" stroke-linecap="round"/><path d="M6 18L18 6M13 6h5v5" fill="none" stroke="#f59e0b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  bolt:    '<polygon points="13,2 4,14 11,14 10,22 20,10 13,10" fill="#38bdf8" stroke="#0369a1" stroke-width="1.7" stroke-linejoin="round"/>',
  flame:   '<path d="M12 2c2 4 6 5.5 6 10.5a6 6 0 1 1-12 0c0-3 1.5-5 3-6.5 0 2 1.2 3 2 3 0-3 1-5 1-7z" fill="#ef4444" stroke="#991b1b" stroke-width="1.6"/><path d="M12 11c1.5 1.8 2.5 3 2.5 5a2.5 2.5 0 1 1-5 0c0-2 1.5-3.5 2.5-5z" fill="#fde047"/>',
  sparkle: '<path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z" fill="#facc15" stroke="#b45309" stroke-width="1.4"/>',
  map:     '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2V6z" fill="#fef3c7" stroke="#b45309" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 4v14M15 6v14" stroke="#d97706" stroke-width="1.5"/>',
  gear:    '<circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  book:    '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22V5.5z" fill="#fbbf24" stroke="#92400e" stroke-width="1.8"/><path d="M8 7h8M8 11h6" stroke="#92400e" stroke-width="1.8" stroke-linecap="round"/>',
  lock:    '<rect x="5" y="11" width="14" height="10" rx="2" fill="#f59e0b" stroke="#92400e" stroke-width="1.8"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="#92400e" stroke-width="2"/>',
  unlock:  '<rect x="5" y="11" width="14" height="10" rx="2" fill="#e2e8f0" stroke="#64748b" stroke-width="1.8"/><path d="M8 11V8a4 4 0 0 1 7.5-1.5" fill="none" stroke="#64748b" stroke-width="2"/>',
  clock:   '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  merge:   '<path d="M7 5v5l5 4 5-4V5M12 14v6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  volOn:   '<path d="M11 5L6 9H3v6h3l5 4V5z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  volOff:  '<path d="M11 5L6 9H3v6h3l5 4V5z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  autoParty: '<circle cx="12" cy="7.5" r="3.2" fill="#f59e0b" stroke="#92400e" stroke-width="1.5"/><path d="M6.5 18.5c0-3 2.4-5 5.5-5s5.5 2 5.5 5" fill="#fbbf24" stroke="#92400e" stroke-width="1.5" stroke-linecap="round"/><circle cx="5.2" cy="10.5" r="2.2" fill="#38bdf8" stroke="#0369a1" stroke-width="1.3"/><path d="M2 18.5c0-2 1.3-3.4 3.2-3.4" fill="none" stroke="#0369a1" stroke-width="1.6" stroke-linecap="round"/><circle cx="18.8" cy="10.5" r="2.2" fill="#a855f7" stroke="#6b21a8" stroke-width="1.3"/><path d="M22 18.5c0-2-1.3-3.4-3.2-3.4" fill="none" stroke="#6b21a8" stroke-width="1.6" stroke-linecap="round"/>'
};

export function svgIcon(name, size = 18) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" class="mrg-ico" aria-hidden="true">${ICON_PATHS[name] || ''}</svg>`;
}

export function roleIconName(roleId) {
  if (roleId === 'melee') return 'shield';
  if (roleId === 'ranged') return 'bow';
  return 'bolt';
}

export function renderLevelStars(level, maxLevel = 5) {
  const show = Math.min(5, maxLevel);
  const filled = Math.min(5, level);
  let html = '<span class="mrg-hc-stars">';
  for (let i = 0; i < show; i++) {
    html += svgIcon(i < filled ? 'star' : 'starDim', 11);
  }
  if (level > 5) html += `<strong style="font-size:10px;color:#dc2626;margin-left:2px">+${level - 5}</strong>`;
  html += '</span>';
  return html;
}

/**
 * 기존 math-world MythRPG.art.renderHeroPortrait 직결 (단독 모드 미로드 시 치비 SVG 폴백)
 */
export function heroPortraitSvg(heroId, size = 50, locked = false) {
  const meta = HERO_MAP[heroId];
  if (!meta) return '';
  const g = GRADE_MAP[meta.grade];

  try {
    const mythArt = window.MythRPG && window.MythRPG.art;
    if (mythArt && typeof mythArt.renderHeroPortrait === 'function') {
      const thumb = mythArt.renderHeroPortrait(heroId, Boolean(locked));
      if (thumb && thumb.indexOf('<svg') !== -1) {
        return `<span class="mrg-art-wrap" style="width:${size}px;height:${size}px;background:${g.bg};border:2.2px solid ${g.color};">${thumb}</span>`;
      }
    }
  } catch (_) {}

  // 단독 실행 폴백 치비 SVG
  const [c1, c2, c3] = meta.colors;
  const roleMark = meta.role === 'melee'
    ? `<path d="M40 30 L48 16" stroke="${c2}" stroke-width="3.5" stroke-linecap="round"/>`
    : meta.role === 'ranged'
    ? `<path d="M41 18 Q48 25 41 34" fill="none" stroke="${c2}" stroke-width="2.8" stroke-linecap="round"/>`
    : `<circle cx="43" cy="22" r="5" fill="${c2}" stroke="${c3}" stroke-width="1.5"/>`;

  return `<span class="mrg-art-wrap" style="width:${size}px;height:${size}px;">
    <svg width="${size}" height="${size}" viewBox="0 0 56 56" aria-hidden="true">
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
    </svg>
  </span>`;
}

/**
 * 기존 math-world MythRPG.art.renderItemThumb 직결 (상점 장비 12종 실물 일러스트 표시)
 */
export function equipThumbSvg(catalogKey, size = 46) {
  const cat = EQUIP_CATALOG_MAP[catalogKey];
  if (!cat) return '';
  const g = GRADE_MAP[cat.grade];

  try {
    const mythData = window.MythRPG && window.MythRPG.data;
    const mythArt = window.MythRPG && window.MythRPG.art;
    if (mythData && mythArt && typeof mythData.getItem === 'function' && typeof mythArt.renderItemThumb === 'function') {
      const mythItem = mythData.getItem(cat.mythEquipId);
      if (mythItem) {
        const thumb = mythArt.renderItemThumb(mythItem, false);
        if (thumb && thumb.indexOf('<svg') !== -1) {
          return `<span class="mrg-art-wrap" style="width:${size}px;height:${size}px;background:${g.bg};border:2px solid ${g.color};">${thumb}</span>`;
        }
      }
    }
  } catch (_) {}

  const ico = cat.slot === 'weapon' ? 'sword' : (cat.slot === 'armor' ? 'shield' : 'helm');
  return `<span class="mrg-art-wrap" style="width:${size}px;height:${size}px;background:${g.bg};border:2px solid ${g.color};">${svgIcon(ico, Math.round(size * 0.65))}</span>`;
}
export function gradeBadgeSvg(gradeId, size = 15) {
  const g = GRADE_MAP[gradeId] || GRADE_MAP.common;
  let shape = '';
  if (gradeId === 'common') {
    shape = `<circle cx="12" cy="12" r="8.5" fill="${g.color}" stroke="#ffffff" stroke-width="2.2"/>`;
  } else if (gradeId === 'uncommon') {
    shape = `<polygon points="12,2.5 20.5,12 12,21.5 3.5,12" fill="${g.color}" stroke="#ffffff" stroke-width="2.2"/>`;
  } else if (gradeId === 'rare') {
    shape = `<polygon points="12,2.2 20.5,7 20.5,17 12,21.8 3.5,17 3.5,7" fill="${g.color}" stroke="#ffffff" stroke-width="2.2"/>`;
  } else if (gradeId === 'epic') {
    shape = `<polygon points="12,2 20,8 17.2,19.5 12,22 6.8,19.5 4,8" fill="${g.color}" stroke="#ffffff" stroke-width="2.2"/>`;
  } else if (gradeId === 'legendary') {
    shape = `<path d="M3 18L4.5 7l4.5 4L12 4.5 15 11l4.5-4L21 18H3z" fill="${g.color}" stroke="#ffffff" stroke-width="2" stroke-linejoin="round"/>`;
  } else {
    shape = `<polygon points="12,1.5 14.8,8 22,8.8 16.5,13.6 18.2,21 12,17.2 5.8,21 7.5,13.6 2,8.8 9.2,8" fill="${g.color}" stroke="#fde047" stroke-width="1.8"/>`;
  }
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" class="mrg-ico mrg-grade-ico" aria-hidden="true">${shape}<circle cx="9.5" cy="9" r="2" fill="rgba(255,255,255,0.65)"/></svg>`;
}

export function gradeIconTag(gradeId) {
  const g = GRADE_MAP[gradeId] || GRADE_MAP.common;
  return `<span class="mrg-grade-tag" style="background:${g.color}">${gradeBadgeSvg(gradeId, 12)}<span>${g.name}</span></span>`;
}
