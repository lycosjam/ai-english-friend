/* =========================================================
 * js/town/town-ui-views.js · 3D 직업 마을 UI 순수 HTML 뷰 렌더러
 * ========================================================= */
import {
  TOWN_TABS,
  getTownItem,
  getTownItemsByTab
} from './town-data.js?v=20261231c';
import {
  getOwnedCount,
  getPlacedCount,
  getAvailableCount
} from './town-store.js?v=20261231c';

function esc(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getDraftReasonText(reason) {
  if (reason === 'portal_zone') return '포털 앞 금지';
  if (reason === 'overlap') return '다른 건물과 겹침';
  if (reason === 'out_of_bounds') return '배치 영역 밖';
  return '배치 불가';
}

export function renderTownTopBar({ buildMode }) {
  const buildBtn = buildMode
    ? '<button type="button" class="town-pill-btn is-done" data-tn-act="toggle-build"><span>🎉</span><span>꾸미기 끝</span></button>'
    : '<button type="button" class="town-pill-btn is-build" data-tn-act="toggle-build"><span>🛠️</span><span>꾸미기</span></button>';

  return (
    '<div class="town-top-bar">' +
    '<div class="town-top-badge">🏘️ 직업 마을</div>' +
    '<div class="town-top-actions">' + buildBtn + '</div>' +
    '</div>'
  );
}

export function renderTownDraftBar({ buildMode, currentDraft, draftMoveActive }) {
  if (!buildMode || !currentDraft) return '';
  const def = getTownItem(currentDraft.itemId);
  const name = def ? def.name : '건물';
  const ico = def ? def.icon : '🏘️';
  const valid = !!currentDraft.valid;
  const isMove = currentDraft.mode === 'move';
  const moveOn = draftMoveActive !== false;
  const statusCls = valid ? 'is-ok' : 'is-bad';
  const statusTxt = valid
    ? (moveOn ? '드래그 이동' : '화면 팬 중')
    : getDraftReasonText(currentDraft.reason);

  return (
    '<div class="mw-slim-edit-bar town-draft-dock" role="region" aria-label="건물 편집 바">' +
    '<div class="mw-slim-meta">' +
    '<span class="mw-slim-title">' + ico + ' ' + esc(name) + ' (' + currentDraft.fw + '×' + currentDraft.fd + ')</span>' +
    '<span class="mw-slim-status ' + statusCls + '">' + esc(statusTxt) + '</span>' +
    '<button type="button" class="mw-slim-cancel" data-tn-act="draft-cancel" aria-label="취소">✕</button>' +
    '</div>' +
    '<div class="mw-slim-btns">' +
    '<button type="button" class="mw-slim-btn is-move' + (moveOn ? ' is-active' : '') + '" data-tn-act="draft-move-toggle">↔ 이동</button>' +
    '<button type="button" class="mw-slim-btn is-rot" data-tn-act="draft-rotate">↻ 회전</button>' +
    (isMove
      ? '<button type="button" class="mw-slim-btn is-store" data-tn-act="draft-store">📦 보관</button>'
      : '<button type="button" class="mw-slim-btn is-cancel-btn" data-tn-act="draft-cancel">✕ 취소</button>') +
    '<button type="button" class="mw-slim-btn is-confirm" data-tn-act="draft-confirm"' + (valid ? '' : ' disabled') + '>✓ 완료</button>' +
    '</div>' +
    '</div>'
  );
}

export function renderTownBuildDrawer({ buildMode, currentDraft, drawerCollapsed, activeTab, cash }) {
  if (!buildMode || currentDraft) return '';

  if (drawerCollapsed) {
    return (
      '<div class="town-build-drawer mw-drawer-collapsed" role="region" aria-label="마을 꾸미기 서랍 접힘">' +
      '<div class="mw-collapsed-bar">' +
      '<button type="button" class="mw-drawer-handle is-collapsed" data-tn-act="toggle-drawer">▲ 아이템 열기</button>' +
      '<span class="town-drawer-cash">💰 ' + cash.toLocaleString() + 'C</span>' +
      '</div>' +
      '</div>'
    );
  }

  const tabsHtml = TOWN_TABS.map((t) => {
    const isAct = t.id === activeTab;
    return (
      '<button type="button" class="town-tab-btn' + (isAct ? ' is-active' : '') + '" data-tn-tab="' + esc(t.id) + '">' +
      t.icon + ' ' + esc(t.label) +
      '</button>'
    );
  }).join('');

  const items = getTownItemsByTab(activeTab);
  const cardsHtml = items.map((item) => {
    const owned = getOwnedCount(item.id);
    const placed = getPlacedCount(item.id);
    const avail = getAvailableCount(item.id);
    const canAfford = cash >= item.price;
    const isMaxed = !!(item.maxOwned && owned >= item.maxOwned && avail === 0);

    let badgeHtml = '';
    let ctaHtml = '';
    if (avail > 0) {
      badgeHtml = '<span class="town-card-badge is-avail">배치 가능 ' + avail + '</span>';
      ctaHtml = '<span class="town-card-cta is-place">터치해 배치</span>';
    } else if (isMaxed) {
      badgeHtml = '<span class="town-card-badge is-placed">설치됨 ' + placed + '/' + owned + '</span>';
      ctaHtml = '<span class="town-card-cta is-done">' + (item.starterFree ? '기본 설치됨' : '설치 완료') + '</span>';
    } else {
      badgeHtml = owned > 0
        ? '<span class="town-card-badge is-placed">설치됨 ' + placed + '</span>'
        : '<span class="town-card-badge is-lock">미보유</span>';
      ctaHtml = '<span class="town-card-cta ' + (canAfford ? 'is-buy' : 'is-poor') + '">💰 ' + item.price + 'C</span>';
    }

    const extraBuyBtn = (avail > 0 && item.price > 0 && !(item.maxOwned && owned >= item.maxOwned))
      ? '<button type="button" class="town-card-plus" data-tn-buy-extra="' + esc(item.id) + '" title="하나 더 구매">+' + item.price + 'C</button>'
      : '';

    return (
      '<div class="town-item-card' + (avail > 0 ? ' is-ready' : '') + (isMaxed ? ' is-maxed' : '') + '" data-tn-item="' + esc(item.id) + '">' +
      extraBuyBtn +
      '<div class="town-card-ico">' + item.icon + '</div>' +
      '<div class="town-card-name">' + esc(item.name) + '</div>' +
      '<div class="town-card-size">' + item.footprint.w + '×' + item.footprint.d + 'm</div>' +
      badgeHtml +
      ctaHtml +
      '</div>'
    );
  }).join('');

  return (
    '<div class="town-build-drawer" role="region" aria-label="마을 꾸미기 서랍">' +
    '<div class="mw-drawer-handle-row">' +
    '<button type="button" class="mw-drawer-handle" data-tn-act="toggle-drawer">▼ 접기</button>' +
    '<span class="town-drawer-cash">💰 ' + cash.toLocaleString() + 'C</span>' +
    '</div>' +
    '<div class="town-tab-bar" role="tablist">' + tabsHtml + '</div>' +
    '<div class="town-item-grid">' + cardsHtml + '</div>' +
    '</div>'
  );
}
