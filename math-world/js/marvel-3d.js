/* =========================================================
   js/marvel-3d.js · 양팔 숨김 버그 수정(전 영웅 공통) + 마블 12인 & 36종 3D 장비 ESM 퍼사드
   - 하위 js/myth3d/(marvel-face-aura.js, marvel-outfit-helmet.js, marvel-weapons.js) 조합
   - 기존 myth-3d.js?v=20261230a 싱글턴 import 유지 및 CuteChibiHeroRig.prototype 안전 확장
   - [버그 수정] 양팔 rotation.z 부호 반전 교정 + 어깨 X폭 보정 + 무기 손목 각도 보정 (전 영웅 적용)
   - [마블 12인] 언마스크 본체(헤어·얼굴·체형·고유 오라) + 풀페이스 마스크 숨김 + slotEffects.weapon 보존
   - [모바일 최적화] cel-materials.js 공용 Cel Gradient / Outline 재질 및 disposeSubtree 보호 유지
   ========================================================= */
import { CuteChibiHeroRig } from './myth-3d.js?v=20261230a';
import { disposeSubtree } from './myth3d/cel-materials.js?v=20261230a';
import {
  buildMarvelHair3D,
  buildMarvelFaceFeatures3D,
  buildMarvelSignatureAura3D
} from './myth3d/marvel-face-aura.js?v=20261230a';
import {
  MV_OUTFIT_STYLES,
  buildMarvelOutfit3D,
  buildMarvelHelmet3D
} from './myth3d/marvel-outfit-helmet.js?v=20261230a';
import { buildMarvelWeapon3D } from './myth3d/marvel-weapons.js?v=20261230a';

const MythRPG = (window.MythRPG = window.MythRPG || {});

function getUnequipSafe() {
  if (MythRPG.viewer3d && typeof MythRPG.viewer3d.getUnequipState === 'function') {
    return MythRPG.viewer3d.getUnequipState();
  }
  return { helmet: false, outfit: false, weapon: false };
}

/* ===================== 1. 마블 분류 상수 ===================== */
const MARVEL_GIANT_HEROES = { mv_hulk: 1, mv_thanos: 1, mv_venom: 1 };
const MARVEL_SLIM_HEROES  = { mv_spiderman: 1, mv_black_panther: 1, mv_scarlet_witch: 1 };
const EXISTING_BROAD_HEROES = { heracles: 1, hephaestus: 1, ares: 1, hades: 1, zhangfei: 1, xuzhu: 1, lubu: 1, guanyu: 1, xiahoudun: 1 };
const EXISTING_SLIM_HEROES  = { athena: 1, artemis: 1, aphrodite: 1, hera: 1, nike: 1, eros: 1 };

// 풀페이스 마스크 (착용 시 헤어 & 얼굴 표정 깔끔하게 덮어 뚫림 방지, 벗기면 본체 얼굴 공개)
const FULL_FACE_MASKS = {
  helm_mv_ironman: 1,
  helm_mv_spiderman: 1,
  helm_mv_black_panther: 1,
  helm_mv_venom: 1
};

// 돔형 투구/마스크 (상단 헤어 스파이크 숨김)
const MV_DOME_HELMETS = {
  helm_mv_ironman: 1,
  helm_mv_spiderman: 1,
  helm_mv_thor: 1,
  helm_mv_thanos: 1,
  helm_mv_captain_america: 1,
  helm_mv_hulk: 1,
  helm_mv_wolverine: 1,
  helm_mv_black_panther: 1,
  helm_mv_venom: 1
};

/* ===================== 2. CuteChibiHeroRig 프로토타입 패치 (양팔 버그 수정 + 마블 12인 연결) ===================== */
if (CuteChibiHeroRig && CuteChibiHeroRig.prototype && !CuteChibiHeroRig.prototype._marvelPatched) {
  CuteChibiHeroRig.prototype._marvelPatched = true;

  const origApplyEquipped = CuteChibiHeroRig.prototype.applyEquipped;
  const origUpdate = CuteChibiHeroRig.prototype.update;

  CuteChibiHeroRig.prototype.applyEquipped = function (equipped, changedSlot) {
    origApplyEquipped.call(this, equipped, changedSlot);

    const eq = Object.assign({}, equipped || {});
    const un = getUnequipSafe();
    const stripH = !!un.helmet || !eq.helmetId;
    const stripO = !!un.outfit || !eq.outfitId;
    const stripW = !!un.weapon || !eq.weaponId;

    const dataApi = MythRPG.data;
    const hero = (dataApi && dataApi.getHero && dataApi.getHero(eq.heroId)) || { id: 'apollo_kid' };
    const hid = hero.id || 'apollo_kid';

    // [1] 양팔 버그 수정: 전 영웅 공통 어깨 위치 바깥쪽 보정 + 손목 무기 각도 교정
    let armX = 0.365;
    let armScale = 1.0;
    if (MARVEL_GIANT_HEROES[hid]) {
      this.torsoMesh.scale.set(1.13, 1.04, 1.09);
      armX = 0.415;
      armScale = 1.14;
    } else if (EXISTING_BROAD_HEROES[hid]) {
      this.torsoMesh.scale.set(1.09, 1.0, 1.06);
      armX = 0.395;
      armScale = 1.04;
    } else if (MARVEL_SLIM_HEROES[hid] || EXISTING_SLIM_HEROES[hid]) {
      this.torsoMesh.scale.set(0.95, 1.02, 0.96);
      armX = 0.345;
      armScale = 0.96;
    } else {
      this.torsoMesh.scale.set(1.0, 1.0, 1.0);
      armX = 0.365;
      armScale = 1.0;
    }
    this.armL.position.x = -armX;
    this.armR.position.x = armX;
    this.armL.scale.setScalar(armScale);
    this.armR.scale.setScalar(armScale);
    if (this.weaponAnchor) {
      this.weaponAnchor.position.set(0.03, -0.24, 0.07);
      this.weaponAnchor.rotation.set(0.16, 0, -0.60);
    }

    // [2] 마블 영웅 본체 커스텀 (헤어 · 얼굴 개성 · 고유 오라)
    const activeHelmId = stripH ? null : eq.helmetId;
    const isFullMask = !!(activeHelmId && FULL_FACE_MASKS[activeHelmId]);
    const isMvDome = !!(activeHelmId && MV_DOME_HELMETS[activeHelmId]);

    if (hid.startsWith('mv_')) {
      if (this.hairGroup) { disposeSubtree(this.hairGroup); this.headGroup.remove(this.hairGroup); }
      this.hairGroup = buildMarvelHair3D(hero, isMvDome);
      this.headGroup.add(this.hairGroup);

      if (this.faceFeaturesGroup) { disposeSubtree(this.faceFeaturesGroup); this.headGroup.remove(this.faceFeaturesGroup); }
      this.faceFeaturesGroup = buildMarvelFaceFeatures3D(hero);
      this.headGroup.add(this.faceFeaturesGroup);

      if (this.heroAuraGroup) { disposeSubtree(this.heroAuraGroup); this.torsoGroup.remove(this.heroAuraGroup); }
      this.auraAnimators = [];
      this.heroAuraGroup = buildMarvelSignatureAura3D(hero, this.auraAnimators);
      this.torsoGroup.add(this.heroAuraGroup);
    }

    // 풀페이스 마블 마스크 착용 시 어느 영웅이든 헤어/눈썹/수염이 뚫지 않도록 깔끔히 숨김
    if (this.hairGroup) this.hairGroup.visible = !isFullMask;
    if (this.faceFeaturesGroup) this.faceFeaturesGroup.visible = !isFullMask;

    // [3] 마블 의상 3D 적용
    const outfitId = eq.outfitId || '';
    if (!stripO && MV_OUTFIT_STYLES[outfitId]) {
      const st = MV_OUTFIT_STYLES[outfitId];
      this.bodyMat.color.setHex(st.body);
      this.sleeveMat.color.setHex(st.sleeve);
      this.pantsMat.color.setHex(st.pants);
      this.bootMat.color.setHex(st.boot);
      buildMarvelOutfit3D(outfitId, this);
    }

    // [4] 마블 투구/마스크 3D 적용
    if (activeHelmId && activeHelmId.startsWith('helm_mv_')) {
      if (this.helmetGroup) { disposeSubtree(this.helmetGroup); this.headGroup.remove(this.helmetGroup); }
      this.helmetGroup = buildMarvelHelmet3D(activeHelmId);
      this.headGroup.add(this.helmetGroup);
      if (changedSlot === 'helmet' || changedSlot === 'set') {
        this.helmetDropT = 1.0;
        this.helmetGroup.position.y = 0.65;
      } else {
        this.helmetDropT = 0;
      }
    }

    // [5] 마블 무기 3D 적용 (기존 slotEffects.weapon 안전 보존)
    const weaponId = stripW ? null : eq.weaponId;
    if (weaponId && weaponId.startsWith('weapon_mv_')) {
      let savedSlotFx = null;
      if (this.slotEffects && this.slotEffects.weapon && this.weaponGroup && this.slotEffects.weapon.parent === this.weaponGroup) {
        savedSlotFx = this.slotEffects.weapon;
        this.weaponGroup.remove(savedSlotFx);
      }
      if (this.weaponGroup) { disposeSubtree(this.weaponGroup); this.weaponAnchor.remove(this.weaponGroup); }
      this.weaponGroup = buildMarvelWeapon3D(weaponId);
      if (savedSlotFx) this.weaponGroup.add(savedSlotFx);
      this.weaponAnchor.add(this.weaponGroup);
    }
  };

  CuteChibiHeroRig.prototype.update = function (dt) {
    origUpdate.call(this, dt);

    // [버그 수정] 양팔 rotation.z 부호 반전 교정 (몸통 안쪽 파묻힘 → 바깥쪽 자연스러운 치비 팔)
    const lz = this.armL.rotation.z;
    const rz = this.armR.rotation.z;
    const isRaised = Math.abs(lz) > 0.72 || Math.abs(rz) > 0.72;
    const mul = isRaised ? 0.94 : 0.88;
    this.armL.rotation.z = -lz * mul;
    this.armR.rotation.z = -rz * mul;
  };
}

window.dispatchEvent(new Event('marvel3d:ready'));
