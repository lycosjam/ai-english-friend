/* =========================================================
   js/myth-art.js · 표준 240x240 4층 Paper-Doll SVG 렌더러 (13영웅 + 36장비) + 12몬스터 + 상자 + 이펙트
   - 모든 영웅·투구·의상·무기가 동일한 240x240 좌표계를 공유하여 1px 오차 없이 겹침
   - 추후 PNG 에셋 교체 시 item.imgSrc / hero.imgSrc 지정만으로 즉시 교체 가능
   ========================================================= */
(function (global) {
  'use strict';
  const MythRPG = (global.MythRPG = global.MythRPG || {});

  const INK = '#1E293B';

  /* --------------------- Layer 1: 영웅 기본 몸체 (13종) --------------------- */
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
      default:
        return '';
    }
  }

  function renderHeroLayer(heroId, mood) {
    const h = MythRPG.data.getHero(heroId);
    const m = mood || 'idle';
    let eyesSVG = '';
    let mouthSVG = '';

    if (m === 'happy') {
      eyesSVG =
        '<path d="M97 97 Q104 89 111 97" fill="none" stroke="' + INK + '" stroke-width="3.4" stroke-linecap="round"/>' +
        '<path d="M129 97 Q136 89 143 97" fill="none" stroke="' + INK + '" stroke-width="3.4" stroke-linecap="round"/>';
      mouthSVG = '<path d="M109 109 Q120 123 131 109 Z" fill="#FB7185" stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round"/>';
    } else if (m === 'attack') {
      eyesSVG =
        '<ellipse cx="104" cy="96" rx="6.2" ry="7.2" fill="' + h.eyeColor + '"/>' +
        '<ellipse cx="136" cy="96" rx="6.2" ry="7.2" fill="' + h.eyeColor + '"/>' +
        '<circle cx="102" cy="93" r="2.4" fill="#FFFFFF"/>' +
        '<circle cx="134" cy="93" r="2.4" fill="#FFFFFF"/>' +
        '<path d="M96 86 L112 89 M144 86 L128 89" stroke="' + INK + '" stroke-width="2.8" stroke-linecap="round"/>';
      mouthSVG = '<path d="M111 110 Q120 119 129 110" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>';
    } else if (m === 'encourage') {
      eyesSVG =
        '<ellipse cx="104" cy="96" rx="6" ry="7" fill="' + h.eyeColor + '"/>' +
        '<ellipse cx="136" cy="96" rx="6" ry="7" fill="' + h.eyeColor + '"/>' +
        '<circle cx="102" cy="93" r="2.5" fill="#FFFFFF"/>' +
        '<circle cx="134" cy="93" r="2.5" fill="#FFFFFF"/>';
      mouthSVG = '<path d="M112 112 Q120 117 128 112" fill="none" stroke="' + INK + '" stroke-width="2.8" stroke-linecap="round"/>';
    } else {
      eyesSVG =
        '<ellipse cx="104" cy="96" rx="6.2" ry="7.4" fill="' + h.eyeColor + '"/>' +
        '<ellipse cx="136" cy="96" rx="6.2" ry="7.4" fill="' + h.eyeColor + '"/>' +
        '<circle cx="102" cy="93" r="2.5" fill="#FFFFFF"/>' +
        '<circle cx="134" cy="93" r="2.5" fill="#FFFFFF"/>' +
        '<circle cx="106" cy="99" r="1.3" fill="#FFFFFF"/>' +
        '<circle cx="138" cy="99" r="1.3" fill="#FFFFFF"/>';
      mouthSVG = '<path d="M112 110 Q120 118 128 110" fill="none" stroke="' + INK + '" stroke-width="2.8" stroke-linecap="round"/>';
    }

    // 헤르메스 등 영웅 고유 발목 날개/오라
    const specialFoot = h.id === 'hermes'
      ? '<path d="M84 208 Q74 202 80 196 Q86 200 90 206 Z" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2"/>' +
        '<path d="M156 208 Q166 202 160 196 Q154 200 150 206 Z" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2"/>'
      : '';

    return (
      '<svg class="pd-svg pd-l1" viewBox="0 0 240 240" aria-hidden="true">' +
        '<ellipse cx="120" cy="221" rx="44" ry="9.5" fill="rgba(15,23,42,0.14)"/>' +
        '<circle cx="120" cy="118" r="76" fill="' + h.aura + '" opacity="0.48"/>' +
        heroBackHair(h) +
        // 다리 & 신발
        '<rect x="95" y="186" width="14" height="24" rx="6" fill="' + h.skin + '" stroke="' + INK + '" stroke-width="3"/>' +
        '<rect x="131" y="186" width="14" height="24" rx="6" fill="' + h.skin + '" stroke="' + INK + '" stroke-width="3"/>' +
        '<ellipse cx="101" cy="212" rx="14" ry="8.5" fill="#92400E" stroke="' + INK + '" stroke-width="3"/>' +
        '<ellipse cx="139" cy="212" rx="14" ry="8.5" fill="#92400E" stroke="' + INK + '" stroke-width="3"/>' +
        specialFoot +
        // 기본 몸통 (의상 아래 레이어)
        '<rect x="92" y="132" width="56" height="58" rx="22" fill="#FEF3C7" stroke="' + INK + '" stroke-width="3"/>' +
        // 양손
        '<circle cx="72" cy="158" r="11" fill="' + h.skin + '" stroke="' + INK + '" stroke-width="3"/>' +
        '<circle cx="170" cy="156" r="11" fill="' + h.skin + '" stroke="' + INK + '" stroke-width="3"/>' +
        // 목
        '<rect x="111" y="124" width="18" height="14" rx="6" fill="' + h.skin + '" stroke="' + INK + '" stroke-width="2.6"/>' +
        // 귀 & 얼굴
        '<circle cx="78" cy="95" r="7.5" fill="' + h.skin + '" stroke="' + INK + '" stroke-width="3"/>' +
        '<circle cx="162" cy="95" r="7.5" fill="' + h.skin + '" stroke="' + INK + '" stroke-width="3"/>' +
        '<circle cx="120" cy="92" r="41" fill="' + h.skin + '" stroke="' + INK + '" stroke-width="3.4"/>' +
        // 볼터치 · 눈 · 입
        '<ellipse cx="92" cy="106" rx="6.5" ry="3.8" fill="#FB7185" opacity="0.5"/>' +
        '<ellipse cx="148" cy="106" rx="6.5" ry="3.8" fill="#FB7185" opacity="0.5"/>' +
        eyesSVG +
        mouthSVG +
        heroFrontHair(h) +
      '</svg>'
    );
  }

  /* --------------------- Layer 2: 의상 (12종) --------------------- */
  function outfitBodySVG(id) {
    switch (id) {
      case 'armor_trainee': // 베이지 튜닉 복장
        return (
          '<path d="M84 134 Q120 144 156 134 L164 190 Q120 198 76 190 Z" fill="#FDE68A" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
          '<path d="M74 138 L88 134 L86 160 L72 156 Z" fill="#FCD34D" stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"/>' +
          '<path d="M166 138 L152 134 L154 160 L168 156 Z" fill="#FCD34D" stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"/>' +
          '<rect x="81" y="164" width="78" height="11" rx="4" fill="#92400E" stroke="' + INK + '" stroke-width="2.6"/>' +
          '<rect x="113" y="162" width="14" height="15" rx="3" fill="#FACC15" stroke="' + INK + '" stroke-width="2.4"/>' +
          '<path d="M92 136 L142 164" stroke="#B45309" stroke-width="4" stroke-linecap="round"/>'
        );
      case 'armor_youth_soccer': // 하늘색 신전 축구 유니폼
        return (
          '<path d="M85 133 Q120 143 155 133 L158 175 L82 175 Z" fill="#38BDF8" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
          '<path d="M98 136 L98 174 M120 139 L120 174 M142 136 L142 174" stroke="#E0F2FE" stroke-width="5" opacity="0.8"/>' +
          '<path d="M72 140 L87 134 L86 157 L71 154 Z" fill="#0EA5E9" stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"/>' +
          '<path d="M168 140 L153 134 L154 157 L169 154 Z" fill="#0EA5E9" stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"/>' +
          '<path d="M84 174 L156 174 L158 195 L124 195 L120 185 L116 195 L82 195 Z" fill="#FFFFFF" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
          '<text x="120" y="163" text-anchor="middle" font-family="Jua, sans-serif" font-size="18" font-weight="900" fill="#1E293B" stroke="#FFFFFF" stroke-width="3" paint-order="stroke">10</text>'
        );
      case 'armor_bronze': // 청동 가슴갑옷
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
      case 'armor_hermes': // 바람의 망토 복장
        return (
          '<path d="M72 138 C52 158 56 188 76 196 L164 196 C184 188 188 158 168 138 Z" fill="#38BDF8" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
          '<path d="M85 134 Q120 143 155 134 L160 190 Q120 197 80 190 Z" fill="#F0FDFA" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M82 134 Q120 152 158 134 L152 148 Q120 162 88 148 Z" fill="#14B8A6" stroke="' + INK + '" stroke-width="2.6"/>' +
          '<path d="M108 164 L120 156 L132 164 L120 172 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="2.2"/>' +
          '<path d="M94 176 Q120 183 146 176" fill="none" stroke="#0EA5E9" stroke-width="3.2" stroke-linecap="round"/>'
        );
      case 'armor_fire_soccer': // 붉은 에이스 축구 유니폼
        return (
          '<path d="M85 133 Q120 143 155 133 L158 175 L82 175 Z" fill="#EF4444" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
          '<path d="M85 174 L95 158 L104 168 L120 150 L136 168 L145 158 L155 174 Z" fill="#F97316"/>' +
          '<path d="M72 140 L87 134 L86 157 L71 154 Z" fill="#B91C1C" stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"/>' +
          '<path d="M168 140 L153 134 L154 157 L169 154 Z" fill="#B91C1C" stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"/>' +
          '<path d="M84 174 L156 174 L158 195 L124 195 L120 185 L116 195 L82 195 Z" fill="#1E293B" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
          '<text x="120" y="162" text-anchor="middle" font-family="Jua, sans-serif" font-size="18" font-weight="900" fill="#FEF08A" stroke="#7F1D1D" stroke-width="3" paint-order="stroke">7</text>'
        );
      case 'armor_artemis': // 숲의 사냥꾼 망토
        return (
          '<path d="M70 138 C56 162 60 192 80 198 L160 198 C180 192 184 162 170 138 Z" fill="#0F766E" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
          '<path d="M85 134 Q120 143 155 134 L158 190 Q120 196 82 190 Z" fill="#14B8A6" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M88 134 L120 162 L152 134" fill="#E0E7FF" stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round"/>' +
          '<path d="M117 150 A6 6 0 1 0 124 157 A4.5 4.5 0 1 1 117 150 Z" fill="#FDE047" stroke="' + INK + '" stroke-width="1.8"/>' +
          '<rect x="83" y="169" width="74" height="9" rx="4" fill="#312E81" stroke="' + INK + '" stroke-width="2.4"/>'
        );
      case 'armor_hephaestus': // 강철 앞치마 갑옷
        return (
          '<path d="M83 133 Q120 142 157 133 L161 192 Q120 198 79 192 Z" fill="#475569" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
          '<path d="M94 140 L146 140 L152 191 L88 191 Z" fill="#334155" stroke="' + INK + '" stroke-width="2.8"/>' +
          '<circle cx="80" cy="142" r="12" fill="#F97316" stroke="' + INK + '" stroke-width="3"/>' +
          '<circle cx="160" cy="142" r="12" fill="#F97316" stroke="' + INK + '" stroke-width="3"/>' +
          '<rect x="87" y="163" width="66" height="10" rx="3" fill="#B45309" stroke="' + INK + '" stroke-width="2.5"/>' +
          '<path d="M112 150 L128 150 L124 159 L116 159 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="2"/>'
        );
      case 'armor_poseidon': // 파도 비늘 갑옷
        return (
          '<path d="M70 138 C54 160 58 192 78 198 L162 198 C182 192 186 160 170 138 Z" fill="#0284C7" stroke="' + INK + '" stroke-width="3"/>' +
          '<path d="M84 133 Q120 143 156 133 L158 190 Q120 198 82 190 Z" fill="#06B6D4" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M92 154 Q102 162 112 154 Q122 162 132 154 Q142 162 150 154" fill="none" stroke="#E0F2FE" stroke-width="3" stroke-linecap="round"/>' +
          '<path d="M92 168 Q102 176 112 168 Q122 176 132 168 Q142 176 150 168" fill="none" stroke="#E0F2FE" stroke-width="3" stroke-linecap="round"/>' +
          '<path d="M70 142 Q82 126 94 142 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="2.6"/>' +
          '<path d="M170 142 Q158 126 146 142 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="2.6"/>' +
          '<circle cx="120" cy="146" r="6" fill="#FDE047" stroke="' + INK + '" stroke-width="2.2"/>'
        );
      case 'armor_athena': // 순백의 여신 전신갑옷
        return (
          '<path d="M72 138 C56 160 60 192 78 198 L162 198 C180 192 184 160 168 138 Z" fill="#2563EB" stroke="' + INK + '" stroke-width="3"/>' +
          '<path d="M84 133 Q120 143 156 133 L161 192 Q120 200 79 192 Z" fill="#FFFFFF" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M84 136 Q120 152 156 136" fill="none" stroke="#FACC15" stroke-width="5" stroke-linecap="round"/>' +
          '<circle cx="120" cy="156" r="11" fill="#FEF08A" stroke="' + INK + '" stroke-width="2.6"/>' +
          '<circle cx="116" cy="155" r="2.2" fill="' + INK + '"/><circle cx="124" cy="155" r="2.2" fill="' + INK + '"/>' +
          '<path d="M118 159 L120 162 L122 159 Z" fill="#F59E0B"/>' +
          '<rect x="83" y="173" width="74" height="9" rx="4" fill="#FACC15" stroke="' + INK + '" stroke-width="2.4"/>'
        );
      case 'armor_heracles': // 황금 근육 전사 갑옷
        return (
          '<path d="M68 138 C54 156 58 192 80 197 L160 197 C182 192 186 156 172 138 Z" fill="#D97706" stroke="' + INK + '" stroke-width="3"/>' +
          '<path d="M83 133 Q120 142 157 133 L156 189 Q120 197 84 189 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M74 134 C84 148 98 152 120 144 C142 152 156 148 166 134" fill="#F59E0B" stroke="' + INK + '" stroke-width="2.8"/>' +
          '<path d="M98 155 Q109 162 120 155 Q131 162 142 155" fill="none" stroke="#B45309" stroke-width="2.8" stroke-linecap="round"/>' +
          '<rect x="84" y="170" width="72" height="11" rx="4" fill="#92400E" stroke="' + INK + '" stroke-width="2.6"/>' +
          '<circle cx="120" cy="175" r="6" fill="#FEF08A" stroke="' + INK + '" stroke-width="2.2"/>'
        );
      case 'armor_champ_soccer': // 별빛 챔피언 축구 유니폼
        return (
          '<path d="M68 138 C52 162 56 196 76 202 L164 202 C184 196 188 162 172 138 Z" fill="#F59E0B" stroke="' + INK + '" stroke-width="3"/>' +
          '<path d="M84 133 Q120 143 156 133 L159 175 L81 175 Z" fill="#1E3A8A" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
          '<path d="M72 140 L87 134 L86 157 L71 154 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"/>' +
          '<path d="M168 140 L153 134 L154 157 L169 154 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"/>' +
          '<path d="M84 174 L156 174 L158 195 L124 195 L120 185 L116 195 L82 195 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
          '<text x="120" y="162" text-anchor="middle" font-family="Jua, sans-serif" font-size="19" font-weight="900" fill="#FEF08A" stroke="#1E293B" stroke-width="3" paint-order="stroke">★1</text>'
        );
      case 'armor_zeus': // 구름과 번개의 제왕 망토
        return (
          '<path d="M62 136 C46 164 52 198 76 204 L164 204 C188 198 194 164 178 136 Z" fill="#2563EB" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M66 194 Q80 184 94 196 Q108 184 120 196 Q132 184 146 196 Q160 184 174 194" fill="none" stroke="#E0F2FE" stroke-width="5" stroke-linecap="round"/>' +
          '<path d="M84 133 Q120 144 156 133 L160 191 Q120 199 80 191 Z" fill="#FFFBEB" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M84 135 L154 178 L146 188 L82 150 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="2.6"/>' +
          '<path d="M123 142 L111 160 L121 160 L116 177 L132 155 L121 155 Z" fill="#38BDF8" stroke="' + INK + '" stroke-width="2.2" stroke-linejoin="round"/>' +
          '<circle cx="78" cy="141" r="12" fill="#FACC15" stroke="' + INK + '" stroke-width="2.8"/>' +
          '<circle cx="162" cy="141" r="12" fill="#FACC15" stroke="' + INK + '" stroke-width="2.8"/>'
        );
      default:
        return '';
    }
  }

  function renderOutfitLayer(outfitId) {
    if (!outfitId) return '';
    return '<svg class="pd-svg pd-l2" viewBox="0 0 240 240" aria-hidden="true">' + outfitBodySVG(outfitId) + '</svg>';
  }

  /* --------------------- Layer 3: 투구 (12종) --------------------- */
  function helmetBodySVG(id) {
    switch (id) {
      case 'helm_trainee': // 가죽 훈련 투구
        return (
          '<path d="M77 77 C77 45 97 38 120 38 C143 38 163 45 163 77 Q120 69 77 77 Z" fill="#B45309" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
          '<path d="M76 74 Q120 65 164 74 L162 81 Q120 73 78 81 Z" fill="#F59E0B" stroke="' + INK + '" stroke-width="2.6"/>' +
          '<path d="M120 39 L120 70" stroke="#78350F" stroke-width="2.6" stroke-dasharray="4 4"/>'
        );
      case 'helm_youth_soccer': // 하얀 헤어밴드
        return (
          '<path d="M76 76 Q120 64 164 76 L163 86 Q120 74 77 86 Z" fill="#FFFFFF" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
          '<path d="M84 77 Q120 68 156 77" fill="none" stroke="#0EA5E9" stroke-width="3.5" stroke-linecap="round"/>' +
          '<circle cx="120" cy="74" r="5" fill="#FACC15" stroke="' + INK + '" stroke-width="2"/>'
        );
      case 'helm_bronze': // 붉은 깃털 청동 투구
        return (
          '<path d="M104 42 C98 16 146 14 148 44 C138 36 120 35 104 42 Z" fill="#EF4444" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
          '<path d="M76 79 C76 44 96 36 120 36 C144 36 164 44 164 79 L154 83 L148 72 Q120 67 92 72 L86 83 Z" fill="#D97706" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
          '<path d="M115 71 L125 71 L120 85 Z" fill="#B45309" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/>'
        );
      case 'helm_hermes': // 날개 달린 황금 모자
        return (
          '<path d="M62 72 Q120 56 178 72 Q120 82 62 72 Z" fill="#F59E0B" stroke="' + INK + '" stroke-width="3"/>' +
          '<path d="M82 69 C84 42 102 36 120 36 C138 36 156 42 158 69 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M82 58 C62 46 54 32 68 28 C76 34 80 42 86 48 Z" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"/>' +
          '<path d="M158 58 C178 46 186 32 172 28 C164 34 160 42 154 48 Z" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"/>'
        );
      case 'helm_fire_soccer': // 불꽃 무늬 헤드기어
        return (
          '<path d="M76 76 Q120 63 164 76 L163 86 Q120 74 77 86 Z" fill="#DC2626" stroke="' + INK + '" stroke-width="3"/>' +
          '<path d="M88 70 L96 48 L108 64 L120 36 L132 64 L144 48 L152 70 Z" fill="#F97316" stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"/>' +
          '<path d="M108 67 L120 48 L132 67 Z" fill="#FEF08A"/>'
        );
      case 'helm_artemis': // 은빛 초승달 머리띠
        return (
          '<path d="M78 74 Q120 56 162 74" fill="none" stroke="#CBD5E1" stroke-width="8" stroke-linecap="round"/>' +
          '<path d="M78 74 Q120 56 162 74" fill="none" stroke="' + INK + '" stroke-width="2.6" stroke-linecap="round"/>' +
          '<path d="M126 30 A16 16 0 1 0 126 62 A12 12 0 1 1 126 30 Z" fill="#FEF08A" stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"/>' +
          '<circle cx="130" cy="46" r="3.5" fill="#93C5FD"/>'
        );
      case 'helm_hephaestus': // 대장장이 고글 투구
        return (
          '<path d="M76 76 C76 44 96 36 120 36 C144 36 164 44 164 76 Z" fill="#475569" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<rect x="75" y="61" width="90" height="12" rx="4" fill="#92400E" stroke="' + INK + '" stroke-width="2.6"/>' +
          '<circle cx="101" cy="66" r="12" fill="#F59E0B" stroke="' + INK + '" stroke-width="3"/>' +
          '<circle cx="101" cy="66" r="7" fill="#FEF08A"/>' +
          '<circle cx="139" cy="66" r="12" fill="#F59E0B" stroke="' + INK + '" stroke-width="3"/>' +
          '<circle cx="139" cy="66" r="7" fill="#FEF08A"/>'
        );
      case 'helm_poseidon': // 산호 황금 왕관
        return (
          '<path d="M78 71 L86 42 L104 58 L120 32 L136 58 L154 42 L162 71 Q120 64 78 71 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
          '<path d="M78 60 C68 48 64 38 72 34 M162 60 C172 48 176 38 168 34" fill="none" stroke="#FB7185" stroke-width="5" stroke-linecap="round"/>' +
          '<circle cx="120" cy="56" r="6.5" fill="#22D3EE" stroke="' + INK + '" stroke-width="2.4"/>'
        );
      case 'helm_athena': // 올빼미 황금 투구
        return (
          '<path d="M76 77 C76 42 96 34 120 34 C144 34 164 42 164 77 Q120 67 76 77 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M100 38 L108 18 L120 32 L132 18 L140 38 Z" fill="#FEF08A" stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"/>' +
          '<circle cx="110" cy="55" r="7" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2.4"/><circle cx="110" cy="55" r="3" fill="#2563EB"/>' +
          '<circle cx="130" cy="55" r="7" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2.4"/><circle cx="130" cy="55" r="3" fill="#2563EB"/>' +
          '<path d="M117 61 L120 67 L123 61 Z" fill="#F97316" stroke="' + INK + '" stroke-width="1.8"/>'
        );
      case 'helm_heracles': // 네메아 사자 머리 투구
        return (
          '<path d="M68 80 C62 46 84 26 120 26 C156 26 178 46 172 80 C158 68 140 66 120 68 C100 66 82 68 68 80 Z" fill="#D97706" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
          '<circle cx="84" cy="40" r="10" fill="#F59E0B" stroke="' + INK + '" stroke-width="3"/>' +
          '<circle cx="156" cy="40" r="10" fill="#F59E0B" stroke="' + INK + '" stroke-width="3"/>' +
          '<ellipse cx="120" cy="52" rx="22" ry="15" fill="#FACC15" stroke="' + INK + '" stroke-width="2.8"/>' +
          '<circle cx="112" cy="49" r="2.6" fill="' + INK + '"/><circle cx="128" cy="49" r="2.6" fill="' + INK + '"/>' +
          '<path d="M116 55 L124 55 L120 60 Z" fill="#92400E"/>'
        );
      case 'helm_champ_soccer': // 황금 월계관 왕관
        return (
          '<path d="M84 72 L92 44 L108 58 L120 34 L132 58 L148 44 L156 72 Q120 65 84 72 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
          '<ellipse cx="78" cy="64" rx="9" ry="5" transform="rotate(-30 78 64)" fill="#FDE047" stroke="' + INK + '" stroke-width="2.2"/>' +
          '<ellipse cx="82" cy="52" rx="9" ry="5" transform="rotate(-48 82 52)" fill="#FDE047" stroke="' + INK + '" stroke-width="2.2"/>' +
          '<ellipse cx="162" cy="64" rx="9" ry="5" transform="rotate(30 162 64)" fill="#FDE047" stroke="' + INK + '" stroke-width="2.2"/>' +
          '<ellipse cx="158" cy="52" rx="9" ry="5" transform="rotate(48 158 52)" fill="#FDE047" stroke="' + INK + '" stroke-width="2.2"/>' +
          '<polygon points="120,44 123,51 130,51 124,55 126,62 120,58 114,62 116,55 110,51 117,51" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2"/>'
        );
      case 'helm_zeus': // 번개 면류관 투구
        return (
          '<path d="M78 72 L84 44 L102 58 L120 30 L138 58 L156 44 L162 72 Q120 65 78 72 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
          '<path d="M123 18 L113 40 L122 40 L117 58 L131 35 L122 35 Z" fill="#38BDF8" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/>' +
          '<path d="M70 46 L78 40 L73 54" fill="none" stroke="#38BDF8" stroke-width="3" stroke-linecap="round"/>' +
          '<path d="M170 46 L162 40 L167 54" fill="none" stroke="#38BDF8" stroke-width="3" stroke-linecap="round"/>'
        );
      default:
        return '';
    }
  }

  function renderHelmetLayer(helmetId) {
    if (!helmetId) return '';
    return '<svg class="pd-svg pd-l3" viewBox="0 0 240 240" aria-hidden="true">' + helmetBodySVG(helmetId) + '</svg>';
  }

  /* --------------------- Layer 4: 무기 (12종, 오른손 좌표 170,156 고정) --------------------- */
  function weaponBodySVG(id) {
    const gripThumb = '<circle cx="170" cy="156" r="7.5" fill="#FDE2C4" stroke="' + INK + '" stroke-width="2.6"/>';
    switch (id) {
      case 'weapon_wood': // 나무 검
        return (
          '<g transform="rotate(24 170 156)">' +
            '<rect x="166" y="150" width="8" height="24" rx="3" fill="#78350F" stroke="' + INK + '" stroke-width="2.6"/>' +
            '<rect x="155" y="143" width="30" height="8" rx="4" fill="#B45309" stroke="' + INK + '" stroke-width="2.6"/>' +
            '<path d="M162 143 L164 82 L170 70 L176 82 L178 143 Z" fill="#D97706" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
            '<line x1="170" y1="82" x2="170" y2="138" stroke="#FDE68A" stroke-width="2.4"/>' +
          '</g>' + gripThumb
        );
      case 'weapon_soccer_basic': // 기본 축구공 트로피
        return (
          '<g transform="rotate(18 170 156)">' +
            '<rect x="166" y="114" width="8" height="60" rx="4" fill="#94A3B8" stroke="' + INK + '" stroke-width="2.8"/>' +
            '<circle cx="170" cy="100" r="20" fill="#FFFFFF" stroke="' + INK + '" stroke-width="3.2"/>' +
            '<polygon points="170,91 177,97 174,105 166,105 163,97" fill="' + INK + '"/>' +
            '<path d="M170 91 L170 80 M177 97 L188 94 M174 105 L181 114 M166 105 L159 114 M163 97 L152 94" stroke="' + INK + '" stroke-width="2.2"/>' +
          '</g>' + gripThumb
        );
      case 'weapon_bronze_spear': // 청동 창
        return (
          '<g transform="rotate(20 170 156)">' +
            '<rect x="166.5" y="92" width="7" height="106" rx="3.5" fill="#92400E" stroke="' + INK + '" stroke-width="2.6"/>' +
            '<path d="M170 54 L181 94 L170 88 L159 94 Z" fill="#F59E0B" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
            '<path d="M162 96 Q152 106 156 116 Q165 110 168 98 Z" fill="#EF4444" stroke="' + INK + '" stroke-width="2.2"/>' +
          '</g>' + gripThumb
        );
      case 'weapon_hermes_staff': // 전령의 날개 지팡이
        return (
          '<g transform="rotate(20 170 156)">' +
            '<rect x="166" y="94" width="8" height="96" rx="4" fill="#F59E0B" stroke="' + INK + '" stroke-width="2.8"/>' +
            '<path d="M162 118 Q182 110 162 100 Q182 90 164 84" fill="none" stroke="#38BDF8" stroke-width="3.2" stroke-linecap="round"/>' +
            '<path d="M164 92 C144 82 140 68 156 68 C162 74 166 82 168 88 Z" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2.6"/>' +
            '<path d="M176 92 C196 82 200 68 184 68 C178 74 174 82 172 88 Z" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2.6"/>' +
            '<circle cx="170" cy="84" r="9" fill="#FEF08A" stroke="' + INK + '" stroke-width="2.8"/>' +
          '</g>' + gripThumb
        );
      case 'weapon_fire_soccer': // 불꽃 축구공 지팡이
        return (
          '<g transform="rotate(18 170 156)">' +
            '<rect x="166" y="114" width="8" height="64" rx="4" fill="#B91C1C" stroke="' + INK + '" stroke-width="2.8"/>' +
            '<path d="M148 106 C144 80 160 66 170 58 C180 66 196 80 192 106 C186 118 154 118 148 106 Z" fill="#F97316" stroke="' + INK + '" stroke-width="2.8"/>' +
            '<circle cx="170" cy="98" r="16" fill="#FEF08A" stroke="' + INK + '" stroke-width="3"/>' +
            '<polygon points="170,90 176,95 174,103 166,103 164,95" fill="#DC2626"/>' +
          '</g>' + gripThumb
        );
      case 'weapon_artemis_bow': // 은빛 달의 활
        return (
          '<g transform="rotate(12 170 156)">' +
            '<path d="M168 78 C206 96 206 172 168 190" fill="none" stroke="#E2E8F0" stroke-width="9" stroke-linecap="round"/>' +
            '<path d="M168 78 C206 96 206 172 168 190" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>' +
            '<line x1="168" y1="80" x2="168" y2="188" stroke="#93C5FD" stroke-width="2.4"/>' +
            '<line x1="158" y1="134" x2="212" y2="134" stroke="#FDE047" stroke-width="4" stroke-linecap="round"/>' +
            '<polygon points="218,134 205,127 205,141" fill="#FDE047" stroke="' + INK + '" stroke-width="2.2"/>' +
          '</g>' + gripThumb
        );
      case 'weapon_hephaestus_hammer': // 용암 대장장이 망치
        return (
          '<g transform="rotate(22 170 156)">' +
            '<rect x="166" y="106" width="8" height="72" rx="4" fill="#78350F" stroke="' + INK + '" stroke-width="2.8"/>' +
            '<rect x="145" y="76" width="50" height="32" rx="8" fill="#475569" stroke="' + INK + '" stroke-width="3.2"/>' +
            '<path d="M153 84 L164 94 L158 102 M186 84 L176 92 L182 101" fill="none" stroke="#F97316" stroke-width="3.5" stroke-linecap="round"/>' +
            '<circle cx="170" cy="92" r="5" fill="#FEF08A"/>' +
          '</g>' + gripThumb
        );
      case 'weapon_poseidon_trident': // 바다의 삼지창
        return (
          '<g transform="rotate(18 170 156)">' +
            '<rect x="166" y="96" width="8" height="98" rx="4" fill="#F59E0B" stroke="' + INK + '" stroke-width="2.8"/>' +
            '<path d="M150 94 L190 94" stroke="#FACC15" stroke-width="7" stroke-linecap="round"/>' +
            '<path d="M152 94 L152 64 L145 72 M170 94 L170 52 M188 94 L188 64 L195 72" fill="none" stroke="#FACC15" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>' +
            '<path d="M152 94 L152 64 M170 94 L170 52 M188 94 L188 64" fill="none" stroke="' + INK + '" stroke-width="2.2" stroke-linecap="round"/>' +
            '<circle cx="170" cy="94" r="6" fill="#22D3EE" stroke="' + INK + '" stroke-width="2.2"/>' +
          '</g>' + gripThumb
        );
      case 'weapon_athena_spear': // 메두사 문양 창
        return (
          '<g transform="rotate(18 170 156)">' +
            '<rect x="166.5" y="92" width="7" height="104" rx="3.5" fill="#FACC15" stroke="' + INK + '" stroke-width="2.8"/>' +
            '<path d="M170 50 L182 92 L170 86 L158 92 Z" fill="#E0F2FE" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
            '<circle cx="170" cy="116" r="14" fill="#FACC15" stroke="' + INK + '" stroke-width="3"/>' +
            '<circle cx="170" cy="116" r="8" fill="#FEF08A" stroke="' + INK + '" stroke-width="2"/>' +
            '<circle cx="170" cy="116" r="3" fill="#2563EB"/>' +
          '</g>' + gripThumb
        );
      case 'weapon_heracles_club': // 거인의 황금 몽둥이
        return (
          '<g transform="rotate(24 170 156)">' +
            '<path d="M165 174 L161 114 C156 88 158 70 170 70 C182 70 184 88 179 114 L175 174 Z" fill="#F59E0B" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
            '<circle cx="163" cy="86" r="4" fill="#FEF08A" stroke="' + INK + '" stroke-width="2"/>' +
            '<circle cx="177" cy="92" r="4" fill="#FEF08A" stroke="' + INK + '" stroke-width="2"/>' +
            '<circle cx="165" cy="106" r="4" fill="#FEF08A" stroke="' + INK + '" stroke-width="2"/>' +
            '<circle cx="175" cy="114" r="3.5" fill="#FEF08A" stroke="' + INK + '" stroke-width="2"/>' +
          '</g>' + gripThumb
        );
      case 'weapon_champ_trophy': // 올림포스 황금 트로피
        return (
          '<g transform="rotate(14 170 156)">' +
            '<rect x="165" y="124" width="10" height="46" rx="4" fill="#D97706" stroke="' + INK + '" stroke-width="2.8"/>' +
            '<path d="M150 86 L190 86 L184 118 C182 126 158 126 156 118 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
            '<path d="M150 92 C138 94 140 112 154 112 M190 92 C202 94 200 112 186 112" fill="none" stroke="#F59E0B" stroke-width="4.5" stroke-linecap="round"/>' +
            '<polygon points="170,66 173,74 182,74 175,79 178,87 170,82 162,87 165,79 158,74 167,74" fill="#FEF08A" stroke="' + INK + '" stroke-width="2.2"/>' +
          '</g>' + gripThumb
        );
      case 'weapon_zeus_bolt': // 제우스의 번개 창
        return (
          '<g transform="rotate(20 170 156)">' +
            '<path d="M174 54 L152 106 L168 106 L158 148 L188 98 L171 98 L182 54 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
            '<rect x="166" y="140" width="8" height="44" rx="4" fill="#1D4ED8" stroke="' + INK + '" stroke-width="2.8"/>' +
            '<circle cx="170" cy="100" r="24" fill="#38BDF8" opacity="0.22"/>' +
          '</g>' + gripThumb
        );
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
    return (
      '<div class="' + cls + '">' +
        '<div class="pd-layer pd-layer-1">' + renderHeroLayer(eq.heroId, mood) + '</div>' +
        '<div class="pd-layer pd-layer-2">' + renderOutfitLayer(eq.outfitId) + '</div>' +
        '<div class="pd-layer pd-layer-3">' + renderHelmetLayer(eq.helmetId) + '</div>' +
        '<div class="pd-layer pd-layer-4">' + renderWeaponLayer(eq.weaponId) + '</div>' +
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

  /* --------------------- 12종 신화 몬스터 SVG (귀여운 2등신 카툰 스타일) --------------------- */
  function renderMonsterSVG(monsterId, isBoss) {
    const bossCrown = isBoss
      ? '<path d="M84 44 L92 20 L108 34 L120 12 L132 34 L148 20 L156 44 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
        '<circle cx="120" cy="31" r="4.5" fill="#EF4444" stroke="' + INK + '" stroke-width="2"/>'
      : '';
    const bossAura = isBoss
      ? '<circle cx="120" cy="120" r="88" fill="#FEF08A" opacity="0.45"/>'
      : '<circle cx="120" cy="124" r="78" fill="#FFFFFF" opacity="0.32"/>';

    let body = '';
    switch (monsterId) {
      case 'harpy': // 구름 하피
        body =
          '<path d="M62 112 C24 94 26 146 66 148 Z" fill="#38BDF8" stroke="' + INK + '" stroke-width="3.4" stroke-linejoin="round"/>' +
          '<path d="M178 112 C216 94 214 146 174 148 Z" fill="#38BDF8" stroke="' + INK + '" stroke-width="3.4" stroke-linejoin="round"/>' +
          '<ellipse cx="120" cy="126" rx="54" ry="52" fill="#E0F2FE" stroke="' + INK + '" stroke-width="3.6"/>' +
          '<path d="M98 76 L110 56 L120 72 L132 56 L142 76" fill="#FDE047" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
          '<circle cx="101" cy="118" r="7.5" fill="' + INK + '"/><circle cx="99" cy="115" r="2.6" fill="#FFF"/>' +
          '<circle cx="139" cy="118" r="7.5" fill="' + INK + '"/><circle cx="137" cy="115" r="2.6" fill="#FFF"/>' +
          '<path d="M113 128 L127 128 L120 140 Z" fill="#F59E0B" stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round"/>';
        break;
      case 'minotaur': // 꼬마 미노타우로스
        body =
          '<path d="M74 88 C50 74 52 50 70 52 C68 64 74 72 86 76 Z" fill="#FEF3C7" stroke="' + INK + '" stroke-width="3.4"/>' +
          '<path d="M166 88 C190 74 188 50 170 52 C172 64 166 72 154 76 Z" fill="#FEF3C7" stroke="' + INK + '" stroke-width="3.4"/>' +
          '<rect x="68" y="74" width="104" height="106" rx="44" fill="#B45309" stroke="' + INK + '" stroke-width="3.6"/>' +
          '<ellipse cx="120" cy="142" rx="34" ry="22" fill="#FDE68A" stroke="' + INK + '" stroke-width="3"/>' +
          '<circle cx="109" cy="138" r="4" fill="' + INK + '"/><circle cx="131" cy="138" r="4" fill="' + INK + '"/>' +
          '<circle cx="120" cy="154" r="9" fill="none" stroke="#FACC15" stroke-width="4"/>' +
          '<circle cx="100" cy="108" r="7" fill="' + INK + '"/><circle cx="98" cy="105" r="2.4" fill="#FFF"/>' +
          '<circle cx="140" cy="108" r="7" fill="' + INK + '"/><circle cx="138" cy="105" r="2.4" fill="#FFF"/>';
        break;
      case 'cyclops': // 용암 키클롭스
        body =
          '<path d="M100 68 L112 44 L122 64 L134 46 L142 68 Z" fill="#EF4444" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
          '<rect x="66" y="66" width="108" height="118" rx="48" fill="#F97316" stroke="' + INK + '" stroke-width="3.6"/>' +
          '<circle cx="120" cy="112" r="24" fill="#FFFFFF" stroke="' + INK + '" stroke-width="3.6"/>' +
          '<circle cx="120" cy="112" r="11" fill="#1E293B"/>' +
          '<circle cx="116" cy="107" r="4" fill="#FFFFFF"/>' +
          '<path d="M98 152 Q120 166 142 152" fill="none" stroke="' + INK + '" stroke-width="3.4" stroke-linecap="round"/>' +
          '<path d="M106 155 L110 146 L114 156 M126 156 L130 146 L134 155" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2"/>';
        break;
      case 'kraken': // 꼬마 크라켄
        body =
          '<path d="M68 154 C48 168 54 190 74 180 M92 162 C82 186 98 196 108 178 M148 162 C158 186 142 196 132 178 M172 154 C192 168 186 190 166 180" fill="none" stroke="#06B6D4" stroke-width="14" stroke-linecap="round"/>' +
          '<path d="M68 154 C48 168 54 190 74 180 M92 162 C82 186 98 196 108 178 M148 162 C158 186 142 196 132 178 M172 154 C192 168 186 190 166 180" fill="none" stroke="' + INK + '" stroke-width="3.2" stroke-linecap="round"/>' +
          '<ellipse cx="120" cy="116" rx="54" ry="50" fill="#22D3EE" stroke="' + INK + '" stroke-width="3.6"/>' +
          '<circle cx="99" cy="118" r="8" fill="' + INK + '"/><circle cx="96" cy="115" r="2.8" fill="#FFF"/>' +
          '<circle cx="141" cy="118" r="8" fill="' + INK + '"/><circle cx="138" cy="115" r="2.8" fill="#FFF"/>' +
          '<ellipse cx="86" cy="130" rx="7" ry="4" fill="#FB7185" opacity="0.6"/>' +
          '<ellipse cx="154" cy="130" rx="7" ry="4" fill="#FB7185" opacity="0.6"/>' +
          '<circle cx="120" cy="132" r="6" fill="#0E7490"/>';
        break;
      case 'sphinx': // 수수께끼 스핑크스
        body =
          '<path d="M56 122 C28 100 32 146 66 154 Z" fill="#FDE047" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M184 122 C212 100 208 146 174 154 Z" fill="#FDE047" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<path d="M72 86 L64 166 L176 166 L168 86 Z" fill="#2563EB" stroke="' + INK + '" stroke-width="3.4" stroke-linejoin="round"/>' +
          '<path d="M70 112 L170 112 M68 134 L172 134" stroke="#FACC15" stroke-width="5"/>' +
          '<polygon points="84,78 96,52 108,76" fill="#F59E0B" stroke="' + INK + '" stroke-width="3"/>' +
          '<polygon points="156,78 144,52 132,76" fill="#F59E0B" stroke="' + INK + '" stroke-width="3"/>' +
          '<circle cx="120" cy="118" r="42" fill="#FDE68A" stroke="' + INK + '" stroke-width="3.4"/>' +
          '<circle cx="104" cy="114" r="6.5" fill="' + INK + '"/><circle cx="102" cy="111" r="2.3" fill="#FFF"/>' +
          '<circle cx="136" cy="114" r="6.5" fill="' + INK + '"/><circle cx="134" cy="111" r="2.3" fill="#FFF"/>' +
          '<path d="M114 128 Q120 135 126 128" fill="none" stroke="' + INK + '" stroke-width="2.8" stroke-linecap="round"/>';
        break;
      case 'nemean': // 네메아 아기 사자
        body =
          '<circle cx="120" cy="120" r="62" fill="#D97706" stroke="' + INK + '" stroke-width="3.6" stroke-dasharray="14 6"/>' +
          '<circle cx="120" cy="120" r="56" fill="#F59E0B" stroke="' + INK + '" stroke-width="3.4"/>' +
          '<circle cx="80" cy="76" r="13" fill="#F59E0B" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<circle cx="160" cy="76" r="13" fill="#F59E0B" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<circle cx="120" cy="122" r="41" fill="#FEF08A" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<circle cx="104" cy="116" r="6.5" fill="' + INK + '"/><circle cx="102" cy="113" r="2.3" fill="#FFF"/>' +
          '<circle cx="136" cy="116" r="6.5" fill="' + INK + '"/><circle cx="134" cy="113" r="2.3" fill="#FFF"/>' +
          '<polygon points="114,126 126,126 120,134" fill="#92400E"/>' +
          '<path d="M110 139 Q120 146 130 139" fill="none" stroke="' + INK + '" stroke-width="2.8" stroke-linecap="round"/>';
        break;
      case 'python': // 델포이 꼬마 용
        body =
          '<path d="M160 156 C198 156 200 120 176 118" fill="none" stroke="#10B981" stroke-width="14" stroke-linecap="round"/>' +
          '<ellipse cx="120" cy="124" rx="54" ry="50" fill="#10B981" stroke="' + INK + '" stroke-width="3.6"/>' +
          '<ellipse cx="120" cy="144" rx="34" ry="24" fill="#FEF08A" stroke="' + INK + '" stroke-width="2.6"/>' +
          '<polygon points="94,76 102,52 114,74" fill="#FACC15" stroke="' + INK + '" stroke-width="3"/>' +
          '<polygon points="146,76 138,52 126,74" fill="#FACC15" stroke="' + INK + '" stroke-width="3"/>' +
          '<circle cx="102" cy="112" r="7.5" fill="' + INK + '"/><circle cx="100" cy="109" r="2.6" fill="#FFF"/>' +
          '<circle cx="138" cy="112" r="7.5" fill="' + INK + '"/><circle cx="136" cy="109" r="2.6" fill="#FFF"/>' +
          '<path d="M110 128 Q120 137 130 128" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>';
        break;
      case 'cerberus': // 달빛 케르베로스 (귀여운 삼두 강아지!)
        body =
          '<ellipse cx="120" cy="146" rx="52" ry="38" fill="#6366F1" stroke="' + INK + '" stroke-width="3.4"/>' +
          // 좌/우 아기 머리
          '<circle cx="72" cy="112" r="24" fill="#818CF8" stroke="' + INK + '" stroke-width="3"/>' +
          '<circle cx="65" cy="110" r="4" fill="' + INK + '"/><circle cx="79" cy="110" r="4" fill="' + INK + '"/>' +
          '<circle cx="168" cy="112" r="24" fill="#818CF8" stroke="' + INK + '" stroke-width="3"/>' +
          '<circle cx="161" cy="110" r="4" fill="' + INK + '"/><circle cx="175" cy="110" r="4" fill="' + INK + '"/>' +
          // 중앙 대장 머리
          '<polygon points="94,74 102,50 112,72" fill="#4F46E5" stroke="' + INK + '" stroke-width="3"/>' +
          '<polygon points="146,74 138,50 128,72" fill="#4F46E5" stroke="' + INK + '" stroke-width="3"/>' +
          '<circle cx="120" cy="102" r="34" fill="#A5B4FC" stroke="' + INK + '" stroke-width="3.4"/>' +
          '<circle cx="107" cy="99" r="6" fill="' + INK + '"/><circle cx="105" cy="96" r="2.2" fill="#FFF"/>' +
          '<circle cx="133" cy="99" r="6" fill="' + INK + '"/><circle cx="131" cy="96" r="2.2" fill="#FFF"/>' +
          '<ellipse cx="120" cy="111" rx="6" ry="4" fill="' + INK + '"/>' +
          '<path d="M98 134 Q120 144 142 134" fill="none" stroke="#FDE047" stroke-width="6" stroke-linecap="round"/>';
        break;
      case 'trojan': // 트로이 목마 골렘
        body =
          '<rect x="66" y="76" width="108" height="94" rx="22" fill="#D97706" stroke="' + INK + '" stroke-width="3.6"/>' +
          '<path d="M66 112 L174 112 M66 144 L174 144" stroke="#92400E" stroke-width="3"/>' +
          '<polygon points="88,76 96,50 110,76" fill="#B45309" stroke="' + INK + '" stroke-width="3"/>' +
          '<polygon points="152,76 144,50 130,76" fill="#B45309" stroke="' + INK + '" stroke-width="3"/>' +
          '<circle cx="98" cy="102" r="7" fill="#FEF08A" stroke="' + INK + '" stroke-width="2.6"/>' +
          '<circle cx="142" cy="102" r="7" fill="#FEF08A" stroke="' + INK + '" stroke-width="2.6"/>' +
          '<rect x="100" y="122" width="40" height="16" rx="6" fill="#FDE68A" stroke="' + INK + '" stroke-width="2.6"/>' +
          '<circle cx="88" cy="176" r="14" fill="#78350F" stroke="' + INK + '" stroke-width="3"/>' +
          '<circle cx="152" cy="176" r="14" fill="#78350F" stroke="' + INK + '" stroke-width="3"/>';
        break;
      case 'chronos': // 모래시계 슬라임
        body =
          '<path d="M66 164 C66 98 84 68 120 68 C156 68 174 98 174 164 C174 180 66 180 66 164 Z" fill="#38BDF8" stroke="' + INK + '" stroke-width="3.6"/>' +
          '<circle cx="120" cy="116" r="30" fill="#FFFFFF" stroke="#F59E0B" stroke-width="4.5"/>' +
          '<line x1="120" y1="116" x2="120" y2="96" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round"/>' +
          '<line x1="120" y1="116" x2="136" y2="116" stroke="#EF4444" stroke-width="3.5" stroke-linecap="round"/>' +
          '<circle cx="96" cy="156" r="5.5" fill="' + INK + '"/><circle cx="144" cy="156" r="5.5" fill="' + INK + '"/>' +
          '<path d="M112 160 Q120 166 128 160" fill="none" stroke="' + INK + '" stroke-width="2.6" stroke-linecap="round"/>';
        break;
      case 'satyr': // 포도 사티로스
        body =
          '<path d="M84 74 C76 52 94 46 98 66" fill="none" stroke="#92400E" stroke-width="7" stroke-linecap="round"/>' +
          '<path d="M156 74 C164 52 146 46 142 66" fill="none" stroke="#92400E" stroke-width="7" stroke-linecap="round"/>' +
          '<circle cx="120" cy="124" r="52" fill="#C084FC" stroke="' + INK + '" stroke-width="3.6"/>' +
          '<circle cx="84" cy="84" r="10" fill="#9333EA" stroke="' + INK + '" stroke-width="2.6"/>' +
          '<circle cx="100" cy="76" r="10" fill="#A855F7" stroke="' + INK + '" stroke-width="2.6"/>' +
          '<circle cx="140" cy="76" r="10" fill="#A855F7" stroke="' + INK + '" stroke-width="2.6"/>' +
          '<circle cx="156" cy="84" r="10" fill="#9333EA" stroke="' + INK + '" stroke-width="2.6"/>' +
          '<circle cx="102" cy="120" r="7" fill="' + INK + '"/><circle cx="100" cy="117" r="2.4" fill="#FFF"/>' +
          '<circle cx="138" cy="120" r="7" fill="' + INK + '"/><circle cx="136" cy="117" r="2.4" fill="#FFF"/>' +
          '<path d="M108 138 Q120 148 132 138" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>';
        break;
      case 'titan': // 번개 티탄
      default:
        body =
          '<path d="M68 158 C46 156 44 122 66 112 C62 84 86 64 120 64 C154 64 178 84 174 112 C196 122 194 156 172 158 C164 178 76 178 68 158 Z" fill="#3B82F6" stroke="' + INK + '" stroke-width="3.6"/>' +
          '<path d="M123 72 L111 96 L121 96 L116 114 L132 90 L121 90 Z" fill="#FDE047" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/>' +
          '<circle cx="96" cy="126" r="8" fill="#FEF08A" stroke="' + INK + '" stroke-width="2.8"/>' +
          '<circle cx="144" cy="126" r="8" fill="#FEF08A" stroke="' + INK + '" stroke-width="2.8"/>' +
          '<path d="M104 148 Q120 158 136 148" fill="none" stroke="#FFFFFF" stroke-width="3.4" stroke-linecap="round"/>';
        break;
    }

    return (
      '<svg class="monster-svg' + (isBoss ? ' is-boss' : '') + '" viewBox="0 0 240 220" aria-hidden="true">' +
        '<ellipse cx="120" cy="196" rx="52" ry="11" fill="rgba(15,23,42,0.16)"/>' +
        bossAura +
        body +
        bossCrown +
      '</svg>'
    );
  }

  /* --------------------- 상자 SVG (모험 나무상자 / 올림포스 황금상자) --------------------- */
  function renderBoxSVG(boxType, isOpen) {
    const isGold = boxType === 'gold';
    const main = isGold ? '#FACC15' : '#D97706';
    const dark = isGold ? '#CA8A04' : '#92400E';
    const trim = isGold ? '#FEF08A' : '#F59E0B';
    const lidY = isOpen ? -16 : 0;
    return (
      '<svg class="box-svg" viewBox="0 0 180 160" aria-hidden="true">' +
        '<ellipse cx="90" cy="144" rx="58" ry="11" fill="rgba(15,23,42,0.18)"/>' +
        (isOpen ? '<ellipse cx="90" cy="76" rx="52" ry="30" fill="#FEF08A" opacity="0.75"/>' : '') +
        // 몸통
        '<rect x="30" y="72" width="120" height="68" rx="14" fill="' + main + '" stroke="' + INK + '" stroke-width="4.5"/>' +
        '<rect x="30" y="96" width="120" height="12" fill="' + dark + '" opacity="0.45"/>' +
        '<rect x="44" y="72" width="12" height="68" fill="' + trim + '" stroke="' + INK + '" stroke-width="3"/>' +
        '<rect x="124" y="72" width="12" height="68" fill="' + trim + '" stroke="' + INK + '" stroke-width="3"/>' +
        // 뚜껑
        '<g transform="translate(0,' + lidY + ')">' +
          '<path d="M24 76 C24 44 48 34 90 34 C132 34 156 44 156 76 Z" fill="' + main + '" stroke="' + INK + '" stroke-width="4.5" stroke-linejoin="round"/>' +
          '<path d="M44 74 C44 48 52 38 56 38 L56 74 Z" fill="' + trim + '" stroke="' + INK + '" stroke-width="3"/>' +
          '<path d="M124 74 L124 38 C128 38 136 48 136 74 Z" fill="' + trim + '" stroke="' + INK + '" stroke-width="3"/>' +
          (isGold ? '<polygon points="90,42 94,52 104,52 96,58 99,68 90,62 81,68 84,58 76,52 86,52" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2.4"/>' : '') +
        '</g>' +
        // 자물쇠
        '<rect x="77" y="66" width="26" height="28" rx="7" fill="' + (isGold ? '#38BDF8' : '#FEF08A') + '" stroke="' + INK + '" stroke-width="3.6"/>' +
        '<circle cx="90" cy="79" r="4.5" fill="' + INK + '"/>' +
      '</svg>'
    );
  }

  /* --------------------- 12종 무기 공격 이펙트 SVG --------------------- */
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
      case 'giant_wave':
        return '<svg class="fx-svg fx-projectile" viewBox="0 0 120 90"><path d="M12 72 C24 20 68 12 104 34 C86 36 82 52 96 68 L12 72 Z" fill="#06B6D4" stroke="' + INK + '" stroke-width="3.5"/><path d="M36 52 C48 34 72 30 92 40" fill="none" stroke="#E0F2FE" stroke-width="5" stroke-linecap="round"/></svg>';
      case 'sky_thunder':
        return '<svg class="fx-svg fx-strike" viewBox="0 0 100 130"><path d="M62 4 L28 62 L52 62 L36 124 L82 52 L56 52 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/><path d="M58 14 L38 58 L54 58 L46 106" fill="none" stroke="#FFFFFF" stroke-width="4"/></svg>';
      case 'lava_spark':
        return '<svg class="fx-svg fx-strike" viewBox="0 0 100 100"><polygon points="50,6 62,36 94,32 70,54 84,84 52,70 26,90 34,58 8,44 38,38" fill="#F97316" stroke="' + INK + '" stroke-width="3.5"/><circle cx="50" cy="50" r="16" fill="#FEF08A"/></svg>';
      case 'earth_quake':
        return '<svg class="fx-svg fx-strike" viewBox="0 0 120 90"><path d="M10 74 Q60 12 110 74" fill="none" stroke="#F59E0B" stroke-width="10" stroke-linecap="round"/><path d="M24 76 Q60 32 96 76" fill="none" stroke="#FEF08A" stroke-width="6" stroke-linecap="round"/></svg>';
      case 'golden_shield':
        return '<svg class="fx-svg fx-projectile" viewBox="0 0 90 90"><path d="M45 10 L76 24 L72 56 C70 70 57 80 45 84 C33 80 20 70 18 56 L14 24 Z" fill="#FACC15" stroke="' + INK + '" stroke-width="3.8"/><polygon points="45,26 50,40 64,40 53,48 57,62 45,54 33,62 37,48 26,40 40,40" fill="#FFFFFF"/></svg>';
      case 'pierce':
        return '<svg class="fx-svg fx-projectile" viewBox="0 0 120 60"><path d="M8 30 L96 30" stroke="#F59E0B" stroke-width="8" stroke-linecap="round"/><polygon points="114,30 84,12 92,30 84,48" fill="#FEF08A" stroke="' + INK + '" stroke-width="3"/></svg>';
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
