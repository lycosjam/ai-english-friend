/* =========================================================
   js/marvel-art.js · 마블 12인 240x240 SVG 렌더러 확장 (영웅 초상화 · 투구 · 의상 · 무기 · 공격 FX)
   - 기존 js/myth-art.js 를 수정하지 않고 MythRPG.art 메서드를 안전하게 래핑
   - 기존 그리스·삼국지·푸드·공룡/동물 항목은 100% 원본 렌더러로 위임
   ========================================================= */
(function (global) {
  'use strict';
  const MythRPG = (global.MythRPG = global.MythRPG || {});
  const art = MythRPG.art;
  if (!art) return;

  const gear = MythRPG._marvelArtGear || {};
  const mvHelmetSVG = gear.mvHelmetSVG;
  const mvOutfitSVG = gear.mvOutfitSVG;
  const mvWeaponSVG = gear.mvWeaponSVG;

  const INK = '#1E293B';
  const origPortrait = art.renderHeroPortrait;
  const origItemThumb = art.renderItemThumb;
  const origPaperDoll = art.renderPaperDoll;
  const origAttackFX = art.renderAttackFX;

  function isMarvelId(id) {
    return typeof id === 'string' && /^(mv_|helm_mv_|armor_mv_|weapon_mv_)/.test(id);
  }

  /* --------------------- 1) 마블 12인 영웅 초상화 SVG --------------------- */
  function mvBackHair(h) {
    switch (h.id) {
      case 'mv_thor':
        return '<path d="M72 84 C58 110 62 146 78 158 L162 158 C178 146 182 110 168 84 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3.2"/>';
      case 'mv_scarlet_witch':
        return '<path d="M68 84 C56 116 60 156 78 168 L162 168 C180 156 184 116 172 84 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>';
      case 'mv_wolverine':
        return '<path d="M76 84 L50 44 L86 60 L120 44 L154 60 L190 44 L164 84 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>';
      case 'mv_hulk':
        return '<path d="M70 92 L58 64 L78 58 L92 38 L120 46 L148 38 L162 58 L182 64 L170 92 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>';
      default:
        return '';
    }
  }

  function mvFrontHairAndFace(h) {
    const c = h.hair;
    const s = h.hairShade;
    switch (h.id) {
      case 'mv_ironman':
        return (
          '<path d="M77 86 C76 52 98 44 120 44 C142 44 164 52 163 86 C148 68 132 72 118 64 C102 74 88 72 77 86 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M108 112 Q120 107 132 112 M112 122 Q120 127 128 122" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>'
        );
      case 'mv_spiderman':
        return '<path d="M76 88 C74 52 98 44 120 44 C142 44 166 52 164 88 C152 72 138 78 124 68 C110 80 94 74 76 88 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="3.2"/>';
      case 'mv_thor':
        return (
          '<path d="M75 88 C74 52 96 44 120 44 C144 44 166 52 165 88 C150 72 134 74 120 66 C106 74 90 72 75 88 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M104 118 Q120 132 136 118" fill="' + s + '" stroke="' + INK + '" stroke-width="2.4"/>'
        );
      case 'mv_thanos':
        return (
          '<path d="M96 84 L112 89 M144 84 L128 89" stroke="' + INK + '" stroke-width="3.2" stroke-linecap="round"/>' +
          '<path d="M108 120 L108 130 M116 121 L116 132 M124 121 L124 132 M132 120 L132 130" stroke="#581C87" stroke-width="2.4" stroke-linecap="round"/>'
        );
      case 'mv_captain_america':
        return '<path d="M77 86 C76 52 98 44 120 44 C142 44 164 52 163 86 C148 68 126 68 106 78 C94 72 84 74 77 86 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="3.2"/>';
      case 'mv_hulk':
        return (
          '<path d="M76 86 C76 54 96 44 120 44 C144 44 164 54 164 86 L152 74 L138 80 L120 68 L102 80 L88 74 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
          '<path d="M92 84 L112 90 M148 84 L128 90" stroke="' + INK + '" stroke-width="3.6" stroke-linecap="round"/>'
        );
      case 'mv_dr_strange':
        return (
          '<path d="M77 88 C76 52 98 44 120 44 C142 44 164 52 163 88 C150 68 134 70 120 64 C106 70 90 68 77 88 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M76 82 Q82 70 88 78 M164 82 Q158 70 152 78" fill="none" stroke="#E2E8F0" stroke-width="4.5" stroke-linecap="round"/>' +
          '<path d="M112 118 L120 129 L128 118 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="2"/>'
        );
      case 'mv_wolverine':
        return (
          '<path d="M76 86 C76 52 98 46 120 46 C142 46 164 52 164 86 C152 72 134 72 120 76 C106 72 88 72 76 86 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M78 96 L88 120 L80 122 M162 96 L152 120 L160 122" fill="' + c + '" stroke="' + INK + '" stroke-width="2.4"/>' +
          '<path d="M94 84 L112 90 M146 84 L128 90" stroke="' + INK + '" stroke-width="3.4" stroke-linecap="round"/>'
        );
      case 'mv_scarlet_witch':
        return (
          '<path d="M76 90 C75 52 98 44 120 44 C142 44 165 52 164 90 C150 72 134 70 120 62 C106 70 90 72 76 90 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<circle cx="104" cy="96" r="3" fill="#EF4444"/><circle cx="136" cy="96" r="3" fill="#EF4444"/>'
        );
      case 'mv_black_panther':
        return '<path d="M79 84 C79 54 98 46 120 46 C142 46 161 54 161 84 C148 70 134 68 120 68 C106 68 92 70 79 84 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="3.2"/>';
      case 'mv_hawkeye':
        return '<path d="M78 86 C76 54 98 46 120 46 C142 46 164 54 162 86 C148 72 134 70 120 66 C106 70 92 72 78 86 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="3.2"/>';
      case 'mv_venom':
        return (
          '<path d="M76 88 C75 52 98 44 120 44 C142 44 165 52 164 88 C150 72 134 76 120 68 C106 76 90 72 76 88 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M94 86 L112 91 M146 86 L128 91" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>'
        );
      default:
        return '';
    }
  }

  function renderMarvelHeroPortrait(heroId, locked) {
    const h = MythRPG.data && MythRPG.data.getHero(heroId);
    if (!h) return '';
    return (
      '<svg class="hero-thumb-svg' + (locked ? ' is-locked' : '') + '" viewBox="52 30 136 126" aria-hidden="true">' +
        '<circle cx="120" cy="96" r="56" fill="' + h.aura + '"/>' +
        mvBackHair(h) +
        '<circle cx="78" cy="95" r="7.5" fill="' + h.skin + '" stroke="' + INK + '" stroke-width="3"/>' +
        '<circle cx="162" cy="95" r="7.5" fill="' + h.skin + '" stroke="' + INK + '" stroke-width="3"/>' +
        '<circle cx="120" cy="92" r="41" fill="' + h.skin + '" stroke="' + INK + '" stroke-width="3.4"/>' +
        '<ellipse cx="92" cy="106" rx="6.2" ry="3.6" fill="#FB7185" opacity="' + (h.id === 'mv_hulk' || h.id === 'mv_thanos' ? '0.2' : '0.45') + '"/>' +
        '<ellipse cx="148" cy="106" rx="6.2" ry="3.6" fill="#FB7185" opacity="' + (h.id === 'mv_hulk' || h.id === 'mv_thanos' ? '0.2' : '0.45') + '"/>' +
        '<ellipse cx="104" cy="96" rx="6.2" ry="7.4" fill="' + h.eyeColor + '"/>' +
        '<ellipse cx="136" cy="96" rx="6.2" ry="7.4" fill="' + h.eyeColor + '"/>' +
        '<circle cx="102" cy="93" r="2.5" fill="#FFFFFF"/>' +
        '<circle cx="134" cy="93" r="2.5" fill="#FFFFFF"/>' +
        '<path d="M112 110 Q120 117 128 110" fill="none" stroke="' + INK + '" stroke-width="2.8" stroke-linecap="round"/>' +
        mvFrontHairAndFace(h) +
      '</svg>'
    );
  }

  /* --------------------- 5) 마블 12종 공격 이펙트 SVG --------------------- */
  function mvAttackFX(effect) {
    switch (effect) {
      case 'mv_repulsor':
        return '<svg class="fx-svg fx-projectile" viewBox="0 0 120 60"><rect x="8" y="20" width="96" height="20" rx="10" fill="#38BDF8" stroke="' + INK + '" stroke-width="3"/><rect x="14" y="26" width="84" height="8" rx="4" fill="#FFFFFF"/></svg>';
      case 'mv_web':
        return '<svg class="fx-svg fx-projectile" viewBox="0 0 90 90"><circle cx="45" cy="45" r="30" fill="none" stroke="#FFFFFF" stroke-width="4.5"/><path d="M45 15 V75 M15 45 H75 M23 23 L67 67 M67 23 L23 67" stroke="#E2E8F0" stroke-width="3.5"/></svg>';
      case 'mv_mjolnir':
        return '<svg class="fx-svg fx-strike" viewBox="0 0 100 130"><path d="M62 4 L28 62 L52 62 L36 124 L82 52 L56 52 Z" fill="#38BDF8" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/><path d="M58 14 L38 58 L54 58 L46 106" fill="none" stroke="#FFFFFF" stroke-width="4"/></svg>';
      case 'mv_infinity':
        return '<svg class="fx-svg fx-strike" viewBox="0 0 100 100"><circle cx="50" cy="50" r="36" fill="rgba(250,204,21,0.35)" stroke="#F59E0B" stroke-width="5"/><circle cx="50" cy="20" r="7" fill="#A855F7"/><circle cx="76" cy="36" r="7" fill="#3B82F6"/><circle cx="76" cy="64" r="7" fill="#EF4444"/><circle cx="50" cy="80" r="7" fill="#F97316"/><circle cx="24" cy="64" r="7" fill="#22C55E"/><circle cx="24" cy="36" r="7" fill="#FACC15"/></svg>';
      case 'mv_shield':
        return '<svg class="fx-svg fx-projectile" viewBox="0 0 90 90"><circle cx="45" cy="45" r="34" fill="#DC2626" stroke="' + INK + '" stroke-width="3.5"/><circle cx="45" cy="45" r="24" fill="#FFFFFF"/><circle cx="45" cy="45" r="15" fill="#1D4ED8"/><polygon points="45,33 48,42 57,42 50,47 52,56 45,51 38,56 40,47 33,42 42,42" fill="#FFFFFF"/></svg>';
      case 'mv_gamma':
        return '<svg class="fx-svg fx-strike" viewBox="0 0 120 90"><path d="M10 74 Q60 10 110 74" fill="none" stroke="#22C55E" stroke-width="12" stroke-linecap="round"/><path d="M26 76 Q60 32 94 76" fill="none" stroke="#BBF7D0" stroke-width="6" stroke-linecap="round"/></svg>';
      case 'mv_eldritch':
        return '<svg class="fx-svg fx-projectile" viewBox="0 0 90 90"><circle cx="45" cy="45" r="32" fill="none" stroke="#F97316" stroke-width="5"/><rect x="24" y="24" width="42" height="42" fill="none" stroke="#FACC15" stroke-width="3.5" transform="rotate(45 45 45)"/></svg>';
      case 'mv_claw':
        return '<svg class="fx-svg fx-strike" viewBox="0 0 100 100"><path d="M18 18 L82 82 M10 34 L66 90 M34 10 L90 66" stroke="#E2E8F0" stroke-width="9" stroke-linecap="round"/><path d="M18 18 L82 82 M10 34 L66 90 M34 10 L90 66" stroke="#FACC15" stroke-width="3" stroke-linecap="round"/></svg>';
      case 'mv_chaos':
        return '<svg class="fx-svg fx-strike" viewBox="0 0 100 100"><circle cx="50" cy="50" r="34" fill="rgba(220,38,38,0.35)" stroke="#EF4444" stroke-width="6"/><circle cx="50" cy="50" r="16" fill="#FCA5A5"/></svg>';
      case 'mv_kinetic':
        return '<svg class="fx-svg fx-strike" viewBox="0 0 100 100"><circle cx="50" cy="50" r="34" fill="none" stroke="#A855F7" stroke-width="8"/><circle cx="50" cy="50" r="20" fill="none" stroke="#E9D5FF" stroke-width="4"/></svg>';
      case 'mv_trick_arrow':
        return '<svg class="fx-svg fx-projectile" viewBox="0 0 110 60"><line x1="10" y1="30" x2="88" y2="30" stroke="#7C3AED" stroke-width="7" stroke-linecap="round"/><polygon points="104,30 80,14 86,30 80,46" fill="#FACC15" stroke="' + INK + '" stroke-width="3"/></svg>';
      case 'mv_symbiote':
        return '<svg class="fx-svg fx-strike" viewBox="0 0 100 100"><path d="M14 80 Q36 22 86 24 M20 88 Q54 44 88 52" fill="none" stroke="#0F172A" stroke-width="12" stroke-linecap="round"/><path d="M14 80 Q36 22 86 24" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/></svg>';
      default:
        return null;
    }
  }

  /* --------------------- 6) MythRPG.art 안전 래핑 --------------------- */
  art.renderHeroPortrait = function (heroId, locked) {
    if (isMarvelId(heroId)) return renderMarvelHeroPortrait(heroId, locked);
    return origPortrait ? origPortrait(heroId, locked) : '';
  };

  art.renderItemThumb = function (item, locked) {
    if (item && isMarvelId(item.id)) {
      let vb = '0 0 240 240';
      let inner = '';
      if (item.slot === 'helmet') {
        vb = '54 12 132 82';
        inner = mvHelmetSVG(item.id);
      } else if (item.slot === 'outfit') {
        vb = '48 124 144 86';
        inner = mvOutfitSVG(item.id);
      } else {
        vb = '120 46 112 146';
        inner = mvWeaponSVG(item.id);
      }
      return '<svg class="item-thumb-svg' + (locked ? ' is-locked' : '') + '" viewBox="' + vb + '" aria-hidden="true">' + inner + '</svg>';
    }
    return origItemThumb ? origItemThumb(item, locked) : '';
  };

  art.renderAttackFX = function (effect) {
    const mv = mvAttackFX(effect);
    if (mv) return mv;
    return origAttackFX ? origAttackFX(effect) : '';
  };

  art.renderPaperDoll = function (equipped, opts) {
    const eq = equipped || {};
    if (!isMarvelId(eq.heroId) && !isMarvelId(eq.helmetId) && !isMarvelId(eq.outfitId) && !isMarvelId(eq.weaponId)) {
      return origPaperDoll ? origPaperDoll(equipped, opts) : '';
    }
    opts = opts || {};
    const cls = 'paper-doll' + (opts.className ? ' ' + opts.className : '');
    const getR = (id) => (MythRPG.data && MythRPG.data.getItem(id) && MythRPG.data.getItem(id).rarity) || 'common';
    const heroR = (MythRPG.data && MythRPG.data.getHero(eq.heroId) && MythRPG.data.getHero(eq.heroId).rarity) || 'common';
    const fxFilter = (r) => r === 'legendary' ? 'drop-shadow(0 0 6px #FACC15)' : r === 'epic' ? 'drop-shadow(0 0 5px #A855F7)' : r === 'rare' ? 'drop-shadow(0 0 4px #38BDF8)' : 'none';
    const l1 = isMarvelId(eq.heroId)
      ? renderMarvelHeroPortrait(eq.heroId, false)
      : (origPortrait ? origPortrait(eq.heroId, false) : '');
    const l2 = isMarvelId(eq.outfitId) ? '<svg class="pd-svg pd-l2" viewBox="0 0 240 240">' + mvOutfitSVG(eq.outfitId) + '</svg>' : '';
    const l3 = isMarvelId(eq.helmetId) ? '<svg class="pd-svg pd-l3" viewBox="0 0 240 240">' + mvHelmetSVG(eq.helmetId) + '</svg>' : '';
    const l4 = isMarvelId(eq.weaponId) ? '<svg class="pd-svg pd-l4" viewBox="0 0 240 240">' + mvWeaponSVG(eq.weaponId) + '</svg>' : '';
    return (
      '<div class="' + cls + '">' +
        '<div class="pd-layer pd-layer-1" style="filter:' + fxFilter(heroR) + '">' + l1 + '</div>' +
        '<div class="pd-layer pd-layer-2" style="filter:' + fxFilter(getR(eq.outfitId)) + '">' + l2 + '</div>' +
        '<div class="pd-layer pd-layer-3" style="filter:' + fxFilter(getR(eq.helmetId)) + '">' + l3 + '</div>' +
        '<div class="pd-layer pd-layer-4" style="filter:' + fxFilter(getR(eq.weaponId)) + '">' + l4 + '</div>' +
      '</div>'
    );
  };
})(window);
