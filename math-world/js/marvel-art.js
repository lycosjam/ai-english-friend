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

  /* --------------------- 2) 마블 12종 투구/마스크 SVG --------------------- */
  function mvHelmetSVG(id) {
    switch (id) {
      case 'helm_mv_ironman':
        return (
          '<rect x="82" y="24" width="76" height="62" rx="22" fill="#DC2626" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M94 30 L146 30 L150 56 L138 80 L102 80 L90 56 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"/>' +
          '<rect x="97" y="48" width="16" height="7" rx="3" fill="#38BDF8" stroke="' + INK + '" stroke-width="2"/>' +
          '<rect x="127" y="48" width="16" height="7" rx="3" fill="#38BDF8" stroke="' + INK + '" stroke-width="2"/>' +
          '<line x1="108" y1="68" x2="132" y2="68" stroke="' + INK + '" stroke-width="2.8" stroke-linecap="round"/>'
        );
      case 'helm_mv_spiderman':
        return (
          '<ellipse cx="120" cy="54" rx="38" ry="33" fill="#EF4444" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M120 21 V87 M84 54 H156 M93 31 L147 77 M147 31 L93 77" stroke="' + INK + '" stroke-width="1.6" opacity="0.55"/>' +
          '<path d="M90 50 Q100 38 114 54 Q102 64 90 50 Z" fill="#FFFFFF" stroke="' + INK + '" stroke-width="3.4" stroke-linejoin="round"/>' +
          '<path d="M150 50 Q140 38 126 54 Q138 64 150 50 Z" fill="#FFFFFF" stroke="' + INK + '" stroke-width="3.4" stroke-linejoin="round"/>'
        );
      case 'helm_mv_thor':
        return (
          '<path d="M78 76 C78 42 98 34 120 34 C142 34 162 42 162 76 Q120 66 78 76 Z" fill="#CBD5E1" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M80 58 L56 26 L76 42 L62 48 L82 66 Z" fill="#F8FAFC" stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"/>' +
          '<path d="M160 58 L184 26 L164 42 L178 48 L158 66 Z" fill="#F8FAFC" stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"/>' +
          '<path d="M114 48 L126 48 L120 68 Z" fill="#38BDF8" stroke="' + INK + '" stroke-width="2.2"/>'
        );
      case 'helm_mv_thanos':
        return (
          '<path d="M76 78 C76 42 96 32 120 32 C144 32 164 42 164 78 L152 84 L146 68 Q120 62 94 68 L88 84 Z" fill="#F59E0B" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
          '<path d="M112 32 L120 20 L128 32 L125 68 L115 68 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="2.6"/>' +
          '<circle cx="120" cy="48" r="5.5" fill="#A855F7" stroke="' + INK + '" stroke-width="2"/>'
        );
      case 'helm_mv_captain_america':
        return (
          '<path d="M78 78 C78 42 98 34 120 34 C142 34 162 42 162 78 Q120 68 78 78 Z" fill="#1D4ED8" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M78 62 L64 52 L78 52 Z M162 62 L176 52 L162 52 Z" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2.4"/>' +
          '<text x="120" y="61" text-anchor="middle" font-family="Noto Sans KR, sans-serif" font-size="22" font-weight="900" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2.5" paint-order="stroke">A</text>'
        );
      case 'helm_mv_hulk':
        return (
          '<path d="M104 38 C100 14 146 14 148 40 C138 34 120 34 104 38 Z" fill="#DC2626" stroke="' + INK + '" stroke-width="3"/>' +
          '<path d="M76 78 C76 42 96 34 120 34 C144 34 164 42 164 78 Q120 68 76 78 Z" fill="#475569" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M78 70 Q120 62 162 70" fill="none" stroke="#22C55E" stroke-width="5"/>' +
          '<rect x="115" y="42" width="10" height="28" rx="3" fill="#94A3B8" stroke="' + INK + '" stroke-width="2.2"/>'
        );
      case 'helm_mv_dr_strange':
        return (
          '<path d="M76 74 Q120 58 164 74" fill="none" stroke="#F59E0B" stroke-width="7" stroke-linecap="round"/>' +
          '<circle cx="120" cy="48" r="18" fill="none" stroke="#F97316" stroke-width="4.5"/>' +
          '<polygon points="120,32 134,58 106,58" fill="none" stroke="#FACC15" stroke-width="3"/>' +
          '<circle cx="120" cy="48" r="6" fill="#22C55E" stroke="' + INK + '" stroke-width="2.2"/>'
        );
      case 'helm_mv_wolverine':
        return (
          '<path d="M78 78 C78 44 98 36 120 36 C142 36 162 44 162 78 Q120 68 78 78 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M84 58 L54 20 L102 48 L96 66 Z" fill="#0F172A" stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"/>' +
          '<path d="M156 58 L186 20 L138 48 L144 66 Z" fill="#0F172A" stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"/>' +
          '<polygon points="94,54 112,58 100,64" fill="#FFFFFF"/><polygon points="146,54 128,58 140,64" fill="#FFFFFF"/>'
        );
      case 'helm_mv_scarlet_witch':
        return (
          '<path d="M82 72 L88 46 L104 58 L120 26 L136 58 L152 46 L158 72 Q120 62 82 72 Z" fill="#DC2626" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
          '<path d="M104 58 L120 38 L136 58" fill="none" stroke="#FCA5A5" stroke-width="3"/>'
        );
      case 'helm_mv_black_panther':
        return (
          '<polygon points="84,48 76,20 104,40" fill="#1E293B" stroke="' + INK + '" stroke-width="3"/>' +
          '<polygon points="156,48 164,20 136,40" fill="#1E293B" stroke="' + INK + '" stroke-width="3"/>' +
          '<ellipse cx="120" cy="56" rx="37" ry="31" fill="#0F172A" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M94 50 L112 56 L98 62 Z M146 50 L128 56 L142 62 Z" fill="#E2E8F0"/>' +
          '<path d="M98 40 L120 48 L142 40 M94 70 Q120 78 146 70" fill="none" stroke="#A855F7" stroke-width="3.2" stroke-linecap="round"/>'
        );
      case 'helm_mv_hawkeye':
        return (
          '<path d="M76 68 Q120 56 164 68 L162 78 Q120 66 78 78 Z" fill="#1E293B" stroke="' + INK + '" stroke-width="3"/>' +
          '<path d="M84 54 L156 54 L150 72 L128 72 L120 62 L112 72 L90 72 Z" fill="#7C3AED" stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"/>' +
          '<line x1="94" y1="60" x2="112" y2="60" stroke="#E9D5FF" stroke-width="3" stroke-linecap="round"/>' +
          '<line x1="128" y1="60" x2="146" y2="60" stroke="#E9D5FF" stroke-width="3" stroke-linecap="round"/>'
        );
      case 'helm_mv_venom':
        return (
          '<ellipse cx="120" cy="54" rx="38" ry="33" fill="#0F172A" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M88 48 C92 34 106 38 114 54 C102 58 92 56 88 48 Z" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2"/>' +
          '<path d="M152 48 C148 34 134 38 126 54 C138 58 148 56 152 48 Z" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2"/>' +
          '<path d="M96 68 Q120 82 144 68" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-dasharray="5 3"/>' +
          '<path d="M114 74 Q124 88 134 80" fill="none" stroke="#EF4444" stroke-width="5" stroke-linecap="round"/>'
        );
      default:
        return '';
    }
  }

  /* --------------------- 3) 마블 12종 의상 SVG --------------------- */
  function mvOutfitSVG(id) {
    switch (id) {
      case 'armor_mv_ironman':
        return (
          '<path d="M83 133 Q120 142 157 133 L160 192 Q120 200 80 192 Z" fill="#DC2626" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M96 140 L144 140 L140 176 L100 176 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="2.6"/>' +
          '<circle cx="120" cy="154" r="10" fill="#38BDF8" stroke="#FFFFFF" stroke-width="2.8"/>' +
          '<circle cx="77" cy="141" r="12" fill="#DC2626" stroke="#FACC15" stroke-width="3"/>' +
          '<circle cx="163" cy="141" r="12" fill="#DC2626" stroke="#FACC15" stroke-width="3"/>'
        );
      case 'armor_mv_spiderman':
        return (
          '<path d="M84 133 Q120 142 156 133 L159 192 Q120 200 81 192 Z" fill="#1D4ED8" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M92 134 L148 134 L138 176 L102 176 Z" fill="#EF4444" stroke="' + INK + '" stroke-width="2.6"/>' +
          '<circle cx="120" cy="154" r="6" fill="' + INK + '"/>' +
          '<path d="M120 148 L108 142 M120 152 L106 154 M120 156 L108 164 M120 148 L132 142 M120 152 L134 154 M120 156 L132 164" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"/>' +
          '<rect x="82" y="174" width="76" height="8" rx="3" fill="#EF4444" stroke="' + INK + '" stroke-width="2.2"/>'
        );
      case 'armor_mv_thor':
        return (
          '<path d="M62 136 C46 164 52 198 76 204 L164 204 C188 198 194 164 178 136 Z" fill="#DC2626" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M84 133 Q120 143 156 133 L159 192 Q120 200 81 192 Z" fill="#1E293B" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<circle cx="104" cy="148" r="8" fill="#E2E8F0" stroke="' + INK + '" stroke-width="2.2"/>' +
          '<circle cx="136" cy="148" r="8" fill="#E2E8F0" stroke="' + INK + '" stroke-width="2.2"/>' +
          '<circle cx="104" cy="166" r="7" fill="#E2E8F0" stroke="' + INK + '" stroke-width="2.2"/>' +
          '<circle cx="136" cy="166" r="7" fill="#E2E8F0" stroke="' + INK + '" stroke-width="2.2"/>' +
          '<rect x="82" y="176" width="76" height="9" rx="4" fill="#B45309" stroke="' + INK + '" stroke-width="2.4"/>'
        );
      case 'armor_mv_thanos':
        return (
          '<path d="M82 133 Q120 143 158 133 L161 192 Q120 200 79 192 Z" fill="#1E1B4B" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M86 134 L154 134 L148 174 L92 174 Z" fill="#F59E0B" stroke="' + INK + '" stroke-width="2.8"/>' +
          '<circle cx="76" cy="141" r="13" fill="#FACC15" stroke="' + INK + '" stroke-width="3"/>' +
          '<circle cx="164" cy="141" r="13" fill="#FACC15" stroke="' + INK + '" stroke-width="3"/>' +
          '<rect x="82" y="172" width="76" height="11" rx="4" fill="#FACC15" stroke="' + INK + '" stroke-width="2.6"/>'
        );
      case 'armor_mv_captain_america':
        return (
          '<path d="M84 133 Q120 142 156 133 L159 192 Q120 200 81 192 Z" fill="#1D4ED8" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<rect x="84" y="162" width="72" height="14" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2"/>' +
          '<path d="M98 162 V176 M120 162 V176 M142 162 V176" stroke="#DC2626" stroke-width="7"/>' +
          '<polygon points="120,138 124,147 134,147 126,153 129,162 120,157 111,162 114,153 106,147 116,147" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2"/>' +
          '<rect x="82" y="175" width="76" height="10" rx="4" fill="#78350F" stroke="' + INK + '" stroke-width="2.4"/>'
        );
      case 'armor_mv_hulk':
        return (
          '<path d="M82 133 Q120 142 158 133 L160 172 L80 172 Z" fill="#22C55E" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M96 146 Q108 154 120 146 Q132 154 144 146" fill="none" stroke="#15803D" stroke-width="3.2" stroke-linecap="round"/>' +
          '<path d="M80 170 L160 170 L162 195 L126 195 L120 184 L114 195 L78 195 Z" fill="#7C3AED" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>'
        );
      case 'armor_mv_dr_strange':
        return (
          '<path d="M58 130 C44 162 50 198 76 204 L164 204 C190 198 196 162 182 130 L158 120 L146 138 L94 138 L82 120 Z" fill="#DC2626" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
          '<path d="M84 134 Q120 144 156 134 L160 192 Q120 200 80 192 Z" fill="#1D4ED8" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<circle cx="120" cy="150" r="9" fill="#FACC15" stroke="' + INK + '" stroke-width="2.4"/>' +
          '<circle cx="120" cy="150" r="4" fill="#22C55E"/>' +
          '<rect x="82" y="172" width="76" height="10" rx="4" fill="#78350F" stroke="' + INK + '" stroke-width="2.4"/>'
        );
      case 'armor_mv_wolverine':
        return (
          '<path d="M84 133 Q120 142 156 133 L159 192 Q120 200 81 192 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M84 148 L104 154 L84 160 M156 148 L136 154 L156 160 M84 162 L102 167 L84 172 M156 162 L138 167 L156 172" fill="#0F172A"/>' +
          '<circle cx="76" cy="141" r="11" fill="#1D4ED8" stroke="' + INK + '" stroke-width="2.8"/>' +
          '<circle cx="164" cy="141" r="11" fill="#1D4ED8" stroke="' + INK + '" stroke-width="2.8"/>' +
          '<rect x="82" y="174" width="76" height="10" rx="4" fill="#DC2626" stroke="' + INK + '" stroke-width="2.4"/>' +
          '<circle cx="120" cy="179" r="6" fill="#FACC15" stroke="' + INK + '" stroke-width="2"/>'
        );
      case 'armor_mv_scarlet_witch':
        return (
          '<path d="M64 136 C48 164 54 198 78 202 L162 202 C186 198 192 164 176 136 Z" fill="#991B1B" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M84 134 Q120 144 156 134 L160 192 Q120 200 80 192 Z" fill="#DC2626" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M98 138 L120 172 L142 138" fill="none" stroke="#1E293B" stroke-width="5"/>' +
          '<circle cx="120" cy="154" r="7" fill="#FCA5A5" stroke="#991B1B" stroke-width="2.4"/>'
        );
      case 'armor_mv_black_panther':
        return (
          '<path d="M84 133 Q120 142 156 133 L159 192 Q120 200 81 192 Z" fill="#0F172A" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M92 140 Q120 156 148 140" fill="none" stroke="#E2E8F0" stroke-width="6" stroke-dasharray="4 5" stroke-linecap="round"/>' +
          '<path d="M96 158 L120 172 L144 158" fill="none" stroke="#A855F7" stroke-width="4" stroke-linecap="round"/>'
        );
      case 'armor_mv_hawkeye':
        return (
          '<path d="M84 133 Q120 142 156 133 L159 192 Q120 200 81 192 Z" fill="#1E293B" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M94 134 L120 170 L146 134" fill="#7C3AED" stroke="' + INK + '" stroke-width="2.6"/>' +
          '<path d="M90 136 L146 176" stroke="#A855F7" stroke-width="5" stroke-linecap="round"/>' +
          '<rect x="82" y="174" width="76" height="9" rx="4" fill="#475569" stroke="' + INK + '" stroke-width="2.4"/>'
        );
      case 'armor_mv_venom':
        return (
          '<path d="M82 133 Q120 142 158 133 L161 192 Q120 200 79 192 Z" fill="#0F172A" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<ellipse cx="120" cy="156" rx="10" ry="13" fill="#FFFFFF"/>' +
          '<path d="M110 148 L88 138 M110 154 L86 156 M110 162 L90 174 M130 148 L152 138 M130 154 L154 156 M130 162 L150 174" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>'
        );
      default:
        return '';
    }
  }

  /* --------------------- 4) 마블 12종 무기 SVG --------------------- */
  function mvWeaponSVG(id) {
    const gripThumb = '<circle cx="170" cy="156" r="7.5" fill="#FDE2C4" stroke="' + INK + '" stroke-width="2.6"/>';
    switch (id) {
      case 'weapon_mv_ironman':
        return (
          '<g transform="rotate(14 170 156)">' +
            '<rect x="150" y="114" width="40" height="50" rx="12" fill="#DC2626" stroke="' + INK + '" stroke-width="3.2"/>' +
            '<rect x="154" y="106" width="32" height="14" rx="5" fill="#FACC15" stroke="' + INK + '" stroke-width="2.6"/>' +
            '<circle cx="170" cy="138" r="12" fill="#38BDF8" stroke="#FFFFFF" stroke-width="3"/>' +
            '<path d="M170 100 L164 66 L176 66 Z" fill="#38BDF8" opacity="0.75"/>' +
          '</g>'
        );
      case 'weapon_mv_spiderman':
        return (
          '<g transform="rotate(14 170 156)">' +
            '<rect x="156" y="138" width="28" height="26" rx="8" fill="#EF4444" stroke="' + INK + '" stroke-width="3"/>' +
            '<rect x="160" y="132" width="20" height="10" rx="4" fill="#CBD5E1" stroke="' + INK + '" stroke-width="2.4"/>' +
            '<circle cx="170" cy="92" r="24" fill="none" stroke="#E2E8F0" stroke-width="4"/>' +
            '<path d="M170 132 L170 68 M146 92 L194 92 M153 75 L187 109 M187 75 L153 109" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round"/>' +
          '</g>'
        );
      case 'weapon_mv_thor':
        return (
          '<g transform="rotate(20 170 156)">' +
            '<rect x="166" y="110" width="8" height="68" rx="4" fill="#78350F" stroke="' + INK + '" stroke-width="2.8"/>' +
            '<rect x="144" y="74" width="52" height="36" rx="8" fill="#CBD5E1" stroke="' + INK + '" stroke-width="3.2"/>' +
            '<path d="M152 84 L188 84 M152 100 L188 100" stroke="#64748B" stroke-width="3"/>' +
            '<path d="M148 70 L138 56 L154 62 M192 70 L202 56 L186 62" fill="none" stroke="#38BDF8" stroke-width="4" stroke-linecap="round"/>' +
          '</g>' + gripThumb
        );
      case 'weapon_mv_thanos':
        return (
          '<g transform="rotate(10 170 156)">' +
            '<rect x="148" y="96" width="44" height="68" rx="14" fill="#F59E0B" stroke="' + INK + '" stroke-width="3.2"/>' +
            '<circle cx="156" cy="112" r="5" fill="#A855F7" stroke="' + INK + '" stroke-width="1.8"/>' +
            '<circle cx="166" cy="108" r="5" fill="#3B82F6" stroke="' + INK + '" stroke-width="1.8"/>' +
            '<circle cx="176" cy="108" r="5" fill="#EF4444" stroke="' + INK + '" stroke-width="1.8"/>' +
            '<circle cx="185" cy="114" r="5" fill="#F97316" stroke="' + INK + '" stroke-width="1.8"/>' +
            '<circle cx="170" cy="128" r="7" fill="#FACC15" stroke="#FFFFFF" stroke-width="2"/>' +
            '<circle cx="152" cy="134" r="5" fill="#22C55E" stroke="' + INK + '" stroke-width="1.8"/>' +
          '</g>'
        );
      case 'weapon_mv_captain_america':
        return (
          '<g>' +
            '<circle cx="170" cy="122" r="34" fill="#DC2626" stroke="' + INK + '" stroke-width="3.4"/>' +
            '<circle cx="170" cy="122" r="26" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2.2"/>' +
            '<circle cx="170" cy="122" r="19" fill="#DC2626" stroke="' + INK + '" stroke-width="2.2"/>' +
            '<circle cx="170" cy="122" r="12" fill="#1D4ED8" stroke="' + INK + '" stroke-width="2"/>' +
            '<polygon points="170,111 173,119 181,119 175,124 177,132 170,127 163,132 165,124 159,119 167,119" fill="#FFFFFF"/>' +
          '</g>'
        );
      case 'weapon_mv_hulk':
        return (
          '<g transform="rotate(10 170 156)">' +
            '<rect x="142" y="96" width="56" height="58" rx="18" fill="#22C55E" stroke="' + INK + '" stroke-width="3.6"/>' +
            '<line x1="156" y1="98" x2="156" y2="124" stroke="#15803D" stroke-width="3"/>' +
            '<line x1="170" y1="98" x2="170" y2="124" stroke="#15803D" stroke-width="3"/>' +
            '<line x1="184" y1="98" x2="184" y2="124" stroke="#15803D" stroke-width="3"/>' +
          '</g>'
        );
      case 'weapon_mv_dr_strange':
        return (
          '<g>' +
            '<circle cx="170" cy="118" r="34" fill="rgba(249,115,22,0.22)" stroke="#F97316" stroke-width="5"/>' +
            '<circle cx="170" cy="118" r="24" fill="none" stroke="#FACC15" stroke-width="3.2"/>' +
            '<rect x="153" y="101" width="34" height="34" fill="none" stroke="#FACC15" stroke-width="3" transform="rotate(45 170 118)"/>' +
            '<rect x="153" y="101" width="34" height="34" fill="none" stroke="#F97316" stroke-width="2.6"/>' +
            '<circle cx="170" cy="118" r="7" fill="#FEF08A"/>' +
          '</g>'
        );
      case 'weapon_mv_wolverine':
        return (
          '<g transform="rotate(14 170 156)">' +
            '<rect x="154" y="132" width="32" height="30" rx="9" fill="#1D4ED8" stroke="' + INK + '" stroke-width="3"/>' +
            '<path d="M159 132 L154 64 L163 132 Z" fill="#E2E8F0" stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round"/>' +
            '<path d="M168 132 L170 56 L174 132 Z" fill="#F8FAFC" stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round"/>' +
            '<path d="M177 132 L186 64 L182 132 Z" fill="#E2E8F0" stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round"/>' +
          '</g>'
        );
      case 'weapon_mv_scarlet_witch':
        return (
          '<g>' +
            '<circle cx="170" cy="116" r="28" fill="rgba(239,68,68,0.28)" stroke="#DC2626" stroke-width="4.5"/>' +
            '<path d="M146 116 Q170 84 194 116 Q170 148 146 116 Z" fill="none" stroke="#FCA5A5" stroke-width="3.5"/>' +
            '<circle cx="170" cy="116" r="13" fill="#EF4444" stroke="#FFFFFF" stroke-width="2.6"/>' +
          '</g>'
        );
      case 'weapon_mv_black_panther':
        return (
          '<g transform="rotate(14 170 156)">' +
            '<rect x="154" y="130" width="32" height="32" rx="10" fill="#0F172A" stroke="#A855F7" stroke-width="3"/>' +
            '<path d="M157 130 L152 78 L163 130 Z" fill="#CBD5E1" stroke="' + INK + '" stroke-width="2.4"/>' +
            '<path d="M167 130 L170 70 L174 130 Z" fill="#E2E8F0" stroke="' + INK + '" stroke-width="2.4"/>' +
            '<path d="M177 130 L188 78 L183 130 Z" fill="#CBD5E1" stroke="' + INK + '" stroke-width="2.4"/>' +
          '</g>'
        );
      case 'weapon_mv_hawkeye':
        return (
          '<g transform="rotate(12 170 156)">' +
            '<path d="M168 74 C208 92 208 172 168 190" fill="none" stroke="#7C3AED" stroke-width="9" stroke-linecap="round"/>' +
            '<path d="M168 74 C208 92 208 172 168 190" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>' +
            '<line x1="168" y1="76" x2="168" y2="188" stroke="#CBD5E1" stroke-width="2.5"/>' +
            '<line x1="156" y1="132" x2="212" y2="132" stroke="#A855F7" stroke-width="4.5" stroke-linecap="round"/>' +
            '<polygon points="218,132 204,125 204,139" fill="#FACC15" stroke="' + INK + '" stroke-width="2.2"/>' +
          '</g>' + gripThumb
        );
      case 'weapon_mv_venom':
        return (
          '<g transform="rotate(12 170 156)">' +
            '<path d="M152 164 C146 136 144 102 158 84 L164 114 L172 74 L178 112 L190 86 C198 110 192 142 184 164 Z" fill="#0F172A" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
            '<path d="M160 132 Q170 120 180 132" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round"/>' +
          '</g>'
        );
      default:
        return '';
    }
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
