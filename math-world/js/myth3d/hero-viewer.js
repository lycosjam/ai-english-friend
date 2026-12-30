/* =========================================================
   js/myth3d/hero-viewer.js · 3D 올림포스 무대 · 벗기기 바 UI · 인터랙티브 Hero3DViewer
   - 대리석 받침대 · 구름 · 신전 기둥 무대 빌더(buildOlympusStage3D)
   - 홈 & 옷장 내장 벗기기 버튼 바(mountUnequipBar / syncAllUnequipBars)
   - Pointer Events 드래그 회전·탭 반응 및 완전한 GPU/리스너 정리(Hero3DViewer)
   ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import {
  IS_MOBILE_3D,
  VIEWER_PARTICLE_GEO,
  mat,
  getViewerParticleMat,
  disposeSubtree,
  addOutline,
  getMagicCircleMat
} from './cel-materials.js?v=20261230a';
import {
  getUnequipState,
  registerUnequipBarSync,
  toggleUnequipSlot,
  clearUnequipSlot
} from './unequip-state.js?v=20261230a';

export const activeViewers = new Set();

/* ===================== 1. 3D 대리석 받침대 + 구름 + 신전 기둥 무대 빌더 ===================== */
export function buildOlympusStage3D() {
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

/* ===================== 2. 벗기기 버튼 UI (홈 & 옷장 3D 무대 내장) ===================== */
export function injectUnequipBarStyle() {
  if (typeof document === 'undefined' || document.getElementById('cel-unequip-style')) return;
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

export function syncAllUnequipBars(state) {
  if (typeof document === 'undefined') return;
  const cur = state || getUnequipState();
  document.querySelectorAll('.cel-unequip-btn').forEach((btn) => {
    const slot = btn.getAttribute('data-unequip-slot');
    const isOff = !!cur[slot];
    btn.classList.toggle('is-off', isOff);
    const lbl = slot === 'helmet' ? '투구' : slot === 'outfit' ? '갑옷' : '무기';
    btn.textContent = isOff ? lbl + ' 벗음' : lbl + ' 벗기';
  });
}

registerUnequipBarSync(syncAllUnequipBars);

export function mountUnequipBar(container) {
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
    toggleUnequipSlot(slot);
  });
  container.appendChild(bar);
  syncAllUnequipBars();
}

/* ===================== 3. 3D 인터랙티브 영웅 뷰어 인스턴스 ===================== */
export class Hero3DViewer {
  constructor(container, opts = {}, HeroRigClass = null) {
    this.container = container;
    this.mode = opts.mode || 'home'; // 'home' | 'wardrobe' | 'battle' | 'box'
    this.onTap = opts.onTap || null;
    this.disposed = false;
    this.equipped = Object.assign({}, opts.equipped);
    this._minFrameMs = IS_MOBILE_3D ? 15.5 : 0;
    this._lastRenderTs = 0;

    const RigCtor = HeroRigClass || opts.HeroRigClass;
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

    this.heroRig = new RigCtor(this.equipped);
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
    const unequipState = getUnequipState();
    if (changedSlot === 'helmet' && unequipState.helmet) {
      clearUnequipSlot('helmet');
    } else if (changedSlot === 'outfit' && unequipState.outfit) {
      clearUnequipSlot('outfit');
    } else if (changedSlot === 'weapon' && unequipState.weapon) {
      clearUnequipSlot('weapon');
    } else if (changedSlot === 'set') {
      clearUnequipSlot('set');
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

export function createViewerApi(HeroRigClass) {
  function mount(container, opts) {
    if (!container) return null;
    try {
      return new Hero3DViewer(container, opts, HeroRigClass);
    } catch (err) {
      console.warn('3D viewer fallback:', err);
      const MythRPG = typeof window !== 'undefined' ? window.MythRPG : null;
      if (MythRPG && MythRPG.art && MythRPG.art.renderPaperDoll) {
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

  return { Hero3DViewer, mount, disposeAll };
}
