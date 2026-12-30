/* =========================================================
   js/myth/art-heroes.js · Layer 1: 영웅 기본 몸체 및 앞/뒷머리 SVG
   ========================================================= */
(function (global) {
  'use strict';
  const MythRPG = (global.MythRPG = global.MythRPG || {});
  MythRPG._artParts = MythRPG._artParts || {};
  const INK = '#1E293B';

  /* --------------------- Layer 1: 영웅 기본 몸체 (19종) --------------------- */
  function heroBackHair(h) {
    switch (h.hairStyle) {
      case 'long_wise':
        return '<path d="M76 88 C66 116 68 152 80 166 L160 166 C172 152 174 116 164 88 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>';
      case 'ponytail':
        return '<path d="M76 80 C48 84 44 128 62 152 C70 144 74 126 82 114 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
               '<circle cx="73" cy="84" r="6" fill="#FDE047" stroke="' + INK + '" stroke-width="2.4"/>';
      case 'wave':
        return '<path d="M72 86 C58 106 64 134 78 144 L162 144 C176 134 182 106 168 86 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3.2"/>';
      case 'zeus_crown':
        return '<path d="M70 84 C54 102 58 136 78 148 L162 148 C182 136 186 102 170 84 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3.2"/>' +
               '<path d="M58 104 L68 98 L62 112" fill="none" stroke="#FACC15" stroke-width="3" stroke-linecap="round"/>' +
               '<path d="M182 104 L172 98 L178 112" fill="none" stroke="#FACC15" stroke-width="3" stroke-linecap="round"/>';
      case 'rose_wave':
        return '<path d="M68 86 C56 116 60 156 78 168 L162 168 C180 156 184 116 172 86 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
               '<circle cx="70" cy="134" r="10" fill="' + h.hairShade + '" opacity="0.45"/><circle cx="170" cy="134" r="10" fill="' + h.hairShade + '" opacity="0.45"/>';
      case 'royal_bun':
        return '<circle cx="120" cy="36" r="18" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3.2"/>' +
               '<path d="M104 46 Q120 52 136 46" fill="none" stroke="#FACC15" stroke-width="4.5" stroke-linecap="round"/>' +
               '<path d="M74 90 C66 118 68 148 80 158 L160 158 C172 148 174 118 166 90 Z" fill="' + h.hairShade + '" stroke="' + INK + '" stroke-width="3"/>';
      case 'victory_bob':
        return '<path d="M72 88 C62 110 66 132 82 138 L158 138 C174 132 178 110 168 88 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3.2"/>' +
               '<path d="M68 106 L52 96 L64 116 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="2.2"/>' +
               '<path d="M172 106 L188 96 L176 116 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="2.2"/>';
      case 'underworld':
        return '<path d="M72 86 L56 62 L76 66 L86 42 L104 54 L120 30 L136 54 L154 42 L164 66 L184 62 L168 86 Z" fill="#38BDF8" opacity="0.55"/>' +
               '<path d="M74 88 C62 110 66 136 80 144 L160 144 C174 136 178 110 166 88 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3.2"/>';
      case 'cupid_curl':
        return '<circle cx="74" cy="108" r="14" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="2.8"/>' +
               '<circle cx="166" cy="108" r="14" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="2.8"/>';
      case 'tk_lubu_topknot':
        return '<path d="M108 46 L112 18 L128 18 L132 46 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3"/><rect x="108" y="38" width="24" height="7" rx="3" fill="#FACC15" stroke="' + INK + '" stroke-width="2"/>';
      case 'tk_guanyu_flow':
        return '<rect x="110" y="24" width="20" height="22" rx="6" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3"/><path d="M74 88 C66 116 68 152 80 166 L160 166 C172 152 174 116 166 88 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3.2"/>';
      case 'tk_liubei_noble':
        return '<circle cx="120" cy="34" r="14" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3"/><line x1="98" y1="34" x2="142" y2="34" stroke="#FACC15" stroke-width="4" stroke-linecap="round"/>';
      case 'tk_zhangfei_lion':
        return '<path d="M68 112 L52 96 L68 88 L56 68 L78 68 L84 42 L104 52 L120 32 L136 52 L156 42 L162 68 L184 68 L172 88 L188 96 L172 112 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>';
      case 'tk_zhaoyun_tail':
        return '<path d="M120 42 C156 40 176 78 166 136 C154 126 150 96 138 76 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>';
      case 'tk_huangzhong_elder':
        return '<circle cx="120" cy="34" r="16" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3"/><circle cx="72" cy="96" r="14" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="2.8"/><circle cx="168" cy="96" r="14" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="2.8"/>';
      case 'tk_zhugeliang_sage':
        return '<path d="M76 88 C68 116 70 150 82 162 L158 162 C170 150 172 116 164 88 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3.2"/>';
      case 'tk_caocao_slick':
        return '<path d="M74 88 C68 110 72 132 84 140 L156 140 C168 132 172 110 166 88 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3.2"/>';
      case 'tk_xiahoudun_wild':
        return '<path d="M72 90 L58 64 L80 62 L92 38 L116 48 L136 32 L152 54 L178 60 L166 90 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>';
      case 'tk_machao_mane':
        return '<path d="M68 86 C54 114 58 152 78 164 L162 164 C182 152 186 114 172 86 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3.2"/>';
      case 'tk_xuzhu_mohawk':
        return '<path d="M108 46 L112 22 L128 22 L132 46 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3"/>';
      case 'tk_zhouyu_ribbon':
        return '<path d="M76 88 C68 116 70 150 82 162 L158 162 C170 150 172 116 164 88 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3.2"/><path d="M74 82 L54 134 L66 138 L80 94 Z" fill="#EF4444" stroke="' + INK + '" stroke-width="2.2"/><path d="M166 82 L186 134 L174 138 L160 94 Z" fill="#EF4444" stroke="' + INK + '" stroke-width="2.2"/>';
      case 'gr_andromeda_star':
      case 'gr_cassandra_seer':
      case 'gr_penelope_queen':
        return '<path d="M76 88 C68 116 70 150 82 162 L158 162 C170 150 172 116 164 88 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3.2"/>';
      case 'gr_ariadne_braid':
      case 'gr_hippolyta_amazon':
        return '<rect x="68" y="96" width="12" height="48" rx="6" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="2.8"/><rect x="160" y="96" width="12" height="48" rx="6" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="2.8"/>';
      case 'gr_midas_king':
        return '<path d="M84 48 L92 26 L108 40 L120 22 L132 40 L148 26 L156 48 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="2.8"/>';
      case 'gr_diomedes_crest':
      case 'gr_phaethon_flare':
      case 'gr_ajax_titan':
        return '<path d="M86 48 L98 24 L120 42 L142 24 L154 48 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="2.8"/>';
      case 'gr_atalanta_runner':
        return '<path d="M120 42 C154 40 174 76 164 132 C152 122 148 92 136 74 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3.2"/>';
      case 'tk2_guanping_knot':
      case 'tk2_lidian_neat':
      case 'tk2_jiangwei_sage':
        return '<circle cx="120" cy="34" r="14" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3"/>';
      case 'tk2_zhoucang_wild':
      case 'tk2_huaxiong_mane':
      case 'tk2_weiyan_wolf':
        return '<path d="M72 90 L58 64 L80 62 L92 38 L120 48 L148 38 L160 62 L182 64 L168 90 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>';
      case 'tk2_masu_scholar':
      case 'tk2_yujin_strict':
      case 'tk2_lumeng_crest':
        return '<rect x="108" y="24" width="24" height="22" rx="4" fill="#FACC15" stroke="' + INK + '" stroke-width="2.8"/>';
      case 'tk2_yanyan_white':
      case 'tk2_chengpu_elder':
        return '<circle cx="120" cy="34" r="15" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3"/><circle cx="72" cy="96" r="13" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="2.8"/><circle cx="168" cy="96" r="13" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="2.8"/>';
      case 'tk2_lingtong_tail':
      case 'tk2_pangde_white':
        return '<path d="M120 42 C154 40 174 76 164 132 C152 122 148 92 136 74 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3.2"/>';
      case 'tk2_wenchou_horn':
        return '<path d="M84 52 L70 28 L98 44 M156 52 L170 28 L142 44" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3"/>';
      default:
        return '';
    }
  }

  function heroFrontHair(h) {
    const c = h.hair;
    const s = h.hairShade;
    switch (h.hairStyle) {
      case 'sunny':
        return '<path d="M77 88 C76 54 100 44 120 44 C140 44 164 54 163 88 C153 74 143 80 135 68 C126 78 114 78 105 68 C97 80 87 74 77 88 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
               '<path d="M114 45 Q122 32 130 45" fill="' + c + '" stroke="' + INK + '" stroke-width="2.8" stroke-linecap="round"/>';
      case 'windy':
        return '<path d="M76 88 C74 54 98 44 122 44 C146 44 166 56 163 88 C154 76 144 76 134 68 C120 79 102 74 76 88 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
               '<path d="M148 54 Q168 46 172 58" fill="none" stroke="' + s + '" stroke-width="3.2" stroke-linecap="round"/>';
      case 'knight':
        return '<path d="M77 88 C76 54 98 46 120 46 C142 46 164 54 163 88 C150 72 134 72 120 76 C106 72 90 72 77 88 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>';
      case 'forge':
        return '<path d="M76 87 C72 56 96 44 120 44 C144 44 168 56 164 87 C152 74 138 78 128 69 C118 79 102 74 76 87 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
               '<path d="M100 124 Q120 132 140 124" fill="none" stroke="' + s + '" stroke-width="3.5" stroke-linecap="round" opacity="0.45"/>';
      case 'wave':
        return '<path d="M76 88 C75 52 98 44 120 44 C142 44 165 52 164 88 C152 72 140 82 126 68 C114 82 96 72 76 88 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>';
      case 'long_wise':
        return '<path d="M77 90 C76 54 98 45 120 45 C142 45 164 54 163 90 C150 74 132 70 120 64 C108 70 90 74 77 90 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>';
      case 'spiky':
        return '<path d="M76 88 L72 64 L90 54 L104 42 L120 50 L136 42 L150 54 L168 64 L164 88 C150 74 136 74 120 68 C104 74 90 74 76 88 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>';
      case 'radiant':
        return '<path d="M76 88 C74 52 98 44 120 44 C142 44 166 52 164 88 C154 74 142 78 130 66 C118 80 104 74 92 78 C86 76 80 82 76 88 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
               '<circle cx="120" cy="54" r="4" fill="#FEF08A"/>';
      case 'ponytail':
        return '<path d="M77 88 C76 54 98 45 120 45 C142 45 164 54 163 88 C150 75 136 70 120 68 C104 70 90 75 77 88 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>';
      case 'warrior':
        return '<path d="M76 87 C74 54 96 44 120 44 C144 44 166 54 164 87 C150 72 138 78 124 66 C110 78 96 70 76 87 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>';
      case 'sleek':
        return '<path d="M77 88 C76 54 98 45 120 45 C142 45 164 54 163 88 C148 70 132 76 116 66 C100 76 88 74 77 88 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>';
      case 'explorer':
        return '<path d="M76 88 C74 55 98 45 120 45 C142 45 166 55 164 88 C152 76 138 72 126 74 C112 68 96 76 76 88 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>';
      case 'zeus_crown':
        return '<path d="M75 88 C72 52 96 44 120 44 C144 44 168 52 165 88 C152 72 138 74 120 66 C102 74 88 72 75 88 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>';
      case 'underworld':
        return '<path d="M76 88 L72 60 L92 50 L108 38 L120 48 L132 38 L148 50 L168 60 L164 88 C150 72 136 78 120 66 C104 78 90 72 76 88 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
               '<path d="M114 122 L120 132 L126 122 Z" fill="' + s + '"/>';
      case 'rose_wave':
        return '<path d="M76 90 C75 52 98 44 120 44 C142 44 165 52 164 90 C150 74 134 72 120 64 C106 72 90 74 76 90 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
               '<path d="M142 64 C142 58 150 58 150 64 C150 58 158 58 158 64 C158 70 150 75 150 75 C150 75 142 70 142 64 Z" fill="#FB7185" stroke="' + INK + '" stroke-width="2"/>';
      case 'crimson_wild':
        return '<path d="M75 88 L70 58 L90 50 L106 36 L120 48 L134 36 L150 50 L170 58 L165 88 C150 72 138 76 120 64 C102 76 90 72 75 88 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
               '<path d="M90 105 L100 108 M150 105 L140 108" stroke="#DC2626" stroke-width="3.2" stroke-linecap="round"/>';
      case 'royal_bun':
        return '<path d="M76 88 C75 52 98 44 120 44 C142 44 165 52 164 88 C148 70 132 72 120 64 C108 72 92 70 76 88 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
               '<polygon points="120,66 125,74 120,82 115,74" fill="#FACC15" stroke="' + INK + '" stroke-width="2"/>';
      case 'victory_bob':
        return '<path d="M76 88 C76 52 98 44 120 44 C142 44 164 52 164 88 C152 74 138 74 120 68 C102 74 88 74 76 88 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
               '<path d="M80 66 Q120 56 160 66" fill="none" stroke="#FACC15" stroke-width="5" stroke-linecap="round"/>';
      case 'cupid_curl':
        return '<path d="M76 88 C74 52 98 44 120 44 C142 44 166 52 164 88 C154 74 142 82 130 70 C120 82 110 82 100 70 C90 82 82 76 76 88 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
               '<path d="M115 44 Q122 30 130 43" fill="none" stroke="' + s + '" stroke-width="3.2" stroke-linecap="round"/>';
      case 'tk_lubu_topknot':
        return '<path d="M76 88 C75 52 98 44 120 44 C142 44 165 52 164 88 C150 70 132 76 120 82 C108 76 90 70 76 88 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3.2"/>';
      case 'tk_guanyu_flow':
        return '<path d="M76 88 C76 54 98 45 120 45 C142 45 164 54 164 88 C150 74 134 72 120 66 C106 72 90 74 76 88 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3.2"/><path d="M108 118 Q120 156 120 174 Q120 156 132 118 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="2.6"/>';
      case 'tk_liubei_noble':
        return '<path d="M76 88 C76 54 98 45 120 45 C142 45 164 54 164 88 C152 76 136 74 120 72 C104 74 88 76 76 88 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3.2"/>';
      case 'tk_zhangfei_lion':
        return '<path d="M75 88 C74 52 96 44 120 44 C144 44 166 52 165 88 C152 72 138 78 120 68 C102 78 88 72 75 88 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3.2"/><path d="M98 114 Q120 106 142 114 Q130 124 120 118 Q110 124 98 114 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="2.4"/>';
      case 'tk_zhaoyun_tail':
        return '<path d="M76 88 C76 54 98 45 120 45 C142 45 164 54 164 88 C148 70 128 74 106 86 C94 76 84 78 76 88 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3.2"/>';
      case 'tk_huangzhong_elder':
        return '<path d="M76 88 C76 54 98 45 120 45 C142 45 164 54 164 88 C150 74 136 72 120 68 C104 72 90 74 76 88 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3.2"/><path d="M104 118 Q120 148 136 118 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="2.6"/>';
      case 'tk_zhugeliang_sage':
        return '<path d="M76 88 C76 54 98 45 120 45 C142 45 164 54 164 88 C150 72 132 68 120 62 C108 68 90 72 76 88 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3.2"/>';
      case 'tk_caocao_slick':
        return '<path d="M77 88 C76 52 98 44 120 44 C142 44 164 52 163 88 C152 68 134 66 120 66 C106 66 88 68 77 88 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3.2"/>';
      case 'tk_xiahoudun_wild':
        return '<path d="M76 88 C75 52 98 44 120 44 C142 44 165 52 164 88 C150 72 136 74 122 68 L104 98 L90 74 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3.2"/><line x1="82" y1="84" x2="156" y2="104" stroke="#0F172A" stroke-width="3.5"/><circle cx="104" cy="95" r="9.5" fill="#0F172A" stroke="#FACC15" stroke-width="2"/>';
      case 'tk_machao_mane':
        return '<path d="M75 88 C74 52 96 44 120 44 C144 44 166 52 165 88 C152 72 138 78 120 66 C102 78 88 72 75 88 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3.2"/>';
      case 'tk_xuzhu_mohawk':
        return '<path d="M80 86 C82 56 100 46 120 46 C140 46 158 56 160 86 C148 72 134 70 120 70 C106 70 92 72 80 86 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3.2"/>';
      case 'tk_zhouyu_ribbon':
        return '<path d="M76 88 C76 54 98 45 120 45 C142 45 164 54 164 88 C150 74 134 72 120 66 C106 72 90 74 76 88 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3.2"/>';
      case 'gr_icarus_feather':
      case 'gr_daedalus_craft':
      case 'gr_orpheus_bard':
      case 'gr_paris_prince':
      case 'gr_andromeda_star':
      case 'gr_ariadne_braid':
      case 'gr_midas_king':
      case 'gr_patroclus_squire':
      case 'gr_diomedes_crest':
      case 'gr_cassandra_seer':
      case 'gr_penelope_queen':
      case 'gr_narcissus_bloom':
      case 'gr_phaethon_flare':
      case 'gr_atalanta_runner':
      case 'gr_hippolyta_amazon':
      case 'gr_jason_captain':
      case 'gr_hector_guardian':
      case 'gr_bellerophon_sky':
      case 'gr_ajax_titan':
      case 'gr_aeneas_destiny':
        return '<path d="M76 88 C76 54 98 45 120 45 C142 45 164 54 164 88 C150 74 134 72 120 68 C106 72 90 74 76 88 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>';
      case 'tk2_guanping_knot':
      case 'tk2_zhoucang_wild':
      case 'tk2_liaohua_band':
      case 'tk2_masu_scholar':
      case 'tk2_yanyan_white':
      case 'tk2_yuejin_spike':
      case 'tk2_lidian_neat':
      case 'tk2_yujin_strict':
      case 'tk2_lingtong_tail':
      case 'tk2_chengpu_elder':
      case 'tk2_xusheng_guard':
      case 'tk2_dingfeng_short':
      case 'tk2_gaoshun_iron':
      case 'tk2_huaxiong_mane':
      case 'tk2_wenchou_horn':
      case 'tk2_weiyan_wolf':
      case 'tk2_jiangwei_sage':
      case 'tk2_pangde_white':
      case 'tk2_ganning_bell':
      case 'tk2_lumeng_crest':
        return '<path d="M76 88 C76 54 98 45 120 45 C142 45 164 54 164 88 C150 74 134 72 120 68 C106 72 90 74 76 88 Z" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>';
      default:
        return '';
    }
  }

  function renderHeroLayer(heroId, mood) {
    const h = MythRPG.data.getHero(heroId);
    const m = mood || 'idle';
    const uid = 'h3d_' + (MythRPG._artParts.svgUid = (MythRPG._artParts.svgUid || 0) + 1);
    let eyesSVG = '';
    let mouthSVG = '';

    if (m === 'happy') {
      eyesSVG =
        '<path d="M96 97 Q104 87 112 97" fill="none" stroke="' + INK + '" stroke-width="3.6" stroke-linecap="round"/>' +
        '<path d="M128 97 Q136 87 144 97" fill="none" stroke="' + INK + '" stroke-width="3.6" stroke-linecap="round"/>';
      mouthSVG = '<path d="M108 108 Q120 124 132 108 Z" fill="#FB7185" stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round"/>';
    } else if (m === 'attack') {
      eyesSVG =
        '<ellipse cx="104" cy="96" rx="7" ry="8.2" fill="' + h.eyeColor + '"/>' +
        '<ellipse cx="136" cy="96" rx="7" ry="8.2" fill="' + h.eyeColor + '"/>' +
        '<ellipse cx="104" cy="99" rx="4.5" ry="3.2" fill="' + h.accent + '" opacity="0.55"/>' +
        '<ellipse cx="136" cy="99" rx="4.5" ry="3.2" fill="' + h.accent + '" opacity="0.55"/>' +
        '<circle cx="101.5" cy="92.5" r="3" fill="#FFFFFF"/>' +
        '<circle cx="133.5" cy="92.5" r="3" fill="#FFFFFF"/>' +
        '<path d="M95 85 L112 89 M145 85 L128 89" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>';
      mouthSVG = '<path d="M111 110 Q120 119 129 110" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>';
    } else if (m === 'encourage') {
      eyesSVG =
        '<ellipse cx="104" cy="96" rx="6.8" ry="8" fill="' + h.eyeColor + '"/>' +
        '<ellipse cx="136" cy="96" rx="6.8" ry="8" fill="' + h.eyeColor + '"/>' +
        '<circle cx="101.5" cy="92.5" r="3" fill="#FFFFFF"/>' +
        '<circle cx="133.5" cy="92.5" r="3" fill="#FFFFFF"/>';
      mouthSVG = '<path d="M112 112 Q120 117 128 112" fill="none" stroke="' + INK + '" stroke-width="2.8" stroke-linecap="round"/>';
    } else {
      eyesSVG =
        '<ellipse cx="104" cy="96" rx="7" ry="8.4" fill="' + h.eyeColor + '"/>' +
        '<ellipse cx="136" cy="96" rx="7" ry="8.4" fill="' + h.eyeColor + '"/>' +
        '<ellipse cx="104" cy="99.5" rx="4.5" ry="3.4" fill="' + h.accent + '" opacity="0.55"/>' +
        '<ellipse cx="136" cy="99.5" rx="4.5" ry="3.4" fill="' + h.accent + '" opacity="0.55"/>' +
        '<circle cx="101.5" cy="92.5" r="3.1" fill="#FFFFFF"/>' +
        '<circle cx="133.5" cy="92.5" r="3.1" fill="#FFFFFF"/>' +
        '<circle cx="106.5" cy="100" r="1.5" fill="#FFFFFF"/>' +
        '<circle cx="138.5" cy="100" r="1.5" fill="#FFFFFF"/>';
      mouthSVG = '<path d="M112 110 Q120 119 128 110" fill="none" stroke="' + INK + '" stroke-width="2.8" stroke-linecap="round"/>';
    }

    const specialFoot = h.id === 'hermes'
      ? '<path d="M84 208 Q74 202 80 196 Q86 200 90 206 Z" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2"/>' +
        '<path d="M156 208 Q166 202 160 196 Q154 200 150 206 Z" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2"/>'
      : '';

    return (
      '<svg class="pd-svg pd-l1" viewBox="0 0 240 240" aria-hidden="true">' +
        '<defs>' +
          '<radialGradient id="' + uid + '_face" cx="38%" cy="32%" r="68%">' +
            '<stop offset="0%" stop-color="#FFF7ED"/>' +
            '<stop offset="52%" stop-color="' + h.skin + '"/>' +
            '<stop offset="100%" stop-color="#E5A97C"/>' +
          '</radialGradient>' +
          '<linearGradient id="' + uid + '_shoe" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#D97706"/>' +
            '<stop offset="100%" stop-color="#78350F"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<ellipse cx="120" cy="221" rx="46" ry="10" fill="rgba(15,23,42,0.22)"/>' +
        '<circle cx="120" cy="118" r="78" fill="' + h.aura + '" opacity="0.34"/>' +
        heroBackHair(h) +
        '<rect x="95" y="186" width="14" height="24" rx="6" fill="url(#' + uid + '_face)" stroke="' + INK + '" stroke-width="2.8"/>' +
        '<rect x="131" y="186" width="14" height="24" rx="6" fill="url(#' + uid + '_face)" stroke="' + INK + '" stroke-width="2.8"/>' +
        '<ellipse cx="101" cy="212" rx="14.5" ry="9" fill="url(#' + uid + '_shoe)" stroke="' + INK + '" stroke-width="2.8"/>' +
        '<ellipse cx="98" cy="209" rx="6" ry="2.5" fill="#FEF3C7" opacity="0.48"/>' +
        '<ellipse cx="139" cy="212" rx="14.5" ry="9" fill="url(#' + uid + '_shoe)" stroke="' + INK + '" stroke-width="2.8"/>' +
        '<ellipse cx="136" cy="209" rx="6" ry="2.5" fill="#FEF3C7" opacity="0.48"/>' +
        specialFoot +
        '<rect x="92" y="132" width="56" height="58" rx="22" fill="#FEF3C7" stroke="' + INK + '" stroke-width="2.8"/>' +
        '<circle cx="72" cy="158" r="11.2" fill="url(#' + uid + '_face)" stroke="' + INK + '" stroke-width="2.8"/>' +
        '<circle cx="170" cy="156" r="11.2" fill="url(#' + uid + '_face)" stroke="' + INK + '" stroke-width="2.8"/>' +
        '<rect x="111" y="124" width="18" height="14" rx="6" fill="#E5A97C" stroke="' + INK + '" stroke-width="2.5"/>' +
        '<circle cx="78" cy="95" r="7.5" fill="url(#' + uid + '_face)" stroke="' + INK + '" stroke-width="2.8"/>' +
        '<circle cx="162" cy="95" r="7.5" fill="url(#' + uid + '_face)" stroke="' + INK + '" stroke-width="2.8"/>' +
        '<circle cx="120" cy="92" r="41.5" fill="url(#' + uid + '_face)" stroke="' + INK + '" stroke-width="3.2"/>' +
        '<ellipse cx="105" cy="74" rx="15" ry="7" transform="rotate(-14 105 74)" fill="#FFFFFF" opacity="0.34"/>' +
        '<ellipse cx="91" cy="107" rx="7.5" ry="4.4" fill="#FB7185" opacity="0.48"/>' +
        '<ellipse cx="149" cy="107" rx="7.5" ry="4.4" fill="#FB7185" opacity="0.48"/>' +
        eyesSVG +
        mouthSVG +
        heroFrontHair(h) +
        '<path d="M96 58 Q114 48 134 55" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity="0.45"/>' +
      '</svg>'
    );
  }

  MythRPG._artParts.heroes = {
    heroBackHair: heroBackHair,
    heroFrontHair: heroFrontHair,
    renderHeroLayer: renderHeroLayer
  };
})(window);
