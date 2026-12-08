/**
 * merge-rpg/js/scene3d/merge-3d-fx.js
 * 3D 투사체·스킬 링·보스 강타 예고·GSAP 데미지 팝업·화면 흔들림·경량 SFX
 */
import { mergeBridge } from '../core/merge-bridge.js';

let audioCtx = null;

function playTone(freq, dur, type, vol) {
  if (mergeBridge.isMuted()) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(vol || 0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (dur || 0.08));
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + (dur || 0.08));
  } catch (_) {}
}

export const mergeSfx = {
  hit:    () => playTone(250, 0.06, 'triangle', 0.035),
  crit:   () => { playTone(560, 0.08, 'sine', 0.06); setTimeout(() => playTone(860, 0.10, 'sine', 0.05), 40); },
  skill:  () => { playTone(420, 0.11, 'sawtooth', 0.04); setTimeout(() => playTone(660, 0.13, 'triangle', 0.05), 55); },
  summon: () => { [440, 554, 659, 880].forEach((f, i) => setTimeout(() => playTone(f, 0.12, 'triangle', 0.05), i * 65)); },
  win:    () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => playTone(f, 0.14, 'triangle', 0.06), i * 85)); },
  lose:   () => { [330, 293, 246].forEach((f, i) => setTimeout(() => playTone(f, 0.16, 'sawtooth', 0.04), i * 105)); }
};

export class Merge3DFx {
  constructor(THREE, scene, overlayLayer) {
    this.THREE = THREE;
    this.scene = scene;
    this.overlayLayer = overlayLayer;
    this.rings = [];
    this.projMeshes = new Map();
    this.telegraphs = [];
    this.shakeTimer = 0;
  }

  triggerShake(sec = 0.18) {
    this.shakeTimer = Math.max(this.shakeTimer, sec);
  }

  spawnRing(x, z, colorHex, maxRadius = 2.2, duration = 0.45) {
    const THREE = this.THREE;
    if (!THREE || !this.scene) return;
    const mesh = new THREE.Mesh(
      new THREE.RingGeometry(0.28, 0.44, 24),
      new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.9, side: THREE.DoubleSide })
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, 0.12, z);
    this.scene.add(mesh);
    this.rings.push({ mesh, life: duration, maxLife: duration, maxScale: maxRadius / 0.44 });
  }

  spawnTelegraph(x, z, duration = 0.75) {
    const THREE = this.THREE;
    if (!THREE || !this.scene) return;
    const mesh = new THREE.Mesh(
      new THREE.CircleGeometry(1.55, 24),
      new THREE.MeshBasicMaterial({ color: 0xEF4444, transparent: true, opacity: 0.42, side: THREE.DoubleSide })
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, 0.09, z);
    this.scene.add(mesh);
    this.telegraphs.push({ mesh, life: duration, maxLife: duration });
  }

  syncProjectiles(projectiles) {
    const THREE = this.THREE;
    if (!THREE || !this.scene) return;
    const aliveIds = new Set(projectiles.map((p) => p.id));

    for (const [id, mesh] of this.projMeshes.entries()) {
      if (!aliveIds.has(id)) {
        this.scene.remove(mesh);
        mesh.geometry.dispose();
        mesh.material.dispose();
        this.projMeshes.delete(id);
      }
    }

    for (const p of projectiles) {
      let mesh = this.projMeshes.get(p.id);
      if (!mesh) {
        const col = parseInt((p.color || '#facc15').slice(1), 16);
        mesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.18, 10, 8),
          new THREE.MeshBasicMaterial({ color: col })
        );
        this.scene.add(mesh);
        this.projMeshes.set(p.id, mesh);
      }
      mesh.position.set(p.x, 0.95, p.z);
    }
  }

  spawnDamagePop(screenX, screenY, text, opts = {}) {
    if (!this.overlayLayer) return;
    const el = document.createElement('div');
    el.className = 'mrg-dmg-pop' + (opts.big ? ' is-big' : '');
    el.textContent = text;
    el.style.left = `${Math.round(screenX)}px`;
    el.style.top = `${Math.round(screenY)}px`;
    if (opts.color) el.style.color = opts.color;
    this.overlayLayer.appendChild(el);

    if (window.gsap) {
      window.gsap.fromTo(
        el,
        { scale: opts.big ? 0.45 : 0.65, y: 8, opacity: 0 },
        {
          scale: opts.big ? 1.18 : 1.0,
          y: -34,
          opacity: 1,
          duration: 0.24,
          ease: 'back.out(2)',
          onComplete: () => {
            window.gsap.to(el, {
              y: -58,
              opacity: 0,
              duration: 0.45,
              delay: 0.16,
              onComplete: () => { if (el.parentNode) el.parentNode.removeChild(el); }
            });
          }
        }
      );
    } else {
      setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 780);
    }
  }

  update(dt) {
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life -= dt;
      if (r.life <= 0) {
        this.scene.remove(r.mesh);
        r.mesh.geometry.dispose();
        r.mesh.material.dispose();
        this.rings.splice(i, 1);
      } else {
        const prog = 1 - r.life / r.maxLife;
        r.mesh.scale.setScalar(1 + prog * (r.maxScale - 1));
        r.mesh.material.opacity = (1 - prog) * 0.9;
      }
    }

    for (let i = this.telegraphs.length - 1; i >= 0; i--) {
      const t = this.telegraphs[i];
      t.life -= dt;
      if (t.life <= 0) {
        this.scene.remove(t.mesh);
        t.mesh.geometry.dispose();
        t.mesh.material.dispose();
        this.telegraphs.splice(i, 1);
      } else {
        t.mesh.material.opacity = 0.28 + Math.abs(Math.sin(t.life * 16)) * 0.34;
      }
    }
  }

  clearAll() {
    for (const r of this.rings) { this.scene.remove(r.mesh); r.mesh.geometry.dispose(); r.mesh.material.dispose(); }
    for (const t of this.telegraphs) { this.scene.remove(t.mesh); t.mesh.geometry.dispose(); t.mesh.material.dispose(); }
    for (const m of this.projMeshes.values()) { this.scene.remove(m); m.geometry.dispose(); m.material.dispose(); }
    this.rings = [];
    this.telegraphs = [];
    this.projMeshes.clear();
    if (this.overlayLayer) this.overlayLayer.innerHTML = '';
  }
}
