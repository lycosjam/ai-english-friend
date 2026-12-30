/* =========================================================
   js/myth3d/hero-palettes.js · 27종 의상 팔레트 · 영웅별 헤어/앞머리/눈매 매칭
   ========================================================= */

/* ===================== 3. 의상 팔레트 (27종) ===================== */
export const OUTFIT_STYLES = {
  armor_trainee:      { body: 0xF7DC9C, sleeve: 0xF4C86A, trim: 0xB45309, pants: 0x92400E, boot: 0x9A5016, cape: null,     emblem: 0xFACC15, metal: 0.14, rough: 0.56, pauldron: false, soccer: false },
  armor_youth_soccer: { body: 0x38BDF8, sleeve: 0x0EA5E9, trim: 0xFFFFFF, pants: 0xF8FAFC, boot: 0x1E293B, cape: null,     emblem: 0xFACC15, metal: 0.12, rough: 0.44, pauldron: false, soccer: true  },
  armor_bronze:       { body: 0xE08A1E, sleeve: 0xB45309, trim: 0xFEF08A, pants: 0xB91C1C, boot: 0x78350F, cape: 0xDC2626, emblem: 0xFEF08A, metal: 0.52, rough: 0.34, pauldron: true,  soccer: false },
  armor_hermes:       { body: 0xF0FDFA, sleeve: 0x2DD4BF, trim: 0x0EA5E9, pants: 0x0F766E, boot: 0xF59E0B, cape: 0x38BDF8, emblem: 0xFACC15, metal: 0.28, rough: 0.38, pauldron: false, soccer: false },
  armor_fire_soccer:  { body: 0xEF4444, sleeve: 0xDC2626, trim: 0xFACC15, pants: 0x1E293B, boot: 0xB91C1C, cape: null,     emblem: 0xFEF08A, metal: 0.18, rough: 0.42, pauldron: false, soccer: true  },
  armor_artemis:      { body: 0x14B8A6, sleeve: 0x0F766E, trim: 0xE2E8F0, pants: 0x1E1B4B, boot: 0x312E81, cape: 0x0D9488, emblem: 0xFEF08A, metal: 0.24, rough: 0.45, pauldron: false, soccer: false },
  armor_hephaestus:   { body: 0x475569, sleeve: 0x334155, trim: 0xF97316, pants: 0x1E293B, boot: 0x7C2D12, cape: null,     emblem: 0xFACC15, metal: 0.62, rough: 0.34, pauldron: true,  soccer: false },
  armor_eros:         { body: 0xFFF1F2, sleeve: 0xFBCFE8, trim: 0xFACC15, pants: 0xF472B6, boot: 0xEC4899, cape: 0xF9A8D4, emblem: 0xFB7185, metal: 0.22, rough: 0.34, pauldron: false, soccer: false },
  armor_poseidon:     { body: 0x06B6D4, sleeve: 0x0284C7, trim: 0xFACC15, pants: 0x0369A1, boot: 0xF59E0B, cape: 0x0284C7, emblem: 0x67E8F9, metal: 0.48, rough: 0.28, pauldron: true,  soccer: false },
  armor_athena:       { body: 0xFFFFFF, sleeve: 0xE0F2FE, trim: 0xFACC15, pants: 0x2563EB, boot: 0xD97706, cape: 0x2563EB, emblem: 0x38BDF8, metal: 0.45, rough: 0.28, pauldron: true,  soccer: false },
  armor_heracles:     { body: 0xFACC15, sleeve: 0xEAB308, trim: 0x92400E, pants: 0x78350F, boot: 0xB45309, cape: 0xD97706, emblem: 0xFEF08A, metal: 0.56, rough: 0.30, pauldron: true,  soccer: false },
  armor_ares:         { body: 0x991B1B, sleeve: 0x450A0A, trim: 0xF59E0B, pants: 0x1E293B, boot: 0x7F1D1D, cape: 0xDC2626, emblem: 0xF97316, metal: 0.64, rough: 0.30, pauldron: true,  soccer: false },
  armor_champ_soccer: { body: 0x1E3A8A, sleeve: 0x1D4ED8, trim: 0xFACC15, pants: 0x0F172A, boot: 0xF59E0B, cape: 0xFACC15, emblem: 0xFEF08A, metal: 0.38, rough: 0.32, pauldron: false, soccer: true  },
  armor_zeus:         { body: 0xFFFBEB, sleeve: 0xFEF3C7, trim: 0xFACC15, pants: 0x1D4ED8, boot: 0xF59E0B, cape: 0x2563EB, emblem: 0x38BDF8, metal: 0.54, rough: 0.25, pauldron: true,  soccer: false },
  armor_hades:        { body: 0x1E1B4B, sleeve: 0x312E81, trim: 0xA855F7, pants: 0x0F172A, boot: 0x4C1D95, cape: 0x4C1D95, emblem: 0x38BDF8, metal: 0.58, rough: 0.26, pauldron: true,  soccer: false },
  armor_lubu:         { body: 0xDC2626, sleeve: 0x991B1B, trim: 0xFACC15, pants: 0x1E293B, boot: 0x7F1D1D, cape: 0xB91C1C, emblem: 0xF59E0B, metal: 0.65, rough: 0.28, pauldron: true,  soccer: false },
  armor_guanyu:       { body: 0x047857, sleeve: 0x065F46, trim: 0xFACC15, pants: 0x1E293B, boot: 0x064E3B, cape: 0x059669, emblem: 0x34D399, metal: 0.56, rough: 0.28, pauldron: true,  soccer: false },
  armor_liubei:       { body: 0xB91C1C, sleeve: 0x991B1B, trim: 0xFACC15, pants: 0x78350F, boot: 0x92400E, cape: 0xFACC15, emblem: 0xFEF08A, metal: 0.48, rough: 0.30, pauldron: true,  soccer: false },
  armor_zhangfei:     { body: 0x1E293B, sleeve: 0x0F172A, trim: 0xF59E0B, pants: 0x1E293B, boot: 0x451A03, cape: 0x7F1D1D, emblem: 0xF97316, metal: 0.68, rough: 0.30, pauldron: true,  soccer: false },
  armor_zhaoyun:      { body: 0xF8FAFC, sleeve: 0xE2E8F0, trim: 0x38BDF8, pants: 0x0284C7, boot: 0xCBD5E1, cape: 0x0EA5E9, emblem: 0x38BDF8, metal: 0.62, rough: 0.24, pauldron: true,  soccer: false },
  armor_huangzhong:   { body: 0xD97706, sleeve: 0x92400E, trim: 0xFACC15, pants: 0x78350F, boot: 0x451A03, cape: 0xB45309, emblem: 0xF59E0B, metal: 0.34, rough: 0.46, pauldron: false, soccer: false },
  armor_zhugeliang:   { body: 0xFFFFFF, sleeve: 0xE0F2FE, trim: 0x0284C7, pants: 0x1E293B, boot: 0x0F172A, cape: 0x38BDF8, emblem: 0xFACC15, metal: 0.16, rough: 0.42, pauldron: false, soccer: false },
  armor_caocao:       { body: 0x1E1B4B, sleeve: 0x312E81, trim: 0xFACC15, pants: 0x0F172A, boot: 0x312E81, cape: 0x6D28D9, emblem: 0xA855F7, metal: 0.62, rough: 0.26, pauldron: true,  soccer: false },
  armor_xiahoudun:    { body: 0x334155, sleeve: 0x1E293B, trim: 0xDC2626, pants: 0x0F172A, boot: 0x1E293B, cape: 0x991B1B, emblem: 0xEF4444, metal: 0.72, rough: 0.28, pauldron: true,  soccer: false },
  armor_machao:       { body: 0x0284C7, sleeve: 0xE2E8F0, trim: 0xFACC15, pants: 0x1E3A8A, boot: 0xCBD5E1, cape: 0xE2E8F0, emblem: 0x38BDF8, metal: 0.64, rough: 0.24, pauldron: true,  soccer: false },
  armor_xuzhu:        { body: 0xB45309, sleeve: 0xF2C195, trim: 0x78350F, pants: 0x451A03, boot: 0x78350F, cape: null,     emblem: 0xFACC15, metal: 0.32, rough: 0.54, pauldron: false, soccer: false },
  armor_zhouyu:       { body: 0xDC2626, sleeve: 0xB91C1C, trim: 0xFACC15, pants: 0xFFFBEB, boot: 0x991B1B, cape: 0xF97316, emblem: 0xFEF08A, metal: 0.42, rough: 0.30, pauldron: true,  soccer: false }
};

/* ===================== 4. 영웅별 20종 헤어 + 6종 앞머리 + 5종 눈매 매칭 ===================== */
export const HERO_STYLE_MAP = {
  // 그리스 신화 주요 영웅
  apollo_kid:  { hair: 1,  bang: 'm_spike',    eye: 'playful' },
  hermes:      { hair: 2,  bang: 'asymmetric', eye: 'playful' },
  eros:        { hair: 3,  bang: 'curly',      eye: 'playful' },
  theseus:     { hair: 4,  bang: 'curtain',    eye: 'hero' },
  hades:       { hair: 5,  bang: 'slickback',  eye: 'king' },
  hephaestus:  { hair: 6,  bang: 'm_spike',    eye: 'general' },
  nike:        { hair: 7,  bang: 'fullbang',   eye: 'playful' },
  aphrodite:   { hair: 14, bang: 'curtain',    eye: 'cool' },
  athena:      { hair: 13, bang: 'fullbang',   eye: 'cool' },
  artemis:     { hair: 11, bang: 'asymmetric', eye: 'cool' },
  hera:        { hair: 19, bang: 'curtain',    eye: 'cool' },
  zeus:        { hair: 18, bang: 'm_spike',    eye: 'king' },
  poseidon:    { hair: 9,  bang: 'curly',      eye: 'king' },
  heracles:    { hair: 1,  bang: 'm_spike',    eye: 'hero' },
  apollon:     { hair: 18, bang: 'm_spike',    eye: 'hero' },
  achilles:    { hair: 20, bang: 'asymmetric', eye: 'hero' },
  ares:        { hair: 5,  bang: 'm_spike',    eye: 'hero' },
  perseus:     { hair: 2,  bang: 'asymmetric', eye: 'king' },
  odysseus:    { hair: 6,  bang: 'curtain',    eye: 'king' },

  // 삼국지 주요 영웅
  lubu:        { hair: 16, bang: 'slickback',  eye: 'king' },
  guanyu:      { hair: 16, bang: 'slickback',  eye: 'general' },
  liubei:      { hair: 4,  bang: 'curtain',    eye: 'king' },
  zhangfei:    { hair: 5,  bang: 'm_spike',    eye: 'general' },
  zhaoyun:     { hair: 11, bang: 'asymmetric', eye: 'king' },
  huangzhong:  { hair: 16, bang: 'slickback',  eye: 'general' },
  zhugeliang:  { hair: 8,  bang: 'curtain',    eye: 'cool' },
  caocao:      { hair: 5,  bang: 'slickback',  eye: 'king' },
  xiahoudun:   { hair: 2,  bang: 'asymmetric', eye: 'king' },
  machao:      { hair: 20, bang: 'asymmetric', eye: 'king' },
  xuzhu:       { hair: 1,  bang: 'slickback',  eye: 'general' },
  zhouyu:      { hair: 8,  bang: 'curtain',    eye: 'cool' },

  // 그리스 추가 영웅
  icarus:      { hair: 2,  bang: 'asymmetric', eye: 'playful' },
  daedalus:    { hair: 9,  bang: 'curly',      eye: 'general' },
  orpheus:     { hair: 10, bang: 'curtain',    eye: 'playful' },
  paris:       { hair: 4,  bang: 'curtain',    eye: 'playful' },
  andromeda:   { hair: 12, bang: 'fullbang',   eye: 'cool' },
  ariadne:     { hair: 15, bang: 'curtain',    eye: 'cool' },
  midas:       { hair: 4,  bang: 'slickback',  eye: 'king' },
  patroclus:   { hair: 4,  bang: 'curtain',    eye: 'playful' },
  diomedes:    { hair: 1,  bang: 'm_spike',    eye: 'hero' },
  cassandra:   { hair: 14, bang: 'fullbang',   eye: 'cool' },
  penelope:    { hair: 19, bang: 'curtain',    eye: 'cool' },
  narcissus:   { hair: 10, bang: 'curtain',    eye: 'playful' },
  phaethon:    { hair: 18, bang: 'm_spike',    eye: 'hero' },
  atalanta:    { hair: 11, bang: 'asymmetric', eye: 'cool' },
  hippolyta:   { hair: 17, bang: 'fullbang',   eye: 'cool' },
  jason:       { hair: 2,  bang: 'asymmetric', eye: 'king' },
  hector:      { hair: 6,  bang: 'slickback',  eye: 'general' },
  bellerophon: { hair: 11, bang: 'asymmetric', eye: 'king' },
  ajax:        { hair: 5,  bang: 'slickback',  eye: 'general' },
  aeneas:      { hair: 20, bang: 'curtain',    eye: 'king' },

  // 삼국지 추가 영웅
  guanping:    { hair: 16, bang: 'm_spike',    eye: 'hero' },
  zhoucang:    { hair: 5,  bang: 'slickback',  eye: 'general' },
  liaohua:     { hair: 6,  bang: 'm_spike',    eye: 'general' },
  masu:        { hair: 8,  bang: 'curtain',    eye: 'cool' },
  yanyan:      { hair: 16, bang: 'slickback',  eye: 'general' },
  yuejin:      { hair: 1,  bang: 'm_spike',    eye: 'hero' },
  lidian:      { hair: 4,  bang: 'curtain',    eye: 'cool' },
  yujin:       { hair: 4,  bang: 'slickback',  eye: 'general' },
  lingtong:    { hair: 20, bang: 'asymmetric', eye: 'hero' },
  chengpu:     { hair: 16, bang: 'slickback',  eye: 'general' },
  xusheng:     { hair: 6,  bang: 'curtain',    eye: 'general' },
  dingfeng:    { hair: 2,  bang: 'asymmetric', eye: 'general' },
  gaoshun:     { hair: 5,  bang: 'slickback',  eye: 'king' },
  huaxiong:    { hair: 5,  bang: 'm_spike',    eye: 'general' },
  wenchou:     { hair: 18, bang: 'm_spike',    eye: 'general' },
  weiyan:      { hair: 6,  bang: 'asymmetric', eye: 'king' },
  jiangwei:    { hair: 11, bang: 'curtain',    eye: 'hero' },
  pangde:      { hair: 20, bang: 'slickback',  eye: 'king' },
  ganning:     { hair: 18, bang: 'm_spike',    eye: 'hero' },
  lumeng:      { hair: 4,  bang: 'curtain',    eye: 'cool' }
};

export function getHeroStyleSpec(hero) {
  const id = (hero && hero.id) || 'apollo_kid';
  if (HERO_STYLE_MAP[id]) return HERO_STYLE_MAP[id];
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  const eyes = ['hero', 'cool', 'playful', 'king', 'general'];
  const bangs = ['curtain', 'slickback', 'asymmetric', 'curly', 'fullbang', 'm_spike'];
  return { hair: (h % 20) + 1, bang: bangs[h % 6], eye: eyes[h % 5] };
}

