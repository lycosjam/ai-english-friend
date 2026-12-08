/**
 * merge-rpg/js/ui/merge-ui-shop.js
 * 장비 상점(3슬롯×4등급) · 무기/의상 Lv.5 강화 · 60% 환급 판매 · 1판 소모품 2종
 */
import { GRADE_MAP } from '../data/merge-config.js';
import { HERO_MAP } from '../data/merge-heroes.js';
import {
  EQUIP_SLOTS, EQUIP_GRADE_MAP, EQUIP_CATALOG, EQUIP_CATALOG_MAP, CONSUMABLES,
  getEquipBonus, getEquipUpgradeCost, getSellRefund
} from '../data/merge-catalog.js';
import { mergeStore } from '../core/merge-store.js';
import { svgIcon } from './merge-ui-icons.js';

export function renderShopTabHTML(state, shopSub) {
  const cash = mergeStore.getCash();
  const subTabs = `
    <div class="mrg-sub-tabs">
      <button type="button" class="mrg-sub-tab ${shopSub === 'buy' ? 'is-active' : ''}" data-action="shop-sub" data-sub="buy">상점 구매</button>
      <button type="button" class="mrg-sub-tab ${shopSub === 'bag' ? 'is-active' : ''}" data-action="shop-sub" data-sub="bag">보관함 · 강화 (${state.equipments.length})</button>
    </div>
  `;

  if (shopSub === 'buy') {
    const cons = Object.values(CONSUMABLES).map((c) => `
      <div class="mrg-item-row">
        <div class="mrg-item-info">
          <strong style="color:${c.color}">${c.name}</strong>
          <small>${c.desc} (보유 ${state.consumables[c.id] || 0}개)</small>
        </div>
        <button type="button" class="mrg-btn-buy" data-action="buy-cons" data-id="${c.id}" ${cash < c.price ? 'disabled' : ''}>${c.price}C</button>
      </div>`).join('');

    const groups = ['weapon', 'armor', 'helm'].map((slotId) => {
      const sl = EQUIP_SLOTS[slotId];
      const iconName = slotId === 'weapon' ? 'sword' : (slotId === 'armor' ? 'shield' : 'helm');
      const rows = EQUIP_CATALOG.filter((c) => c.slot === slotId).map((cat) => {
        const g = EQUIP_GRADE_MAP[cat.grade];
        const gs = GRADE_MAP[cat.grade];
        const txt = slotId === 'helm'
          ? `${sl.statLabel} +${Math.round(g.helmBonus * 100)}% (강화 제외)`
          : `${sl.statLabel} +${Math.round(g.waBase * 100)}% → +${Math.round((g.waBase + g.waStep * 4) * 100)}%`;
        return `<div class="mrg-item-row" style="border-left:4px solid ${gs.color}">
          <div class="mrg-item-info">
            <strong style="color:${gs.color}">[${g.name}] ${cat.name}</strong>
            <small>${txt}</small>
          </div>
          <button type="button" class="mrg-btn-buy" data-action="buy-equip" data-key="${cat.key}" ${cash < g.price ? 'disabled' : ''}>${g.price.toLocaleString()}C</button>
        </div>`;
      }).join('');
      return `<div class="mrg-shop-sec"><h4>${svgIcon(iconName, 15)} ${sl.name} (${sl.statLabel} %)</h4>${rows}</div>`;
    }).join('');

    return `${subTabs}<div class="mrg-shop-sec"><h4>1판용 전투 소모품 (판당 최대 1개)</h4>${cons}</div>${groups}`;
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

    return `<div class="mrg-item-row" style="border-left:4px solid ${gs.color}">
      <div class="mrg-item-info">
        <div>
          <strong style="color:${gs.color}">[${gs.name}] ${cat.name}</strong>
          ${sl.upgradeable ? `<span class="mrg-lv-chip">Lv.${eq.level}/5</span>` : '<span class="mrg-lv-chip is-fixed">고정</span>'}
        </div>
        <small>${sl.statLabel} +${Math.round(getEquipBonus(eq) * 100)}% ${ownerName ? `· <strong>${ownerName} 장착중</strong>` : '· 보관함'}</small>
      </div>
      <div class="mrg-btn-row">
        ${upCost !== null
          ? `<button type="button" class="mrg-mini-btn is-primary" data-action="upgrade-equip" data-uid="${eq.uid}" ${cash < upCost ? 'disabled' : ''}>강화 ${upCost}C</button>`
          : (sl.upgradeable ? '<span class="mrg-max-tag">MAX</span>' : '')}
        ${ownerName
          ? `<button type="button" class="mrg-mini-btn" data-action="unequip-from-bag" data-hero="${owner.uid}" data-slot="${eq.slot}">해제</button>`
          : `<button type="button" class="mrg-mini-btn is-danger" data-action="sell-equip" data-uid="${eq.uid}">판매 +${refund}C</button>`}
      </div>
    </div>`;
  }).join('');

  return `${subTabs}<div class="mrg-info-strip">구형 장비 판매 시 누적 투입 캐쉬(구매+강화)의 60%를 환급합니다.</div>${bag || '<div class="mrg-empty-box">보유 장비가 없습니다.</div>'}`;
}

export function renderLegendSellConfirmHTML(eq) {
  const refund = getSellRefund(eq);
  return `
    <h3>전설 장비 판매 확인</h3>
    <p class="mrg-modal-sub">전설 등급 <strong>${EQUIP_CATALOG_MAP[eq.catalogKey].name}</strong>을 판매하고 <strong>+${refund}캐쉬</strong>를 환급받을까요?</p>
    <div class="mrg-modal-actions">
      <button type="button" class="mrg-btn-primary" data-action="confirm-sell" data-uid="${eq.uid}">판매 확정</button>
      <button type="button" class="mrg-btn-secondary" data-action="close-modal">취소</button>
    </div>
  `;
}
