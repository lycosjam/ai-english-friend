/* =========================================================
   js/myth/art-outfits.js · Layer 2: 의상 SVG 렌더러
   ========================================================= */
(function (global) {
  'use strict';
  const MythRPG = (global.MythRPG = global.MythRPG || {});
  MythRPG._artParts = MythRPG._artParts || {};
  const INK = '#1E293B';

  /* --------------------- Layer 2: 의상 (15종) --------------------- */
  function outfitBodySVG(id) {
    switch (id) {
      case 'armor_trainee':
        return (
          '<path d="M84 134 Q120 144 156 134 L164 190 Q120 198 76 190 Z" fill="#FDE68A" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
          '<path d="M74 138 L88 134 L86 160 L72 156 Z" fill="#FCD34D" stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"/>' +
          '<path d="M166 138 L152 134 L154 160 L168 156 Z" fill="#FCD34D" stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"/>' +
          '<rect x="81" y="164" width="78" height="11" rx="4" fill="#92400E" stroke="' + INK + '" stroke-width="2.6"/>' +
          '<rect x="113" y="162" width="14" height="15" rx="3" fill="#FACC15" stroke="' + INK + '" stroke-width="2.4"/>' +
          '<path d="M92 136 L142 164" stroke="#B45309" stroke-width="4" stroke-linecap="round"/>'
        );
      case 'armor_youth_soccer':
        return (
          '<path d="M85 133 Q120 143 155 133 L158 175 L82 175 Z" fill="#38BDF8" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
          '<path d="M98 136 L98 174 M120 139 L120 174 M142 136 L142 174" stroke="#E0F2FE" stroke-width="5" opacity="0.8"/>' +
          '<path d="M72 140 L87 134 L86 157 L71 154 Z" fill="#0EA5E9" stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"/>' +
          '<path d="M168 140 L153 134 L154 157 L169 154 Z" fill="#0EA5E9" stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"/>' +
          '<path d="M84 174 L156 174 L158 195 L124 195 L120 185 L116 195 L82 195 Z" fill="#FFFFFF" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
          '<text x="120" y="163" text-anchor="middle" font-family="Jua, sans-serif" font-size="18" font-weight="900" fill="#1E293B" stroke="#FFFFFF" stroke-width="3" paint-order="stroke">10</text>'
        );
      case 'armor_bronze':
        return (
          '<path d="M68 140 L84 134 L80 198 L62 190 Z" fill="#DC2626" stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"/>' +
          '<path d="M172 140 L156 134 L160 198 L178 190 Z" fill="#DC2626" stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"/>' +
          '<path d="M83 133 Q120 142 157 133 L156 175 Q120 183 84 175 Z" fill="#D97706" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
          '<path d="M94 146 Q107 154 120 146 Q133 154 146 146" fill="none" stroke="#FEF08A" stroke-width="3" stroke-linecap="round"/>' +
          '<rect x="84" y="175" width="72" height="19" rx="5" fill="#B91C1C" stroke="' + INK + '" stroke-width="2.8"/>' +
          '<path d="M98 175 L98 194 M112 175 L112 194 M128 175 L128 194 M142 175 L142 194" stroke="#F59E0B" stroke-width="2.4"/>' +
          '<circle cx="80" cy="141" r="11" fill="#F59E0B" stroke="' + INK + '" stroke-width="2.8"/>' +
          '<circle cx="160" cy="141" r="11" fill="#F59E0B" stroke="' + INK + '" stroke-width="2.8"/>'
        );
      case 'armor_hermes':
        return (
          '<path d="M72 138 C52 158 56 188 76 196 L164 196 C184 188 188 158 168 138 Z" fill="#38BDF8" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
          '<path d="M85 134 Q120 143 155 134 L160 190 Q120 197 80 190 Z" fill="#F0FDFA" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M82 134 Q120 152 158 134 L152 148 Q120 162 88 148 Z" fill="#14B8A6" stroke="' + INK + '" stroke-width="2.6"/>' +
          '<path d="M108 164 L120 156 L132 164 L120 172 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="2.2"/>' +
          '<path d="M94 176 Q120 183 146 176" fill="none" stroke="#0EA5E9" stroke-width="3.2" stroke-linecap="round"/>'
        );
      case 'armor_fire_soccer':
        return (
          '<path d="M85 133 Q120 143 155 133 L158 175 L82 175 Z" fill="#EF4444" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
          '<path d="M85 174 L95 158 L104 168 L120 150 L136 168 L145 158 L155 174 Z" fill="#F97316"/>' +
          '<path d="M72 140 L87 134 L86 157 L71 154 Z" fill="#B91C1C" stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"/>' +
          '<path d="M168 140 L153 134 L154 157 L169 154 Z" fill="#B91C1C" stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"/>' +
          '<path d="M84 174 L156 174 L158 195 L124 195 L120 185 L116 195 L82 195 Z" fill="#1E293B" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
          '<text x="120" y="162" text-anchor="middle" font-family="Jua, sans-serif" font-size="18" font-weight="900" fill="#FEF08A" stroke="#7F1D1D" stroke-width="3" paint-order="stroke">7</text>'
        );
      case 'armor_artemis':
        return (
          '<path d="M70 138 C56 162 60 192 80 198 L160 198 C180 192 184 162 170 138 Z" fill="#0F766E" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
          '<path d="M85 134 Q120 143 155 134 L158 190 Q120 196 82 190 Z" fill="#14B8A6" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M88 134 L120 162 L152 134" fill="#E0E7FF" stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round"/>' +
          '<path d="M117 150 A6 6 0 1 0 124 157 A4.5 4.5 0 1 1 117 150 Z" fill="#FDE047" stroke="' + INK + '" stroke-width="1.8"/>' +
          '<rect x="83" y="169" width="74" height="9" rx="4" fill="#312E81" stroke="' + INK + '" stroke-width="2.4"/>'
        );
      case 'armor_hephaestus':
        return (
          '<path d="M83 133 Q120 142 157 133 L161 192 Q120 198 79 192 Z" fill="#475569" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
          '<path d="M94 140 L146 140 L152 191 L88 191 Z" fill="#334155" stroke="' + INK + '" stroke-width="2.8"/>' +
          '<circle cx="80" cy="142" r="12" fill="#F97316" stroke="' + INK + '" stroke-width="3"/>' +
          '<circle cx="160" cy="142" r="12" fill="#F97316" stroke="' + INK + '" stroke-width="3"/>' +
          '<rect x="87" y="163" width="66" height="10" rx="3" fill="#B45309" stroke="' + INK + '" stroke-width="2.5"/>' +
          '<path d="M112 150 L128 150 L124 159 L116 159 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="2"/>'
        );
      case 'armor_eros': // 사랑의 날개 튜닉
        return (
          '<path d="M72 138 C52 154 58 186 78 194 L162 194 C182 186 188 154 168 138 Z" fill="#FBCFE8" stroke="' + INK + '" stroke-width="3"/>' +
          '<path d="M84 134 Q120 144 156 134 L162 192 Q120 200 78 192 Z" fill="#FFF1F2" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M110 154 C110 146 120 146 120 154 C120 146 130 146 130 154 C130 163 120 170 120 170 C120 170 110 163 110 154 Z" fill="#FB7185" stroke="' + INK + '" stroke-width="2.4"/>' +
          '<rect x="82" y="172" width="76" height="9" rx="4" fill="#FACC15" stroke="' + INK + '" stroke-width="2.4"/>' +
          '<ellipse cx="74" cy="146" rx="14" ry="8" transform="rotate(-24 74 146)" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2.4"/>' +
          '<ellipse cx="166" cy="146" rx="14" ry="8" transform="rotate(24 166 146)" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2.4"/>'
        );
      case 'armor_poseidon':
        return (
          '<path d="M70 138 C54 160 58 192 78 198 L162 198 C182 192 186 160 170 138 Z" fill="#0284C7" stroke="' + INK + '" stroke-width="3"/>' +
          '<path d="M84 133 Q120 143 156 133 L158 190 Q120 198 82 190 Z" fill="#06B6D4" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M92 154 Q102 162 112 154 Q122 162 132 154 Q142 162 150 154" fill="none" stroke="#E0F2FE" stroke-width="3" stroke-linecap="round"/>' +
          '<path d="M92 168 Q102 176 112 168 Q122 176 132 168 Q142 176 150 168" fill="none" stroke="#E0F2FE" stroke-width="3" stroke-linecap="round"/>' +
          '<path d="M70 142 Q82 126 94 142 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="2.6"/>' +
          '<path d="M170 142 Q158 126 146 142 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="2.6"/>' +
          '<circle cx="120" cy="146" r="6" fill="#FDE047" stroke="' + INK + '" stroke-width="2.2"/>'
        );
      case 'armor_athena':
        return (
          '<path d="M72 138 C56 160 60 192 78 198 L162 198 C180 192 184 160 168 138 Z" fill="#2563EB" stroke="' + INK + '" stroke-width="3"/>' +
          '<path d="M84 133 Q120 143 156 133 L161 192 Q120 200 79 192 Z" fill="#FFFFFF" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M84 136 Q120 152 156 136" fill="none" stroke="#FACC15" stroke-width="5" stroke-linecap="round"/>' +
          '<circle cx="120" cy="156" r="11" fill="#FEF08A" stroke="' + INK + '" stroke-width="2.6"/>' +
          '<circle cx="116" cy="155" r="2.2" fill="' + INK + '"/><circle cx="124" cy="155" r="2.2" fill="' + INK + '"/>' +
          '<path d="M118 159 L120 162 L122 159 Z" fill="#F59E0B"/>' +
          '<rect x="83" y="173" width="74" height="9" rx="4" fill="#FACC15" stroke="' + INK + '" stroke-width="2.4"/>'
        );
      case 'armor_heracles':
        return (
          '<path d="M68 138 C54 156 58 192 80 197 L160 197 C182 192 186 156 172 138 Z" fill="#D97706" stroke="' + INK + '" stroke-width="3"/>' +
          '<path d="M83 133 Q120 142 157 133 L156 189 Q120 197 84 189 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M74 134 C84 148 98 152 120 144 C142 152 156 148 166 134" fill="#F59E0B" stroke="' + INK + '" stroke-width="2.8"/>' +
          '<path d="M98 155 Q109 162 120 155 Q131 162 142 155" fill="none" stroke="#B45309" stroke-width="2.8" stroke-linecap="round"/>' +
          '<rect x="84" y="170" width="72" height="11" rx="4" fill="#92400E" stroke="' + INK + '" stroke-width="2.6"/>' +
          '<circle cx="120" cy="175" r="6" fill="#FEF08A" stroke="' + INK + '" stroke-width="2.2"/>'
        );
      case 'armor_ares': // 진홍빛 전쟁 갑옷
        return (
          '<path d="M64 138 C48 162 54 198 78 202 L162 202 C186 198 192 162 176 138 Z" fill="#B91C1C" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M83 133 Q120 143 157 133 L159 190 Q120 198 81 190 Z" fill="#991B1B" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M92 138 L148 178 M148 138 L92 178" stroke="#1E293B" stroke-width="7" stroke-linecap="round"/>' +
          '<polygon points="120,146 130,158 120,170 110,158" fill="#F97316" stroke="' + INK + '" stroke-width="2.4"/>' +
          '<path d="M64 134 L82 144 L76 124 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="2.4"/>' +
          '<path d="M176 134 L158 144 L164 124 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="2.4"/>' +
          '<rect x="83" y="172" width="74" height="10" rx="4" fill="#1E293B" stroke="' + INK + '" stroke-width="2.4"/>'
        );
      case 'armor_champ_soccer':
        return (
          '<path d="M68 138 C52 162 56 196 76 202 L164 202 C184 196 188 162 172 138 Z" fill="#F59E0B" stroke="' + INK + '" stroke-width="3"/>' +
          '<path d="M84 133 Q120 143 156 133 L159 175 L81 175 Z" fill="#1E3A8A" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
          '<path d="M72 140 L87 134 L86 157 L71 154 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"/>' +
          '<path d="M168 140 L153 134 L154 157 L169 154 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"/>' +
          '<path d="M84 174 L156 174 L158 195 L124 195 L120 185 L116 195 L82 195 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
          '<text x="120" y="162" text-anchor="middle" font-family="Jua, sans-serif" font-size="19" font-weight="900" fill="#FEF08A" stroke="#1E293B" stroke-width="3" paint-order="stroke">★1</text>'
        );
      case 'armor_zeus':
        return (
          '<path d="M62 136 C46 164 52 198 76 204 L164 204 C188 198 194 164 178 136 Z" fill="#2563EB" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M66 194 Q80 184 94 196 Q108 184 120 196 Q132 184 146 196 Q160 184 174 194" fill="none" stroke="#E0F2FE" stroke-width="5" stroke-linecap="round"/>' +
          '<path d="M84 133 Q120 144 156 133 L160 191 Q120 199 80 191 Z" fill="#FFFBEB" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M84 135 L154 178 L146 188 L82 150 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="2.6"/>' +
          '<path d="M123 142 L111 160 L121 160 L116 177 L132 155 L121 155 Z" fill="#38BDF8" stroke="' + INK + '" stroke-width="2.2" stroke-linejoin="round"/>' +
          '<circle cx="78" cy="141" r="12" fill="#FACC15" stroke="' + INK + '" stroke-width="2.8"/>' +
          '<circle cx="162" cy="141" r="12" fill="#FACC15" stroke="' + INK + '" stroke-width="2.8"/>'
        );
      case 'armor_hades': // 명계 불꽃 제왕 망토
        return (
          '<path d="M60 134 C44 164 52 200 76 204 L164 204 C188 200 196 164 180 134 Z" fill="#312E81" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M84 133 Q120 144 156 133 L160 192 Q120 200 80 192 Z" fill="#1E1B4B" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M66 144 L76 118 L92 142 Z" fill="#A855F7" stroke="' + INK + '" stroke-width="2.6"/>' +
          '<path d="M174 144 L164 118 L148 142 Z" fill="#A855F7" stroke="' + INK + '" stroke-width="2.6"/>' +
          '<polygon points="120,142 132,158 120,174 108,158" fill="#38BDF8" stroke="#FACC15" stroke-width="3"/>' +
          '<rect x="82" y="174" width="76" height="9" rx="4" fill="#7C3AED" stroke="' + INK + '" stroke-width="2.4"/>'
        );
      case 'armor_lubu':
        return '<path d="M62 136 C46 164 52 198 76 204 L164 204 C188 198 194 164 178 136 Z" fill="#991B1B" stroke="' + INK + '" stroke-width="3.2"/><path d="M83 133 Q120 143 157 133 L160 192 Q120 200 80 192 Z" fill="#DC2626" stroke="' + INK + '" stroke-width="3.2"/><path d="M90 137 L150 177 M150 137 L90 177" stroke="#FACC15" stroke-width="6" stroke-linecap="round"/><circle cx="76" cy="141" r="12" fill="#FACC15" stroke="' + INK + '" stroke-width="2.8"/><circle cx="164" cy="141" r="12" fill="#FACC15" stroke="' + INK + '" stroke-width="2.8"/>';
      case 'armor_guanyu':
        return '<path d="M64 136 C48 164 54 198 78 202 L162 202 C186 198 192 164 176 136 Z" fill="#065F46" stroke="' + INK + '" stroke-width="3.2"/><path d="M84 133 Q120 143 156 133 L159 192 Q120 200 81 192 Z" fill="#047857" stroke="' + INK + '" stroke-width="3.2"/><circle cx="120" cy="158" r="13" fill="#10B981" stroke="#FACC15" stroke-width="3"/><circle cx="76" cy="141" r="12" fill="#FACC15" stroke="' + INK + '" stroke-width="2.8"/><circle cx="164" cy="141" r="12" fill="#FACC15" stroke="' + INK + '" stroke-width="2.8"/>';
      case 'armor_liubei':
        return '<path d="M64 136 C48 164 54 198 78 202 L162 202 C186 198 192 164 176 136 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="3.2"/><path d="M84 133 Q120 143 156 133 L161 194 Q120 202 79 194 Z" fill="#B91C1C" stroke="' + INK + '" stroke-width="3.2"/><path d="M88 136 L148 176" stroke="#FACC15" stroke-width="6" stroke-linecap="round"/><rect x="82" y="173" width="76" height="10" rx="4" fill="#FACC15" stroke="' + INK + '" stroke-width="2.4"/>';
      case 'armor_zhangfei':
        return '<path d="M62 136 C46 164 52 198 76 204 L164 204 C188 198 194 164 178 136 Z" fill="#7F1D1D" stroke="' + INK + '" stroke-width="3.2"/><path d="M83 133 Q120 143 157 133 L160 192 Q120 200 80 192 Z" fill="#1E293B" stroke="' + INK + '" stroke-width="3.2"/><circle cx="76" cy="141" r="13" fill="#0F172A" stroke="#F59E0B" stroke-width="3"/><circle cx="164" cy="141" r="13" fill="#0F172A" stroke="#F59E0B" stroke-width="3"/><rect x="82" y="172" width="76" height="11" rx="4" fill="#F59E0B" stroke="' + INK + '" stroke-width="2.6"/>';
      case 'armor_zhaoyun':
        return '<path d="M64 136 C48 164 54 198 78 202 L162 202 C186 198 192 164 176 136 Z" fill="#0EA5E9" stroke="' + INK + '" stroke-width="3.2"/><path d="M84 133 Q120 143 156 133 L159 192 Q120 200 81 192 Z" fill="#F8FAFC" stroke="' + INK + '" stroke-width="3.2"/><polygon points="120,146 130,158 120,170 110,158" fill="#38BDF8" stroke="' + INK + '" stroke-width="2.4"/><circle cx="76" cy="141" r="12" fill="#E2E8F0" stroke="' + INK + '" stroke-width="2.8"/><circle cx="164" cy="141" r="12" fill="#E2E8F0" stroke="' + INK + '" stroke-width="2.8"/>';
      case 'armor_huangzhong':
        return '<path d="M70 138 C56 162 60 194 80 198 L160 198 C180 194 184 162 170 138 Z" fill="#B45309" stroke="' + INK + '" stroke-width="3"/><path d="M84 133 Q120 143 156 133 L158 190 Q120 198 82 190 Z" fill="#D97706" stroke="' + INK + '" stroke-width="3.2"/><rect x="82" y="170" width="76" height="10" rx="4" fill="#FACC15" stroke="' + INK + '" stroke-width="2.4"/>';
      case 'armor_zhugeliang':
        return '<path d="M66 138 C50 164 56 198 78 202 L162 202 C184 198 190 164 174 138 Z" fill="#38BDF8" stroke="' + INK + '" stroke-width="3"/><path d="M84 133 Q120 143 156 133 L162 194 Q120 202 78 194 Z" fill="#FFFFFF" stroke="' + INK + '" stroke-width="3.2"/><path d="M88 134 L120 164 L152 134" fill="none" stroke="#0284C7" stroke-width="4.5"/><circle cx="120" cy="158" r="10" fill="#FACC15" stroke="' + INK + '" stroke-width="2.4"/>';
      case 'armor_caocao':
        return '<path d="M62 136 C46 164 52 198 76 204 L164 204 C188 198 194 164 178 136 Z" fill="#6D28D9" stroke="' + INK + '" stroke-width="3.2"/><path d="M83 133 Q120 143 157 133 L160 192 Q120 200 80 192 Z" fill="#1E1B4B" stroke="' + INK + '" stroke-width="3.2"/><polygon points="120,146 131,158 120,170 109,158" fill="#A855F7" stroke="#FACC15" stroke-width="2.6"/><circle cx="76" cy="141" r="12" fill="#FACC15" stroke="' + INK + '" stroke-width="2.8"/><circle cx="164" cy="141" r="12" fill="#FACC15" stroke="' + INK + '" stroke-width="2.8"/>';
      case 'armor_xiahoudun':
        return '<path d="M64 136 C48 164 54 198 78 202 L162 202 C186 198 192 164 176 136 Z" fill="#991B1B" stroke="' + INK + '" stroke-width="3.2"/><path d="M83 133 Q120 143 157 133 L159 192 Q120 200 81 192 Z" fill="#334155" stroke="' + INK + '" stroke-width="3.2"/><path d="M90 137 L150 177 M150 137 L90 177" stroke="#DC2626" stroke-width="6" stroke-linecap="round"/><circle cx="76" cy="141" r="12" fill="#1E293B" stroke="' + INK + '" stroke-width="2.8"/><circle cx="164" cy="141" r="12" fill="#1E293B" stroke="' + INK + '" stroke-width="2.8"/>';
      case 'armor_machao':
        return '<path d="M64 136 C48 164 54 198 78 202 L162 202 C186 198 192 164 176 136 Z" fill="#E2E8F0" stroke="' + INK + '" stroke-width="3.2"/><path d="M84 133 Q120 143 156 133 L159 192 Q120 200 81 192 Z" fill="#0284C7" stroke="' + INK + '" stroke-width="3.2"/><circle cx="76" cy="141" r="12" fill="#E2E8F0" stroke="' + INK + '" stroke-width="2.8"/><circle cx="164" cy="141" r="12" fill="#E2E8F0" stroke="' + INK + '" stroke-width="2.8"/><rect x="82" y="172" width="76" height="10" rx="4" fill="#FACC15" stroke="' + INK + '" stroke-width="2.4"/>';
      case 'armor_xuzhu':
        return '<path d="M83 133 Q120 143 157 133 L161 192 Q120 200 79 192 Z" fill="#B45309" stroke="' + INK + '" stroke-width="3.2"/><path d="M90 136 L146 168" stroke="#78350F" stroke-width="7" stroke-linecap="round"/><rect x="82" y="170" width="76" height="12" rx="4" fill="#451A03" stroke="' + INK + '" stroke-width="2.6"/><circle cx="120" cy="176" r="7" fill="#FACC15" stroke="' + INK + '" stroke-width="2.2"/>';
      case 'armor_zhouyu':
        return '<path d="M64 136 C48 164 54 198 78 202 L162 202 C186 198 192 164 176 136 Z" fill="#F97316" stroke="' + INK + '" stroke-width="3.2"/><path d="M84 133 Q120 143 156 133 L159 192 Q120 200 81 192 Z" fill="#DC2626" stroke="' + INK + '" stroke-width="3.2"/><circle cx="76" cy="141" r="12" fill="#FACC15" stroke="' + INK + '" stroke-width="2.8"/><circle cx="164" cy="141" r="12" fill="#FACC15" stroke="' + INK + '" stroke-width="2.8"/><rect x="82" y="172" width="76" height="10" rx="4" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2.4"/>';
      default:
        return '';
    }
  }

  function renderOutfitLayer(outfitId) {
    if (!outfitId) return '';
    return '<svg class="pd-svg pd-l2" viewBox="0 0 240 240" aria-hidden="true">' + outfitBodySVG(outfitId) + '</svg>';
  }


  MythRPG._artParts.outfits = {
    outfitBodySVG: outfitBodySVG,
    renderOutfitLayer: renderOutfitLayer
  };
})(window);
