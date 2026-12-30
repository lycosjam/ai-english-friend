/* =========================================================
   js/myth/art-helmets.js · Layer 3: 투구 SVG 렌더러
   ========================================================= */
(function (global) {
  'use strict';
  const MythRPG = (global.MythRPG = global.MythRPG || {});
  MythRPG._artParts = MythRPG._artParts || {};
  const INK = '#1E293B';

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


  MythRPG._artParts.helmets = {
    helmetBodySVG: helmetBodySVG,
    renderHelmetLayer: renderHelmetLayer
  };
})(window);
