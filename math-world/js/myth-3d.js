/* =========================================================
   js/myth-3d.js · 올림포스 수학게임 3D 영웅 본체 전면 개편 (Cel Shading + Outlines)
   - 1번+5번 스타일: 3단계 셀 셰이딩(MeshToonMaterial) + 파츠별 맞춤 잉크 외곽선
   - 눈 모양 5종 분화: 열혈(hero) / 지혜(cool) / 장난(playful) / 신왕(king) / 장군(general)
   - 20종 개성 헤어 + 6종 앞머리 패턴 (그리스 신화 + 삼국지 전 영웅 자동 매칭)
   - 투구 · 갑옷 · 무기 벗기기 기능 내장 (홈 · 옷장 · 3D 월드맵 · 3D 배틀 100% 연동)
   - 기존 27종 의상 · 47종 투구(공룡/동물 포함) · 47종 무기(푸드 포함) · 오라 전체 유지
   - 모바일/태블릿 최적화 패치: 파츠 교체·뷰어 종료 시 GPU 지오메트리/재질 dispose + 60fps 제한
   ========================================================= */
import * as THREE from '../vendor/three.module.js';

const MythRPG = (window.MythRPG = window.MythRPG || {});
const activeViewers = new Set();
const activeRigs = new Set();
const UNEQUIP_KEY = 'olympus_3d_unequip_v1';

// 외부 구버전 패치(myth-3d-cel.js) 중복 실행 방지 플래그
MythRPG._nativeCel3D = true;
if (THREE.WebGLRenderer && THREE.WebGLRenderer.prototype) THREE.WebGLRenderer.prototype._celPatched = true;

/* ===================== 1. 벗기기 상태 관리 (홈·옷장·월드맵·배틀 동기화) ===================== */
function loadUnequipState() {
  try {
    const raw = window.localStorage.getItem(UNEQUIP_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return { helmet: !!p.helmet, outfit: !!p.outfit, weapon: !!p.weapon };
    }
  } catch (_) {}
  return { helmet: false, outfit: false, weapon: false };
}

let unequipState = loadUnequipState();

function saveUnequipState() {
  try {
    window.localStorage.setItem(UNEQUIP_KEY, JSON.stringify(unequipState));
  } catch (_) {}
}

function broadcastUnequipChange() {
  saveUnequipState();
  syncAllUnequipBars();
  window.dispatchEvent(new CustomEvent('myth3d:unequip-changed', { detail: Object.assign({}, unequipState) }));
}

window.addEventListener('myth3d:unequip-changed', () => {
  unequipState = loadUnequipState();
  syncAllUnequipBars();
  for (const rig of activeRigs) {
    if (rig && rig.lastEquipped) {
      rig.applyEquipped(rig.lastEquipped, null);
    }
  }
});

/* ===================== 2. 3단계 셀 셰이딩 재질 & 파츠별 맞춤 외곽선 ===================== */
function createCelGradientMap() {
  const data = new Uint8Array([
    126, 130, 152, 255, // 깔끔한 쿨톤 그림자
    214, 216, 224, 255, // 밝은 중간 톤
    255, 255, 255, 255  // 선명한 하이라이트
  ]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

const CEL_GRADIENT = createCelGradientMap();
const OUTLINE_MAT = new THREE.MeshBasicMaterial({
  color: 0x1A1829,
  side: THREE.BackSide
});
CEL_GRADIENT.userData = { _sharedTex: true };
OUTLINE_MAT.userData = { _sharedMat: true };

const IS_MOBILE_3D = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '') || (navigator.maxTouchPoints > 1);
const VIEWER_PARTICLE_GEO = new THREE.OctahedronGeometry(0.075, 0);
VIEWER_PARTICLE_GEO.userData = { _sharedGeo: true };
const viewerParticleMatCache = {};

function mat(color, opts = {}) {
  return new THREE.MeshToonMaterial({
    color,
    gradientMap: CEL_GRADIENT,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: (opts.emissiveIntensity ?? 0) * 0.72,
    transparent: !!opts.transparent,
    opacity: opts.opacity ?? 1,
    side: opts.doubleSide ? THREE.DoubleSide : THREE.FrontSide
  });
}

function getViewerParticleMat(colorHex) {
  if (!viewerParticleMatCache[colorHex]) {
    const m = mat(colorHex, { emissive: colorHex, emissiveIntensity: 0.85 });
    m.userData._sharedMat = true;
    viewerParticleMatCache[colorHex] = m;
  }
  return viewerParticleMatCache[colorHex];
}

function disposeSubtree(root) {
  if (!root) return;
  const seenGeo = new Set();
  const seenMat = new Set();
  root.traverse((obj) => {
    if (obj.geometry && !(obj.geometry.userData && obj.geometry.userData._sharedGeo) && !seenGeo.has(obj.geometry)) {
      seenGeo.add(obj.geometry);
      try { obj.geometry.dispose(); } catch (_) {}
    }
    const mats = Array.isArray(obj.material) ? obj.material : (obj.material ? [obj.material] : []);
    for (const m of mats) {
      if (!m || m === OUTLINE_MAT || (m.userData && m.userData._sharedMat) || seenMat.has(m)) continue;
      seenMat.add(m);
      if (m.map && m.map !== CEL_GRADIENT && !(m.map.userData && m.map.userData._sharedTex)) {
        try { m.map.dispose(); } catch (_) {}
      }
      try { m.dispose(); } catch (_) {}
    }
  });
}

function clearAndDisposeGroup(group) {
  if (!group) return;
  disposeSubtree(group);
  group.clear();
}

function addOutline(mesh, scale = 1.052) {
  if (!mesh || !mesh.geometry || mesh.userData._hasOutline || mesh.userData._noOutline) return;
  const out = new THREE.Mesh(mesh.geometry, OUTLINE_MAT);
  out.name = '_CelOutline';
  out.scale.setScalar(scale);
  out.userData._isOutline = true;
  mesh.add(out);
  mesh.userData._hasOutline = true;
}

function applyGroupOutlines(group, scale = 1.045, minRadius = 0.085) {
  if (!group) return;
  const targets = [];
  group.traverse((obj) => {
    if (!obj.isMesh || obj.userData._isOutline || obj.userData._hasOutline || obj.userData._noOutline) return;
    const m = obj.material;
    if (!m) return;
    if (m.transparent && m.opacity < 0.95) return;
    if (m.side === THREE.DoubleSide) return;
    if (m.emissiveIntensity && m.emissiveIntensity >= 0.45) return;
    const gType = obj.geometry && obj.geometry.type;
    if (gType === 'PlaneGeometry' || gType === 'CircleGeometry' || gType === 'RingGeometry') return;
    if (obj.geometry && !obj.geometry.boundingSphere) obj.geometry.computeBoundingSphere();
    const r = (obj.geometry && obj.geometry.boundingSphere) ? obj.geometry.boundingSphere.radius : 0.2;
    if (r >= minRadius) targets.push(obj);
  });
  targets.forEach((m) => addOutline(m, scale));
}

function colorNum(hexStr, fallback) {
  if (typeof hexStr === 'number') return hexStr;
  if (typeof hexStr === 'string' && hexStr.startsWith('#')) {
    return parseInt(hexStr.slice(1), 16);
  }
  return fallback;
}

/* ===================== 3. 의상 팔레트 (27종) ===================== */
const OUTFIT_STYLES = {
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
const HERO_STYLE_MAP = {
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

function getHeroStyleSpec(hero) {
  const id = (hero && hero.id) || 'apollo_kid';
  if (HERO_STYLE_MAP[id]) return HERO_STYLE_MAP[id];
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  const eyes = ['hero', 'cool', 'playful', 'king', 'general'];
  const bangs = ['curtain', 'slickback', 'asymmetric', 'curly', 'fullbang', 'm_spike'];
  return { hair: (h % 20) + 1, bang: bangs[h % 6], eye: eyes[h % 5] };
}

/* ===================== 5. 눈 모양 5종 빌더 (눈 깜빡임 유지 + 눈썹 겹침 없음) ===================== */
function buildEyeOpenGroup5(side, eyeType, irisMat) {
  const openGrp = new THREE.Group();
  const pupilM = new THREE.MeshBasicMaterial({ color: 0x161424 });
  const whiteM = new THREE.MeshBasicMaterial({ color: 0xFFFFFF });
  const lashM = new THREE.MeshBasicMaterial({ color: 0x1A1829 });

  if (eyeType === 'hero') {
    const base = new THREE.Mesh(new THREE.SphereGeometry(0.126, 20, 16), pupilM);
    base.scale.set(0.86, 1.12, 0.30);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 14), irisMat);
    iris.scale.set(0.84, 0.88, 0.28);
    iris.position.set(0, -0.024, 0.015);
    const hl1 = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 10), whiteM);
    hl1.position.set(-0.030, 0.048, 0.039);
    const hl2 = new THREE.Mesh(new THREE.SphereGeometry(0.019, 8, 8), whiteM);
    hl2.position.set(0.032, -0.042, 0.037);
    const lash = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.032, 0.028), lashM);
    lash.position.set(0, 0.115, 0.022);
    lash.rotation.z = side * 0.14;
    openGrp.add(base, iris, hl1, hl2, lash);
  } else if (eyeType === 'cool') {
    const base = new THREE.Mesh(new THREE.SphereGeometry(0.122, 20, 16), pupilM);
    base.scale.set(1.08, 0.86, 0.28);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.090, 16, 14), irisMat);
    iris.scale.set(0.96, 0.78, 0.26);
    iris.position.set(0, -0.016, 0.015);
    const hl1 = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 10), whiteM);
    hl1.position.set(-0.038, 0.032, 0.037);
    const lash = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.018, 8, 18, Math.PI * 0.86), lashM);
    lash.position.set(0, 0.022, 0.019);
    lash.rotation.z = Math.PI * 0.07;
    const wing = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.088, 5), lashM);
    wing.position.set(side * 0.132, 0.052, 0.015);
    wing.rotation.z = -side * 1.15;
    openGrp.add(base, iris, hl1, lash, wing);
  } else if (eyeType === 'playful') {
    const base = new THREE.Mesh(new THREE.SphereGeometry(0.136, 20, 16), pupilM);
    base.scale.set(0.96, 1.10, 0.30);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.105, 16, 14), irisMat);
    iris.scale.set(0.92, 0.92, 0.28);
    iris.position.set(0, -0.022, 0.015);
    const hl1 = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), whiteM);
    hl1.position.set(-0.035, 0.050, 0.041);
    const hl2 = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), whiteM);
    hl2.position.set(0.040, -0.042, 0.039);
    const hl3 = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), whiteM);
    hl3.position.set(0.036, 0.044, 0.039);
    openGrp.add(base, iris, hl1, hl2, hl3);
  } else if (eyeType === 'king') {
    const base = new THREE.Mesh(new THREE.SphereGeometry(0.124, 20, 16), pupilM);
    base.scale.set(1.04, 0.78, 0.28);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.082, 16, 14), irisMat);
    iris.scale.set(0.90, 0.74, 0.26);
    iris.position.set(0, -0.010, 0.017);
    const hl1 = new THREE.Mesh(new THREE.SphereGeometry(0.030, 10, 10), whiteM);
    hl1.position.set(-0.030, 0.024, 0.037);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.044, 0.032), lashM);
    lid.position.set(0, 0.082, 0.024);
    lid.rotation.z = -side * 0.14;
    openGrp.add(base, iris, hl1, lid);
  } else {
    const base = new THREE.Mesh(new THREE.SphereGeometry(0.118, 18, 14), pupilM);
    base.scale.set(0.92, 0.94, 0.28);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.084, 14, 12), irisMat);
    iris.scale.set(0.88, 0.88, 0.26);
    iris.position.set(0, -0.014, 0.017);
    const hl1 = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), whiteM);
    hl1.position.set(-0.026, 0.036, 0.037);
    const browBar = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.046, 0.032), lashM);
    browBar.position.set(0, 0.098, 0.024);
    browBar.rotation.z = -side * 0.18;
    openGrp.add(base, iris, hl1, browBar);
  }

  return openGrp;
}

/* ===================== 6. 20종 개성 헤어 + 6종 앞머리 빌더 ===================== */
function buildHair3D(hero, hasDomeHelmet) {
  const g = new THREE.Group();
  g.name = 'CuteHair3D';

  const spec = getHeroStyleSpec(hero);
  const styleNum = spec.hair;
  const bangType = spec.bang;

  const hColor = colorNum(hero && hero.hair, 0xA85B2A);
  const hShade = colorNum(hero && hero.hairShade, 0x7C3F19);
  const hairM = mat(hColor);
  const shadeM = mat(hShade);
  const bandM = mat(0xFACC15);
  const redRibbonM = mat(0xEF4444);

  const addPart = (geo, material, pos, rot, scl, outline = true) => {
    const m = new THREE.Mesh(geo, material);
    if (pos) m.position.set(pos[0], pos[1], pos[2]);
    if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
    if (scl) m.scale.set(scl[0], scl[1], scl[2]);
    if (outline) addOutline(m, 1.052);
    g.add(m);
    return m;
  };

  // 1) 정수리 & 뒤통수 헤어 캡
  addPart(new THREE.SphereGeometry(0.59, 26, 18, 0, Math.PI * 2, 0, Math.PI * 0.37), hairM, [0, 0.52, -0.02], null, [1.10, 1.02, 1.06], true);
  addPart(new THREE.SphereGeometry(0.576, 24, 18, Math.PI * 0.88, Math.PI * 1.24, Math.PI * 0.15, Math.PI * 0.55), hairM, [0, 0.50, -0.02], null, [1.09, 0.98, 1.06], true);

  // 2) 6종 앞머리 패턴 (정면 인상을 확실히 차별화!)
  if (bangType === 'curtain') {
    addPart(new THREE.CapsuleGeometry(0.102, 0.28, 8, 12), hairM, [-0.24, 0.77, 0.45], [0.22, 0.25, 0.42], [1.1, 1, 0.74]);
    addPart(new THREE.CapsuleGeometry(0.102, 0.28, 8, 12), hairM, [0.24, 0.77, 0.45], [0.22, -0.25, -0.42], [1.1, 1, 0.74]);
    addPart(new THREE.CapsuleGeometry(0.082, 0.24, 8, 10), shadeM, [-0.40, 0.66, 0.34], [0.15, 0.4, 0.25], [1, 1, 0.74]);
    addPart(new THREE.CapsuleGeometry(0.082, 0.24, 8, 10), shadeM, [0.40, 0.66, 0.34], [0.15, -0.4, -0.25], [1, 1, 0.74]);
  } else if (bangType === 'slickback') {
    for (let i = -2; i <= 2; i++) {
      addPart(new THREE.CapsuleGeometry(0.085, 0.24, 8, 10), i % 2 ? shadeM : hairM, [i * 0.14, 0.94 - Math.abs(i) * 0.04, 0.32 - Math.abs(i) * 0.05], [1.18, 0, -i * 0.12], [1.1, 1, 0.8]);
    }
  } else if (bangType === 'asymmetric') {
    addPart(new THREE.ConeGeometry(0.165, 0.46, 8), hairM, [-0.18, 0.72, 0.47], [0.24, 0, 0.56], [1.12, 1, 0.68]);
    addPart(new THREE.ConeGeometry(0.135, 0.36, 8), hairM, [0.06, 0.78, 0.49], [0.22, 0, 0.36], [1.05, 1, 0.68]);
    addPart(new THREE.ConeGeometry(0.115, 0.28, 8), shadeM, [0.30, 0.78, 0.42], [0.20, 0, -0.32], [1, 1, 0.70]);
  } else if (bangType === 'curly') {
    [
      [-0.32, 0.77, 0.42, 0.112], [-0.14, 0.82, 0.48, 0.122],
      [0.05, 0.81, 0.49, 0.118], [0.22, 0.80, 0.46, 0.112], [0.35, 0.74, 0.38, 0.102]
    ].forEach(([bx, by, bz, br], i) => {
      addPart(new THREE.SphereGeometry(br, 12, 10), i % 2 ? shadeM : hairM, [bx, by, bz]);
    });
  } else if (bangType === 'fullbang') {
    for (let i = -2; i <= 2; i++) {
      addPart(new THREE.BoxGeometry(0.162, 0.24, 0.105), hairM, [i * 0.135, 0.77, 0.48 - Math.abs(i) * 0.035], [0.18, -i * 0.22, 0]);
    }
  } else {
    addPart(new THREE.ConeGeometry(0.098, 0.32, 7), hairM, [0, 0.76, 0.50], [0.28, 0, Math.PI]);
    [-1, 1].forEach((s) => {
      addPart(new THREE.ConeGeometry(0.108, 0.30, 7), shadeM, [s * 0.24, 0.84, 0.44], [0.18, 0, -s * 0.65]);
      addPart(new THREE.ConeGeometry(0.092, 0.24, 7), hairM, [s * 0.38, 0.76, 0.36], [0.18, 0, -s * 0.92]);
    });
  }

  // 3) 20종 고유 헤어 실루엣 (투구 벗기면 전체 실루엣 100% 노출!)
  switch (styleNum) {
    case 1:
      [-1, 1].forEach((s) => {
        addPart(new THREE.ConeGeometry(0.15, 0.42, 7), hairM, [s * 0.56, 0.68, -0.02], [0, 0, -s * 0.95]);
        addPart(new THREE.ConeGeometry(0.13, 0.34, 7), shadeM, [s * 0.55, 0.44, -0.05], [0, 0, -s * 1.25]);
      });
      if (!hasDomeHelmet) {
        [-0.26, 0, 0.26].forEach((x, i) => {
          addPart(new THREE.ConeGeometry(0.16, 0.44 + (i === 1 ? 0.10 : 0), 7), hairM, [x, 1.14, 0.04], [0, 0, -x * 0.9]);
        });
      }
      break;
    case 2:
      for (let i = 0; i < 3; i++) {
        addPart(new THREE.ConeGeometry(0.14 - i * 0.015, 0.40, 8), i === 1 ? shadeM : hairM, [-0.56 - i * 0.05, 0.64 - i * 0.16, -0.04], [0, 0, 1.18 + i * 0.14]);
      }
      addPart(new THREE.CapsuleGeometry(0.09, 0.24, 8, 10), shadeM, [0.50, 0.44, 0.08], [0, 0, -0.14]);
      break;
    case 3:
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        if (hasDomeHelmet && Math.sin(a) > 0.3) continue;
        addPart(new THREE.SphereGeometry(0.18, 12, 10), i % 2 ? shadeM : hairM, [Math.cos(a) * 0.56, 0.56 + Math.sin(a) * 0.28, -0.04 + Math.sin(a * 2) * 0.12]);
      }
      break;
    case 4:
      [-1, 1].forEach((s) => {
        addPart(new THREE.CapsuleGeometry(0.09, 0.20, 8, 10), shadeM, [s * 0.51, 0.49, 0.12], [0, 0, -s * 0.08]);
      });
      if (!hasDomeHelmet) {
        addPart(new THREE.SphereGeometry(0.24, 14, 12), hairM, [-0.16, 1.02, 0.08], [0, 0, 0.25], [1.3, 0.72, 1.0]);
      }
      break;
    case 5:
      [-1, 1].forEach((s) => {
        [0.72, 0.46, 0.24].forEach((yy, i) => {
          addPart(new THREE.ConeGeometry(0.15, 0.42, 7), i % 2 ? shadeM : hairM, [s * 0.57, yy, -0.06], [-0.25, 0, -s * (0.95 + i * 0.2)]);
        });
      });
      if (!hasDomeHelmet) {
        [-0.24, 0, 0.24].forEach((x) => {
          addPart(new THREE.ConeGeometry(0.15, 0.42, 7), hairM, [x, 1.12, -0.08], [-0.55, 0, -x * 0.6]);
        });
      }
      break;
    case 6:
      [-1, 1].forEach((s) => {
        addPart(new THREE.ConeGeometry(0.14, 0.36, 8), hairM, [s * 0.54, 0.48, 0.02], [0, 0, -s * 1.15]);
        addPart(new THREE.ConeGeometry(0.14, 0.42, 8), shadeM, [s * 0.52, 0.18, -0.06], [0, 0, -s * 2.55]);
      });
      addPart(new THREE.CapsuleGeometry(0.38, 0.30, 8, 12), shadeM, [0, 0.16, -0.44], null, [1.2, 1, 0.55]);
      break;
    case 7:
      [-1, 1].forEach((s) => {
        addPart(new THREE.CapsuleGeometry(0.15, 0.36, 10, 12), hairM, [s * 0.50, 0.34, 0.04], [0, 0, -s * 0.12], [0.95, 1, 1.15]);
      });
      addPart(new THREE.SphereGeometry(0.46, 16, 12), shadeM, [0, 0.26, -0.36], null, [1.18, 1.0, 0.72]);
      break;
    case 8:
      [-1, 1].forEach((s) => {
        addPart(new THREE.CapsuleGeometry(0.115, 0.46, 8, 12), hairM, [s * 0.50, 0.22, 0.04], [0, 0, s * 0.06]);
      });
      addPart(new THREE.CapsuleGeometry(0.38, 0.34, 8, 12), shadeM, [0, 0.14, -0.44], null, [1.22, 1, 0.52]);
      if (!hasDomeHelmet) {
        addPart(new THREE.SphereGeometry(0.19, 14, 12), hairM, [0, 1.10, -0.10]);
        addPart(new THREE.TorusGeometry(0.18, 0.032, 8, 18), bandM, [0, 1.00, -0.10], [Math.PI / 2, 0, 0]);
      }
      break;
    case 9:
      [-1, 1].forEach((s) => {
        addPart(new THREE.SphereGeometry(0.17, 12, 10), hairM, [s * 0.54, 0.44, 0.02]);
        addPart(new THREE.SphereGeometry(0.16, 12, 10), shadeM, [s * 0.55, 0.22, -0.04]);
      });
      [-0.28, 0, 0.28].forEach((x) => {
        addPart(new THREE.SphereGeometry(0.18, 10, 10), shadeM, [x, 0.18, -0.44]);
      });
      break;
    case 10:
      [-1, 1].forEach((s) => {
        addPart(new THREE.SphereGeometry(0.20, 14, 12), hairM, [s * 0.51, 0.34, 0.02], [0, 0, -s * 0.18], [0.95, 1.38, 1.05]);
      });
      break;
    case 11:
      addPart(new THREE.SphereGeometry(0.12, 12, 10), redRibbonM, [0.46, 0.78, -0.24]);
      addPart(new THREE.CapsuleGeometry(0.16, 0.52, 10, 12), hairM, [0.66, 0.50, -0.34], [-0.15, 0, 0.38]);
      addPart(new THREE.ConeGeometry(0.15, 0.28, 8), shadeM, [0.78, 0.18, -0.38], [0, 0, Math.PI + 0.38]);
      break;
    case 12:
      [-1, 1].forEach((s) => {
        addPart(new THREE.SphereGeometry(0.10, 10, 10), bandM, [s * 0.56, 0.72, -0.06]);
        addPart(new THREE.CapsuleGeometry(0.135, 0.56, 10, 12), hairM, [s * 0.72, 0.36, -0.08], [0, 0, s * 0.24]);
      });
      break;
    case 13:
      [-1, 1].forEach((s) => {
        addPart(new THREE.CapsuleGeometry(0.11, 0.52, 8, 12), hairM, [s * 0.50, 0.20, 0.06], [0, 0, s * 0.04]);
      });
      addPart(new THREE.BoxGeometry(0.96, 0.76, 0.24), shadeM, [0, 0.14, -0.44]);
      break;
    case 14:
      [-1, 1].forEach((s) => {
        addPart(new THREE.SphereGeometry(0.175, 12, 10), hairM, [s * 0.53, 0.38, 0.04]);
        addPart(new THREE.SphereGeometry(0.17, 12, 10), shadeM, [s * 0.56, 0.16, -0.02]);
        addPart(new THREE.SphereGeometry(0.15, 12, 10), hairM, [s * 0.52, -0.04, -0.06]);
      });
      addPart(new THREE.CapsuleGeometry(0.42, 0.42, 10, 12), shadeM, [0, 0.12, -0.45], null, [1.24, 1, 0.56]);
      break;
    case 15:
      for (let i = 0; i < 4; i++) {
        addPart(new THREE.SphereGeometry(0.115 - i * 0.01, 10, 10), i % 2 ? shadeM : hairM, [-0.52 + i * 0.04, 0.34 - i * 0.15, 0.14 + i * 0.04]);
      }
      addPart(new THREE.SphereGeometry(0.065, 8, 8), bandM, [-0.36, -0.18, 0.28]);
      break;
    case 16:
      if (!hasDomeHelmet) {
        addPart(new THREE.SphereGeometry(0.22, 14, 12), hairM, [0, 1.14, -0.04]);
        addPart(new THREE.TorusGeometry(0.18, 0.036, 8, 18), redRibbonM, [0, 1.02, -0.04], [Math.PI / 2, 0, 0]);
        addPart(new THREE.CapsuleGeometry(0.042, 0.24, 6, 8), redRibbonM, [0.24, 0.98, -0.06], [0, 0, -0.65]);
      }
      break;
    case 17:
      if (!hasDomeHelmet) {
        [-1, 1].forEach((s) => {
          addPart(new THREE.SphereGeometry(0.21, 14, 12), hairM, [s * 0.46, 0.98, -0.02]);
          addPart(new THREE.TorusGeometry(0.17, 0.03, 8, 16), bandM, [s * 0.40, 0.92, -0.02], [0, s * 0.5, s * 0.65]);
        });
      }
      break;
    case 18:
      [-1, 1].forEach((s) => {
        addPart(new THREE.ConeGeometry(0.14, 0.44, 6), hairM, [s * 0.54, 0.72, -0.02], [0, 0, -s * 0.78]);
      });
      if (!hasDomeHelmet) {
        [-0.30, -0.10, 0.10, 0.30].forEach((x, i) => {
          addPart(new THREE.ConeGeometry(0.14, 0.46 + (i === 1 || i === 2 ? 0.12 : 0), 6), i % 2 ? hairM : shadeM, [x, 1.18, 0.04], [0, 0, -x * 0.95]);
        });
      }
      break;
    case 19:
      if (!hasDomeHelmet) {
        addPart(new THREE.TorusGeometry(0.38, 0.11, 10, 22), hairM, [0, 1.02, 0.02], [Math.PI / 2 - 0.18, 0, 0]);
        addPart(new THREE.SphereGeometry(0.26, 14, 12), shadeM, [0, 1.08, -0.06], null, [1.1, 0.75, 1.0]);
      }
      break;
    case 20:
    default:
      addPart(new THREE.SphereGeometry(0.11, 10, 10), bandM, [0.36, 0.34, -0.48]);
      addPart(new THREE.CapsuleGeometry(0.15, 0.54, 10, 12), hairM, [0.46, 0.06, -0.58], [-0.25, 0, 0.25]);
      break;
  }

  return g;
}

/* ===================== 7. 영웅 얼굴 개성 (눈썹 위치 보정 + 수염 + 포인트 마크) ===================== */
function buildHeroFaceFeatures3D(hero) {
  const g = new THREE.Group();
  g.name = 'HeroFaceFeatures3D';
  const id = (hero && hero.id) || 'apollo_kid';
  const hColor = colorNum(hero && hero.hair, 0x5C3A21);
  const hShade = colorNum(hero && hero.hairShade, 0x3B2314);
  const browColor = id === 'zeus' ? 0xF1F5F9 : (id === 'apollon' || id === 'eros' ? 0xCA8A04 : hShade);
  const browM = new THREE.MeshBasicMaterial({ color: browColor });

  let browTilt = 0.06;
  let browThick = 0.020;
  let browLen = 0.105;
  let browY = 0.656;

  if (id === 'heracles' || id === 'achilles' || id === 'hephaestus' || id === 'ares' || id === 'zhangfei') {
    browTilt = id === 'ares' ? -0.22 : -0.16;
    browThick = 0.028;
    browLen = 0.125;
    browY = 0.650;
  } else if (id === 'zeus' || id === 'poseidon' || id === 'hades' || id === 'lubu' || id === 'caocao') {
    browTilt = id === 'hades' ? -0.15 : -0.08;
    browThick = 0.030;
    browLen = 0.130;
    browY = 0.658;
  } else if (id === 'athena' || id === 'artemis' || id === 'aphrodite' || id === 'hera' || id === 'nike') {
    browTilt = 0.13;
    browThick = 0.015;
    browLen = 0.108;
    browY = 0.664;
  } else if (id === 'perseus' || id === 'odysseus' || id === 'theseus') {
    browTilt = -0.10;
    browThick = 0.022;
    browLen = 0.115;
  }

  [-1, 1].forEach((s) => {
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(browThick, browLen, 6, 10), browM);
    brow.position.set(s * 0.215, browY, 0.490);
    brow.rotation.z = Math.PI / 2 + s * browTilt;
    brow.rotation.y = s * 0.26;
    brow.userData._noOutline = true;
    g.add(brow);
  });

  if (id === 'zeus') {
    const cloudBeardM = mat(0xF8FAFC, { emissive: 0xE0F2FE, emissiveIntensity: 0.12 });
    [-1, 1].forEach((s) => {
      const must = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 10), cloudBeardM);
      must.scale.set(1.35, 0.65, 0.58);
      must.position.set(s * 0.10, 0.40, 0.535);
      must.rotation.z = -s * 0.25;
      g.add(must);
    });
    [[0, 0.145, 0.445, 0.155], [-0.15, 0.205, 0.425, 0.125], [0.15, 0.205, 0.425, 0.125], [0, 0.085, 0.415, 0.115]].forEach(([bx, by, bz, r]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), cloudBeardM);
      puff.scale.set(1.12, 0.92, 0.62);
      puff.position.set(bx, by, bz);
      g.add(puff);
    });
  } else if (id === 'poseidon') {
    const seaBeardM = mat(hColor);
    const seaShadeM = mat(hShade);
    [-1, 1].forEach((s) => {
      const must = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.11, 6, 10), seaBeardM);
      must.position.set(s * 0.105, 0.398, 0.538);
      must.rotation.z = Math.PI / 2 - s * 0.32;
      g.add(must);
    });
    const goatee = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.25, 10), seaShadeM);
    goatee.rotation.x = Math.PI;
    goatee.scale.set(1.1, 1.0, 0.55);
    goatee.position.set(0, 0.16, 0.44);
    g.add(goatee);
  } else if (id === 'hades') {
    const hBeardM = mat(0x1E1B4B, { emissive: 0x312E81, emissiveIntensity: 0.22 });
    const goatee = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 8), hBeardM);
    goatee.rotation.x = Math.PI;
    goatee.scale.set(1.0, 1.0, 0.52);
    goatee.position.set(0, 0.165, 0.45);
    g.add(goatee);
  } else if (id === 'hephaestus') {
    const forgeBeardM = mat(hShade);
    [-0.14, 0, 0.14].forEach((bx, idx) => {
      const b = new THREE.Mesh(new THREE.SphereGeometry(idx === 1 ? 0.13 : 0.105, 12, 10), forgeBeardM);
      b.scale.set(1.05, 0.9, 0.55);
      b.position.set(bx, idx === 1 ? 0.17 : 0.21, 0.435);
      g.add(b);
    });
    const soot = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), mat(0x78350F, { transparent: true, opacity: 0.65 }));
    soot.scale.set(1.3, 0.65, 0.25);
    soot.position.set(-0.32, 0.41, 0.445);
    soot.rotation.y = -0.48;
    g.add(soot);
  } else if (id === 'achilles') {
    const bandM = mat(0xFEF3C7);
    [-0.45, 0.45].forEach((ang) => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.036, 0.018), bandM);
      strip.position.set(0.325, 0.405, 0.445);
      strip.rotation.y = 0.48;
      strip.rotation.z = ang;
      strip.userData._noOutline = true;
      g.add(strip);
    });
  } else if (id === 'ares') {
    const paintM = mat(0xDC2626);
    [-1, 1].forEach((s) => {
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.028, 0.016), paintM);
      line.position.set(s * 0.33, 0.40, 0.442);
      line.rotation.y = s * 0.50;
      line.rotation.z = -s * 0.18;
      line.userData._noOutline = true;
      g.add(line);
    });
  } else if (id === 'artemis') {
    const mark = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.009, 6, 12, Math.PI * 1.3), mat(0xE0E7FF, { emissive: 0x818CF8, emissiveIntensity: 0.8 }));
    mark.position.set(-0.315, 0.405, 0.452);
    mark.rotation.y = -0.45;
    mark.rotation.z = Math.PI * 0.65;
    g.add(mark);
  } else if (id === 'apollon') {
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.032, 0), mat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.8 }));
    star.scale.set(1, 1, 0.35);
    star.position.set(0.32, 0.41, 0.452);
    star.rotation.y = 0.45;
    g.add(star);
  } else if (id === 'aphrodite' || id === 'eros') {
    const heartM = mat(0xFB7185, { emissive: 0xEC4899, emissiveIntensity: 0.65 });
    const hDot = new THREE.Mesh(new THREE.OctahedronGeometry(0.03, 0), heartM);
    hDot.scale.set(1.1, 1.0, 0.35);
    hDot.position.set(0.32, 0.40, 0.452);
    hDot.rotation.y = 0.46;
    g.add(hDot);
  } else if (id === 'hera') {
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.042, 0), mat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.6 }));
    gem.scale.set(0.85, 1.2, 0.4);
    gem.position.set(0, 0.68, 0.515);
    g.add(gem);
  } else if (id === 'guanyu') {
    const beardM = mat(0x0F172A);
    const longBeard = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.42, 8, 12), beardM);
    longBeard.scale.set(1.15, 1.0, 0.48);
    longBeard.position.set(0, 0.08, 0.46);
    g.add(longBeard);
  } else if (id === 'zhangfei') {
    const zBeardM = mat(0x090D16);
    [-1, 1].forEach((s) => {
      const must = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), zBeardM);
      must.scale.set(1.4, 0.7, 0.55);
      must.position.set(s * 0.12, 0.39, 0.53);
      must.rotation.z = -s * 0.25;
      const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), zBeardM);
      jaw.position.set(s * 0.22, 0.22, 0.42);
      g.add(must, jaw);
    });
  } else if (id === 'huangzhong') {
    const wBeardM = mat(0xF8FAFC);
    [-1, 1].forEach((s) => {
      const must = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.13, 6, 10), wBeardM);
      must.position.set(s * 0.11, 0.395, 0.535);
      must.rotation.z = Math.PI / 2 - s * 0.28;
      g.add(must);
    });
    const wBeard = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.32, 10), wBeardM);
    wBeard.rotation.x = Math.PI;
    wBeard.scale.set(1.15, 1.0, 0.52);
    wBeard.position.set(0, 0.13, 0.44);
    g.add(wBeard);
  } else if (id === 'liubei') {
    const earM = mat(colorNum(hero && hero.skin, 0xFDE4C8));
    [-1, 1].forEach((s) => {
      const bigEar = new THREE.Mesh(new THREE.SphereGeometry(0.145, 14, 12), earM);
      bigEar.scale.set(0.62, 1.25, 0.75);
      bigEar.position.set(s * 0.58, 0.46, 0.02);
      g.add(bigEar);
    });
  } else if (id === 'xiahoudun') {
    const patchM = mat(0x0F172A);
    const patch = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.04, 16), patchM);
    patch.rotation.x = Math.PI / 2;
    patch.rotation.y = -0.28;
    patch.position.set(-0.205, 0.485, 0.532);
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.555, 0.024, 6, 26), patchM);
    strap.rotation.x = Math.PI / 2;
    strap.rotation.y = 0.28;
    strap.position.y = 0.52;
    g.add(patch, strap);
  } else if (id === 'caocao') {
    const cBeard = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.20, 8), mat(0x1E1B4B));
    cBeard.rotation.x = Math.PI;
    cBeard.scale.set(1.0, 1.0, 0.5);
    cBeard.position.set(0, 0.17, 0.45);
    g.add(cBeard);
  }

  if (id === 'daedalus' || id === 'midas' || id === 'hector' || id === 'ajax') {
    const bCol = id === 'daedalus' ? 0x64748B : id === 'ajax' ? 0x0F172A : 0x451A03;
    const beard = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), mat(bCol));
    beard.scale.set(1.25, 0.75, 0.52);
    beard.position.set(0, 0.22, 0.45);
    g.add(beard);
  }

  if (id === 'yanyan' || id === 'chengpu' || id === 'zhoucang' || id === 'huaxiong') {
    const bCol = (id === 'yanyan' || id === 'chengpu') ? 0xF1F5F9 : 0x1E293B;
    const beard = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.26, 8), mat(bCol));
    beard.rotation.x = Math.PI;
    beard.scale.set(1.1, 1.0, 0.5);
    beard.position.set(0, 0.16, 0.45);
    g.add(beard);
  }

  applyGroupOutlines(g, 1.042, 0.11);
  return g;
}

/* ===================== 8. 영웅 고유 신화 상징 3D 소품·오라 ===================== */
function buildHeroSignatureAura3D(hero, animList) {
  const g = new THREE.Group();
  g.name = 'HeroSignatureAura3D';
  const id = (hero && hero.id) || 'apollo_kid';

  const goldM = mat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.28 });
  const silverM = mat(0xE2E8F0, { emissive: 0x94A3B8, emissiveIntensity: 0.22 });
  const whiteM = mat(0xFFFFFF, { emissive: 0xE0F2FE, emissiveIntensity: 0.16 });
  const cyanGlow = mat(0x38BDF8, { emissive: 0x38BDF8, emissiveIntensity: 0.85 });
  const fireGlow = mat(0xF97316, { emissive: 0xEA580C, emissiveIntensity: 0.85 });
  const pinkGlow = mat(0xFB7185, { emissive: 0xEC4899, emissiveIntensity: 0.68 });
  const violetGlow = mat(0xA855F7, { emissive: 0x7C3AED, emissiveIntensity: 0.78 });

  switch (id) {
    case 'athena': {
      const owl = new THREE.Group();
      const owlBody = new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 14), mat(0xFFFBEB));
      owlBody.scale.set(0.95, 1.12, 0.9);
      const belly = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 10), mat(0xFDE68A));
      belly.position.set(0, -0.02, 0.065);
      const wingL = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), mat(0xD97706));
      wingL.scale.set(0.55, 1.25, 0.75);
      wingL.position.set(-0.135, 0.01, -0.01);
      const wingR = wingL.clone();
      wingR.position.x = 0.135;
      [-0.052, 0.052].forEach((ex) => {
        const ring = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 10), goldM);
        ring.position.set(ex, 0.05, 0.105);
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), cyanGlow);
        eye.position.set(ex, 0.05, 0.135);
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.08, 6), mat(0xB45309));
        ear.position.set(ex * 1.45, 0.155, 0.02);
        ear.rotation.z = ex < 0 ? 0.32 : -0.32;
        owl.add(ring, eye, ear);
      });
      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.06, 6), mat(0xF97316));
      beak.rotation.x = Math.PI * 0.55;
      beak.position.set(0, 0.01, 0.145);
      owl.add(owlBody, belly, wingL, wingR, beak);
      owl.position.set(-0.62, 0.88, 0.08);
      g.add(owl);
      animList.push((t) => {
        owl.position.y = 0.88 + Math.sin(t * 3.2) * 0.07;
        wingL.rotation.z = 0.25 + Math.sin(t * 9.0) * 0.32;
        wingR.rotation.z = -0.25 - Math.sin(t * 9.0) * 0.32;
      });
      break;
    }
    case 'apollon': {
      const sun = new THREE.Group();
      sun.add(new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.036, 8, 28), goldM));
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const ray = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.24, 6), goldM);
        ray.position.set(Math.cos(a) * 0.70, Math.sin(a) * 0.70, 0);
        ray.rotation.z = a - Math.PI / 2;
        sun.add(ray);
      }
      sun.position.set(0, 0.92, -0.46);
      g.add(sun);
      animList.push((t) => { sun.rotation.z = t * 0.65; });
      break;
    }
    case 'artemis': {
      const moonGrp = new THREE.Group();
      const crescent = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.068, 10, 24, Math.PI * 1.35), mat(0xE0E7FF, { emissive: 0x818CF8, emissiveIntensity: 0.62 }));
      crescent.rotation.z = Math.PI * 0.68;
      moonGrp.add(crescent);
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), mat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.8 }));
      star.position.set(0.32, 0.34, 0.08);
      moonGrp.add(star);
      moonGrp.position.set(0.06, 0.92, -0.44);
      g.add(moonGrp);
      animList.push((t) => {
        moonGrp.position.y = 0.92 + Math.sin(t * 2.4) * 0.06;
        star.rotation.y = t * 2.5;
      });
      break;
    }
    case 'hermes': {
      const wingGrpL = new THREE.Group();
      const wingGrpR = new THREE.Group();
      [-1, 1].forEach((s) => {
        const wg = s < 0 ? wingGrpL : wingGrpR;
        for (let i = 0; i < 3; i++) {
          const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.065 - i * 0.008, 0.28 - i * 0.04, 8, 12), i === 0 ? goldM : whiteM);
          f.position.set(s * (0.16 + i * 0.09), 0.12 - i * 0.09, -i * 0.03);
          f.rotation.z = -s * (0.65 + i * 0.22);
          wg.add(f);
        }
        wg.position.set(s * 0.26, 0.48, -0.24);
        g.add(wg);
      });
      animList.push((t) => {
        const flap = Math.sin(t * 6.5) * 0.24;
        wingGrpL.rotation.y = 0.25 + flap;
        wingGrpR.rotation.y = -0.25 - flap;
      });
      break;
    }
    case 'nike': {
      const wingGrpL = new THREE.Group();
      const wingGrpR = new THREE.Group();
      const tealGemM = mat(0x2DD4BF, { emissive: 0x0D9488, emissiveIntensity: 0.45 });
      [-1, 1].forEach((s) => {
        const wg = s < 0 ? wingGrpL : wingGrpR;
        for (let i = 0; i < 4; i++) {
          const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.075 - i * 0.008, 0.42 - i * 0.055, 8, 12), i === 3 ? tealGemM : goldM);
          f.position.set(s * (0.20 + i * 0.10), 0.24 - i * 0.11, -i * 0.03);
          f.rotation.z = -s * (0.58 + i * 0.20);
          wg.add(f);
        }
        wg.position.set(s * 0.24, 0.56, -0.24);
        g.add(wg);
      });
      animList.push((t) => {
        const flap = Math.sin(t * 5.2) * 0.26;
        wingGrpL.rotation.y = 0.22 + flap;
        wingGrpR.rotation.y = -0.22 - flap;
      });
      break;
    }
    case 'eros': {
      const wingL = new THREE.Group();
      const wingR = new THREE.Group();
      const softPink = mat(0xFBCFE8, { emissive: 0xF472B6, emissiveIntensity: 0.16 });
      [-1, 1].forEach((s) => {
        const wg = s < 0 ? wingL : wingR;
        for (let i = 0; i < 3; i++) {
          const f = new THREE.Mesh(new THREE.SphereGeometry(0.11 - i * 0.015, 10, 10), i === 0 ? whiteM : softPink);
          f.scale.set(1.45, 0.85, 0.52);
          f.position.set(s * (0.15 + i * 0.08), 0.10 - i * 0.08, -0.02);
          f.rotation.z = -s * (0.35 + i * 0.2);
          wg.add(f);
        }
        wg.position.set(s * 0.22, 0.50, -0.24);
        g.add(wg);
      });
      const heart = new THREE.Group();
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), pinkGlow);
      hl.position.set(-0.045, 0.03, 0);
      const hr = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), pinkGlow);
      hr.position.set(0.045, 0.03, 0);
      const hb = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.13, 8), pinkGlow);
      hb.rotation.z = Math.PI;
      hb.position.set(0, -0.045, 0);
      heart.add(hl, hr, hb);
      heart.position.set(-0.56, 0.86, 0.08);
      g.add(heart);
      animList.push((t) => {
        const flap = Math.sin(t * 7.2) * 0.28;
        wingL.rotation.y = 0.24 + flap;
        wingR.rotation.y = -0.24 - flap;
        heart.position.y = 0.86 + Math.sin(t * 3.4) * 0.08;
        heart.rotation.y = t * 2.2;
      });
      break;
    }
    case 'aphrodite': {
      const petals = [];
      for (let i = 0; i < 4; i++) {
        const p = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), i % 2 === 0 ? pinkGlow : mat(0xFDE047, { emissive: 0xF59E0B, emissiveIntensity: 0.6 }));
        p.scale.set(1.15, 0.9, 0.45);
        g.add(p);
        petals.push(p);
      }
      animList.push((t) => {
        petals.forEach((p, i) => {
          const a = t * 1.9 + (i / 4) * Math.PI * 2;
          p.position.set(Math.cos(a) * 0.64, 0.62 + Math.sin(a * 2 + i) * 0.16, -0.22 + Math.sin(a) * 0.22);
          p.rotation.y = t * 2.6;
        });
      });
      break;
    }
    case 'ares': {
      const spikes = [];
      const redFire = mat(0xEF4444, { emissive: 0xDC2626, emissiveIntensity: 0.85 });
      [-1, 1].forEach((s) => {
        const sp1 = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.52, 6), redFire);
        sp1.position.set(s * 0.48, 0.66, -0.28);
        sp1.rotation.z = -s * 0.58;
        const sp2 = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.36, 6), goldM);
        sp2.position.set(s * 0.54, 0.44, -0.26);
        sp2.rotation.z = -s * 0.95;
        g.add(sp1, sp2);
        spikes.push({ sp1, sp2, s });
      });
      animList.push((t) => {
        spikes.forEach(({ sp1, sp2, s }) => {
          sp1.scale.y = 0.92 + Math.sin(t * 8.2 + s) * 0.16;
          sp2.scale.y = 0.94 + Math.cos(t * 7.4 + s) * 0.14;
        });
      });
      break;
    }
    case 'hera': {
      const fan = new THREE.Group();
      const emeraldM = mat(0x10B981, { emissive: 0x059669, emissiveIntensity: 0.50 });
      const royalBlueM = mat(0x3B82F6, { emissive: 0x2563EB, emissiveIntensity: 0.60 });
      for (let i = -3; i <= 3; i++) {
        const ang = i * 0.36;
        const feather = new THREE.Group();
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.014, 0.94, 6), goldM);
        stem.position.y = 0.47;
        const plume = new THREE.Mesh(new THREE.SphereGeometry(0.135, 12, 12), emeraldM);
        plume.scale.set(0.88, 1.38, 0.34);
        plume.position.y = 0.98;
        const goldRing = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.016, 6, 14), goldM);
        goldRing.position.set(0, 1.00, 0.042);
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 10), royalBlueM);
        eye.scale.set(0.9, 1.12, 0.45);
        eye.position.set(0, 1.00, 0.048);
        feather.add(stem, plume, goldRing, eye);
        feather.rotation.z = -ang;
        fan.add(feather);
      }
      fan.position.set(0, 0.54, -0.40);
      g.add(fan);
      animList.push((t) => { fan.scale.setScalar(1 + Math.sin(t * 2.4) * 0.035); });
      break;
    }
    case 'hades': {
      const wisps = [];
      for (let i = 0; i < 3; i++) {
        const w = new THREE.Group();
        const core = new THREE.Mesh(new THREE.SphereGeometry(0.082, 12, 12), i === 0 ? cyanGlow : violetGlow);
        const tail = new THREE.Mesh(new THREE.ConeGeometry(0.072, 0.22, 8), i === 0 ? violetGlow : cyanGlow);
        tail.position.y = 0.12;
        w.add(core, tail);
        g.add(w);
        wisps.push(w);
      }
      animList.push((t) => {
        wisps.forEach((w, i) => {
          const a = t * 2.2 + (i / 3) * Math.PI * 2;
          w.position.set(Math.cos(a) * 0.64, 0.60 + Math.sin(t * 3.5 + i * 2) * 0.14, -0.22 + Math.sin(a) * 0.24);
          w.rotation.y = t * 2.4;
        });
      });
      break;
    }
    case 'zeus': {
      const bolts = [];
      [-1, 1].forEach((s, idx) => {
        const b = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), cyanGlow);
        b.scale.set(0.65, 1.45, 0.65);
        b.position.set(s * 0.60, 0.68, -0.05);
        g.add(b);
        bolts.push({ mesh: b, s, phase: idx * Math.PI });
      });
      animList.push((t) => {
        bolts.forEach(({ mesh, s, phase }) => {
          mesh.position.y = 0.68 + Math.sin(t * 4.5 + phase) * 0.10;
          mesh.rotation.y = t * 3.0;
          mesh.rotation.z = s * 0.32;
        });
      });
      break;
    }
    case 'poseidon': {
      const drops = [];
      const waterM = mat(0x38BDF8, { emissive: 0x06B6D4, emissiveIntensity: 0.55 });
      for (let i = 0; i < 3; i++) {
        const d = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), waterM);
        d.scale.set(0.9, 1.25, 0.9);
        g.add(d);
        drops.push(d);
      }
      animList.push((t) => {
        drops.forEach((d, i) => {
          const a = t * 2.1 + (i / 3) * Math.PI * 2;
          d.position.set(Math.cos(a) * 0.62, 0.55 + Math.sin(a * 2) * 0.14, -0.26 + Math.sin(a) * 0.18);
        });
      });
      break;
    }
    case 'hephaestus': {
      const embers = [];
      for (let i = 0; i < 3; i++) {
        const em = new THREE.Mesh(new THREE.OctahedronGeometry(0.072, 0), fireGlow);
        g.add(em);
        embers.push({ em, x: (i - 1) * 0.42, phase: i * 2.1 });
      }
      animList.push((t) => {
        embers.forEach(({ em, x, phase }) => {
          const u = ((t * 0.8 + phase) % 1);
          em.position.set(x + Math.sin(t * 3 + phase) * 0.08, 0.35 + u * 0.68, -0.32);
          em.scale.setScalar(0.55 + Math.sin(u * Math.PI) * 0.65);
          em.rotation.y = t * 3;
        });
      });
      break;
    }
    case 'heracles': {
      const auraRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.042, 8, 28), mat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.62 }));
      auraRing.position.set(0, 0.52, -0.38);
      g.add(auraRing);
      animList.push((t) => { auraRing.scale.setScalar(1 + Math.sin(t * 3.4) * 0.06); });
      break;
    }
    case 'achilles': {
      const flames = [];
      [-1, 1].forEach((s) => {
        const fl = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.44, 6), fireGlow);
        fl.position.set(s * 0.45, 0.58, -0.26);
        fl.rotation.z = -s * 0.72;
        g.add(fl);
        flames.push({ fl, s });
      });
      animList.push((t) => {
        flames.forEach(({ fl, s }) => { fl.scale.y = 0.92 + Math.sin(t * 7.5 + s) * 0.16; });
      });
      break;
    }
    case 'perseus': {
      const sh = new THREE.Group();
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 22), goldM);
      rim.rotation.x = Math.PI / 2;
      const mirror = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.072, 22), silverM);
      mirror.rotation.x = Math.PI / 2;
      sh.add(rim, mirror);
      sh.position.set(-0.36, 0.46, -0.28);
      sh.rotation.y = -0.35;
      g.add(sh);
      break;
    }
    case 'theseus': {
      const spool = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 12), mat(0xEF4444, { emissive: 0xDC2626, emissiveIntensity: 0.35 }));
      spool.add(new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.022, 6, 16), goldM));
      spool.position.set(-0.38, 0.22, 0.12);
      g.add(spool);
      animList.push((t) => { spool.rotation.y = t * 1.8; });
      break;
    }
    case 'odysseus': {
      const scroll = new THREE.Group();
      const paper = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.34, 12), mat(0xFEF3C7));
      const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 6, 14), mat(0x0D9488));
      ribbon.rotation.x = Math.PI / 2;
      scroll.add(paper, ribbon);
      scroll.position.set(-0.39, 0.22, 0.08);
      scroll.rotation.z = 0.55;
      scroll.rotation.x = 0.35;
      g.add(scroll);
      break;
    }
    case 'lubu': {
      const redFire = mat(0xDC2626, { emissive: 0x991B1B, emissiveIntensity: 0.85 });
      const spList = [];
      [-1, 1].forEach((s) => {
        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.56, 6), redFire);
        sp.position.set(s * 0.48, 0.68, -0.28);
        sp.rotation.z = -s * 0.58;
        g.add(sp);
        spList.push({ sp, s });
      });
      animList.push((t) => { spList.forEach(({ sp, s }) => { sp.scale.y = 0.92 + Math.sin(t * 8 + s) * 0.16; }); });
      break;
    }
    case 'guanyu': {
      const dragonM = mat(0x10B981, { emissive: 0x059669, emissiveIntensity: 0.72 });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.048, 10, 28, Math.PI * 1.5), dragonM);
      ring.position.set(0, 0.62, -0.34);
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 12), goldM);
      pearl.position.set(0.45, 0.95, -0.28);
      g.add(ring, pearl);
      animList.push((t) => { ring.rotation.z = t * 1.4; pearl.position.y = 0.95 + Math.sin(t * 3.5) * 0.07; });
      break;
    }
    case 'liubei': {
      const orbs = [];
      [-1, 1].forEach((s, i) => {
        const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), goldM);
        g.add(orb);
        orbs.push({ orb, phase: i * Math.PI });
      });
      animList.push((t) => {
        orbs.forEach(({ orb, phase }) => {
          const a = t * 2.0 + phase;
          orb.position.set(Math.cos(a) * 0.62, 0.66 + Math.sin(t * 3 + phase) * 0.1, -0.18 + Math.sin(a) * 0.24);
          orb.rotation.y = t * 2.6;
        });
      });
      break;
    }
    case 'zhangfei': {
      const roarRing = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.048, 8, 26), fireGlow);
      roarRing.position.set(0, 0.56, -0.36);
      g.add(roarRing);
      animList.push((t) => { roarRing.scale.setScalar(1 + Math.sin(t * 6.5) * 0.08); });
      break;
    }
    case 'zhaoyun': {
      const wL = new THREE.Group();
      const wR = new THREE.Group();
      [-1, 1].forEach((s) => {
        const wg = s < 0 ? wL : wR;
        for (let i = 0; i < 3; i++) {
          const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.38 - i * 0.05, 8, 12), i === 0 ? cyanGlow : whiteM);
          f.position.set(s * (0.18 + i * 0.09), 0.20 - i * 0.10, -i * 0.03);
          f.rotation.z = -s * (0.58 + i * 0.2);
          wg.add(f);
        }
        wg.position.set(s * 0.24, 0.54, -0.24);
        g.add(wg);
      });
      animList.push((t) => {
        const fl = Math.sin(t * 5.0) * 0.22;
        wL.rotation.y = 0.2 + fl;
        wR.rotation.y = -0.2 - fl;
      });
      break;
    }
    case 'huangzhong': {
      const arr = new THREE.Group();
      arr.add(new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.62, 8), goldM));
      const head = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.16, 6), fireGlow);
      head.position.y = 0.36;
      arr.add(head);
      arr.position.set(-0.58, 0.84, 0.04);
      arr.rotation.z = -0.35;
      g.add(arr);
      animList.push((t) => { arr.position.y = 0.84 + Math.sin(t * 3.2) * 0.08; });
      break;
    }
    case 'zhugeliang': {
      const bagua = new THREE.Group();
      bagua.add(new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.035, 8, 24), goldM));
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.03), cyanGlow);
        bar.position.set(Math.cos(a) * 0.64, Math.sin(a) * 0.64, 0);
        bar.rotation.z = a + Math.PI / 2;
        bagua.add(bar);
      }
      bagua.position.set(0, 0.84, -0.44);
      g.add(bagua);
      animList.push((t) => { bagua.rotation.z = t * 0.75; });
      break;
    }
    case 'caocao': {
      const wisps = [];
      for (let i = 0; i < 3; i++) {
        const w = new THREE.Mesh(new THREE.OctahedronGeometry(0.088, 0), violetGlow);
        g.add(w);
        wisps.push(w);
      }
      animList.push((t) => {
        wisps.forEach((w, i) => {
          const a = t * 2.3 + (i / 3) * Math.PI * 2;
          w.position.set(Math.cos(a) * 0.64, 0.62 + Math.sin(t * 3.4 + i) * 0.14, -0.2 + Math.sin(a) * 0.22);
          w.rotation.y = t * 2.5;
        });
      });
      break;
    }
    case 'xiahoudun': {
      const wolfM = mat(0xEF4444, { emissive: 0xB91C1C, emissiveIntensity: 0.78 });
      [-1, 1].forEach((s) => {
        const fang = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.46, 6), wolfM);
        fang.position.set(s * 0.46, 0.64, -0.28);
        fang.rotation.z = -s * 0.65;
        g.add(fang);
      });
      break;
    }
    case 'machao': {
      const windRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.036, 8, 24), cyanGlow);
      windRing.rotation.x = Math.PI / 2;
      windRing.position.set(0, 0.18, 0);
      g.add(windRing);
      animList.push((t) => { windRing.rotation.z = t * 4.0; });
      break;
    }
    case 'xuzhu': {
      const rocks = [];
      for (let i = 0; i < 3; i++) {
        const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(0.085, 0), goldM);
        g.add(rk);
        rocks.push(rk);
      }
      animList.push((t) => {
        rocks.forEach((rk, i) => {
          const a = t * 1.8 + (i / 3) * Math.PI * 2;
          rk.position.set(Math.cos(a) * 0.66, 0.56 + Math.sin(t * 3 + i) * 0.12, -0.16 + Math.sin(a) * 0.24);
          rk.rotation.x = t * 2;
        });
      });
      break;
    }
    case 'zhouyu': {
      const sparks = [];
      for (let i = 0; i < 4; i++) {
        const sp = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), i % 2 ? fireGlow : goldM);
        g.add(sp);
        sparks.push(sp);
      }
      animList.push((t) => {
        sparks.forEach((sp, i) => {
          const a = t * 2.2 + (i / 4) * Math.PI * 2;
          sp.position.set(Math.cos(a) * 0.62, 0.60 + Math.sin(a * 2 + i) * 0.15, -0.18 + Math.sin(a) * 0.22);
        });
      });
      break;
    }
    case 'icarus':
    case 'bellerophon': {
      [-1, 1].forEach((s) => {
        const wg = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.34, 8, 10), whiteM);
        wg.position.set(s * 0.34, 0.56, -0.26); wg.rotation.z = -s * 0.68; g.add(wg);
      });
      break;
    }
    case 'daedalus':
    case 'phaethon': {
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.036, 8, 20), id === 'daedalus' ? goldM : fireGlow);
      wheel.position.set(0, 0.84, -0.42); g.add(wheel);
      animList.push((t) => { wheel.rotation.z = t * 1.2; });
      break;
    }
    case 'orpheus':
    case 'paris':
    case 'midas':
    case 'cassandra': {
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), id === 'cassandra' ? violetGlow : goldM);
      orb.position.set(-0.56, 0.84, 0.08); g.add(orb);
      animList.push((t) => { orb.position.y = 0.84 + Math.sin(t * 3.2) * 0.08; orb.rotation.y = t * 2.2; });
      break;
    }
    case 'andromeda':
    case 'ariadne':
    case 'penelope':
    case 'atalanta': {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.032, 8, 24), id === 'ariadne' ? pinkGlow : cyanGlow);
      ring.position.set(0, 0.62, -0.34); g.add(ring);
      animList.push((t) => { ring.rotation.z = t * 1.1; });
      break;
    }
    case 'patroclus':
    case 'hector':
    case 'ajax':
    case 'aeneas': {
      const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.05, 18), id === 'hector' ? fireGlow : goldM);
      sh.rotation.x = Math.PI / 2; sh.position.set(0, 0.64, -0.36); g.add(sh);
      break;
    }
    case 'diomedes':
    case 'hippolyta': {
      [-1, 1].forEach((s) => {
        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.42, 6), id === 'diomedes' ? fireGlow : goldM);
        sp.position.set(s * 0.44, 0.62, -0.26); sp.rotation.z = -s * 0.62; g.add(sp);
      });
      break;
    }
    case 'narcissus':
    case 'jason': {
      const drop = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), id === 'jason' ? cyanGlow : goldM);
      g.add(drop);
      animList.push((t) => { drop.position.set(Math.cos(t * 2.2) * 0.60, 0.62 + Math.sin(t * 3) * 0.12, -0.18 + Math.sin(t * 2.2) * 0.2); });
      break;
    }
    case 'guanping':
    case 'jiangwei':
    case 'lumeng': {
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.088, 0), id === 'guanping' ? mat(0x10B981, { emissive: 0x059669, emissiveIntensity: 0.7 }) : cyanGlow);
      g.add(orb);
      animList.push((t) => { orb.position.set(Math.cos(t * 2.3) * 0.60, 0.66 + Math.sin(t * 3.2) * 0.1, -0.18 + Math.sin(t * 2.3) * 0.2); });
      break;
    }
    case 'zhoucang':
    case 'huaxiong':
    case 'wenchou':
    case 'weiyan': {
      [-1, 1].forEach((s) => {
        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.42, 6), fireGlow);
        sp.position.set(s * 0.44, 0.62, -0.26); sp.rotation.z = -s * 0.62; g.add(sp);
      });
      break;
    }
    case 'liaohua':
    case 'yuejin':
    case 'dingfeng':
    case 'ganning': {
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), goldM);
      star.position.set(-0.56, 0.84, 0.08); g.add(star);
      animList.push((t) => { star.position.y = 0.84 + Math.sin(t * 3.4) * 0.08; star.rotation.y = t * 2.4; });
      break;
    }
    case 'masu':
    case 'lidian':
    case 'yujin': {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.032, 8, 24), cyanGlow);
      ring.position.set(0, 0.62, -0.34); g.add(ring);
      animList.push((t) => { ring.rotation.z = t * 1.1; });
      break;
    }
    case 'yanyan':
    case 'chengpu':
    case 'xusheng':
    case 'gaoshun':
    case 'pangde':
    case 'lingtong': {
      const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.30, 0.05, 18), id === 'pangde' ? whiteM : goldM);
      sh.rotation.x = Math.PI / 2; sh.position.set(0, 0.64, -0.36); g.add(sh);
      break;
    }
    default: {
      const miniStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), mat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.72 }));
      miniStar.position.set(-0.56, 0.80, 0.08);
      g.add(miniStar);
      animList.push((t) => {
        miniStar.position.y = 0.80 + Math.sin(t * 3.4) * 0.08;
        miniStar.rotation.y = t * 2.4;
      });
      break;
    }
  }
  return g;
}

/* ===================== 9. 부위별 × 등급별 독립 3D 이펙트 ===================== */
function buildSlotEffects3D(rarities, hasSetMatch, animList) {
  const groups = {
    hero: new THREE.Group(),
    helmet: new THREE.Group(),
    outfit: new THREE.Group(),
    weapon: new THREE.Group()
  };

  const rareMat = mat(0x7DD3FC, { emissive: 0x0284C7, emissiveIntensity: 0.85 });
  const epicMat = mat(0xE879F9, { emissive: 0x9333EA, emissiveIntensity: 0.9 });
  const legMat = mat(0xFEF08A, { emissive: 0xF59E0B, emissiveIntensity: 0.92 });

  if (rarities.hero === 'rare') {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.56, 0.69, 32),
      new THREE.MeshBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.012;
    const dots = [0, 1].map(() => {
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), rareMat);
      groups.hero.add(d);
      return d;
    });
    groups.hero.add(ring);
    animList.push((p, st) => {
      ring.scale.setScalar(st.scaleMul * (1 + Math.sin(p * 2.4) * 0.04));
      dots.forEach((d, i) => {
        const a = p * 1.6 + i * Math.PI;
        d.position.set(Math.cos(a) * 0.64, 0.14 + Math.sin(p * 3 + i) * 0.06, Math.sin(a) * 0.64);
      });
    });
  } else if (rarities.hero === 'epic') {
    const outer = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.022, 8, 32), epicMat);
    outer.rotation.x = Math.PI / 2;
    outer.position.y = 0.02;
    const inner = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.018, 8, 28), epicMat);
    inner.rotation.x = Math.PI / 2;
    inner.position.y = 0.02;
    const pillars = [0, 1, 2].map(() => {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.48, 6), epicMat);
      groups.hero.add(c);
      return c;
    });
    groups.hero.add(outer, inner);
    animList.push((p, st) => {
      outer.rotation.z = p * 1.8;
      inner.rotation.z = -p * 2.4;
      outer.scale.setScalar(st.scaleMul);
      pillars.forEach((c, i) => {
        const a = p * 1.5 + (i / 3) * Math.PI * 2;
        const u = (p * 0.45 + i * 0.33) % 1;
        c.position.set(Math.cos(a) * 0.64, 0.22 + u * 1.1, Math.sin(a) * 0.64);
        c.scale.y = Math.sin(u * Math.PI) + 0.15;
      });
    });
  } else if (rarities.hero === 'legendary') {
    const floorRing = new THREE.Mesh(
      new THREE.RingGeometry(0.56, 0.78, 36),
      new THREE.MeshBasicMaterial({ color: 0xFACC15, transparent: true, opacity: 0.88, side: THREE.DoubleSide })
    );
    floorRing.rotation.x = -Math.PI / 2;
    floorRing.position.y = 0.015;
    const wave = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.022, 8, 32),
      mat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.9, transparent: true, opacity: 0.8 })
    );
    wave.rotation.x = Math.PI / 2;
    const orbit = new THREE.Group();
    orbit.position.y = 0.76;
    orbit.rotation.z = 0.42;
    const stars = Array.from({ length: 6 }, () => {
      const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.068, 0), legMat);
      orbit.add(s);
      return s;
    });
    groups.hero.add(floorRing, wave, orbit);
    animList.push((p, st) => {
      const u = (p * 0.4) % 1;
      wave.position.y = 0.04 + u * 1.45;
      wave.scale.setScalar(st.scaleMul * (1 + u * 0.22));
      wave.material.opacity = (1 - u) * 0.82;
      orbit.scale.setScalar(st.scaleMul);
      stars.forEach((s, i) => {
        const a = p * 2.2 + (i / 6) * Math.PI * 2;
        s.position.set(Math.cos(a) * 0.76, Math.sin(a * 2) * 0.14, Math.sin(a) * 0.76);
        s.rotation.y = p * 3.5;
      });
    });
  }

  if (rarities.helmet === 'rare') {
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.068, 0), rareMat);
    gem.position.set(0, 1.38, 0.14);
    groups.helmet.add(gem);
    animList.push((p, st) => {
      gem.position.y = 1.38 + Math.sin(p * 3) * 0.04;
      gem.rotation.y = p * 2.4;
      gem.scale.setScalar(st.scaleMul);
    });
  } else if (rarities.helmet === 'epic') {
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.02, 8, 24), epicMat);
    halo.rotation.x = Math.PI / 2;
    halo.position.y = 1.36;
    const sparks = [-1, 1].map((s) => {
      const sp = new THREE.Mesh(new THREE.OctahedronGeometry(0.045, 0), epicMat);
      sp.position.set(s * 0.35, 1.36, 0);
      halo.add(sp);
      return sp;
    });
    groups.helmet.add(halo);
    animList.push((p, st) => {
      halo.rotation.z = p * 2.6;
      halo.scale.setScalar(st.scaleMul);
      sparks.forEach((sp) => { sp.rotation.y = p * 4; });
    });
  } else if (rarities.helmet === 'legendary') {
    const crown = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.022, 8, 24), legMat);
    ring.rotation.x = Math.PI / 2;
    crown.add(ring);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const ray = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.18, 5), legMat);
      ray.position.set(Math.cos(a) * 0.36, 0.08, Math.sin(a) * 0.36);
      ray.rotation.z = -Math.cos(a) * 0.45;
      ray.rotation.x = Math.sin(a) * 0.45;
      crown.add(ray);
    }
    const topGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), legMat);
    topGem.position.y = 0.14;
    crown.add(topGem);
    crown.position.y = 1.38;
    groups.helmet.add(crown);
    animList.push((p, st) => {
      crown.rotation.y = p * 1.8;
      crown.position.y = 1.38 + Math.sin(p * 2.8) * 0.035;
      crown.scale.setScalar(st.scaleMul);
    });
  }

  if (rarities.outfit === 'rare') {
    const orbs = [-1, 1].map((s) => {
      const o = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), rareMat);
      o.position.set(s * 0.42, 0.62, 0.04);
      groups.outfit.add(o);
      return { o, s };
    });
    animList.push((p, st) => {
      orbs.forEach(({ o, s }) => {
        o.position.y = 0.62 + Math.sin(p * 3.2 + s) * 0.05;
        o.scale.setScalar(st.scaleMul);
      });
    });
  } else if (rarities.outfit === 'epic') {
    const spiral = Array.from({ length: 4 }, () => {
      const node = new THREE.Mesh(new THREE.OctahedronGeometry(0.048, 0), epicMat);
      groups.outfit.add(node);
      return node;
    });
    animList.push((p, st) => {
      spiral.forEach((node, i) => {
        const u = (p * 0.5 + i * 0.25) % 1;
        const a = u * Math.PI * 4 + p * 1.5;
        const r = 0.42 - u * 0.08;
        node.position.set(Math.cos(a) * r, 0.10 + u * 0.54, Math.sin(a) * r);
        node.scale.setScalar(st.scaleMul * Math.sin(u * Math.PI));
      });
    });
  } else if (rarities.outfit === 'legendary') {
    const wingFan = new THREE.Group();
    [-1, 1].forEach((s) => {
      for (let i = 0; i < 3; i++) {
        const blade = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.34 - i * 0.05, 6, 10), legMat);
        blade.position.set(s * (0.24 + i * 0.09), 0.14 - i * 0.08, 0);
        blade.rotation.z = -s * (0.55 + i * 0.22);
        wingFan.add(blade);
      }
    });
    wingFan.position.set(0, 0.44, -0.34);
    groups.outfit.add(wingFan);
    animList.push((p, st) => {
      wingFan.scale.setScalar(st.scaleMul * (1 + Math.sin(p * 3.4) * 0.06));
    });
  }

  if (rarities.weapon === 'rare') {
    const tipStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.072, 0), rareMat);
    tipStar.position.set(0, 1.15, 0);
    groups.weapon.add(tipStar);
    animList.push((p, st) => {
      const wScale = st.isAttack ? 1.55 : st.scaleMul;
      tipStar.position.y = 1.15 + Math.sin(p * 4) * 0.05;
      tipStar.rotation.y = p * 3.2;
      tipStar.scale.setScalar(wScale);
    });
  } else if (rarities.weapon === 'epic') {
    const gyro = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.02, 8, 22), epicMat);
    gyro.position.set(0, 1.00, 0);
    gyro.rotation.x = 0.55;
    groups.weapon.add(gyro);
    animList.push((p, st) => {
      const wScale = st.isAttack ? 1.6 : st.scaleMul;
      gyro.rotation.y = p * 3.4;
      gyro.scale.setScalar(wScale);
    });
  } else if (rarities.weapon === 'legendary') {
    const g1 = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.02, 8, 24), legMat);
    const g2 = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.018, 8, 20), legMat);
    g1.position.set(0, 1.02, 0);
    g2.position.set(0, 1.02, 0);
    g2.rotation.x = Math.PI / 2;
    const embers = [0, 1, 2].map(() => {
      const e = new THREE.Mesh(new THREE.OctahedronGeometry(0.045, 0), legMat);
      groups.weapon.add(e);
      return e;
    });
    groups.weapon.add(g1, g2);
    animList.push((p, st) => {
      const wScale = st.isAttack ? 1.65 : st.scaleMul;
      g1.rotation.y = p * 3.6;
      g2.rotation.z = -p * 4.2;
      g1.scale.setScalar(wScale);
      g2.scale.setScalar(wScale);
      embers.forEach((e, i) => {
        const u = (p * 0.6 + i * 0.33) % 1;
        const a = p * 3 + i * 2.1;
        e.position.set(Math.cos(a) * 0.16, 0.85 + u * 0.45, Math.sin(a) * 0.16);
        e.scale.setScalar(wScale * (1 - u));
      });
    });
  }

  if (hasSetMatch) {
    const setRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.54, 0.02, 8, 28),
      mat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.78, transparent: true, opacity: 0.85 })
    );
    setRing.rotation.x = Math.PI / 2;
    setRing.position.y = 0.22;
    groups.outfit.add(setRing);
    animList.push((p, st) => {
      setRing.rotation.z = -p * 1.6;
      setRing.scale.setScalar(st.scaleMul);
    });
  }

  return groups;
}

/* ===================== 10. 축구 유니폼 번호 텍스처 캐시 ===================== */
const numberTexCache = {};
function getJerseyNumberMat(numStr, bgHex, fgHex) {
  const key = numStr + '_' + bgHex + '_' + fgHex;
  if (!numberTexCache[key]) {
    const cvs = document.createElement('canvas');
    cvs.width = 128;
    cvs.height = 128;
    const ctx = cvs.getContext('2d');
    ctx.fillStyle = bgHex;
    ctx.beginPath();
    ctx.arc(64, 64, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = fgHex;
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.fillStyle = fgHex;
    ctx.font = '900 68px "Noto Sans KR", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(numStr, 64, 69);
    const tex = new THREE.CanvasTexture(cvs);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.userData = { _sharedTex: true };
    numberTexCache[key] = new THREE.MeshToonMaterial({ map: tex, gradientMap: CEL_GRADIENT, transparent: true });
    numberTexCache[key].userData._sharedMat = true;
  }
  return numberTexCache[key];
}

/* ===================== 11. 27종 의상 3D 실루엣 빌더 (+ 벗기기 기본 튜닉) ===================== */
function buildOutfitDetails3D(outfitId, st, rig, isStripped) {
  const extras = rig.outfitExtras;
  clearAndDisposeGroup(extras);
  clearAndDisposeGroup(rig.armExtrasL);
  clearAndDisposeGroup(rig.armExtrasR);
  clearAndDisposeGroup(rig.legExtrasL);
  clearAndDisposeGroup(rig.legExtrasR);
  rig.capeMesh = null;

  const goldM = mat(0xFACC15);

  if (isStripped) {
    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.332, 0.032, 8, 24), goldM);
    belt.rotation.x = Math.PI / 2;
    belt.position.y = 0.16;
    const clasp = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), goldM);
    clasp.position.set(0.16, 0.50, 0.24);
    extras.add(belt, clasp);
    applyGroupOutlines(extras, 1.045, 0.09);
    return;
  }

  const trimM = mat(st.trim);
  const emblemM = mat(st.emblem, { emissive: st.emblem, emissiveIntensity: 0.45 });
  const whiteM = mat(0xFFFFFF);
  const skinCol = rig.skinMat.color.getHex();
  const skinSockM = mat(skinCol);

  function addCape(colorHex, wide = false) {
    const capeM = mat(colorHex, { doubleSide: true });
    const cape = new THREE.Mesh(
      new THREE.CylinderGeometry(wide ? 0.26 : 0.21, wide ? 0.50 : 0.43, wide ? 0.68 : 0.62, 18, 1, true, Math.PI * (wide ? 0.60 : 0.68), Math.PI * (wide ? 0.80 : 0.64)),
      capeM
    );
    cape.position.set(0, 0.25, -0.14);
    cape.rotation.x = 0.22;
    extras.add(cape);
    rig.capeMesh = cape;
  }

  function addSoccerKit(numStr, badgeBg, badgeFg, sockColor, stripeColor) {
    [-1, 1].forEach((s) => {
      const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.045, 0.04), trimM);
      vBar.position.set(s * 0.07, 0.495, 0.245);
      vBar.rotation.z = -s * 0.58;
      extras.add(vBar);
    });
    const numDisc = new THREE.Mesh(new THREE.CircleGeometry(0.125, 20), getJerseyNumberMat(numStr, badgeBg, badgeFg));
    numDisc.position.set(0, 0.34, 0.352);
    extras.add(numDisc);
    const shortsBand = new THREE.Mesh(new THREE.CylinderGeometry(0.328, 0.338, 0.075, 24), mat(st.pants));
    shortsBand.position.y = 0.10;
    extras.add(shortsBand);
    [rig.legExtrasL, rig.legExtrasR].forEach((le) => {
      const knee = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.07, 14), skinSockM);
      knee.position.y = -0.12;
      const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.102, 0.098, 0.11, 14), mat(sockColor));
      sock.position.y = -0.185;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.101, 0.016, 8, 18), mat(stripeColor));
      ring.rotation.x = Math.PI / 2;
      ring.position.y = -0.155;
      le.add(knee, sock, ring);
    });
  }

  switch (outfitId) {
    case 'armor_trainee': {
      const sash = new THREE.Mesh(new THREE.TorusGeometry(0.335, 0.055, 10, 26), mat(0xD97706));
      sash.position.set(0, 0.34, 0.01);
      sash.rotation.set(0.22, 0.1, 0.78);
      const rope = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.038, 8, 24), mat(0x92400E));
      rope.rotation.x = Math.PI / 2;
      rope.position.y = 0.16;
      const knot = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.15, 6, 8), mat(0x92400E));
      knot.position.set(0.12, 0.08, 0.33);
      knot.rotation.z = -0.25;
      extras.add(sash, rope, knot);
      break;
    }
    case 'armor_youth_soccer': {
      [-0.17, 0.17].forEach((x) => {
        const stp = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.36, 0.04), whiteM);
        stp.position.set(x, 0.33, 0.285);
        extras.add(stp);
      });
      addSoccerKit('7', '#0284C7', '#FFFFFF', 0xFFFFFF, 0x38BDF8);
      break;
    }
    case 'armor_bronze': {
      [-1, 1].forEach((s) => {
        const xStrap = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.44, 0.05), mat(0x78350F));
        xStrap.position.set(0, 0.36, 0.285);
        xStrap.rotation.z = s * 0.58;
        const pad = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), goldM);
        pad.scale.set(1.06, 0.76, 1.06);
        pad.position.set(s * 0.31, 0.50, 0);
        pad.rotation.z = -s * 0.26;
        extras.add(xStrap, pad);
      });
      for (let i = 0; i < 6; i++) {
        const a = -0.95 + (i / 5) * 1.9;
        const flap = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.17, 0.036), i % 2 ? mat(0xDC2626) : goldM);
        flap.position.set(Math.sin(a) * 0.325, 0.05, Math.cos(a) * 0.325);
        flap.rotation.y = a;
        extras.add(flap);
      }
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.345, 0.085, 22), goldM);
      belt.position.y = 0.16;
      extras.add(belt);
      addCape(0xDC2626, false);
      break;
    }
    case 'armor_hermes': {
      const scarfM = mat(0x38BDF8, { emissive: 0x0284C7, emissiveIntensity: 0.12 });
      const neckWrap = new THREE.Mesh(new THREE.TorusGeometry(0.225, 0.075, 12, 24), scarfM);
      neckWrap.rotation.x = Math.PI / 2;
      neckWrap.position.y = 0.525;
      const tailFront = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.055), scarfM);
      tailFront.position.set(-0.18, 0.35, 0.285);
      tailFront.rotation.z = 0.28;
      const tailTip = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.07, 0.06), goldM);
      tailTip.position.set(-0.22, 0.20, 0.295);
      tailTip.rotation.z = 0.28;
      const sash = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.338, 0.08, 22), mat(0x0EA5E9));
      sash.position.y = 0.17;
      extras.add(neckWrap, tailFront, tailTip, sash);
      [rig.legExtrasL, rig.legExtrasR].forEach((le, idx) => {
        const s = idx === 0 ? -1 : 1;
        const bw = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.22, 6), goldM);
        bw.position.set(s * 0.155, -0.22, 0.02);
        bw.rotation.z = -s * 1.15;
        le.add(bw);
      });
      addCape(0x38BDF8, false);
      break;
    }
    case 'armor_fire_soccer': {
      const diag = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.04), goldM);
      diag.position.set(0, 0.34, 0.285);
      diag.rotation.z = 0.65;
      extras.add(diag);
      addSoccerKit('10', '#B91C1C', '#FEF08A', 0xEF4444, 0xFACC15);
      [rig.armExtrasL, rig.armExtrasR].forEach((ae) => {
        const wb = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.112, 0.07, 14), mat(0xFACC15, { emissive: 0xF97316, emissiveIntensity: 0.3 }));
        wb.position.y = -0.17;
        ae.add(wb);
      });
      break;
    }
    case 'armor_artemis': {
      const shawl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.38, 0.26, 20, 1, false), mat(0x0F766E));
      shawl.position.set(0, 0.44, 0);
      shawl.rotation.z = 0.18;
      const brooch = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.024, 8, 16, Math.PI * 1.35), mat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.55 }));
      brooch.position.set(0.16, 0.45, 0.305);
      brooch.rotation.z = Math.PI * 0.65;
      const quiver = new THREE.Group();
      quiver.add(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.085, 0.44, 12), mat(0x78350F)));
      [-0.04, 0, 0.04].forEach((ax, i) => {
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.28, 8), mat(0xD97706));
        shaft.position.set(ax, 0.26, (i - 1) * 0.025);
        const fletch = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.10, 6), whiteM);
        fletch.position.set(ax, 0.40, (i - 1) * 0.025);
        quiver.add(shaft, fletch);
      });
      quiver.position.set(-0.24, 0.44, -0.26);
      quiver.rotation.z = 0.42;
      extras.add(shawl, brooch, quiver);
      addCape(0x0D9488, false);
      break;
    }
    case 'armor_hephaestus': {
      const apronM = mat(0x7C2D12);
      const steelM = mat(0x64748B);
      const lavaM = mat(0xF97316, { emissive: 0xEA580C, emissiveIntensity: 0.75 });
      const apronTop = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.075), apronM);
      apronTop.position.set(0, 0.33, 0.31);
      const apronSkirt = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.075), apronM);
      apronSkirt.position.set(0, 0.06, 0.325);
      [[-0.13, 0.44], [0.13, 0.44], [-0.15, 0.12], [0.15, 0.12]].forEach(([rx, ry]) => {
        const riv = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), steelM);
        riv.position.set(rx, ry, 0.355);
        extras.add(riv);
      });
      const forgeCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), lavaM);
      forgeCore.scale.set(1.2, 0.9, 0.5);
      forgeCore.position.set(0, 0.22, 0.365);
      [-0.14, 0.14].forEach((sx) => {
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 0.06), steelM);
        strap.position.set(sx, 0.51, 0.23);
        extras.add(strap);
      });
      [rig.armExtrasL, rig.armExtrasR].forEach((ae) => {
        const bracer = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.112, 0.11, 14), steelM);
        bracer.position.y = -0.15;
        ae.add(bracer);
      });
      extras.add(apronTop, apronSkirt, forgeCore);
      break;
    }
    case 'armor_poseidon': {
      const finM = mat(0x38BDF8, { emissive: 0x0284C7, emissiveIntensity: 0.22 });
      [-1, 1].forEach((s) => {
        const fin1 = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.34, 6), finM);
        fin1.position.set(s * 0.36, 0.56, 0.02);
        fin1.rotation.z = -s * 0.72;
        const fin2 = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.24, 6), goldM);
        fin2.position.set(s * 0.34, 0.45, 0.05);
        fin2.rotation.z = -s * 0.95;
        extras.add(fin1, fin2);
      });
      [[-0.11, 0.40], [0.11, 0.40], [0, 0.31], [-0.11, 0.23], [0.11, 0.23]].forEach(([sx, sy]) => {
        const sc = new THREE.Mesh(new THREE.SphereGeometry(0.082, 10, 10), finM);
        sc.scale.set(1.1, 0.85, 0.35);
        sc.position.set(sx, sy, 0.315);
        extras.add(sc);
      });
      const coralBelt = new THREE.Mesh(new THREE.TorusGeometry(0.335, 0.048, 10, 24), mat(0xFB7185));
      coralBelt.rotation.x = Math.PI / 2;
      coralBelt.position.y = 0.14;
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 14), emblemM);
      pearl.position.set(0, 0.14, 0.355);
      extras.add(coralBelt, pearl);
      addCape(0x0284C7, true);
      break;
    }
    case 'armor_athena': {
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.44, 0.26, 20), whiteM);
      skirt.position.y = 0.05;
      const skirtTrim = new THREE.Mesh(new THREE.TorusGeometry(0.435, 0.028, 8, 24), goldM);
      skirtTrim.rotation.x = Math.PI / 2;
      skirtTrim.position.y = -0.07;
      const aegis = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.045, 20), goldM);
      aegis.rotation.x = Math.PI / 2;
      aegis.position.set(0, 0.36, 0.31);
      const aegisGem = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 12), emblemM);
      aegisGem.position.set(0, 0.36, 0.338);
      [-1, 1].forEach((s) => {
        const wingPad = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), goldM);
        wingPad.scale.set(1.12, 0.72, 1.0);
        wingPad.position.set(s * 0.30, 0.51, 0);
        wingPad.rotation.z = -s * 0.25;
        extras.add(wingPad);
      });
      [rig.armExtrasL, rig.armExtrasR].forEach((ae) => {
        const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.024, 8, 16), goldM);
        cuff.rotation.x = Math.PI / 2;
        cuff.position.y = -0.17;
        ae.add(cuff);
      });
      extras.add(skirt, skirtTrim, aegis, aegisGem);
      addCape(0x2563EB, true);
      break;
    }
    case 'armor_heracles': {
      const furM = mat(0xD97706);
      const maneM = mat(0x92400E);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 10), i % 2 ? furM : maneM);
        tuft.position.set(Math.sin(a) * 0.28, 0.52, Math.cos(a) * 0.24);
        extras.add(tuft);
      }
      [-1, 1].forEach((s) => {
        const paw = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.18, 8, 10), furM);
        paw.position.set(s * 0.13, 0.36, 0.31);
        paw.rotation.z = s * 0.68;
        extras.add(paw);
      });
      const champBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.345, 0.355, 0.125, 24), maneM);
      champBelt.position.y = 0.16;
      const sunBuckle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 16), goldM);
      sunBuckle.rotation.x = Math.PI / 2;
      sunBuckle.position.set(0, 0.16, 0.34);
      extras.add(champBelt, sunBuckle);
      addCape(0xD97706, true);
      break;
    }
    case 'armor_champ_soccer': {
      addSoccerKit('1', '#1E3A8A', '#FACC15', 0x0F172A, 0xFACC15);
      [-1, 1].forEach((s) => {
        const ep = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.055, 0.14), goldM);
        ep.position.set(s * 0.29, 0.54, 0);
        ep.rotation.z = -s * 0.22;
        const stStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), emblemM);
        stStar.position.set(s * 0.31, 0.59, 0.02);
        extras.add(ep, stStar);
      });
      addCape(0xFACC15, true);
      break;
    }
    case 'armor_zeus': {
      const cloudM = mat(0xFFFFFF, { emissive: 0xE0F2FE, emissiveIntensity: 0.24 });
      const boltGlow = mat(0x38BDF8, { emissive: 0x38BDF8, emissiveIntensity: 0.78 });
      [[-0.32, 0.55, 0.06, 0.12], [-0.20, 0.55, 0.22, 0.105], [0.20, 0.55, 0.22, 0.105], [0.32, 0.55, 0.06, 0.12], [-0.24, 0.56, -0.18, 0.125], [0.24, 0.56, -0.18, 0.125]].forEach(([cx, cy, cz, r]) => {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), cloudM);
        puff.position.set(cx, cy, cz);
        extras.add(puff);
      });
      const bolt1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.17, 0.055), boltGlow);
      bolt1.position.set(-0.025, 0.41, 0.315);
      bolt1.rotation.z = -0.35;
      const bolt2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.17, 0.055), boltGlow);
      bolt2.position.set(0.025, 0.29, 0.318);
      bolt2.rotation.z = -0.35;
      const royalBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.348, 0.095, 24), goldM);
      royalBelt.position.y = 0.16;
      const beltOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), boltGlow);
      beltOrb.position.set(0, 0.16, 0.355);
      extras.add(bolt1, bolt2, royalBelt, beltOrb);
      addCape(0x1D4ED8, true);
      break;
    }
    case 'armor_eros': {
      const pinkM = mat(0xFB7185, { emissive: 0xEC4899, emissiveIntensity: 0.35 });
      const softPink = mat(0xFBCFE8);
      const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.048, 8, 22), pinkM);
      ribbon.rotation.x = Math.PI / 2;
      ribbon.position.y = 0.52;
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 10), pinkM);
      hl.position.set(-0.048, 0.36, 0.315);
      const hr = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 10), pinkM);
      hr.position.set(0.048, 0.36, 0.315);
      const hb = new THREE.Mesh(new THREE.ConeGeometry(0.098, 0.14, 8), pinkM);
      hb.rotation.z = Math.PI;
      hb.position.set(0, 0.28, 0.315);
      const tunicSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.42, 0.22, 20), softPink);
      tunicSkirt.position.y = 0.06;
      const gBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.335, 0.34, 0.07, 22), goldM);
      gBelt.position.y = 0.16;
      [-1, 1].forEach((s) => {
        const sw = new THREE.Mesh(new THREE.SphereGeometry(0.10, 10, 10), whiteM);
        sw.scale.set(1.3, 0.7, 0.55);
        sw.position.set(s * 0.32, 0.53, -0.02);
        sw.rotation.z = -s * 0.4;
        extras.add(sw);
      });
      extras.add(ribbon, hl, hr, hb, tunicSkirt, gBelt);
      addCape(0xF9A8D4, false);
      break;
    }
    case 'armor_ares': {
      const darkIron = mat(0x1E293B);
      const crimsonM = mat(0xDC2626, { emissive: 0x991B1B, emissiveIntensity: 0.2 });
      [-1, 1].forEach((s) => {
        const pad = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.60), crimsonM);
        pad.scale.set(1.15, 0.85, 1.05);
        pad.position.set(s * 0.33, 0.50, 0);
        pad.rotation.z = -s * 0.25;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.26, 6), goldM);
        spike.position.set(s * 0.44, 0.62, 0);
        spike.rotation.z = -s * 0.78;
        const plate = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.42, 0.055), darkIron);
        plate.position.set(0, 0.35, 0.295);
        plate.rotation.z = s * 0.56;
        extras.add(pad, spike, plate);
      });
      const warCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), mat(0xF97316, { emissive: 0xEA580C, emissiveIntensity: 0.7 }));
      warCore.scale.set(1.0, 1.2, 0.45);
      warCore.position.set(0, 0.36, 0.335);
      const wBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.345, 0.355, 0.10, 22), darkIron);
      wBelt.position.y = 0.16;
      [-0.20, 0, 0.20].forEach((sx) => {
        const stud = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.09, 6), goldM);
        stud.rotation.x = Math.PI / 2;
        stud.position.set(sx, 0.16, 0.37);
        extras.add(stud);
      });
      [rig.armExtrasL, rig.armExtrasR].forEach((ae) => {
        const bracer = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.112, 0.11, 14), darkIron);
        bracer.position.y = -0.15;
        ae.add(bracer);
      });
      extras.add(warCore, wBelt);
      addCape(0xB91C1C, true);
      break;
    }
    case 'armor_hades': {
      const obsidianM = mat(0x1E1B4B, { doubleSide: true });
      const violetM = mat(0x7C3AED, { emissive: 0x6D28D9, emissiveIntensity: 0.55 });
      const soulCyan = mat(0x38BDF8, { emissive: 0x38BDF8, emissiveIntensity: 0.85 });
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.28, 0.26, 18, 1, true, Math.PI * 0.65, Math.PI * 0.70), obsidianM);
      collar.position.set(0, 0.56, -0.04);
      extras.add(collar);
      [-1, 1].forEach((s) => {
        const flamePad = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.36, 6), violetM);
        flamePad.position.set(s * 0.35, 0.56, 0.02);
        flamePad.rotation.z = -s * 0.68;
        const innerF = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.24, 6), soulCyan);
        innerF.position.set(s * 0.38, 0.62, 0.06);
        innerF.rotation.z = -s * 0.58;
        extras.add(flamePad, innerF);
      });
      const clasp = new THREE.Mesh(new THREE.OctahedronGeometry(0.115, 0), soulCyan);
      clasp.scale.set(0.9, 1.25, 0.45);
      clasp.position.set(0, 0.36, 0.325);
      const claspRim = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.024, 8, 18), goldM);
      claspRim.position.set(0, 0.36, 0.325);
      const hBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.342, 0.35, 0.095, 24), violetM);
      hBelt.position.y = 0.16;
      const beltGem = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 12), soulCyan);
      beltGem.position.set(0, 0.16, 0.355);
      extras.add(clasp, claspRim, hBelt, beltGem);
      addCape(0x312E81, true);
      break;
    }
    case 'armor_lubu': {
      [-1, 1].forEach((s) => {
        const pad = new THREE.Mesh(new THREE.SphereGeometry(0.175, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), goldM);
        pad.position.set(s * 0.33, 0.50, 0);
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.05), goldM);
        strap.position.set(0, 0.35, 0.295);
        strap.rotation.z = s * 0.55;
        extras.add(pad, strap);
      });
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.345, 0.355, 0.10, 22), mat(0x1E293B));
      belt.position.y = 0.16;
      extras.add(belt);
      addCape(0x991B1B, true);
      break;
    }
    case 'armor_guanyu': {
      const jadeM = mat(0x10B981);
      [-1, 1].forEach((s) => {
        const pad = new THREE.Mesh(new THREE.SphereGeometry(0.165, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), goldM);
        pad.position.set(s * 0.32, 0.50, 0);
        extras.add(pad);
      });
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.05, 18), jadeM);
      plate.rotation.x = Math.PI / 2;
      plate.position.set(0, 0.36, 0.31);
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.345, 0.355, 0.10, 22), goldM);
      belt.position.y = 0.16;
      extras.add(plate, belt);
      addCape(0x065F46, true);
      break;
    }
    case 'armor_liubei': {
      const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.44, 0.26, 20), mat(0x991B1B));
      robe.position.y = 0.05;
      const sash = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.44, 0.05), goldM);
      sash.position.set(0, 0.35, 0.295);
      sash.rotation.z = 0.55;
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.342, 0.35, 0.095, 22), goldM);
      belt.position.y = 0.16;
      extras.add(robe, sash, belt);
      addCape(0xFACC15, true);
      break;
    }
    case 'armor_zhangfei': {
      const darkM = mat(0x0F172A);
      [-1, 1].forEach((s) => {
        const pad = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), darkM);
        pad.position.set(s * 0.34, 0.50, 0);
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.24, 6), goldM);
        spike.position.set(s * 0.45, 0.62, 0);
        spike.rotation.z = -s * 0.75;
        extras.add(pad, spike);
      });
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.36, 0.11, 22), goldM);
      belt.position.y = 0.16;
      extras.add(belt);
      addCape(0x7F1D1D, true);
      break;
    }
    case 'armor_zhaoyun': {
      const silverM = mat(0xE2E8F0);
      [-1, 1].forEach((s) => {
        const pad = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), silverM);
        pad.position.set(s * 0.31, 0.50, 0);
        extras.add(pad);
      });
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), emblemM);
      gem.position.set(0, 0.36, 0.325);
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.348, 0.09, 22), mat(0x0284C7));
      belt.position.y = 0.16;
      extras.add(gem, belt);
      addCape(0x0EA5E9, true);
      break;
    }
    case 'armor_huangzhong': {
      const shawl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.38, 0.22, 18), mat(0x92400E));
      shawl.position.set(0, 0.46, 0);
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.348, 0.095, 22), goldM);
      belt.position.y = 0.16;
      extras.add(shawl, belt);
      addCape(0xB45309, false);
      break;
    }
    case 'armor_zhugeliang': {
      const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.45, 0.28, 20), whiteM);
      robe.position.y = 0.05;
      const trim = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.028, 8, 24), mat(0x0284C7));
      trim.rotation.x = Math.PI / 2;
      trim.position.y = -0.07;
      const yinyang = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 18), goldM);
      yinyang.rotation.x = Math.PI / 2;
      yinyang.position.set(0, 0.36, 0.31);
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.335, 0.342, 0.085, 22), mat(0x1E293B));
      belt.position.y = 0.16;
      extras.add(robe, trim, yinyang, belt);
      addCape(0x38BDF8, true);
      break;
    }
    case 'armor_caocao': {
      const royalM = mat(0x312E81);
      [-1, 1].forEach((s) => {
        const pad = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), goldM);
        pad.position.set(s * 0.32, 0.50, 0);
        extras.add(pad);
      });
      const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.105, 0), emblemM);
      crest.position.set(0, 0.36, 0.33);
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.345, 0.352, 0.10, 22), royalM);
      belt.position.y = 0.16;
      extras.add(crest, belt);
      addCape(0x6D28D9, true);
      break;
    }
    case 'armor_xiahoudun': {
      const ironM = mat(0x1E293B);
      [-1, 1].forEach((s) => {
        const pad = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), ironM);
        pad.position.set(s * 0.33, 0.50, 0);
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.05), mat(0xDC2626));
        strap.position.set(0, 0.35, 0.295);
        strap.rotation.z = s * 0.55;
        extras.add(pad, strap);
      });
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.345, 0.355, 0.10, 22), goldM);
      belt.position.y = 0.16;
      extras.add(belt);
      addCape(0x991B1B, true);
      break;
    }
    case 'armor_machao': {
      const silverM = mat(0xE2E8F0);
      [-1, 1].forEach((s) => {
        const pad = new THREE.Mesh(new THREE.SphereGeometry(0.165, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), silverM);
        pad.position.set(s * 0.32, 0.50, 0);
        extras.add(pad);
      });
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.348, 0.095, 22), goldM);
      belt.position.y = 0.16;
      extras.add(belt);
      addCape(0xE2E8F0, true);
      break;
    }
    case 'armor_xuzhu': {
      const sash = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.06, 10, 24), mat(0x78350F));
      sash.position.set(0, 0.34, 0.01);
      sash.rotation.set(0.22, 0.1, 0.78);
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.36, 0.12, 22), mat(0x451A03));
      belt.position.y = 0.16;
      const buckle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 16), goldM);
      buckle.rotation.x = Math.PI / 2;
      buckle.position.set(0, 0.16, 0.35);
      extras.add(sash, belt, buckle);
      break;
    }
    case 'armor_zhouyu': {
      [-1, 1].forEach((s) => {
        const pad = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), goldM);
        pad.position.set(s * 0.32, 0.50, 0);
        extras.add(pad);
      });
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), emblemM);
      gem.position.set(0, 0.36, 0.325);
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.348, 0.095, 22), whiteM);
      belt.position.y = 0.16;
      extras.add(gem, belt);
      addCape(0xF97316, true);
      break;
    }
    default: {
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.335, 0.345, 0.09, 22), trimM);
      belt.position.y = 0.17;
      extras.add(belt);
      break;
    }
  }

  applyGroupOutlines(extras, 1.044, 0.095);
  applyGroupOutlines(rig.armExtrasL, 1.042, 0.095);
  applyGroupOutlines(rig.armExtrasR, 1.042, 0.095);
  applyGroupOutlines(rig.legExtrasL, 1.042, 0.095);
  applyGroupOutlines(rig.legExtrasR, 1.042, 0.095);
}

/* ===================== 12. 47종 3D 투구 빌더 (세트 27종 + 공룡 8종 + 동물 12종) ===================== */
function buildHelmet3D(helmetId) {
  const g = new THREE.Group();
  g.name = 'CustomHelmet3D';
  if (!helmetId) return g;

  const goldM = mat(0xFACC15, { emissive: 0xB45309, emissiveIntensity: 0.08 });
  const silverM = mat(0xE2E8F0);
  const bronzeM = mat(0xD97706);
  const whiteM = mat(0xFFFFFF);
  const redM = mat(0xEF4444);
  const cyanGlow = mat(0x38BDF8, { emissive: 0x38BDF8, emissiveIntensity: 0.65 });
  const fireGlow = mat(0xF97316, { emissive: 0xF97316, emissiveIntensity: 0.58 });

  const addHood = (c, rimC) => {
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.62, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.44), mat(c));
    h.scale.set(1.06, 0.96, 1.03);
    h.position.y = 0.62;
    g.add(h);
    if (rimC) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.57, 0.045, 8, 26), mat(rimC));
      r.rotation.x = Math.PI / 2;
      r.position.y = 0.80;
      g.add(r);
    }
  };

  switch (helmetId) {
    case 'helm_trainee': {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.605, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.40), mat(0x9A5016));
      cap.scale.set(1.06, 0.96, 1.03);
      cap.position.y = 0.62;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.052, 10, 28), bronzeM);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.80;
      const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), goldM);
      rivet.position.set(0, 0.82, 0.57);
      g.add(cap, rim, rivet);
      break;
    }
    case 'helm_youth_soccer': {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.08, 12, 28), whiteM);
      band.rotation.x = Math.PI / 2;
      band.position.y = 0.83;
      const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.565, 0.03, 8, 28), mat(0x0EA5E9));
      stripe.rotation.x = Math.PI / 2;
      stripe.position.y = 0.83;
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.105, 0), goldM);
      gem.position.set(0, 0.85, 0.59);
      g.add(band, stripe, gem);
      break;
    }
    case 'helm_bronze': {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.61, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), bronzeM);
      dome.scale.set(1.06, 0.96, 1.03);
      dome.position.y = 0.62;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.57, 0.048, 10, 28), goldM);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.80;
      const crest = new THREE.Mesh(new THREE.TorusGeometry(0.40, 0.11, 12, 20, Math.PI * 1.1), redM);
      crest.rotation.y = Math.PI / 2;
      crest.position.set(0, 1.01, -0.02);
      g.add(dome, rim, crest);
      break;
    }
    case 'helm_hermes': {
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.80, 0.072, 28), goldM);
      brim.position.y = 0.90;
      const crown = new THREE.Mesh(new THREE.SphereGeometry(0.52, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), goldM);
      crown.position.y = 0.90;
      [-1, 1].forEach((side) => {
        const wing = new THREE.Group();
        for (let i = 0; i < 3; i++) {
          const feather = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.24 - i * 0.035, 8, 12), whiteM);
          feather.position.set(side * (0.14 + i * 0.08), 0.11 - i * 0.06, -i * 0.07);
          feather.rotation.z = -side * (0.62 + i * 0.16);
          wing.add(feather);
        }
        wing.position.set(side * 0.54, 1.00, 0.02);
        g.add(wing);
      });
      g.add(brim, crown);
      break;
    }
    case 'helm_fire_soccer': {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.085, 12, 26), redM);
      band.rotation.x = Math.PI / 2;
      band.position.y = 0.83;
      for (let i = -2; i <= 2; i++) {
        const flame = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34 - Math.abs(i) * 0.05, 10), i === 0 ? goldM : fireGlow);
        const ang = i * 0.38;
        flame.position.set(Math.sin(ang) * 0.44, 1.02 + (2 - Math.abs(i)) * 0.04, Math.cos(ang) * 0.44);
        flame.rotation.z = -ang * 0.5;
        g.add(flame);
      }
      g.add(band);
      break;
    }
    case 'helm_artemis': {
      const tiara = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.055, 10, 26), silverM);
      tiara.rotation.x = Math.PI / 2;
      tiara.position.y = 0.85;
      const moon = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.068, 10, 22, Math.PI * 1.35), mat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.48 }));
      moon.position.set(0, 1.12, 0.44);
      moon.rotation.z = Math.PI * 0.65;
      g.add(tiara, moon);
      break;
    }
    case 'helm_hephaestus': {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.61, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), mat(0x475569));
      dome.scale.set(1.06, 0.96, 1.03);
      dome.position.y = 0.62;
      [-0.21, 0.21].forEach((x) => {
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.04, 10, 20), bronzeM);
        rim.position.set(x, 0.88, 0.50);
        const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.05, 16), mat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.65 }));
        lens.rotation.x = Math.PI / 2;
        lens.position.set(x, 0.88, 0.49);
        g.add(rim, lens);
      });
      g.add(dome);
      break;
    }
    case 'helm_poseidon': {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.49, 0.22, 20), goldM);
      base.position.y = 0.98;
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 8), goldM);
        spike.position.set(Math.sin(a) * 0.44, 1.21, Math.cos(a) * 0.44);
        g.add(spike);
      }
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 16), cyanGlow);
      pearl.position.set(0, 1.03, 0.51);
      const coralM = mat(0xFB7185);
      [-1, 1].forEach((s) => {
        const branch = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.26, 6, 10), coralM);
        branch.position.set(s * 0.54, 1.12, 0);
        branch.rotation.z = -s * 0.45;
        g.add(branch);
      });
      g.add(base, pearl);
      break;
    }
    case 'helm_athena': {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.61, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.41), goldM);
      dome.scale.set(1.06, 0.96, 1.03);
      dome.position.y = 0.62;
      const plume = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.10, 10, 20, Math.PI * 1.08), mat(0x2563EB));
      plume.rotation.y = Math.PI / 2;
      plume.position.set(0, 1.04, -0.04);
      [-0.16, 0.16].forEach((x) => {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 14), cyanGlow);
        eye.position.set(x, 0.93, 0.47);
        g.add(eye);
      });
      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.15, 6), mat(0xF97316));
      beak.rotation.x = Math.PI;
      beak.position.set(0, 0.85, 0.54);
      g.add(dome, plume, beak);
      break;
    }
    case 'helm_heracles': {
      const hood = new THREE.Mesh(new THREE.SphereGeometry(0.62, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.44), mat(0xD97706));
      hood.scale.set(1.06, 0.96, 1.03);
      hood.position.y = 0.62;
      const goldFur = mat(0xFACC15);
      [-0.42, 0.42].forEach((x) => {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 14), goldFur);
        ear.position.set(x, 1.10, 0.08);
        g.add(ear);
      });
      const snout = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 12), goldFur);
      snout.scale.set(1.2, 0.72, 0.85);
      snout.position.set(0, 0.98, 0.46);
      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), mat(0x78350F));
      nose.position.set(0, 0.98, 0.64);
      g.add(hood, snout, nose);
      break;
    }
    case 'helm_champ_soccer': {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.07, 10, 28), goldM);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.90;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), goldM);
        leaf.scale.set(0.65, 1.45, 0.36);
        leaf.position.set(Math.sin(a) * 0.58, 1.00, Math.cos(a) * 0.58);
        leaf.rotation.y = a;
        leaf.rotation.z = 0.28;
        g.add(leaf);
      }
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), mat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.58 }));
      star.position.set(0, 1.18, 0.40);
      g.add(ring, star);
      break;
    }
    case 'helm_zeus': {
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.50, 0.24, 16), goldM);
      crown.position.y = 0.98;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const ray = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.38, 6), i % 2 === 0 ? cyanGlow : goldM);
        ray.position.set(Math.sin(a) * 0.46, 1.25, Math.cos(a) * 0.46);
        g.add(ray);
      }
      const bolt = new THREE.Mesh(new THREE.ConeGeometry(0.105, 0.44, 4), cyanGlow);
      bolt.position.set(0, 1.29, 0.49);
      bolt.rotation.z = 0.25;
      g.add(crown, bolt);
      break;
    }
    case 'helm_eros': {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.055, 10, 28), goldM);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.88;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 8), goldM);
        leaf.scale.set(0.65, 1.4, 0.35);
        leaf.position.set(Math.sin(a) * 0.57, 0.96, Math.cos(a) * 0.57);
        leaf.rotation.y = a;
        leaf.rotation.z = 0.25;
        g.add(leaf);
      }
      const pinkHeartM = mat(0xFB7185, { emissive: 0xEC4899, emissiveIntensity: 0.65 });
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 12), pinkHeartM);
      hl.position.set(-0.07, 1.15, 0.45);
      const hr = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 12), pinkHeartM);
      hr.position.set(0.07, 1.15, 0.45);
      const hb = new THREE.Mesh(new THREE.ConeGeometry(0.145, 0.19, 8), pinkHeartM);
      hb.rotation.z = Math.PI;
      hb.position.set(0, 1.03, 0.45);
      g.add(ring, hl, hr, hb);
      break;
    }
    case 'helm_ares': {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.615, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), mat(0x1E293B));
      dome.scale.set(1.06, 0.96, 1.03);
      dome.position.y = 0.62;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.57, 0.05, 10, 28), goldM);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.80;
      const crest = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.115, 12, 20, Math.PI * 1.15), redM);
      crest.rotation.y = Math.PI / 2;
      crest.position.set(0, 1.04, -0.02);
      [-1, 1].forEach((s) => {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.44, 8), goldM);
        horn.position.set(s * 0.56, 1.08, 0.08);
        horn.rotation.z = -s * 0.52;
        g.add(horn);
      });
      g.add(dome, rim, crest);
      break;
    }
    case 'helm_hades': {
      const obsidianM = mat(0x1E1B4B);
      const violetGlow = mat(0xA855F7, { emissive: 0x7C3AED, emissiveIntensity: 0.72 });
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.50, 0.24, 18), obsidianM);
      base.position.y = 0.98;
      const trim = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.04, 8, 24), violetGlow);
      trim.rotation.x = Math.PI / 2;
      trim.position.y = 0.90;
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const spire = new THREE.Mesh(new THREE.ConeGeometry(0.095, i === 0 ? 0.48 : 0.36, 6), i === 0 ? cyanGlow : obsidianM);
        spire.position.set(Math.sin(a) * 0.46, 1.24 + (i === 0 ? 0.05 : 0), Math.cos(a) * 0.46);
        g.add(spire);
      }
      const soulGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.145, 0), cyanGlow);
      soulGem.scale.set(0.85, 1.25, 0.65);
      soulGem.position.set(0, 1.05, 0.51);
      g.add(base, trim, soulGem);
      break;
    }
    case 'helm_lubu': {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.50, 0.22, 18), goldM);
      base.position.y = 0.97;
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), redM);
      gem.position.set(0, 0.99, 0.52);
      [-1, 1].forEach((s) => {
        const p1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.58, 8, 12), redM);
        p1.position.set(s * 0.46, 1.38, -0.04);
        p1.rotation.z = -s * 0.62;
        const p2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.34, 8, 10), goldM);
        p2.position.set(s * 0.72, 1.54, -0.10);
        p2.rotation.z = -s * 1.05;
        g.add(p1, p2);
      });
      g.add(base, gem);
      break;
    }
    case 'helm_guanyu': {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.61, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), mat(0x047857));
      dome.scale.set(1.06, 0.96, 1.03);
      dome.position.y = 0.62;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.57, 0.05, 10, 28), goldM);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.80;
      const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), goldM);
      crest.position.set(0, 0.96, 0.55);
      g.add(dome, rim, crest);
      break;
    }
    case 'helm_liubei': {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.50, 0.24, 18), goldM);
      base.position.y = 0.98;
      const board = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.06, 0.54), mat(0x991B1B));
      board.position.y = 1.12;
      [-0.24, 0, 0.24].forEach((x) => {
        const bead = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), cyanGlow);
        bead.position.set(x, 1.02, 0.30);
        g.add(bead);
      });
      g.add(base, board);
      break;
    }
    case 'helm_zhangfei': {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.615, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), mat(0x1E293B));
      dome.scale.set(1.06, 0.96, 1.03);
      dome.position.y = 0.62;
      [-1, 1].forEach((s) => {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.42, 8), goldM);
        horn.position.set(s * 0.55, 1.08, 0.06);
        horn.rotation.z = -s * 0.5;
        g.add(horn);
      });
      g.add(dome);
      break;
    }
    case 'helm_zhaoyun': {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.61, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.41), silverM);
      dome.scale.set(1.06, 0.96, 1.03);
      dome.position.y = 0.62;
      const plume = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.42, 8), cyanGlow);
      plume.position.set(0, 1.24, -0.04);
      g.add(dome, plume);
      break;
    }
    case 'helm_huangzhong': {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.555, 0.065, 10, 28), redM);
      band.rotation.x = Math.PI / 2;
      band.position.y = 0.83;
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.06), goldM);
      plate.position.set(0, 0.84, 0.56);
      g.add(band, plate);
      break;
    }
    case 'helm_zhugeliang': {
      const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 0.34, 6), mat(0x1E293B));
      hat.position.y = 0.98;
      const trim = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.038, 8, 24), goldM);
      trim.rotation.x = Math.PI / 2;
      trim.position.y = 0.83;
      const jade = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), cyanGlow);
      jade.position.set(0, 0.96, 0.50);
      g.add(hat, trim, jade);
      break;
    }
    case 'helm_caocao': {
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.50, 0.24, 18), mat(0x1E1B4B));
      crown.position.y = 0.98;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.045, 8, 24), goldM);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.90;
      const crest = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.38, 6), goldM);
      crest.position.set(0, 1.24, 0.38);
      g.add(crown, rim, crest);
      break;
    }
    case 'helm_xiahoudun': {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.61, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), mat(0x334155));
      dome.scale.set(1.06, 0.96, 1.03);
      dome.position.y = 0.62;
      const fang = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.38, 6), redM);
      fang.position.set(0, 1.22, 0.22);
      g.add(dome, fang);
      break;
    }
    case 'helm_machao': {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.61, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), silverM);
      dome.scale.set(1.06, 0.96, 1.03);
      dome.position.y = 0.62;
      [-0.38, 0.38].forEach((x) => {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), goldM);
        ear.position.set(x, 1.10, 0.08);
        g.add(ear);
      });
      g.add(dome);
      break;
    }
    case 'helm_xuzhu': {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.555, 0.068, 10, 28), mat(0x451A03));
      band.rotation.x = Math.PI / 2;
      band.position.y = 0.83;
      [-0.24, 0, 0.24].forEach((x) => {
        const stud = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), silverM);
        stud.position.set(x, 0.84, 0.55);
        g.add(stud);
      });
      g.add(band);
      break;
    }
    case 'helm_zhouyu': {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.48, 0.20, 18), goldM);
      base.position.y = 0.96;
      const ruby = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), fireGlow);
      ruby.position.set(0, 0.98, 0.50);
      g.add(base, ruby);
      break;
    }
    case 'helm_dino_tyranno': {
      addHood(0x16A34A, 0x86EFAC);
      [-0.24, -0.08, 0.08, 0.24].forEach((x) => {
        const t = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.13, 5), whiteM);
        t.rotation.x = Math.PI;
        t.position.set(x, 0.77, 0.56);
        g.add(t);
      });
      [-0.22, 0.22].forEach((x) => {
        const e = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), goldM);
        e.position.set(x, 1.02, 0.44);
        g.add(e);
      });
      break;
    }
    case 'helm_dino_spino': {
      addHood(0xB91C1C, 0x1E293B);
      const sail = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.06, 18, 1, false, 0, Math.PI), fireGlow);
      sail.rotation.z = Math.PI / 2;
      sail.rotation.y = Math.PI / 2;
      sail.position.set(0, 1.04, -0.04);
      g.add(sail);
      break;
    }
    case 'helm_dino_triceratops': {
      addHood(0xB45309, 0xFDE68A);
      const frill = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.58, 0.07, 18, 1, false, -Math.PI * 0.4, Math.PI * 0.8), mat(0x92400E));
      frill.rotation.x = 0.45;
      frill.position.set(0, 1.06, -0.18);
      [-0.26, 0.26].forEach((x) => {
        const h = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.44, 8), whiteM);
        h.rotation.x = Math.PI * 0.36;
        h.position.set(x, 0.98, 0.58);
        g.add(h);
      });
      const noseH = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.22, 8), whiteM);
      noseH.rotation.x = Math.PI * 0.32;
      noseH.position.set(0, 0.86, 0.62);
      g.add(frill, noseH);
      break;
    }
    case 'helm_dino_stegosaurus': {
      addHood(0x0D9488, 0x99F6E4);
      [-0.32, -0.12, 0.08, 0.28].forEach((z, i) => {
        const p = new THREE.Mesh(new THREE.OctahedronGeometry(0.14 - Math.abs(i - 1.5) * 0.015, 0), fireGlow);
        p.scale.set(0.35, 1.25, 1.0);
        p.position.set(0, 1.18 - Math.abs(z) * 0.22, z);
        g.add(p);
      });
      break;
    }
    case 'helm_dino_pteranodon': {
      addHood(0x0284C7, 0xBAE6FD);
      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.52, 6), fireGlow);
      beak.rotation.x = Math.PI * 0.48;
      beak.position.set(0, 0.88, 0.68);
      const crest = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.54, 6), mat(0x0369A1));
      crest.rotation.x = -Math.PI * 0.42;
      crest.position.set(0, 1.10, -0.56);
      g.add(beak, crest);
      break;
    }
    case 'helm_dino_ankylosaurus': {
      addHood(0x4D7C0F, 0xD9F99D);
      [-1, 1].forEach((s) => {
        [0.14, -0.14].forEach((z) => {
          const sp = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.28, 6), whiteM);
          sp.position.set(s * 0.62, 0.92, z);
          sp.rotation.z = -s * 1.1;
          g.add(sp);
        });
      });
      break;
    }
    case 'helm_dino_parasauro': {
      addHood(0x7E22CE, 0xE9D5FF);
      const tube = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.56, 8, 12), redM);
      tube.rotation.x = -0.78;
      tube.position.set(0, 1.16, -0.24);
      g.add(tube);
      break;
    }
    case 'helm_dino_brachio': {
      addHood(0x10B981, 0xA7F3D0);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.12, 0.46, 12), mat(0x10B981));
      neck.position.set(0, 1.24, 0.08);
      const miniHead = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), mat(0x34D399));
      miniHead.scale.set(0.9, 0.85, 1.3);
      miniHead.position.set(0, 1.48, 0.14);
      g.add(neck, miniHead);
      break;
    }
    case 'helm_animal_whitetiger': {
      addHood(0xF8FAFC, 0x1E293B);
      [-0.40, 0.40].forEach((x) => {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), whiteM);
        ear.position.set(x, 1.08, 0.08);
        g.add(ear);
      });
      const wang = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.04), redM);
      wang.position.set(0, 0.94, 0.56);
      g.add(wang);
      break;
    }
    case 'helm_animal_stag': {
      addHood(0x92400E, 0xFDE68A);
      [-1, 1].forEach((s) => {
        const main = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.048, 0.54, 8), goldM);
        main.position.set(s * 0.34, 1.24, 0.04);
        main.rotation.z = -s * 0.42;
        const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.035, 0.28, 8), goldM);
        branch.position.set(s * 0.26, 1.32, 0.06);
        branch.rotation.z = s * 0.35;
        g.add(main, branch);
      });
      break;
    }
    case 'helm_animal_shark': {
      addHood(0x0284C7, 0xE0F2FE);
      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 6), mat(0x0369A1));
      fin.rotation.x = -0.35;
      fin.position.set(0, 1.24, -0.06);
      [-0.22, -0.07, 0.07, 0.22].forEach((x) => {
        const t = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.11, 4), whiteM);
        t.rotation.x = Math.PI;
        t.position.set(x, 0.77, 0.56);
        g.add(t);
      });
      g.add(fin);
      break;
    }
    case 'helm_animal_octopus': {
      addHood(0xEA580C, 0xFDBA74);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.34, 6, 10), mat(0xF97316));
        leg.position.set(Math.sin(a) * 0.56, 0.72, Math.cos(a) * 0.56);
        leg.rotation.z = -Math.sin(a) * 0.35;
        g.add(leg);
      }
      break;
    }
    case 'helm_animal_fox': {
      addHood(0xEA580C, 0xFFF7ED);
      [-1, 1].forEach((s) => {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.38, 6), mat(0xEA580C));
        ear.position.set(s * 0.38, 1.16, 0.06);
        ear.rotation.z = -s * 0.28;
        g.add(ear);
      });
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), redM);
      orb.position.set(0, 0.92, 0.56);
      g.add(orb);
      break;
    }
    case 'helm_animal_panda': {
      addHood(0xFFFFFF, 0x1E293B);
      const blackM = mat(0x1E293B);
      [-0.42, 0.42].forEach((x) => {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), blackM);
        ear.position.set(x, 1.08, 0.06);
        g.add(ear);
      });
      const leaf = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.22, 6, 8), mat(0x22C55E));
      leaf.position.set(0.54, 0.96, 0.22);
      leaf.rotation.z = -0.65;
      g.add(leaf);
      break;
    }
    case 'helm_animal_elephant': {
      addHood(0x94A3B8, 0xE2E8F0);
      [-1, 1].forEach((s) => {
        const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.06, 16), mat(0x94A3B8));
        ear.rotation.x = Math.PI / 2;
        ear.position.set(s * 0.64, 0.86, 0.02);
        g.add(ear);
      });
      const trunk = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.065, 8, 16, Math.PI * 1.1), mat(0x94A3B8));
      trunk.rotation.y = Math.PI / 2;
      trunk.position.set(0, 0.96, 0.58);
      g.add(trunk);
      break;
    }
    case 'helm_animal_parrot': {
      addHood(0xDC2626, 0xFACC15);
      [-0.14, 0, 0.14].forEach((x, idx) => {
        const f = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.34, 6), idx === 1 ? goldM : cyanGlow);
        f.position.set(x, 1.22, 0.04);
        f.rotation.z = -x * 1.2;
        g.add(f);
      });
      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 6), goldM);
      beak.rotation.x = Math.PI * 0.68;
      beak.position.set(0, 0.84, 0.60);
      g.add(beak);
      break;
    }
    case 'helm_animal_frog': {
      addHood(0x4ADE80, 0xBBF7D0);
      [-0.32, 0.32].forEach((x) => {
        const eyeBall = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), mat(0x4ADE80));
        eyeBall.position.set(x, 1.12, 0.24);
        const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), mat(0x1E293B));
        pupil.position.set(x, 1.14, 0.37);
        g.add(eyeBall, pupil);
      });
      break;
    }
    case 'helm_animal_rabbit': {
      addHood(0xFFFFFF, 0xFBCFE8);
      const earL = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.44, 8, 12), whiteM);
      earL.position.set(-0.26, 1.28, 0.04);
      const earR = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.36, 8, 12), whiteM);
      earR.position.set(0.32, 1.16, 0.12);
      earR.rotation.z = -0.85;
      g.add(earL, earR);
      break;
    }
    case 'helm_animal_bee': {
      addHood(0xFACC15, 0x1E293B);
      [-1, 1].forEach((s) => {
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.28, 8), mat(0x1E293B));
        stem.position.set(s * 0.22, 1.18, 0.18);
        stem.rotation.z = -s * 0.25;
        const tip = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), goldM);
        tip.position.set(s * 0.26, 1.32, 0.18);
        g.add(stem, tip);
      });
      break;
    }
    case 'helm_animal_penguin': {
      addHood(0x1E293B, 0xFFFFFF);
      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 6), fireGlow);
      beak.rotation.x = Math.PI * 0.55;
      beak.position.set(0, 0.86, 0.58);
      [-1, 1].forEach((s) => {
        const wing = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.28, 6, 10), mat(0x1E293B));
        wing.position.set(s * 0.62, 0.84, 0.04);
        wing.rotation.z = -s * 0.45;
        g.add(wing);
      });
      g.add(beak);
      break;
    }
    default:
      break;
  }

  applyGroupOutlines(g, 1.044, 0.09);
  return g;
}

/* ===================== 13. 47종 3D 무기 빌더 (세트 27종 + 푸드 20종) ===================== */
function buildWeapon3D(weaponId) {
  const g = new THREE.Group();
  g.name = 'CustomWeapon3D';
  if (!weaponId) return g;

  const woodM = mat(0xB45309);
  const darkWood = mat(0x78350F);
  const goldM = mat(0xFACC15, { emissive: 0xB45309, emissiveIntensity: 0.08 });
  const bronzeM = mat(0xD97706);
  const silverM = mat(0xE2E8F0);
  const whiteM = mat(0xFFFFFF);
  const blackM = mat(0x1E293B);
  const cyanGlow = mat(0x38BDF8, { emissive: 0x38BDF8, emissiveIntensity: 0.72 });
  const fireGlow = mat(0xF97316, { emissive: 0xF97316, emissiveIntensity: 0.65 });

  function addSoccerBall(yPos, radius, primaryM, patchM) {
    const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(radius, 1), primaryM);
    ball.position.y = yPos;
    const pent = new THREE.Mesh(new THREE.DodecahedronGeometry(radius * 0.96, 0), patchM);
    pent.position.y = yPos;
    g.add(ball, pent);
  }

  switch (weaponId) {
    case 'weapon_wood': {
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.34, 12), darkWood);
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.085, 0.13), woodM);
      guard.position.y = 0.18;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.80, 0.07), mat(0xD97706));
      blade.position.y = 0.60;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.24, 4), mat(0xD97706));
      tip.rotation.y = Math.PI / 4;
      tip.position.y = 1.12;
      g.add(handle, guard, blade, tip);
      break;
    }
    case 'weapon_soccer_basic': {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.72, 12), silverM);
      pole.position.y = 0.30;
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.075, 0.17, 16), goldM);
      cup.position.y = 0.70;
      addSoccerBall(0.98, 0.26, whiteM, blackM);
      g.add(pole, cup);
      break;
    }
    case 'weapon_bronze_spear': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 1.42, 12), darkWood);
      shaft.position.y = 0.50;
      const head = new THREE.Mesh(new THREE.ConeGeometry(0.145, 0.44, 6), bronzeM);
      head.position.y = 1.40;
      const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.13, 0.22, 10), mat(0xEF4444));
      tassel.position.y = 1.10;
      g.add(shaft, head, tassel);
      break;
    }
    case 'weapon_hermes_staff': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 1.24, 12), goldM);
      shaft.position.y = 0.50;
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 16), cyanGlow);
      orb.position.y = 1.22;
      [-1, 1].forEach((s) => {
        const wing = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.32, 8, 12), whiteM);
        wing.position.set(s * 0.26, 1.15, 0);
        wing.rotation.z = -s * 0.88;
        g.add(wing);
      });
      g.add(shaft, orb);
      break;
    }
    case 'weapon_fire_soccer': {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.78, 12), mat(0xB91C1C));
      pole.position.y = 0.34;
      addSoccerBall(0.96, 0.26, mat(0xFEF08A, { emissive: 0xF59E0B, emissiveIntensity: 0.45 }), mat(0xDC2626));
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.055, 10, 22), fireGlow);
      halo.position.y = 0.96;
      g.add(pole, halo);
      break;
    }
    case 'weapon_artemis_bow': {
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.06, 10, 24, Math.PI * 1.15), silverM);
      arc.position.set(0, 0.34, 0.16);
      arc.rotation.y = Math.PI / 2;
      arc.rotation.z = -Math.PI * 0.56;
      const arrow = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.94, 8), mat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.58 }));
      arrow.rotation.x = Math.PI / 2;
      arrow.position.set(0, 0.34, 0.36);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.20, 6), cyanGlow);
      tip.rotation.x = Math.PI / 2;
      tip.position.set(0, 0.34, 0.88);
      g.add(arc, arrow, tip);
      break;
    }
    case 'weapon_hephaestus_hammer': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.065, 1.0, 12), darkWood);
      shaft.position.y = 0.42;
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.36, 0.38), mat(0x334155));
      head.position.y = 0.98;
      const core = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.13, 0.40), fireGlow);
      core.position.y = 0.98;
      g.add(shaft, head, core);
      break;
    }
    case 'weapon_poseidon_trident': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 1.32, 12), goldM);
      shaft.position.y = 0.48;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.095, 0.095), goldM);
      bar.position.y = 1.18;
      [-0.26, 0, 0.26].forEach((x, idx) => {
        const h = idx === 1 ? 0.52 : 0.38;
        const prong = new THREE.Mesh(new THREE.ConeGeometry(0.072, h, 8), goldM);
        prong.position.set(x, 1.20 + h * 0.5, 0);
        g.add(prong);
      });
      const gem = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), cyanGlow);
      gem.position.set(0, 1.18, 0.06);
      g.add(shaft, bar, gem);
      break;
    }
    case 'weapon_athena_spear': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 1.38, 12), goldM);
      shaft.position.y = 0.50;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.44, 6), silverM);
      tip.position.y = 1.38;
      const aegis = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.065, 20), goldM);
      aegis.rotation.x = Math.PI / 2;
      aegis.position.set(0, 0.90, 0.07);
      const gem = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 12), cyanGlow);
      gem.position.set(0, 0.90, 0.12);
      g.add(shaft, tip, aegis, gem);
      break;
    }
    case 'weapon_heracles_club': {
      const club = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.065, 1.22, 14), goldM);
      club.position.y = 0.54;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const stud = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), mat(0xFEF08A));
        stud.position.set(Math.sin(a) * 0.20, 0.84 + (i % 2) * 0.16, Math.cos(a) * 0.20);
        g.add(stud);
      }
      g.add(club);
      break;
    }
    case 'weapon_champ_trophy': {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 0.54, 14), goldM);
      stem.position.y = 0.26;
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.15, 0.44, 20), goldM);
      cup.position.y = 0.74;
      [-1, 1].forEach((s) => {
        const hdl = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.038, 8, 16), goldM);
        hdl.position.set(s * 0.28, 0.76, 0);
        g.add(hdl);
      });
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.19, 0), mat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.65 }));
      star.position.y = 1.12;
      g.add(stem, cup, star);
      break;
    }
    case 'weapon_zeus_bolt': {
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.46, 12), mat(0x1D4ED8));
      grip.position.y = 0.16;
      const seg1 = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.48, 0.11), goldM);
      seg1.position.set(-0.075, 0.58, 0);
      seg1.rotation.z = -0.35;
      const seg2 = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.48, 0.11), goldM);
      seg2.position.set(0.075, 0.94, 0);
      seg2.rotation.z = 0.35;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.42, 4), cyanGlow);
      tip.position.set(0, 1.32, 0);
      g.add(grip, seg1, seg2, tip);
      break;
    }
    case 'weapon_eros_bow': {
      const pinkGlow = mat(0xF472B6, { emissive: 0xEC4899, emissiveIntensity: 0.65 });
      const bow = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.052, 10, 22, Math.PI * 1.14), goldM);
      bow.position.set(0, 0.56, 0);
      bow.rotation.z = -Math.PI * 0.57;
      const bowStr = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.88, 6), whiteM);
      bowStr.position.set(-0.08, 0.56, 0);
      const arrowShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.92, 8), goldM);
      arrowShaft.rotation.z = -Math.PI / 2;
      arrowShaft.position.set(0.24, 0.56, 0.05);
      const hTip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.22, 6), pinkGlow);
      hTip.rotation.z = -Math.PI / 2;
      hTip.position.set(0.74, 0.56, 0.05);
      [-1, 1].forEach((s) => {
        const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 12), pinkGlow);
        lobe.position.set(0.64, 0.56 + s * 0.068, 0.05);
        g.add(lobe);
      });
      const fletch = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.18, 4), whiteM);
      fletch.rotation.z = Math.PI / 2;
      fletch.position.set(-0.20, 0.56, 0.05);
      g.add(bow, bowStr, arrowShaft, hTip, fletch);
      break;
    }
    case 'weapon_ares_axe': {
      const crimsonM = mat(0xDC2626, { emissive: 0x7F1D1D, emissiveIntensity: 0.18 });
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.062, 1.38, 12), blackM);
      shaft.position.y = 0.50;
      const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.088, 10, 10), goldM);
      pommel.position.y = -0.18;
      const housing = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.28, 0.15), blackM);
      housing.position.y = 1.02;
      const ringTop = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.032, 8, 16), goldM);
      ringTop.rotation.x = Math.PI / 2;
      ringTop.position.y = 0.84;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 6), goldM);
      spike.position.y = 1.32;
      [-1, 1].forEach((s) => {
        const innerBlade = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.085), crimsonM);
        innerBlade.position.set(s * 0.16, 1.02, 0);
        const outerBlade = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.075, 16), crimsonM);
        outerBlade.rotation.x = Math.PI / 2;
        outerBlade.scale.set(0.62, 1.0, 1.05);
        outerBlade.position.set(s * 0.26, 1.02, 0);
        const edge = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.038, 8, 18, Math.PI * 0.92), silverM);
        edge.position.set(s * 0.23, 1.02, 0);
        edge.rotation.z = s === 1 ? -Math.PI * 0.46 : Math.PI * 0.54;
        g.add(innerBlade, outerBlade, edge);
      });
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), fireGlow);
      core.position.set(0, 1.02, 0.085);
      g.add(shaft, pommel, housing, ringTop, spike, core);
      break;
    }
    case 'weapon_hades_bident': {
      const obsidianM = mat(0x1E1B4B);
      const violetGlow = mat(0xA855F7, { emissive: 0x7C3AED, emissiveIntensity: 0.65 });
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.050, 0.056, 1.24, 12), obsidianM);
      shaft.position.y = 0.44;
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.036, 8, 16), violetGlow);
      collar.rotation.x = Math.PI / 2;
      collar.position.y = 0.96;
      const crossBar = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.11, 0.11), obsidianM);
      crossBar.position.y = 1.04;
      [-1, 1].forEach((s) => {
        const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.056, 0.34, 10), obsidianM);
        lower.position.set(s * 0.22, 1.22, 0);
        lower.rotation.z = -s * 0.10;
        const prong = new THREE.Mesh(new THREE.ConeGeometry(0.088, 0.46, 6), silverM);
        prong.position.set(s * 0.24, 1.56, 0);
        prong.rotation.z = s * 0.08;
        const barb = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.18, 4), violetGlow);
        barb.position.set(s * 0.29, 1.24, 0);
        barb.rotation.z = -s * 0.85;
        g.add(lower, prong, barb);
      });
      const soulCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.145, 0), cyanGlow);
      soulCore.scale.set(0.88, 1.24, 0.88);
      soulCore.position.set(0, 1.34, 0);
      const soulHalo = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.025, 8, 20), violetGlow);
      soulHalo.position.set(0, 1.34, 0);
      g.add(shaft, collar, crossBar, soulCore, soulHalo);
      break;
    }
    case 'weapon_lubu': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 1.50, 12), blackM);
      shaft.position.y = 0.54;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.46, 6), silverM);
      tip.position.y = 1.48;
      const crescent = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.045, 8, 18, Math.PI * 1.15), silverM);
      crescent.position.set(0.18, 1.16, 0);
      crescent.rotation.z = -Math.PI * 0.58;
      g.add(shaft, tip, crescent);
      break;
    }
    case 'weapon_guanyu': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.06, 1.44, 12), goldM);
      shaft.position.y = 0.50;
      const blade = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.065, 18, 1, false, 0, Math.PI), silverM);
      blade.rotation.x = Math.PI / 2;
      blade.scale.set(0.75, 1.0, 1.45);
      blade.position.set(0.10, 1.24, 0);
      const dragon = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), mat(0x10B981, { emissive: 0x059669, emissiveIntensity: 0.6 }));
      dragon.position.set(0, 0.96, 0);
      g.add(shaft, blade, dragon);
      break;
    }
    case 'weapon_liubei': {
      [-0.08, 0.08].forEach((x, idx) => {
        const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.30, 10), goldM);
        hilt.position.set(x, 0.02, 0);
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.88, 0.04), idx === 0 ? goldM : silverM);
        blade.position.set(x, 0.62, 0);
        blade.rotation.z = idx === 0 ? 0.08 : -0.08;
        g.add(hilt, blade);
      });
      break;
    }
    case 'weapon_zhangfei': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 1.48, 12), blackM);
      shaft.position.y = 0.52;
      const s1 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.26, 0.05), silverM);
      s1.position.set(-0.04, 1.24, 0);
      s1.rotation.z = -0.32;
      const s2 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.26, 0.05), silverM);
      s2.position.set(0.04, 1.44, 0);
      s2.rotation.z = 0.32;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.24, 4), silverM);
      tip.position.set(-0.02, 1.64, 0);
      g.add(shaft, s1, s2, tip);
      break;
    }
    case 'weapon_zhaoyun': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 1.48, 12), silverM);
      shaft.position.y = 0.52;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.125, 0.48, 6), cyanGlow);
      tip.position.y = 1.48;
      const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.13, 0.22, 10), whiteM);
      tassel.position.y = 1.16;
      g.add(shaft, tip, tassel);
      break;
    }
    case 'weapon_huangzhong': {
      const bow = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.058, 10, 24, Math.PI * 1.15), goldM);
      bow.position.set(0, 0.36, 0.14);
      bow.rotation.y = Math.PI / 2;
      bow.rotation.z = -Math.PI * 0.56;
      const arrow = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.92, 8), fireGlow);
      arrow.rotation.x = Math.PI / 2;
      arrow.position.set(0, 0.36, 0.36);
      g.add(bow, arrow);
      break;
    }
    case 'weapon_zhugeliang': {
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.42, 10), goldM);
      handle.position.y = 0.16;
      for (let i = -2; i <= 2; i++) {
        const feather = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.42, 8, 12), whiteM);
        feather.position.set(i * 0.10, 0.64 - Math.abs(i) * 0.03, 0);
        feather.rotation.z = -i * 0.26;
        g.add(feather);
      }
      g.add(handle);
      break;
    }
    case 'weapon_caocao': {
      const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.32, 10), goldM);
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.09, 0.12), goldM);
      guard.position.y = 0.18;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.96, 0.05), mat(0x38BDF8, { emissive: 0x1D4ED8, emissiveIntensity: 0.35 }));
      blade.position.y = 0.68;
      g.add(hilt, guard, blade);
      break;
    }
    case 'weapon_xiahoudun': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.44, 10), blackM);
      shaft.position.y = 0.16;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.92, 0.06), silverM);
      blade.position.set(0.04, 0.80, 0);
      const backEdge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.92, 0.07), mat(0xDC2626));
      backEdge.position.set(-0.08, 0.80, 0);
      g.add(shaft, blade, backEdge);
      break;
    }
    case 'weapon_machao': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 1.48, 12), goldM);
      shaft.position.y = 0.52;
      const lionHead = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 12), goldM);
      lionHead.position.y = 1.18;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.44, 6), silverM);
      tip.position.y = 1.48;
      g.add(shaft, lionHead, tip);
      break;
    }
    case 'weapon_xuzhu': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.065, 1.04, 12), darkWood);
      shaft.position.y = 0.44;
      const ball = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26, 0), mat(0x334155));
      ball.position.y = 1.04;
      g.add(shaft, ball);
      break;
    }
    case 'weapon_zhouyu': {
      const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.054, 0.32, 10), goldM);
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.12), goldM);
      guard.position.y = 0.18;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.94, 0.05), fireGlow);
      blade.position.y = 0.68;
      g.add(hilt, guard, blade);
      break;
    }
    case 'weapon_food_baguette': {
      const crustM = mat(0xD97706);
      const crumbM = mat(0xFEF3C7);
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.065, 0.30, 12), crustM);
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.88, 10, 14), crustM);
      body.position.y = 0.68;
      for (let i = 0; i < 4; i++) {
        const slash = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.045, 0.27), crumbM);
        slash.position.y = 0.38 + i * 0.20;
        slash.rotation.z = 0.35;
        g.add(slash);
      }
      g.add(grip, body);
      break;
    }
    case 'weapon_food_lollipop': {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.92, 12), whiteM);
      stick.position.y = 0.38;
      const candy = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.14, 24), mat(0xEC4899));
      candy.rotation.x = Math.PI / 2;
      candy.position.y = 1.04;
      const swirl1 = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.032, 8, 22), mat(0xFACC15));
      swirl1.position.set(0, 1.04, 0.075);
      const swirl2 = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.03, 8, 18), mat(0x38BDF8));
      swirl2.position.set(0, 1.04, 0.08);
      g.add(stick, candy, swirl1, swirl2);
      break;
    }
    case 'weapon_food_carrot': {
      const leafM = mat(0x16A34A);
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.62, 12), leafM);
      shaft.position.y = 0.22;
      [-0.4, 0, 0.4].forEach((ang) => {
        const leaf = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.22, 6, 10), leafM);
        leaf.position.set(Math.sin(ang) * 0.12, 0.56, 0);
        leaf.rotation.z = -ang * 1.4;
        g.add(leaf);
      });
      const root = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.88, 14), mat(0xF97316));
      root.position.y = 1.04;
      g.add(shaft, root);
      break;
    }
    case 'weapon_food_corn': {
      const huskM = mat(0x22C55E);
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.42, 12), huskM);
      handle.position.y = 0.14;
      const cob = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.66, 10, 16), mat(0xFACC15));
      cob.position.y = 0.78;
      [-1, 1].forEach((s) => {
        const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.44, 6), huskM);
        leaf.position.set(s * 0.16, 0.52, 0);
        leaf.rotation.z = -s * 0.42;
        g.add(leaf);
      });
      g.add(handle, cob);
      break;
    }
    case 'weapon_food_greenonion': {
      const whiteStem = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.58, 14), whiteM);
      whiteStem.position.y = 0.24;
      const greenLeaf = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.86, 12), mat(0x15803D));
      greenLeaf.position.y = 0.94;
      const sideShoot = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.42, 10), mat(0x22C55E));
      sideShoot.position.set(0.11, 0.72, 0);
      sideShoot.rotation.z = -0.35;
      g.add(whiteStem, greenLeaf, sideShoot);
      break;
    }
    case 'weapon_food_icecream': {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.78, 14), mat(0xD97706));
      cone.rotation.x = Math.PI;
      cone.position.y = 0.36;
      const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), mat(0xFB7185));
      s1.position.y = 0.78;
      const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), mat(0x34D399));
      s2.position.y = 0.98;
      const s3 = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), mat(0xFFFBEB));
      s3.position.y = 1.15;
      const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), mat(0xDC2626));
      cherry.position.y = 1.29;
      g.add(cone, s1, s2, s3, cherry);
      break;
    }
    case 'weapon_food_skewers': {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 1.44, 10), woodM);
      stick.position.y = 0.52;
      const meat1 = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), mat(0x92400E));
      meat1.position.y = 0.76;
      const pepper = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.24), mat(0x22C55E));
      pepper.position.y = 0.96;
      const pine = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 12), mat(0xFACC15));
      pine.position.y = 1.14;
      const meat2 = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), mat(0xB91C1C));
      meat2.position.y = 1.32;
      g.add(stick, meat1, pepper, pine, meat2);
      break;
    }
    case 'weapon_food_donut': {
      const wand = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.054, 0.86, 12), mat(0xF472B6));
      wand.position.y = 0.34;
      const dough = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.11, 14, 24), mat(0xF59E0B));
      dough.position.y = 1.02;
      const glaze = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.115, 14, 24, Math.PI * 1.4), mat(0xFB7185));
      glaze.position.set(0, 1.02, 0.01);
      glaze.rotation.z = -0.2;
      g.add(wand, dough, glaze);
      break;
    }
    case 'weapon_food_banana': {
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.26, 10), darkWood);
      grip.position.y = 0.04;
      const banana = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.11, 12, 22, Math.PI * 0.78), mat(0xFACC15));
      banana.position.set(-0.42, 0.64, 0);
      banana.rotation.z = -0.55;
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), darkWood);
      tip.position.set(-0.08, 1.12, 0);
      g.add(grip, banana, tip);
      break;
    }
    case 'weapon_food_drumstick': {
      const bone = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.68, 12), whiteM);
      bone.position.y = 0.24;
      [-0.06, 0.06].forEach((x) => {
        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), whiteM);
        knob.position.set(x, -0.10, 0);
        g.add(knob);
      });
      const meat = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 14), mat(0xB45309));
      meat.scale.set(0.92, 1.45, 0.92);
      meat.position.y = 0.84;
      g.add(bone, meat);
      break;
    }
    case 'weapon_food_pizza': {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 1.18, 12), mat(0xD97706));
      stick.position.y = 0.46;
      const slice = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.62, 3), mat(0xFACC15));
      slice.scale.set(1.0, 1.0, 0.25);
      slice.rotation.z = -Math.PI / 2;
      slice.position.set(0.28, 0.96, 0);
      const crust = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.62, 0.14), mat(0xB45309));
      crust.position.set(0.56, 0.96, 0);
      [0.86, 1.06].forEach((py, idx) => {
        const pep = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.16, 12), mat(0xDC2626));
        pep.rotation.x = Math.PI / 2;
        pep.position.set(0.32 + idx * 0.06, py, 0);
        g.add(pep);
      });
      g.add(stick, slice, crust);
      break;
    }
    case 'weapon_food_watermelon': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.056, 1.24, 12), woodM);
      shaft.position.y = 0.48;
      const redFlesh = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.09, 18, 1, false, 0, Math.PI), mat(0xEF4444));
      redFlesh.rotation.x = Math.PI / 2;
      redFlesh.position.set(0.06, 1.02, 0);
      const rind = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.055, 8, 18, Math.PI), mat(0x16A34A));
      rind.rotation.z = -Math.PI / 2;
      rind.position.set(0.06, 1.02, 0);
      g.add(shaft, redFlesh, rind);
      break;
    }
    case 'weapon_food_hotdog': {
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.44, 10), woodM);
      handle.position.y = 0.14;
      const bun = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.72, 10, 14), mat(0xD97706));
      bun.position.y = 0.78;
      const sausage = new THREE.Mesh(new THREE.CapsuleGeometry(0.10, 0.88, 10, 14), mat(0xDC2626));
      sausage.position.set(0, 0.84, 0.09);
      const mustard = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.76, 0.04), mat(0xFACC15));
      mustard.position.set(0, 0.84, 0.19);
      g.add(handle, bun, sausage, mustard);
      break;
    }
    case 'weapon_food_tteokbokki': {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 1.24, 10), woodM);
      stick.position.y = 0.46;
      const spicyM = mat(0xDC2626, { emissive: 0x991B1B, emissiveIntensity: 0.35 });
      [-0.11, 0, 0.11].forEach((x, idx) => {
        const tteok = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.68 + (idx === 1 ? 0.14 : 0), 8, 12), spicyM);
        tteok.position.set(x, 0.88, 0);
        g.add(tteok);
      });
      g.add(stick);
      break;
    }
    case 'weapon_food_pineapple': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.82, 12), darkWood);
      shaft.position.y = 0.34;
      const pine = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), mat(0xF59E0B));
      pine.scale.set(0.95, 1.32, 0.95);
      pine.position.y = 0.96;
      [-0.35, 0, 0.35].forEach((ang) => {
        const crown = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.28, 6), mat(0x16A34A));
        crown.position.set(Math.sin(ang) * 0.12, 1.34, 0);
        crown.rotation.z = -ang;
        g.add(crown);
      });
      g.add(shaft, pine);
      break;
    }
    case 'weapon_food_tanghulu': {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 1.44, 10), whiteM);
      stick.position.y = 0.52;
      const sugarM = mat(0xEF4444, { emissive: 0xDC2626, emissiveIntensity: 0.25 });
      const grapeM = mat(0x4ADE80, { emissive: 0x16A34A, emissiveIntensity: 0.2 });
      [0.74, 0.98, 1.22, 1.44].forEach((yy, idx) => {
        const berry = new THREE.Mesh(new THREE.SphereGeometry(0.135 - idx * 0.01, 14, 12), idx === 1 ? grapeM : sugarM);
        berry.position.y = yy;
        g.add(berry);
      });
      g.add(stick);
      break;
    }
    case 'weapon_food_choco': {
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.30, 10), goldM);
      const foil = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.14), goldM);
      foil.position.y = 0.20;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.96, 0.09), mat(0x451A03));
      bar.position.y = 0.72;
      g.add(grip, foil, bar);
      break;
    }
    case 'weapon_food_cake': {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.056, 0.78, 12), goldM);
      pole.position.y = 0.32;
      const baseCake = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.22, 18), whiteM);
      baseCake.position.y = 0.80;
      const topCake = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.18, 18), mat(0xFBCFE8));
      topCake.position.y = 0.98;
      const berry = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.18, 10), mat(0xDC2626));
      berry.position.y = 1.15;
      g.add(pole, baseCake, topCake, berry);
      break;
    }
    case 'weapon_food_ramen': {
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.14, 0.24, 18), mat(0xDC2626));
      bowl.position.y = 0.32;
      const noodleM = mat(0xFDE047, { emissive: 0xFACC15, emissiveIntensity: 0.2 });
      for (let i = 0; i < 4; i++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.18 - i * 0.02, 0.035, 8, 18), noodleM);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.52 + i * 0.16;
        g.add(ring);
      }
      const chopstick = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 1.15, 8), goldM);
      chopstick.position.set(0.06, 0.74, 0);
      g.add(bowl, chopstick);
      break;
    }
    case 'weapon_food_burger': {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.064, 0.96, 12), woodM);
      stick.position.y = 0.40;
      const bunM = mat(0xD97706);
      const botBun = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.30, 0.12, 18), bunM);
      botBun.position.y = 0.86;
      const patty = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.11, 18), mat(0x451A03));
      patty.position.y = 0.97;
      const lettuce = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.06, 18), mat(0x22C55E));
      lettuce.position.y = 1.05;
      const topBun = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), bunM);
      topBun.position.y = 1.08;
      g.add(stick, botBun, patty, lettuce, topBun);
      break;
    }
    default:
      break;
  }

  applyGroupOutlines(g, 1.042, 0.10);
  return g;
}

/* =========================================================
   14. 재사용 가능한 2등신 카툰·셀 셰이딩 3D 치비 피규어 리그 (홈 · 옷장 · 3D 월드맵 · 배틀 공용)
   ========================================================= */
export class CuteChibiHeroRig {
  constructor(equipped) {
    this.root = new THREE.Group();
    this.root.name = 'CuteChibiHeroRoot';
    this.lastEquipped = null;

    this.bodyBounce = new THREE.Group();
    this.root.add(this.bodyBounce);

    // 1. 다리 & 부츠
    this.legL = new THREE.Group();
    this.legL.position.set(-0.16, 0.35, 0);
    this.legR = new THREE.Group();
    this.legR.position.set(0.16, 0.35, 0);

    this.pantsMat = mat(0x92400E);
    this.bootMat = mat(0x9A5016);
    this.bodyMat = mat(0xF7DC9C);
    this.sleeveMat = mat(0xF4C86A);
    this.skinMat = mat(0xFFE2C6);

    this.legExtrasL = new THREE.Group();
    this.legExtrasR = new THREE.Group();
    [this.legL, this.legR].forEach((leg, idx) => {
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.11, 10, 14), this.pantsMat);
      thigh.position.y = -0.10;
      addOutline(thigh, 1.055);
      const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.024, 8, 18), this.bootMat);
      cuff.rotation.x = Math.PI / 2;
      cuff.position.y = -0.17;
      const boot = new THREE.Mesh(new THREE.SphereGeometry(0.152, 20, 16), this.bootMat);
      boot.scale.set(1.05, 0.76, 1.32);
      boot.position.set(0, -0.252, 0.04);
      addOutline(boot, 1.055);
      leg.add(thigh, cuff, boot, idx === 0 ? this.legExtrasL : this.legExtrasR);
      this.bodyBounce.add(leg);
    });

    // 2. 몸통
    this.torsoGroup = new THREE.Group();
    this.torsoGroup.position.set(0, 0.34, 0);
    this.bodyBounce.add(this.torsoGroup);

    const torsoPts = [
      new THREE.Vector2(0.01, 0.00),
      new THREE.Vector2(0.26, 0.02),
      new THREE.Vector2(0.345, 0.10),
      new THREE.Vector2(0.355, 0.24),
      new THREE.Vector2(0.31, 0.40),
      new THREE.Vector2(0.255, 0.52),
      new THREE.Vector2(0.16, 0.57),
      new THREE.Vector2(0.01, 0.58)
    ];
    this.torsoMesh = new THREE.Mesh(new THREE.LatheGeometry(torsoPts, 30), this.bodyMat);
    addOutline(this.torsoMesh, 1.052);
    this.torsoGroup.add(this.torsoMesh);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.12, 16), this.skinMat);
    neck.position.y = 0.59;
    this.torsoGroup.add(neck);

    this.outfitExtras = new THREE.Group();
    this.torsoGroup.add(this.outfitExtras);

    // 3. 양팔 & 손
    this.armL = new THREE.Group();
    this.armL.position.set(-0.33, 0.46, 0);
    this.armR = new THREE.Group();
    this.armR.position.set(0.33, 0.46, 0);
    this.armExtrasL = new THREE.Group();
    this.armExtrasR = new THREE.Group();

    const makeArm = (armGrp, isRight) => {
      const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.116, 0.16, 10, 14), this.sleeveMat);
      sleeve.position.y = -0.10;
      addOutline(sleeve, 1.055);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.122, 18, 14), this.skinMat);
      hand.position.y = -0.25;
      addOutline(hand, 1.055);
      armGrp.add(sleeve, hand, isRight ? this.armExtrasR : this.armExtrasL);
      if (isRight) {
        this.weaponAnchor = new THREE.Group();
        this.weaponAnchor.position.set(0.03, -0.24, 0.07);
        this.weaponAnchor.rotation.set(0.14, 0, -0.24);
        armGrp.add(this.weaponAnchor);
      }
      this.torsoGroup.add(armGrp);
    };
    makeArm(this.armL, false);
    makeArm(this.armR, true);

    // 4. 머리 + 볼터치 + 5종 동적 눈 컨테이너
    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 0.62, 0);
    this.torsoGroup.add(this.headGroup);

    const faceSphere = new THREE.Mesh(new THREE.SphereGeometry(0.555, 36, 28), this.skinMat);
    faceSphere.scale.set(1.10, 0.96, 1.03);
    faceSphere.position.y = 0.50;
    addOutline(faceSphere, 1.046);
    this.headGroup.add(faceSphere);

    [-1, 1].forEach((s) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), this.skinMat);
      ear.scale.set(0.68, 1.02, 0.74);
      ear.position.set(s * 0.575, 0.48, 0.02);
      addOutline(ear, 1.06);
      this.headGroup.add(ear);
    });

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), mat(0xF2B896));
    nose.scale.set(1.15, 0.85, 0.78);
    nose.position.set(0, 0.425, 0.572);
    this.headGroup.add(nose);

    const blushM = new THREE.MeshBasicMaterial({ color: 0xFF7B9C, transparent: true, opacity: 0.55 });
    [-1, 1].forEach((s) => {
      const blush = new THREE.Mesh(new THREE.SphereGeometry(0.102, 14, 12), blushM);
      blush.scale.set(1.26, 0.68, 0.22);
      blush.position.set(s * 0.325, 0.355, 0.470);
      blush.rotation.y = s * 0.46;
      this.headGroup.add(blush);
    });

    this.irisMat = new THREE.MeshBasicMaterial({ color: 0x3B82F6 });
    [this.pantsMat, this.bootMat, this.bodyMat, this.sleeveMat, this.skinMat, this.irisMat]
      .forEach((m) => { if (m) m.userData._sharedMat = true; });
    const lashM = new THREE.MeshBasicMaterial({ color: 0x1A1829 });

    this.eyeWraps = [];
    this.eyesOpen = [];
    this.eyesHappy = [];
    [-1, 1].forEach((s) => {
      const eyeWrap = new THREE.Group();
      eyeWrap.position.set(s * 0.212, 0.485, 0.516);
      eyeWrap.rotation.y = s * 0.28;
      eyeWrap.userData.side = s;

      const openGrp = buildEyeOpenGroup5(s, 'playful', this.irisMat);
      eyeWrap.add(openGrp);
      this.eyesOpen.push(openGrp);

      const happyGrp = new THREE.Group();
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.023, 10, 20, Math.PI * 0.9), lashM);
      arc.position.set(0, -0.02, 0.028);
      arc.rotation.z = Math.PI * 0.05;
      happyGrp.add(arc);
      happyGrp.visible = false;
      eyeWrap.add(happyGrp);
      this.eyesHappy.push(happyGrp);

      this.eyeWraps.push(eyeWrap);
      this.headGroup.add(eyeWrap);
    });

    this.mouthIdle = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.017, 8, 18, Math.PI * 0.80), lashM);
    this.mouthIdle.position.set(0, 0.365, 0.548);
    this.mouthIdle.rotation.z = Math.PI * 1.10;
    this.headGroup.add(this.mouthIdle);

    this.mouthHappy = new THREE.Mesh(new THREE.SphereGeometry(0.074, 14, 12), mat(0xFB7185));
    this.mouthHappy.scale.set(1.26, 0.90, 0.38);
    this.mouthHappy.position.set(0, 0.335, 0.544);
    this.mouthHappy.visible = false;
    this.headGroup.add(this.mouthHappy);

    this.hairGroup = null;
    this.faceFeaturesGroup = null;
    this.heroAuraGroup = null;
    this.auraAnimators = [];
    this.slotEffects = null;
    this.slotAnimators = [];
    this.fxPhase = Math.random() * 6;
    this.topRarity = 'common';
    this.helmetGroup = null;
    this.weaponGroup = null;
    this.capeMesh = null;
    this.curEyeType = 'playful';

    this.t = Math.random() * 6;
    this.blinkTimer = 1.6 + Math.random() * 2.2;
    this.blinkPhase = 0;
    this.animMode = 'idle';
    this.animTime = 0;
    this.animDur = 0;
    this.helmetDropT = 0;

    activeRigs.add(this);
    if (equipped) this.applyEquipped(equipped, null);
  }

  dispose() {
    activeRigs.delete(this);
    if (this.root) {
      [this.pantsMat, this.bootMat, this.bodyMat, this.sleeveMat, this.skinMat, this.irisMat]
        .forEach((m) => { if (m && m.userData) m.userData._sharedMat = false; });
      disposeSubtree(this.root);
    }
  }

  setMood(isHappy) {
    this.eyesOpen.forEach((e) => { e.visible = !isHappy; });
    this.eyesHappy.forEach((e) => { e.visible = isHappy; });
    this.mouthIdle.visible = !isHappy;
    this.mouthHappy.visible = isHappy;
  }

  playAnim(mode, dur = 0.75) {
    this.animMode = mode;
    this.animTime = 0;
    this.animDur = dur;
    this.setMood(mode === 'cheer' || mode === 'jump');
  }

  applyEquipped(equipped, changedSlot) {
    const eq = Object.assign({}, equipped || {});
    this.lastEquipped = eq;
    unequipState = loadUnequipState();

    const hero = (MythRPG.data && MythRPG.data.getHero(eq.heroId)) || {
      id: 'apollo_kid', skin: '#FFE2C6', hair: '#F59E0B', hairShade: '#D97706', eyeColor: '#2563EB', accent: '#38BDF8', hairStyle: 'sunny'
    };
    const spec = getHeroStyleSpec(hero);
    const outfitId = eq.outfitId || 'armor_trainee';
    const st = OUTFIT_STYLES[outfitId] || OUTFIT_STYLES.armor_trainee;

    const stripHelmet = !!unequipState.helmet;
    const stripOutfit = !!unequipState.outfit;
    const stripWeapon = !!unequipState.weapon;

    const rawHasDome = /helm_trainee|helm_bronze|helm_hephaestus|helm_athena|helm_heracles|helm_ares|helm_lubu|helm_guanyu|helm_zhangfei|helm_zhaoyun|helm_xiahoudun|helm_machao|helm_dino_|helm_animal_/.test(eq.helmetId || '');
    const hasDomeHelmet = !stripHelmet && rawHasDome;

    // 피부 & 눈 색상 업데이트 + 눈 모양 5종 갱신
    this.skinMat.color.setHex(colorNum(hero.skin, 0xFFE2C6));
    const eyeHex = colorNum(hero.accent || hero.eyeColor, 0x3B82F6);
    this.irisMat.color.setHex(eyeHex);

    if (this.curEyeType !== spec.eye) {
      this.curEyeType = spec.eye;
      const isHappy = this.mouthHappy.visible;
      this.eyeWraps.forEach((wrap, idx) => {
        if (this.eyesOpen[idx]) {
          disposeSubtree(this.eyesOpen[idx]);
          wrap.remove(this.eyesOpen[idx]);
        }
        const newOpen = buildEyeOpenGroup5(wrap.userData.side, spec.eye, this.irisMat);
        newOpen.visible = !isHappy;
        wrap.add(newOpen);
        this.eyesOpen[idx] = newOpen;
      });
    }

    // 영웅별 체형 개성
    if (hero.id === 'heracles' || hero.id === 'hephaestus' || hero.id === 'ares' || hero.id === 'hades' || hero.id === 'zhangfei' || hero.id === 'xuzhu') {
      this.torsoMesh.scale.set(1.09, 1.0, 1.06);
      this.armL.position.x = -0.34;
      this.armR.position.x = 0.34;
    } else if (hero.id === 'athena' || hero.id === 'artemis' || hero.id === 'aphrodite' || hero.id === 'hera' || hero.id === 'nike' || hero.id === 'eros') {
      this.torsoMesh.scale.set(0.95, 1.02, 0.96);
      this.armL.position.x = -0.295;
      this.armR.position.x = 0.295;
    } else {
      this.torsoMesh.scale.set(1.0, 1.0, 1.0);
      this.armL.position.x = -0.31;
      this.armR.position.x = 0.31;
    }

    // 의상 기본 재질 컬러 (갑옷 벗기기 시 소매·바지·부츠까지 깔끔한 기본 흰 튜닉 통일!)
    if (stripOutfit) {
      this.bodyMat.color.setHex(0xFFFDF5);
      this.sleeveMat.color.setHex(0xFEF3C7);
      this.pantsMat.color.setHex(0xCBD5E1);
      this.bootMat.color.setHex(0x92400E);
    } else {
      this.bodyMat.color.setHex(st.body);
      this.sleeveMat.color.setHex(st.sleeve);
      this.pantsMat.color.setHex(st.pants);
      this.bootMat.color.setHex(st.boot);
    }

    // 1) 20종 헤어 + 6종 앞머리 교체
    if (this.hairGroup) { disposeSubtree(this.hairGroup); this.headGroup.remove(this.hairGroup); }
    this.hairGroup = buildHair3D(hero, hasDomeHelmet);
    this.headGroup.add(this.hairGroup);

    // 2) 영웅 얼굴 개성 (눈썹·수염·포인트 마크)
    if (this.faceFeaturesGroup) { disposeSubtree(this.faceFeaturesGroup); this.headGroup.remove(this.faceFeaturesGroup); }
    this.faceFeaturesGroup = buildHeroFaceFeatures3D(hero);
    this.headGroup.add(this.faceFeaturesGroup);

    // 3) 영웅 고유 신화 상징 오라
    if (this.heroAuraGroup) { disposeSubtree(this.heroAuraGroup); this.torsoGroup.remove(this.heroAuraGroup); }
    this.auraAnimators = [];
    this.heroAuraGroup = buildHeroSignatureAura3D(hero, this.auraAnimators);
    this.torsoGroup.add(this.heroAuraGroup);

    // 4) 27종 의상 3D 디테일 (갑옷 벗기기 연동)
    buildOutfitDetails3D(outfitId, st, this, stripOutfit);

    // 5) 47종 투구 교체 (투구 벗기기 연동)
    if (this.helmetGroup) { disposeSubtree(this.helmetGroup); this.headGroup.remove(this.helmetGroup); }
    this.helmetGroup = buildHelmet3D(stripHelmet ? null : eq.helmetId);
    this.headGroup.add(this.helmetGroup);
    if (!stripHelmet && (changedSlot === 'helmet' || changedSlot === 'set')) {
      this.helmetDropT = 1.0;
      this.helmetGroup.position.y = 0.65;
    } else {
      this.helmetDropT = 0;
    }

    // 6) 47종 무기 교체 (무기 벗기기 연동)
    if (this.weaponGroup) { disposeSubtree(this.weaponGroup); this.weaponAnchor.remove(this.weaponGroup); }
    this.weaponGroup = buildWeapon3D(stripWeapon ? null : eq.weaponId);
    this.weaponAnchor.add(this.weaponGroup);

    // 7) 등급 이펙트 (벗긴 슬롯 이펙트도 깔끔히 숨김)
    const dataApi = MythRPG.data;
    const helmItem = dataApi && dataApi.getItem ? dataApi.getItem(eq.helmetId) : null;
    const outItem = dataApi && dataApi.getItem ? dataApi.getItem(eq.outfitId) : null;
    const weapItem = dataApi && dataApi.getItem ? dataApi.getItem(eq.weaponId) : null;
    const setMatch = (!stripHelmet && !stripOutfit && !stripWeapon && dataApi && dataApi.getEquippedSetMatch)
      ? dataApi.getEquippedSetMatch(eq)
      : null;

    const slotRarities = {
      hero: hero.rarity || 'common',
      helmet: stripHelmet ? 'common' : ((helmItem && helmItem.rarity) || 'common'),
      outfit: stripOutfit ? 'common' : ((outItem && outItem.rarity) || 'common'),
      weapon: stripWeapon ? 'common' : ((weapItem && weapItem.rarity) || 'common')
    };
    const rankMap = { common: 1, rare: 2, epic: 3, legendary: 4 };
    this.topRarity = Object.values(slotRarities).reduce((best, r) => (rankMap[r] > rankMap[best] ? r : best), 'common');

    if (this.slotEffects) {
      disposeSubtree(this.slotEffects.hero);
      disposeSubtree(this.slotEffects.helmet);
      disposeSubtree(this.slotEffects.outfit);
      disposeSubtree(this.slotEffects.weapon);
      this.root.remove(this.slotEffects.hero);
      this.headGroup.remove(this.slotEffects.helmet);
      this.torsoGroup.remove(this.slotEffects.outfit);
      if (this.slotEffects.weapon.parent) this.slotEffects.weapon.parent.remove(this.slotEffects.weapon);
    }
    this.slotAnimators = [];
    this.slotEffects = buildSlotEffects3D(slotRarities, !!setMatch, this.slotAnimators);
    this.root.add(this.slotEffects.hero);
    this.headGroup.add(this.slotEffects.helmet);
    this.torsoGroup.add(this.slotEffects.outfit);
    this.weaponGroup.add(this.slotEffects.weapon);

    if (changedSlot === 'helmet') this.playAnim('cheer', 0.85);
    else if (changedSlot === 'outfit' || changedSlot === 'set') this.playAnim('jump', 0.78);
    else if (changedSlot === 'weapon') this.playAnim('attack', 0.62);
    else if (changedSlot === 'hero') this.playAnim('cheer', 0.9);
  }

  update(dt) {
    this.t += dt;

    if (this.eyesOpen[0] && this.eyesOpen[0].visible) {
      this.blinkTimer -= dt;
      if (this.blinkTimer <= 0) {
        this.blinkPhase += dt * 11;
        const sy = Math.max(0.08, Math.abs(Math.cos(this.blinkPhase)));
        this.eyesOpen.forEach((e) => { e.scale.y = sy; });
        if (this.blinkPhase >= Math.PI) {
          this.blinkPhase = 0;
          this.blinkTimer = 2.4 + Math.random() * 2.4;
          this.eyesOpen.forEach((e) => { e.scale.y = 1; });
        }
      }
    }

    if (this.helmetDropT > 0 && this.helmetGroup) {
      this.helmetDropT = Math.max(0, this.helmetDropT - dt * 3.1);
      const u = 1 - this.helmetDropT;
      const bounce = Math.sin(u * Math.PI * 2.2) * (1 - u) * 0.22;
      this.helmetGroup.position.y = Math.max(0, (1 - u) * (1 - u) * 0.65 + bounce);
    }

    if (this.capeMesh) {
      this.capeMesh.rotation.x = 0.22 + Math.sin(this.t * 3.4) * 0.06;
    }
    for (let i = 0; i < this.auraAnimators.length; i++) {
      this.auraAnimators[i](this.t);
    }
    const isCheer = this.animMode === 'cheer' || this.animMode === 'jump';
    const isAttack = this.animMode === 'attack';
    const speedMul = isAttack ? 3.2 : isCheer ? 2.5 : 1.0;
    const scaleMul = isAttack ? 1.35 : isCheer ? 1.22 : 1.0;
    this.fxPhase += dt * speedMul;
    const fxState = { mode: this.animMode, speedMul, scaleMul, isCheer, isAttack };
    for (let i = 0; i < this.slotAnimators.length; i++) {
      this.slotAnimators[i](this.fxPhase, fxState);
    }

    const breathe = Math.sin(this.t * 3.1);
    let bounceY = Math.max(0, breathe) * 0.025;
    let scaleY = 1 + breathe * 0.018;
    let scaleXZ = 1 - breathe * 0.01;
    let headTilt = Math.sin(this.t * 1.55) * 0.055;
    let armLz = 0.42 + Math.sin(this.t * 2.4) * 0.06;
    let armRz = -0.42 - Math.sin(this.t * 2.4) * 0.06;
    let armRx = -0.18;
    let armLx = 0.05;
    let legLx = 0;
    let legRx = 0;

    if (this.animMode !== 'idle') {
      this.animTime += dt;
      const p = Math.min(1, this.animTime / Math.max(0.01, this.animDur));
      if (this.animMode === 'cheer') {
        const hop = Math.abs(Math.sin(p * Math.PI * 2));
        bounceY = hop * 0.34;
        scaleY = 1 + (hop - 0.3) * 0.09;
        scaleXZ = 1 - (hop - 0.3) * 0.05;
        armLz = 2.45 + Math.sin(p * Math.PI * 4) * 0.22;
        armRz = -2.45 - Math.sin(p * Math.PI * 4) * 0.22;
        headTilt = Math.sin(p * Math.PI * 4) * 0.14;
      } else if (this.animMode === 'jump') {
        const arc = Math.sin(p * Math.PI);
        bounceY = arc * 0.46;
        scaleY = 1 + (arc - 0.25) * 0.11;
        scaleXZ = 1 - (arc - 0.25) * 0.06;
        armLz = 0.9 + arc * 1.3;
        armRz = -0.9 - arc * 1.3;
        legLx = arc * 0.42;
        legRx = -arc * 0.32;
      } else if (this.animMode === 'attack') {
        if (p < 0.35) {
          const w = p / 0.35;
          armRx = -0.18 - w * 1.45;
          armRz = -0.42 - w * 0.4;
          bounceY = w * 0.12;
        } else {
          const s = (p - 0.35) / 0.65;
          const swing = Math.sin(s * Math.PI);
          armRx = -1.63 + swing * 2.55;
          armRz = -0.82 + swing * 0.95;
          bounceY = swing * 0.18;
        }
      }
      if (p >= 1) {
        this.animMode = 'idle';
        this.setMood(false);
      }
    }

    this.bodyBounce.position.y = bounceY;
    this.bodyBounce.scale.set(scaleXZ, scaleY, scaleXZ);
    this.headGroup.rotation.z = headTilt;
    this.armL.rotation.set(armLx, 0, armLz);
    this.armR.rotation.set(armRx, 0, armRz);
    this.legL.rotation.x = legLx;
    this.legR.rotation.x = legRx;
  }
}

/* ===================== 15. 3D 대리석 받침대 + 구름 + 신전 기둥 무대 빌더 ===================== */
const magicRuneCache = {};
function getMagicCircleMat(hexColor) {
  if (!magicRuneCache[hexColor]) {
    const cvs = document.createElement('canvas');
    cvs.width = 256;
    cvs.height = 256;
    const ctx = cvs.getContext('2d');
    const col = '#' + hexColor.toString(16).padStart(6, '0');
    ctx.clearRect(0, 0, 256, 256);
    ctx.strokeStyle = col;
    ctx.shadowColor = col;
    ctx.shadowBlur = 14;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(128, 128, 110, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(128, 128, 92, 0, Math.PI * 2);
    ctx.stroke();
    for (let rot = 0; rot < 2; rot++) {
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 - Math.PI / 2 + (rot * Math.PI) / 3;
        const x = 128 + Math.cos(a) * 90;
        const y = 128 + Math.sin(a) * 90;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(cvs);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.userData = { _sharedTex: true };
    magicRuneCache[hexColor] = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    magicRuneCache[hexColor].userData._sharedMat = true;
  }
  return magicRuneCache[hexColor];
}

function buildOlympusStage3D() {
  const stage = new THREE.Group();
  stage.name = 'OlympusStage3D';

  const marbleM = mat(0xFFFDF9);
  const marbleShade = mat(0xE2E8F0);
  const goldM = mat(0xFACC15, { emissive: 0xB45309, emissiveIntensity: 0.08 });
  const cloudM = mat(0xFFFFFF, { emissive: 0xE0F2FE, emissiveIntensity: 0.14 });

  const topSlab = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.18, 1.78), marbleM);
  topSlab.position.y = -0.09;
  addOutline(topSlab, 1.025);
  const goldTrimTop = new THREE.Mesh(new THREE.BoxGeometry(1.83, 0.055, 1.83), goldM);
  goldTrimTop.position.y = -0.19;
  const columnCore = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.86, 1.36), marbleShade);
  columnCore.position.y = -0.64;

  [-0.42, 0, 0.42].forEach((offset) => {
    [-1, 1].forEach((s) => {
      const ribZ = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.68, 6, 8), marbleM);
      ribZ.position.set(offset, -0.64, s * 0.68);
      const ribX = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.68, 6, 8), marbleM);
      ribX.position.set(s * 0.68, -0.64, offset);
      stage.add(ribZ, ribX);
    });
  });

  const baseRing = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.20, 1.86), marbleM);
  baseRing.position.y = -1.14;

  const magicRing = new THREE.Mesh(new THREE.PlaneGeometry(1.54, 1.54), getMagicCircleMat(0x7DD3FC));
  magicRing.rotation.x = -Math.PI / 2;
  magicRing.position.y = 0.008;

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.64, 28),
    new THREE.MeshBasicMaterial({ color: 0x1E293B, transparent: true, opacity: 0.20 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.004;

  stage.add(topSlab, goldTrimTop, columnCore, baseRing, magicRing, shadow);

  const bgGroup = new THREE.Group();
  [-2.15, 2.2].forEach((x, idx) => {
    const colGrp = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 2.2, 14), marbleShade);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.14, 0.54), marbleM);
    cap.position.y = 1.14;
    const capGold = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.46), goldM);
    capGold.position.y = 1.04;
    colGrp.add(shaft, cap, capGold);
    colGrp.position.set(x, 0.55 + idx * 0.15, -2.5);
    bgGroup.add(colGrp);
  });

  const clouds = [];
  [
    { x: -1.85, y: 0.15, z: -1.6, s: 0.72 },
    { x: 1.95, y: 0.45, z: -1.8, s: 0.68 },
    { x: -1.45, y: 2.35, z: -2.4, s: 0.58 },
    { x: 1.55, y: 2.55, z: -2.6, s: 0.62 },
    { x: 0.00, y: -0.78, z: -1.1, s: 1.05 }
  ].forEach((cs) => {
    const cg = new THREE.Group();
    [[0, 0, 0, 0.45], [-0.36, -0.06, 0.04, 0.34], [0.38, -0.08, 0.02, 0.33], [0.14, 0.18, -0.05, 0.32]].forEach(([cx, cy, cz, r]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), cloudM);
      puff.position.set(cx, cy, cz);
      cg.add(puff);
    });
    cg.position.set(cs.x, cs.y, cs.z);
    cg.scale.setScalar(cs.s);
    cg.userData = { baseX: cs.x, baseY: cs.y, phase: Math.random() * 6.28 };
    bgGroup.add(cg);
    clouds.push(cg);
  });

  stage.add(bgGroup);
  return { stage, bgGroup, clouds, magicRing };
}

/* ===================== 16. 벗기기 버튼 UI (홈 & 옷장 3D 무대 내장) ===================== */
function injectUnequipBarStyle() {
  if (document.getElementById('cel-unequip-style')) return;
  const st = document.createElement('style');
  st.id = 'cel-unequip-style';
  st.textContent = `
    .cel-unequip-bar {
      position: absolute;
      left: 50%;
      bottom: 8px;
      transform: translateX(-50%);
      display: inline-flex;
      gap: 5px;
      z-index: 20;
      padding: 4px 6px;
      border-radius: 999px;
      background: rgba(15, 23, 42, 0.76);
      backdrop-filter: blur(4px);
      border: 1.5px solid rgba(255, 255, 255, 0.45);
      pointer-events: auto;
    }
    .cel-unequip-btn {
      padding: 4px 9px;
      border-radius: 999px;
      border: 1.5px solid rgba(255, 255, 255, 0.5);
      background: rgba(255, 255, 255, 0.16);
      color: #F8FAFC;
      font-size: 11px;
      font-weight: 800;
      white-space: nowrap;
      cursor: pointer;
      transition: background 0.15s ease, color 0.15s ease;
    }
    .cel-unequip-btn.is-off {
      background: #FACC15;
      border-color: #FEF08A;
      color: #451A03;
    }
  `;
  document.head.appendChild(st);
}

function syncAllUnequipBars() {
  document.querySelectorAll('.cel-unequip-btn').forEach((btn) => {
    const slot = btn.getAttribute('data-unequip-slot');
    const isOff = !!unequipState[slot];
    btn.classList.toggle('is-off', isOff);
    const lbl = slot === 'helmet' ? '투구' : slot === 'outfit' ? '갑옷' : '무기';
    btn.textContent = isOff ? lbl + ' 벗음' : lbl + ' 벗기';
  });
}

function mountUnequipBar(container) {
  if (!container || container.querySelector('.cel-unequip-bar')) return;
  injectUnequipBarStyle();
  if (window.getComputedStyle(container).position === 'static') {
    container.style.position = 'relative';
  }
  const bar = document.createElement('div');
  bar.className = 'cel-unequip-bar';
  bar.innerHTML =
    '<button type="button" class="cel-unequip-btn" data-unequip-slot="helmet">투구 벗기</button>' +
    '<button type="button" class="cel-unequip-btn" data-unequip-slot="outfit">갑옷 벗기</button>' +
    '<button type="button" class="cel-unequip-btn" data-unequip-slot="weapon">무기 벗기</button>';
  bar.addEventListener('pointerdown', (e) => e.stopPropagation());
  bar.addEventListener('click', (e) => {
    e.stopPropagation();
    const btn = e.target.closest('[data-unequip-slot]');
    if (!btn) return;
    const slot = btn.getAttribute('data-unequip-slot');
    unequipState[slot] = !unequipState[slot];
    broadcastUnequipChange();
  });
  container.appendChild(bar);
  syncAllUnequipBars();
}

/* ===================== 17. 3D 인터랙티브 영웅 뷰어 인스턴스 ===================== */
class Hero3DViewer {
  constructor(container, opts = {}) {
    this.container = container;
    this.mode = opts.mode || 'home'; // 'home' | 'wardrobe' | 'battle' | 'box'
    this.onTap = opts.onTap || null;
    this.disposed = false;
    this.equipped = Object.assign({}, opts.equipped);
    this._minFrameMs = IS_MOBILE_3D ? 15.5 : 0;
    this._lastRenderTs = 0;

    this.scene = new THREE.Scene();
    const w = Math.max(96, container.clientWidth || 260);
    const h = Math.max(96, container.clientHeight || 260);

    this.camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 40);
    if (this.mode === 'battle') {
      this.camera.position.set(0, 1.32, 4.95);
      this.camera.lookAt(0, 1.06, 0);
    } else if (this.mode === 'wardrobe') {
      this.camera.position.set(0, 1.42, 5.95);
      this.camera.lookAt(0, 1.00, 0);
    } else if (this.mode === 'box') {
      this.camera.position.set(0, 1.38, 5.55);
      this.camera.lookAt(0, 1.02, 0);
    } else {
      this.camera.position.set(0, 1.38, 5.45);
      this.camera.lookAt(0, 0.96, 0);
    }

    this.renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: !IS_MOBILE_3D,
      powerPreference: IS_MOBILE_3D ? 'default' : 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, IS_MOBILE_3D ? 1.25 : 1.75));
    this.renderer.setSize(w, h);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.LinearToneMapping;
    this.renderer.toneMappingExposure = 1.02;

    this.canvas = this.renderer.domElement;
    this.canvas.className = 'hero-3d-canvas';
    container.innerHTML = '';
    container.appendChild(this.canvas);

    // 셀 셰이딩 3단계 명암이 가장 선명하고 화사하게 나오는 3점 카툰 조명
    const hemi = new THREE.HemisphereLight(0xFFFFFF, 0xCFE0FF, 0.74);
    const key = new THREE.DirectionalLight(0xFFFDF5, 1.52);
    key.position.set(3.2, 5.8, 4.8);
    const rim = new THREE.DirectionalLight(0xBAE6FD, 0.34);
    rim.position.set(-3.8, 3.2, -3.5);
    this.scene.add(hemi, key, rim);

    this.stageFX = null;
    if (this.mode !== 'battle') {
      this.stageFX = buildOlympusStage3D();
      this.scene.add(this.stageFX.stage);
    }

    this.pivot = new THREE.Group();
    this.pivot.rotation.y = this.mode === 'battle' ? 0.58 : 0.08;
    this.scene.add(this.pivot);

    this.heroRig = new CuteChibiHeroRig(this.equipped);
    this.pivot.add(this.heroRig.root);
    this._syncStageRarity();

    if (this.mode === 'home' || this.mode === 'wardrobe') {
      mountUnequipBar(container);
    }

    this.particles = [];
    this.particleGroup = new THREE.Group();
    this.scene.add(this.particleGroup);
    this.ringFX = null;

    this.spinVelocity = 0;
    this.isDragging = false;
    this.dragDist = 0;
    this.lastX = 0;
    this.clock = new THREE.Clock();

    if (container.dataset) container.dataset.ready3d = '1';

    this._bindPointer();
    this._bindResize();
    activeViewers.add(this);
    this._tick();
  }

  _bindPointer() {
    if (this.mode === 'battle') return;
    const el = this.canvas;
    const onDown = (e) => {
      this.isDragging = true;
      this.dragDist = 0;
      this.lastX = e.clientX;
      this.spinVelocity = 0;
      if (el.setPointerCapture) {
        try { el.setPointerCapture(e.pointerId); } catch (_) {}
      }
    };
    const onMove = (e) => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastX;
      this.lastX = e.clientX;
      this.dragDist += Math.abs(dx);
      const delta = dx * 0.015;
      this.pivot.rotation.y += delta;
      this.spinVelocity = delta;
    };
    const onUp = () => {
      if (!this.isDragging) return;
      this.isDragging = false;
      if (this.dragDist < 8) {
        this.playCheer();
        this.triggerSituationBurst('tap');
        if (this.onTap) this.onTap();
      }
    };
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    this._cleanupPointer = () => {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
    };
  }

  _bindResize() {
    if (typeof ResizeObserver !== 'undefined') {
      this._ro = new ResizeObserver(() => {
        if (this.disposed) return;
        const w = Math.max(80, this.container.clientWidth);
        const h = Math.max(80, this.container.clientHeight);
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(w, h);
      });
      this._ro.observe(this.container);
    }
  }

  equip(equipped, changedSlot) {
    this.equipped = Object.assign({}, equipped);
    if (changedSlot === 'helmet' && unequipState.helmet) {
      unequipState.helmet = false;
      saveUnequipState();
      syncAllUnequipBars();
    } else if (changedSlot === 'outfit' && unequipState.outfit) {
      unequipState.outfit = false;
      saveUnequipState();
      syncAllUnequipBars();
    } else if (changedSlot === 'weapon' && unequipState.weapon) {
      unequipState.weapon = false;
      saveUnequipState();
      syncAllUnequipBars();
    } else if (changedSlot === 'set') {
      unequipState = { helmet: false, outfit: false, weapon: false };
      saveUnequipState();
      syncAllUnequipBars();
    }

    this.heroRig.applyEquipped(this.equipped, changedSlot);
    this._syncStageRarity();

    if (changedSlot === 'helmet') {
      this.burstParticles(0xFACC15, 18, 1.85);
    } else if (changedSlot === 'outfit') {
      this.spawnTransformRing();
      this.burstParticles(0x38BDF8, 22, 1.15);
    } else if (changedSlot === 'weapon') {
      this.burstParticles(0xF59E0B, 20, 1.35);
    } else if (changedSlot === 'set') {
      this.spinVelocity = 0;
      this.twirlState = { t: 0, dur: 0.56, startY: this.pivot.rotation.y, endY: 0.08 + Math.PI * 2 };
      this.spawnTransformRing();
      this.burstParticles(0xFACC15, 28, 1.45);
    } else if (changedSlot === 'hero') {
      this.spinVelocity = 0;
      this.twirlState = { t: 0, dur: 0.52, startY: this.pivot.rotation.y, endY: 0.08 + Math.PI * 2 };
      this.burstParticles(0xFEF08A, 24, 1.45);
    }
  }

  playOneShot(name) {
    if (name === 'Cheer') this.heroRig.playAnim('cheer', 0.85);
    else if (name === 'Jump_Full_Short') this.heroRig.playAnim('jump', 0.72);
    else this.heroRig.playAnim('attack', 0.62);
  }

  playCheer() {
    this.heroRig.playAnim(Math.random() < 0.6 ? 'cheer' : 'jump', 0.85);
  }

  _syncStageRarity() {
    if (!this.stageFX || !this.stageFX.magicRing) return;
    const r = (this.heroRig && this.heroRig.topRarity) || 'common';
    const colMap = { common: 0xBAE6FD, rare: 0x38BDF8, epic: 0xC084FC, legendary: 0xFACC15 };
    this.stageFX.magicRing.material = getMagicCircleMat(colMap[r] || 0xBAE6FD);
    this.stageFX.magicRing.visible = r !== 'common';
  }

  playAttack() {
    this.heroRig.playAnim('attack', 0.64);
    this.triggerSituationBurst('attack');
  }

  triggerSituationBurst(kind) {
    const r = (this.heroRig && this.heroRig.topRarity) || 'common';
    if (kind === 'attack') {
      const col = r === 'legendary' ? 0xFACC15 : r === 'epic' ? 0xC084FC : r === 'rare' ? 0x38BDF8 : 0xFEF08A;
      this.burstParticles(col, r === 'legendary' ? 28 : 18, 1.35);
      return;
    }
    if (r === 'common') {
      this.burstParticles(0xA7F3D0, 6, 1.35);
    } else if (r === 'rare') {
      this.burstParticles(0x38BDF8, 14, 1.4);
    } else if (r === 'epic') {
      this.spawnTransformRing();
      this.burstParticles(0xC084FC, 22, 1.45);
    } else {
      this.spawnTransformRing();
      this.burstParticles(0xFACC15, 28, 1.5);
      this.burstParticles(0x38BDF8, 14, 1.25);
    }
  }

  spawnTransformRing() {
    if (this.ringFX) {
      disposeSubtree(this.ringFX);
      this.scene.remove(this.ringFX);
    }
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.74, 0.055, 10, 28),
      mat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.9, transparent: true, opacity: 1 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.15;
    ring.userData = { life: 0 };
    this.scene.add(ring);
    this.ringFX = ring;
  }

  burstParticles(colorHex, count = 16, yCenter = 1.3) {
    const pMat = getViewerParticleMat(colorHex);
    const actualCount = IS_MOBILE_3D ? Math.max(5, Math.round(count * 0.65)) : count;
    for (let i = 0; i < actualCount; i++) {
      const m = new THREE.Mesh(VIEWER_PARTICLE_GEO, pMat);
      const a = (i / actualCount) * Math.PI * 2 + Math.random() * 0.4;
      const spd = 1.15 + Math.random() * 1.35;
      m.position.set(Math.cos(a) * 0.25, yCenter + (Math.random() - 0.5) * 0.28, Math.sin(a) * 0.25);
      m.userData = {
        vx: Math.cos(a) * spd,
        vy: 1.0 + Math.random() * 1.5,
        vz: Math.sin(a) * spd,
        life: 0,
        maxLife: 0.52 + Math.random() * 0.24
      };
      this.particleGroup.add(m);
      this.particles.push(m);
    }
  }

  _tick(now) {
    if (this.disposed) return;
    this._raf = window.requestAnimationFrame((ts) => this._tick(ts));
    if (this.mode === 'home' && document.querySelector('#myth-modal-root .myth-modal-backdrop')) {
      this.clock.getDelta();
      return;
    }
    const ts = typeof now === 'number' ? now : performance.now();
    if (this._minFrameMs > 0 && this._lastRenderTs > 0 && (ts - this._lastRenderTs) < this._minFrameMs) {
      return;
    }
    this._lastRenderTs = ts;
    const dt = Math.min(0.05, this.clock.getDelta());
    const elapsed = this.clock.elapsedTime;

    this.heroRig.update(dt);

    if (this.isDragging) {
      this.twirlState = null;
    } else if (this.twirlState) {
      const tw = this.twirlState;
      tw.t += dt;
      const u = Math.min(1, tw.t / tw.dur);
      const ease = 1 - Math.pow(1 - u, 3);
      this.pivot.rotation.y = tw.startY + (tw.endY - tw.startY) * ease;
      if (u >= 1) {
        this.pivot.rotation.y = 0.08;
        this.twirlState = null;
      }
    } else {
      if (Math.abs(this.spinVelocity) > 0.001) {
        this.pivot.rotation.y += this.spinVelocity;
        this.spinVelocity *= 0.91;
      } else if (this.mode !== 'battle') {
        this.pivot.rotation.y += Math.sin(elapsed * 0.85) * 0.0008;
      }
    }

    if (this.stageFX) {
      this.stageFX.magicRing.rotation.z = elapsed * 0.5;
      this.stageFX.clouds.forEach((c) => {
        c.position.y = c.userData.baseY + Math.sin(elapsed * 0.9 + c.userData.phase) * 0.08;
        c.position.x = c.userData.baseX + Math.sin(this.pivot.rotation.y) * 0.14;
      });
    }

    if (this.ringFX) {
      this.ringFX.userData.life += dt * 2.2;
      const l = this.ringFX.userData.life;
      if (l >= 1) {
        disposeSubtree(this.ringFX);
        this.scene.remove(this.ringFX);
        this.ringFX = null;
      } else {
        this.ringFX.position.y = 0.15 + l * 2.0;
        this.ringFX.scale.setScalar(1 + l * 0.82);
        this.ringFX.material.opacity = 1 - l;
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.userData.life += dt;
      if (p.userData.life >= p.userData.maxLife) {
        this.particleGroup.remove(p);
        this.particles.splice(i, 1);
      } else {
        p.position.x += p.userData.vx * dt;
        p.position.y += p.userData.vy * dt;
        p.position.z += p.userData.vz * dt;
        p.userData.vy -= 3.5 * dt;
        p.rotation.y += 6 * dt;
        p.scale.setScalar(Math.max(0.01, 1 - p.userData.life / p.userData.maxLife));
      }
    }

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    activeViewers.delete(this);
    if (this.heroRig) this.heroRig.dispose();
    if (this._raf) window.cancelAnimationFrame(this._raf);
    if (this._cleanupPointer) this._cleanupPointer();
    if (this._ro) this._ro.disconnect();
    disposeSubtree(this.scene);
    try {
      this.renderer.dispose();
      this.renderer.forceContextLoss();
    } catch (_) {}
    if (this.canvas && this.canvas.parentNode) {
      this.canvas.parentNode.removeChild(this.canvas);
    }
  }
}

function mount(container, opts) {
  if (!container) return null;
  try {
    return new Hero3DViewer(container, opts);
  } catch (err) {
    console.warn('3D viewer fallback:', err);
    if (MythRPG.art && MythRPG.art.renderPaperDoll) {
      const cls = opts && opts.mode === 'battle' ? 'is-battle' : opts && opts.mode === 'wardrobe' ? 'is-wardrobe' : 'is-home-hero';
      container.innerHTML = MythRPG.art.renderPaperDoll(opts && opts.equipped, { className: cls });
    }
    return null;
  }
}

function disposeAll(except) {
  for (const v of [...activeViewers]) {
    if (v !== except) v.dispose();
  }
}

MythRPG.viewer3d = {
  mount,
  disposeAll,
  createHeroRig: (equipped) => new CuteChibiHeroRig(equipped),
  getUnequipState: () => Object.assign({}, unequipState),
  setUnequipState: (patch) => {
    unequipState = Object.assign({}, unequipState, patch || {});
    broadcastUnequipChange();
  }
};

window.dispatchEvent(new Event('myth3d:ready'));
