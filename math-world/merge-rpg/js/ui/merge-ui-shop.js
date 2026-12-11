/**
 * merge-rpg/js/ui/merge-ui-shop.js (v3.0)
 * 캐쉬 상점: 추가 소환권(50C 고정가·무제한) + 1판용 부스터 3종(30C)
 */
import { CONSUMABLES, RULES } from '../data/merge-config.js?v=20261211e';
import { mergeStore } from '../core/merge-store.js?v=20261211e';
import { svgIcon, boosterIconName } from './merge-ui-icons.js?v=20261211e';

export function renderShopTabHTML(state) {
  const cash = mergeStore.getCash();
  const p1 = RULES.TICKET_CASH_PRICE;
  const p5 = RULES.TICKET_CASH_PRICE * 5;

  const boosterCards = Object.values(CONSUMABLES).map((item) => {
    const owned = Number(state.consumables[item.id]) || 0;
    const canBuy = cash >= item.price;
    return `
      <div class="mrg-item-row" style="border-left:5px solid ${item.color}">
        <div class="mrg-item-left">
          <span class="mrg-art-wrap" style="width:46px;height:46px;background:#fef9c3;border:2px solid ${item.color};">
            ${svgIcon(boosterIconName(item.id), 26)}
          </span>
          <div class="mrg-item-info">
            <strong style="color:${item.color}">${item.name}</strong>
            <small>${item.desc} · 보유 ${owned}개</small>
          </div>
        </div>
        <button type="button" class="mrg-btn-buy" data-action="buy-cons" data-id="${item.id}" ${canBuy ? '' : 'disabled'}>
          ${svgIcon('cash', 14)} ${item.price}C
        </button>
      </div>
    `;
  }).join('');

  return `
    <div class="mrg-shop-sec">
      <h4>${svgIcon('ticket', 18)} 추가 소환권 (일일 무제한)</h4>
      <div class="mrg-ticket-shop-card">
        <p class="mrg-shop-desc">근거리(꼬마 아폴론) 또는 원거리(이카로스)를 즉시 소환할 수 있어요.</p>
        <div class="mrg-ticket-btns">
          <button type="button" class="mrg-btn-buy is-lg" data-action="buy-ticket" data-count="1" ${cash >= p1 ? '' : 'disabled'}>
            ${svgIcon('ticket', 16)} 1장 · ${p1}C
          </button>
          <button type="button" class="mrg-btn-buy is-lg is-gold" data-action="buy-ticket" data-count="5" ${cash >= p5 ? '' : 'disabled'}>
            ${svgIcon('ticket', 16)} 5장 · ${p5}C
          </button>
        </div>
      </div>
    </div>

    <div class="mrg-shop-sec">
      <h4>${svgIcon('bolt', 18)} 1판용 전투 부스터</h4>
      ${boosterCards}
    </div>
  `;
}
