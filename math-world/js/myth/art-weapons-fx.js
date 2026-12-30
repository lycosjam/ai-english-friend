/* =========================================================
   js/myth/art-weapons-fx.js · Layer 4: 무기 + 몬스터 + 상자 + 공격 FX SVG
   ========================================================= */
(function (global) {
  'use strict';
  const MythRPG = (global.MythRPG = global.MythRPG || {});
  MythRPG._artParts = MythRPG._artParts || {};
  const INK = '#1E293B';

  /* --------------------- Layer 4: 무기 (15종, 오른손 좌표 170,156 고정) --------------------- */
  function weaponBodySVG(id) {
    const gripThumb = '<circle cx="170" cy="156" r="7.5" fill="#FDE2C4" stroke="' + INK + '" stroke-width="2.6"/>';
    switch (id) {
      case 'weapon_wood':
        return (
          '<g transform="rotate(24 170 156)">' +
            '<rect x="166" y="150" width="8" height="24" rx="3" fill="#78350F" stroke="' + INK + '" stroke-width="2.6"/>' +
            '<rect x="155" y="143" width="30" height="8" rx="4" fill="#B45309" stroke="' + INK + '" stroke-width="2.6"/>' +
            '<path d="M162 143 L164 82 L170 70 L176 82 L178 143 Z" fill="#D97706" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
            '<line x1="170" y1="82" x2="170" y2="138" stroke="#FDE68A" stroke-width="2.4"/>' +
          '</g>' + gripThumb
        );
      case 'weapon_soccer_basic':
        return (
          '<g transform="rotate(18 170 156)">' +
            '<rect x="166" y="114" width="8" height="60" rx="4" fill="#94A3B8" stroke="' + INK + '" stroke-width="2.8"/>' +
            '<circle cx="170" cy="100" r="20" fill="#FFFFFF" stroke="' + INK + '" stroke-width="3.2"/>' +
            '<polygon points="170,91 177,97 174,105 166,105 163,97" fill="' + INK + '"/>' +
            '<path d="M170 91 L170 80 M177 97 L188 94 M174 105 L181 114 M166 105 L159 114 M163 97 L152 94" stroke="' + INK + '" stroke-width="2.2"/>' +
          '</g>' + gripThumb
        );
      case 'weapon_bronze_spear':
        return (
          '<g transform="rotate(20 170 156)">' +
            '<rect x="166.5" y="92" width="7" height="106" rx="3.5" fill="#92400E" stroke="' + INK + '" stroke-width="2.6"/>' +
            '<path d="M170 54 L181 94 L170 88 L159 94 Z" fill="#F59E0B" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
            '<path d="M162 96 Q152 106 156 116 Q165 110 168 98 Z" fill="#EF4444" stroke="' + INK + '" stroke-width="2.2"/>' +
          '</g>' + gripThumb
        );
      case 'weapon_hermes_staff':
        return (
          '<g transform="rotate(20 170 156)">' +
            '<rect x="166" y="94" width="8" height="96" rx="4" fill="#F59E0B" stroke="' + INK + '" stroke-width="2.8"/>' +
            '<path d="M162 118 Q182 110 162 100 Q182 90 164 84" fill="none" stroke="#38BDF8" stroke-width="3.2" stroke-linecap="round"/>' +
            '<path d="M164 92 C144 82 140 68 156 68 C162 74 166 82 168 88 Z" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2.6"/>' +
            '<path d="M176 92 C196 82 200 68 184 68 C178 74 174 82 172 88 Z" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2.6"/>' +
            '<circle cx="170" cy="84" r="9" fill="#FEF08A" stroke="' + INK + '" stroke-width="2.8"/>' +
          '</g>' + gripThumb
        );
      case 'weapon_fire_soccer':
        return (
          '<g transform="rotate(18 170 156)">' +
            '<rect x="166" y="114" width="8" height="64" rx="4" fill="#B91C1C" stroke="' + INK + '" stroke-width="2.8"/>' +
            '<path d="M148 106 C144 80 160 66 170 58 C180 66 196 80 192 106 C186 118 154 118 148 106 Z" fill="#F97316" stroke="' + INK + '" stroke-width="2.8"/>' +
            '<circle cx="170" cy="98" r="16" fill="#FEF08A" stroke="' + INK + '" stroke-width="3"/>' +
            '<polygon points="170,90 176,95 174,103 166,103 164,95" fill="#DC2626"/>' +
          '</g>' + gripThumb
        );
      case 'weapon_artemis_bow':
        return (
          '<g transform="rotate(12 170 156)">' +
            '<path d="M168 78 C206 96 206 172 168 190" fill="none" stroke="#E2E8F0" stroke-width="9" stroke-linecap="round"/>' +
            '<path d="M168 78 C206 96 206 172 168 190" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>' +
            '<line x1="168" y1="80" x2="168" y2="188" stroke="#93C5FD" stroke-width="2.4"/>' +
            '<line x1="158" y1="134" x2="212" y2="134" stroke="#FDE047" stroke-width="4" stroke-linecap="round"/>' +
            '<polygon points="218,134 205,127 205,141" fill="#FDE047" stroke="' + INK + '" stroke-width="2.2"/>' +
          '</g>' + gripThumb
        );
      case 'weapon_hephaestus_hammer':
        return (
          '<g transform="rotate(22 170 156)">' +
            '<rect x="166" y="106" width="8" height="72" rx="4" fill="#78350F" stroke="' + INK + '" stroke-width="2.8"/>' +
            '<rect x="145" y="76" width="50" height="32" rx="8" fill="#475569" stroke="' + INK + '" stroke-width="3.2"/>' +
            '<path d="M153 84 L164 94 L158 102 M186 84 L176 92 L182 101" fill="none" stroke="#F97316" stroke-width="3.5" stroke-linecap="round"/>' +
            '<circle cx="170" cy="92" r="5" fill="#FEF08A"/>' +
          '</g>' + gripThumb
        );
      case 'weapon_eros_bow': // 황금 사랑의 활
        return (
          '<g transform="rotate(12 170 156)">' +
            '<path d="M168 78 C206 96 206 172 168 190" fill="none" stroke="#FACC15" stroke-width="9" stroke-linecap="round"/>' +
            '<path d="M168 78 C206 96 206 172 168 190" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>' +
            '<line x1="168" y1="80" x2="168" y2="188" stroke="#FBCFE8" stroke-width="2.6"/>' +
            '<line x1="158" y1="134" x2="206" y2="134" stroke="#F472B6" stroke-width="4.5" stroke-linecap="round"/>' +
            '<path d="M204 128 C204 122 212 122 212 128 C212 122 220 122 220 128 C220 135 212 141 212 141 C212 141 204 135 204 128 Z" fill="#FB7185" stroke="' + INK + '" stroke-width="2.2"/>' +
          '</g>' + gripThumb
        );
      case 'weapon_poseidon_trident':
        return (
          '<g transform="rotate(18 170 156)">' +
            '<rect x="166" y="96" width="8" height="98" rx="4" fill="#F59E0B" stroke="' + INK + '" stroke-width="2.8"/>' +
            '<path d="M150 94 L190 94" stroke="#FACC15" stroke-width="7" stroke-linecap="round"/>' +
            '<path d="M152 94 L152 64 L145 72 M170 94 L170 52 M188 94 L188 64 L195 72" fill="none" stroke="#FACC15" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>' +
            '<path d="M152 94 L152 64 M170 94 L170 52 M188 94 L188 64" fill="none" stroke="' + INK + '" stroke-width="2.2" stroke-linecap="round"/>' +
            '<circle cx="170" cy="94" r="6" fill="#22D3EE" stroke="' + INK + '" stroke-width="2.2"/>' +
          '</g>' + gripThumb
        );
      case 'weapon_athena_spear':
        return (
          '<g transform="rotate(18 170 156)">' +
            '<rect x="166.5" y="92" width="7" height="104" rx="3.5" fill="#FACC15" stroke="' + INK + '" stroke-width="2.8"/>' +
            '<path d="M170 50 L182 92 L170 86 L158 92 Z" fill="#E0F2FE" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
            '<circle cx="170" cy="116" r="14" fill="#FACC15" stroke="' + INK + '" stroke-width="3"/>' +
            '<circle cx="170" cy="116" r="8" fill="#FEF08A" stroke="' + INK + '" stroke-width="2"/>' +
            '<circle cx="170" cy="116" r="3" fill="#2563EB"/>' +
          '</g>' + gripThumb
        );
      case 'weapon_heracles_club':
        return (
          '<g transform="rotate(24 170 156)">' +
            '<path d="M165 174 L161 114 C156 88 158 70 170 70 C182 70 184 88 179 114 L175 174 Z" fill="#F59E0B" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
            '<circle cx="163" cy="86" r="4" fill="#FEF08A" stroke="' + INK + '" stroke-width="2"/>' +
            '<circle cx="177" cy="92" r="4" fill="#FEF08A" stroke="' + INK + '" stroke-width="2"/>' +
            '<circle cx="165" cy="106" r="4" fill="#FEF08A" stroke="' + INK + '" stroke-width="2"/>' +
            '<circle cx="175" cy="114" r="3.5" fill="#FEF08A" stroke="' + INK + '" stroke-width="2"/>' +
          '</g>' + gripThumb
        );
      case 'weapon_ares_axe': // 전쟁의 쌍날 도끼
        return (
          '<g transform="rotate(20 170 156)">' +
            '<rect x="166" y="88" width="8" height="100" rx="4" fill="#450A0A" stroke="' + INK + '" stroke-width="2.8"/>' +
            '<path d="M166 96 L138 72 C132 88 132 108 138 124 L166 106 Z" fill="#DC2626" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
            '<path d="M174 96 L202 72 C208 88 208 108 202 124 L174 106 Z" fill="#DC2626" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
            '<circle cx="170" cy="100" r="8" fill="#FACC15" stroke="' + INK + '" stroke-width="2.4"/>' +
          '</g>' + gripThumb
        );
      case 'weapon_champ_trophy':
        return (
          '<g transform="rotate(14 170 156)">' +
            '<rect x="165" y="124" width="10" height="46" rx="4" fill="#D97706" stroke="' + INK + '" stroke-width="2.8"/>' +
            '<path d="M150 86 L190 86 L184 118 C182 126 158 126 156 118 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
            '<path d="M150 92 C138 94 140 112 154 112 M190 92 C202 94 200 112 186 112" fill="none" stroke="#F59E0B" stroke-width="4.5" stroke-linecap="round"/>' +
            '<polygon points="170,66 173,74 182,74 175,79 178,87 170,82 162,87 165,79 158,74 167,74" fill="#FEF08A" stroke="' + INK + '" stroke-width="2.2"/>' +
          '</g>' + gripThumb
        );
      case 'weapon_zeus_bolt':
        return (
          '<g transform="rotate(20 170 156)">' +
            '<path d="M174 54 L152 106 L168 106 L158 148 L188 98 L171 98 L182 54 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
            '<rect x="166" y="140" width="8" height="44" rx="4" fill="#1D4ED8" stroke="' + INK + '" stroke-width="2.8"/>' +
            '<circle cx="170" cy="100" r="24" fill="#38BDF8" opacity="0.22"/>' +
          '</g>' + gripThumb
        );
      case 'weapon_hades_bident': // 명계의 이지창
        return (
          '<g transform="rotate(18 170 156)">' +
            '<rect x="166" y="96" width="8" height="98" rx="4" fill="#312E81" stroke="' + INK + '" stroke-width="2.8"/>' +
            '<path d="M152 96 L188 96" stroke="#A855F7" stroke-width="7" stroke-linecap="round"/>' +
            '<path d="M156 96 L152 54 L162 66 M184 96 L188 54 L178 66" fill="none" stroke="#A855F7" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>' +
            '<circle cx="170" cy="78" r="10" fill="#38BDF8" stroke="' + INK + '" stroke-width="2.4"/>' +
          '</g>' + gripThumb
        );
      case 'weapon_lubu':
        return '<g transform="rotate(18 170 156)"><rect x="166" y="84" width="8" height="104" rx="4" fill="#1E293B" stroke="' + INK + '" stroke-width="2.8"/><path d="M170 48 L180 86 L170 80 L160 86 Z" fill="#E2E8F0" stroke="' + INK + '" stroke-width="3"/><path d="M174 88 C202 82 208 112 174 114 C190 106 190 94 174 88 Z" fill="#E2E8F0" stroke="' + INK + '" stroke-width="2.8"/></g>' + gripThumb;
      case 'weapon_guanyu':
        return '<g transform="rotate(18 170 156)"><rect x="166" y="88" width="8" height="100" rx="4" fill="#FACC15" stroke="' + INK + '" stroke-width="2.8"/><path d="M168 54 C198 62 204 98 172 108 L168 92 Z" fill="#E2E8F0" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/><circle cx="170" cy="100" r="7" fill="#10B981" stroke="' + INK + '" stroke-width="2.2"/></g>' + gripThumb;
      case 'weapon_liubei':
        return '<g transform="rotate(18 170 156)"><rect x="160" y="146" width="7" height="24" rx="3" fill="#FACC15" stroke="' + INK + '" stroke-width="2.4"/><path d="M158 146 L160 76 L164 64 L168 76 L169 146 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="2.6"/><rect x="173" y="146" width="7" height="24" rx="3" fill="#FACC15" stroke="' + INK + '" stroke-width="2.4"/><path d="M171 146 L173 80 L177 68 L181 80 L182 146 Z" fill="#E2E8F0" stroke="' + INK + '" stroke-width="2.6"/></g>' + gripThumb;
      case 'weapon_zhangfei':
        return '<g transform="rotate(18 170 156)"><rect x="166" y="92" width="8" height="98" rx="4" fill="#1E293B" stroke="' + INK + '" stroke-width="2.8"/><path d="M170 92 L162 78 L178 64 L164 50 L174 42" fill="none" stroke="#E2E8F0" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>' + gripThumb;
      case 'weapon_zhaoyun':
        return '<g transform="rotate(18 170 156)"><rect x="166" y="88" width="8" height="100" rx="4" fill="#E2E8F0" stroke="' + INK + '" stroke-width="2.8"/><path d="M170 48 L181 90 L170 84 L159 90 Z" fill="#38BDF8" stroke="' + INK + '" stroke-width="3"/></g>' + gripThumb;
      case 'weapon_huangzhong':
        return '<g transform="rotate(12 170 156)"><path d="M168 78 C206 96 206 172 168 190" fill="none" stroke="#FACC15" stroke-width="9" stroke-linecap="round"/><line x1="168" y1="80" x2="168" y2="188" stroke="#FEF08A" stroke-width="2.4"/><line x1="158" y1="134" x2="212" y2="134" stroke="#F97316" stroke-width="4.5" stroke-linecap="round"/></g>' + gripThumb;
      case 'weapon_zhugeliang':
        return '<g transform="rotate(18 170 156)"><rect x="167" y="130" width="6" height="42" rx="3" fill="#FACC15" stroke="' + INK + '" stroke-width="2.6"/><path d="M146 126 C142 94 156 76 170 76 C184 76 198 94 194 126 Q170 136 146 126 Z" fill="#FFFFFF" stroke="' + INK + '" stroke-width="3"/></g>' + gripThumb;
      case 'weapon_caocao':
        return '<g transform="rotate(20 170 156)"><rect x="166" y="148" width="8" height="24" rx="3" fill="#FACC15" stroke="' + INK + '" stroke-width="2.6"/><rect x="154" y="141" width="32" height="8" rx="4" fill="#FACC15" stroke="' + INK + '" stroke-width="2.6"/><path d="M163 141 L165 74 L170 62 L175 74 L177 141 Z" fill="#38BDF8" stroke="' + INK + '" stroke-width="3"/></g>' + gripThumb;
      case 'weapon_xiahoudun':
        return '<g transform="rotate(20 170 156)"><rect x="166" y="146" width="8" height="28" rx="3" fill="#1E293B" stroke="' + INK + '" stroke-width="2.6"/><path d="M162 146 L162 72 L182 82 L178 146 Z" fill="#E2E8F0" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/></g>' + gripThumb;
      case 'weapon_machao':
        return '<g transform="rotate(18 170 156)"><rect x="166" y="88" width="8" height="100" rx="4" fill="#FACC15" stroke="' + INK + '" stroke-width="2.8"/><circle cx="170" cy="92" r="9" fill="#FACC15" stroke="' + INK + '" stroke-width="2.6"/><path d="M170 48 L180 86 L170 80 L160 86 Z" fill="#E2E8F0" stroke="' + INK + '" stroke-width="3"/></g>' + gripThumb;
      case 'weapon_xuzhu':
        return '<g transform="rotate(22 170 156)"><rect x="166" y="110" width="8" height="68" rx="4" fill="#78350F" stroke="' + INK + '" stroke-width="2.8"/><circle cx="170" cy="92" r="20" fill="#334155" stroke="' + INK + '" stroke-width="3.2"/></g>' + gripThumb;
      case 'weapon_zhouyu':
        return '<g transform="rotate(20 170 156)"><rect x="166" y="148" width="8" height="24" rx="3" fill="#FACC15" stroke="' + INK + '" stroke-width="2.6"/><rect x="154" y="141" width="32" height="8" rx="4" fill="#FACC15" stroke="' + INK + '" stroke-width="2.6"/><path d="M163 141 L165 74 L170 62 L175 74 L177 141 Z" fill="#F97316" stroke="' + INK + '" stroke-width="3"/></g>' + gripThumb;
      case 'weapon_food_baguette':
        return '<g transform="rotate(22 170 156)"><rect x="162" y="72" width="16" height="100" rx="8" fill="#D97706" stroke="' + INK + '" stroke-width="3"/><line x1="165" y1="92" x2="175" y2="86" stroke="#FEF3C7" stroke-width="3"/><line x1="165" y1="112" x2="175" y2="106" stroke="#FEF3C7" stroke-width="3"/><line x1="165" y1="132" x2="175" y2="126" stroke="#FEF3C7" stroke-width="3"/></g>' + gripThumb;
      case 'weapon_food_lollipop':
        return '<g transform="rotate(18 170 156)"><rect x="167" y="108" width="6" height="66" rx="3" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2.6"/><circle cx="170" cy="92" r="22" fill="#EC4899" stroke="' + INK + '" stroke-width="3.2"/><circle cx="170" cy="92" r="13" fill="none" stroke="#FACC15" stroke-width="4"/><circle cx="170" cy="92" r="6" fill="#38BDF8"/></g>' + gripThumb;
      case 'weapon_food_carrot':
        return '<g transform="rotate(20 170 156)"><rect x="167" y="132" width="6" height="44" rx="3" fill="#16A34A" stroke="' + INK + '" stroke-width="2.6"/><path d="M158 132 L170 62 L182 132 Z" fill="#F97316" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/></g>' + gripThumb;
      case 'weapon_food_corn':
        return '<g transform="rotate(20 170 156)"><rect x="166" y="136" width="8" height="38" rx="4" fill="#22C55E" stroke="' + INK + '" stroke-width="2.6"/><ellipse cx="170" cy="102" rx="14" ry="34" fill="#FACC15" stroke="' + INK + '" stroke-width="3"/><path d="M154 128 Q162 106 164 134 M186 128 Q178 106 176 134" fill="#16A34A" stroke="' + INK + '" stroke-width="2.2"/></g>' + gripThumb;
      case 'weapon_food_greenonion':
        return '<g transform="rotate(20 170 156)"><rect x="165" y="130" width="10" height="46" rx="4" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2.8"/><path d="M164 130 L166 64 L174 64 L176 130 Z" fill="#15803D" stroke="' + INK + '" stroke-width="3"/></g>' + gripThumb;
      case 'weapon_food_icecream':
        return '<g transform="rotate(18 170 156)"><polygon points="158,108 182,108 170,174" fill="#D97706" stroke="' + INK + '" stroke-width="3"/><circle cx="170" cy="102" r="14" fill="#FB7185" stroke="' + INK + '" stroke-width="2.6"/><circle cx="170" cy="86" r="12" fill="#34D399" stroke="' + INK + '" stroke-width="2.6"/><circle cx="170" cy="72" r="10" fill="#FFFBEB" stroke="' + INK + '" stroke-width="2.6"/></g>' + gripThumb;
      case 'weapon_food_skewers':
        return '<g transform="rotate(18 170 156)"><rect x="168" y="60" width="4" height="122" fill="#B45309" stroke="' + INK + '" stroke-width="2"/><circle cx="170" cy="116" r="10" fill="#92400E" stroke="' + INK + '" stroke-width="2.4"/><rect x="158" y="96" width="24" height="10" rx="3" fill="#22C55E" stroke="' + INK + '" stroke-width="2.4"/><circle cx="170" cy="80" r="10" fill="#DC2626" stroke="' + INK + '" stroke-width="2.4"/></g>' + gripThumb;
      case 'weapon_food_donut':
        return '<g transform="rotate(18 170 156)"><rect x="167" y="114" width="6" height="62" rx="3" fill="#F472B6" stroke="' + INK + '" stroke-width="2.6"/><circle cx="170" cy="94" r="22" fill="#FB7185" stroke="' + INK + '" stroke-width="3.2"/><circle cx="170" cy="94" r="8" fill="#FEF3C7" stroke="' + INK + '" stroke-width="2.4"/></g>' + gripThumb;
      case 'weapon_food_banana':
        return '<g transform="rotate(16 170 156)"><path d="M168 170 C196 144 198 92 168 68 C178 96 176 138 164 166 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/></g>' + gripThumb;
      case 'weapon_food_drumstick':
        return '<g transform="rotate(20 170 156)"><rect x="166" y="124" width="8" height="50" rx="4" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2.8"/><ellipse cx="170" cy="98" rx="18" ry="28" fill="#B45309" stroke="' + INK + '" stroke-width="3.2"/></g>' + gripThumb;
      case 'weapon_food_pizza':
        return '<g transform="rotate(18 170 156)"><rect x="166" y="92" width="8" height="86" rx="4" fill="#D97706" stroke="' + INK + '" stroke-width="2.6"/><polygon points="168,94 204,76 204,118" fill="#FACC15" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/><circle cx="192" cy="94" r="4.5" fill="#DC2626"/><circle cx="196" cy="106" r="4" fill="#DC2626"/></g>' + gripThumb;
      case 'weapon_food_watermelon':
        return '<g transform="rotate(18 170 156)"><rect x="166" y="88" width="8" height="92" rx="4" fill="#92400E" stroke="' + INK + '" stroke-width="2.6"/><path d="M170 72 C204 72 204 122 170 122 Z" fill="#EF4444" stroke="#16A34A" stroke-width="4.5"/></g>' + gripThumb;
      case 'weapon_food_hotdog':
        return '<g transform="rotate(20 170 156)"><rect x="166" y="138" width="8" height="38" rx="4" fill="#92400E" stroke="' + INK + '" stroke-width="2.6"/><rect x="156" y="74" width="28" height="66" rx="14" fill="#D97706" stroke="' + INK + '" stroke-width="3"/><rect x="163" y="66" width="14" height="78" rx="7" fill="#DC2626" stroke="' + INK + '" stroke-width="2.6"/></g>' + gripThumb;
      case 'weapon_food_tteokbokki':
        return '<g transform="rotate(20 170 156)"><rect x="167" y="128" width="6" height="48" rx="3" fill="#92400E" stroke="' + INK + '" stroke-width="2.6"/><rect x="158" y="72" width="24" height="58" rx="8" fill="#DC2626" stroke="' + INK + '" stroke-width="3"/></g>' + gripThumb;
      case 'weapon_food_pineapple':
        return '<g transform="rotate(20 170 156)"><rect x="166" y="122" width="8" height="54" rx="4" fill="#78350F" stroke="' + INK + '" stroke-width="2.6"/><ellipse cx="170" cy="98" rx="18" ry="24" fill="#F59E0B" stroke="' + INK + '" stroke-width="3"/><path d="M158 76 L164 58 L170 74 L176 58 L182 76 Z" fill="#16A34A" stroke="' + INK + '" stroke-width="2.4"/></g>' + gripThumb;
      case 'weapon_food_tanghulu':
        return '<g transform="rotate(18 170 156)"><rect x="168" y="62" width="4" height="120" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2"/><circle cx="170" cy="118" r="10" fill="#EF4444" stroke="#E0F2FE" stroke-width="2.5"/><circle cx="170" cy="98" r="10" fill="#4ADE80" stroke="#E0F2FE" stroke-width="2.5"/><circle cx="170" cy="78" r="10" fill="#EF4444" stroke="#E0F2FE" stroke-width="2.5"/></g>' + gripThumb;
      case 'weapon_food_choco':
        return '<g transform="rotate(20 170 156)"><rect x="166" y="142" width="8" height="34" rx="3" fill="#FACC15" stroke="' + INK + '" stroke-width="2.6"/><rect x="157" y="68" width="26" height="76" rx="4" fill="#451A03" stroke="' + INK + '" stroke-width="3"/><line x1="170" y1="68" x2="170" y2="144" stroke="#78350F" stroke-width="2.5"/></g>' + gripThumb;
      case 'weapon_food_cake':
        return '<g transform="rotate(18 170 156)"><rect x="166" y="114" width="8" height="64" rx="4" fill="#FACC15" stroke="' + INK + '" stroke-width="2.6"/><rect x="150" y="96" width="40" height="18" rx="4" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2.8"/><rect x="156" y="82" width="28" height="14" rx="4" fill="#FBCFE8" stroke="' + INK + '" stroke-width="2.6"/><circle cx="170" cy="74" r="6" fill="#DC2626" stroke="' + INK + '" stroke-width="2"/></g>' + gripThumb;
      case 'weapon_food_ramen':
        return '<g transform="rotate(18 170 156)"><path d="M150 120 L190 120 L182 140 L158 140 Z" fill="#DC2626" stroke="' + INK + '" stroke-width="2.8"/><path d="M156 120 Q170 72 184 120" fill="none" stroke="#FDE047" stroke-width="10" stroke-linecap="round"/><line x1="164" y1="74" x2="176" y2="174" stroke="#FACC15" stroke-width="4"/></g>' + gripThumb;
      case 'weapon_food_burger':
        return '<g transform="rotate(18 170 156)"><rect x="166" y="112" width="8" height="66" rx="4" fill="#92400E" stroke="' + INK + '" stroke-width="2.8"/><path d="M148 94 C148 74 192 74 192 94 Z" fill="#D97706" stroke="' + INK + '" stroke-width="2.8"/><rect x="146" y="94" width="48" height="6" rx="3" fill="#22C55E" stroke="' + INK + '" stroke-width="2"/><rect x="148" y="100" width="44" height="7" rx="3" fill="#451A03" stroke="' + INK + '" stroke-width="2"/><rect x="148" y="107" width="44" height="8" rx="4" fill="#D97706" stroke="' + INK + '" stroke-width="2.6"/></g>' + gripThumb;
      default:
        return '';
    }
  }

  function renderWeaponLayer(weaponId) {
    if (!weaponId) return '';
    return '<svg class="pd-svg pd-l4" viewBox="0 0 240 240" aria-hidden="true">' + weaponBodySVG(weaponId) + '</svg>';
  }

  /* 3D 피규어형 몬스터 투명 WebP 매핑 (12단원 전 몬스터 + 최종 보스 티폰 3D 적용) */
  const MONSTER_IMG_MAP = {
    harpy: './assets/mon-harpy.webp',
    minotaur: './assets/mon-minotaur.webp',
    cyclops: './assets/mon-cyclops.webp',
    kraken: './assets/mon-kraken.webp',
    sphinx: './assets/mon-sphinx.webp',
    nemean: './assets/mon-nemean.webp',
    python: './assets/mon-python.webp',
    cerberus: './assets/mon-cerberus.webp',
    trojan: './assets/mon-trojan.webp',
    chronos: './assets/mon-chronos.webp',
    satyr: './assets/mon-satyr.webp',
    titan: './assets/mon-titan.webp',
    typhon: './assets/mon-typhon.webp'
  };

  /* --------------------- 12종 신화 몬스터 (3D 포켓몬 스타일 렌더링 + 입체 셰이딩) --------------------- */
  function renderMonsterSVG(monsterId, isBoss) {
    if (MONSTER_IMG_MAP[monsterId]) {
      return (
        '<div class="monster-3d-wrap' + (isBoss ? ' is-boss' : '') + '">' +
          (isBoss ? '<div class="monster-3d-crown" aria-hidden="true">👑</div>' : '') +
          '<img class="monster-3d-img" src="' + MONSTER_IMG_MAP[monsterId] + '" alt="" draggable="false"/>' +
        '</div>'
      );
    }

    const uid = 'm3d_' + (MythRPG._artParts.svgUid = (MythRPG._artParts.svgUid || 0) + 1);
    const bossCrown = isBoss
      ? '<path d="M84 44 L92 20 L108 34 L120 12 L132 34 L148 20 L156 44 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
        '<circle cx="120" cy="31" r="4.5" fill="#EF4444" stroke="' + INK + '" stroke-width="2"/>'
      : '';
    const bossAura = isBoss
      ? '<circle cx="120" cy="120" r="90" fill="url(#' + uid + '_boss)"/>'
      : '<circle cx="120" cy="124" r="78" fill="#FFFFFF" opacity="0.22"/>';

    let body = '';
    switch (monsterId) {
      case 'kraken':
        body =
          '<path d="M68 154 C48 168 54 190 74 180 M92 162 C82 186 98 196 108 178 M148 162 C158 186 142 196 132 178 M172 154 C192 168 186 190 166 180" fill="none" stroke="#06B6D4" stroke-width="14" stroke-linecap="round"/>' +
          '<path d="M68 154 C48 168 54 190 74 180 M92 162 C82 186 98 196 108 178 M148 162 C158 186 142 196 132 178 M172 154 C192 168 186 190 166 180" fill="none" stroke="' + INK + '" stroke-width="3.2" stroke-linecap="round"/>' +
          '<ellipse cx="120" cy="116" rx="54" ry="50" fill="#22D3EE" stroke="' + INK + '" stroke-width="3.6"/>' +
          '<ellipse cx="102" cy="90" rx="22" ry="12" transform="rotate(-18 102 90)" fill="#FFFFFF" opacity="0.45"/>' +
          '<circle cx="99" cy="118" r="8.5" fill="' + INK + '"/><circle cx="96" cy="114.5" r="3" fill="#FFF"/>' +
          '<circle cx="141" cy="118" r="8.5" fill="' + INK + '"/><circle cx="138" cy="114.5" r="3" fill="#FFF"/>' +
          '<ellipse cx="86" cy="130" rx="7" ry="4" fill="#FB7185" opacity="0.6"/>' +
          '<ellipse cx="154" cy="130" rx="7" ry="4" fill="#FB7185" opacity="0.6"/>' +
          '<circle cx="120" cy="132" r="6" fill="#0E7490"/>';
        break;
      case 'typhon':
      case 'titan':
      default:
        body =
          '<path d="M68 158 C46 156 44 122 66 112 C62 84 86 64 120 64 C154 64 178 84 174 112 C196 122 194 156 172 158 C164 178 76 178 68 158 Z" fill="#7C3AED" stroke="' + INK + '" stroke-width="3.6"/>' +
          '<path d="M90 68 L74 34 L106 58 Z M150 68 L166 34 L134 58 Z" fill="#F97316" stroke="' + INK + '" stroke-width="3"/>' +
          '<circle cx="96" cy="126" r="8" fill="#FEF08A" stroke="' + INK + '" stroke-width="2.8"/>' +
          '<circle cx="144" cy="126" r="8" fill="#FEF08A" stroke="' + INK + '" stroke-width="2.8"/>' +
          '<path d="M104 148 Q120 158 136 148" fill="none" stroke="#FFFFFF" stroke-width="3.4" stroke-linecap="round"/>';
        break;
    }

    return (
      '<svg class="monster-svg' + (isBoss ? ' is-boss' : '') + '" viewBox="0 0 240 220" aria-hidden="true">' +
        '<defs>' +
          '<radialGradient id="' + uid + '_boss" cx="50%" cy="50%" r="50%">' +
            '<stop offset="0%" stop-color="#FEF08A" stop-opacity="0.8"/>' +
            '<stop offset="100%" stop-color="#FACC15" stop-opacity="0"/>' +
          '</radialGradient>' +
        '</defs>' +
        '<ellipse cx="120" cy="196" rx="54" ry="11" fill="rgba(15,23,42,0.22)"/>' +
        bossAura +
        body +
        bossCrown +
      '</svg>'
    );
  }

  /* --------------------- 3D 픽사 스타일 보물상자 (모험 나무상자 / 올림포스 황금상자) --------------------- */
  function renderBoxSVG(boxType, isOpen) {
    const isGold = boxType === 'gold';
    const src = isGold ? './assets/chest-gold.webp' : './assets/chest-wood.webp';
    return (
      '<div class="box-3d-wrap' + (isGold ? ' is-gold' : ' is-wood') + (isOpen ? ' is-open' : '') + '">' +
        '<div class="box-3d-aura" aria-hidden="true"></div>' +
        '<img class="box-3d-img" src="' + src + '" alt="" draggable="false"/>' +
      '</div>'
    );
  }

  /* --------------------- 15종 무기 공격 이펙트 SVG --------------------- */
  function renderAttackFX(effect) {
    switch (effect) {
      case 'shoot':
        return '<svg class="fx-svg fx-projectile" viewBox="0 0 80 80"><circle cx="40" cy="40" r="24" fill="#FFF" stroke="' + INK + '" stroke-width="4"/><polygon points="40,28 50,36 46,48 34,48 30,36" fill="' + INK + '"/></svg>';
      case 'fire_shoot':
        return '<svg class="fx-svg fx-projectile" viewBox="0 0 110 80"><path d="M8 40 C26 14 58 14 78 24 C96 32 96 48 78 56 C58 66 26 66 8 40 Z" fill="#F97316"/><circle cx="74" cy="40" r="20" fill="#FEF08A" stroke="' + INK + '" stroke-width="3.5"/><polygon points="74,30 82,36 79,46 69,46 66,36" fill="#DC2626"/></svg>';
      case 'rainbow_shoot':
        return '<svg class="fx-svg fx-projectile" viewBox="0 0 120 80"><rect x="6" y="20" width="70" height="8" rx="4" fill="#EF4444"/><rect x="10" y="28" width="68" height="8" rx="4" fill="#FACC15"/><rect x="12" y="36" width="66" height="8" rx="4" fill="#22C55E"/><rect x="10" y="44" width="68" height="8" rx="4" fill="#3B82F6"/><rect x="6" y="52" width="70" height="8" rx="4" fill="#A855F7"/><circle cx="84" cy="40" r="22" fill="#FACC15" stroke="' + INK + '" stroke-width="3.5"/><polygon points="84,26 88,36 98,36 90,42 93,52 84,46 75,52 78,42 70,36 80,36" fill="#FFF"/></svg>';
      case 'whirlwind':
        return '<svg class="fx-svg fx-projectile" viewBox="0 0 90 90"><path d="M18 22 Q45 10 72 22 Q45 34 22 44 Q45 54 68 62 Q45 72 34 78" fill="none" stroke="#06B6D4" stroke-width="8" stroke-linecap="round"/><path d="M24 30 Q45 20 66 30" fill="none" stroke="#E0F2FE" stroke-width="4" stroke-linecap="round"/></svg>';
      case 'moon_arrow':
        return '<svg class="fx-svg fx-projectile" viewBox="0 0 110 60"><line x1="10" y1="30" x2="88" y2="30" stroke="#A5B4FC" stroke-width="7" stroke-linecap="round"/><polygon points="104,30 80,14 86,30 80,46" fill="#FEF08A" stroke="' + INK + '" stroke-width="3"/><circle cx="28" cy="18" r="4" fill="#FEF08A"/><circle cx="48" cy="44" r="3" fill="#E0E7FF"/></svg>';
      case 'heart_arrow':
        return '<svg class="fx-svg fx-projectile" viewBox="0 0 110 64"><line x1="8" y1="32" x2="76" y2="32" stroke="#FACC15" stroke-width="6.5" stroke-linecap="round"/><path d="M72 22 C72 10 88 10 88 22 C88 10 104 10 104 22 C104 36 88 48 88 48 C88 48 72 36 72 22 Z" fill="#FB7185" stroke="' + INK + '" stroke-width="3"/><circle cx="30" cy="18" r="4" fill="#FBCFE8"/><circle cx="52" cy="46" r="3.5" fill="#FEF08A"/></svg>';
      case 'giant_wave':
        return '<svg class="fx-svg fx-projectile" viewBox="0 0 120 90"><path d="M12 72 C24 20 68 12 104 34 C86 36 82 52 96 68 L12 72 Z" fill="#06B6D4" stroke="' + INK + '" stroke-width="3.5"/><path d="M36 52 C48 34 72 30 92 40" fill="none" stroke="#E0F2FE" stroke-width="5" stroke-linecap="round"/></svg>';
      case 'sky_thunder':
        return '<svg class="fx-svg fx-strike" viewBox="0 0 100 130"><path d="M62 4 L28 62 L52 62 L36 124 L82 52 L56 52 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/><path d="M58 14 L38 58 L54 58 L46 106" fill="none" stroke="#FFFFFF" stroke-width="4"/></svg>';
      case 'underworld_flame':
        return '<svg class="fx-svg fx-strike" viewBox="0 0 100 110"><path d="M50 8 C72 30 88 52 82 80 C76 98 24 98 18 80 C12 52 28 30 50 8 Z" fill="#7C3AED" stroke="' + INK + '" stroke-width="3.5"/><path d="M50 28 C64 44 72 58 68 78 C62 88 38 88 32 78 C28 58 36 44 50 28 Z" fill="#38BDF8"/><circle cx="50" cy="68" r="10" fill="#E0F2FE"/></svg>';
      case 'war_smash':
        return '<svg class="fx-svg fx-strike" viewBox="0 0 100 100"><path d="M16 18 L84 82 M84 18 L16 82" stroke="#DC2626" stroke-width="14" stroke-linecap="round"/><path d="M20 22 L80 78 M80 22 L20 78" stroke="#FACC15" stroke-width="6" stroke-linecap="round"/><circle cx="50" cy="50" r="16" fill="#FEF08A" stroke="' + INK + '" stroke-width="3"/></svg>';
      case 'lava_spark':
        return '<svg class="fx-svg fx-strike" viewBox="0 0 100 100"><polygon points="50,6 62,36 94,32 70,54 84,84 52,70 26,90 34,58 8,44 38,38" fill="#F97316" stroke="' + INK + '" stroke-width="3.5"/><circle cx="50" cy="50" r="16" fill="#FEF08A"/></svg>';
      case 'earth_quake':
        return '<svg class="fx-svg fx-strike" viewBox="0 0 120 90"><path d="M10 74 Q60 12 110 74" fill="none" stroke="#F59E0B" stroke-width="10" stroke-linecap="round"/><path d="M24 76 Q60 32 96 76" fill="none" stroke="#FEF08A" stroke-width="6" stroke-linecap="round"/></svg>';
      case 'golden_shield':
        return '<svg class="fx-svg fx-projectile" viewBox="0 0 90 90"><path d="M45 10 L76 24 L72 56 C70 70 57 80 45 84 C33 80 20 70 18 56 L14 24 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="3.8"/><polygon points="45,26 50,40 64,40 53,48 57,62 45,54 33,62 37,48 26,40 40,40" fill="#FFFFFF"/></svg>';
      case 'pierce':
        return '<svg class="fx-svg fx-projectile" viewBox="0 0 120 60"><path d="M8 30 L96 30" stroke="#F59E0B" stroke-width="8" stroke-linecap="round"/><polygon points="114,30 84,12 92,30 84,48" fill="#FEF08A" stroke="' + INK + '" stroke-width="3"/></svg>';
      case 'halberd_wave':
        return '<svg class="fx-svg fx-projectile" viewBox="0 0 120 90"><path d="M24 12 C78 16 102 45 24 78 C58 54 58 36 24 12 Z" fill="#DC2626" stroke="' + INK + '" stroke-width="3.5"/></svg>';
      case 'dragon_slash':
        return '<svg class="fx-svg fx-projectile" viewBox="0 0 120 90"><path d="M18 68 C36 18 82 14 104 42 C82 44 74 62 92 74 L18 68 Z" fill="#10B981" stroke="' + INK + '" stroke-width="3.5"/></svg>';
      case 'royal_dragon':
        return '<svg class="fx-svg fx-strike" viewBox="0 0 100 110"><polygon points="50,6 62,38 96,38 68,58 78,92 50,72 22,92 32,58 4,38 38,38" fill="#FACC15" stroke="' + INK + '" stroke-width="3.5"/></svg>';
      case 'roar_quake':
        return '<svg class="fx-svg fx-strike" viewBox="0 0 120 90"><path d="M12 72 Q60 12 108 72" fill="none" stroke="#F97316" stroke-width="11" stroke-linecap="round"/></svg>';
      case 'dragon_pierce':
        return '<svg class="fx-svg fx-projectile" viewBox="0 0 120 60"><path d="M8 30 L96 30" stroke="#38BDF8" stroke-width="8" stroke-linecap="round"/><polygon points="114,30 84,12 92,30 84,48" fill="#E0F2FE" stroke="' + INK + '" stroke-width="3"/></svg>';
      case 'meteor_arrow':
        return '<svg class="fx-svg fx-projectile" viewBox="0 0 110 60"><line x1="10" y1="30" x2="88" y2="30" stroke="#F97316" stroke-width="7" stroke-linecap="round"/><polygon points="104,30 80,14 86,30 80,46" fill="#FEF08A" stroke="' + INK + '" stroke-width="3"/></svg>';
      case 'wind_gale':
        return '<svg class="fx-svg fx-projectile" viewBox="0 0 90 90"><path d="M18 22 Q45 10 72 22 Q45 34 22 44 Q45 54 68 62 Q45 72 34 78" fill="none" stroke="#38BDF8" stroke-width="8" stroke-linecap="round"/></svg>';
      case 'dark_sovereign':
        return '<svg class="fx-svg fx-strike" viewBox="0 0 100 110"><path d="M50 8 C74 32 88 54 80 82 C72 98 28 98 20 82 C12 54 26 32 50 8 Z" fill="#6D28D9" stroke="' + INK + '" stroke-width="3.5"/></svg>';
      case 'wolf_cleave':
        return '<svg class="fx-svg fx-strike" viewBox="0 0 100 100"><path d="M18 18 L82 82" stroke="#DC2626" stroke-width="14" stroke-linecap="round"/></svg>';
      case 'lion_charge':
        return '<svg class="fx-svg fx-projectile" viewBox="0 0 120 60"><path d="M8 30 L96 30" stroke="#FACC15" stroke-width="9" stroke-linecap="round"/><polygon points="114,30 84,12 92,30 84,48" fill="#FFFFFF" stroke="' + INK + '" stroke-width="3"/></svg>';
      case 'tiger_smash':
        return '<svg class="fx-svg fx-strike" viewBox="0 0 100 100"><circle cx="50" cy="50" r="32" fill="#F59E0B" stroke="' + INK + '" stroke-width="4"/></svg>';
      case 'crimson_fire':
        return '<svg class="fx-svg fx-strike" viewBox="0 0 100 110"><path d="M50 8 C72 30 88 52 82 80 C76 98 24 98 18 80 C12 52 28 30 50 8 Z" fill="#F97316" stroke="' + INK + '" stroke-width="3.5"/></svg>';
      case 'food_crumb':
      case 'food_meat':
        return '<svg class="fx-svg fx-strike" viewBox="0 0 100 100"><circle cx="50" cy="50" r="28" fill="#F59E0B" stroke="' + INK + '" stroke-width="3.5"/><circle cx="26" cy="28" r="6" fill="#FEF3C7"/><circle cx="76" cy="32" r="5" fill="#FEF3C7"/></svg>';
      case 'food_sweet':
      case 'food_donut':
        return '<svg class="fx-svg fx-projectile" viewBox="0 0 90 90"><circle cx="45" cy="45" r="26" fill="none" stroke="#EC4899" stroke-width="10"/><circle cx="45" cy="45" r="26" fill="none" stroke="#FACC15" stroke-width="4" stroke-dasharray="10 8"/></svg>';
      case 'food_pierce':
      case 'food_skewer':
        return '<svg class="fx-svg fx-projectile" viewBox="0 0 120 60"><path d="M8 30 L96 30" stroke="#F97316" stroke-width="8" stroke-linecap="round"/><polygon points="114,30 84,12 92,30 84,48" fill="#22C55E" stroke="' + INK + '" stroke-width="3"/></svg>';
      case 'food_pop':
      case 'food_tropic':
        return '<svg class="fx-svg fx-strike" viewBox="0 0 100 100"><polygon points="50,6 62,36 94,32 70,54 84,84 52,70 26,90 34,58 8,44 38,38" fill="#FACC15" stroke="' + INK + '" stroke-width="3.5"/></svg>';
      case 'food_slash':
      case 'food_banana':
        return '<svg class="fx-svg fx-strike" viewBox="0 0 100 100"><path d="M18 82 C36 26 66 14 90 22 C72 48 50 68 18 82 Z" fill="#22C55E" stroke="' + INK + '" stroke-width="3.5"/></svg>';
      case 'food_freeze':
      case 'food_tanghulu':
        return '<svg class="fx-svg fx-projectile" viewBox="0 0 90 90"><circle cx="45" cy="45" r="24" fill="#38BDF8" stroke="#FFFFFF" stroke-width="4"/><circle cx="38" cy="36" r="6" fill="#FFFFFF"/></svg>';
      case 'food_pizza':
      case 'food_melon':
        return '<svg class="fx-svg fx-projectile" viewBox="0 0 100 100"><path d="M22 18 C76 22 96 50 22 82 C54 58 54 42 22 18 Z" fill="#EF4444" stroke="#FACC15" stroke-width="4"/></svg>';
      case 'food_sauce':
      case 'food_spicy':
        return '<svg class="fx-svg fx-projectile" viewBox="0 0 110 80"><path d="M8 40 C28 14 62 14 84 26 C100 34 100 46 84 54 C62 66 28 66 8 40 Z" fill="#DC2626" stroke="#FACC15" stroke-width="3.5"/></svg>';
      case 'food_choco':
        return '<svg class="fx-svg fx-strike" viewBox="0 0 100 130"><path d="M62 4 L28 62 L52 62 L36 124 L82 52 L56 52 Z" fill="#78350F" stroke="#FACC15" stroke-width="4"/></svg>';
      case 'food_cream':
      case 'food_noodle':
        return '<svg class="fx-svg fx-projectile" viewBox="0 0 90 90"><path d="M18 22 Q45 10 72 22 Q45 34 22 44 Q45 54 68 62 Q45 72 34 78" fill="none" stroke="#FACC15" stroke-width="8" stroke-linecap="round"/></svg>';
      case 'food_burger':
        return '<svg class="fx-svg fx-strike" viewBox="0 0 120 90"><path d="M10 74 Q60 12 110 74" fill="none" stroke="#D97706" stroke-width="11" stroke-linecap="round"/><path d="M24 76 Q60 32 96 76" fill="none" stroke="#22C55E" stroke-width="6" stroke-linecap="round"/></svg>';
      default: // slash
        return '<svg class="fx-svg fx-strike" viewBox="0 0 100 100"><path d="M18 82 C36 30 62 16 88 18 C72 44 50 66 18 82 Z" fill="#FEF08A" stroke="' + INK + '" stroke-width="3.5"/></svg>';
    }
  }

  MythRPG._artParts.weaponsFx = {
    weaponBodySVG: weaponBodySVG,
    renderWeaponLayer: renderWeaponLayer,
    MONSTER_IMG_MAP: MONSTER_IMG_MAP,
    renderMonsterSVG: renderMonsterSVG,
    renderBoxSVG: renderBoxSVG,
    renderAttackFX: renderAttackFX
  };
})(window);
