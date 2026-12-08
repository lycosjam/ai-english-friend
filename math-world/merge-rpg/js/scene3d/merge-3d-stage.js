/**
 * merge-rpg/js/scene3d/merge-3d-stage.js
 * Three.js 단일 WebGL 3D 전장 스테이지 (안1 올림포스 / 안2 두루마리 듀얼 3D 배경 · 발판 직접 탭)
 * - math-world 통합 시 ../../../vendor/three.module.js + CuteChibiHeroRig 자동 연결
 * - 단독 실행 시 2D 캔버스 렌더러 자동 폴백 (오류 없음)
 */
import { GRADE_MAP, FORMATION_SLOTS } from '../data/merge-config.js';
import {
  buildHeroActor3D, buildMonsterActor3D, updateHudSprite, disposeObject3D
} from './merge-3d-actors.js';
import { Merge3DFx, mergeSfx } from './merge-3d-fx.js';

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
    this.envGroup = null;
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
    this.disposed = false;
    this.rafId = null;
    this.lastTs = 0;
    this.baseCamPos = { x: 0, y: 6.4, z: 9.6 };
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

    if (this.is3D) {
      this._initThree();
    } else {
      this._initFallback2D();
    }
    this.container.appendChild(this.overlayLayer);
    this.syncFromSim(true);

    this.lastTs = performance.now();
    this._loop(this.lastTs);
  }

  _initThree() {
    const THREE = this.THREE;
    const w = Math.max(300, this.container.clientWidth || 400);
    const h = Math.max(220, this.container.clientHeight || 280);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 80);
    this.camera.position.set(this.baseCamPos.x, this.baseCamPos.y, this.baseCamPos.z);
    this.camera.lookAt(0, 0.8, 0);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.setSize(w, h);
    if (THREE.SRGBColorSpace) this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.container.appendChild(this.renderer.domElement);

    const hemi = new THREE.HemisphereLight(0xFFFFFF, 0xA7F3D0, 0.95);
    const sun = new THREE.DirectionalLight(0xFFFBEB, 1.35);
    sun.position.set(8, 16, 10);
    sun.castShadow = true;
    this.scene.add(hemi, sun);

    this.envGroup = new THREE.Group();
    this.padsGroup = new THREE.Group();
    this.actorsGroup = new THREE.Group();
    this.scene.add(this.envGroup, this.padsGroup, this.actorsGroup);

    this.fx = new Merge3DFx(THREE, this.scene, this.overlayLayer);
    this._buildEnvironment3D();
    this._buildFormationPads3D();
    this._bind3DEvents();
  }

  _buildEnvironment3D() {
    const THREE = this.THREE;
    if (!THREE || !this.envGroup) return;
    while (this.envGroup.children.length > 0) {
      const ch = this.envGroup.children.pop();
      this.envGroup.remove(ch);
      disposeObject3D(ch);
    }

    const scroll = this.theme === 'scroll';
    const skyCol = this.isBoss
      ? (scroll ? 0x7C2D12 : 0xB45309)
      : (scroll ? 0xFEF3C7 : 0x7DD3FC);
    this.scene.background = new THREE.Color(skyCol);

    const floorCol = this.isBoss
      ? 0x92400E
      : (scroll ? 0xD6B485 : 0x4ADE80);
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(22, 0.6, 12),
      new THREE.MeshToonMaterial({ color: floorCol })
    );
    floor.position.set(0, -0.3, 0);
    floor.receiveShadow = true;
    this.envGroup.add(floor);

    const arenaCol = this.isBoss ? 0xB45309 : (scroll ? 0xF3E2C3 : 0xFFFDF5);
    const ringFloor = new THREE.Mesh(
      new THREE.CylinderGeometry(5.6, 5.8, 0.08, 32),
      new THREE.MeshToonMaterial({ color: arenaCol })
    );
    ringFloor.scale.set(1.05, 1, 0.56);
    ringFloor.position.set(0, 0.01, 0);
    ringFloor.receiveShadow = true;
    this.envGroup.add(ringFloor);

    // 원경 장식: 안1 올림포스 대리석 신전 기둥 / 안2 고대 성벽·붉은 깃발
    if (scroll) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(16, 2.2, 0.8), new THREE.MeshToonMaterial({ color: 0x8C5A2B }));
      wall.position.set(0, 1.1, -4.4);
      this.envGroup.add(wall);
      [-5.5, 0, 5.5].forEach((bx) => {
        const flag = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.2, 0.08), new THREE.MeshToonMaterial({ color: 0xDC2626 }));
        flag.position.set(bx, 3.0, -4.1);
        this.envGroup.add(flag);
      });
    } else {
      const colMat = new THREE.MeshToonMaterial({ color: this.isBoss ? 0xFDE68A : 0xFFFDF5 });
      [-5.6, -2.8, 0, 2.8, 5.6].forEach((px) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 3.4, 10), colMat);
        col.position.set(px, 1.7, -4.3);
        this.envGroup.add(col);
      });
      const beam = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.45, 0.9), colMat);
      beam.position.set(0, 3.5, -4.3);
      this.envGroup.add(beam);
    }
  }

  _buildFormationPads3D() {
    const THREE = this.THREE;
    this.padMeshes = [];
    FORMATION_SLOTS.forEach((slot) => {
      const pad = new THREE.Mesh(
        new THREE.RingGeometry(0.55, 0.84, 24),
        new THREE.MeshBasicMaterial({ color: 0xFACC15, transparent: true, opacity: 0.78, side: THREE.DoubleSide })
      );
      pad.rotation.x = -Math.PI / 2;
      pad.position.set(slot.x, 0.06, slot.z);
      pad.userData.formationSlotIdx = slot.idx;
      this.padsGroup.add(pad);
      this.padMeshes.push(pad);
    });
  }

  _bind3DEvents() {
    const THREE = this.THREE;
    const raycaster = new THREE.Raycaster();
    const dom = this.renderer.domElement;

    this._onPointerUp = (e) => {
      if (this.sim.running || !this.cb.onPadTap) return;
      const rect = dom.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(ndc, this.camera);
      const hits = raycaster.intersectObjects(this.padMeshes, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.formationSlotIdx;
        if (typeof idx === 'number') this.cb.onPadTap(idx);
      }
    };
    dom.addEventListener('pointerup', this._onPointerUp);

    this._onResize = () => {
      if (!this.renderer || !this.camera || this.disposed) return;
      const w = Math.max(260, this.container.clientWidth || 400);
      const h = Math.max(200, this.container.clientHeight || 280);
      this.renderer.setSize(w, h);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', this._onResize);
  }

  _initFallback2D() {
    const cvs = document.createElement('canvas');
    cvs.width = 440;
    cvs.height = 250;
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
    return { x: 220 + wx * 40, y: 148 + wz * 34 };
  }

  _projectScreen(wx, wy, wz) {
    if (this.is3D && this.camera && this.renderer) {
      const v = new this.THREE.Vector3(wx, wy, wz);
      v.project(this.camera);
      const w = this.container.clientWidth || 400;
      const h = this.container.clientHeight || 280;
      return { x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h };
    }
    const p = this._worldTo2D(wx, wz);
    const scaleX = (this.container.clientWidth || 440) / 440;
    const scaleY = (this.container.clientHeight || 250) / 250;
    return { x: p.x * scaleX, y: (p.y - wy * 16) * scaleY };
  }

  setTheme(themeId) {
    this.theme = themeId === 'scroll' ? 'scroll' : 'olympus';
    if (this.is3D) this._buildEnvironment3D();
  }

  setSelectedSlot(idx) {
    this.selectedSlot = idx;
  }

  syncFromSim(rebuildActors = false) {
    const snap = this.sim.getSnapshot();
    const nextBoss = Boolean(snap.stageInfo && snap.stageInfo.isBoss);
    if (nextBoss !== this.isBoss) {
      this.isBoss = nextBoss;
      if (this.is3D) this._buildEnvironment3D();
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

  handleSimEvent(type, payload) {
    if (type === 'start' || type === 'wave') {
      this.syncFromSim(true);
      if (type === 'wave') {
        const pt = this._projectScreen(0, 1.8, 0);
        this.fx.spawnDamagePop(pt.x, pt.y, `WAVE ${payload.waveIndex + 1}`, { big: true, color: '#38bdf8' });
      }
      return;
    }
    if (type === 'attack') {
      const actor = this.actors.get(payload.attacker.uid);
      if (actor && actor.rig && typeof actor.rig.playAnim === 'function') {
        actor.rig.playAnim('attack', 0.30);
      }
    } else if (type === 'hit') {
      const { target, dmg, isLucky, colorOverride, isBossSlam } = payload;
      const pt = this._projectScreen(target.x, target.isBoss ? 2.1 : 1.5, target.z);
      this.fx.spawnDamagePop(pt.x, pt.y, isLucky ? `${dmg}!` : `${dmg}`, {
        big: isLucky || isBossSlam,
        color: colorOverride || (isLucky ? '#f59e0b' : '#ffffff')
      });
      if (isLucky || isBossSlam) {
        mergeSfx.crit();
        this.fx.triggerShake(isBossSlam ? 0.24 : 0.16);
      } else {
        mergeSfx.hit();
      }
    } else if (type === 'skill') {
      const { caster, target, skill } = payload;
      mergeSfx.skill();
      const pt = this._projectScreen(caster.x, 2.0, caster.z);
      this.fx.spawnDamagePop(pt.x, pt.y, caster.meta.skillTitle, { big: true, color: skill.color });
      const rx = skill.id === 'atk_buff' ? caster.x : target.x;
      const rz = skill.id === 'atk_buff' ? caster.z : target.z;
      this.fx.spawnRing(rx, rz, skill.hex, skill.radius || 2.2, 0.5);
    } else if (type === 'boss_telegraph') {
      const pt = this._projectScreen(payload.attacker.x, 2.6, payload.attacker.z);
      this.fx.spawnDamagePop(pt.x, pt.y, '강타 예고!', { big: true, color: '#fca5a5' });
      this.fx.spawnTelegraph(payload.target.x, payload.target.z, 0.75);
    } else if (type === 'boss_slam') {
      mergeSfx.skill();
      this.fx.spawnRing(payload.target.x, payload.target.z, 0xEF4444, 2.2, 0.38);
    } else if (type === 'finish') {
      if (payload.victory) mergeSfx.win(); else mergeSfx.lose();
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
    this.padsGroup.visible = !snap.running;
    this.padMeshes.forEach((pad, idx) => {
      const sel = this.selectedSlot === idx;
      pad.material.color.setHex(sel ? 0x38BDF8 : 0xFACC15);
      pad.scale.setScalar(sel ? 1.18 : 1 + Math.sin(elapsed * 3.5 + idx) * 0.05);
    });

    const syncUnit = (u) => {
      const actor = this.actors.get(u.uid);
      if (!actor) return;
      actor.root.visible = u.alive;
      if (!u.alive) return;
      actor.root.position.x = u.x;
      actor.root.position.z = u.z;
      updateHudSprite(actor.hud, u);

      const flashRatio = u.flashTimer > 0 ? Math.min(1, u.flashTimer / 0.16) : 0;
      for (const fm of actor.flashMats) {
        if (flashRatio > 0) { fm.mat.emissive.setHex(0xFFFFFF); fm.mat.emissiveIntensity = 0.85 * flashRatio; }
        else { fm.mat.emissive.setHex(fm.baseE); fm.mat.emissiveIntensity = fm.baseI; }
      }

      if (actor.side === 'ally') {
        if (actor.rig && typeof actor.rig.update === 'function') actor.rig.update(dt);
        if (actor.aura) actor.aura.rotation.y += dt * 1.4;
      } else {
        if (actor.slowRing) actor.slowRing.visible = u.slowTimer > 0;
        actor.bodyGrp.position.y = Math.abs(Math.sin(elapsed * 5.2 + actor.hopSeed)) * 0.12;
      }
    };

    snap.allies.forEach(syncUnit);
    snap.enemies.forEach(syncUnit);
    this.fx.syncProjectiles(snap.projectiles);
    this.fx.update(dt);

    if (this.fx.shakeTimer > 0) {
      const m = 0.22 * (this.fx.shakeTimer / 0.24);
      this.camera.position.set(
        this.baseCamPos.x + (Math.random() * 2 - 1) * m,
        this.baseCamPos.y + (Math.random() * 2 - 1) * m,
        this.baseCamPos.z
      );
    } else {
      this.camera.position.set(this.baseCamPos.x, this.baseCamPos.y, this.baseCamPos.z);
    }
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
    if (this.isBoss) { g.addColorStop(0, '#9a3412'); g.addColorStop(0.5, '#ea580c'); g.addColorStop(1, '#92400e'); }
    else if (scroll) { g.addColorStop(0, '#7dd3fc'); g.addColorStop(0.45, '#fef3c7'); g.addColorStop(1, '#b68c58'); }
    else { g.addColorStop(0, '#38bdf8'); g.addColorStop(0.45, '#bae6fd'); g.addColorStop(1, '#16a34a'); }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    if (!snap.running) {
      FORMATION_SLOTS.forEach((slot) => {
        const pt = this._worldTo2D(slot.x, slot.z);
        ctx.strokeStyle = this.selectedSlot === slot.idx ? '#38bdf8' : '#facc15';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y + 8, 22, 0, Math.PI * 2);
        ctx.stroke();
      });
    }

    const drawUnit = (u) => {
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

      const bw = u.isBoss ? 54 : 34;
      ctx.fillStyle = 'rgba(15,23,42,0.8)';
      ctx.fillRect(pt.x - bw / 2, pt.y - r - 11, bw, 5);
      ctx.fillStyle = u.side === 'ally' ? '#22c55e' : '#ef4444';
      ctx.fillRect(pt.x - bw / 2, pt.y - r - 11, bw * Math.max(0, u.hp / u.maxHp), 5);
    };

    [...snap.allies, ...snap.enemies].sort((a, b) => a.z - b.z).forEach(drawUnit);
    snap.projectiles.forEach((p) => {
      const pt = this._worldTo2D(p.x, p.z);
      ctx.fillStyle = p.color || '#facc15';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y - 4, 5, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  dispose() {
    this.disposed = true;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    if (this._onResize) window.removeEventListener('resize', this._onResize);
    if (this.renderer && this._onPointerUp) this.renderer.domElement.removeEventListener('pointerup', this._onPointerUp);
    if (this.fallbackCanvas && this._onPointerUp) this.fallbackCanvas.removeEventListener('pointerup', this._onPointerUp);
    if (this.fx) this.fx.clearAll();
    if (this.scene) disposeObject3D(this.scene);
    if (this.renderer) {
      this.renderer.dispose();
      this.renderer = null;
    }
    this.actors.clear();
  }
}
