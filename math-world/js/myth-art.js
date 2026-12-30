/* =========================================================
   js/myth-art.js · 표준 240x240 4층 Paper-Doll SVG 렌더러 퍼사드
   - 하위 분할: js/myth/art-heroes.js, art-outfits.js, art-helmets.js, art-weapons-fx.js
   - marvel-art.js가 MythRPG.art 메서드를 안전 래핑하므로 시그니처/로드 순서 엄수
   ========================================================= */
(function (global) {
  'use strict';
  const MythRPG = (global.MythRPG = global.MythRPG || {});
  const parts = MythRPG._artParts || {};
  const heroesPart = parts.heroes || {};
  const outfitsPart = parts.outfits || {};
  const helmetsPart = parts.helmets || {};
  const weaponsFxPart = parts.weaponsFx || {};

  const INK = '#1E293B';
  const heroBackHair = heroesPart.heroBackHair;
  const heroFrontHair = heroesPart.heroFrontHair;
  const renderHeroLayer = heroesPart.renderHeroLayer;
  const outfitBodySVG = outfitsPart.outfitBodySVG;
  const renderOutfitLayer = outfitsPart.renderOutfitLayer;
  const helmetBodySVG = helmetsPart.helmetBodySVG;
  const renderHelmetLayer = helmetsPart.renderHelmetLayer;
  const weaponBodySVG = weaponsFxPart.weaponBodySVG;
  const renderWeaponLayer = weaponsFxPart.renderWeaponLayer;
  const renderMonsterSVG = weaponsFxPart.renderMonsterSVG;
  const renderBoxSVG = weaponsFxPart.renderBoxSVG;
  const renderAttackFX = weaponsFxPart.renderAttackFX;

  /* --------------------- 4층 통합 Paper-Doll 조립 --------------------- */
  function renderPaperDoll(equipped, opts) {
    opts = opts || {};
    const eq = equipped || {
      heroId: 'apollo_kid',
      helmetId: 'helm_trainee',
      outfitId: 'armor_trainee',
      weaponId: 'weapon_wood'
    };
    const cls = 'paper-doll' + (opts.className ? ' ' + opts.className : '');
    const mood = opts.mood || 'idle';
    const getR = (id) => (MythRPG.data && MythRPG.data.getItem(id) && MythRPG.data.getItem(id).rarity) || 'common';
    const heroR = (MythRPG.data && MythRPG.data.getHero(eq.heroId) && MythRPG.data.getHero(eq.heroId).rarity) || 'common';
    const fxFilter = (r) => r === 'legendary' ? 'drop-shadow(0 0 6px #FACC15)' : r === 'epic' ? 'drop-shadow(0 0 5px #A855F7)' : r === 'rare' ? 'drop-shadow(0 0 4px #38BDF8)' : 'none';
    return (
      '<div class="' + cls + '">' +
        '<div class="pd-layer pd-layer-1" style="filter:' + fxFilter(heroR) + '">' + renderHeroLayer(eq.heroId, mood) + '</div>' +
        '<div class="pd-layer pd-layer-2" style="filter:' + fxFilter(getR(eq.outfitId)) + '">' + renderOutfitLayer(eq.outfitId) + '</div>' +
        '<div class="pd-layer pd-layer-3" style="filter:' + fxFilter(getR(eq.helmetId)) + '">' + renderHelmetLayer(eq.helmetId) + '</div>' +
        '<div class="pd-layer pd-layer-4" style="filter:' + fxFilter(getR(eq.weaponId)) + '">' + renderWeaponLayer(eq.weaponId) + '</div>' +
      '</div>'
    );
  }

  /* 도감/슬롯/상자용 개별 아이템 줌인 썸네일 */
  function renderItemThumb(item, locked) {
    if (!item) return '';
    let vb = '0 0 240 240';
    let inner = '';
    if (item.slot === 'helmet') {
      vb = '54 12 132 82';
      inner = helmetBodySVG(item.id);
    } else if (item.slot === 'outfit') {
      vb = '48 124 144 86';
      inner = outfitBodySVG(item.id);
    } else {
      vb = '120 46 112 146';
      inner = weaponBodySVG(item.id);
    }
    return (
      '<svg class="item-thumb-svg' + (locked ? ' is-locked' : '') + '" viewBox="' + vb + '" aria-hidden="true">' +
        inner +
      '</svg>'
    );
  }

  /* 영웅 초상화 줌인 썸네일 */
  function renderHeroPortrait(heroId, locked) {
    const h = MythRPG.data.getHero(heroId);
    return (
      '<svg class="hero-thumb-svg' + (locked ? ' is-locked' : '') + '" viewBox="52 30 136 126" aria-hidden="true">' +
        '<circle cx="120" cy="96" r="56" fill="' + h.aura + '"/>' +
        heroBackHair(h) +
        '<circle cx="78" cy="95" r="7.5" fill="' + h.skin + '" stroke="' + INK + '" stroke-width="3"/>' +
        '<circle cx="162" cy="95" r="7.5" fill="' + h.skin + '" stroke="' + INK + '" stroke-width="3"/>' +
        '<circle cx="120" cy="92" r="41" fill="' + h.skin + '" stroke="' + INK + '" stroke-width="3.4"/>' +
        '<ellipse cx="92" cy="106" rx="6.5" ry="3.8" fill="#FB7185" opacity="0.5"/>' +
        '<ellipse cx="148" cy="106" rx="6.5" ry="3.8" fill="#FB7185" opacity="0.5"/>' +
        '<ellipse cx="104" cy="96" rx="6.2" ry="7.4" fill="' + h.eyeColor + '"/>' +
        '<ellipse cx="136" cy="96" rx="6.2" ry="7.4" fill="' + h.eyeColor + '"/>' +
        '<circle cx="102" cy="93" r="2.5" fill="#FFFFFF"/>' +
        '<circle cx="134" cy="93" r="2.5" fill="#FFFFFF"/>' +
        '<path d="M112 110 Q120 118 128 110" fill="none" stroke="' + INK + '" stroke-width="2.8" stroke-linecap="round"/>' +
        heroFrontHair(h) +
      '</svg>'
    );
  }

  MythRPG.art = {
    renderPaperDoll: renderPaperDoll,
    renderItemThumb: renderItemThumb,
    renderHeroPortrait: renderHeroPortrait,
    renderMonsterSVG: renderMonsterSVG,
    renderBoxSVG: renderBoxSVG,
    renderAttackFX: renderAttackFX
  };
})(window);
