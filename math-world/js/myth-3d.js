/* =========================================================
   js/myth-3d.js · 올림포스 수학게임 3D 영웅 본체 ESM 퍼사드 (Cel Shading + Outlines)
   - 하위 js/myth3d/* 모듈 조합: 벗기기 상태 · 셀 셰이딩 재질 · 팔레트 · 파츠 빌더 · Hero3DViewer
   - CuteChibiHeroRig 코어 골격/프로토타입/내부 프로퍼티 100% 보존 (marvel-3d.js 패치 호환)
   - MythRPG._nativeCel3D = true · MythRPG.viewer3d 공개 API · olympus_3d_unequip_v1 동기화 유지
   ========================================================= */
import * as THREE from '../vendor/three.module.js';
import {
  reloadUnequipState,
  getUnequipState,
  setUnequipState,
  onUnequipChange
} from './myth3d/unequip-state.js?v=20261230a';
import {
  mat,
  disposeSubtree,
  addOutline,
  colorNum
} from './myth3d/cel-materials.js?v=20261230a';
import {
  OUTFIT_STYLES,
  getHeroStyleSpec
} from './myth3d/hero-palettes.js?v=20261230a';
import {
  buildEyeOpenGroup5,
  buildHair3D,
  buildHeroFaceFeatures3D
} from './myth3d/builder-face-hair.js?v=20261230a';
import { buildHeroSignatureAura3D } from './myth3d/builder-auras.js?v=20261230a';
import { buildSlotEffects3D } from './myth3d/builder-grade-fx.js?v=20261230a';
import { buildOutfitDetails3D } from './myth3d/builder-outfits.js?v=20261230a';
import { buildHelmet3D } from './myth3d/builder-helmets.js?v=20261230a';
import { buildWeapon3D } from './myth3d/builder-weapons.js?v=20261230a';
import { createViewerApi } from './myth3d/hero-viewer.js?v=20261230a';

const MythRPG = (typeof window !== 'undefined' ? (window.MythRPG = window.MythRPG || {}) : {});
const activeRigs = new Set();

// 외부 구버전 패치(myth-3d-cel.js) 중복 실행 방지 플래그
MythRPG._nativeCel3D = true;
if (THREE.WebGLRenderer && THREE.WebGLRenderer.prototype) THREE.WebGLRenderer.prototype._celPatched = true;

onUnequipChange(() => {
  for (const rig of activeRigs) {
    if (rig && rig.lastEquipped) {
      rig.applyEquipped(rig.lastEquipped, null);
    }
  }
});

/* =========================================================
   재사용 가능한 2등신 카툰·셀 셰이딩 3D 치비 피규어 리그 (홈 · 옷장 · 3D 월드맵 · 배틀 공용)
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
    const unequipState = reloadUnequipState();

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

const { mount, disposeAll } = createViewerApi(CuteChibiHeroRig);

MythRPG.viewer3d = {
  mount,
  disposeAll,
  createHeroRig: (equipped) => new CuteChibiHeroRig(equipped),
  getUnequipState,
  setUnequipState
};

if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof Event === 'function') {
  window.dispatchEvent(new Event('myth3d:ready'));
}
