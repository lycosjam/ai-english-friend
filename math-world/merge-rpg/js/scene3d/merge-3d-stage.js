/**
 * merge-rpg/js/scene3d/merge-3d-stage.js
 * Three.js 단일 WebGL 3D 전장 스테이지 (화려한 아레나 환경 + 보스 등장 연출 + 검기/스파크)
 */
import { GRADE_MAP, FORMATION_SLOTS } from '../data/merge-config.js?v=20261209m';
import {
  buildHeroActor3D, buildMonsterActor3D, updateHudSprite, disposeObject3D
} from './merge-3d-actors.js?v=20261209m';
import { buildArenaEnvironment, buildCrystalPads } from './merge-3d-env.js?v=20261209m';
import { Merge3DFx, mergeSfx, burstCelebrationConfetti } from './merge-3d-fx.js?v=20261209m';

let cachedDeps = null;

async function loadThreeDeps() {
  if (cachedDeps) return cachedDeps;
  try {
    const THREE = await import('../../../vendor/three.module.js');
    let CuteChibiHeroRig = null;
    try {
      const m3d = await import('../../../js/myth-3d.js');
      CuteChibiHeroRig = m3d.CuteChibiHeroRig || null;
    } catch (_) {}
    cachedDeps = { THREE, CuteChibiHeroRig, is3D: true };
  } catch (_) {
    cachedDeps = { THREE: null, CuteChibiHeroRig: null, is3D: false };
  }
  return cachedDeps;
}

export class Merge3DStage {
  constructor(container, sim, callbacks = {}) {
    this.container = container;
    this.sim = sim;
    this.cb = callbacks;
    this.THREE = null;
    this.CuteChibiHeroRig = null;
    this.is3D = false;

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.envObj = null;
    this.actorsGroup = null;
    this.padsGroup = null;
    this.padMeshes = [];
    this.actors = new Map();
    this.fx = null;
    this.overlayLayer = null;
    this.fallbackCanvas = null;
    this.fallbackCtx = null;

    this.theme = 'olympus';
    this.isBoss = false;
    this.selectedSlot = null;
    this.battleDrag = null; // { fromIdx, actor, pointerId, startX, startY, dragging, curX, curZ, hoverIdx }
    this.disposed = false;
    this.rafId = null;
    this.lastTs = 0;
    this.baseCamPos = { x: 0, y: 10.6, z: 10.2 };
    this.camOffset = { x: 0, y: 0, z: 0 };
  }

  async init(theme, stageInfo) {
    this.theme = theme === 'scroll' ? 'scroll' : 'olympus';
    this.isBoss = Boolean(stageInfo && stageInfo.isBoss);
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
    this.syncFromSim(true);
    this.lastTs = performance.now();
    this._loop(this.lastTs);
  }

  _initThree() {
    const THREE = this.THREE;
    const w = Math.max(300, this.container.clientWidth || 400);
    const h = Math.max(240, this.container.clientHeight || 320);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 110);
    this.camera.position.set(this.baseCamPos.x, this.baseCamPos.y, this.baseCamPos.z);
    this.camera.lookAt(0, 0.3, -0.5);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.setSize(w, h);
    if (THREE.SRGBColorSpace) this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.container.appendChild(this.renderer.domElement);

    const hemi = new THREE.HemisphereLight(0xFFFFFF, 0xA7F3D0, 1.0);
    const sun = new THREE.DirectionalLight(0xFFFBEB, 1.4);
    sun.position.set(9, 18, 11);
    sun.castShadow = true;
    this.scene.add(hemi, sun);

    this.actorsGroup = new THREE.Group();
    const pads = buildCrystalPads(THREE);
    this.padsGroup = pads.group;
    this.padMeshes = pads.padMeshes;
    this.scene.add(this.padsGroup, this.actorsGroup);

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

  _bind3DEvents() {
    const THREE = this.THREE;
    const raycaster = new THREE.Raycaster();
    const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const dom = this.renderer.domElement;
    dom.style.touchAction = 'none';

    const toNdc = (clientX, clientY) => {
      const rect = dom.getBoundingClientRect();
      return new THREE.Vector2(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      );
    };

    this._onPointerDown = (e) => {
      if (this.sim.running) return;
      raycaster.setFromCamera(toNdc(e.clientX, e.clientY), this.camera);

      // 아군 영웅 히트 영역 우선 검사, 다음 발판 검사
      const allyActors = [...this.actors.values()].filter((a) => a.side === 'ally' && a.hitMesh);
      const targets = [...allyActors.map((a) => a.hitMesh), ...this.padMeshes];
      const hits = raycaster.intersectObjects(targets, false);
      if (hits.length === 0) return;

      const ud = hits[0].object.userData;
      const slotIdx = typeof ud.allySlotIdx === 'number' && ud.allySlotIdx >= 0
        ? ud.allySlotIdx
        : ud.formationSlotIdx;
      if (typeof slotIdx !== 'number' || slotIdx < 0) return;

      const actor = allyActors.find((a) => a.slotIdx === slotIdx) || null;
      const slot = FORMATION_SLOTS[slotIdx];
      try { dom.setPointerCapture(e.pointerId); } catch (_) {}
      this.battleDrag = {
        fromIdx: slotIdx,
        actor,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        dragging: false,
        curX: slot.x,
        curZ: slot.z,
        hoverIdx: slotIdx
      };
    };

    this._onPointerMove = (e) => {
      if (!this.battleDrag || e.pointerId !== this.battleDrag.pointerId) return;
      if (this.sim.running) { this.battleDrag = null; return; }
      const d = this.battleDrag;
      if (!d.actor) return;
      const distPx = Math.hypot(e.clientX - d.startX, e.clientY - d.startY);
      if (!d.dragging && distPx > 10) {
        d.dragging = true;
        mergeSfx.pop();
      }
      if (!d.dragging) return;

      raycaster.setFromCamera(toNdc(e.clientX, e.clientY), this.camera);
      const hitPt = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(groundPlane, hitPt)) {
        d.curX = Math.max(-2.6, Math.min(2.6, hitPt.x));
        d.curZ = Math.max(0.2, Math.min(4.2, hitPt.z));
        // 가장 가까운 아군 진형 발판 스냅
        let bestIdx = d.fromIdx, bestD = Infinity;
        FORMATION_SLOTS.forEach((sl) => {
          const dist = Math.hypot(sl.x - d.curX, sl.z - d.curZ);
          if (dist < bestD) { bestD = dist; bestIdx = sl.idx; }
        });
        d.hoverIdx = bestIdx;
      }
    };

    this._onPointerUp = (e) => {
      if (!this.battleDrag || e.pointerId !== this.battleDrag.pointerId) return;
      try { dom.releasePointerCapture(e.pointerId); } catch (_) {}
      const d = this.battleDrag;
      this.battleDrag = null;
      if (this.sim.running) return;

      if (d.dragging) {
        if (typeof d.hoverIdx === 'number' && d.hoverIdx !== d.fromIdx) {
          if (this.cb.onSwapSlots) this.cb.onSwapSlots(d.fromIdx, d.hoverIdx);
        }
      } else {
        if (this.cb.onPadTap) this.cb.onPadTap(d.fromIdx);
      }
    };

    dom.addEventListener('pointerdown', this._onPointerDown);
    dom.addEventListener('pointermove', this._onPointerMove);
    dom.addEventListener('pointerup', this._onPointerUp);
    dom.addEventListener('pointercancel', this._onPointerUp);

    this._onResize = () => {
      if (!this.renderer || !this.camera || this.disposed) return;
      const w = Math.max(260, this.container.clientWidth || 400);
      const h = Math.max(200, this.container.clientHeight || 320);
      this.renderer.setSize(w, h);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', this._onResize);
  }

  _initFallback2D() {
    const cvs = document.createElement('canvas');
    cvs.width = 440;
    cvs.height = 280;
    cvs.className = 'mrg-fallback-canvas';
    this.container.appendChild(cvs);
    this.fallbackCanvas = cvs;
    this.fallbackCtx = cvs.getContext('2d');
    this.fx = new Merge3DFx(null, null, this.overlayLayer);

    this._onPointerUp = (e) => {
      if (this.sim.running || !this.cb.onPadTap) return;
      const rect = cvs.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * cvs.width;
      const py = ((e.clientY - rect.top) / rect.height) * cvs.height;
      FORMATION_SLOTS.forEach((slot) => {
        const pt = this._worldTo2D(slot.x, slot.z);
        if (Math.hypot(px - pt.x, py - pt.y) <= 28) this.cb.onPadTap(slot.idx);
      });
    };
    cvs.addEventListener('pointerup', this._onPointerUp);
  }

  _worldTo2D(wx, wz) {
    return { x: 220 + wx * 46, y: 145 + wz * 26 };
  }

  _projectScreen(wx, wy, wz) {
    if (this.is3D && this.camera && this.renderer) {
      const v = new this.THREE.Vector3(wx, wy, wz);
      v.project(this.camera);
      const w = this.container.clientWidth || 400;
      const h = this.container.clientHeight || 300;
      return { x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h };
    }
    const p = this._worldTo2D(wx, wz);
    const sx = (this.container.clientWidth || 440) / 440;
    const sy = (this.container.clientHeight || 280) / 280;
    return { x: p.x * sx, y: (p.y - wy * 16) * sy };
  }

  setTheme(themeId) {
    this.theme = themeId === 'scroll' ? 'scroll' : 'olympus';
    if (this.is3D) this._rebuildEnvironment();
  }

  setSelectedSlot(idx) {
    this.selectedSlot = idx;
  }

  syncFromSim(rebuildActors = false) {
    const snap = this.sim.getSnapshot();
    const nextBoss = Boolean(snap.stageInfo && snap.stageInfo.isBoss);
    if (nextBoss !== this.isBoss) {
      this.isBoss = nextBoss;
      if (this.is3D) this._rebuildEnvironment();
    }
    if (!this.is3D || !rebuildActors) return;

    for (const actor of this.actors.values()) {
      this.actorsGroup.remove(actor.root);
      disposeObject3D(actor.root);
    }
    this.actors.clear();
    if (this.fx) this.fx.clearAll();

    snap.allies.forEach((u) => {
      const a = buildHeroActor3D(this.THREE, this.CuteChibiHeroRig, u);
      this.actors.set(u.uid, a);
      this.actorsGroup.add(a.root);
    });
    snap.enemies.forEach((u) => {
      const m = buildMonsterActor3D(this.THREE, u);
      this.actors.set(u.uid, m);
      this.actorsGroup.add(m.root);
    });
  }

  _playBossIntroZoom() {
    if (!this.is3D || !window.gsap) return;
    window.gsap.killTweensOf(this.camOffset);
    window.gsap.fromTo(
      this.camOffset,
      { x: 0, y: -1.8, z: -3.2 },
      { x: 0, y: 0, z: 0, duration: 0.95, ease: 'power2.out' }
    );
  }

  handleSimEvent(type, payload) {
    if (type === 'start' || type === 'wave') {
      this.syncFromSim(true);
      if (type === 'start' && payload.stageInfo && payload.stageInfo.isBoss) {
        this._playBossIntroZoom();
      }
      if (type === 'wave') {
        const pt = this._projectScreen(0, 1.9, 0);
        this.fx.spawnDamagePop(pt.x, pt.y, `WAVE ${payload.waveIndex + 1}!`, { big: true, color: '#38bdf8' });
      }
      return;
    }
    if (type === 'attack') {
      const { attacker, target } = payload;
      const actor = this.actors.get(attacker.uid);
      if (actor && actor.rig && typeof actor.rig.playAnim === 'function') {
        actor.rig.playAnim('attack', 0.30);
      }
      if (attacker.side === 'ally' && attacker.role === 'melee') {
        const col = parseInt((attacker.meta.colors[0] || '#facc15').slice(1), 16);
        this.fx.spawnSlashArc(target.x, target.z + 0.25, col, attacker.facing || Math.PI);
      }
    } else if (type === 'hit') {
      const { target, dmg, isLucky, colorOverride, isBossSlam } = payload;
      const pt = this._projectScreen(target.x, target.isBoss ? 2.2 : 1.5, target.z);
      this.fx.spawnDamagePop(pt.x, pt.y, isLucky ? `★ ${dmg}!` : `${dmg}`, {
        big: isLucky || isBossSlam,
        color: colorOverride || (isLucky ? '#facc15' : '#ffffff')
      });
      this.fx.spawnSparkBurst(
        target.x,
        target.isBoss ? 1.5 : 1.0,
        target.z,
        isLucky ? 0xFACC15 : (isBossSlam ? 0xEF4444 : 0xFFFFFF),
        isLucky || isBossSlam ? 14 : 6
      );
      if (isLucky || isBossSlam) {
        mergeSfx.crit();
        this.fx.triggerShake(isBossSlam ? 0.25 : 0.16);
      } else {
        mergeSfx.hit();
      }
    } else if (type === 'skill') {
      const { caster, target, skill } = payload;
      mergeSfx.skill();
      const pt = this._projectScreen(caster.x, 2.1, caster.z);
      this.fx.spawnDamagePop(pt.x, pt.y, caster.meta.skillTitle, { big: true, color: skill.color });
      const rx = skill.id === 'atk_buff' ? caster.x : target.x;
      const rz = skill.id === 'atk_buff' ? caster.z : target.z;
      this.fx.spawnRing(rx, rz, skill.hex, skill.radius || 2.3, 0.52);
      this.fx.spawnSparkBurst(rx, 1.2, rz, skill.hex, 12);
    } else if (type === 'boss_telegraph') {
      const pt = this._projectScreen(payload.attacker.x, 2.7, payload.attacker.z);
      this.fx.spawnDamagePop(pt.x, pt.y, '강타 주의!', { big: true, color: '#fca5a5' });
      this.fx.spawnTelegraph(payload.target.x, payload.target.z, 0.75);
    } else if (type === 'boss_slam') {
      mergeSfx.skill();
      this.fx.spawnRing(payload.target.x, payload.target.z, 0xEF4444, 2.5, 0.42);
    } else if (type === 'finish') {
      if (payload.victory) {
        mergeSfx.win();
        burstCelebrationConfetti(payload.isBoss ? 'big' : 'normal');
      } else {
        mergeSfx.lose();
      }
    }
  }

  _loop(ts) {
    if (this.disposed) return;
    const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) / 1000));
    this.lastTs = ts;

    if (this.sim.running) this.sim.step(dt);
    if (this.is3D) this._render3D(dt, ts * 0.001);
    else this._renderFallback2D(dt);

    this.rafId = requestAnimationFrame((t) => this._loop(t));
  }

  _render3D(dt, elapsed) {
    const snap = this.sim.getSnapshot();
    if (this.envObj) this.envObj.update(elapsed, dt);

    const drag = this.battleDrag && this.battleDrag.dragging ? this.battleDrag : null;
    this.padsGroup.visible = !snap.running;
    this.padMeshes.forEach((pad, idx) => {
      const sel = this.selectedSlot === idx || (drag && drag.hoverIdx === idx);
      const ring = pad.userData.ringMesh;
      if (ring) {
        ring.material.color.setHex(sel ? 0xFACC15 : pad.userData.baseColor);
        ring.scale.setScalar(sel ? 1.24 : 1 + Math.sin(elapsed * 3.8 + idx) * 0.06);
      }
    });

    const syncUnit = (u) => {
      const actor = this.actors.get(u.uid);
      if (!actor) return;
      actor.root.visible = u.alive;
      if (!u.alive) return;
      const isDragged = drag && actor.side === 'ally' && actor.slotIdx === drag.fromIdx;
      const tx = isDragged ? drag.curX : u.x;
      const tz = isDragged ? drag.curZ : u.z;
      const ty = isDragged ? 0.85 : 0;
      if (snap.running) {
        actor.root.position.set(tx, 0, tz);
      } else {
        actor.root.position.x += (tx - actor.root.position.x) * Math.min(1, dt * 18);
        actor.root.position.z += (tz - actor.root.position.z) * Math.min(1, dt * 18);
        actor.root.position.y += (ty - actor.root.position.y) * Math.min(1, dt * 16);
      }
      updateHudSprite(actor.hud, u);

      const flashRatio = u.flashTimer > 0 ? Math.min(1, u.flashTimer / 0.16) : 0;
      for (const fm of actor.flashMats) {
        if (flashRatio > 0) { fm.mat.emissive.setHex(0xFFFFFF); fm.mat.emissiveIntensity = 0.85 * flashRatio; }
        else { fm.mat.emissive.setHex(fm.baseE); fm.mat.emissiveIntensity = fm.baseI; }
      }

      if (actor.side === 'ally') {
        if (actor.rig && typeof actor.rig.update === 'function') actor.rig.update(dt);
        if (actor.rig && actor.rig.root && typeof u.facing === 'number') actor.rig.root.rotation.y = u.facing;
        if (actor.aura) actor.aura.rotation.y += dt * 1.6;
      } else {
        if (actor.slowRing) actor.slowRing.visible = u.slowTimer > 0;
        if (typeof u.facing === 'number') actor.bodyGrp.rotation.y = u.facing;
        actor.bodyGrp.position.y = Math.abs(Math.sin(elapsed * 5.2 + actor.hopSeed)) * 0.11;
      }
    };

    snap.allies.forEach(syncUnit);
    snap.enemies.forEach(syncUnit);
    this.fx.syncProjectiles(snap.projectiles);
    this.fx.update(dt);

    const breatheX = snap.running ? 0 : Math.sin(elapsed * 0.65) * 0.28;
    const shakeM = this.fx.shakeTimer > 0 ? 0.24 * (this.fx.shakeTimer / 0.25) : 0;
    this.camera.position.set(
      this.baseCamPos.x + this.camOffset.x + breatheX + (Math.random() * 2 - 1) * shakeM,
      this.baseCamPos.y + this.camOffset.y + (Math.random() * 2 - 1) * shakeM,
      this.baseCamPos.z + this.camOffset.z
    );
    this.camera.lookAt(0, 0.3, -0.5);
    this.renderer.render(this.scene, this.camera);
  }

  _renderFallback2D(dt) {
    const ctx = this.fallbackCtx;
    if (!ctx) return;
    this.fx.update(dt);
    const snap = this.sim.getSnapshot();
    const w = this.fallbackCanvas.width, h = this.fallbackCanvas.height;
    ctx.clearRect(0, 0, w, h);

    const scroll = this.theme === 'scroll';
    const g = ctx.createLinearGradient(0, 0, 0, h);
    if (this.isBoss) { g.addColorStop(0, '#581c87'); g.addColorStop(0.5, '#ea580c'); g.addColorStop(1, '#92400e'); }
    else if (scroll) { g.addColorStop(0, '#0284c7'); g.addColorStop(0.45, '#fde68a'); g.addColorStop(1, '#c7a274'); }
    else { g.addColorStop(0, '#0ea5e9'); g.addColorStop(0.45, '#e0f2fe'); g.addColorStop(1, '#fffbeb'); }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // 원형 황금 경기장 표시
    ctx.fillStyle = this.isBoss ? 'rgba(254,215,170,0.3)' : 'rgba(255,253,245,0.75)';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(w / 2, h * 0.65, w * 0.44, 72, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (!snap.running) {
      FORMATION_SLOTS.forEach((slot) => {
        const pt = this._worldTo2D(slot.x, slot.z);
        ctx.strokeStyle = this.selectedSlot === slot.idx ? '#38bdf8' : '#f59e0b';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y + 8, 22, 0, Math.PI * 2);
        ctx.stroke();
      });
    }

    [...snap.allies, ...snap.enemies].sort((a, b) => a.z - b.z).forEach((u) => {
      if (!u.alive) return;
      const pt = this._worldTo2D(u.x, u.z);
      const r = u.isBoss ? 26 : 16;
      ctx.fillStyle = u.flashTimer > 0 ? '#ffffff' : (u.side === 'ally' ? u.meta.colors[0] : u.color);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = u.side === 'ally' ? GRADE_MAP[u.grade].color : (u.isBoss ? '#facc15' : '#0f172a');
      ctx.lineWidth = 2.5;
      ctx.stroke();
    });
  }

  dispose() {
    this.disposed = true;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    if (this._onResize) window.removeEventListener('resize', this._onResize);
    if (this.renderer && this._onPointerUp) {
      const dom = this.renderer.domElement;
      if (this._onPointerDown) dom.removeEventListener('pointerdown', this._onPointerDown);
      if (this._onPointerMove) dom.removeEventListener('pointermove', this._onPointerMove);
      dom.removeEventListener('pointerup', this._onPointerUp);
      dom.removeEventListener('pointercancel', this._onPointerUp);
    }
    if (this.fallbackCanvas && this._onPointerUp) this.fallbackCanvas.removeEventListener('pointerup', this._onPointerUp);
    if (this.fx) this.fx.clearAll();
    if (this.envObj) this.envObj.dispose();
    if (this.scene) disposeObject3D(this.scene);
    if (this.renderer) { this.renderer.dispose(); this.renderer = null; }
    this.actors.clear();
  }
}
