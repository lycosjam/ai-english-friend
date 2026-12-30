/* =========================================================
   js/shop/wardrobe-styles.js · 올림포스 꾸미기 가게 영웅 세트 전용 스타일 주입
   - shop-wardrobe.js 직전 로드 (Classic Script IIFE)
   - WorldApp._shopParts.injectShopSetStyles 공개
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const parts = (WorldApp._shopParts = WorldApp._shopParts || {});

  /* ===================== 0. 영웅 세트 전용 스타일 자동 주입 (world.css 무수정 호환) ===================== */
  function injectShopSetStyles() {
    if (document.getElementById('shop-wardrobe-sets-style')) return;
    const st = document.createElement('style');
    st.id = 'shop-wardrobe-sets-style';
    st.textContent =
      /* 5탭 상단 줄 (모바일 세로 ~ 태블릿 대응, 줄바꿈 없음) */
      '#shop-tabs.shop-tabs {' +
        'grid-template-columns: 1fr 1fr 1fr 1fr 1.32fr;' +
        'gap: 4px;' +
        'padding: 7px 8px;' +
      '}' +
      '#shop-tabs .shop-tab {' +
        'display: inline-flex;' +
        'align-items: center;' +
        'justify-content: center;' +
        'gap: 2px;' +
        'padding: 0 3px;' +
        'font-size: 12.5px;' +
        'white-space: nowrap;' +
        'min-width: 0;' +
        'overflow: hidden;' +
      '}' +
      '#shop-tabs .shop-tab.is-sets-tab {' +
        'background: #FFFBEB;' +
        'color: #B45309;' +
        'border-color: #FDE68A;' +
      '}' +
      '#shop-tabs .shop-tab.is-sets-tab.active {' +
        'background: linear-gradient(135deg, #F59E0B, #EA580C);' +
        'color: #FFFFFF;' +
        'border-color: #D97706;' +
      '}' +
      '@media (max-width: 380px) {' +
        '#shop-tabs .shop-tab { font-size: 11px; gap: 1px; height: 34px; }' +
        '#shop-tabs .shop-tab .tab-ico { font-size: 11px; }' +
      '}' +
      '@media (min-width: 500px) {' +
        '#shop-tabs.shop-tabs { gap: 6px; padding: 8px 10px; }' +
        '#shop-tabs .shop-tab { font-size: 14px; height: 38px; gap: 4px; }' +
      '}' +

      /* 기존 부위 카드 소속 태그 (누구 세트인지 즉시 표시) */
      '.shop-owner-tag {' +
        'font-size: 10px;' +
        'font-weight: 800;' +
        'color: #1D4ED8;' +
        'background: #EFF6FF;' +
        'border: 1px solid #BFDBFE;' +
        'padding: 1px 6px;' +
        'border-radius: 999px;' +
        'max-width: 100%;' +
        'white-space: nowrap;' +
        'overflow: hidden;' +
        'text-overflow: ellipsis;' +
      '}' +
      '.shop-owner-tag.is-solo {' +
        'color: #64748B;' +
        'background: #F1F5F9;' +
        'border-color: #E2E8F0;' +
      '}' +
      '.shop-card.is-owned-card { background: #F8FAFC; border-color: #86EFAC; }' +
      '.shop-card.is-equipped { background: #EFF6FF; border-color: #F59E0B; }' +

      /* 영웅 세트 하단 테마 탭 바 */
      '.shop-theme-tabs {' +
        'display: grid;' +
        'grid-template-columns: repeat(4, minmax(0, 1fr));' +
        'gap: 5px;' +
        'padding: 7px 10px;' +
        'background: #FFFBEB;' +
        'border-bottom: 1.5px solid #FDE68A;' +
        'flex-shrink: 0;' +
      '}' +
      '.shop-theme-tabs.is-hidden { display: none !important; }' +
      '.shop-theme-btn {' +
        'display: inline-flex;' +
        'align-items: center;' +
        'justify-content: center;' +
        'gap: 3px;' +
        'height: 33px;' +
        'padding: 0 4px;' +
        'border-radius: 999px;' +
        'border: 1.5px solid #E2E8F0;' +
        'background: #FFFFFF;' +
        'color: #475569;' +
        'font-family: var(--font-display, "Jua", sans-serif);' +
        'font-size: 12.5px;' +
        'white-space: nowrap;' +
        'cursor: pointer;' +
        'min-width: 0;' +
      '}' +
      '.shop-theme-btn.active {' +
        'background: #1E293B;' +
        'border-color: #0F172A;' +
        'color: #FEF08A;' +
        'box-shadow: 0 2px 6px rgba(15, 23, 42, 0.22);' +
      '}' +
      '@media (max-width: 380px) {' +
        '.shop-theme-btn { font-size: 11px; gap: 2px; height: 31px; }' +
      '}' +

      /* 세트 단위 묶음 리스트 & 카드 */
      '.shop-set-list {' +
        'display: flex;' +
        'flex-direction: column;' +
        'gap: 10px;' +
      '}' +
      '.shop-set-card {' +
        'background: #FFFFFF;' +
        'border: 2px solid #E2E8F0;' +
        'border-radius: 18px;' +
        'padding: 9px;' +
        'display: flex;' +
        'flex-direction: column;' +
        'gap: 8px;' +
        'box-shadow: 0 2px 8px rgba(15, 23, 42, 0.05);' +
      '}' +
      '.shop-set-card.is-complete {' +
        'border-color: #F59E0B;' +
        'background: linear-gradient(180deg, #FFFDF5 0%, #FFFFFF 100%);' +
      '}' +
      '.shop-set-head {' +
        'display: flex;' +
        'align-items: center;' +
        'justify-content: space-between;' +
        'gap: 6px;' +
        'flex-wrap: wrap;' +
      '}' +
      '.shop-set-title-wrap {' +
        'display: flex;' +
        'align-items: center;' +
        'gap: 5px;' +
        'min-width: 0;' +
        'flex: 1 1 auto;' +
      '}' +
      '.shop-set-name {' +
        'font-family: var(--font-display, "Jua", sans-serif);' +
        'font-size: 15px;' +
        'color: #0F172A;' +
        'white-space: nowrap;' +
        'overflow: hidden;' +
        'text-overflow: ellipsis;' +
      '}' +
      '.shop-set-prog {' +
        'font-size: 10.5px;' +
        'font-weight: 900;' +
        'padding: 2px 7px;' +
        'border-radius: 999px;' +
        'background: #F1F5F9;' +
        'color: #475569;' +
        'white-space: nowrap;' +
        'flex-shrink: 0;' +
      '}' +
      '.shop-set-prog.is-partial { background: #DCFCE7; color: #15803D; }' +
      '.shop-set-prog.is-full { background: #FEF3C7; color: #B45309; border: 1px solid #F59E0B; }' +
      '.shop-set-actions {' +
        'display: inline-flex;' +
        'align-items: center;' +
        'gap: 4px;' +
        'flex-shrink: 0;' +
      '}' +
      '.shop-set-btn {' +
        'height: 26px;' +
        'padding: 0 8px;' +
        'border-radius: 999px;' +
        'border: 1.5px solid #CBD5E1;' +
        'background: #F8FAFC;' +
        'color: #334155;' +
        'font-size: 11px;' +
        'font-weight: 900;' +
        'cursor: pointer;' +
        'white-space: nowrap;' +
      '}' +
      '.shop-set-btn:active { transform: scale(0.95); }' +
      '.shop-set-btn.is-equip {' +
        'background: #10B981;' +
        'border-color: #059669;' +
        'color: #FFFFFF;' +
      '}' +
      '.shop-set-btn.is-equip:disabled {' +
        'background: #2563EB;' +
        'border-color: #1D4ED8;' +
        'color: #FFFFFF;' +
        'opacity: 0.92;' +
        'cursor: default;' +
      '}' +

      /* 세트 내부 4요소 묶음 (영웅 · 의상 · 투구 · 무기) */
      '.shop-set-row {' +
        'display: grid;' +
        'grid-template-columns: repeat(4, minmax(0, 1fr));' +
        'gap: 5px;' +
      '}' +
      '.shop-set-row.is-3col {' +
        'grid-template-columns: repeat(3, minmax(0, 1fr));' +
      '}' +
      '.shop-set-slot.shop-card {' +
        'padding: 6px 3px;' +
        'border-radius: 13px;' +
        'gap: 3px;' +
        'min-width: 0;' +
      '}' +
      '.shop-set-slot .shop-slot-lbl {' +
        'font-size: 9.5px;' +
        'font-weight: 900;' +
        'padding: 1px 6px;' +
        'border-radius: 999px;' +
        'background: #F1F5F9;' +
        'color: #334155;' +
        'white-space: nowrap;' +
      '}' +
      '.shop-set-slot .shop-slot-lbl.is-hero { background: #FEF3C7; color: #92400E; }' +
      '.shop-set-slot .shop-art { width: 44px; height: 44px; }' +
      '.shop-set-slot .shop-art svg { width: 44px; height: 44px; }' +
      '.shop-set-slot .shop-item-name {' +
        'font-size: 10.5px;' +
        'min-height: 24px;' +
        'line-height: 1.15;' +
        'word-break: keep-all;' +
      '}' +
      '.shop-set-slot .shop-price-pill {' +
        'font-size: 10px;' +
        'padding: 2px 6px;' +
      '}' +
      '@media (min-width: 500px) {' +
        '.shop-set-slot .shop-art { width: 52px; height: 52px; }' +
        '.shop-set-slot .shop-art svg { width: 52px; height: 52px; }' +
        '.shop-set-slot .shop-item-name { font-size: 11.5px; }' +
      '}' +

      /* 이벤트 탭 단독 컬렉션 섹션 & 빈 테마 안내 */
      '.shop-col-head {' +
        'display: flex;' +
        'align-items: center;' +
        'justify-content: space-between;' +
        'gap: 6px;' +
        'padding: 2px 2px 4px;' +
        'border-bottom: 1.5px dashed #E2E8F0;' +
      '}' +
      '.shop-col-title {' +
        'font-family: var(--font-display, "Jua", sans-serif);' +
        'font-size: 14.5px;' +
        'color: #1E293B;' +
      '}' +
      '.shop-empty-theme {' +
        'text-align: center;' +
        'padding: 28px 14px;' +
        'border-radius: 18px;' +
        'background: #F8FAFC;' +
        'border: 2px dashed #CBD5E1;' +
        'color: #475569;' +
      '}' +
      '.shop-empty-theme-ico { font-size: 38px; margin-bottom: 6px; }' +
      '.shop-empty-theme-title {' +
        'font-family: var(--font-display, "Jua", sans-serif);' +
        'font-size: 16px;' +
        'color: #0F172A;' +
        'margin-bottom: 4px;' +
      '}' +
      '.shop-empty-theme-sub { font-size: 12px; font-weight: 700; line-height: 1.45; }';
    document.head.appendChild(st);
  }

  parts.injectShopSetStyles = injectShopSetStyles;
})(window);
