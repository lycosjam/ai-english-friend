/* =========================================================
   js/myth-art.js · 표준 240x240 4층 Paper-Doll SVG 렌더러 (13영웅 + 36장비) + 12몬스터 + 상자 + 이펙트
   - 모든 영웅·투구·의상·무기가 동일한 240x240 좌표계를 공유하여 1px 오차 없이 겹침
   - 추후 PNG 에셋 교체 시 item.imgSrc / hero.imgSrc 지정만으로 즉시 교체 가능
   ========================================================= */
(function (global) {
  'use strict';
  const MythRPG = (global.MythRPG = global.MythRPG || {});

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

  let svgUid = 0;

  function renderHeroLayer(heroId, mood) {
    const h = MythRPG.data.getHero(heroId);
    const m = mood || 'idle';
    const uid = 'h3d_' + (++svgUid);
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

  /* --------------------- Layer 3: 투구 (15종) --------------------- */
  function helmetBodySVG(id) {
    const hood = (c, b) =>
      '<path d="M74 79 C72 42 94 34 120 34 C146 34 168 42 166 79 Q120 69 74 79 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
      (b ? '<path d="M75 74 Q120 65 165 74" fill="none" stroke="' + b + '" stroke-width="4.5"/>' : '');
    switch (id) {
      case 'helm_trainee':
        return (
          '<path d="M77 77 C77 45 97 38 120 38 C143 38 163 45 163 77 Q120 69 77 77 Z" fill="#B45309" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
          '<path d="M76 74 Q120 65 164 74 L162 81 Q120 73 78 81 Z" fill="#F59E0B" stroke="' + INK + '" stroke-width="2.6"/>' +
          '<path d="M120 39 L120 70" stroke="#78350F" stroke-width="2.6" stroke-dasharray="4 4"/>'
        );
      case 'helm_youth_soccer':
        return (
          '<path d="M76 76 Q120 64 164 76 L163 86 Q120 74 77 86 Z" fill="#FFFFFF" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
          '<path d="M84 77 Q120 68 156 77" fill="none" stroke="#0EA5E9" stroke-width="3.5" stroke-linecap="round"/>' +
          '<circle cx="120" cy="74" r="5" fill="#FACC15" stroke="' + INK + '" stroke-width="2"/>'
        );
      case 'helm_bronze':
        return (
          '<path d="M104 42 C98 16 146 14 148 44 C138 36 120 35 104 42 Z" fill="#EF4444" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
          '<path d="M76 79 C76 44 96 36 120 36 C144 36 164 44 164 79 L154 83 L148 72 Q120 67 92 72 L86 83 Z" fill="#D97706" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
          '<path d="M115 71 L125 71 L120 85 Z" fill="#B45309" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/>'
        );
      case 'helm_hermes':
        return (
          '<path d="M62 72 Q120 56 178 72 Q120 82 62 72 Z" fill="#F59E0B" stroke="' + INK + '" stroke-width="3"/>' +
          '<path d="M82 69 C84 42 102 36 120 36 C138 36 156 42 158 69 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M82 58 C62 46 54 32 68 28 C76 34 80 42 86 48 Z" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"/>' +
          '<path d="M158 58 C178 46 186 32 172 28 C164 34 160 42 154 48 Z" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"/>'
        );
      case 'helm_fire_soccer':
        return (
          '<path d="M76 76 Q120 63 164 76 L163 86 Q120 74 77 86 Z" fill="#DC2626" stroke="' + INK + '" stroke-width="3"/>' +
          '<path d="M88 70 L96 48 L108 64 L120 36 L132 64 L144 48 L152 70 Z" fill="#F97316" stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"/>' +
          '<path d="M108 67 L120 48 L132 67 Z" fill="#FEF08A"/>'
        );
      case 'helm_artemis':
        return (
          '<path d="M78 74 Q120 56 162 74" fill="none" stroke="#CBD5E1" stroke-width="8" stroke-linecap="round"/>' +
          '<path d="M78 74 Q120 56 162 74" fill="none" stroke="' + INK + '" stroke-width="2.6" stroke-linecap="round"/>' +
          '<path d="M126 30 A16 16 0 1 0 126 62 A12 12 0 1 1 126 30 Z" fill="#FEF08A" stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"/>' +
          '<circle cx="130" cy="46" r="3.5" fill="#93C5FD"/>'
        );
      case 'helm_hephaestus':
        return (
          '<path d="M76 76 C76 44 96 36 120 36 C144 36 164 44 164 76 Z" fill="#475569" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<rect x="75" y="61" width="90" height="12" rx="4" fill="#92400E" stroke="' + INK + '" stroke-width="2.6"/>' +
          '<circle cx="101" cy="66" r="12" fill="#F59E0B" stroke="' + INK + '" stroke-width="3"/>' +
          '<circle cx="101" cy="66" r="7" fill="#FEF08A"/>' +
          '<circle cx="139" cy="66" r="12" fill="#F59E0B" stroke="' + INK + '" stroke-width="3"/>' +
          '<circle cx="139" cy="66" r="7" fill="#FEF08A"/>'
        );
      case 'helm_eros': // 황금 하트 월계관
        return (
          '<path d="M78 72 Q120 58 162 72" fill="none" stroke="#FACC15" stroke-width="8" stroke-linecap="round"/>' +
          '<ellipse cx="82" cy="60" rx="9" ry="5" transform="rotate(-38 82 60)" fill="#FDE047" stroke="' + INK + '" stroke-width="2.2"/>' +
          '<ellipse cx="158" cy="60" rx="9" ry="5" transform="rotate(38 158 60)" fill="#FDE047" stroke="' + INK + '" stroke-width="2.2"/>' +
          '<path d="M106 46 C106 34 120 34 120 46 C120 34 134 34 134 46 C134 58 120 68 120 68 C120 68 106 58 106 46 Z" fill="#FB7185" stroke="' + INK + '" stroke-width="2.8"/>'
        );
      case 'helm_poseidon':
        return (
          '<path d="M78 71 L86 42 L104 58 L120 32 L136 58 L154 42 L162 71 Q120 64 78 71 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
          '<path d="M78 60 C68 48 64 38 72 34 M162 60 C172 48 176 38 168 34" fill="none" stroke="#FB7185" stroke-width="5" stroke-linecap="round"/>' +
          '<circle cx="120" cy="56" r="6.5" fill="#22D3EE" stroke="' + INK + '" stroke-width="2.4"/>'
        );
      case 'helm_athena':
        return (
          '<path d="M76 77 C76 42 96 34 120 34 C144 34 164 42 164 77 Q120 67 76 77 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M100 38 L108 18 L120 32 L132 18 L140 38 Z" fill="#FEF08A" stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"/>' +
          '<circle cx="110" cy="55" r="7" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2.4"/><circle cx="110" cy="55" r="3" fill="#2563EB"/>' +
          '<circle cx="130" cy="55" r="7" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2.4"/><circle cx="130" cy="55" r="3" fill="#2563EB"/>' +
          '<path d="M117 61 L120 67 L123 61 Z" fill="#F97316" stroke="' + INK + '" stroke-width="1.8"/>'
        );
      case 'helm_heracles':
        return (
          '<path d="M68 80 C62 46 84 26 120 26 C156 26 178 46 172 80 C158 68 140 66 120 68 C100 66 82 68 68 80 Z" fill="#D97706" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
          '<circle cx="84" cy="40" r="10" fill="#F59E0B" stroke="' + INK + '" stroke-width="3"/>' +
          '<circle cx="156" cy="40" r="10" fill="#F59E0B" stroke="' + INK + '" stroke-width="3"/>' +
          '<ellipse cx="120" cy="52" rx="22" ry="15" fill="#FACC15" stroke="' + INK + '" stroke-width="2.8"/>' +
          '<circle cx="112" cy="49" r="2.6" fill="' + INK + '"/><circle cx="128" cy="49" r="2.6" fill="' + INK + '"/>' +
          '<path d="M116 55 L124 55 L120 60 Z" fill="#92400E"/>'
        );
      case 'helm_ares': // 붉은 뿔 전쟁 투구
        return (
          '<path d="M104 42 C98 14 146 14 148 44 C138 36 120 35 104 42 Z" fill="#DC2626" stroke="' + INK + '" stroke-width="3"/>' +
          '<path d="M76 78 C76 44 96 36 120 36 C144 36 164 44 164 78 Q120 68 76 78 Z" fill="#1E293B" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M82 54 L60 28 L88 44 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round"/>' +
          '<path d="M158 54 L180 28 L152 44 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round"/>' +
          '<path d="M78 72 Q120 64 162 72" fill="none" stroke="#F59E0B" stroke-width="4"/>'
        );
      case 'helm_champ_soccer':
        return (
          '<path d="M84 72 L92 44 L108 58 L120 34 L132 58 L148 44 L156 72 Q120 65 84 72 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
          '<ellipse cx="78" cy="64" rx="9" ry="5" transform="rotate(-30 78 64)" fill="#FDE047" stroke="' + INK + '" stroke-width="2.2"/>' +
          '<ellipse cx="82" cy="52" rx="9" ry="5" transform="rotate(-48 82 52)" fill="#FDE047" stroke="' + INK + '" stroke-width="2.2"/>' +
          '<ellipse cx="162" cy="64" rx="9" ry="5" transform="rotate(30 162 64)" fill="#FDE047" stroke="' + INK + '" stroke-width="2.2"/>' +
          '<ellipse cx="158" cy="52" rx="9" ry="5" transform="rotate(48 158 52)" fill="#FDE047" stroke="' + INK + '" stroke-width="2.2"/>' +
          '<polygon points="120,44 123,51 130,51 124,55 126,62 120,58 114,62 116,55 110,51 117,51" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2"/>'
        );
      case 'helm_zeus':
        return (
          '<path d="M78 72 L84 44 L102 58 L120 30 L138 58 L156 44 L162 72 Q120 65 78 72 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
          '<path d="M123 18 L113 40 L122 40 L117 58 L131 35 L122 35 Z" fill="#38BDF8" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/>' +
          '<path d="M70 46 L78 40 L73 54" fill="none" stroke="#38BDF8" stroke-width="3" stroke-linecap="round"/>' +
          '<path d="M170 46 L162 40 L167 54" fill="none" stroke="#38BDF8" stroke-width="3" stroke-linecap="round"/>'
        );
      case 'helm_hades': // 명계의 어둠 왕관
        return (
          '<path d="M78 73 L84 40 L102 56 L120 26 L138 56 L156 40 L162 73 Q120 65 78 73 Z" fill="#312E81" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
          '<path d="M78 70 Q120 62 162 70" fill="none" stroke="#A855F7" stroke-width="4.5"/>' +
          '<polygon points="120,40 128,54 120,66 112,54" fill="#38BDF8" stroke="' + INK + '" stroke-width="2.4"/>'
        );
      case 'helm_lubu':
        return '<path d="M98 46 C86 24 68 18 58 26 C72 28 84 36 92 50 Z" fill="#EF4444" stroke="' + INK + '" stroke-width="2.8"/><path d="M142 46 C154 24 172 18 182 26 C168 28 156 36 148 50 Z" fill="#EF4444" stroke="' + INK + '" stroke-width="2.8"/><path d="M80 73 L86 44 L104 56 L120 34 L136 56 L154 44 L160 73 Q120 65 80 73 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="3.2"/>';
      case 'helm_guanyu':
        return '<path d="M76 77 C76 44 96 36 120 36 C144 36 164 44 164 77 Q120 67 76 77 Z" fill="#047857" stroke="' + INK + '" stroke-width="3.2"/><path d="M76 72 Q120 63 164 72" fill="none" stroke="#FACC15" stroke-width="4.5"/><circle cx="120" cy="54" r="6.5" fill="#FACC15" stroke="' + INK + '" stroke-width="2.2"/>';
      case 'helm_liubei':
        return '<rect x="74" y="42" width="92" height="10" rx="3" fill="#991B1B" stroke="' + INK + '" stroke-width="2.8"/><path d="M84 72 L88 52 L152 52 L156 72 Q120 65 84 72 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="3"/>';
      case 'helm_zhangfei':
        return '<path d="M76 78 C76 44 96 36 120 36 C144 36 164 44 164 78 Q120 68 76 78 Z" fill="#1E293B" stroke="' + INK + '" stroke-width="3.2"/><path d="M82 54 L60 28 L88 44 Z M158 54 L180 28 L152 44 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="2.6"/>';
      case 'helm_zhaoyun':
        return '<path d="M76 77 C76 44 96 36 120 36 C144 36 164 44 164 77 Q120 67 76 77 Z" fill="#E2E8F0" stroke="' + INK + '" stroke-width="3.2"/><path d="M112 38 L120 16 L128 38 Z" fill="#38BDF8" stroke="' + INK + '" stroke-width="2.4"/>';
      case 'helm_huangzhong':
        return '<path d="M76 75 Q120 63 164 75 L163 85 Q120 73 77 85 Z" fill="#DC2626" stroke="' + INK + '" stroke-width="3"/><rect x="108" y="64" width="24" height="14" rx="3" fill="#FACC15" stroke="' + INK + '" stroke-width="2.4"/>';
      case 'helm_zhugeliang':
        return '<path d="M80 74 L86 42 L154 42 L160 74 Q120 66 80 74 Z" fill="#1E293B" stroke="' + INK + '" stroke-width="3.2"/><path d="M80 70 Q120 62 160 70" fill="none" stroke="#FACC15" stroke-width="4"/><polygon points="120,48 126,56 120,64 114,56" fill="#38BDF8" stroke="' + INK + '" stroke-width="2"/>';
      case 'helm_caocao':
        return '<path d="M78 73 L84 40 L102 56 L120 28 L138 56 L156 40 L162 73 Q120 65 78 73 Z" fill="#1E1B4B" stroke="' + INK + '" stroke-width="3.2"/><path d="M78 70 Q120 62 162 70" fill="none" stroke="#FACC15" stroke-width="4.5"/>';
      case 'helm_xiahoudun':
        return '<path d="M76 77 C76 44 96 36 120 36 C144 36 164 44 164 77 Q120 67 76 77 Z" fill="#334155" stroke="' + INK + '" stroke-width="3.2"/><path d="M112 40 L120 18 L128 40 Z" fill="#EF4444" stroke="' + INK + '" stroke-width="2.4"/>';
      case 'helm_machao':
        return '<path d="M76 77 C76 44 96 36 120 36 C144 36 164 44 164 77 Q120 67 76 77 Z" fill="#E2E8F0" stroke="' + INK + '" stroke-width="3.2"/><circle cx="86" cy="42" r="9" fill="#FACC15" stroke="' + INK + '" stroke-width="2.6"/><circle cx="154" cy="42" r="9" fill="#FACC15" stroke="' + INK + '" stroke-width="2.6"/>';
      case 'helm_xuzhu':
        return '<path d="M76 75 Q120 63 164 75 L163 85 Q120 73 77 85 Z" fill="#451A03" stroke="' + INK + '" stroke-width="3"/><circle cx="102" cy="72" r="4.5" fill="#E2E8F0"/><circle cx="120" cy="70" r="4.5" fill="#E2E8F0"/><circle cx="138" cy="72" r="4.5" fill="#E2E8F0"/>';
      case 'helm_zhouyu':
        return '<path d="M82 73 L88 46 L104 56 L120 38 L136 56 L152 46 L158 73 Q120 65 82 73 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="3"/><circle cx="120" cy="56" r="6" fill="#F97316" stroke="' + INK + '" stroke-width="2.2"/>';
      case 'helm_dino_tyranno':
        return hood('#16A34A', '#86EFAC') + '<polygon points="94,74 100,84 106,73 113,85 120,72 127,85 134,73 140,84 146,74" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2"/>';
      case 'helm_dino_spino':
        return '<path d="M88 46 C94 14 146 14 152 46 Z" fill="#F97316" stroke="' + INK + '" stroke-width="3"/>' + hood('#B91C1C', '#1E293B');
      case 'helm_dino_triceratops':
        return '<ellipse cx="120" cy="46" rx="46" ry="24" fill="#92400E" stroke="' + INK + '" stroke-width="3"/>' + hood('#B45309', '#FDE68A') + '<path d="M92 54 L76 26 L102 48 Z M148 54 L164 26 L138 48 Z" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2.6"/>';
      case 'helm_dino_stegosaurus':
        return '<polygon points="92,42 98,24 106,40 120,20 134,40 142,24 148,42" fill="#F97316" stroke="' + INK + '" stroke-width="2.6"/>' + hood('#0D9488', '#99F6E4');
      case 'helm_dino_pteranodon':
        return '<polygon points="114,38 120,14 126,38" fill="#0369A1" stroke="' + INK + '" stroke-width="2.6"/>' + hood('#0284C7', '#BAE6FD') + '<polygon points="112,62 128,62 120,82" fill="#F97316" stroke="' + INK + '" stroke-width="2.4"/>';
      case 'helm_dino_ankylosaurus':
        return hood('#4D7C0F', '#D9F99D') + '<polygon points="74,56 58,48 76,66 M166,56 182,48 164,66" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2.6"/>';
      case 'helm_dino_parasauro':
        return '<path d="M114 38 C120 14 148 14 156 26 C144 28 132 32 126 40 Z" fill="#EF4444" stroke="' + INK + '" stroke-width="2.6"/>' + hood('#7E22CE', '#E9D5FF');
      case 'helm_dino_brachio':
        return '<rect x="114" y="18" width="12" height="22" rx="5" fill="#10B981" stroke="' + INK + '" stroke-width="2.6"/><ellipse cx="124" cy="19" rx="11" ry="7" fill="#34D399" stroke="' + INK + '" stroke-width="2.4"/>' + hood('#10B981', '#A7F3D0');
      case 'helm_animal_whitetiger':
        return '<circle cx="84" cy="40" r="10" fill="#F8FAFC" stroke="' + INK + '" stroke-width="3"/><circle cx="156" cy="40" r="10" fill="#F8FAFC" stroke="' + INK + '" stroke-width="3"/>' + hood('#F8FAFC', '#1E293B') + '<path d="M112 48 H128 M114 55 H126 M112 62 H128 M120 48 V62" stroke="#DC2626" stroke-width="2.6"/>';
      case 'helm_animal_stag':
        return '<path d="M96 42 L80 16 M86 28 L74 26 M144 42 L160 16 M154 28 L166 26" stroke="#FACC15" stroke-width="4.5" stroke-linecap="round"/>' + hood('#92400E', '#FDE68A');
      case 'helm_animal_shark':
        return '<path d="M112 38 L120 14 L130 38 Z" fill="#0369A1" stroke="' + INK + '" stroke-width="2.8"/>' + hood('#0284C7', '#E0F2FE') + '<polygon points="96,74 102,83 108,73 114,84 120,72 126,84 132,73 138,83 144,74" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2"/>';
      case 'helm_animal_octopus':
        return hood('#EA580C', '#FDBA74') + '<path d="M74 72 Q62 84 68 90 M86 74 Q80 86 86 90 M154 74 Q160 86 154 90 M166 72 Q178 84 172 90" fill="none" stroke="#F97316" stroke-width="6" stroke-linecap="round"/>';
      case 'helm_animal_fox':
        return '<polygon points="78,52 72,20 102,42" fill="#EA580C" stroke="' + INK + '" stroke-width="2.8"/><polygon points="162,52 168,20 138,42" fill="#EA580C" stroke="' + INK + '" stroke-width="2.8"/>' + hood('#EA580C', '#FFF7ED') + '<circle cx="120" cy="54" r="6" fill="#EF4444" stroke="' + INK + '" stroke-width="2"/>';
      case 'helm_animal_panda':
        return '<circle cx="82" cy="38" r="11" fill="#1E293B" stroke="' + INK + '" stroke-width="3"/><circle cx="158" cy="38" r="11" fill="#1E293B" stroke="' + INK + '" stroke-width="3"/>' + hood('#FFFFFF', '#1E293B') + '<ellipse cx="164" cy="54" rx="8" ry="4" transform="rotate(-30 164 54)" fill="#22C55E" stroke="' + INK + '" stroke-width="2"/>';
      case 'helm_animal_elephant':
        return '<ellipse cx="68" cy="60" rx="14" ry="20" fill="#94A3B8" stroke="' + INK + '" stroke-width="2.8"/><ellipse cx="172" cy="60" rx="14" ry="20" fill="#94A3B8" stroke="' + INK + '" stroke-width="2.8"/>' + hood('#94A3B8', '#E2E8F0') + '<path d="M120 62 Q120 44 134 46" fill="none" stroke="#64748B" stroke-width="7" stroke-linecap="round"/>';
      case 'helm_animal_parrot':
        return '<path d="M108 38 L112 16 L120 34 L128 16 L132 38 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="2.4"/>' + hood('#DC2626', '#FACC15') + '<path d="M112 60 Q120 78 128 60 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="2.4"/>';
      case 'helm_animal_frog':
        return '<circle cx="94" cy="34" r="12" fill="#4ADE80" stroke="' + INK + '" stroke-width="2.8"/><circle cx="94" cy="34" r="5" fill="#1E293B"/><circle cx="146" cy="34" r="12" fill="#4ADE80" stroke="' + INK + '" stroke-width="2.8"/><circle cx="146" cy="34" r="5" fill="#1E293B"/>' + hood('#4ADE80', '#BBF7D0');
      case 'helm_animal_rabbit':
        return '<rect x="92" y="14" width="12" height="28" rx="6" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2.6"/><path d="M136 40 L144 18 L156 30" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round"/>' + hood('#FFFFFF', '#FBCFE8');
      case 'helm_animal_bee':
        return '<path d="M104 38 L96 20 M136 38 L144 20" stroke="#1E293B" stroke-width="3"/><circle cx="96" cy="19" r="5" fill="#FACC15" stroke="' + INK + '" stroke-width="2"/><circle cx="144" cy="19" r="5" fill="#FACC15" stroke="' + INK + '" stroke-width="2"/>' + hood('#FACC15', '#1E293B');
      case 'helm_animal_penguin':
        return hood('#1E293B', '#FFFFFF') + '<polygon points="113,60 127,60 120,72" fill="#F97316" stroke="' + INK + '" stroke-width="2.2"/>';
      default:
        return '';
    }
  }

  function renderHelmetLayer(helmetId) {
    if (!helmetId) return '';
    return '<svg class="pd-svg pd-l3" viewBox="0 0 240 240" aria-hidden="true">' + helmetBodySVG(helmetId) + '</svg>';
  }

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

    const uid = 'm3d_' + (++svgUid);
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

  MythRPG.art = {
    renderPaperDoll: renderPaperDoll,
    renderItemThumb: renderItemThumb,
    renderHeroPortrait: renderHeroPortrait,
    renderMonsterSVG: renderMonsterSVG,
    renderBoxSVG: renderBoxSVG,
    renderAttackFX: renderAttackFX
  };
})(window);
