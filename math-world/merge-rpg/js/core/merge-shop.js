/**
 * merge-rpg/js/core/merge-shop.js (v3.0)
 * 캐쉬 상점: 추가 소환권(50C 고정가·무제한) + 1판용 부스터 3종(30C)
 */
import { CONSUMABLES, RULES } from '../data/merge-config.js?v=20261211e';
import { mergeStore } from './merge-store.js?v=20261211e';

export function buyTickets(count = 1) {
  const n = Math.max(1, Math.floor(Number(count) || 1));
  const cost = n * RULES.TICKET_CASH_PRICE;
  if (mergeStore.getCash() < cost) {
    return { ok: false, reason: 'no_cash', cost, message: `캐쉬가 부족해요! (${cost}C 필요)` };
  }
  const ok = mergeStore.spendCash(cost, 'buy_tickets');
  if (!ok) {
    return { ok: false, reason: 'no_cash', cost, message: '캐쉬 차감에 실패했어요.' };
  }
  mergeStore.addTickets(n, 'buy_tickets');
  return { ok: true, count: n, cost, totalTickets: mergeStore.state.tickets };
}

export function buyConsumable(typeId) {
  const item = CONSUMABLES[typeId];
  if (!item) return { ok: false, reason: 'invalid_item', message: '알 수 없는 상품이에요.' };
  if (mergeStore.getCash() < item.price) {
    return { ok: false, reason: 'no_cash', cost: item.price, message: `캐쉬가 부족해요! (${item.price}C 필요)` };
  }
  const ok = mergeStore.spendCash(item.price, 'buy_consumable');
  if (!ok) return { ok: false, reason: 'no_cash', message: '캐쉬가 부족해요!' };

  const s = mergeStore.state;
  s.consumables[typeId] = (Number(s.consumables[typeId]) || 0) + 1;
  mergeStore.save('buy_consumable');
  return { ok: true, item, count: s.consumables[typeId] };
}

export function selectBattleConsumable(typeId) {
  const s = mergeStore.state;
  if (!typeId || s.selectedConsumable === typeId) {
    s.selectedConsumable = null;
    mergeStore.save('select_booster');
    return null;
  }
  if (!CONSUMABLES[typeId] || (Number(s.consumables[typeId]) || 0) <= 0) {
    return s.selectedConsumable;
  }
  s.selectedConsumable = typeId;
  mergeStore.save('select_booster');
  return s.selectedConsumable;
}

export function consumeSelectedBooster() {
  const s = mergeStore.state;
  const id = s.selectedConsumable;
  if (!id || !CONSUMABLES[id]) return null;
  if ((Number(s.consumables[id]) || 0) <= 0) {
    s.selectedConsumable = null;
    mergeStore.save('clear_booster');
    return null;
  }
  s.consumables[id] -= 1;
  s.selectedConsumable = null;
  mergeStore.save('consume_booster');
  return CONSUMABLES[id];
}
