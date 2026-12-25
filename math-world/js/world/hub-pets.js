/* =========================================================
   js/world/hub-pets.js · 허브 섬 3D 파트너 포켓몬 퍼사드 컨트롤러
   - 파트너 3D/2.5D 이동·따라오기·공놀이·점프 동기화·라이브 돌봄 모드·진화 의식
   - 하위 모듈(pets/hub-egg-nest.js, hub-props.js, hub-partner-visual.js) 조율
   ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { disposeObject3D } from './three-utils.js?v=20261207l';
import { HUB_EGG_NEST_POS, HubEggNest } from './pets/hub-egg-nest.js?v=20261225g';
import { HubProps } from './pets/hub-props.js?v=20261225j';
import { HubPartnerVisual } from './pets/hub-partner-visual.js?v=20261225l';

const WorldApp = (window.WorldApp = window.WorldApp || {});
export { HUB_EGG_NEST_POS };
const PET_REACTION_STYLES = ['spinJump', 'doubleHop', 'joyWiggle'];

export class HubPetsController {
  constructor(opts = {}) {
    this.playerPivot = opts.playerPivot || null;
    this.colliders = Array.isArray(opts.colliders) ? opts.colliders : [];
    this.bounds = Number(opts.bounds) || 11.4;
    this.spawnBurst = typeof opts.spawnBurst === 'function' ? opts.spawnBurst : () => {};

    this.group = new THREE.Group();
    this.group.name = 'HubPetsGroup';
    this.partnerId = 25; this.followMode = true; this.hunger = 80; this.cleanliness = 100; this.canEvolve = false;
    this.targetScale = 0.82; this.currentScale = 0.82; this.sceneMode = 'hub'; this.activeBounds = this.bounds;

    this.careMode = false; this._bathMode = false; this._bathPhase = 'off'; this._bathFoamProgress = 0;
    this.careCameraPos = new THREE.Vector3(0, 1.2, 3.0);
    this._careRubActive = false; this._careRubProgress = 0; this._careRubSparkleAcc = 0;
    this._careEatingTimer = 0; this._careHappyTimer = 0; this._careWiggleTimer = 0; this._careHopQueue = 0;
    this._careShakeTimer = 0; this._careRinseTimer = 0; this._careRinseDuration = 0.88; this._careRinseDoneCb = null;
    this._careBubbleEmoji = ''; this._careBubbleTimer = 0; this._lastReactionIdx = -1;
    this._fetchPhase = null; this._fetchTimeout = 0;

    this.petBaseY = 0; this.petVelY = 0; this.petGrounded = true; this.petWalkPhase = 0;
    this.petPos = new THREE.Vector3(-1.8, 0, 5.2);
    this.lastPlayerPos = new THREE.Vector3();
    if (this.playerPivot) this.lastPlayerPos.copy(this.playerPivot.position);
    this.playerIdleTimer = 0;
    this.wanderTarget = new THREE.Vector3(-1.8, 0, 5.2);
    this.wanderWaitTimer = 1.5;
    this._petReactTimer = 0; this._petReactDuration = 0.72; this._heartTimer = 0; this._bondJumpCount = 0;

    this.visual = new HubPartnerVisual(this.petPos, this.currentScale);
    this.visual.attachTo(this.group);
    this.eggNest = new HubEggNest({ spawnBurst: this.spawnBurst });
    this.props = new HubProps({
      spawnBurst: this.spawnBurst,
      onBerryImpact: (fb) => this._onBerryImpact(fb),
      onTreasureChange: () => this._updateBubbleVisual()
    });
    this.group.add(this.eggNest.group, this.props.group);
    this.refreshFromState();
  }

  _getPartnerVisualHeight() { return this.visual.getVisualHeight(this.currentScale || this.targetScale || 0.85); }
  _syncCareHitbox() { this.visual.syncCareHitbox(this.currentScale || this.targetScale || 0.85, this.partnerId); }
  _playCry() { if (WorldApp.pokemonDex && typeof WorldApp.pokemonDex.playPokeCrySafe === 'function') WorldApp.pokemonDex.playPokeCrySafe(this.partnerId); }

  _cancelFetch() {
    this._fetchPhase = null; this._fetchTimeout = 0;
    if (this.props && typeof this.props.clearFetchBall === 'function') this.props.clearFetchBall();
  }

  _showCareBubble(emoji, durationSec = 2.0) {
    this._careBubbleEmoji = emoji || '';
    this._careBubbleTimer = emoji ? Math.max(0.2, Number(durationSec) || 2.0) : 0;
    this._updateBubbleVisual();
  }

  _updateBubbleVisual() {
    let key = '';
    if (this._careBubbleTimer > 0 && this._careBubbleEmoji) key = this._careBubbleEmoji;
    else if (this._fetchPhase) key = '🎾';
    else if (this.props && this.props.hasPartnerTreasure() && !this.careMode) key = '❗';
    else if (this._heartTimer > 0) key = '💕';
    else if (this.canEvolve) key = '✨';
    else if (this.hunger <= 35) key = '🍎';
    else if (this.cleanliness <= 45) key = '💨';
    this.visual.setBubble(key);
  }

  refreshFromState() {
    const st = (WorldApp.state && typeof WorldApp.state.getPetCareState === 'function') ? WorldApp.state.getPetCareState() : null;
    if (st) {
      if (!this.visual.isEvoActive()) this.partnerId = st.partnerId || 25;
      this.targetScale = Number(st.stageScale) || 0.82;
      this.followMode = !(st.care && st.care.followMode === false);
      this.hunger = st.pet ? Number(st.pet.hunger) : 80;
      this.cleanliness = (st.pet && st.pet.cleanliness != null) ? Number(st.pet.cleanliness) : 100;
      this.canEvolve = !!st.canEvolve;
      this.props.syncFromState(st);
    }
    if (!this.visual.isEvoActive()) this.visual.ensurePartnerLoaded(this.partnerId, this.currentScale || this.targetScale || 0.85);
    const eqMap = (st && st.care && st.care.equippedAccessoryByPet) || {};
    this.visual.setAccessory(eqMap[String(this.partnerId)] || null);
    this._syncCareHitbox();
    this.eggTheme = (st && st.eggTheme) ? st.eggTheme : 'normal';
    this.eggNest.syncFromState(st, this.eggTheme);
    this._updateBubbleVisual();
  }

  setCareMode(flag, cameraWorldPos) {
    const next = !!flag;
    this.careMode = next;
    if (cameraWorldPos) this.setCareCameraPos(cameraWorldPos);
    if (this.visual.careHitMesh) { this.visual.careHitMesh.visible = next; this._syncCareHitbox(); }
    if (!next) {
      this._bathMode = false; this._bathPhase = 'off'; this._bathFoamProgress = 0;
      this._careRubActive = false; this._careRubProgress = 0; this._careRubSparkleAcc = 0;
      this._careEatingTimer = 0; this._careHappyTimer = 0; this._careWiggleTimer = 0; this._careHopQueue = 0;
      this._careShakeTimer = 0; this._careRinseTimer = 0; this._careRinseDoneCb = null;
      this.visual.setBathFoam(0); this.visual.setShowerActive(false);
      this.visual.petScaleGroup.rotation.z = 0;
    } else {
      this._cancelFetch();
      this.refreshFromState();
      this.petPos.y = this.petBaseY; this.petVelY = 0; this.petGrounded = true;
    }
    this._updateBubbleVisual();
  }

  setBathMode(flag) {
    this._bathMode = !!flag;
    if (!this._bathMode) this.setBathPhase('off');
    else if (this._bathPhase === 'off') this._bathPhase = 'foam';
  }

  setBathPhase(phase) {
    const next = (phase === 'foam' || phase === 'rinse' || phase === 'rinsing') ? phase : 'off';
    this._bathPhase = next;
    this._bathMode = next !== 'off';
    if (next === 'off') {
      this._bathFoamProgress = 0;
      this._careRinseTimer = 0;
      this._careRinseDoneCb = null;
      this.visual.setBathFoam(0);
      this.visual.setShowerActive(false);
    } else if (next === 'foam') {
      this.visual.setShowerActive(false);
      this._showCareBubble('🧼', 1.4);
    } else if (next === 'rinse') {
      this._bathFoamProgress = 1;
      this.visual.setBathFoam(1);
      this.visual.setShowerActive(false);
      this._showCareBubble('🚿', 2.4);
    } else if (next === 'rinsing') {
      this.visual.setShowerActive(true);
      this._showCareBubble('💧', 1.2);
    }
  }

  setBathFoam(progress) {
    const p = Math.max(0, Math.min(1, Number(progress) || 0));
    this._bathFoamProgress = p;
    this.visual.setBathFoam(p);
  }

  playBathRinse(onDone) {
    this.setBathPhase('rinsing');
    this._careRinseDuration = 0.88;
    this._careRinseTimer = this._careRinseDuration;
    this._careRinseDoneCb = typeof onDone === 'function' ? onDone : null;
    this._careRubActive = false;
    this._careRubProgress = 0;
  }

  setCareCameraPos(pos) { if (pos) this.careCameraPos.set(Number(pos.x) || 0, Number(pos.y) || 1.2, Number(pos.z) || 0); }

  getCareAnchor() {
    return {
      pos: this.petPos.clone(), baseY: this.petBaseY, visualHeight: this._getPartnerVisualHeight(),
      scale: this.currentScale || this.targetScale || 0.85, partnerId: this.partnerId, is3D: this.visual.partnerIs3D
    };
  }

  getCareRaycastTargets() { return (!this.group.visible || !this.careMode || this.visual.isEvoActive()) ? [] : this.visual.getCareRaycastTargets(); }

  setCareRubState(active, progress) {
    this._careRubActive = !!active;
    this._careRubProgress = active ? Math.max(0, Math.min(1, Number(progress) || 0)) : 0;
    if (active) this._showCareBubble(this._bathMode ? (this._bathPhase === 'rinse' ? '🚿' : '🫧') : '🥰', 0.6);
  }

  playQuickTapReaction() {
    this._careHappyTimer = Math.max(this._careHappyTimer, 0.55); this._showCareBubble('💕', 1.4);
    if (this.petGrounded && !this.visual.isEvoActive()) { this.petVelY = 4.9; this.petGrounded = false; }
    this._playCry();
    this.spawnBurst(this.petPos.x, this.petPos.y + this._getPartnerVisualHeight() * 0.78, this.petPos.z, 0xF472B6, 7);
  }

  throwFetchBall(heroPos, heroYaw, onComplete) {
    if (!this.group.visible || this.sceneMode !== 'hub' || this.visual.isEvoActive()) return false;
    if (this.careMode) this.setCareMode(false);
    const hPos = heroPos || (this.playerPivot ? this.playerPivot.position : this.petPos);
    const hYaw = (typeof heroYaw === 'number' && Number.isFinite(heroYaw)) ? heroYaw : (this.playerPivot ? this.playerPivot.rotation.y : 0);
    this.props.throwFetchBall(hPos, hYaw, this.activeBounds || this.bounds, this.colliders, HUB_EGG_NEST_POS, onComplete);
    this._fetchPhase = 'FETCH_TO_BALL'; this._fetchTimeout = 0;
    if (this.petGrounded) { this.petVelY = 4.6; this.petGrounded = false; }
    this._showCareBubble('🎾', 4.5);
    this._playCry();
    return true;
  }

  setSceneMode(mode, spawnPos, bounds) {
    const nextMode = (mode === 'hub' || mode === 'dungeon' || mode === 'stadium') ? mode : 'hidden';
    this.sceneMode = nextMode;
    this.activeBounds = (typeof bounds === 'number' && Number.isFinite(bounds) && bounds > 2) ? bounds : this.bounds;
    if (nextMode !== 'hub') { if (this.careMode) this.setCareMode(false); this._cancelFetch(); }
    const showPartner = nextMode !== 'hidden', showHubObjects = nextMode === 'hub';
    this.group.visible = showPartner; this.visual.setVisible(showPartner);
    this.eggNest.setVisible(showHubObjects); this.props.setVisible(showHubObjects);

    if (nextMode === 'dungeon' || nextMode === 'stadium') {
      const refPos = spawnPos || (this.playerPivot ? this.playerPivot.position : null);
      const bx = refPos ? Number(refPos.x) || 0 : 0, by = refPos ? Math.max(0, Number(refPos.y) || 0) : 0, bz = refPos ? Number(refPos.z) || 0 : 0;
      const lim = Math.max(2, this.activeBounds - 0.85);
      const sx = Math.max(-lim, Math.min(lim, bx - 1.3)), sz = Math.max(-lim, Math.min(lim, bz + 1.0));
      this.petBaseY = by; this.petPos.set(sx, by, sz); this.petVelY = 0; this.petGrounded = true;
      this.visual.petRoot.position.copy(this.petPos); this.visual.petShadow.position.set(sx, by + 0.03, sz);
      this.lastPlayerPos.set(bx, by, bz);
    } else if (nextMode === 'hub') {
      this.petBaseY = 0; if (this.petPos.y < 0) this.petPos.y = 0;
    }
  }

  setVisible(flag) { this.setSceneMode(flag ? 'hub' : 'hidden'); }

  getRaycastTargets() {
    if (!this.group.visible || this.sceneMode !== 'hub') return [];
    if (this.careMode) return this.getCareRaycastTargets();
    const list = this.props.getRaycastTargets();
    if (!this.visual.isEvoActive()) list.push(...this.visual.getPartnerRaycastTargets());
    list.push(...this.eggNest.getRaycastTargets());
    return list;
  }

  onHeroJump() {
    if (!this.group.visible || this.sceneMode === 'hidden' || this.careMode || this._fetchPhase || !this.playerPivot || !this.petGrounded) return;
    if (Math.hypot(this.playerPivot.position.x - this.petPos.x, this.playerPivot.position.z - this.petPos.z) <= 5.0) {
      this.petVelY = 7.4; this.petGrounded = false;
    }
  }

  playPetReaction(growthTierUp, opts = {}) {
    this.refreshFromState();
    this._careRubActive = false; this._careRubProgress = 0;
    let style = opts && typeof opts.style === 'string' ? opts.style : '';
    if (PET_REACTION_STYLES.indexOf(style) < 0) {
      let idx = Math.floor(Math.random() * PET_REACTION_STYLES.length);
      if (idx === this._lastReactionIdx) idx = (idx + 1 + Math.floor(Math.random() * (PET_REACTION_STYLES.length - 1))) % PET_REACTION_STYLES.length;
      this._lastReactionIdx = idx; style = PET_REACTION_STYLES[idx];
    }
    const burstY = this.petPos.y + this._getPartnerVisualHeight() * 0.76, evoActive = this.visual.isEvoActive();
    this._heartTimer = 2.2;
    if (style === 'doubleHop') {
      this._careHopQueue = 1; this._careHappyTimer = 1.05; this._showCareBubble('💕', 2.2);
      if (this.petGrounded && !evoActive) { this.petVelY = 6.0; this.petGrounded = false; }
      this.spawnBurst(this.petPos.x, burstY, this.petPos.z, 0xF472B6, 12);
      this.spawnBurst(this.petPos.x, burstY + 0.15, this.petPos.z, 0xFACC15, 8);
    } else if (style === 'joyWiggle') {
      this._careWiggleTimer = 0.78; this._careHappyTimer = 0.95; this._showCareBubble('🎵', 2.2);
      this.spawnBurst(this.petPos.x, burstY, this.petPos.z, 0xFACC15, 11);
      this.spawnBurst(this.petPos.x, burstY + 0.12, this.petPos.z, 0xF472B6, 10);
      this.spawnBurst(this.petPos.x, burstY + 0.22, this.petPos.z, 0xFFFFFF, 6);
    } else {
      this._petReactTimer = this._petReactDuration; this._careHappyTimer = 0.95; this._showCareBubble('💕', 2.2);
      if (this.petGrounded && !evoActive) { this.petVelY = 6.6; this.petGrounded = false; }
      this.spawnBurst(this.petPos.x, burstY, this.petPos.z, 0xF472B6, 14);
    }
    this._playCry();
    if (growthTierUp) {
      this.spawnBurst(this.petPos.x, burstY + 0.2, this.petPos.z, 0xFACC15, 20);
      this.spawnBurst(this.petPos.x, burstY, this.petPos.z, 0x4ADE80, 12);
    }
    return style;
  }

  playBathReaction(growthTierUp) {
    this.refreshFromState();
    this._careRubActive = false; this._careRubProgress = 0; this._bathMode = false;
    this._bathPhase = 'off'; this._bathFoamProgress = 0; this._careRinseTimer = 0; this._careRinseDoneCb = null;
    this.visual.setBathFoam(0); this.visual.setShowerActive(false);
    const burstY = this.petPos.y + this._getPartnerVisualHeight() * 0.62;
    this._careShakeTimer = 0.95; this._careHappyTimer = 0.65; this._heartTimer = 2.4; this._showCareBubble('✨', 2.4);
    this.spawnBurst(this.petPos.x, burstY, this.petPos.z, 0x38BDF8, 18);
    this.spawnBurst(this.petPos.x, burstY + 0.16, this.petPos.z, 0x7DD3FC, 14);
    this.spawnBurst(this.petPos.x, burstY + 0.24, this.petPos.z, 0xFFFFFF, 14);
    this.spawnBurst(this.petPos.x, burstY + 0.12, this.petPos.z, 0xFACC15, 10);
    this._playCry();
    if (growthTierUp) {
      this.spawnBurst(this.petPos.x, burstY + 0.25, this.petPos.z, 0xFACC15, 20);
      this.spawnBurst(this.petPos.x, burstY, this.petPos.z, 0x4ADE80, 12);
    }
  }

  _onBerryImpact(fb) {
    const evoActive = this.visual.isEvoActive();
    if (fb && fb.isCake) {
      this._petReactTimer = this._petReactDuration; this._careHopQueue = 1; this._careHappyTimer = 1.4;
      this._heartTimer = 2.6; this._showCareBubble('🎂', 2.4);
      if (this.petGrounded && !evoActive) { this.petVelY = 6.6; this.petGrounded = false; }
      if (typeof window.confetti === 'function') { try { window.confetti({ particleCount: 60, spread: 75, origin: { y: 0.56 } }); } catch (_) {} }
    } else {
      this._careEatingTimer = 0.68; this._heartTimer = 2.2; this._showCareBubble('😋', 2.0);
      if (this.petGrounded && !evoActive) { this.petVelY = 6.2; this.petGrounded = false; }
    }
    this._playCry();
  }

  playFeedReaction(kind, growthTierUp, launchWorldPos = null) {
    this.refreshFromState();
    this.props.playFeedReaction(kind, growthTierUp, launchWorldPos, {
      careMode: this.careMode, careCameraPos: this.careCameraPos, petPos: this.petPos, playerPivot: this.playerPivot
    });
  }

  playPoopCleanReaction(x, z) { this.props.playPoopCleanReaction(x, z); this.refreshFromState(); }
  playEggWarmReaction(crackStage) { if (typeof crackStage === 'number') this.eggNest.crackStage = crackStage; this.refreshFromState(); this.eggNest.playEggWarmReaction(); }
  playEggHatch(onDone) { this.eggNest.playEggHatch(onDone); }
  playTreasureDigReaction(x, z) { this.props.playTreasureDigReaction(x, z); this.refreshFromState(); }
  playEvolutionCeremony(prevId, nextId, onDone) { this._cancelFetch(); this.visual.startEvolution(prevId, nextId, this.petPos, this.group, onDone); }

  playBondLevelUpReaction() {
    this._bondJumpCount = 1; this.petVelY = 7.2; this.petGrounded = false;
    this._careHappyTimer = 1.4; this._heartTimer = 2.6; this._showCareBubble('👑', 2.4);
    this.spawnBurst(this.petPos.x, this.petPos.y + 1.15, this.petPos.z, 0xFACC15, 22);
    this.spawnBurst(this.petPos.x, this.petPos.y + 1.0, this.petPos.z, 0xF472B6, 18);
    if (typeof window.confetti === 'function') { try { window.confetti({ particleCount: 55, spread: 70, origin: { y: 0.56 } }); } catch (_) {} }
  }

  _resolvePetCollisions() {
    let px = this.petPos.x, pz = this.petPos.z;
    if (this.sceneMode === 'hub') {
      const r = 0.55;
      for (const c of this.colliders) {
        const minX = c.minX - r, maxX = c.maxX + r, minZ = c.minZ - r, maxZ = c.maxZ + r;
        if (px > minX && px < maxX && pz > minZ && pz < maxZ) {
          const dL = px - minX, dR = maxX - px, dF = pz - minZ, dB = maxZ - pz, m = Math.min(dL, dR, dF, dB);
          if (m === dL) px = minX; else if (m === dR) px = maxX; else if (m === dF) pz = minZ; else pz = maxZ;
        }
      }
      const edx = px - HUB_EGG_NEST_POS.x, edz = pz - HUB_EGG_NEST_POS.z, edist = Math.hypot(edx, edz);
      if (edist < 1.25) {
        if (edist > 0.001) { px = HUB_EGG_NEST_POS.x + (edx / edist) * 1.25; pz = HUB_EGG_NEST_POS.z + (edz / edist) * 1.25; }
        else px = HUB_EGG_NEST_POS.x - 1.25;
      }
    }
    const lim = Math.max(2, (this.activeBounds || this.bounds) - 0.85);
    this.petPos.x = Math.max(-lim, Math.min(lim, px));
    this.petPos.z = Math.max(-lim, Math.min(lim, pz));
  }

  _pickNewWanderTarget() {
    const lim = Math.max(3, this.bounds - 1.6);
    for (let attempt = 0; attempt < 12; attempt++) {
      const tx = (Math.random() * 2 - 1) * lim, tz = (Math.random() * 2 - 1) * lim;
      let blocked = Math.hypot(tx - HUB_EGG_NEST_POS.x, tz - HUB_EGG_NEST_POS.z) < 1.8;
      if (!blocked) for (const c of this.colliders) { if (tx > c.minX - 0.8 && tx < c.maxX + 0.8 && tz > c.minZ - 0.8 && tz < c.maxZ + 0.8) { blocked = true; break; } }
      if (!blocked) { this.wanderTarget.set(tx, 0, tz); return; }
    }
    this.wanderTarget.set(0, 0, 2.2);
  }

  _stepFetchMovement(step) {
    const fb = this.props.getFetchBall();
    if (!fb) { this._fetchPhase = null; this._fetchTimeout = 0; return null; }
    this._fetchTimeout += step;
    let isMoving = false, moveDx = 0, moveDz = 0;
    if (this._fetchPhase === 'FETCH_TO_BALL') {
      const tgt = fb.phase === 'GROUNDED' ? fb.pos : fb.landPos;
      const dx = tgt.x - this.petPos.x, dz = tgt.z - this.petPos.z, dist = Math.hypot(dx, dz);
      if (dist > 0.42) {
        isMoving = true; const move = Math.min(dist, 6.2 * step);
        moveDx = (dx / dist) * move; moveDz = (dz / dist) * move;
        this.petPos.x += moveDx; this.petPos.z += moveDz; this.petWalkPhase += step * 15.0;
      }
      if ((dist <= 0.68 && (fb.phase === 'GROUNDED' || fb.bounce2Done)) || this._fetchTimeout > 4.2) {
        this.props.attachFetchBallToPet(); this._fetchPhase = 'FETCH_RETURN';
        if (this.petGrounded) { this.petVelY = 4.4; this.petGrounded = false; }
      }
    } else if (this._fetchPhase === 'FETCH_RETURN') {
      const hero = this.playerPivot ? this.playerPivot.position : fb.startPos;
      const dx = hero.x - this.petPos.x, dz = hero.z - this.petPos.z, dist = Math.hypot(dx, dz);
      if (dist > 1.35) {
        isMoving = true; const move = Math.min(dist, 5.8 * step);
        moveDx = (dx / dist) * move; moveDz = (dz / dist) * move;
        this.petPos.x += moveDx; this.petPos.z += moveDz; this.petWalkPhase += step * 14.0;
      }
      if (dist <= 1.55 || this._fetchTimeout > 8.8) {
        this._fetchPhase = null; this._fetchTimeout = 0;
        this.props.completeFetchBall(this.petPos, this._getPartnerVisualHeight());
        this._careHappyTimer = 1.25; this._heartTimer = 2.4; this._showCareBubble('💕', 2.4);
        if (this.petGrounded) { this.petVelY = 6.8; this.petGrounded = false; }
        this._playCry();
      }
    }
    this._resolvePetCollisions();
    return { isMoving, moveDx, moveDz };
  }

  _stepMovement(step, isCompanion) {
    if (this._fetchPhase && !this.careMode && this.sceneMode === 'hub') {
      const fetchMove = this._stepFetchMovement(step);
      if (fetchMove) return fetchMove;
    }
    let playerMoved = false;
    if (this.playerPivot && !this.careMode) {
      const pPos = this.playerPivot.position;
      if (Math.hypot(pPos.x - this.lastPlayerPos.x, pPos.z - this.lastPlayerPos.z) > 0.015) {
        playerMoved = true; this.playerIdleTimer = 0; this.lastPlayerPos.copy(pPos);
      } else this.playerIdleTimer += step;
    }
    let isMoving = false, moveDx = 0, moveDz = 0;
    if (!this.careMode) {
      const shouldFollow = this.playerPivot && (isCompanion || (this.followMode && (playerMoved || this.playerIdleTimer < 3.0)));
      if (shouldFollow) {
        const pPos = this.playerPivot.position, yaw = this.playerPivot.rotation.y, followDist = isCompanion ? 1.8 : 1.9;
        const dx = (pPos.x - Math.sin(yaw) * followDist) - this.petPos.x, dz = (pPos.z - Math.cos(yaw) * followDist) - this.petPos.z, dist = Math.hypot(dx, dz);
        if (dist > 0.32) {
          isMoving = true; const spd = dist > 4.0 ? 6.8 : (dist > 2.0 ? 4.8 : 3.2), move = Math.min(dist, spd * step);
          moveDx = (dx / dist) * move; moveDz = (dz / dist) * move;
          this.petPos.x += moveDx; this.petPos.z += moveDz; this.petWalkPhase += step * 11.5;
        }
      } else {
        const dx = this.wanderTarget.x - this.petPos.x, dz = this.wanderTarget.z - this.petPos.z, dist = Math.hypot(dx, dz);
        if (dist > 0.35) {
          isMoving = true; const move = Math.min(dist, 1.85 * step);
          moveDx = (dx / dist) * move; moveDz = (dz / dist) * move;
          this.petPos.x += moveDx; this.petPos.z += moveDz; this.petWalkPhase += step * 8.0;
        } else if ((this.wanderWaitTimer -= step) <= 0) { this._pickNewWanderTarget(); this.wanderWaitTimer = 2.6 + Math.random() * 2.8; }
      }
      this._resolvePetCollisions();
    }
    return { isMoving, moveDx, moveDz };
  }

  update(dt, t, camera) {
    if (!this.group.visible || this.sceneMode === 'hidden') return;
    const step = Math.min(0.05, Math.max(0, dt || 0));
    const isHub = this.sceneMode === 'hub', isCompanion = this.sceneMode === 'dungeon' || this.sceneMode === 'stadium';

    if (this._careEatingTimer > 0) this._careEatingTimer = Math.max(0, this._careEatingTimer - step);
    if (this._careHappyTimer > 0) this._careHappyTimer = Math.max(0, this._careHappyTimer - step);
    if (this._careWiggleTimer > 0) this._careWiggleTimer = Math.max(0, this._careWiggleTimer - step);
    if (this._careShakeTimer > 0) this._careShakeTimer = Math.max(0, this._careShakeTimer - step);
    if (this._careRinseTimer > 0) {
      this._careRinseTimer = Math.max(0, this._careRinseTimer - step);
      const frac = this._careRinseTimer / Math.max(0.1, this._careRinseDuration);
      this.visual.setBathFoam(frac);
      this._careRubSparkleAcc += step;
      if (this._careRubSparkleAcc >= 0.14) {
        this._careRubSparkleAcc = 0;
        const py = this.petPos.y + this._getPartnerVisualHeight() * 0.65;
        this.spawnBurst(this.petPos.x, py, this.petPos.z, 0x38BDF8, 4);
        this.spawnBurst(this.petPos.x, py + 0.14, this.petPos.z, 0xFFFFFF, 2);
      }
      if (this._careRinseTimer === 0) {
        this.visual.setShowerActive(false);
        this.visual.setBathFoam(0);
        const doneCb = this._careRinseDoneCb;
        this._careRinseDoneCb = null;
        if (typeof doneCb === 'function') doneCb();
      }
    }
    if (this._careBubbleTimer > 0) {
      this._careBubbleTimer = Math.max(0, this._careBubbleTimer - step);
      if (this._careBubbleTimer === 0) { this._careBubbleEmoji = ''; this._updateBubbleVisual(); }
    }

    const { isMoving, moveDx, moveDz } = this._stepMovement(step, isCompanion);
    const evoActive = this.visual.isEvoActive();
    const targetBaseY = (isCompanion && this.playerPivot) ? Math.max(0, this.playerPivot.position.y) : 0;
    this.petBaseY += (targetBaseY - this.petBaseY) * Math.min(1, step * 8.0);
    this.petVelY -= 22.0 * step;
    this.petPos.y += this.petVelY * step;
    if (this.petPos.y <= this.petBaseY) { this.petPos.y = this.petBaseY; this.petVelY = 0; this.petGrounded = true; }

    if (this._careHopQueue > 0 && this.petGrounded && !evoActive) { this._careHopQueue -= 1; this.petVelY = 6.2; this.petGrounded = false; }
    if (this.careMode && this._careRubActive && this._bathPhase !== 'rinsing' && !evoActive) {
      this._careRubSparkleAcc += step;
      if (this._careRubSparkleAcc >= (this._bathMode ? 0.16 : 0.24)) {
        this._careRubSparkleAcc = 0;
        const py = this.petPos.y + this._getPartnerVisualHeight() * 0.72;
        if (this._bathMode) { this.spawnBurst(this.petPos.x, py, this.petPos.z, 0x7DD3FC, 4); this.spawnBurst(this.petPos.x, py + 0.1, this.petPos.z, 0xFFFFFF, 3); }
        else this.spawnBurst(this.petPos.x, py, this.petPos.z, 0xF9A8D4, 4);
      }
    }

    let careMood = null;
    if (this._careShakeTimer > 0) careMood = { mode: 'shakeOff', progress: this._careShakeTimer / 0.95 };
    else if (this._careRinseTimer > 0) careMood = { mode: 'rinsing', progress: 1 - (this._careRinseTimer / Math.max(0.1, this._careRinseDuration)) };
    else if (this._careEatingTimer > 0) careMood = { mode: 'eating', progress: this._careEatingTimer / 0.68 };
    else if (this._careRubActive && this._bathMode && this._bathPhase === 'foam') careMood = { mode: 'bathing', progress: this._bathFoamProgress || this._careRubProgress };
    else if (this._bathPhase === 'rinse') careMood = { mode: 'soapy', progress: 1 };
    else if (this._careRubActive) careMood = { mode: 'petting', progress: this._careRubProgress };
    else if (this._careHappyTimer > 0) careMood = { mode: 'happy', progress: Math.min(1, this._careHappyTimer) };

    this.currentScale += (this.targetScale - this.currentScale) * Math.min(1, step * 5.0);
    if (this.careMode) this._syncCareHitbox();

    let spin = 0;
    if (this._petReactTimer > 0) {
      this._petReactTimer = Math.max(0, this._petReactTimer - step);
      spin = (1 - (this._petReactTimer / this._petReactDuration)) * Math.PI * 2;
    }

    this.visual.updateFrame({
      step, t, camera, petPos: this.petPos, petBaseY: this.petBaseY,
      currentScale: this.currentScale, petGrounded: this.petGrounded, petWalkPhase: this.petWalkPhase,
      isMoving, moveDx, moveDz, careMode: this.careMode, careCameraPos: this.careCameraPos,
      careMood, careWiggleTimer: this._careWiggleTimer, careRubActive: this._careRubActive, spin,
      shakeTimer: this._careShakeTimer, playerPivot: this.playerPivot
    });

    if (this._heartTimer > 0) { this._heartTimer = Math.max(0, this._heartTimer - step); if (this._heartTimer === 0) this._updateBubbleVisual(); }
    if (!isHub) return;

    this.eggNest.update(step, t);
    const activeTr = this.props.update(step, t, {
      petPos: this.petPos, visualHeight: this._getPartnerVisualHeight(),
      partnerId: this.partnerId, partnerYaw: this.visual.partnerYaw, currentScale: this.currentScale, careMode: this.careMode, evoActive
    });
    if (this.visual.isEvoActive()) {
      this.visual.updateEvolution(
        step, this.petPos, this.targetScale, this.spawnBurst,
        (nextId) => {
          this.partnerId = nextId; this.currentScale = this.targetScale * 1.35; this.petVelY = 7.4; this.petGrounded = false;
          const st = WorldApp.state && WorldApp.state.getPetCareState ? WorldApp.state.getPetCareState() : null;
          const eqMap = (st && st.care && st.care.equippedAccessoryByPet) || {};
          this.visual.setAccessory(eqMap[String(nextId)] || null);
        },
        () => { this._syncCareHitbox(); }
      );
    }
    if (this._bondJumpCount > 0 && this.petGrounded && !this.visual.isEvoActive()) { this._bondJumpCount -= 1; this.petVelY = 6.8; this.petGrounded = false; }
    if (activeTr && !this.careMode && !this._fetchPhase && activeTr.finderType === 'partner' && !this.visual.isEvoActive()) {
      const dx = (activeTr.x - 1.1) - this.petPos.x, dz = activeTr.z - this.petPos.z, dist = Math.hypot(dx, dz);
      if (dist > 0.35) {
        const move = Math.min(dist, 2.4 * step);
        this.petPos.x += (dx / dist) * move; this.petPos.z += (dz / dist) * move;
        this._resolvePetCollisions();
        this.visual.petRoot.position.x = this.petPos.x; this.visual.petRoot.position.z = this.petPos.z;
        this.visual.petShadow.position.set(this.petPos.x, 0.03, this.petPos.z);
      } else if (this.petGrounded) this.visual.petRoot.position.y = this.petPos.y + Math.abs(Math.sin(t * 7.5)) * 0.22;
    }
  }

  dispose() {
    this._cancelFetch();
    this.visual.dispose(); this.eggNest.dispose(); this.props.dispose();
    if (this.group.parent) this.group.parent.remove(this.group);
    disposeObject3D(this.group);
  }
}
