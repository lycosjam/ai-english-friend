/**
 * merge-rpg/js/scene3d/merge-3d-fx.js (v3.0)
 * 3D 검기 궤적 · 별빛 스파크 · 스킬 링 · 보스 예고 · 데미지 팝 · 다층 SFX · 축포
 */
import { mergeBridge } from '../core/merge-bridge.js?v=20261211f';

let audioCtx = null;

function getAudioCtx() {
  if (mergeBridge.isMuted()) return null;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  } catch (_) {
    return null;
  }
}

function tone(freq, dur, type, vol, delay = 0, endFreq = 0) {
  const c = getAudioCtx();
  if (!c) return;
  const now = c.currentTime + delay;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type || 'triangle';
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq > 0) osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(vol || 0.08, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(now);
  osc.stop(now + dur + 0.02);
}

function noiseBurst(dur, vol, filterFreq = 1600, delay = 0) {
  const c = getAudioCtx();
  if (!c) return;
  const now = c.currentTime + delay;
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  const flt = c.createBiquadFilter();
  flt.type = 'bandpass';
  flt.frequency.setValueAtTime(filterFreq, now);
  const gain = c.createGain();
  gain.gain.setValueAtTime(vol, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
  src.connect(flt);
  flt.connect(gain);
  gain.connect(c.destination);
  src.start(now);
  src.stop(now + dur + 0.02);
}

export const mergeSfx = {
  pop: () => tone(560, 0.07, 'sine', 0.08, 0, 880),
  coin: () => { tone(987, 0.08, 'sine', 0.09, 0); tone(1318, 0.14, 'triangle', 0.1, 0.06); },
  hit: () => { noiseBurst(0.08, 0.06, 1900); tone(320, 0.07, 'triangle', 0.07, 0, 140); },
  crit: () => {
    noiseBurst(0.12, 0.09, 2400);
    tone(660, 0.10, 'triangle', 0.11, 0, 1180);
    tone(1046, 0.15, 'sine', 0.10, 0.05, 1568);
  },
  skill: () => {
    if (!mergeBridge.isMuted() && window.MythRPG && window.MythRPG.audio && window.MythRPG.audio.playAttack) {
      window.MythRPG.audio.playAttack('sky_thunder');
      return;
    }
    noiseBurst(0.18, 0.09, 1300);
    tone(440, 0.14, 'sawtooth', 0.07, 0, 880);
    tone(880, 0.18, 'triangle', 0.09, 0.07, 1320);
  },
  merge: () => {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.13, 'triangle', 0.09, i * 0.045));
  },
  summon: () => { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.14, 'triangle', 0.09, i * 0.06)); },
  win: () => { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.18, 'triangle', 0.11, i * 0.08)); },
  lose: () => { [392, 349, 293].forEach((f, i) => tone(f, 0.18, 'sine', 0.08, i * 0.11)); }
};

export function burstCelebrationConfetti(intensity = 'normal') {
  if (typeof window.confetti === 'function') {
    const count = intensity === 'big' ? 90 : 48;
    window.confetti({ particleCount: count, spread: 75, origin: { y: 0.62 }, zIndex: 1200 });
    if (intensity === 'big') {
      setTimeout(() => {
        window.confetti({ particleCount: 55, angle: 60, spread: 60, origin: { x: 0.1, y: 0.65 }, zIndex: 1200 });
        window.confetti({ particleCount: 55, angle: 120, spread: 60, origin: { x: 0.9, y: 0.65 }, zIndex: 1200 });
      }, 180);
    }
    return;
  }
  if (window.MathBank && window.MathBank.sound && window.MathBank.sound.burstConfetti) {
    window.MathBank.sound.burstConfetti(intensity === 'big' ? 42 : 24);
  }
}

export class Merge3DFx {
  constructor(THREE, scene, overlayLayer) {
    this.THREE = THREE;
    this.scene = scene;
    this.overlayLayer = overlayLayer;
    this.rings = [];
    this.slashes = [];
    this.sparks = [];
    this.projMeshes = new Map();
    this.telegraphs = [];
    this.shakeTimer = 0;
    this._sparkGeo = THREE ? new THREE.OctahedronGeometry(0.10, 0) : null;
  }

  triggerShake(sec = 0.18) {
    this.shakeTimer = Math.max(this.shakeTimer, sec);
  }

  spawnSlashArc(x, z, colorHex = 0xFEF08A, angleY = Math.PI) {
    const THREE = this.THREE;
    if (!THREE || !this.scene) return;
    const mesh = new THREE.Mesh(
      new THREE.RingGeometry(0.28, 0.72, 16, 1, -Math.PI * 0.45, Math.PI * 0.9),
      new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    mesh.position.set(x, 0.68, z);
    mesh.rotation.set(Math.PI * 0.48, angleY, 0);
    this.scene.add(mesh);
    this.slashes.push({ mesh, life: 0.22, maxLife: 0.22 });
  }

  spawnSparkBurst(x, y, z, colorHex = 0xFACC15, count = 10) {
    const THREE = this.THREE;
    if (!THREE || !this.scene) return;
    if (!this._sparkGeo) this._sparkGeo = new THREE.OctahedronGeometry(0.10, 0);
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 1 });
      const m = new THREE.Mesh(this._sparkGeo, mat);
      m.position.set(x, y, z);
      const a = Math.random() * Math.PI * 2;
      const spd = 1.8 + Math.random() * 3.0;
      this.scene.add(m);
      this.sparks.push({
        mesh: m,
        vx: Math.cos(a) * spd,
        vy: 2.0 + Math.random() * 2.8,
        vz: Math.sin(a) * spd,
        life: 0.36 + Math.random() * 0.18,
        maxLife: 0.54
      });
    }
  }

  spawnRing(x, z, colorHex, maxRadius = 2.4, duration = 0.48) {
    const THREE = this.THREE;
    if (!THREE || !this.scene) return;
    const mesh = new THREE.Mesh(
      new THREE.RingGeometry(0.26, 0.48, 28),
      new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, 0.14, z);
    this.scene.add(mesh);
    this.rings.push({ mesh, life: duration, maxLife: duration, maxScale: maxRadius / 0.48 });
  }

  spawnTelegraph(x, z, duration = 0.75) {
    const THREE = this.THREE;
    if (!THREE || !this.scene) return;
    const mesh = new THREE.Mesh(
      new THREE.CircleGeometry(1.55, 28),
      new THREE.MeshBasicMaterial({ color: 0xEF4444, transparent: true, opacity: 0.45, side: THREE.DoubleSide })
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, 0.1, z);
    this.scene.add(mesh);
    this.telegraphs.push({ mesh, life: duration, maxLife: duration });
  }

  syncProjectiles(projectiles) {
    const THREE = this.THREE;
    if (!THREE || !this.scene) return;
    const aliveIds = new Set(projectiles.map((p) => p.id));

    for (const [id, grp] of this.projMeshes.entries()) {
      if (!aliveIds.has(id)) {
        this.scene.remove(grp);
        grp.traverse((ch) => { if (ch.geometry) ch.geometry.dispose(); if (ch.material) ch.material.dispose(); });
        this.projMeshes.delete(id);
      }
    }

    for (const p of projectiles) {
      let grp = this.projMeshes.get(p.id);
      if (!grp) {
        const col = parseInt((p.color || '#facc15').slice(1), 16);
        grp = new THREE.Group();
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshBasicMaterial({ color: 0xFFFFFF }));
        const halo = new THREE.Mesh(
          new THREE.SphereGeometry(0.26, 10, 8),
          new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, depthWrite: false })
        );
        const tail = new THREE.Mesh(
          new THREE.ConeGeometry(0.11, 0.46, 8),
          new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.55 })
        );
        tail.rotation.x = -Math.PI / 2;
        tail.position.z = -0.24;
        grp.add(orb, halo, tail);
        this.scene.add(grp);
        this.projMeshes.set(p.id, grp);
      }
      grp.position.set(p.x, 0.68, p.z);
      if (typeof p.angle === 'number') grp.rotation.y = p.angle;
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
        { scale: opts.big ? 0.35 : 0.6, y: 10, opacity: 0 },
        {
          scale: opts.big ? 1.2 : 1.0,
          y: -34,
          opacity: 1,
          duration: 0.22,
          ease: 'back.out(2.0)',
          onComplete: () => {
            window.gsap.to(el, {
              y: -58,
              opacity: 0,
              duration: 0.42,
              delay: 0.14,
              onComplete: () => { if (el.parentNode) el.parentNode.removeChild(el); }
            });
          }
        }
      );
    } else {
      setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 750);
    }
  }

  update(dt) {
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);

    for (let i = this.slashes.length - 1; i >= 0; i--) {
      const s = this.slashes[i];
      s.life -= dt;
      if (s.life <= 0) {
        this.scene.remove(s.mesh); s.mesh.geometry.dispose(); s.mesh.material.dispose();
        this.slashes.splice(i, 1);
      } else {
        const p = 1 - s.life / s.maxLife;
        s.mesh.scale.setScalar(0.8 + p * 0.9);
        s.mesh.rotation.z = -0.5 + p * 1.4;
        s.mesh.material.opacity = (1 - p) * 0.92;
      }
    }

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.life -= dt;
      if (sp.life <= 0) {
        if (this.scene) this.scene.remove(sp.mesh);
        if (sp.mesh.material) sp.mesh.material.dispose();
        this.sparks.splice(i, 1);
      } else {
        sp.mesh.position.x += sp.vx * dt;
        sp.mesh.position.y += sp.vy * dt;
        sp.mesh.position.z += sp.vz * dt;
        sp.vy -= 11 * dt;
        sp.mesh.rotation.x += 9 * dt;
        sp.mesh.rotation.y += 7 * dt;
        const r = Math.max(0.05, sp.life / sp.maxLife);
        sp.mesh.scale.setScalar(r);
        sp.mesh.material.opacity = r;
      }
    }

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life -= dt;
      if (r.life <= 0) {
        this.scene.remove(r.mesh); r.mesh.geometry.dispose(); r.mesh.material.dispose();
        this.rings.splice(i, 1);
      } else {
        const p = 1 - r.life / r.maxLife;
        r.mesh.scale.setScalar(1 + p * (r.maxScale - 1));
        r.mesh.material.opacity = (1 - p) * 0.92;
      }
    }

    for (let i = this.telegraphs.length - 1; i >= 0; i--) {
      const t = this.telegraphs[i];
      t.life -= dt;
      if (t.life <= 0) {
        this.scene.remove(t.mesh); t.mesh.geometry.dispose(); t.mesh.material.dispose();
        this.telegraphs.splice(i, 1);
      } else {
        t.mesh.material.opacity = 0.28 + Math.abs(Math.sin(t.life * 16)) * 0.36;
      }
    }
  }

  clearAll() {
    [...this.rings, ...this.telegraphs, ...this.slashes].forEach((it) => {
      if (this.scene) this.scene.remove(it.mesh);
      if (it.mesh.geometry) it.mesh.geometry.dispose();
      if (it.mesh.material) it.mesh.material.dispose();
    });
    this.sparks.forEach((sp) => {
      if (this.scene) this.scene.remove(sp.mesh);
      if (sp.mesh.material) sp.mesh.material.dispose();
    });
    for (const grp of this.projMeshes.values()) {
      if (this.scene) this.scene.remove(grp);
      grp.traverse((ch) => { if (ch.geometry) ch.geometry.dispose(); if (ch.material) ch.material.dispose(); });
    }
    this.rings = [];
    this.slashes = [];
    this.sparks = [];
    this.telegraphs = [];
    this.projMeshes.clear();
    if (this.overlayLayer) this.overlayLayer.innerHTML = '';
  }

  dispose() {
    this.clearAll();
    if (this._sparkGeo) {
      try { this._sparkGeo.dispose(); } catch (_) {}
      this._sparkGeo = null;
    }
  }
}
