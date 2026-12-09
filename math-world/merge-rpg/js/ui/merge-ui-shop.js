/**
 * merge-rpg/js/ui/merge-ui-shop.js
 * 미취학 그림 중심 상점 (장비 12종 MythRPG.art 일러스트 · 무기/의상 Lv.5 강화 · 60% 환급)
 */
import { GRADE_MAP } from '../data/merge-config.js?v=20261209i';
import { HERO_MAP } from '../data/merge-heroes.js?v=20261209i';
import {
  EQUIP_SLOTS, EQUIP_GRADE_MAP, EQUIP_CATALOG, EQUIP_CATALOG_MAP, CONSUMABLES,
  getEquipBonus, getEquipUpgradeCost, getSellRefund
} from '../data/merge-catalog.js?v=20261209i';
import { mergeStore } from '../core/merge-store.js?v=20261209i';
import { svgIcon, equipThumbSvg } from './merge-ui-icons.js?v=20261209i';

export function renderShopTabHTML(state, shopSub) {
  const cash = mergeStore.getCash();
  const subTabs = `
    <div class="mrg-sub-tabs">
      <button type="button" class="mrg-sub-tab ${shopSub === 'buy' ? 'is-active' : ''}" data-action="shop-sub" data-sub="buy">${svgIcon('navShop', 16)} 사기</button>
      <button type="button" class="mrg-sub-tab ${shopSub === 'bag' ? 'is-active' : ''}" data-action="shop-sub" data-sub="bag">${svgIcon('sparkle', 16)} 가방 · 강화 (${state.equipments.length})</button>
    </div>
  `;

  if (shopSub === 'buy') {
    const cons = Object.values(CONSUMABLES).map((c) => {
      const ico = c.id === 'lightning_candy' ? 'bolt' : 'flame';
      return `<div class="mrg-item-row">
        <div class="mrg-item-left">
          <span class="mrg-art-wrap" style="width:46px;height:46px;background:#fef3c7;border:2px solid ${c.color};">${svgIcon(ico, 28)}</span>
          <div class="mrg-item-info">
            <strong style="color:${c.color}">${c.name}</strong>
            <small>${c.id === 'lightning_candy' ? '속도 +20%' : '공격력 +15%'} · 보유 ${state.consumables[c.id] || 0}</small>
          </div>
        </div>
        <button type="button" class="mrg-btn-buy" data-action="buy-cons" data-id="${c.id}" ${cash < c.price ? 'disabled' : ''}>
          ${svgIcon('cash', 14)} ${c.price}
        </button>
      </div>`;
    }).join('');

    const groups = ['weapon', 'armor', 'helm'].map((slotId) => {
      const sl = EQUIP_SLOTS[slotId];
      const iconName = slotId === 'weapon' ? 'sword' : (slotId === 'armor' ? 'shield' : 'helm');
      const rows = EQUIP_CATALOG.filter((c) => c.slot === slotId).map((cat) => {
        const g = EQUIP_GRADE_MAP[cat.grade];
        const gs = GRADE_MAP[cat.grade];
        const pct = slotId === 'helm' ? `+${Math.round(g.helmBonus * 100)}%` : `+${Math.round(g.waBase * 100)}% → +${Math.round((g.waBase + g.waStep * 4) * 100)}%`;
        return `<div class="mrg-item-row" style="border-left:5px solid ${gs.color}">
          <div class="mrg-item-left">
            ${equipThumbSvg(cat.key, 48)}
            <div class="mrg-item-info">
              <strong style="color:${gs.color}">[${g.name}] ${cat.name}</strong>
              <small>${sl.statLabel} ${pct}</small>
            </div>
          </div>
          <button type="button" class="mrg-btn-buy" data-action="buy-equip" data-key="${cat.key}" ${cash < g.price ? 'disabled' : ''}>
            ${svgIcon('cash', 14)} ${g.price.toLocaleString()}
          </button>
        </div>`;
      }).join('');
      return `<div class="mrg-shop-sec"><h4>${svgIcon(iconName, 17)} ${sl.name}</h4>${rows}</div>`;
    }).join('');

    return `${subTabs}<div class="mrg-shop-sec"><h4>${svgIcon('bolt', 17)} 반짝 부스터 (1판용)</h4>${cons}</div>${groups}`;
  }

  const sorted = [...state.equipments].sort((a, b) => {
    const ga = GRADE_MAP[a.grade].order;
    const gb = GRADE_MAP[b.grade].order;
    return ga !== gb ? gb - ga : b.level - a.level;
  });

  const bag = sorted.map((eq) => {
    const cat = EQUIP_CATALOG_MAP[eq.catalogKey];
    const sl = EQUIP_SLOTS[eq.slot];
    const gs = GRADE_MAP[eq.grade];
    const upCost = getEquipUpgradeCost(eq);
    const refund = getSellRefund(eq);
    const owner = eq.equippedBy ? state.heroes.find((h) => h.uid === eq.equippedBy) : null;
    const ownerName = owner ? HERO_MAP[owner.heroId].name : null;

    return `<div class="mrg-item-row" style="border-left:5px solid ${gs.color}">
      <div class="mrg-item-left">
        ${equipThumbSvg(eq.catalogKey, 46)}
        <div class="mrg-item-info">
          <div>
            <strong style="color:${gs.color}">${cat.name}</strong>
            ${sl.upgradeable ? `<span class="mrg-lv-chip">Lv.${eq.level}/5</span>` : '<span class="mrg-lv-chip is-fixed">고정</span>'}
          </div>
          <small>${sl.statLabel} +${Math.round(getEquipBonus(eq) * 100)}% ${ownerName ? `· ${ownerName}` : ''}</small>
        </div>
      </div>
      <div class="mrg-btn-row">
        ${upCost !== null
          ? `<button type="button" class="mrg-mini-btn is-primary" data-action="upgrade-equip" data-uid="${eq.uid}" ${cash < upCost ? 'disabled' : ''}>강화 ${upCost}C</button>`
          : (sl.upgradeable ? '<span class="mrg-max-tag">MAX</span>' : '')}
        ${ownerName
          ? `<button type="button" class="mrg-mini-btn" data-action="unequip-from-bag" data-hero="${owner.uid}" data-slot="${eq.slot}">벗기</button>`
          : `<button type="button" class="mrg-mini-btn is-danger" data-action="sell-equip" data-uid="${eq.uid}">+${refund}C</button>`}
      </div>
    </div>`;
  }).join('');

  return `${subTabs}${bag || '<div class="mrg-empty-box">가방이 비어 있어요! 상점에서 장비를 사 오세요.</div>'}`;
}

export function renderLegendSellConfirmHTML(eq) {
  const refund = getSellRefund(eq);
  return `
    <h3>전설 장비 팔까요?</h3>
    <p class="mrg-modal-sub">전설 <strong>${EQUIP_CATALOG_MAP[eq.catalogKey].name}</strong>을 팔고 <strong>+${refund}캐쉬</strong>를 돌려받아요.</p>
    <div class="mrg-modal-actions">
      <button type="button" class="mrg-btn-primary" data-action="confirm-sell" data-uid="${eq.uid}">팔기</button>
      <button type="button" class="mrg-btn-secondary" data-action="close-modal">취소</button>
    </div>
  `;
}
