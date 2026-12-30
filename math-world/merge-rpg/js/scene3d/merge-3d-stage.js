/**
 * merge-rpg/js/scene3d/merge-3d-stage.js (v3.4)
 * Three.js 단일 WebGL 3D 전장 퍼사드: 5x3(15칸) 기지 격자 + 포인터 드래그/스냅 + 자동 전투 + 2D 폴백
 * - 포인터 드래그(merge-3d-pointer.js) · 2D 폴백(merge-2d-fallback.js) · 환경(merge-3d-env.js) 조합
 */
import { BOARD_SIZE, BOARD_SLOTS, getTierInfo, isValidArenaTheme } from '../data/merge-config.js?v=20261228b';
import { canMergeUnits } from '../core/merge-roster.js?v=20261228a';
import {
  buildHeroActor3D, buildMonsterActor3D, updateHudSprite, disposeObject3D
} from './merge-3d-actors.js?v=20261228b';
import { buildArenaEnvironment, buildBoardGrid } from './merge-3d-env.js?v=20261230a';
import { Merge3DFx, mergeSfx, burstCelebrationConfetti } from './merge-3d-fx.js?v=20261214a';
import { bindStage3DEvents, cancelStageDrag, unbindStage3DEvents } from './merge-3d-pointer.js?v=20261230a';
import {
  worldTo2D, initStageFallback2D, unbindStageFallback2D, renderStageFallback2D
} from './merge-2d-fallback.js?v=20261230a';

let cachedDeps = null;

async function loadThreeDeps() {
  if (cachedDeps) return cachedDeps;
  try {
    const THREE = await import('../../../vendor/three.module.js');
    let CuteChibiHeroRig = null;
    try {
      const m3d = await import('../../../js/myth-3d.js?v=20261230a');
      CuteChibiHeroRig = m3d.CuteChibiHeroRig || null;
    } catch (_) {}
    cachedDeps = { THREE, CuteChibiHeroRig, is3D: true };
  } catch (_) {
    cachedDeps = { THREE: null, CuteChibiHeroRig: null, is3D: false };
  }
  return cachedDeps;
}

export class Merge3DStage {
  constructor(container, callbacks = {}) {
    this.container = container;
    this.cb = callbacks;
    this.THREE = null;
    this.CuteChibiHeroRig = null;
    this.is3D = false;

    this.isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '') || (navigator.maxTouchPoints > 1);
    this._minFrameMs = this.isMobile ? 15.5 : 0;
    this._lastRenderTs = 0;

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.envObj = null;
    this.actorsGroup = null;
    this.gridGroup = null;
    this.tileMeshes = [];
    this.allyActors = new Map();
    this.enemyActors = new Map();
    this.fx = null;
    this.overlayLayer = null;
    this.fallbackCanvas = null;
    this.fallbackCtx = null;

    this.theme = 'olympus';
    this.isBoss = false;
    this._stateRef = null;
    this._previewEnemies = [];
    this._simRef = null;
    this._inBattle = false;
    this._drag = null;
    this.disposed = false;
    this.ready = false;
    this.rafId = 0;
    this.lastTs = 0;
    this.elapsed = 0;
    this.baseCamPos = { x: 0, y: 8.2, z: 9.8 };
    this.camOffset = { x: 0, y: 0, z: 0 };
  }

  async init(theme, isBoss = false) {
    this.theme = (theme && theme !== 'auto' && isValidArenaTheme(theme)) ? theme : 'olympus';
    this.isBoss = Boolean(isBoss);
    const deps = await loadThreeDeps();
    if (this.disposed) return;

    this.THREE = deps.THREE;
    this.CuteChibiHeroRig = deps.CuteChibiHeroRig;
    this.is3D = deps.is3D;

    this.container.innerHTML = '';
    this.overlayLayer = document.createElement('div');
    this.overlayLayer.className = 'mrg-arena-fx-layer';

    if (this.is3D) this._initThree();
    else this._initFallback2D();

    this.container.appendChild(this.overlayLayer);
    this.ready = true;

    if (this._stateRef) this.syncBoard(this._stateRef);
    if (this._previewEnemies.length) this.syncPreviewEnemies(this._previewEnemies);

    this.lastTs = performance.now();
    this._loop(this.lastTs);
  }

  _initThree() {
    const THREE = this.THREE;
    const w = Math.max(280, this.container.clientWidth || 380);
    const h = Math.max(240, this.container.clientHeight || 420);

    this.scene = new THREE.Scene();
    const aspect = w / h;
    const fov = aspect < 0.68 ? 50 : (aspect < 0.85 ? 45 : 42);
    this.camera = new THREE.PerspectiveCamera(fov, aspect, 0.1, 110);
    this.camera.position.set(this.baseCamPos.x, this.baseCamPos.y, this.baseCamPos.z);
    this.camera.lookAt(0, 0.35, 0.55);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isMobile,
      powerPreference: this.isMobile ? 'default' : 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.isMobile ? 1.25 : 1.75));
    this.renderer.setSize(w, h);
    if (THREE.SRGBColorSpace) this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = !this.isMobile;
    this.container.appendChild(this.renderer.domElement);

    const hemi = new THREE.HemisphereLight(0xFFFFFF, 0xA7F3D0, this.isMobile ? 1.08 : 1.0);
    const sun = new THREE.DirectionalLight(0xFFFBEB, 1.38);
    sun.position.set(9, 18, 11);
    sun.castShadow = !this.isMobile;
    this.scene.add(hemi, sun);

    this.actorsGroup = new THREE.Group();
    const grid = buildBoardGrid(THREE);
    this.gridGroup = grid.group;
    this.tileMeshes = grid.tileMeshes;
    this.scene.add(this.gridGroup, this.actorsGroup);

    this.fx = new Merge3DFx(THREE, this.scene, this.overlayLayer);
    this._rebuildEnvironment();
    this._bind3DEvents();
  }

  _rebuildEnvironment() {
    if (!this.THREE || !this.scene) return;
    if (this.envObj) {
      this.scene.remove(this.envObj.group);
      this.envObj.dispose();
      this.envObj = null;
    }
    this.envObj = buildArenaEnvironment(this.THREE, this.theme, this.isBoss);
    this.scene.add(this.envObj.group);
  }

  setTheme(themeId) {
    const next = (themeId && themeId !== 'auto' && isValidArenaTheme(themeId)) ? themeId : 'olympus';
    if (next !== this.theme) {
      this.theme = next;
      if (this.is3D) this._rebuildEnvironment();
    }
  }

  setBossMode(isBoss) {
    const next = Boolean(isBoss);
    if (next !== this.isBoss) {
      this.isBoss = next;
      if (this.is3D) this._rebuildEnvironment();
    }
  }

  resize() {
    if (!this.renderer || !this.camera || !this.container || this.disposed) return;
    const w = Math.max(260, this.container.clientWidth || 380);
    const h = Math.max(200, this.container.clientHeight || 360);
    this.renderer.setSize(w, h);
    const aspect = w / h;
    this.camera.aspect = aspect;
    this.camera.fov = aspect < 0.68 ? 50 : (aspect < 0.85 ? 45 : 42);
    this.camera.updateProjectionMatrix();
  }

  _bind3DEvents() {
    bindStage3DEvents(this);
  }

  _cancelDrag() {
    cancelStageDrag(this);
    if (this._cancelFallbackDrag) this._cancelFallbackDrag();
  }

  _initFallback2D() {
    initStageFallback2D(this);
  }

  _worldTo2D(wx, wz) {
    return worldTo2D(wx, wz);
  }

  getSlotScreenPosition(slotIdx, heightOffset = 1.65) {
    const sl = BOARD_SLOTS[slotIdx];
    if (!sl) return null;
    return this._projectScreen(sl.x, heightOffset, sl.z);
  }

  _projectScreen(wx, wy, wz) {
    if (this.is3D && this.camera && this.renderer) {
      const v = new this.THREE.Vector3(wx, wy, wz);
      v.project(this.camera);
      const w = this.container.clientWidth || 380;
      const h = this.container.clientHeight || 360;
      return { x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h };
    }
    const p = this._worldTo2D(wx, wz);
    const sx = (this.container.clientWidth || 440) / 440;
    const sy = (this.container.clientHeight || 360) / 360;
    return { x: p.x * sx, y: (p.y - wy * 16) * sy };
  }

  setBattleMode(isBattle, simRef = null) {
    this._inBattle = !!isBattle;
    this._simRef = isBattle ? simRef : null;
    if (this._inBattle) this._cancelDrag();
    if (this.gridGroup) this.gridGroup.visible = !this._inBattle;

    for (const actor of this.allyActors.values()) {
      if (actor.hud) actor.hud.visible = this._inBattle;
    }
    for (const actor of this.enemyActors.values()) {
      if (actor.hud) actor.hud.visible = this._inBattle;
    }
    if (!this._inBattle && this.fx) this.fx.clearAll();
  }

  syncBoard(state) {
    this._stateRef = state;
    if (!this.ready || !this.is3D || this._inBattle) return;

    const activeUids = new Set();
    for (let i = 0; i < BOARD_SIZE; i++) {
      const unit = state.board[i];
      if (!unit) continue;
      activeUids.add(unit.uid);

      let actor = this.allyActors.get(unit.uid);
      if (!actor) {
        actor = buildHeroActor3D(this.THREE, this.CuteChibiHeroRig, unit, i);
        this.actorsGroup.add(actor.root);
        this.allyActors.set(unit.uid, actor);
      }
      const sl = BOARD_SLOTS[i];
      actor.slotIdx = i;
      actor.unit = unit;
      actor.hitMesh.userData.allySlotIdx = i;
      actor.root.visible = true;
      actor.root.position.set(sl.x, 0, sl.z);
      if (actor.rig && actor.rig.root) actor.rig.root.rotation.y = unit.branch === 'ranged' ? -0.24 : 0.24;
      if (actor.hud) {
        actor.hud.visible = false;
        updateHudSprite(actor.hud, 1, 1, actor.meta.skill, 0);
      }
    }

    for (const [uid, actor] of this.allyActors.entries()) {
      if (!activeUids.has(uid)) {
        this.actorsGroup.remove(actor.root);
        disposeObject3D(actor.root);
        this.allyActors.delete(uid);
      }
    }
  }

  syncPreviewEnemies(enemies = []) {
    this._previewEnemies = enemies || [];
    if (!this.ready || !this.is3D) return;

    for (const actor of this.enemyActors.values()) {
      this.actorsGroup.remove(actor.root);
      disposeObject3D(actor.root);
    }
    this.enemyActors.clear();

    for (const e of this._previewEnemies) {
      const actor = buildMonsterActor3D(this.THREE, e);
      this.actorsGroup.add(actor.root);
      this.enemyActors.set(e.id, actor);
    }
  }

  syncBattleFrame(sim) {
    this._simRef = sim;
    if (!sim || !this.ready || !this.is3D) return;

    for (const a of sim.allies) {
      const actor = this.allyActors.get(a.id);
      if (!actor) continue;
      actor.root.visible = a.alive;
      if (!a.alive) continue;
      actor.root.position.set(a.x, 0, a.z);
      if (actor.rig && actor.rig.root && typeof a.facing === 'number') {
        actor.rig.root.rotation.y = a.facing;
      }
      if (actor.hud) {
        actor.hud.visible = true;
        updateHudSprite(actor.hud, a.hp, a.maxHp, a.skill, a.hitCount);
      }
      this._applyFlash(actor, a.flashTimer);
    }

    const activeEnemyIds = new Set();
    for (const e of sim.enemies) {
      activeEnemyIds.add(e.id);
      let actor = this.enemyActors.get(e.id);
      if (!actor) {
        actor = buildMonsterActor3D(this.THREE, e);
        this.actorsGroup.add(actor.root);
        this.enemyActors.set(e.id, actor);
      }
      actor.root.visible = e.alive;
      if (!e.alive) continue;
      actor.root.position.set(e.x, 0, e.z);
      if (typeof e.facing === 'number') actor.bodyGrp.rotation.y = e.facing;
      if (actor.slowRing) actor.slowRing.visible = e.slowTimer > 0;
      if (actor.hud) {
        actor.hud.visible = true;
        updateHudSprite(actor.hud, e.hp, e.maxHp);
      }
      this._applyFlash(actor, e.flashTimer);
    }

    for (const [id, actor] of this.enemyActors.entries()) {
      if (!activeEnemyIds.has(id)) {
        this.actorsGroup.remove(actor.root);
        disposeObject3D(actor.root);
        this.enemyActors.delete(id);
      }
    }

    if (this.fx) this.fx.syncProjectiles(sim.projectiles || []);
  }

  _applyFlash(actor, flashTimer) {
    const ratio = flashTimer > 0 ? Math.min(1, flashTimer / 0.14) : 0;
    for (const fm of actor.flashMats) {
      if (ratio > 0) {
        fm.mat.emissive.setHex(0xFFFFFF);
        fm.mat.emissiveIntensity = 0.85 * ratio;
      } else {
        fm.mat.emissive.setHex(fm.baseE);
        fm.mat.emissiveIntensity = fm.baseI;
      }
    }
  }

  playBossIntroZoom() {
    if (!this.is3D || !window.gsap) return;
    window.gsap.killTweensOf(this.camOffset);
    window.gsap.fromTo(
      this.camOffset,
      { x: 0, y: -1.6, z: -2.8 },
      { x: 0, y: 0, z: 0, duration: 0.85, ease: 'power2.out' }
    );
  }

  playMergeFx(slotIdx, tier = 2, label = null) {
    const sl = BOARD_SLOTS[slotIdx];
    mergeSfx.merge();
    if (!sl || !this.fx) return;
    const tInfo = getTierInfo(tier);
    this.fx.spawnSparkBurst(sl.x, 0.7, sl.z, tInfo.hex, 18);
    this.fx.spawnRing(sl.x, sl.z, tInfo.hex, 1.85, 0.45);
    const pt = this._projectScreen(sl.x, 1.5, sl.z);
    this.fx.spawnDamagePop(pt.x, pt.y, label || `${tier}단계 변신!`, { big: true, color: '#facc15' });
  }

  playAttackFx(attacker, target) {
    const actor = this.allyActors.get(attacker.id);
    if (actor && actor.rig && typeof actor.rig.playAnim === 'function') {
      actor.rig.playAnim('attack', 0.28);
    }
    if (attacker.role === 'melee' && this.fx) {
      const col = parseInt((attacker.meta?.colors?.[0] || '#facc15').slice(1), 16);
      this.fx.spawnSlashArc(target.x, target.z + 0.2, col, attacker.facing || Math.PI);
    }
  }

  playHitFx(target, dmg, isCrit = false, sourceSide = 'ally') {
    if (!target || !this.fx) return;
    const pt = this._projectScreen(target.x, target.isBoss ? 2.1 : 1.4, target.z);
    this.fx.spawnDamagePop(pt.x, pt.y, isCrit ? `★ ${dmg}!` : `${dmg}`, {
      big: isCrit,
      color: sourceSide === 'enemy' ? '#fca5a5' : (isCrit ? '#facc15' : '#ffffff')
    });
    this.fx.spawnSparkBurst(
      target.x, target.isBoss ? 1.4 : 0.9, target.z,
      isCrit ? 0xFACC15 : (sourceSide === 'enemy' ? 0xEF4444 : 0xFFFFFF),
      isCrit ? 12 : 5
    );
    if (isCrit) {
      mergeSfx.crit();
      this.fx.triggerShake(0.16);
    } else {
      mergeSfx.hit();
    }
  }

  playSkillFx(caster, skill, target) {
    if (!this.fx) return;
    mergeSfx.skill();
    const pt = this._projectScreen(caster.x, 1.9, caster.z);
    this.fx.spawnDamagePop(pt.x, pt.y, caster.meta?.skillTitle || skill.name, { big: true, color: skill.color });
    const rx = skill.id === 'atk_buff' ? caster.x : target.x;
    const rz = skill.id === 'atk_buff' ? caster.z : target.z;
    this.fx.spawnRing(rx, rz, skill.hex, skill.radius || 2.3, 0.50);
    this.fx.spawnSparkBurst(rx, 1.1, rz, skill.hex, 12);
  }

  playBossTelegraph(attacker, target) {
    if (!this.fx) return;
    const pt = this._projectScreen(attacker.x, 2.5, attacker.z);
    this.fx.spawnDamagePop(pt.x, pt.y, '강타 주의!', { big: true, color: '#fca5a5' });
    this.fx.spawnTelegraph(target.x, target.z, 0.72);
  }

  playBossSlam(target) {
    if (!this.fx) return;
    mergeSfx.skill();
    this.fx.spawnRing(target.x, target.z, 0xEF4444, 2.4, 0.42);
    this.fx.triggerShake(0.24);
  }

  playWaveBanner(waveIndex) {
    if (!this.fx) return;
    const pt = this._projectScreen(0, 1.8, -0.5);
    this.fx.spawnDamagePop(pt.x, pt.y, `WAVE ${waveIndex + 1}!`, { big: true, color: '#38bdf8' });
  }

  playBattleEndFx(victory, isBoss) {
    if (victory) {
      mergeSfx.win();
      burstCelebrationConfetti(isBoss ? 'big' : 'normal');
    } else {
      mergeSfx.lose();
    }
  }

  _loop(ts) {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame((t) => this._loop(t));
    if (this._minFrameMs > 0 && this._lastRenderTs > 0 && (ts - this._lastRenderTs) < this._minFrameMs) {
      return;
    }
    this._lastRenderTs = ts;
    const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) / 1000));
    this.lastTs = ts;
    this.elapsed += dt;

    if (this.cb.onTick) this.cb.onTick(dt);
    if (this.is3D) this._render3D(dt, this.elapsed);
    else this._renderFallback2D(dt);
  }

  _render3D(dt, elapsed) {
    if (this.envObj) this.envObj.update(elapsed, dt);

    const drag = this._drag && this._drag.dragging ? this._drag : null;
    if (this.gridGroup) {
      this.gridGroup.visible = !this._inBattle;
      if (!this._inBattle) {
        for (let i = 0; i < this.tileMeshes.length; i++) {
          const { fillMat, borderMat } = this.tileMeshes[i].userData;
          if (drag && this._stateRef) {
            const targetUnit = this._stateRef.board[i];
            const mergeable = i !== drag.fromIdx && canMergeUnits(drag.unit, targetUnit);
            if (i === drag.hoverIdx && mergeable) {
              fillMat.color.setHex(0xF59E0B);
              fillMat.opacity = 0.68;
              borderMat.color.setHex(0xFEF08A);
            } else if (mergeable) {
              fillMat.color.setHex(0xFBBF24);
              fillMat.opacity = 0.40 + Math.sin(elapsed * 7) * 0.14;
              borderMat.color.setHex(0xFDE047);
            } else if (i === drag.hoverIdx) {
              fillMat.color.setHex(0x38BDF8);
              fillMat.opacity = 0.50;
              borderMat.color.setHex(0xBAE6FD);
            } else {
              fillMat.color.setHex(0xFFFFFF);
              fillMat.opacity = 0.20;
              borderMat.color.setHex(0xD97706);
            }
          } else {
            fillMat.color.setHex(0xFFFFFF);
            fillMat.opacity = 0.25;
            borderMat.color.setHex(0xD97706);
          }
        }
      }
    }

    // 아군 애니메이션 + 드래그 보간
    let idx = 0;
    for (const actor of this.allyActors.values()) {
      if (!actor.root.visible) continue;
      if (actor.rig && typeof actor.rig.update === 'function') actor.rig.update(dt);
      if (actor.aura) actor.aura.rotation.z += dt * 1.5;
      if (!this._inBattle) {
        const isDragged = drag && drag.actor === actor;
        if (isDragged) {
          actor.root.position.x += (drag.curX - actor.root.position.x) * Math.min(1, dt * 22);
          actor.root.position.z += (drag.curZ - actor.root.position.z) * Math.min(1, dt * 22);
          actor.root.position.y += (0.65 - actor.root.position.y) * Math.min(1, dt * 18);
        } else {
          const sl = BOARD_SLOTS[actor.slotIdx];
          if (sl) {
            actor.root.position.x += (sl.x - actor.root.position.x) * Math.min(1, dt * 18);
            actor.root.position.z += (sl.z - actor.root.position.z) * Math.min(1, dt * 18);
            actor.root.position.y = Math.sin(elapsed * 3.0 + idx * 0.7) * 0.025;
          }
        }
      }
      idx += 1;
    }

    for (const actor of this.enemyActors.values()) {
      if (!actor.root.visible) continue;
      const baseH = actor.hoverY || 0;
      actor.bodyGrp.position.y = baseH + Math.abs(Math.sin(elapsed * 5.0 + actor.hopSeed)) * 0.10;
    }

    if (this.fx) this.fx.update(dt);

    const breatheX = this._inBattle ? 0 : Math.sin(elapsed * 0.65) * 0.22;
    const shakeM = this.fx && this.fx.shakeTimer > 0 ? 0.22 * (this.fx.shakeTimer / 0.24) : 0;
    this.camera.position.set(
      this.baseCamPos.x + this.camOffset.x + breatheX + (Math.random() * 2 - 1) * shakeM,
      this.baseCamPos.y + this.camOffset.y + (Math.random() * 2 - 1) * shakeM,
      this.baseCamPos.z + this.camOffset.z
    );
    this.camera.lookAt(0, 0.35, 0.55);
    this.renderer.render(this.scene, this.camera);
  }

  _renderFallback2D(dt) {
    renderStageFallback2D(this, dt);
  }

  dispose() {
    this.disposed = true;
    this._cancelDrag();
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    if (window.gsap) window.gsap.killTweensOf(this.camOffset);
    unbindStage3DEvents(this);
    unbindStageFallback2D(this);
    if (this.fx) this.fx.dispose();
    if (this.envObj) this.envObj.dispose();
    if (this.scene) disposeObject3D(this.scene);
    if (this.renderer) { this.renderer.dispose(); this.renderer = null; }
    this.allyActors.clear();
    this.enemyActors.clear();
  }
}
