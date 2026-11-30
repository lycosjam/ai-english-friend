/* =========================================================
   js/mascots.js · 토도수학풍 2D 플랫 벡터 몬스터 & Stitch ③ 5종 SVG 액세서리
   100% 로컬 인라인 SVG (외부 이미지 의존성 0, 모든 해상도 선명)
   ========================================================= */
(function (global) {
  'use strict';
  const SemApp = (global.SemApp = global.SemApp || {});

  /* 1. 오늘의 모험 히어로: 노란 네모 서핑 몬스터 + 별 + 파도·구름 (영상 1:14 오마주) */
  function surfingBoxMonster() {
    return (
      '<svg viewBox="0 0 260 175" xmlns="http://www.w3.org/2000/svg" class="tm-hero-art" aria-hidden="true">' +
        // Soft clouds
        '<path d="M130 48 Q130 34 146 34 Q152 18 170 20 Q186 20 190 34 Q204 35 204 48 Z" fill="#FFFFFF" opacity="0.92"/>' +
        '<path d="M22 68 Q22 58 34 58 Q40 48 52 50 Q62 52 64 60 Q72 62 72 68 Z" fill="#FFFFFF" opacity="0.72"/>' +
        // Waves & splashes
        '<ellipse cx="112" cy="148" rx="76" ry="12" fill="#0284C7" opacity="0.28"/>' +
        '<path d="M22 152 Q52 138 82 150 T142 150 T202 150" fill="none" stroke="#BAE6FD" stroke-width="4" stroke-linecap="round" opacity="0.75"/>' +
        // Surfboard
        '<g transform="rotate(-5 112 132)">' +
          '<ellipse cx="112" cy="134" rx="64" ry="13" fill="#E2E8F0" stroke="#334155" stroke-width="3"/>' +
          '<path d="M56 134 Q112 126 168 134" stroke="#8B5CF6" stroke-width="5" stroke-linecap="round" fill="none"/>' +
          '<path d="M72 138 Q112 133 152 138" stroke="#EC4899" stroke-width="3" stroke-linecap="round" fill="none"/>' +
        '</g>' +
        // Yellow boxy monster body
        '<g class="tm-bob">' +
          // Arms
          '<path d="M74 88 Q54 74 58 58" fill="none" stroke="#FACC15" stroke-width="11" stroke-linecap="round"/>' +
          '<path d="M150 88 Q174 80 184 66" fill="none" stroke="#FACC15" stroke-width="11" stroke-linecap="round"/>' +
          // Rounded square torso
          '<rect x="70" y="42" width="84" height="82" rx="22" fill="#FACC15" stroke="#EAB308" stroke-width="3"/>' +
          '<rect x="76" y="47" width="72" height="16" rx="8" fill="#FEF08A" opacity="0.55"/>' +
          // Big expressive eyes
          '<ellipse cx="96" cy="74" rx="13" ry="11" fill="#FFFFFF" stroke="#1E293B" stroke-width="2.5"/>' +
          '<ellipse cx="128" cy="74" rx="13" ry="11" fill="#FFFFFF" stroke="#1E293B" stroke-width="2.5"/>' +
          '<circle cx="99" cy="74" r="4.5" fill="#1E293B"/>' +
          '<circle cx="131" cy="74" r="4.5" fill="#1E293B"/>' +
          // Wide happy smile
          '<path d="M90 95 Q112 110 134 95" fill="none" stroke="#1E293B" stroke-width="4" stroke-linecap="round"/>' +
          // Cheeks
          '<circle cx="82" cy="90" r="5" fill="#FB923C" opacity="0.55"/>' +
          '<circle cx="142" cy="90" r="5" fill="#FB923C" opacity="0.55"/>' +
          // Golden star held in right hand
          '<path d="M188 44 L193 56 L206 57 L196 65 L199 78 L188 71 L177 78 L180 65 L170 57 L183 56 Z" fill="#FDE047" stroke="#F59E0B" stroke-width="2.5" stroke-linejoin="round"/>' +
        '</g>' +
        // Cute meadow flowers bottom left
        '<circle cx="38" cy="158" r="5" fill="#38BDF8"/><circle cx="52" cy="162" r="4" fill="#FDE047"/>' +
      '</svg>'
    );
  }

  /* 2. 원리 탐험(사고력 세상 스타일): 주황 동그라미 몬스터 + 기하 도형 */
  function orangeRoundMonster() {
    return (
      '<svg viewBox="0 0 140 96" xmlns="http://www.w3.org/2000/svg" class="tm-sub-art" aria-hidden="true">' +
        // Geometric floating shapes
        '<polygon points="104,16 122,42 86,42" fill="#60A5FA" opacity="0.85"/>' +
        '<rect x="92" y="54" width="24" height="24" rx="6" fill="#F472B6" transform="rotate(14 104 66)"/>' +
        '<circle cx="124" cy="24" r="6" fill="#FDE047"/>' +
        // Round orange monster
        '<g class="tm-bob">' +
          '<circle cx="48" cy="54" r="28" fill="#FB923C" stroke="#EA580C" stroke-width="3"/>' +
          '<circle cx="38" cy="48" r="7" fill="#FFFFFF"/><circle cx="58" cy="48" r="7" fill="#FFFFFF"/>' +
          '<circle cx="39" cy="48" r="3.2" fill="#1E293B"/><circle cx="59" cy="48" r="3.2" fill="#1E293B"/>' +
          '<path d="M38 62 Q48 70 58 62" fill="none" stroke="#1E293B" stroke-width="3" stroke-linecap="round"/>' +
        '</g>' +
      '</svg>'
    );
  }

  /* 3. 자유 모드(코랄레드 카드): 컬러 주판 구슬 & ÷ 기호 일러스트 */
  function abacusCardArt() {
    return (
      '<svg viewBox="0 0 140 96" xmlns="http://www.w3.org/2000/svg" class="tm-sub-art" aria-hidden="true">' +
        // Vertical rods
        '<line x1="28" y1="8" x2="28" y2="88" stroke="#FFFFFF" stroke-width="3" opacity="0.55"/>' +
        '<line x1="54" y1="8" x2="54" y2="88" stroke="#FFFFFF" stroke-width="3" opacity="0.55"/>' +
        // Colorful beads
        '<circle cx="28" cy="30" r="8" fill="#FDE047"/><circle cx="28" cy="48" r="8" fill="#FDE047"/><circle cx="28" cy="66" r="8" fill="#FDE047"/>' +
        '<circle cx="54" cy="24" r="8" fill="#38BDF8"/><circle cx="54" cy="52" r="8" fill="#4ADE80"/><circle cx="54" cy="70" r="8" fill="#4ADE80"/>' +
        // Green math badge
        '<rect x="86" y="20" width="38" height="38" rx="12" fill="#4ADE80" stroke="#16A34A" stroke-width="2.5" transform="rotate(-8 105 39)"/>' +
        '<text x="105" y="47" text-anchor="middle" font-size="24" font-weight="900" fill="#FFFFFF" transform="rotate(-8 105 39)">+</text>' +
        '<text x="112" y="84" text-anchor="middle" font-size="30" font-weight="900" fill="#FFFFFF" opacity="0.22">123</text>' +
      '</svg>'
    );
  }

  /* 4. 우측 4개 흰 알약 카드용 2D 벡터 일러스트 */
  function railIconArt(kind) {
    if (kind === 'battle') {
      // 곱셈구구/연산 배틀: 컬러 블록 + 황금 왕관
      return (
        '<svg viewBox="0 0 88 54" xmlns="http://www.w3.org/2000/svg" class="tm-rail-svg">' +
          '<rect x="12" y="22" width="24" height="24" rx="6" fill="#EF4444"/><text x="24" y="40" text-anchor="middle" font-size="16" font-weight="900" fill="#fff">2</text>' +
          '<rect x="38" y="22" width="24" height="24" rx="6" fill="#3B82F6"/><text x="50" y="40" text-anchor="middle" font-size="16" font-weight="900" fill="#fff">3</text>' +
          '<rect x="26" y="4" width="24" height="22" rx="6" fill="#10B981"/><text x="38" y="20" text-anchor="middle" font-size="16" font-weight="900" fill="#fff">×</text>' +
          '<path d="M58 14 L64 6 L70 14 L76 8 L74 20 L60 20 Z" fill="#FACC15" stroke="#D97706" stroke-width="1.5"/>' +
        '</svg>'
      );
    }
    if (kind === 'strategy') {
      // AI 연습/전략 연습: 사칙연산 4색 타일
      return (
        '<svg viewBox="0 0 88 54" xmlns="http://www.w3.org/2000/svg" class="tm-rail-svg">' +
          '<rect x="26" y="10" width="36" height="34" rx="9" fill="#60A5FA"/>' +
          '<circle cx="24" cy="15" r="10" fill="#FACC15"/><text x="24" y="20" text-anchor="middle" font-size="15" font-weight="900" fill="#713F12">−</text>' +
          '<circle cx="64" cy="15" r="10" fill="#F43F5E"/><text x="64" y="20" text-anchor="middle" font-size="15" font-weight="900" fill="#fff">+</text>' +
          '<circle cx="24" cy="40" r="10" fill="#22C55E"/><text x="24" y="45" text-anchor="middle" font-size="15" font-weight="900" fill="#fff">×</text>' +
          '<circle cx="64" cy="40" r="10" fill="#8B5CF6"/><text x="64" y="45" text-anchor="middle" font-size="15" font-weight="900" fill="#fff">=</text>' +
        '</svg>'
      );
    }
    if (kind === 'mission') {
      // 미션 & 오답 도전: 초록 산 + 주황 별 깃발
      return (
        '<svg viewBox="0 0 88 54" xmlns="http://www.w3.org/2000/svg" class="tm-rail-svg">' +
          '<polygon points="14,48 40,12 66,48" fill="#16A34A"/>' +
          '<polygon points="36,48 56,22 76,48" fill="#22C55E"/>' +
          '<line x1="40" y1="12" x2="40" y2="3" stroke="#92400E" stroke-width="2.5"/>' +
          '<polygon points="40,3 54,7 40,11" fill="#F97316"/>' +
          '<circle cx="68" cy="14" r="7" fill="#F59E0B"/>' +
          '<text x="68" y="18" text-anchor="middle" font-size="10" fill="#fff">★</text>' +
        '</svg>'
      );
    }
    // exam (단원평가 · 교과서 유형별 실전 시험지 + 100점 도장 + 연필 2D 벡터 일러스트)
    return (
      '<svg viewBox="0 0 88 54" xmlns="http://www.w3.org/2000/svg" class="tm-rail-svg">' +
        // Exam clipboard sheet
        '<rect x="18" y="6" width="38" height="44" rx="6" fill="#FFFFFF" stroke="#1E293B" stroke-width="2.5"/>' +
        '<rect x="28" y="3" width="18" height="7" rx="3" fill="#3B82F6" stroke="#1E293B" stroke-width="1.8"/>' +
        // Lines on paper
        '<line x1="25" y1="19" x2="49" y2="19" stroke="#CBD5E1" stroke-width="2.5" stroke-linecap="round"/>' +
        '<line x1="25" y1="27" x2="45" y2="27" stroke="#CBD5E1" stroke-width="2.5" stroke-linecap="round"/>' +
        '<line x1="25" y1="35" x2="41" y2="35" stroke="#CBD5E1" stroke-width="2.5" stroke-linecap="round"/>' +
        // Red 100 circle stamp
        '<circle cx="52" cy="36" r="13" fill="#EF4444" stroke="#FFFFFF" stroke-width="2.2"/>' +
        '<text x="52" y="40" text-anchor="middle" font-size="11" font-weight="900" fill="#FFFFFF">100</text>' +
        // Cute yellow pencil on right
        '<g transform="rotate(24 68 18)">' +
          '<rect x="64" y="6" width="8" height="22" rx="2" fill="#FACC15" stroke="#B45309" stroke-width="1.6"/>' +
          '<polygon points="64,28 72,28 68,35" fill="#FDE68A" stroke="#B45309" stroke-width="1.4"/>' +
          '<circle cx="68" cy="34" r="1.4" fill="#1E293B"/>' +
        '</g>' +
      '</svg>'
    );
  }

  /* 5. 2단계 「연산 축구」 파란 새 마스코트 & 골대 SVG (영상 1:45 오마주) */
  function soccerFieldSVG(scored) {
    return (
      '<svg viewBox="0 0 460 120" xmlns="http://www.w3.org/2000/svg" class="tm-soccer-svg" aria-hidden="true">' +
        // Sky & grass bands
        '<rect x="0" y="0" width="460" height="58" fill="#7DD3FC" rx="16"/>' +
        '<rect x="0" y="54" width="460" height="66" fill="#4ADE80" rx="0"/>' +
        '<rect x="0" y="78" width="460" height="42" fill="#22C55E"/>' +
        // White field line
        '<line x1="20" y1="86" x2="440" y2="86" stroke="#FFFFFF" stroke-width="2.5" opacity="0.65"/>' +
        // Goal net on right
        '<g transform="translate(358, 22)">' +
          '<rect x="0" y="0" width="82" height="68" fill="rgba(255,255,255,0.28)" stroke="#FFFFFF" stroke-width="5" rx="6"/>' +
          '<line x1="20" y1="0" x2="20" y2="68" stroke="#FFFFFF" stroke-width="1.5" opacity="0.7"/>' +
          '<line x1="40" y1="0" x2="40" y2="68" stroke="#FFFFFF" stroke-width="1.5" opacity="0.7"/>' +
          '<line x1="60" y1="0" x2="60" y2="68" stroke="#FFFFFF" stroke-width="1.5" opacity="0.7"/>' +
          '<line x1="0" y1="22" x2="82" y2="22" stroke="#FFFFFF" stroke-width="1.5" opacity="0.7"/>' +
          '<line x1="0" y1="44" x2="82" y2="44" stroke="#FFFFFF" stroke-width="1.5" opacity="0.7"/>' +
        '</g>' +
        // Cute blue bird mascot on left
        '<g transform="translate(52, 34)" class="tm-bob">' +
          '<ellipse cx="32" cy="40" rx="26" ry="24" fill="#38BDF8" stroke="#0284C7" stroke-width="3"/>' +
          '<circle cx="24" cy="34" r="6" fill="#FFFFFF"/><circle cx="40" cy="34" r="6" fill="#FFFFFF"/>' +
          '<circle cx="25" cy="34" r="2.8" fill="#1E293B"/><circle cx="41" cy="34" r="2.8" fill="#1E293B"/>' +
          '<polygon points="32,40 42,45 32,49" fill="#F97316"/>' +
          '<path d="M22 64 L18 76 M42 64 L48 76" stroke="#F97316" stroke-width="4" stroke-linecap="round"/>' +
        '</g>' +
        // Soccer ball (flies into goal on scored!)
        '<g class="tm-soccer-ball' + (scored ? ' scored' : '') + '">' +
          '<circle cx="140" cy="92" r="15" fill="#FFFFFF" stroke="#1E293B" stroke-width="2.5"/>' +
          '<polygon points="140,83 146,88 144,96 136,96 134,88" fill="#1E293B"/>' +
        '</g>' +
        (scored ? '<text x="398" y="64" text-anchor="middle" font-size="22" font-weight="900" fill="#FEF08A" stroke="#B45309" stroke-width="1">GOAL!</text>' : '') +
      '</svg>'
    );
  }

  /* 6. Stitch 시안 ③ 정밀 SVG 벡터 액세서리 5종 (아기 용용이/펫 오버레이) */
  function petAccessorySVG(accId) {
    if (accId === 'crown') {
      return (
        '<div class="pet-acc-overlay pos-crown anim-equip">' +
          '<svg viewBox="0 0 100 70" xmlns="http://www.w3.org/2000/svg">' +
            '<defs><linearGradient id="cg1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#fff59d"/><stop offset="50%" stop-color="#ffd54f"/><stop offset="100%" stop-color="#f59e0b"/></linearGradient></defs>' +
            '<path d="M18 52 C30 57 70 57 82 52 L88 28 L68 38 L50 14 L32 38 L12 28 Z" fill="url(#cg1)" stroke="#d97706" stroke-linejoin="round" stroke-width="2.5"/>' +
            '<circle cx="50" cy="14" r="5" fill="#ef4444" stroke="#fff" stroke-width="1.5"/>' +
            '<circle cx="12" cy="28" r="4" fill="#3b82f6" stroke="#fff" stroke-width="1.2"/>' +
            '<circle cx="88" cy="28" r="4" fill="#10b981" stroke="#fff" stroke-width="1.2"/>' +
            '<circle cx="36" cy="47" r="2.8" fill="#ec4899"/><circle cx="50" cy="46" r="3.2" fill="#8b5cf6"/><circle cx="64" cy="47" r="2.8" fill="#3b82f6"/>' +
          '</svg>' +
        '</div>'
      );
    }
    if (accId === 'goggles' || accId === 'glasses') {
      return (
        '<div class="pet-acc-overlay pos-goggles anim-equip">' +
          '<svg viewBox="0 0 140 60" xmlns="http://www.w3.org/2000/svg">' +
            '<defs><linearGradient id="lg1" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.9"/><stop offset="100%" stop-color="#0284c7" stop-opacity="0.95"/></linearGradient></defs>' +
            '<path d="M12 28 C25 24 115 24 128 28" fill="none" stroke="#78350f" stroke-linecap="round" stroke-width="5"/>' +
            '<rect x="24" y="12" width="38" height="34" rx="14" fill="#fbbf24" stroke="#d97706" stroke-width="3"/>' +
            '<rect x="27" y="15" width="32" height="28" rx="11" fill="url(#lg1)"/>' +
            '<ellipse cx="37" cy="22" rx="7" ry="4" fill="#fff" opacity="0.75" transform="rotate(-20 37 22)"/>' +
            '<rect x="78" y="12" width="38" height="34" rx="14" fill="#fbbf24" stroke="#d97706" stroke-width="3"/>' +
            '<rect x="81" y="15" width="32" height="28" rx="11" fill="url(#lg1)"/>' +
            '<ellipse cx="91" cy="22" rx="7" ry="4" fill="#fff" opacity="0.75" transform="rotate(-20 91 22)"/>' +
            '<path d="M62 26 C67 22 73 22 78 26" fill="none" stroke="#d97706" stroke-linecap="round" stroke-width="4.5"/>' +
          '</svg>' +
        '</div>'
      );
    }
    if (accId === 'ribbon') {
      return (
        '<div class="pet-acc-overlay pos-ribbon anim-equip">' +
          '<svg viewBox="0 0 100 60" xmlns="http://www.w3.org/2000/svg">' +
            '<defs><linearGradient id="ps1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#fbcfe8"/><stop offset="50%" stop-color="#f472b6"/><stop offset="100%" stop-color="#db2777"/></linearGradient></defs>' +
            '<path d="M44 32 L30 54 L44 48 L48 35 Z" fill="#db2777"/>' +
            '<path d="M56 32 L70 54 L56 48 L52 35 Z" fill="#be185d"/>' +
            '<path d="M50 28 C38 12 18 16 20 30 C22 42 40 36 50 30 Z" fill="url(#ps1)" stroke="#be185d" stroke-width="2"/>' +
            '<path d="M50 28 C62 12 82 16 80 30 C78 42 60 36 50 30 Z" fill="url(#ps1)" stroke="#be185d" stroke-width="2"/>' +
            '<ellipse cx="50" cy="29" rx="8" ry="7" fill="#f43f5e" stroke="#9f1239" stroke-width="2"/>' +
          '</svg>' +
        '</div>'
      );
    }
    if (accId === 'hat') {
      return (
        '<div class="pet-acc-overlay pos-hat anim-equip">' +
          '<svg viewBox="0 0 120 90" xmlns="http://www.w3.org/2000/svg">' +
            '<path d="M78 44 C84 32 94 18 104 10 C96 22 92 34 84 46 Z" fill="#f59e0b" stroke="#b91c1c" stroke-width="1.2"/>' +
            '<ellipse cx="60" cy="62" rx="52" ry="13" fill="#b45309" stroke="#78350f" stroke-width="2.5"/>' +
            '<path d="M30 58 C30 38 40 18 56 16 C64 15 78 24 90 58 Z" fill="#d97706" stroke="#78350f" stroke-width="2.5"/>' +
            '<path d="M30 55 C45 61 75 61 90 55 L90 50 C75 56 45 56 30 50 Z" fill="#10b981" stroke="#047857" stroke-width="1.5"/>' +
            '<ellipse cx="60" cy="53" rx="6" ry="5" fill="#fbbf24" stroke="#d97706" stroke-width="1.5"/>' +
          '</svg>' +
        '</div>'
      );
    }
    if (accId === 'necklace' || accId === 'wand') {
      return (
        '<div class="pet-acc-overlay pos-necklace anim-equip">' +
          '<svg viewBox="0 0 120 60" xmlns="http://www.w3.org/2000/svg">' +
            '<path d="M22 10 Q60 36 98 10" fill="none" stroke="#f59e0b" stroke-linecap="round" stroke-width="3.5"/>' +
            '<circle cx="34" cy="17" r="3" fill="#fde047" stroke="#d97706" stroke-width="1"/>' +
            '<circle cx="86" cy="17" r="3" fill="#fde047" stroke="#d97706" stroke-width="1"/>' +
            '<g transform="translate(60, 35)">' +
              '<path d="M0 -14 L4 -4 L14 -3 L6 4 L8 14 L0 8 L-8 14 L-6 4 L-14 -3 L-4 -4 Z" fill="#fbbf24" stroke="#d97706" stroke-width="1.8"/>' +
              '<circle cx="0" cy="0" r="5.5" fill="#f43f5e" stroke="#ffe4e6" stroke-width="1.2"/>' +
            '</g>' +
          '</svg>' +
        '</div>'
      );
    }
    return '';
  }

  SemApp.mascots = {
    surfingBoxMonster: surfingBoxMonster,
    orangeRoundMonster: orangeRoundMonster,
    abacusCardArt: abacusCardArt,
    railIconArt: railIconArt,
    soccerFieldSVG: soccerFieldSVG,
    petAccessorySVG: petAccessorySVG
  };
})(window);
