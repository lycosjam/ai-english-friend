/* =========================================================
   js/mascots.js · 토도수학풍 2D 플랫 벡터 마스코트 & 일러스트 (100% 인라인 SVG)
   ========================================================= */
(function (global) {
  'use strict';
  const MathApp = (global.MathApp = global.MathApp || {});

  function surfingBoxMonster() {
    return (
      '<svg viewBox="0 0 260 175" xmlns="http://www.w3.org/2000/svg" class="tm-hero-art" aria-hidden="true">' +
        '<path d="M130 48 Q130 34 146 34 Q152 18 170 20 Q186 20 190 34 Q204 35 204 48 Z" fill="#FFFFFF" opacity="0.92"/>' +
        '<path d="M22 68 Q22 58 34 58 Q40 48 52 50 Q62 52 64 60 Q72 62 72 68 Z" fill="#FFFFFF" opacity="0.72"/>' +
        '<ellipse cx="112" cy="148" rx="76" ry="12" fill="#0284C7" opacity="0.28"/>' +
        '<path d="M22 152 Q52 138 82 150 T142 150 T202 150" fill="none" stroke="#BAE6FD" stroke-width="4" stroke-linecap="round" opacity="0.75"/>' +
        '<g transform="rotate(-5 112 132)">' +
          '<ellipse cx="112" cy="134" rx="64" ry="13" fill="#E2E8F0" stroke="#1E293B" stroke-width="3"/>' +
          '<path d="M56 134 Q112 126 168 134" stroke="#10B981" stroke-width="5" stroke-linecap="round" fill="none"/>' +
          '<path d="M72 138 Q112 133 152 138" stroke="#EC4899" stroke-width="3" stroke-linecap="round" fill="none"/>' +
        '</g>' +
        '<g class="tm-bob">' +
          '<path d="M74 88 Q54 74 58 58" fill="none" stroke="#FACC15" stroke-width="11" stroke-linecap="round"/>' +
          '<path d="M150 88 Q174 80 184 66" fill="none" stroke="#FACC15" stroke-width="11" stroke-linecap="round"/>' +
          '<rect x="70" y="42" width="84" height="82" rx="22" fill="#FACC15" stroke="#1E293B" stroke-width="3"/>' +
          '<rect x="76" y="47" width="72" height="16" rx="8" fill="#FEF08A" opacity="0.55"/>' +
          '<ellipse cx="96" cy="74" rx="13" ry="11" fill="#FFFFFF" stroke="#1E293B" stroke-width="2.5"/>' +
          '<ellipse cx="128" cy="74" rx="13" ry="11" fill="#FFFFFF" stroke="#1E293B" stroke-width="2.5"/>' +
          '<circle cx="99" cy="74" r="4.5" fill="#1E293B"/>' +
          '<circle cx="131" cy="74" r="4.5" fill="#1E293B"/>' +
          '<path d="M90 95 Q112 110 134 95" fill="none" stroke="#1E293B" stroke-width="4" stroke-linecap="round"/>' +
          '<circle cx="82" cy="90" r="5" fill="#FB923C" opacity="0.55"/>' +
          '<circle cx="142" cy="90" r="5" fill="#FB923C" opacity="0.55"/>' +
          '<path d="M188 44 L193 56 L206 57 L196 65 L199 78 L188 71 L177 78 L180 65 L170 57 L183 56 Z" fill="#FDE047" stroke="#B45309" stroke-width="2.5" stroke-linejoin="round"/>' +
        '</g>' +
      '</svg>'
    );
  }

  function labMonsterArt() {
    return (
      '<svg viewBox="0 0 140 96" xmlns="http://www.w3.org/2000/svg" class="tm-sub-art" aria-hidden="true">' +
        '<rect x="86" y="16" width="32" height="32" rx="6" fill="#10B981" stroke="#FFFFFF" stroke-width="2.5"/>' +
        '<rect x="86" y="54" width="12" height="28" rx="4" fill="#60A5FA" stroke="#FFFFFF" stroke-width="2"/>' +
        '<rect x="104" y="66" width="14" height="16" rx="4" fill="#F472B6" stroke="#FFFFFF" stroke-width="2"/>' +
        '<g class="tm-bob">' +
          '<circle cx="46" cy="54" r="27" fill="#FB923C" stroke="#1E293B" stroke-width="2.8"/>' +
          '<circle cx="37" cy="48" r="6.5" fill="#FFFFFF"/><circle cx="55" cy="48" r="6.5" fill="#FFFFFF"/>' +
          '<circle cx="38" cy="48" r="3" fill="#1E293B"/><circle cx="56" cy="48" r="3" fill="#1E293B"/>' +
          '<path d="M36 62 Q46 70 56 62" fill="none" stroke="#1E293B" stroke-width="3" stroke-linecap="round"/>' +
        '</g>' +
      '</svg>'
    );
  }

  function mapBookArt() {
    return (
      '<svg viewBox="0 0 140 96" xmlns="http://www.w3.org/2000/svg" class="tm-sub-art" aria-hidden="true">' +
        '<rect x="16" y="20" width="50" height="58" rx="10" fill="#FFFFFF" stroke="#1E293B" stroke-width="2.5"/>' +
        '<rect x="64" y="20" width="50" height="58" rx="10" fill="#FEF3C7" stroke="#1E293B" stroke-width="2.5"/>' +
        '<line x1="26" y1="36" x2="54" y2="36" stroke="#10B981" stroke-width="4" stroke-linecap="round"/>' +
        '<line x1="26" y1="49" x2="50" y2="49" stroke="#3B82F6" stroke-width="4" stroke-linecap="round"/>' +
        '<line x1="26" y1="62" x2="46" y2="62" stroke="#EC4899" stroke-width="4" stroke-linecap="round"/>' +
        '<circle cx="89" cy="49" r="14" fill="#FACC15" stroke="#1E293B" stroke-width="2.2"/>' +
        '<text x="89" y="55" text-anchor="middle" font-size="14" font-weight="900" fill="#1E293B">6</text>' +
      '</svg>'
    );
  }

  function railIconArt(kind) {
    if (kind === 'concept') {
      return (
        '<svg viewBox="0 0 88 54" xmlns="http://www.w3.org/2000/svg" class="tm-rail-svg">' +
          '<rect x="14" y="8" width="60" height="38" rx="9" fill="#FEF3C7" stroke="#1E293B" stroke-width="2.2"/>' +
          '<polygon points="38,18 38,36 55,27" fill="#F59E0B" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>' +
        '</svg>'
      );
    }
    if (kind === 'lab') {
      return (
        '<svg viewBox="0 0 88 54" xmlns="http://www.w3.org/2000/svg" class="tm-rail-svg">' +
          '<rect x="12" y="12" width="26" height="26" rx="6" fill="#10B981" stroke="#1E293B" stroke-width="2"/>' +
          '<rect x="44" y="10" width="12" height="32" rx="4" fill="#3B82F6" stroke="#1E293B" stroke-width="2"/>' +
          '<rect x="62" y="26" width="14" height="16" rx="4" fill="#EC4899" stroke="#1E293B" stroke-width="2"/>' +
          '<text x="25" y="30" text-anchor="middle" font-size="11" font-weight="900" fill="#fff">100</text>' +
        '</svg>'
      );
    }
    if (kind === 'check') {
      return (
        '<svg viewBox="0 0 88 54" xmlns="http://www.w3.org/2000/svg" class="tm-rail-svg">' +
          '<circle cx="44" cy="27" r="20" fill="#22C55E" stroke="#1E293B" stroke-width="2.4"/>' +
          '<path d="M34 27 L41 34 L55 20" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>' +
        '</svg>'
      );
    }
    if (kind === 'apply') {
      return (
        '<svg viewBox="0 0 88 54" xmlns="http://www.w3.org/2000/svg" class="tm-rail-svg">' +
          '<polygon points="16,46 42,10 68,46" fill="#8B5CF6" stroke="#1E293B" stroke-width="2.2"/>' +
          '<polygon points="42,10 56,14 42,18" fill="#FACC15" stroke="#1E293B" stroke-width="1.6"/>' +
          '<circle cx="68" cy="15" r="8" fill="#F59E0B" stroke="#1E293B" stroke-width="1.8"/>' +
          '<text x="68" y="19" text-anchor="middle" font-size="10" font-weight="900" fill="#fff">★</text>' +
        '</svg>'
      );
    }
    return (
      '<svg viewBox="0 0 88 54" xmlns="http://www.w3.org/2000/svg" class="tm-rail-svg">' +
        '<rect x="20" y="7" width="38" height="42" rx="7" fill="#FFFFFF" stroke="#1E293B" stroke-width="2.4"/>' +
        '<line x1="28" y1="19" x2="50" y2="19" stroke="#CBD5E1" stroke-width="3" stroke-linecap="round"/>' +
        '<line x1="28" y1="28" x2="48" y2="28" stroke="#CBD5E1" stroke-width="3" stroke-linecap="round"/>' +
        '<circle cx="56" cy="36" r="12" fill="#EF4444" stroke="#FFFFFF" stroke-width="2"/>' +
        '<text x="56" y="40" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">!</text>' +
      '</svg>'
    );
  }

  function teacherBuddySVG(mood) {
    const face = mood === 'happy'
      ? '<path d="M23 36 Q32 45 41 36" fill="none" stroke="#1E293B" stroke-width="3" stroke-linecap="round"/>'
      : mood === 'think'
      ? '<line x1="25" y1="39" x2="39" y2="37" stroke="#1E293B" stroke-width="3" stroke-linecap="round"/>'
      : '<path d="M24 37 Q32 43 40 37" fill="none" stroke="#1E293B" stroke-width="3" stroke-linecap="round"/>';
    return (
      '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" class="buddy-svg" aria-hidden="true">' +
        '<rect x="8" y="8" width="48" height="48" rx="16" fill="#FACC15" stroke="#1E293B" stroke-width="3"/>' +
        '<circle cx="24" cy="26" r="6" fill="#FFFFFF" stroke="#1E293B" stroke-width="2"/>' +
        '<circle cx="40" cy="26" r="6" fill="#FFFFFF" stroke="#1E293B" stroke-width="2"/>' +
        '<circle cx="25" cy="26" r="2.6" fill="#1E293B"/>' +
        '<circle cx="41" cy="26" r="2.6" fill="#1E293B"/>' +
        face +
        '<circle cx="17" cy="34" r="3.5" fill="#FB923C" opacity="0.6"/>' +
        '<circle cx="47" cy="34" r="3.5" fill="#FB923C" opacity="0.6"/>' +
      '</svg>'
    );
  }

  MathApp.mascots = {
    surfingBoxMonster: surfingBoxMonster,
    labMonsterArt: labMonsterArt,
    mapBookArt: mapBookArt,
    railIconArt: railIconArt,
    teacherBuddySVG: teacherBuddySVG
  };
})(window);
